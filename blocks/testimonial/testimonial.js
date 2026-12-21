import { hideVisually } from '../../decorators/a11y-decorator.js';
import { decorateButton } from '../../decorators/button-decorator.js';
import { fromCell } from '../../decorators/content-decorator.js';
import { editorItemHint } from '../../decorators/editor-item-decorator.js';
import { buildHeading } from '../../decorators/heading-decorator.js';
import { pictureOf } from '../../decorators/image-decorator.js';
import { buildStats } from '../../decorators/stats-decorator.js';
import { BUTTON_TYPES, BUTTON_VIEWS, pick } from '../../utils/buttons.js';
import { KEY_VALUE_ITEM, itemRows } from '../../utils/cells.js';
import { linkOf } from '../../utils/links.js';
import {
  isOn, isOnByDefault, optionOf, readProperties, textOf,
} from '../../utils/properties.js';

/*
 * Testimonial (blocks/testimonial/_testimonial.json): a key-value block. A section title,
 * then a centered eyebrow, the testimonial quote (Description), the author (Author text, image
 * and Designation & Location) and stats (Stat items, testimonial-stat; the Stats multifield before
 * them) (Figma "Testimonial Block", 404-29822).
 */

const BG_COLORS = ['grey', 'navy'];
/** the Variant (Style tab): '' Default, expert-cards */
const VARIANTS = ['expert-cards'];

function buildAuthor(props) {
  const author = document.createElement('div');
  author.className = 'testimonial-author';
  const picture = pictureOf(props.authorimage, props.authorimagealt);
  if (picture) {
    const image = document.createElement('div');
    image.className = 'testimonial-author-image';
    image.append(picture);
    author.append(image);
  }
  const text = document.createElement('div');
  text.className = 'testimonial-author-text';
  if (textOf(props.authorname)) {
    text.append(fromCell(props.authorname, 'p', 'testimonial-author-name'));
  }
  if (textOf(props.designationlocation)) {
    text.append(fromCell(props.designationlocation, 'div', 'testimonial-author-details'));
  }
  if (text.children.length) author.append(text);
  return author.children.length ? author : null;
}

/**
 * Expert Cards (Variant): the author (image, name, designation) and the description with the
 * button (Button link / text / title, view, type, icon: the Button block's options and button
 * decorator). The Default fields hidden in the dialog (eyebrow, title, stats) aren't rendered;
 * Show Description and Hide Author Details still apply.
 * @param {Object} props the block's properties (readProperties)
 * @returns {Element|null} the card
 */
function buildExpertCard(props) {
  const card = document.createElement('div');
  card.className = 'testimonial-expert';
  const author = isOn(props.hideauthor) ? null : buildAuthor(props);
  if (author) card.append(author);

  const body = document.createElement('div');
  body.className = 'testimonial-expert-body';
  if (isOnByDefault(props.showdescription) && textOf(props.description)) {
    body.append(fromCell(props.description, 'div', 'testimonial-expert-description'));
  }
  const link = linkOf(props.ctalink);
  if (link) {
    const view = pick(textOf(props.ctaview), BUTTON_VIEWS, 'button');
    const wrapper = document.createElement('p');
    wrapper.className = 'button-wrapper';
    link.removeAttribute('class');
    wrapper.append(link);
    decorateButton(link, {
      view,
      type: pick(textOf(props.ctavariant), BUTTON_TYPES, 'primary'),
      icon: view === 'icon' ? textOf(props.ctaicon) || 'arrow-right' : '',
    });
    body.append(wrapper);
  }
  if (body.children.length) card.append(body);
  return card.children.length ? card : null;
}

/**
 * loads and decorates the block
 * @param {Element} block The block element
 */
export default async function decorate(block) {
  const props = readProperties(block);
  const statRows = itemRows(block, ['testimonial-stat'], KEY_VALUE_ITEM);
  const bgColor = optionOf(block, props.bgcolor, BG_COLORS);
  const variant = optionOf(block, props.variant, VARIANTS);

  block.classList.remove(...VARIANTS);
  if (variant === 'expert-cards') {
    block.classList.add(variant);
    block.classList.remove(...BG_COLORS.map((color) => `bg-${color}`));
    if (bgColor) block.classList.add(`bg-${bgColor}`);
    block.replaceChildren(...[buildExpertCard(props)].filter(Boolean));
    return;
  }

  const title = buildHeading(props.title, props.titletype, 'testimonial-title');
  // Hide Title: kept for screen readers
  if (title && isOn(props.titlehidden)) hideVisually(title);

  const figure = document.createElement('figure');
  figure.className = 'testimonial-quote';
  if (!isOn(props.hideeyebrow) && textOf(props.eyebrow)) {
    figure.append(fromCell(props.eyebrow, 'p', 'testimonial-eyebrow'));
  }
  if (isOnByDefault(props.showdescription) && textOf(props.description)) {
    figure.append(fromCell(props.description, 'blockquote', 'testimonial-description'));
  }

  const description = figure.querySelector('.testimonial-description');

  if (description) {
    const text = description.textContent.trim();

    if (text.startsWith('“') || text.startsWith('"')) {
      description.classList.add('has-quote');

      // the quote marks as decorative images around the authored text, inside its own elements:
      // the Text plugin's formatting (an H2, a paragraph, bold) stays, and only the typed quote
      // characters are removed from the first and last text (text nodes: nothing is parsed as
      // markup)
      const quoteMark = (className, src) => {
        const img = document.createElement('img');
        img.className = className;
        img.src = src;
        img.alt = '';
        return img;
      };
      const walker = document.createTreeWalker(description, NodeFilter.SHOW_TEXT);
      const texts = [];
      while (walker.nextNode()) {
        if (walker.currentNode.textContent.trim()) texts.push(walker.currentNode);
      }
      const first = texts[0];
      const last = texts[texts.length - 1];
      first.textContent = first.textContent.replace(/^\s*[“"]\s*/, '');
      last.textContent = last.textContent.replace(/\s*[”"]\s*$/, '');
      first.before(quoteMark('quote-open', '/icons/quote-open.svg'), ' ');
      last.after(' ', quoteMark('quote-close', '/icons/quote-close.svg'));
    }
  }

  // Hide Author Details: the author, its image and designation are not shown
  const author = isOn(props.hideauthor) ? null : buildAuthor(props);
  if (author) {
    const caption = document.createElement('figcaption');
    caption.append(author);
    figure.append(caption);
  }

  const stats = buildStats(props.stats, 'testimonial', statRows, await editorItemHint(statRows));

  block.classList.remove(...BG_COLORS.map((color) => `bg-${color}`));
  if (bgColor) block.classList.add(`bg-${bgColor}`);
  block.replaceChildren(...[title, figure.children.length ? figure : null, stats].filter(Boolean));
}
