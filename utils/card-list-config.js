/**
 * Card list config utils: the presentation settings shared by the blocks that show cards from
 * the TCS DS Figma List variations (List, Cards), without the DOM (unit tested). The fields are
 * the shared groups of models/_card-list.json; the rendering is decorators/card-list-decorator.js.
 */
import { isSafeUrl } from './links.js';

// half-image: Figma "Theme Card: Half Image", the text on a white card above its image
export const CARD_STYLES = ['image', 'half-image', 'panel', 'report', 'stat', 'mixed'];
export const CARD_KINDS = ['image', 'half-image', 'panel', 'report', 'stat'];
export const CARD_THEMES = ['dark', 'navy', 'brand', 'blue', 'brand-light', 'grey', 'mid-grey', 'gradient', 'image'];
export const IMAGE_RATIOS = ['16-9', '1-1', '4-3', '3-2'];
export const PANEL_HEIGHTS = ['auto', 'portrait', 'compact'];
export const DATE_FORMATS = ['dd-mmm-yy', 'dd-mm-yyyy', 'mm-dd-yyyy', 'mmm-d-yyyy', 'dd/mm/yy',
  'do-mmmm-yyyy'];
export const HEADINGS = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'];
export const BREAKPOINTS = ['desktop', 'tablet', 'mobile'];
/**
 * The List and Cards breakpoints (D2, KB-D-126): the minimum widths of tablet and desktop in px
 * (mobile below 600px, tablet 600-1199px, desktop from 1200px), the same as the media queries of
 * styles/card-list.css (test/cards/card-list-breakpoints.test.mjs keeps them in step)
 */
export const CARD_LIST_BREAKPOINTS = { tablet: 600, desktop: 1200 };
// carousel: a horizontal scroll of Columns cards per view, previous / next on the images
export const DISPLAY_MODES = ['grid', 'horizontal-scroll', 'carousel'];
export const STYLE_OPTIONS = ['stat-compact', 'dividers', 'header-center', 'impact-cards',
  'elevated-cards', 'elevated-grey'];
/**
 * Card hover effect (Display tab, KB-D-081): none, or reveal (Panel cards: the call to action,
 * and on an Image background the description, shown on hover and keyboard focus)
 */
export const HOVER_EFFECTS = ['none', 'reveal'];

/**
 * Impact cards (Style option impact-cards, "Proven impact and outcomes"): three image cards per
 * row from the tablet up, unless the block's Layout sets its own columns
 */
const IMPACT_COLUMNS = { desktop: 3, tablet: 3 };
export const YES = ['yes', 'true', '1', 'on', 'y'];

/** responsive defaults (TCS DS Figma List variations: 1440 / 1024 / 402 frames) */
export const RESPONSIVE_DEFAULTS = {
  desktop: {
    mode: 'grid', columns: 4, gap: 24, visible: 4.2, cardWidth: 0, controls: false, indicator: false,
  },
  tablet: {
    mode: 'grid', columns: 4, gap: 24, visible: 3.3, cardWidth: 0, controls: false, indicator: false,
  },
  mobile: {
    mode: 'grid', columns: 1, gap: 16, visible: 1.2, cardWidth: 0, controls: false, indicator: true,
  },
};

/** the presentation property names (normalized: lower case, no dashes), to tell property rows */
export const PRESENTATION_PROPERTIES = [
  // header
  'title', 'titletype', 'description', 'link', 'linktext', 'linktype', 'listlabel', 'componentid',
  // cards
  'displayasteaser', 'cardstyle', 'cardtheme', 'imageratio', 'panelheight', 'hovereffect', 'featurefirst',
  'linkitems', 'openinnewtab', 'showimage', 'showeyebrow', 'showtags', 'showdescription',
  'showdate', 'dateformat', 'showcta', 'imageloading',
  // layout and scroll
  ...BREAKPOINTS.flatMap((bp) => ['mode', 'columns', 'gap', 'visible', 'cardwidth', 'controls', 'indicator']
    .map((key) => `${bp}${key}`)),
  'equalheight', 'stretchcards', 'scrollsnap', 'snapalign', 'hidescrollbar', 'mousedrag',
  'touchswipe', 'keyboardscrolling', 'scrollstep', 'loop', 'initialindex', 'edgepadding',
  'reducedmotion',
  // advanced
  'emptybehavior', 'emptymessage', 'analyticsenabled', 'classes',
];

