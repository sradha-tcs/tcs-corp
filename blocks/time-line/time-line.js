import { moveInstrumentation } from '../../scripts/scripts.js';
import { fromCell } from '../../decorators/content-decorator.js';
import { buildEditorItems, editorItemHint } from '../../decorators/editor-item-decorator.js';
import { buildHeading } from '../../decorators/heading-decorator.js';
import { createIconButton } from '../../decorators/icon-button-decorator.js';
import { pictureOf } from '../../decorators/image-decorator.js';
import { createScroller } from '../../decorators/scroller-decorator.js';
import { itemRows, matchCells, withoutTabCells } from '../../utils/cells.js';
import { uniqueId } from '../../utils/ids.js';
import { getPlaceholders } from '../../utils/placeholders.js';
import {
  isOn, optionOf, readProperties, textOf,
} from '../../utils/properties.js';

/*
 * Time Line (blocks/time-line/_time-line.json): a key-value block whose Time Line Milestone items
 * (time-line-item) are laid out as a horizontal strip of cards, each with its image above the
 * year, the title and the description. All cards are as high as the tallest one and each image
 * fills what its text leaves (time-line.css). A line between the Start and End labels (by default
 * the first and the last milestone's year) shows how far the strip has scrolled; round previous /
 * next arrows over the strip, the keyboard and mouse dragging move it
 * (decorators/scroller-decorator.js).
 */

/*
 * The Milestone item is delivered as positional cells: the dialog tab, then a cell per field (the
 * image alt text collapses into the image cell)
 */
const MILESTONE_LAYOUT = [null, 'year', 'title', 'description', 'image'];
const MILESTONE_FIELDS = MILESTONE_LAYOUT.filter(Boolean);

/* the Image position of every milestone card (block class image-top / image-bottom) */
const IMAGE_POSITIONS = ['top', 'bottom'];

/* the Background color of the block (block class background-grey / background-white) */
const BACKGROUND_COLORS = ['grey', 'white'];

/* on the page a Milestone row has 4+ cells (the block's property rows have 2) */
const isMilestoneRow = (row) => row.children.length >= 4;

const hasMedia = (cell) => !!cell.querySelector('picture, img');
const LINE = (cell) => !hasMedia(cell) && !cell.querySelector('a[href]')
  && cell.querySelectorAll('p').length <= 1;
const MATCHERS = {
  year: LINE,
  title: LINE,
  description: (cell) => !hasMedia(cell),
  image: hasMedia,
};

/** a milestone's year: a <time> for a calendar year, else (e.g. Today) the text */
function buildYear(cell) {
  const year = fromCell(cell, 'p', 'time-line-year');
  const value = year.textContent.trim();
  if (/^\d{4}$/.test(value)) {
    const time = document.createElement('time');
    time.dateTime = value;
    time.append(...year.childNodes);
    year.append(time);
  }
  return year;
}

/**
 * The card of a Milestone row, or null while it has no content (just added in the editor).
 * @param {Element} row
 * @param {Element} levelCell the block's Milestone heading level
 * @returns {{ item: HTMLLIElement, year: string } | null}
 */
function buildMilestone(row, levelCell) {
  const cells = withoutTabCells([...row.children], MILESTONE_LAYOUT);
  const matched = matchCells(cells, MILESTONE_FIELDS, MATCHERS);
  const picture = pictureOf(matched.image);
  if (!['year', 'title', 'description'].some((field) => textOf(matched[field])) && !picture) {
    return null;
  }

  const item = document.createElement('li');
  item.className = 'time-line-item';
  moveInstrumentation(row, item);

  if (picture) {
    const media = document.createElement('div');
    media.className = 'time-line-media';
    media.append(picture);
    item.append(media);
  }

  const text = document.createElement('div');
  text.className = 'time-line-text';
  const year = textOf(matched.year);
  if (year) text.append(buildYear(matched.year));
  const title = buildHeading(matched.title, levelCell, 'time-line-item-title', 'h3');
  if (title) text.append(title);
  if (textOf(matched.description)) {
    text.append(fromCell(matched.description, 'div', 'time-line-item-description'));
  }
  if (text.children.length) item.append(text);
  return { item, year };
}

/** a year row label: the authored Start / End label, else the milestone's year */
function buildLabel(cell, fallback) {
  if (textOf(cell)) return fromCell(cell, 'span', 'time-line-label');
  const label = document.createElement('span');
  label.className = 'time-line-label';
  label.textContent = fallback;
  return label;
}

/**
 * The closing panel after the last milestone (Show closing panel): its authored text, else the
 * placeholder timeLineEnd. Not a milestone: outside the list, so it isn't counted or announced
 * as one.
 * @param {Object<string, Element>} props
 * @param {Function} t the placeholders
 * @returns {HTMLParagraphElement | null}
 */
function buildClosing(props, t) {
  if (!isOn(props.showclosing)) return null;
  if (textOf(props.closinglabel)) return fromCell(props.closinglabel, 'p', 'time-line-closing');
  const closing = document.createElement('p');
  closing.className = 'time-line-closing';
  closing.textContent = t('timeLineEnd', 'The story continues');
  return closing;
}

