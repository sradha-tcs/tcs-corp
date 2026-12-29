/**
 * List data: the List block's configuration, content discovery and card model, without the DOM
 * (unit tested in test/list). Every source is normalized into the same card objects before
 * rendering:
 *   discover (parent / fixed / tags) -> filter -> normalize (+ overrides) -> deduplicate
 *   -> sort -> limit
 * Pages come from the query index (helix-query.yaml); redirects from the redirects sheets.
 */
import {
  CARD_KINDS, CARD_THEMES, HOVER_EFFECTS, flag, hash, integer, isExternal, isSafeUrl, isYes,
  normalizePath, normalizePresentation, pickValue as pick, text, toISODate,
} from '../../utils/card-list-config.js';
import { formatDate } from '../../utils/dates.js';
import { columnOf, listOf } from '../../utils/query-index.js';

// the presentation settings shared with the Cards block (re-exported for the List's users)
export {
  BREAKPOINTS, CARD_KINDS, CARD_STYLES, CARD_THEMES, DATE_FORMATS, DISPLAY_MODES, HEADINGS,
  IMAGE_RATIOS, PANEL_HEIGHTS, RESPONSIVE_DEFAULTS, YES, hash, isExternal, isSafeUrl, kindOf,
  normalizePath, themeOf, toISODate, toSafeId,
} from '../../utils/card-list-config.js';

/**
 * The cells of a List Item row as AEM delivers them, in the order of the list-item model: a cell
 * per field (link text and image alt fold into the link and image cells) and an empty cell per
 * dialog tab (null); test/list checks the layout against _list.json
 */
/** the List Item's title and description style (appended to its Display tab) */
export const ITEM_STYLE = ['titleSize', 'titleColor', 'descriptionColor'];
export const ITEM_LAYOUT = [null, 'link', 'newTab', 'ctaStyle', null, 'headline', 'summary', 'image',
  'eyebrow', 'tags', 'subtitle', 'ctaLabel', null, 'kind', 'theme', 'analyticsLabel', 'ariaLabel',
  'titleHidden', 'showDescription', 'showImage', 'showEyebrow', 'showLabel', 'showActionLabel',
  ...ITEM_STYLE, 'hoverEffect'];
export const ITEM_FIELDS = ITEM_LAYOUT.filter(Boolean);
/** the Card hover effect of a List Item (its Display tab's last field, KB-D-081) */
export const ITEM_HOVER = ['hoverEffect'];
/** the List Item rendered before its Card hover effect (26 cells, 23 without tabs) */
export const ITEM_LAYOUT_BEFORE_HOVER = ITEM_LAYOUT.filter((field) => !ITEM_HOVER.includes(field));
const ITEM_FIELDS_BEFORE_HOVER = ITEM_LAYOUT_BEFORE_HOVER.filter(Boolean);
/** the Display toggles of a List Item (appended to the model: older rows have fewer cells) */
export const ITEM_DISPLAY = ['titleHidden', 'showDescription', 'showImage', 'showEyebrow', 'showLabel',
  'showActionLabel'];
/** the List Item rendered before its title and description style (23 cells, 20 without tabs) */
export const ITEM_LAYOUT_BEFORE_STYLE = ITEM_LAYOUT_BEFORE_HOVER
  .filter((field) => !ITEM_STYLE.includes(field));
const ITEM_FIELDS_BEFORE_STYLE = ITEM_LAYOUT_BEFORE_STYLE.filter(Boolean);
/** the List Item rendered before CTA style was added to its Link tab (22 cells, 19 without tabs) */
export const ITEM_LAYOUT_BEFORE_CTA = ITEM_LAYOUT_BEFORE_STYLE.filter((field) => field !== 'ctaStyle');
const ITEM_FIELDS_BEFORE_CTA = ITEM_LAYOUT_BEFORE_CTA.filter(Boolean);

