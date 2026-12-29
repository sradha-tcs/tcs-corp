import {
  applyCardListLayout, buildCardListHeader, buildCardListSkeleton, cardListId, renderCardList,
  renderCardListEmpty, renderEditorItems, trackCardList,
} from '../../decorators/card-list-decorator.js';
import { renderWhenLoaded } from '../../decorators/skeleton-decorator.js';
import { contentTypeLabel } from '../../utils/card-list-config.js';
import { getAuthors } from '../../utils/data.js';
import { isAuthor, isEditing } from '../../utils/environment.js';
import { getPlaceholders } from '../../utils/placeholders.js';
import { getPages, getPagesAt } from '../../utils/query-index.js';
import { loadRedirects, resolveRedirect } from '../../utils/redirects.js';
import { pageLink, toPublishedPath } from '../../utils/site.js';
import { resolveTags } from '../../utils/taxonomy.js';
import { readBlockConfig } from '../list/list.js';
import {
  buildCards, normalizePath, showsFeatureAuthor, validateConfig,
} from '../list/list-data.js';
import { FIXED_LIST_TYPE, needsIndex, normalizeFixedConfig } from './fixed-list-data.js';

/*
 * Fixed List (blocks/fixed-list/_fixed-list.json): the List block (blocks/list) with only its
 * Fixed list source. Its items are List Items (the List's list-item model): pages of the site
 * (their metadata, with the item's overrides), paths or external URLs, in the authored order.
 * The block is read by the List's readBlockConfig, its cards are built by the List's data code
 * (blocks/list/list-data.js) and rendered by the card list decorator shared with List and Cards,
 * so every Fixed list feature and style of the List applies; the List itself isn't changed.
 */

/** the list's variant in the data layer: its Card style, else links (rows) or links-cards */
const linkVariant = (config) => {
  if (config.displayAsTeaser) return config.cardStyle;
  return config.linksLayout === 'cards' ? 'links-cards' : 'links';
};
const debug = (...args) => {
  if (/[?&]debug=fixed-list\b/.test(window.location.search)) console.debug('[fixed-list]', ...args); // eslint-disable-line no-console
};

/** a link of this site as its path (and query); other links as they are */
function sitePath(href) {
  if (!/^https?:/i.test(href)) return href;
  const url = new URL(href);
  return url.origin === window.location.origin ? `${url.pathname}${url.search}` : href;
}

/** AEM author serves pages with their .html extension, which page paths leave out */
const withPageExtension = (path) => (/^\/content\/(?:[^?#]*\/)?[^/.?#]+$/.test(path) ? `${path}.html` : path);

/**
 * loads and decorates the block
 * @param {Element} block The block element
 */
export default async function decorate(block) {
  if (block.dataset.listDecorated) return;
  block.dataset.listDecorated = 'true';

  const read = readBlockConfig(block);
  const config = normalizeFixedConfig(read.raw);
  const t = await getPlaceholders();
  const id = cardListId(config, block, 'fixed-list');
  if (config.componentId && id !== config.componentId) debug(`component id "${config.componentId}" is used twice`);
  const { header, heading } = buildCardListHeader(read, { base: id });
  block.id = id;
  config.componentId = id;

  const warnings = validateConfig(config, { fixedCount: read.items.length });
  debug('config', config, warnings);
  const loaded = Promise.all([
    needsIndex(read.items) ? getPages() : [],
    loadRedirects(),
    showsFeatureAuthor(config) ? getAuthors().catch(() => []) : [],
  ]);
  // laid out before the pages arrive, so the skeleton takes the list's grid / scroll layout
  applyCardListLayout(block, config);
  block.classList.add('source-fixed');

  // pages from the query index: a skeleton while it loads (decorators/skeleton-decorator.js)
  await renderWhenLoaded(block, {
    data: loaded,
    skeleton: () => buildCardListSkeleton(config, { title: !!heading, count: read.items.length }),
    render: async ([indexed, redirects, authorRows]) => {
      // List Item pages the index doesn't have (in the editor, AEM author has no query index) are
      // read from the pages themselves
      const known = new Set(indexed.map((page) => normalizePath(page.path)));
      const missing = read.items.map((item) => sitePath(item.href))
        .filter((path) => path.startsWith('/') && !known.has(normalizePath(path)))
        .map(withPageExtension);
      const pages = missing.length ? [...indexed, ...await getPagesAt(missing)] : indexed;
      const cards = buildCards(config, {
        pages,
        items: read.items,
        currentPath: normalizePath(toPublishedPath(window.location.pathname)),
        // on AEM author, links to the AEM pages
        resolveUrl: (path) => withPageExtension(pageLink(resolveRedirect(redirects, path))),
        origin: window.location.origin,
        lang: document.documentElement.lang,
      });
      const tagIds = [...new Set(cards.flatMap((card) => card.tagIds))];
      const labels = new Map((await resolveTags(tagIds)).map((tag) => [tag.id, tag.label]));
      cards.forEach((card) => {
        card.tags = card.tagIds.map((tag) => labels.get(tag) || tag);
        card.contentTypeLabel = contentTypeLabel(card.contentType, card.tagIds, labels);
      });
      debug('cards', cards);

      // in the editor, List Items without a card (e.g. one just added with Add, before it has a
      // link) are placeholders the author can select
      const editorItems = () => {
        if (!isEditing()) return;
        renderEditorItems(block, read.itemRows, t('listItemEditorHint', 'This List Item isn’t shown yet: choose a page or a link in its Link tab.'));
      };

      if (!cards.length) {
        const editing = isEditing();
        if (config.emptyBehavior === 'hide' && !editing && !isAuthor()) {
          block.replaceChildren();
          block.hidden = true;
          block.parentElement?.setAttribute('hidden', '');
          return;
        }
        let message = config.emptyMessage || t('listEmpty', 'There are no items to show.');
        if (editing && warnings.length) {
          message = t('listEditorHint', 'Set up the list in its properties: {problems}.', { problems: warnings.join(', ') });
        }
        renderCardListEmpty(block, header, message);
        editorItems();
        return;
      }

      const authors = new Map(authorRows.map((author) => [author.id, author]));
      renderCardList(block, {
        config, cards, header, heading, id, t, authors,
      });
      editorItems();
      if (config.analytics) {
        trackCardList(block, {
          id,
          type: FIXED_LIST_TYPE,
          title: heading?.textContent.trim() || config.listLabel,
          cards,
          state: {
            'xdm:listSource': 'fixed',
            'xdm:variant': linkVariant(config),
          },
        });
      } else {
        block.dataset.analytics = 'off';
      }
    },
  });
}
