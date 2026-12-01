/**
 * Card tracking: the card a click happened on in a List or Cards block (decorators/card-list-
 * decorator.js: one data-cmp-id and data-cmp-position per card), with the card style of the
 * block, whether it is the featured card and the card's content type (data-cmp-category, the
 * page's content-type metadata or the Card's Content type: e.g. press releases, events, investor
 * reports), as flat fields of the cmp:click the data layer decorator pushes. Featured content,
 * newsroom, event and investor listings are List / Cards blocks, told apart by these values.
 */

/**
 * The card context of a clicked element: empty outside a card (e.g. the scroller's buttons).
 * @param {Element} el
 * @returns {{ cardList?: string, cardStyle?: string, cardFeatured?: true, cardCategory?: string }}
 */
export function cardContext(el) {
  const block = el?.closest?.('.card-list');
  const card = el?.closest?.('[data-cmp-position]');
  if (!block || !card || !block.contains(card)) return {};
  const style = [...(block.classList || [])].find((name) => name.startsWith('style-'));
  return {
    cardList: block.classList.contains('cards') ? 'cards' : 'list',
    cardStyle: style ? style.slice('style-'.length) : undefined,
    cardFeatured: card.matches('.list-feature') || undefined,
    cardCategory: card.dataset?.cmpCategory || undefined,
  };
}

/** the click context provider */
export const cardClickContext = (el) => cardContext(el);