/**
 * The layout of a List Item row of `count` cells: the model's, with or without its tab cells
 * (AEM delivers a cell per field: 27 or 24 cells); a row rendered before the Card hover effect (26
 * or 23 cells); before the title and description style (23 or 20
 * cells; startsWithTab tells a 23-cell row's two layouts apart), before CTA style (22 or 19
 * cells); or before the Display toggles were added (ariaLabel its last cell: 16 or 13 cells), the
 * layout up to that cell.
 * @param {number} count
 * @param {boolean} [startsWithTab] whether the row's first cell is empty (a tab cell)
 */
export function itemLayoutFor(count, startsWithTab = true) {
  if (count === ITEM_LAYOUT.length) return ITEM_LAYOUT;
  if (count === ITEM_FIELDS.length) return ITEM_FIELDS;
  if (count === ITEM_LAYOUT_BEFORE_HOVER.length) return ITEM_LAYOUT_BEFORE_HOVER;
  // 23 cells: the fields before the Card hover effect without tab cells, or a row rendered before
  // the title style with its tab cells (it starts with the empty Link tab cell)
  if (count === ITEM_FIELDS_BEFORE_HOVER.length && !startsWithTab) return ITEM_FIELDS_BEFORE_HOVER;
  if (count === ITEM_LAYOUT_BEFORE_STYLE.length) return ITEM_LAYOUT_BEFORE_STYLE;
  if (count === ITEM_FIELDS_BEFORE_STYLE.length) return ITEM_FIELDS_BEFORE_STYLE;
  if (count === ITEM_FIELDS_BEFORE_CTA.length) return ITEM_FIELDS_BEFORE_CTA;
  if (count === ITEM_FIELDS_BEFORE_CTA.length - ITEM_DISPLAY.length) {
    return ITEM_FIELDS_BEFORE_CTA.slice(0, count);
  }
  const before = ITEM_LAYOUT_BEFORE_CTA.length - ITEM_DISPLAY.length;
  if (count >= before && count <= ITEM_LAYOUT_BEFORE_CTA.length) {
    return ITEM_LAYOUT_BEFORE_CTA.slice(0, count);
  }
  return ITEM_LAYOUT;
}

/** the Display toggles that are off unless authored on (the others are on unless authored off) */
const ITEM_DISPLAY_OFF = ['titleHidden'];

/**
 * A List Item's Display toggles: the Show options, Show Action Label too, are on unless authored
 * off ("false"); Hide Title is off unless authored on ("true"). An item shows its call to action
 * unless its own Show Action Label is off.
 * @param {Object} item the authored values (titleHidden, showDescription, ...)
 * @returns {{ titleHidden: boolean, showDescription: boolean, showImage: boolean,
 *   showEyebrow: boolean, showLabel: boolean, showActionLabel: boolean }}
 */
export function itemDisplay(item = {}) {
  return Object.fromEntries(ITEM_DISPLAY.map((name) => [name,
    ITEM_DISPLAY_OFF.includes(name) ? isYes(item[name]) : text(item[name]).toLowerCase() !== 'false']));
}

export const SOURCES = ['parent', 'fixed', 'tags'];
export const ORDER_BY = ['manual', 'title', 'lastmodified'];
export const EMPTY_BEHAVIORS = ['hide', 'message', 'fallback'];

/**
 * Page metadata columns of the card parts, in order of preference (metadata names; the index
 * names them in camelCase, e.g. card-title -> cardTitle). An extension point: projects can
 * change the order or add columns that helix-query.yaml indexes.
 */
export const PAGE_MAPPING = {
  title: ['card-title', 'title'],
  description: ['card-description', 'description'],
  image: ['card-image', 'image', 'thumbnail-image', 'featured-image'],
  imageAlt: ['card-image-alt', 'image-alt'],
  eyebrow: ['eyebrow', 'category'],
  tags: ['tags'],
  date: ['modified-date', 'publish-date'],
  contentType: ['content-type'],
  readingTime: ['reading-time'],
  authorId: ['author-id'],
  hidden: ['hide-in-nav'],
  // the page's own Card style and Card colour (used when neither the List Item nor the List sets
  // one: kindOf, themeOf in utils/card-list-config.js)
  kind: ['card-style'],
  theme: ['card-theme'],
};

