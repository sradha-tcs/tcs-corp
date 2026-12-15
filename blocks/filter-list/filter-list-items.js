/*
 * Filter List item roles (pure, unit tested in test/filter-list/filter-list-items.test.mjs). A
 * Filter Page item's Use (pageRole):
 * - listed: a page of the Manual List (Datasource Manual List)
 * - featured: a featured page (Featured rule Manual)
 * - crawler: a link in the delivered HTML for crawlers that don't run JavaScript (the block's
 *   cards are built in the browser from the query index, so its HTML would otherwise hold no
 *   page links); the block ignores it, and its cards replace it in the browser
 */

export const PAGE_ROLES = ['listed', 'featured', 'crawler'];

/**
 * The role of a Filter Page item from its Use cell text; Listed for anything else (items
 * authored before the Use field).
 * @param {string} text
 * @returns {'listed'|'featured'|'crawler'}
 */
export function pageRoleOf(text) {
  const role = String(text || '').trim().toLowerCase();
  return PAGE_ROLES.includes(role) ? role : 'listed';
}
