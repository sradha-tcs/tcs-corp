import { moveInstrumentation } from '../../scripts/scripts.js';
import { decorateButton } from '../../decorators/button-decorator.js';
import { buildHeading } from '../../decorators/heading-decorator.js';
import { pick } from '../../utils/buttons.js';
import { isEditing } from '../../utils/environment.js';
import { matchCells } from '../../utils/cells.js';
import { isOn, normalizeKey, textOf } from '../../utils/properties.js';
import { toSitePath } from '../../utils/urls.js';
import { fillPlaceholder, getPlaceholders } from '../../utils/placeholders.js';
import { addLegacyMotion } from '../../utils/motion.js';

// UI text from the placeholders sheet; English fallbacks until it's loaded in decorate()
let t = (key, fallback, values) => fillPlaceholder(fallback, values);

/*
 * Table List (blocks/table-list/_table-list.json, TCS DS Figma "List" variations): a heading
 * with a call to action and a list of items, everything set in the dialog:
 * - Variation 1 (industries): title, description and arrow
 * - Variation 2 (solutions): description, large title and an outline button
 * - Variation 3 (products): description, number, large title and a diagonal arrow
 * - Variation 4 (segments, TCS prototypes Figma "List Item - Industry"): a wide title, a narrow
 *   grey description and an arrow; the linked row is highlighted on hover and keyboard focus
 * - Variation 5 (approach, prototypes Figma Case Study "Approach"): a small label (the item
 *   title) and a large description; the steps have no arrow unless they have a Link
 * - Variation 6 (platforms, prototypes Figma Product "Our transformation solutions"): Variation 2
 *   (its classes too) with a small arrow, the description at the top
 * Call to action style, numbers and the item link default per variation and can be changed;
 * an Eyebrow can go above the heading, and Heading position Beside puts the header in a column
 * next to the list (prototypes Figma What we do "Models & Data").
 * Block properties are key-value rows (name | value), or one row per field in model order;
 * items are rows of number, title, trademark, description and link (with its button text)
 * cells. Unkeyed rows and item cells are matched to their fields by order and content, so
 * fields AEM leaves out (never set) don't shift the others.
 */

// block properties (_table-list.json), in model order; fields added later (listeyebrow,
// headerposition) come last, so unkeyed rows authored before them are still matched in order
const FIELDS = [
  'variations', 'backgroundcolor', 'listheading', 'maxcards', 'viewalllabel', 'viewalllink',
  'ctastyle', 'hidebutton',
  'numbers', 'itemaction', 'itembuttonlabel', 'graydescriptions', 'motion',
  'listeyebrow', 'headerposition',
];
const VARIATIONS = ['industries', 'solutions', 'products', 'segments', 'approach', 'platforms'];
// a variation built on another one gets its classes too (and only overrides what differs)
const VARIATION_BASE = { platforms: 'solutions' };
const BACKGROUND_COLORS = ['white', 'grey', 'black', 'dark-green', 'navy'];
const CTA_STYLES = ['primary', 'secondary', 'tertiary'];
const NUMBERS = ['show', 'mobile', 'hide'];
const ITEM_ACTIONS = ['arrow', 'arrow-up-right', 'arrow-circle', 'button'];
const HEADER_POSITIONS = ['beside'];
// variations whose items without a Link show nothing instead of a decorative arrow
const LINK_OPTIONAL = ['approach'];
const MOTIONS = ['none', 'fade', 'slide', 'reveal'];
// H1 remains readable for older content; the authoring model offers H2, H3 and H4.
const HEADINGS = ['h1', 'h2', 'h3', 'h4'];
const TRADEMARKS = { tm: '™', r: '®' };
const ITEM_FIELDS = ['number', 'title', 'trademark', 'description', 'link'];
const MAX_ITEMS = 20;

// what each variation shows unless the dialog says otherwise
const VARIATION_DEFAULTS = {
  industries: { ctaStyle: 'primary', numbers: 'mobile', itemAction: 'arrow' },
  solutions: { ctaStyle: 'secondary', numbers: 'hide', itemAction: 'button' },
  products: { ctaStyle: 'tertiary', numbers: 'show', itemAction: 'arrow-up-right' },
  segments: { ctaStyle: 'secondary', numbers: 'hide', itemAction: 'arrow' },
  approach: { ctaStyle: 'secondary', numbers: 'hide', itemAction: 'arrow' },
  platforms: { ctaStyle: 'secondary', numbers: 'hide', itemAction: 'arrow' },
};