/** the site's default social image is no card image */
const DEFAULT_IMAGE = /\/default-meta-image\.(png|jpe?g|webp)/i;

/**
 * Whether the List's Show call to action applies (and is in the dialog, _list.json): Child pages
 * shown as Panel cards (Display as teaser on, Card style Panel).
 * @param {Object} config from normalizeConfig()
 * @returns {boolean}
 */
export function ctaToggleApplies(config) {
  return config.source === 'parent' && !!config.displayAsTeaser && config.cardStyle === 'panel';
}

/**
 * A Child pages API URL an author may set: an https URL, a path of this site (/api/...) or, for
 * testing an edge function running locally, http://localhost or http://127.0.0.1 (any port);
 * other values (other http hosts, javascript:, protocol-relative //host) are rejected
 */
const API_URL = /^(https:\/\/[^\s/]+\S*|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/\S*)?|\/[^/\s]\S*)$/i;

/**
 * Normalizes the authored properties (lower-case keys, text values) into the configuration:
 * the List's sources and order, and the shared presentation (utils/card-list-config.js);
 * missing or invalid values get their defaults, so a configuration never breaks rendering.
 * @param {Object<string, string>} raw
 * @returns {Object}
 */
export function normalizeConfig(raw = {}) {
  const get = (key) => raw[key];
  const directOnly = flag(get('directchildrenonly'), true);
  const maxItems = integer(get('maxitems'), 0, { min: 0 });
  const api = text(get('childpagesapi'));
  const config = {
    source: pick(get('source'), SOURCES, 'fixed'),
    // parent
    parentPath: normalizePath(get('parentpath')),
    parentUseCurrentPage: flag(get('parentusecurrentpage'), true),
    childDepth: directOnly ? 1 : integer(get('childdepth'), 2, { min: 1, max: 10 }),
    // Child pages API URL (KB-D-123): the child pages from an API (e.g. an edge function)
    // instead of the query index; empty or not an https URL / site path: the query index
    childPagesApi: API_URL.test(api) ? api : '',
    childPagesApiRejected: !!api && !API_URL.test(api),
    // tags
    rootPath: normalizePath(get('rootpath')),
    tagsUseCurrentPage: flag(get('tagsusecurrentpage'), true),
    tags: listOf(get('tags')).map(text).filter(Boolean),
    tagMatch: pick(get('tagmatch'), ['any', 'all'], 'any'),
    includeDescendants: flag(get('includedescendants'), true),
    maxDepth: integer(get('maxdepth'), 0, { min: 0, max: 10 }),
    // common
    orderBy: pick(text(get('orderby')).replace(/[^a-z]/gi, ''), ORDER_BY, 'manual'),
    sortOrder: pick(get('sortorder'), ['ascending', 'descending'], 'ascending'),
    maxItems: maxItems > 0 ? maxItems : Infinity,
    emptyBehavior: pick(get('emptybehavior'), EMPTY_BEHAVIORS, 'message'),
    // the feature card's author (First card as feature); lists authored before show it
    featureShowAuthor: flag(get('featureshowauthor'), true),
    // the content type on image cards (Show content type); lists authored before show it
    showContentLabel: flag(get('showcontentlabel'), true),
    ...normalizePresentation(raw),
  };
  // Links layout (Display as teaser off): rows, or link cards; a value saved before the teaser
  // was turned on isn't read (lists authored before stay rows)
  config.linksLayout = !config.displayAsTeaser && text(get('linkslayout')).toLowerCase() === 'cards'
    ? 'cards' : 'rows';
  // Show call to action is in the dialog only for Child pages with Panel cards: elsewhere a value
  // saved before isn't read and the cards keep their call to action (a List Item's own Show
  // Action Label always decides for its card: showsCta)
  if (!ctaToggleApplies(config)) config.showCta = true;
  return config;
}

