/**
 * Navigation tracking: where in the site header a click happened (logo, utility links, the menu
 * and its levels, the mega menu drill-down, header search, the header Conversation Canvas), from
 * the selectors of utils/martech-site.js (NAV_ITEMS), as flat fields of the cmp:click the data
 * layer decorator pushes. No labels or paths are hard-coded: the menu comes from the nav page.
 */

import { HEADER_SELECTOR, NAV_ITEMS, NAV_PARENTS } from '../../utils/martech-site.js';

const label = (el) => (el?.getAttribute?.('aria-label') || el?.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 100);

/** the menu item a level 2 or 3 entry belongs to (its parent's label) */
function parentOf(el, level) {
  const [container, item] = NAV_PARENTS[level] || [];
  return container ? label(el.closest(container)?.querySelector(item)) : '';
}

/**
 * The navigation context of a clicked element: empty outside the header.
 * @param {Element} el
 * @returns {{ navArea?: 'header', navType?: string, navLevel?: number, navParent?: string }}
 */
export function navigationContext(el) {
  // the site header only (a TCS Header block in a page's content, e.g. a block library, isn't)
  if (!el?.closest?.(HEADER_SELECTOR)) return {};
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
