import { moveInstrumentation } from '../../scripts/scripts.js';
import { decorateButton } from '../../decorators/button-decorator.js';
import { fromCell } from '../../decorators/content-decorator.js';
import { buildEditorItems, editorItemHint } from '../../decorators/editor-item-decorator.js';
import { buildHeading } from '../../decorators/heading-decorator.js';
import { pictureOf } from '../../decorators/image-decorator.js';
import { itemRows, withoutTabCells } from '../../utils/cells.js';
import { uniqueId } from '../../utils/ids.js';
import { NEW_WINDOW, linkOf } from '../../utils/links.js';
import { getPlaceholders } from '../../utils/placeholders.js';
import { textOf } from '../../utils/properties.js';

/*
 * Time Line, People variation (class people; the PeopleSection design): the block's Title,
 * Description and Time Line Button items (time-line-cta) centred on a blue background, framed by
 * up to nine decorative Time Line Photo items (time-line-image). The photos are aria-hidden: the
 * title, description and buttons carry the message. Styles: time-line.css, .people.
 */

/** the photos with a place in the collage (time-line.css: nine positions per breakpoint) */
const PHOTO_SLOTS = 9;

/* the Time Line Button item's cells: the dialog tab, the link (its label collapses in), Open in */
const CTA_LAYOUT = [null, 'link', 'linkTarget'];

/*
 * on the page the items are told apart by their cells (in the editor, by their model): a Photo
 * row has 1 cell, a Button row 3 (property rows 2, Milestone rows 4+)
 */
const isPhotoRow = (row) => row.children.length === 1;
const isButtonRow = (row) => row.children.length === 3;

/**
 * The collage: a photo for each of the first nine Photo items with an image.
 * @param {Element[]} rows the Photo item rows
 * @param {Element[]} pending collects the rows not shown (no image yet, or beyond the ninth)
 * @returns {HTMLDivElement}
 */
function buildCollage(rows, pending) {
  const collage = document.createElement('div');
  collage.className = 'time-line-people-collage';
  collage.setAttribute('aria-hidden', 'true');
  rows.forEach((row) => {
    const cell = [...row.children].find((child) => child.querySelector('picture'));
    const picture = pictureOf(cell);
    if (!picture || collage.children.length >= PHOTO_SLOTS) {
      pending.push(row);
      return;
    }
    const img = picture.querySelector('img');
    if (img) {
      img.alt = ''; // decorative
      img.loading = 'lazy';
      img.decoding = 'async';
    }
    const photo = document.createElement('span');
    photo.className = 'time-line-people-photo';
    moveInstrumentation(row, photo);
    photo.append(picture);
    collage.append(photo);
  });
  return collage;
}

/**
 * A button of a Time Line Button row, or null while it has no link (just added in the editor).
 * @param {Element} row
 * @param {string} newTabHint
 * @returns {HTMLSpanElement | null}
 */
function buildAction(row, newTabHint) {
  const cells = withoutTabCells([...row.children], CTA_LAYOUT);
  const linkCell = cells.find((cell) => linkOf(cell));
  const link = linkOf(linkCell);
  if (!link) return null;
  const newWindow = cells.some((cell) => cell !== linkCell && textOf(cell) === NEW_WINDOW);
  decorateButton(link, {
    view: 'button', type: 'outline', newWindow, newTabHint,
  });
  link.classList.add('time-line-people-action');
  link.dataset.cmpInteraction = 'cta';
  moveInstrumentation(linkCell, link);
  const action = document.createElement('span');
  action.className = 'time-line-people-action-item';
  moveInstrumentation(row, action);
  action.append(link);
  return action;
}

/**
 * renders the People variation into the block
 * @param {Element} block
 * @param {Object<string, Element>} props the block's property cells (readProperties)
 */
export default async function renderPeople(block, props) {
  const photoRows = itemRows(block, ['time-line-image'], isPhotoRow);
  const ctaRows = itemRows(block, ['time-line-cta'], isButtonRow);
  const [t, hint] = await Promise.all([
    getPlaceholders(), editorItemHint([...photoRows, ...ctaRows]),
  ]);

  const pending = [];
  const collage = buildCollage(photoRows, pending);

  const content = document.createElement('div');
  content.className = 'time-line-people-content';
  const title = buildHeading(props.title, props.titletype, 'time-line-people-title');
  if (title) {
    title.id = uniqueId('time-line-people-title');
    content.append(title);
    // a region named by its title, as the design's section (aria-labelledby)
    block.setAttribute('role', 'region');
    block.setAttribute('aria-labelledby', title.id);
  }
  if (textOf(props.description)) {
    content.append(fromCell(props.description, 'div', 'time-line-people-description'));
  }

  const newTabHint = t('opensInNewTab', '(opens in a new tab)');
  const actions = document.createElement('div');
  actions.className = 'time-line-people-actions';
  ctaRows.forEach((row) => {
    const action = buildAction(row, newTabHint);
    if (action) actions.append(action);
    else pending.push(row);
  });
  if (actions.children.length) content.append(actions);

  // Universal Editor: items without content yet (or photos beyond the ninth) as placeholders
  const editorItems = buildEditorItems(pending, hint);
  if (editorItems.length) {
    const list = document.createElement('div');
    list.className = 'time-line-people-editor-items';
    list.append(...editorItems);
    content.append(list);
  }

  block.replaceChildren(collage, content);
}