/**
 * Whether the List shows an author lockup: only on the feature card (Display as teaser and
 * First card as feature), unless Show author on feature card is off; the Authors sheet is
 * loaded only then.
 * @param {Object} config from normalizeConfig()
 * @returns {boolean}
 */
export function showsFeatureAuthor(config) {
  return !!(config.displayAsTeaser && config.featureFirst && config.featureShowAuthor);
}

/**
 * Checks a configuration for problems an author can fix (shown in the editor).
 * @param {Object} config from normalizeConfig()
 * @param {{ fixedCount?: number }} [context]
 * @returns {string[]} warning codes
 */
export function validateConfig(config, { fixedCount = 0 } = {}) {
  const warnings = [];
  if (config.source === 'tags' && !config.tags.length) warnings.push('tags-missing');
  if (config.source === 'parent' && !config.parentPath && !config.parentUseCurrentPage) {
    warnings.push('parent-missing');
  }
  if (config.source === 'parent' && config.childPagesApiRejected) warnings.push('api-invalid');
  if (config.source === 'tags' && !config.rootPath && !config.tagsUseCurrentPage) {
    warnings.push('root-missing');
  }
  if (config.source === 'fixed' && !fixedCount) warnings.push('items-missing');
  return warnings;
}

/* discovery */

const depthBelow = (path, root) => {
  const rest = root === '/' ? path.slice(1) : path.slice(root.length + 1);
  return rest ? rest.split('/').length : 0;
};
const isBelow = (path, root) => (root === '/' ? path !== '/' : path.startsWith(`${root}/`));

/** pages that may be listed (not hidden from navigation, with a path) */
export const isListable = (page) => !!page?.path
  && !PAGE_MAPPING.hidden.some((column) => isYes(columnOf(page, column)));

/**
 * The parent page of a Child pages List: its Parent page, else the current page when Use the
 * current page when empty is on, else none.
 * @param {Object} config from normalizeConfig()
 * @param {string} currentPath the current page's published path
 * @returns {string} a published path, or ''
 */
export function parentPathOf(config, currentPath = '') {
  return config.parentPath || (config.parentUseCurrentPage ? normalizePath(currentPath) : '');
}

/**
 * Parent / child pages: the pages below the parent, at most childDepth levels down.
 * @param {Object[]} pages index pages
 * @param {string} parent published path
 * @param {number} depth
 */
export function resolveParentPages(pages, parent, depth = 1) {
  if (!parent) return [];
  return pages.filter((page) => {
    const path = normalizePath(page.path);
    return isListable(page) && isBelow(path, parent) && depthBelow(path, parent) <= depth;
  });
}

/** whether a page has a tag, or one of its child tags (tcs:topic/ai matches tcs:topic/ai/genai) */
export const hasTag = (tags, tag) => tags.some((id) => id === tag || id.startsWith(`${tag}/`));

/**
 * Tag matching: any selected tag, or all of them.
 * @param {Object[]} pages
 * @param {string[]} tags
 * @param {'any'|'all'} match
 */
export function applyTagMatching(pages, tags, match = 'any') {
  if (!tags.length) return [];
  return pages.filter((page) => {
    const pageTags = listOf(columnOf(page, PAGE_MAPPING.tags[0]));
    return match === 'all' ? tags.every((tag) => hasTag(pageTags, tag))
      : tags.some((tag) => hasTag(pageTags, tag));
  });
}

/**
 * Tag-based pages: below the root (all descendants, or children only; at most maxDepth levels
 * when set) with the tags, except the page at exclude (the current page).
 */
export function resolveTagPages(pages, {
  root, tags, match, includeDescendants, maxDepth, exclude = '',
}) {
  if (!root) return [];
  const depth = includeDescendants ? (maxDepth || Infinity) : 1;
  const excluded = exclude && normalizePath(exclude);
  const below = pages.filter((page) => {
    const path = normalizePath(page.path);
    return isListable(page) && path !== excluded && isBelow(path, root)
      && depthBelow(path, root) <= depth;
  });
  return applyTagMatching(below, tags, match);
}