export const text = (value) => String(value ?? '').trim();
export const isYes = (value) => YES.includes(text(value).toLowerCase());
export const pickValue = (value, allowed, fallback) => {
  const v = text(value).toLowerCase();
  return allowed.includes(v) ? v : fallback;
};
export const flag = (value, fallback) => (text(value) === '' ? fallback : isYes(value));
export const number = (value, fallback, { min = -Infinity, max = Infinity } = {}) => {
  const n = parseFloat(value);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
};
export const integer = (value, fallback, range) => Math.round(number(value, fallback, range));

/** a path as the index lists it: no .html, query or hash, no trailing slash but the root's */
/**
 * The label of a content type (content-type metadata, e.g. case-study): the taxonomy label of its
 * tag (…:content-type/case-study) when the card has it, else the value in words (Case study).
 * @param {string} contentType
 * @param {string[]} tagIds the card's tag IDs
 * @param {Map<string, string>} labels tag labels by ID
 */
export function contentTypeLabel(contentType, tagIds = [], labels = new Map()) {
  const value = text(contentType);
  if (!value) return '';
  const tag = tagIds.find((id) => id.endsWith(`content-type/${value}`));
  const words = value.replace(/[-_]+/g, ' ');
  return labels.get(tag) || `${words.charAt(0).toUpperCase()}${words.slice(1)}`;
}

/** whether a tag ID is a content type tag (…:content-type/case-study) */
export const isContentTypeTag = (id) => /(^|[:/])content-type\//.test(text(id));

/**
 * The tag labels a card shows, at most `max`: without its content type tags when the content
 * type is hidden (Show content type off), so the next tags take their place.
 * @param {{ tags: string[], tagIds?: string[] }} card labels in the order of their IDs
 * @param {{ contentType?: boolean, max?: number }} [options]
 * @returns {string[]}
 */
export function visibleTags(card, { contentType = true, max = Infinity } = {}) {
  const tags = (card.tags || [])
    .filter((_, i) => contentType || !isContentTypeTag(card.tagIds?.[i]));
  return tags.slice(0, max);
}

