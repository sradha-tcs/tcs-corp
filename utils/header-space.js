/**
 * Header space utils: the height the header takes once loaded (the logo bar; a header Canvas lies
 * on the hero and takes no header space), remembered per breakpoint, so the next pages reserve
 * exactly that space before the header loads and nothing moves when it arrives (no layout shift).
 * Without a remembered height, styles/styles.css reserves the logo bar (--header-reserved).
 *
 * The header over the first block (TCS Header option Header over the first block): the
 * mode is <html data-header-overlay> ('always', 'never'; none: automatic, over an opening light
 * Hero), which styles/styles.css needs before the header loads. It is remembered too ('auto' for
 * automatic), so the next pages lay the page out for it from the start. On a visitor's first page
 * (nothing remembered) the page starts in FIRST_VISIT_OVERLAY, the mode the site's Navigation
 * pages use, unless the page declares one (metadata header-overlay); the header applies the
 * nav's own mode when it loads, so a guess only decides the first paint (no layout shift when
 * it matches).
 */
/**
 * the header's own devices (blocks/tcs-header: its desktop logo bar from 1024px, KB-D-077; the
 * --nav-height of styles/styles.css), not the D2 ranges of utils/viewport.js, so a remembered
 * height always belongs to the header's layout at that width
 * @returns {'desktop'|'tablet'|'mobile'}
 */
function headerBreakpoint() {
  if (window.matchMedia('(min-width: 1024px)').matches) return 'desktop';
  return window.matchMedia('(min-width: 641px)').matches ? 'tablet' : 'mobile';
}

// v2: heights remembered before the header Canvas left the header's flow included the Canvas;
// v3: tablet heights remembered before the tablet bar went from 124px to 90px
const key = () => `header-height-v4-${headerBreakpoint()}`;
const MIN_HEADER_HEIGHTS = { mobile: 5.625, tablet: 5.625, desktop: 7.75 };
const OVERLAY_KEY = 'header-overlay-v1';
const OVERLAYS = ['always', 'never'];

/**
 * the mode a visitor's first page starts in: Always, as every Navigation page sets Header over
 * the first block today (language masters, block library); change it with the nav pages
 */
export const FIRST_VISIT_OVERLAY = 'always';

// true while the page shows the first-visit guess and no header has set its own mode yet
let overlayGuessed = false;

const isKnownOverlay = (mode) => OVERLAYS.includes(mode) || mode === 'auto';
const POSITION_KEY = 'header-position-v1';
const POSITION_VIEWS_KEY = 'header-position-views-v1';
const POSITION_VIEWS = ['desktop', 'tablet', 'mobile'];

function applyPosition(mode, views = {}) {
  document.documentElement.dataset.headerPosition = mode === 'float' ? 'float' : 'sticky';
  POSITION_VIEWS.forEach((view) => {
    const attribute = `headerPosition${view[0].toUpperCase()}${view.slice(1)}`;
    const position = views?.[view];
    if (position === 'float' || position === 'sticky') {
      document.documentElement.dataset[attribute] = position;
    } else {
      delete document.documentElement.dataset[attribute];
    }
  });
}

function applyOverlay(mode) {
  if (OVERLAYS.includes(mode)) document.documentElement.dataset.headerOverlay = mode;
  else delete document.documentElement.dataset.headerOverlay;
}

/**
 * the overlay mode a page declares (metadata header-overlay: always / never, e.g. a bulk metadata
 * column matching the TCS Header's option): known on a visitor's first page too, so the first
 * block doesn't move when the header arrives (no layout shift)
 */
const authoredOverlay = () => {
  const value = document.head?.querySelector('meta[name="header-overlay"]')?.content?.trim().toLowerCase();
  return OVERLAYS.includes(value) ? value : '';
};

/**
 * The overlay mode to lay the page out in before the header loads.
 * @param {string} authored the page's metadata header-overlay ('always', 'never' or '')
 * @param {string|null} remembered the last header's mode ('always', 'never', 'auto'; null: none)
 * @returns {string} 'always', 'never' or 'auto'
 */
export function initialOverlay(authored, remembered) {
  if (OVERLAYS.includes(authored)) return authored;
  if (isKnownOverlay(remembered)) return remembered;
  return FIRST_VISIT_OVERLAY;
}

/**
 * reserves the remembered header height (on <html>, --header-reserved), if there is one, and
 * applies the remembered header overlay mode
 */
export function reserveHeaderSpace() {
  try {
    const breakpoint = headerBreakpoint();
    const rem = parseFloat(localStorage.getItem(key()));
    if (rem > 0) {
      const height = Math.max(rem, MIN_HEADER_HEIGHTS[breakpoint]);
      document.documentElement.style.setProperty('--header-reserved', `${height}rem`);
    }
    const authored = authoredOverlay();
    const remembered = localStorage.getItem(OVERLAY_KEY);
    overlayGuessed = !authored && !isKnownOverlay(remembered);
    applyOverlay(initialOverlay(authored, remembered));
    const position = localStorage.getItem(POSITION_KEY);
    applyPosition(position);
    try {
      applyPosition(position, JSON.parse(localStorage.getItem(POSITION_VIEWS_KEY)));
    } catch {
      localStorage.removeItem(POSITION_VIEWS_KEY);
    }
  } catch {
    // no storage (private mode): the first-visit mode
    const authored = authoredOverlay();
    overlayGuessed = !authored;
    applyOverlay(initialOverlay(authored, null));
  }
}

/**
 * Remembers the loaded header's height for the current breakpoint.
 * @param {Element} header
 */
export function rememberHeaderSpace(header) {
  try {
    const rem = header.offsetHeight / 16;
    if (rem > 0) localStorage.setItem(key(), String(rem));
  } catch {
    // no storage: nothing to remember
  }
}

/**
 * Applies the header overlay mode (on <html>, data-header-overlay) and remembers it.
 * @param {string} mode 'always', 'never', or anything else for automatic
 */
export function setHeaderOverlay(mode) {
  overlayGuessed = false;
  applyOverlay(mode);
  try {
    localStorage.setItem(OVERLAY_KEY, OVERLAYS.includes(mode) ? mode : 'auto');
  } catch {
    // no storage: applied to this page only
  }
}

export function setHeaderPosition(mode, views = {}) {
  applyPosition(mode, views);
  try {
    localStorage.setItem(POSITION_KEY, mode === 'float' ? 'float' : 'sticky');
    const positions = Object.fromEntries(POSITION_VIEWS
      .filter((view) => ['float', 'sticky'].includes(views?.[view]))
      .map((view) => [view, views[view]]));
    localStorage.setItem(POSITION_VIEWS_KEY, JSON.stringify(positions));
  } catch {
    // no storage: applied to this page only
  }
}

/**
 * Called once the header's Navigation page has loaded: if the page still shows the first-visit
 * guess because no TCS Header set a mode (a nav without one, or no nav), it gets the automatic
 * layout, as before the guess existed. A remembered or declared mode is never changed here.
 */
export function settleHeaderOverlay() {
  if (!overlayGuessed) return;
  overlayGuessed = false;
  applyOverlay('auto');
}
