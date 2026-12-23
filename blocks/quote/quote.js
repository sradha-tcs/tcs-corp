import { decorateButton } from '../../decorators/button-decorator.js';
import { fromCell } from '../../decorators/content-decorator.js';
import { buildHeading } from '../../decorators/heading-decorator.js';
import { pictureOf } from '../../decorators/image-decorator.js';
import { moveInstrumentation } from '../../scripts/scripts.js';
import { pick } from '../../utils/buttons.js';
import { linkOf, NEW_WINDOW } from '../../utils/links.js';
import { getPlaceholders } from '../../utils/placeholders.js';
import {
  isOn, isOnByDefault, optionOf, readProperties, textOf,
} from '../../utils/properties.js';

/*
 * Quote (blocks/quote/_quote.json): a key-value block. Eyebrow and title above a quote card
 * with large quote marks, overlapping a portrait image (Figma "Text & Image Overlap"). The image
 * is on the right (or left) on desktop, above (or below) the quote on mobile.
 * Optional: a call to action at the bottom of the card (cta, its label ctaText collapsed into the
 * link, ctaStyle, ctaTarget) and "Title and eyebrow inside the card" (headerInCard), which moves
 * the eyebrow and title from above the block into the card, above the quote.
 */

const BG_COLORS = ['grey'];
const IMAGE_POSITIONS = ['right', 'left'];
const IMAGE_POSITIONS_MOBILE = ['top', 'bottom'];
const CTA_STYLES = ['secondary', 'primary', 'tertiary', 'outline'];

/**
 * The card's call to action: the authored link as a button, or null without a link.
 * @param {Object} props the block's properties
 * @returns {Promise<HTMLElement|null>} the button's paragraph
 */
async function buildCta(props) {
  const link = linkOf(props.cta);
  if (!link) return null;
  // the label collapses into the link's text; read it on its own where it arrives as a row
  const label = textOf(props.ctatext);
  if (label) link.textContent = label;
  if (!textOf(link)) return null;

  const newWindow = textOf(props.ctatarget) === NEW_WINDOW;
  const newTabHint = newWindow
    ? (await getPlaceholders())('opensInNewTab', '(opens in a new tab)')
    : '';
  link.removeAttribute('class');
  decorateButton(link, {
    view: 'button',
    type: pick(textOf(props.ctastyle), CTA_STYLES, 'secondary'),
    newWindow,
    newTabHint,
  });
  // in Universal Editor the link stays the editable CTA Link
  moveInstrumentation(props.cta, link);

  const wrapper = document.createElement('p');
  wrapper.className = 'button-wrapper quote-cta';
  wrapper.append(link);
  return wrapper;
}

/**
 * loads and decorates the block
 * @param {Element} block The block element
 */
export default async function decorate(block) {
  const props = readProperties(block);
  const bgColor = optionOf(block, props.bgcolor, BG_COLORS);
  const imagePosition = optionOf(block, props.imageposition, IMAGE_POSITIONS) || 'right';
  const imagePositionMobile = optionOf(block, props.imagepositionmobile, IMAGE_POSITIONS_MOBILE)
    || 'top';
  const headerInCard = isOn(props.headerincard);

  const header = document.createElement('div');
  header.className = 'quote-header';
  if (textOf(props.eyebrow)) header.append(fromCell(props.eyebrow, 'p', 'quote-eyebrow'));
  const title = buildHeading(props.title, props.titletype, 'quote-title');
  if (title) header.append(title);

  // the quote and its author in a figure (figcaption belongs to a figure)
  const card = document.createElement('div');
  card.className = 'quote-card';
  // Display Quotes: on by default, so Quotes authored before the field keep their marks
  card.classList.toggle('no-quote-marks', !isOnByDefault(props.quotestyle));

  const text = document.createElement('figure');
  text.className = 'quote-card-text';
  if (textOf(props.quote)) text.append(fromCell(props.quote, 'blockquote', 'quote-text'));
  if (textOf(props.author)) text.append(fromCell(props.author, 'figcaption', 'quote-author'));

  // the card's content in its middle column: (eyebrow and title,) the quote, the call to action
  const content = document.createElement('div');
  content.className = 'quote-card-content';
  if (headerInCard && header.children.length) content.append(header);
  if (text.children.length) content.append(text);
  const cta = await buildCta(props);
  if (cta) content.append(cta);
  card.append(content);

  const body = document.createElement('div');
  body.className = 'quote-body';
  if (content.children.length) body.append(card);
  const picture = pictureOf(props.image, props.imagealt);
  if (picture) {
    const media = document.createElement('div');
    media.className = 'quote-media';
    media.append(picture);
    body.append(media);
  }

  block.classList.remove(...BG_COLORS.map((color) => `bg-${color}`));
  if (bgColor) block.classList.add(`bg-${bgColor}`);
  block.classList.toggle('quote-has-media', !!picture);
  block.classList.toggle('image-left', imagePosition === 'left');
  block.classList.toggle('image-bottom', imagePositionMobile === 'bottom');
  block.classList.toggle('header-in-card', headerInCard);
  const parts = headerInCard ? [body] : [header, body];
  block.replaceChildren(...parts.filter((part) => part.children.length));
}