/* normalization */

/** a title from a page path, for pages without one: its last segment (our-story: our story) */
const titleOfPath = (path) => path.split('/').pop().replace(/-/g, ' ');

const firstColumn = (page, columns) => columns.map((column) => text(columnOf(page, column)))
  .find(Boolean) || '';

/**
 * The card of an index page: page metadata, then defaults.
 * @param {Object} page index page (utils/query-index.js)
 * @param {Object} config
 * @param {Object} [context] { sourceType, resolveUrl(path), origin }
 */
export function normalizePageToCard(page, config, context = {}) {
  const { sourceType = config.source, resolveUrl = (u) => u } = context;
  const path = normalizePath(page.path);
  // the first image that isn't the site's default social image
  const image = PAGE_MAPPING.image.map((column) => text(columnOf(page, column)))
    .find((value) => value && !DEFAULT_IMAGE.test(value)) || '';
  const modified = toISODate(columnOf(page, 'modified-date'));
  const dateISO = toISODate(firstColumn(page, PAGE_MAPPING.date))
    || toISODate(page.lastModified);
  return {
    sourceType,
    sourcePath: path,
    url: resolveUrl(path),
    title: firstColumn(page, PAGE_MAPPING.title) || titleOfPath(path),
    description: firstColumn(page, PAGE_MAPPING.description),
    image,
    imageAlt: firstColumn(page, PAGE_MAPPING.imageAlt),
    eyebrow: firstColumn(page, PAGE_MAPPING.eyebrow),
    tagIds: listOf(columnOf(page, PAGE_MAPPING.tags[0])).map(text).filter(Boolean),
    tags: [],
    dateISO,
    date: dateISO ? formatDate(dateISO, config.dateFormat).text : '',
    // last modified: the modified-date metadata, else when the page was last published
    lastModified: (modified ? Date.parse(modified) / 1000 : 0) || Number(page.lastModified) || 0,
    contentType: firstColumn(page, PAGE_MAPPING.contentType),
    readingTime: firstColumn(page, PAGE_MAPPING.readingTime),
    authorId: firstColumn(page, PAGE_MAPPING.authorId),
    subtitle: '',
    kind: '',
    theme: '',
    // the page's Card style and Card colour metadata (unsupported values are left out)
    pageKind: pick(firstColumn(page, PAGE_MAPPING.kind), CARD_KINDS, ''),
    pageTheme: pick(firstColumn(page, PAGE_MAPPING.theme), CARD_THEMES, ''),
    ctaLabel: '',
    openInNewTab: config.openInNewTab,
    external: false,
    analyticsLabel: '',
    accessibilityLabel: '',
  };
}

/** an empty card for a link that isn't an indexed page */
function linkCard(href, config, origin) {
  return {
    sourceType: 'fixed',
    sourcePath: '',
    url: href,
    title: '',
    description: '',
    image: '',
    imageAlt: '',
    eyebrow: '',
    tagIds: [],
    tags: [],
    dateISO: '',
    date: '',
    lastModified: 0,
    contentType: '',
    readingTime: '',
    authorId: '',
    subtitle: '',
    kind: '',
    theme: '',
    pageKind: '',
    pageTheme: '',
    ctaLabel: '',
    openInNewTab: config.openInNewTab,
    external: isExternal(href, origin),
    analyticsLabel: '',
    accessibilityLabel: '',
  };
}

/**
 * Applies a Fixed item's overrides over its card: field by field, an authored value wins and an
 * empty one keeps the linked page's value (the card made from the page's metadata). The item's
 * Card style and Card colour are kept apart from the page's (kind / pageKind, theme / pageTheme),
 * so the list's setting can come between them (kindOf, themeOf).
 * @param {Object} card
 * @param {Object} item the authored item values
 */