export const normalizePath = (path) => text(path).replace(/[?#].*$/, '').replace(/\.html$/, '')
  .replace(/(.)\/$/, '$1');

/** a safe, DOM id: letters, digits, - and _, starting with a letter (else the prefix is added) */
export function toSafeId(value, prefix = 'list') {
  const id = text(value).toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '');
  if (!id) return '';
  return /^[a-z]/.test(id) ? id : `${prefix}-${id}`;
}

/** a short stable hash (djb2, base 36) */
export function hash(value) {
  let h = 5381;
  [...String(value)].forEach((c) => {
    h = ((h * 33) ^ c.charCodeAt(0)) >>> 0; // eslint-disable-line no-bitwise
  });
  return h.toString(36);
}

/** a link that can be rendered (utils/links.js, re-exported for the card data modules) */
export { isSafeUrl };

/** whether a link leaves the site */
export const isExternal = (href, origin = '') => /^https?:\/\//i.test(href)
  && (!origin || !href.toLowerCase().startsWith(origin.toLowerCase()));

/** a date (YYYY-MM-DD, an ISO date-time or a timestamp in seconds) as YYYY-MM-DD, or '' */
export function toISODate(value) {
  const v = text(value);
  if (/^\d{4}-\d{2}-\d{2}/.test(v)) return v.slice(0, 10);
  if (/^\d{9,13}$/.test(v)) {
    const ms = v.length > 10 ? Number(v) : Number(v) * 1000;
    const date = new Date(ms);
    return Number.isNaN(date.getTime()) ? '' : date.toISOString().slice(0, 10);
  }
  return '';
}

/**
 * The card kind (Card style), the first that applies:
 * 1. the item's own Card style (List Item, Card; source-generated cards have none)
 * 2. the list's Card style, unless Mixed (by page): a style forces every card
 * 3. the page's card-style metadata (card.pageKind: the linked or listed page's)
 * 4. automatic: report for Report pages, panel for pages without an image, image otherwise
 * Unknown values are skipped, so a card always gets a supported kind.
 * @param {Object} card { kind, pageKind, contentType, image }
 * @param {string} cardStyle the list's Card style
 * @returns {string} one of CARD_KINDS
 */
export function kindOf(card, cardStyle) {
  if (CARD_KINDS.includes(card.kind)) return card.kind;
  if (CARD_KINDS.includes(cardStyle)) return cardStyle;
  if (CARD_KINDS.includes(card.pageKind)) return card.pageKind;
  if (/report/i.test(card.contentType)) return 'report';
  return card.image ? 'image' : 'panel';
}

/**
 * The card colour (Card colour), the first that applies:
 * 1. the item's own Card colour (List Item, Card)
 * 2. the list's Card colour
 * 3. the page's card-theme metadata (card.pageTheme)
 * 4. '': the default colour of the card's style
 * Unknown values are skipped (no class is made from them).
 * @param {Object} card { theme, pageTheme }
 * @param {string} cardTheme the list's Card colour
 * @returns {string} one of CARD_THEMES, or ''
 */
export function themeOf(card, cardTheme) {
  return [card.theme, cardTheme, card.pageTheme].find((theme) => CARD_THEMES.includes(theme)) || '';
}

/**
 * Whether a card reveals on hover (Card hover effect Reveal on hover), the first that applies:
 * 1. the item's own Card hover effect (List Item: None or Reveal on hover; empty: the list's)
 * 2. the list's (or Cards') Card hover effect
 * Only Panel cards have the effect; other card styles ignore it.
 * @param {{ hoverEffect?: string }} card
 * @param {{ hoverEffect?: string }} config the normalized presentation
 * @param {string} kind the card's kind (kindOf)
 * @returns {boolean}
 */
export function revealsOnHover(card, config, kind) {
  if (kind !== 'panel') return false;
  const own = text(card.hoverEffect).toLowerCase();
  return (HOVER_EFFECTS.includes(own) ? own : config.hoverEffect) === 'reveal';
}

/**
 * Whether a card shows its call to action: a List Item's own Show Action Label (the List's Show
 * call to action never applies to it), else the configuration's Show call to action (Cards; the
 * List's applies to Child pages with Panel cards only, on for its other cards: ctaToggleApplies).
 * @param {Object} config the normalized presentation
 * @param {{ showActionLabel?: boolean }} [display] the card's own Display toggles
 * @returns {boolean}
 */
export function showsCta(config, display = {}) {
  return typeof display.showActionLabel === 'boolean' ? display.showActionLabel : !!config.showCta;
}

/**
 * The feature card's call to action (First card as feature), its one link: the card's own Call to
 * action label, shown while the card has a link and shows its call to action (showsCta), in the
 * card's CTA style (List Item), else Secondary. No label: no call to action, and the feature card
 * has no link at all (its title isn't a link).
 * @param {{ url?: string, ctaLabel?: string, ctaStyle?: string }} card
 * @param {{ linkItems?: boolean, showCta?: boolean }} display the card's presentation (displayOf)
 * @returns {{ label: string, type: string }|null}
 */
export function featureCta(card, display) {
  const label = text(card.ctaLabel);
  if (!label || !card.url || !display.linkItems || !display.showCta) return null;
  return { label, type: ['primary', 'secondary', 'tertiary'].includes(card.ctaStyle) ? card.ctaStyle : 'secondary' };
}

/**
 * The authored values with the block's Style options: AEM delivers the Style options field
 * (`classes`) as block classes, not as a row (only markup made by hand has a classes row), so
 * the classes of the block that are Style options join the row's.
 * @param {Object<string, string>} raw the block's property values
 * @param {Iterable<string>} classNames the block's classes
 * @returns {Object<string, string>}
 */
export function withStyleClasses(raw = {}, classNames = []) {
  const fromClasses = [...classNames].filter((name) => STYLE_OPTIONS.includes(name));
  if (!fromClasses.length) return raw;
  return { ...raw, classes: [text(raw.classes), ...fromClasses].filter(Boolean).join(',') };
}

/**
 * Normalizes the authored presentation properties (lower-case keys, text values): missing or
 * invalid values get their defaults, so a configuration never breaks rendering.
 * @param {Object<string, string>} raw
 * @param {{ idPrefix?: string }} [options] the prefix of ids that don't start with a letter
 * @returns {Object}
 */
export function normalizePresentation(raw = {}, { idPrefix = 'list' } = {}) {
  const get = (key) => raw[key];
  let styleOptions = [...new Set(text(get('classes')).split(',').map(text)
    .filter((name) => STYLE_OPTIONS.includes(name)))];
  // Elevated cards, grey (logos, awards) is Elevated cards on a grey card: it brings Elevated cards
  if (styleOptions.includes('elevated-grey') && !styleOptions.includes('elevated-cards')) {
    styleOptions.splice(styleOptions.indexOf('elevated-grey'), 0, 'elevated-cards');
  }
  // Elevated cards and Impact cards are two looks of the same white card: Elevated cards wins
  if (styleOptions.includes('elevated-cards')) {
    styleOptions = styleOptions.filter((name) => name !== 'impact-cards');
  }
  const impact = styleOptions.includes('impact-cards');
  const responsive = {};
  BREAKPOINTS.forEach((bp) => {
    const d = impact && IMPACT_COLUMNS[bp]
      ? { ...RESPONSIVE_DEFAULTS[bp], columns: IMPACT_COLUMNS[bp] } : RESPONSIVE_DEFAULTS[bp];
    const cardWidth = number(get(`${bp}cardwidth`), 0, { min: 0, max: 1200 });
    const mode = pickValue(get(`${bp}mode`), DISPLAY_MODES, d.mode);
    const columns = integer(get(`${bp}columns`), d.columns, { min: 1, max: 6 });
    // Carousel: Columns whole cards per view, previous / next always, no indicator
    const carousel = mode === 'carousel';
    responsive[bp] = {
      mode,
      columns,
      gap: number(get(`${bp}gap`), d.gap, { min: 0, max: 120 }),
      visible: carousel ? columns : number(get(`${bp}visible`), d.visible, { min: 1, max: 8 }),
      cardWidth: !carousel && cardWidth >= 120 ? cardWidth : 0,
      controls: carousel || flag(get(`${bp}controls`), d.controls),
      indicator: !carousel && flag(get(`${bp}indicator`), d.indicator),
    };
  });
  return {
    componentId: toSafeId(get('componentid'), idPrefix),
    emptyMessage: text(get('emptymessage')),
    linkItems: flag(get('linkitems'), true),
    showDescription: flag(get('showdescription'), true),
    showDate: flag(get('showdate'), true),
    dateFormat: pickValue(get('dateformat'), DATE_FORMATS, 'dd-mmm-yy'),
    displayAsTeaser: flag(get('displayasteaser'), true),
    showImage: flag(get('showimage'), true),
    showEyebrow: flag(get('showeyebrow'), true),
    showTags: flag(get('showtags'), true),
    showCta: flag(get('showcta'), true),
    openInNewTab: flag(get('openinnewtab'), false),
    imageLoading: pickValue(get('imageloading'), ['lazy', 'eager'], 'lazy'),
    analytics: flag(get('analyticsenabled'), true),
    listLabel: text(get('listlabel')),
    cardStyle: pickValue(get('cardstyle'), CARD_STYLES, 'image'),
    cardTheme: pickValue(get('cardtheme'), ['', ...CARD_THEMES], ''),
    imageRatio: pickValue(get('imageratio'), IMAGE_RATIOS, '16-9'),
    panelHeight: pickValue(get('panelheight'), PANEL_HEIGHTS, 'portrait'),
    // opt-in: blocks authored before have no hover effect
    hoverEffect: pickValue(get('hovereffect'), HOVER_EFFECTS, 'none'),
    featureFirst: flag(get('featurefirst'), false),
    styleOptions,
    // responsive
    responsive,
    snap: flag(get('scrollsnap'), true),
    snapAlign: pickValue(get('snapalign'), ['start', 'center'], 'start'),
    hideScrollbar: flag(get('hidescrollbar'), true),
    drag: flag(get('mousedrag'), true),
    swipe: flag(get('touchswipe'), true),
    keyboard: flag(get('keyboardscrolling'), true),
    step: pickValue(get('scrollstep'), ['one-card', 'viewport'], 'one-card'),
    loop: flag(get('loop'), false),
    initialIndex: integer(get('initialindex'), 0, { min: 0, max: 200 }),
    edge: pickValue(get('edgepadding'), ['bleed', 'none'], 'bleed'),
    reducedMotion: flag(get('reducedmotion'), true),
    equalHeight: flag(get('equalheight'), false),
    stretch: flag(get('stretchcards'), true),
  };
}
