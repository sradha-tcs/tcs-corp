/*
 * Child Pages List (blocks/child-pages-list): the parts without the DOM, unit tested in
 * test/child-pages-list. The block lists the child pages of a page with the List block's data
 * (blocks/list/list-data.js, source Child pages) and the shared card list presentation; markup an
 * Edge Function rendered (data-edge-rendered="child-pages-list") is kept as delivered.
 */

export const BLOCK_NAME = 'child-pages-list';

/** the attribute an Edge Function sets on the block it rendered, with the block name */
export const EDGE_ATTRIBUTE = 'data-edge-rendered';

/**
 * Whether the block's markup was rendered by an Edge Function (its cards are in the HTML).
 * @param {Element} block
 * @returns {boolean}
 */
export const isEdgeRendered = (block) => block?.getAttribute?.(EDGE_ATTRIBUTE) === BLOCK_NAME;

/**
 * The List configuration of a Child Pages List (normalizeConfig input): the List source is always
 * Child pages, and there are no List Items to fall back to (Fallback shows the message).
 * @param {Object<string, string>} raw the authored properties (lower-case keys, text values)
 * @returns {Object<string, string>}
 */
export function childPagesRaw(raw = {}) {
  const out = { ...raw, source: 'parent' };
  if (String(out.emptybehavior || '').trim().toLowerCase() === 'fallback') out.emptybehavior = 'message';
  return out;
}

/**
 * The scroller options as data attributes of the scroller (`div.list-scroller`): written by the
 * client rendering and expected in Edge-rendered markup, so the scroller starts without the
 * authored properties.
 * @param {Object} config from normalizeConfig()
 * @returns {Object<string, string>} dataset entries
 */
export function scrollDataset(config = {}) {
  return {
    scrollStep: config.step === 'viewport' ? 'viewport' : 'one-card',
    scrollLoop: String(!!config.loop),
    scrollDrag: String(config.drag !== false),
    scrollKeyboard: String(config.keyboard !== false),
    scrollInitialIndex: String(Math.max(0, Number.parseInt(config.initialIndex, 10) || 0)),
  };
}

/**
 * The createScroller options from the scroller's data attributes (the defaults of the List's
 * Scroll options where an attribute is missing or invalid).
 * @param {DOMStringMap|Object<string, string>} dataset
 * @returns {{ step: string, loop: boolean, drag: boolean, keyboard: boolean,
 *   initialIndex: number }}
 */
export function scrollOptionsOf(dataset = {}) {
  const flag = (value, fallback) => {
    const v = String(value ?? '').trim().toLowerCase();
    return v === '' ? fallback : v === 'true';
  };
  const index = Number.parseInt(dataset.scrollInitialIndex, 10);
  return {
    step: dataset.scrollStep === 'viewport' ? 'viewport' : 'one-card',
    loop: flag(dataset.scrollLoop, false),
    drag: flag(dataset.scrollDrag, true),
    keyboard: flag(dataset.scrollKeyboard, true),
    initialIndex: Number.isFinite(index) && index > 0 ? Math.min(index, 200) : 0,
  };
}

/**
 * The data layer entries of Edge-rendered cards (trackCardList), from what the markup carries:
 * the cards' data-cmp-id / data-cmp-position, their title, link and date.
 * @param {{ id: string, position: number, title: string, url: string, dateISO: string }[]} items
 * @returns {Object[]} cards in position order
 */
export function cardsFromItems(items = []) {
  return items
    .filter((item) => item.id)
    .sort((a, b) => (a.position || 0) - (b.position || 0))
    .map((item) => ({
      id: item.id,
      title: item.title || '',
      description: '',
      analyticsLabel: '',
      url: item.url || '',
      dateISO: item.dateISO || '',
    }));
}