export function applyOverrides(card, item) {
  const out = { ...card };
  const set = (key, value) => {
    if (text(value)) out[key] = text(value);
  };
  set('title', item.title);
  if (!out.title) set('title', item.linkText);
  set('description', item.description);
  if (item.image) {
    out.image = text(item.image);
    out.imageAlt = text(item.imageAlt);
  } else {
    set('imageAlt', item.imageAlt);
  }
  set('eyebrow', item.eyebrow);
  set('subtitle', item.subtitle);
  set('ctaLabel', item.ctaLabel);
  set('analyticsLabel', item.analyticsLabel);
  set('accessibilityLabel', item.accessibilityLabel);
  set('kind', item.kind);
  set('theme', item.theme);
  // the item's title size, title colour and description colour (renderCard)
  const titleSize = text(item.titleSize).toLowerCase();
  if (/^h[1-6]$/.test(titleSize)) out.titleSize = titleSize;
  const titleColor = text(item.titleColor).toLowerCase();
  if (['black', 'white'].includes(titleColor)) out.titleColor = titleColor;
  const descriptionColor = text(item.descriptionColor).toLowerCase();
  if (['white', 'cdcdcd'].includes(descriptionColor)) out.descriptionColor = descriptionColor;
  // the item's CTA style, else the card style's (renderCard)
  const ctaStyle = text(item.ctaStyle);
  if (['tertiary', 'primary', 'secondary'].includes(ctaStyle)) out.ctaStyle = ctaStyle;
  if (item.tags?.length) out.tagIds = item.tags;
  if (text(item.newTab) !== '') out.openInNewTab = isYes(item.newTab);
  // the item's Display toggles: what the card leaves out (renderCard applies them)
  out.display = itemDisplay(item);
  // the item's Card hover effect (empty: the list's, revealsOnHover)
  const hover = text(item.hoverEffect).toLowerCase();
  if (HOVER_EFFECTS.includes(hover)) out.hoverEffect = hover;
  // opaque references the renderer uses: the authored image element and the item's row
  if (item.picture) out.picture = item.picture;
  if (item.ref) out.ref = item.ref;
  return out;
}

/**
 * Fixed items: each item's page (from the index, when it's an indexed page) with the item's
 * overrides, in the authored order. Unsafe or missing links are skipped.
 * @param {Object[]} items authored items ({ href, linkText, title, ... })
 * @param {Map<string, Object>} pagesByPath index pages by normalized path
 * @param {Object} config
 * @param {Object} [context] { resolveUrl(path), origin }
 */
export function resolveFixedItems(items, pagesByPath, config, context = {}) {
  const { resolveUrl = (u) => u, origin = '' } = context;
  return items.map((item) => {
    const href = text(item.href);
    if (!isSafeUrl(href)) return null;
    // a link to this site (absolute) is read as its path
    const sameSite = origin && href.toLowerCase().startsWith(origin.toLowerCase());
    const local = sameSite ? href.slice(origin.length) || '/' : href;
    const internal = local.startsWith('/');
    const page = internal ? pagesByPath.get(normalizePath(local)) : null;
    let base;
    if (page) base = normalizePageToCard(page, config, { sourceType: 'fixed', resolveUrl });
    else {
      base = linkCard(internal ? resolveUrl(local) : href, config, origin);
      base.sourcePath = internal ? normalizePath(local) : '';
      // a page of the site without data (not indexed, or not readable in the editor) is still
      // listed, titled from its path as index pages without a title are
      if (internal) base.title = titleOfPath(base.sourcePath);
    }
    const card = applyOverrides(base, item);
    card.external = isExternal(card.url, origin);
    return card.title ? card : null;
  }).filter(Boolean);
}

/* deduplicate, sort, limit */

/** the stable key of a card: its destination (path, or the full external URL), lower case */
export const dedupeKey = (card) => normalizePath(card.url || card.sourcePath).toLowerCase();