/**
 * The year row: the start and end labels joined by the progress line; none without both labels.
 * @returns {{ header?: HTMLDivElement, line?: HTMLSpanElement }}
 */
function buildHeader(props, years) {
  const first = years[0] || '';
  const last = years.length > 1 ? years[years.length - 1] : '';
  if (!(textOf(props.startlabel) || first) || !(textOf(props.endlabel) || last)) return {};
  const header = document.createElement('div');
  header.className = 'time-line-header';
  // visual only: the list and the buttons give the same information
  header.setAttribute('aria-hidden', 'true');
  const line = document.createElement('span');
  line.className = 'time-line-line';
  const progress = document.createElement('span');
  progress.className = 'time-line-progress';
  line.append(progress);
  header.append(buildLabel(props.startlabel, first), line, buildLabel(props.endlabel, last));
  return { header, line };
}

/**
 * Text longer than its card: the description of such a card shows the lines that fit, then an
 * ellipsis (class is-clamped, --time-line-description-lines; time-line.css). The cards keep their
 * height and the image shrinks first (down to none). Measured after layout, never while
 * decorating: once per animation frame when the strip or a card's text changes size, all reads
 * before all writes. The whole text stays in the page for assistive technology.
 * @param {HTMLElement} viewport
 * @param {HTMLOListElement} list
 */
function clampLongText(viewport, list) {
  if (!('ResizeObserver' in window)) return;
  let frame = 0;
  const fit = () => {
    frame = 0;
    const items = [...list.querySelectorAll(':scope > .time-line-item')];
    // writes: back to the whole description, to measure it
    items.forEach((item) => item.classList.remove('is-clamped'));
    // reads
    const cuts = items.map((item) => {
      const text = item.querySelector('.time-line-text');
      const description = item.querySelector('.time-line-item-description');
      if (!text || !description) return 0;
      const over = text.scrollHeight - text.clientHeight;
      if (over <= 0) return 0;
      const line = parseFloat(getComputedStyle(description).lineHeight) || 1;
      return Math.max(1, Math.floor((description.offsetHeight - over) / line));
    });
    // writes
    items.forEach((item, i) => {
      if (!cuts[i]) return;
      item.style.setProperty('--time-line-description-lines', String(cuts[i]));
      item.classList.add('is-clamped');
    });
  };
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(fit);
  };
  const observer = new ResizeObserver(schedule);
  observer.observe(viewport);
  list.querySelectorAll('.time-line-text').forEach((text) => observer.observe(text));
  document.fonts?.ready.then(schedule);
}

/**
 * loads and decorates the block
 * @param {Element} block The block element
 */
export default async function decorate(block) {
  const props = readProperties(block);
  const rows = itemRows(block, ['time-line-item'], isMilestoneRow);
  const [t, hint] = await Promise.all([getPlaceholders(), editorItemHint(rows)]);

  const milestones = [];
  const pending = [];
  rows.forEach((row) => {
    const milestone = buildMilestone(row, props.headinglevel);
    if (milestone) milestones.push(milestone);
    else pending.push(row);
  });

  const viewport = document.createElement('div');
  viewport.className = 'time-line-viewport';
  viewport.id = uniqueId('time-line-viewport');
  viewport.setAttribute('role', 'region');
  viewport.setAttribute('aria-label', t('timeLine', 'Timeline'));
  const list = document.createElement('ol');
  list.className = 'time-line-list';
  list.append(...milestones.map(({ item }) => item), ...buildEditorItems(pending, hint, 'li'));
  viewport.append(...[list, buildClosing(props, t)].filter(Boolean));

  const previous = createIconButton({
    label: t('timeLinePrevious', 'Previous milestones'), icon: 'arrow-left', type: 'tertiary', className: 'time-line-previous',
  });
  const next = createIconButton({
    label: t('timeLineNext', 'Next milestones'), icon: 'arrow-right', type: 'tertiary', className: 'time-line-next',
  });
  [previous, next].forEach((button) => button.setAttribute('aria-controls', viewport.id));
  previous.dataset.cmpInteraction = 'previous';
  next.dataset.cmpInteraction = 'next';

  const strip = document.createElement('div');
  strip.className = 'time-line-strip';
  strip.append(viewport, previous, next);

  const years = milestones.map(({ year }) => year).filter(Boolean);
  const { header, line } = buildHeader(props, years);

  block.classList.add(
    `image-${optionOf(block, props.imageposition, IMAGE_POSITIONS) || 'top'}`,
    `background-${optionOf(block, props.backgroundcolor, BACKGROUND_COLORS) || 'grey'}`,
  );
  // the progress line fills one milestone's share at the start and all of it at the end
  block.style.setProperty('--time-line-count', String(Math.max(milestones.length, 1)));
  block.replaceChildren(...[header, strip].filter(Boolean));
  createScroller(viewport, {
    list, previous, next, indicator: line,
  });
  clampLongText(viewport, list);
}