/**
 * Turns an authored link value into a destination the site serves: site paths ("/en/page"),
 * AEM paths ("/content/<site>/en/page.html"), anchors ("#id") and http(s) URLs.
 * @param {string} value Authored link value
 * @returns {string} The destination, or an empty string when the value is not a link
 */
function toDestination(value) {
  const href = (value || '').trim();
  if (href.startsWith('#')) return href.length > 1 ? href : '';
  if (href.startsWith('/') || /^https?:\/\//i.test(href)) return toSitePath(href);
  return '';
}

/** the destination of a link cell: its link, or a path typed as text */
const linkOf = (cell) => toDestination(cell?.querySelector('a[href]')?.getAttribute('href')
  || textOf(cell));

/**
 * The text of a link cell, when authored: a link without its own text shows its URL.
 * @param {Element} cell
 */
function linkTextOf(cell) {
  const a = cell?.querySelector('a[href]');
  const text = textOf(a);
  if (!text || text === a.getAttribute('href') || /^(\/|https?:)/i.test(text)) return '';
  return text;
}

const hasHeading = (cell) => !!cell.querySelector('h1, h2, h3, h4, h5, h6');
const isNumber = (cell) => /^\d{1,3}[.)]?$/.test(textOf(cell));
const isLink = (cell) => {
  const a = cell.querySelector('a[href]');
  return a ? textOf(cell) === textOf(a) : /^(\/|https?:\/\/|#)\S*$/i.test(textOf(cell));
};
const isOneOf = (values) => (cell) => values.includes(textOf(cell).toLowerCase());
const OPTION_VALUES = [
  ...VARIATIONS, ...BACKGROUND_COLORS, ...CTA_STYLES, ...NUMBERS, ...ITEM_ACTIONS, ...MOTIONS,
  ...HEADER_POSITIONS,
];
const isText = (cell) => !isNumber(cell) && !isLink(cell) && !hasHeading(cell)
  && !OPTION_VALUES.includes(textOf(cell).toLowerCase());

// what the value of each field looks like
const PROPERTY_MATCHERS = {
  variations: isOneOf(VARIATIONS),
  backgroundcolor: isOneOf(BACKGROUND_COLORS),
  listheading: (cell) => hasHeading(cell) || isText(cell),
  maxcards: isNumber,
  viewalllabel: isText,
  viewalllink: isLink,
  ctastyle: isOneOf(CTA_STYLES),
  hidebutton: (cell) => ['true', 'false'].includes(textOf(cell).toLowerCase()),
  graydescriptions: (cell) => ['true', 'false'].includes(textOf(cell).toLowerCase()),
  numbers: isOneOf(NUMBERS),
  itemaction: isOneOf(ITEM_ACTIONS),
  itembuttonlabel: isText,
  motion: isOneOf(MOTIONS),
  listeyebrow: isText,
  headerposition: isOneOf(HEADER_POSITIONS),
};
const ITEM_MATCHERS = {
  number: isNumber,
  title: (cell) => !isLink(cell),
  trademark: isOneOf(Object.keys(TRADEMARKS)),
  description: (cell) => !isLink(cell),
  link: isLink,
};

/**
 * Whether a row is an item (or the legacy header item) rather than a block property: the
 * editor marks items with their model; otherwise property rows have one cell (or two, keyed).
 */
function isItemRow(row) {
  const model = row.dataset.aueModel;
  if (model) return model !== 'table-list';
  return row.children.length > 2 || (row.children.length === 2
    && !FIELDS.includes(normalizeKey(row.children[0].textContent)));
}

/**
 * Reads the block: its properties (key-value rows, or single-cell rows matched to the fields),
 * the item rows and a legacy header item (heading | link) of lists created before the heading
 * and link were block fields.
 * @param {Element} block
 */
function readBlock(block) {
  let cells = {};
  const unkeyed = [];
  const items = [];
  let header = null;
  [...block.children].forEach((row) => {
    const rowCells = [...row.children];
    if (isItemRow(row)) {
      if (row.dataset.aueModel === 'table-list-header' || (!row.dataset.aueModel
        && rowCells.length === 2)) header = row;
      else items.push(row);
      return;
    }
    const key = rowCells.length === 2 ? normalizeKey(rowCells[0].textContent) : '';
    if (FIELDS.includes(key)) [, cells[key]] = rowCells;
    else if (rowCells.length) unkeyed.push(rowCells[rowCells.length - 1]);
  });
  if (!Object.keys(cells).length) cells = matchCells(unkeyed, FIELDS, PROPERTY_MATCHERS);

  const variation = pick(textOf(cells.variations), VARIATIONS, 'industries');
  const defaults = VARIATION_DEFAULTS[variation];
  const backgroundColor = pick(textOf(cells.backgroundcolor), BACKGROUND_COLORS, 'white');
  const maxItems = Number.parseInt(textOf(cells.maxcards), 10);
  const headingCell = cells.listheading;
  return {
    variation,
    backgroundColor,
    heading: textOf(headingCell),
    // the delivered heading element (Heading Type collapses into Heading), kept as authored
    headingCell,
    headingType: pick(headingCell?.querySelector('h1, h2, h3, h4, h5, h6')?.tagName, HEADINGS, 'h2'),
    eyebrow: textOf(cells.listeyebrow),
    headerPosition: pick(textOf(cells.headerposition), HEADER_POSITIONS, ''),
    maxItems: Number.isNaN(maxItems) ? 4 : Math.min(Math.max(maxItems, 1), MAX_ITEMS),
    ctaText: textOf(cells.viewalllabel),
    ctaLink: linkOf(cells.viewalllink),
    ctaStyle: pick(textOf(cells.ctastyle), CTA_STYLES, defaults.ctaStyle),
    hideButton: isOn(cells.hidebutton),
    numbers: pick(textOf(cells.numbers), NUMBERS, defaults.numbers),
    itemAction: pick(textOf(cells.itemaction), ITEM_ACTIONS, defaults.itemAction),
    buttonText: textOf(cells.itembuttonlabel),
    grayDescriptions: backgroundColor === 'white' && isOn(cells.graydescriptions),
    motion: pick(textOf(cells.motion), MOTIONS, 'none'),
    items,
    header,
  };
}

/**
 * A link styled as a button. Without a destination it's only shown in Universal Editor (as a
 * preview of the authored text and style, not focusable), so authors see it before the Link
 * is set; on the page it's left out.
 * @returns {HTMLAnchorElement|null}
 */
function buildButton(href, text, type) {
  if (!href && !isEditing()) return null;
  const link = document.createElement('a');
  link.href = href || '#';
  link.textContent = text;
  if (!href) {
    link.tabIndex = -1;
    link.setAttribute('aria-hidden', 'true');
    link.addEventListener('click', (e) => e.preventDefault());
  }
  return decorateButton(link, { view: 'button', type });
}

function buildHeader(config) {
  const header = document.createElement('div');
  header.className = 'table-list-header';
  const [legacyHeading, legacyLink] = config.header ? [...config.header.children] : [];
  if (config.header) moveInstrumentation(config.header, header);

  if (config.eyebrow) {
    const eyebrow = document.createElement('p');
    eyebrow.className = 'table-list-eyebrow';
    eyebrow.textContent = config.eyebrow;
    header.append(eyebrow);
  }

  // the authored heading is kept (its element, inline formatting and editor instrumentation),
  // so the delivered HTML and the page agree (AI crawlability audit B.16); a list authored with
  // the former header row gets a heading built from its text
  const heading = buildHeading(config.headingCell, null, 'table-list-heading', config.headingType);
  if (heading) header.append(heading);
  else if (textOf(legacyHeading)) {
    const legacy = document.createElement(config.headingType);
    legacy.className = 'table-list-heading';
    legacy.textContent = textOf(legacyHeading);
    header.append(legacy);
  }

  const href = config.ctaLink || linkOf(legacyLink);
  const ctaText = config.ctaText || linkTextOf(legacyLink);
  const link = !config.hideButton && (href || ctaText)
    && buildButton(href, ctaText || t('viewAll', 'View all'), config.ctaStyle);
  if (link) {
    const cta = document.createElement('p');
    cta.className = 'table-list-cta';
    cta.append(link);
    header.append(cta);
  }
  return header.children.length ? header : null;
}

/** replaces an authored cell with a new element holding its text and its instrumentation */
function fromCell(cell, tagName, className) {
  const element = document.createElement(tagName);
  element.className = className;
  element.textContent = textOf(cell);
  if (cell) moveInstrumentation(cell, element);
  return element;
}

/**
 * The item's link: an arrow (the whole item is clickable) or a button.
 * @returns {Element|null}
 */
function buildAction(linkCell, title, config) {
  if (config.hideButton) return null;
  const href = linkOf(linkCell);
  if (!href && LINK_OPTIONAL.includes(config.variation)) return null;
  const action = document.createElement('div');
  action.className = 'table-list-action';
  if (config.itemAction === 'button') {
    const text = linkTextOf(linkCell) || config.buttonText || t('explore', 'Explore');
    const button = buildButton(href, text, 'secondary');
    if (!button) return null;
    if (href && title) button.setAttribute('aria-label', t('itemLinkLabel', '{text}: {title}', { text, title }));
    action.append(button);
    return action;
  }
  const arrow = document.createElement(href ? 'a' : 'span');
  arrow.className = `table-list-arrow ${config.itemAction}`;
  if (href) {
    arrow.href = href;
    arrow.setAttribute('aria-label', title ? t('exploreItem', 'Explore {title}', { title }) : t('explore', 'Explore'));
  } else {
    arrow.setAttribute('aria-hidden', 'true');
  }
  action.append(arrow);
  return action;
}

/** the description: authored rich text, or the text of a plain cell */
function buildDescription(cell) {
  const description = document.createElement('div');
  description.className = 'table-list-description';
  moveInstrumentation(cell, description);
  if (cell.querySelector('p, ul, ol')) description.append(...cell.childNodes);
  else {
    const p = document.createElement('p');
    p.textContent = textOf(cell);
    description.append(p);
  }
  return description;
}

function decorateItem(row, index, config) {
  const {
    number: numberCell, title: titleCell, trademark: trademarkCell,
    description: descriptionCell, link: linkCell,
  } = matchCells([...row.children], ITEM_FIELDS, ITEM_MATCHERS);

  const main = document.createElement('div');
  main.className = 'table-list-main';
  if (config.numbers !== 'hide') {
    const number = fromCell(numberCell, 'span', 'table-list-number');
    if (!number.textContent) number.textContent = String(index + 1).padStart(2, '0');
    main.append(number);
  }
  // the title as authored: a heading delivered by Title heading level (titleType collapses into
  // Title) keeps its level, a plain title becomes a heading a level below the list heading; an
  // empty one stays in the editor, to be filled in (its text read first: buildHeading moves it)
  const titleText = textOf(titleCell);
  const title = buildHeading(titleCell, null, 'table-list-title', config.itemHeadingType)
    || fromCell(titleCell, config.itemHeadingType, 'table-list-title');
  const trademark = TRADEMARKS[textOf(trademarkCell).toLowerCase()];
  if (trademark) {
    const sup = document.createElement('sup');
    sup.className = 'table-list-trademark';
    sup.textContent = trademark;
    title.append(sup);
  }
  // no empty heading for an item without a title (the editor keeps it, to be filled in)
  if (title.textContent.trim() || isEditing()) main.append(title);

  const parts = [main];
  if (descriptionCell) parts.push(buildDescription(descriptionCell));
  // the link's name: the title, else the description or the link text
  const name = titleText || textOf(descriptionCell) || linkTextOf(linkCell);
  const action = buildAction(linkCell, name, config);
  if (action) parts.push(action);

  // the row is kept, so its Universal Editor instrumentation stays in place
  row.className = 'table-list-item';
  row.replaceChildren(...parts);
  return row;
}

// Motion Type, authored before the Additional tab's Animation Type: its values as that animation
// (decorators/motion-decorator.js plays it on the items, one after another)
const LEGACY_MOTIONS = { fade: 'motion-fade-in', slide: 'motion-slide-up', reveal: 'motion-fade-up' };

/**
 * loads and decorates the block
 * @param {Element} block The block element
 */
export default async function decorate(block) {
  t = await getPlaceholders();
  const config = readBlock(block);

  block.classList.add(config.variation, `numbers-${config.numbers}`);
  if (VARIATION_BASE[config.variation]) block.classList.add(VARIATION_BASE[config.variation]);
  if (config.headerPosition) block.classList.add(`header-${config.headerPosition}`);
  block.classList.remove(...BACKGROUND_COLORS.map((color) => `background-${color}`));
  if (config.backgroundColor) block.classList.add(`background-${config.backgroundColor}`);
  block.classList.toggle('gray-descriptions', config.grayDescriptions);
  addLegacyMotion(block.classList, LEGACY_MOTIONS[config.motion] || '');
  // the item titles are a level below the list heading (h2 without one)
  const level = Number(config.headingType.slice(1));
  config.itemHeadingType = config.heading || config.header ? `h${level + 1}` : 'h2';

  const list = document.createElement('div');
  list.className = 'table-list-items';
  list.setAttribute('role', 'list');
  // items above Maximum items aren't shown; in the editor they stay selectable (dimmed)
  const editing = isEditing();
  config.items.forEach((row, i) => {
    const extra = i >= config.maxItems;
    if (extra && !editing) return;
    const item = decorateItem(row, i, config);
    item.setAttribute('role', 'listitem');
    if (extra) item.classList.add('table-list-item-hidden');
    list.append(item);
  });

  block.replaceChildren(...[buildHeader(config), list].filter(Boolean));
}
