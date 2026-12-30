import {
  applyCardListLayout, buildCardListHeader, buildCardListSkeleton, cardListId, renderCardList,
  renderCardListEmpty, trackCardList,
} from '../../decorators/card-list-decorator.js';
import { renderWhenLoaded } from '../../decorators/skeleton-decorator.js';
import { contentTypeLabel, withStyleClasses } from '../../utils/card-list-config.js';
import { restoreServerRows } from '../../utils/cells.js';
import { getAuthors } from '../../utils/data.js';
import { isAuthor, isEditing } from '../../utils/environment.js';
import { getPlaceholders } from '../../utils/placeholders.js';
import { normalizeKey, textOf } from '../../utils/properties.js';
import { getTaggedPages } from '../../utils/query-index.js';
import { loadRedirects, resolveRedirect } from '../../utils/redirects.js';
import { pageLink, toPublishedPath } from '../../utils/site.js';
import { readTagValues } from '../../utils/tags.js';
import { resolveTags } from '../../utils/taxonomy.js';
import {
  buildCards, normalizeConfig, normalizePath, showsFeatureAuthor, validateConfig,
} from '../list/list-data.js';

/*
 * Tagged List (blocks/tagged-list/_tagged-list.json): the List block's Tagged pages source as a
 * block of its own. The pages below the Search root (or the current page) with any or all of the
 * Tags, from the query index, as the List's cards or links: the same configuration, discovery,
 * card model and sorting (blocks/list/list-data.js, the List's source fixed to tags) and the
 * same presentation, layout, skeleton and data layer state (decorators/card-list-decorator.js,
 * utils/card-list-config.js, styles/card-list.css), shared with the List and Cards. The List
 * block is unchanged; its Tagged pages source keeps working.
 */

const SOURCE = 'tags';
/** properties read as a published page path, and as a list of values */
const PATH_PROPERTIES = ['rootpath'];
const LIST_PROPERTIES = ['tags', 'classes'];
/** When there are no items: the List's Fallback (its List Items) has no items here */
const EMPTY_BEHAVIORS = ['hide', 'message'];

/** a published page path from an aem-content value (a link or a path) */
function pathOf(cell) {
  const href = cell?.querySelector('a[href]')?.getAttribute('href') || textOf(cell);
  if (!href) return '';
  const path = /^https?:/i.test(href) ? new URL(href).pathname : href;
  return normalizePath(toPublishedPath(path));
}

/** AEM author serves pages with their .html extension, which page paths leave out */
const withPageExtension = (path) => (/^\/content\/(?:[^?#]*\/)?[^/.?#]+$/.test(path) ? `${path}.html` : path);

/** the list's variant in the data layer: its Card style, else links (rows) or links-cards */
const variantOf = (config) => {
  if (config.displayAsTeaser) return config.cardStyle;
  return config.linksLayout === 'cards' ? 'links-cards' : 'links';
};

/**
 * Reads the block's key-value rows into the List's raw configuration, with the source Tagged
 * pages. Style options arrive as block classes (AEM), a classes row only in markup made by hand.
 * @param {Element} block
 * @returns {{ props: Object<string, Element>, raw: Object<string, string> }}
 */
export function readTaggedListConfig(block) {
  const props = {};
  [...block.children].forEach((row) => {
    const cells = [...row.children];
    if (cells.length === 2) [, props[normalizeKey(cells[0].textContent)]] = cells;
  });
  const raw = {};
  Object.entries(props).forEach(([key, cell]) => {
    if (PATH_PROPERTIES.includes(key)) raw[key] = pathOf(cell);
    else if (LIST_PROPERTIES.includes(key)) raw[key] = readTagValues(cell).join(',');
    else raw[key] = textOf(cell);
  });
  raw.source = SOURCE;
  if (!EMPTY_BEHAVIORS.includes(raw.emptybehavior)) delete raw.emptybehavior;
  return { props, raw: withStyleClasses(raw, block.classList) };
}

/**
 * loads and decorates the block
 * @param {Element} block The block element
 */
export default async function decorate(block) {
  if (block.dataset.taggedListDecorated) return;
  block.dataset.taggedListDecorated = 'true';
  // rendered at the edge for crawlers (KB-D-125): the block's own rows back in place of the cards
  restoreServerRows(block);

  const read = readTaggedListConfig(block);
  const config = normalizeConfig(read.raw);
  const t = await getPlaceholders();
  const id = cardListId(config, block, 'tagged-list');
  const { header, heading } = buildCardListHeader(read, { base: id });
  block.id = id;
  config.componentId = id;

  const warnings = validateConfig(config);
  const loaded = Promise.all([
    // the edge function's tagged pages where it is configured, else the query index (KB-D-124)
    getTaggedPages(config.tags, config.tagMatch),
    loadRedirects(),
    showsFeatureAuthor(config) ? getAuthors().catch(() => []) : [],
  ]);
  // laid out before the pages arrive, so the skeleton takes the list's grid / scroll layout
  applyCardListLayout(block, config);
  block.classList.add(`source-${SOURCE}`);

  // pages from the query index: a skeleton while it loads (decorators/skeleton-decorator.js)
  await renderWhenLoaded(block, {
    data: loaded,
    skeleton: () => buildCardListSkeleton(config, { title: !!heading }),
    render: async ([pages, redirects, authorRows]) => {
      const cards = buildCards(config, {
        pages,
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

      if (!cards.length) {
        const editing = isEditing();
        // on AEM author (no query index) the list says where its pages show, even when set to hide
        const author = isAuthor();
        if (config.emptyBehavior === 'hide' && !editing && !author) {
          block.replaceChildren();
          block.hidden = true;
          block.parentElement?.setAttribute('hidden', '');
          return;
        }
        let message = config.emptyMessage || t('listEmpty', 'There are no items to show.');
        if (editing && warnings.length) {
          message = t('listEditorHint', 'Set up the list in its properties: {problems}.', { problems: warnings.join(', ') });
        } else if ((editing || author) && !pages.length) {
          message = t('listEditorPages', 'The pages show on the published page (from the query index).');
        }
        renderCardListEmpty(block, header, message);
        return;
      }

      const authors = new Map(authorRows.map((author) => [author.id, author]));
      renderCardList(block, {
        config, cards, header, heading, id, t, authors,
      });
      if (config.analytics) {
        trackCardList(block, {
          id,
          type: 'tcs-corp/components/tagged-list',
          title: heading?.textContent.trim() || config.listLabel,
          cards,
          state: {
            'xdm:listSource': SOURCE,
            'xdm:variant': variantOf(config),
          },
        });
      } else {
        block.dataset.analytics = 'off';
      }
    },
  });
}