export function deduplicateCards(cards) {
  const seen = new Set();
  return cards.filter((card) => {
    const key = dedupeKey(card);
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/**
 * Sorts the cards. Manual keeps the authored order (Fixed) or, for Parent and Tags, the path
 * order (deterministic). Ties are broken by path.
 * @param {Object[]} cards
 * @param {string} orderBy manual | title | lastmodified
 * @param {string} sortOrder ascending | descending
 * @param {string} [lang]
 */
export function sortCards(cards, orderBy, sortOrder, lang) {
  const collator = new Intl.Collator(lang || undefined, { sensitivity: 'base', numeric: true });
  const byPath = (a, b) => collator.compare(a.sourcePath || a.url, b.sourcePath || b.url);
  const sign = sortOrder === 'descending' ? -1 : 1;
  let compare;
  if (orderBy === 'title') compare = (a, b) => collator.compare(a.title, b.title) || byPath(a, b);
  else if (orderBy === 'lastmodified') compare = (a, b) => (a.lastModified - b.lastModified) || byPath(a, b);
  else if (cards[0]?.sourceType === 'fixed') return [...cards];
  else compare = byPath;
  return [...cards].sort((a, b) => sign * compare(a, b));
}

export const limitCards = (cards, max) => (Number.isFinite(max) && max > 0
  ? cards.slice(0, max) : cards);

/** stable ids: the component id and a hash of the card key */
export const withIds = (cards, componentId) => cards.map((card) => ({
  ...card,
  id: `${componentId}-item-${hash(dedupeKey(card))}`,
}));

/**
 * The items of a fixed list: the Pages property in its order, a List Item for one of the pages
 * in that page's place (it changes the card), then the other List Items in their order.
 * @param {string[]} pages page paths (Pages)
 * @param {Object[]} items List Items ({ href, ... })
 * @param {(path: string) => string} [keyOf] the comparable form of a path
 * @returns {Object[]}
 */
export function mergeFixedItems(pages, items, keyOf = normalizePath) {
  const byKey = new Map();
  items.forEach((item) => {
    const key = keyOf(item.href || '');
    if (key && !byKey.has(key)) byKey.set(key, item);
  });
  const used = new Set();
  const fromPages = pages.map((href) => {
    const item = byKey.get(keyOf(href));
    if (item) used.add(item);
    return item || { href };
  });
  return [...fromPages, ...items.filter((item) => !used.has(item))];
}

/**
 * The whole pipeline for a source.
 * @param {Object} config
 * @param {Object} data { pages, items, currentPath, resolveUrl, origin, lang }
 * @returns {Object[]} cards with ids
 */
export function buildCards(config, data) {
  const {
    pages = [], items = [], currentPath = '', resolveUrl = (u) => u, origin = '', lang,
  } = data;
  let cards = [];
  if (config.source === 'parent') {
    cards = resolveParentPages(pages, parentPathOf(config, currentPath), config.childDepth)
      .map((page) => normalizePageToCard(page, config, { sourceType: 'parent', resolveUrl }));
  } else if (config.source === 'tags') {
    const root = config.rootPath || (config.tagsUseCurrentPage ? normalizePath(currentPath) : '');
    cards = resolveTagPages(pages, {
      root,
      tags: config.tags,
      match: config.tagMatch,
      includeDescendants: config.includeDescendants,
      maxDepth: config.maxDepth,
      // a list of related pages never lists the page it is on
      exclude: currentPath,
    }).map((page) => normalizePageToCard(page, config, { sourceType: 'tags', resolveUrl }));
  } else {
    const pagesByPath = new Map(pages.map((page) => [normalizePath(page.path), page]));
    cards = resolveFixedItems(items, pagesByPath, config, { resolveUrl, origin });
  }
  const sorted = sortCards(deduplicateCards(cards), config.orderBy, config.sortOrder, lang);
  return withIds(limitCards(sorted, config.maxItems), config.componentId || 'list');
}
