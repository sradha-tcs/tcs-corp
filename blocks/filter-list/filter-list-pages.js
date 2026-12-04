/*
 * Filter List pagination (pure, unit tested in test/filter-list/filter-list-pages.test.mjs):
 * the number of pages and the page numbers to show, with gaps (null) where pages are left out.
 */

/**
 * The number of pages of a list.
 * @param {number} items the standard cards
 * @param {number} size the cards per page
 * @returns {number} at least 1
 */
export const pageCount = (items, size) => Math.max(1, Math.ceil(items / Math.max(1, size)));

const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

/**
 * The page numbers to show: every page when they fit, else the first, the last, the current
 * page with its neighbours and a gap (null) for the pages left out (1 … 4 5 6 … 12).
 * @param {number} current the current page, from 1
 * @param {number} total the number of pages
 * @param {number} [siblings] the pages shown on each side of the current one
 * @returns {Array<number|null>}
 */
export function pageItems(current, total, siblings = 1) {
  const slots = siblings * 2 + 5;
  if (total <= slots) return range(1, total);
  const page = Math.min(Math.max(1, current), total);
  const left = Math.max(page - siblings, 1);
  const right = Math.min(page + siblings, total);
  const leftGap = left > 2;
  const rightGap = right < total - 2;
  const edge = siblings * 2 + 3;
  if (!leftGap) return [...range(1, edge), null, total];
  if (!rightGap) return [1, null, ...range(total - edge + 1, total)];
  return [1, null, ...range(left, right), null, total];
}
