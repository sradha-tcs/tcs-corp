/**
 * Navigation tracking: where in the site header a click happened (logo, utility links, the menu
 * and its levels, the mega menu drill-down, header search, the header Conversation Canvas), from
 * the classes blocks/header and blocks/tcs-header build, as flat fields of the cmp:click the data
 * layer decorator pushes. No labels or paths are hard-coded: the menu comes from the nav page.
 */

/** [selector, navType, level]: the most specific first (an element matches the first) */
const NAV_ITEMS = [
  ['.tcs-header-brand, .nav-brand', 'logo', 0],
  ['.tcs-header-menu-toggle', 'menu-toggle', 0],
  ['.tcs-header-search-form, .tcs-header-mobile-search', 'search', 0],
  ['.tcs-header-l3-back', 'megamenu-back', 3],
  ['.tcs-header-l3-link', 'megamenu', 3],
  ['.tcs-submenu-drill', 'megamenu-expand', 2],
  ['.tcs-submenu-link', 'megamenu', 2],
  ['.tcs-accordion-toggle', 'menu-expand', 1],
  ['.tcs-accordion-label', 'menu', 1],
  ['.nav-canvas', 'canvas', 0],
  ['.tcs-header-group, .nav-tools', 'utility', 0],
];

const label = (el) => (el?.getAttribute?.('aria-label') || el?.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 100);

/** the menu item a level 2 or 3 entry belongs to (its parent's label) */
function parentOf(el, level) {
  if (level === 2) return label(el.closest('.tcs-accordion-item')?.querySelector('.tcs-accordion-label'));
  if (level === 3) return label(el.closest('.tcs-header-l3-panel')?.querySelector('.tcs-header-l3-list'));
  return '';
}

/**
 * The navigation context of a clicked element: empty outside the header.
 * @param {Element} el
 * @returns {{ navArea?: 'header', navType?: string, navLevel?: number, navParent?: string }}
 */
export function navigationContext(el) {
  // the site header only (a TCS Header block in a page's content, e.g. a block library, isn't)
  if (!el?.closest?.('header, .nav-wrapper')) return {};
  const [, navType, level] = NAV_ITEMS.find(([selector]) => el.closest(selector)) || [null, 'header', 0];
  return {
    navArea: 'header',
    navType,
    navLevel: level || undefined,
    navParent: parentOf(el, level) || undefined,
  };
}

/** the click context provider */
export const navigationClickContext = (el) => navigationContext(el);
