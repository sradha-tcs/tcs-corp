/**
 * Fixed List data: the List's configuration (blocks/list/list-data.js) with its source fixed to
 * the Fixed list, without the DOM (unit tested in test/fixed-list). Everything else (List Items,
 * overrides, order, limit, cards) is the List's own code.
 */
import { normalizeConfig } from '../list/list-data.js';

/** the component type of the Fixed List in the data layer */
export const FIXED_LIST_TYPE = 'tcs-corp/components/fixed-list';

/** what to do without items: no fallback items, a Fixed List has no other source */
const EMPTY_BEHAVIORS = ['hide', 'message'];

/**
 * The List's configuration for a Fixed List: always the Fixed list source (a source row in
 * markup made by hand isn't read) and, when there are no items, Hide or a message (the List's
 * fallback items are the same List Items, so a fallback value shows the message).
 * @param {Object<string, string>} raw the authored properties (lower-case keys, text values)
 * @returns {Object} the configuration (normalizeConfig in blocks/list/list-data.js)
 */
export function normalizeFixedConfig(raw = {}) {
  const config = normalizeConfig({ ...raw, source: 'fixed' });
  if (!EMPTY_BEHAVIORS.includes(config.emptyBehavior)) config.emptyBehavior = 'message';
  return config;
}

/**
 * Whether the items need the query index: an item that links to a page of the site (a path),
 * as the List decides; external links only don't load it.
 * @param {{ href: string }[]} items
 * @returns {boolean}
 */
export const needsIndex = (items = []) => items.some((item) => String(item.href || '').startsWith('/'));
