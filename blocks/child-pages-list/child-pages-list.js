import {
  applyCardListLayout, buildCardListHeader, buildCardListSkeleton, cardListId, renderCardList,
  renderCardListEmpty, trackCardList,
} from '../../decorators/card-list-decorator.js';
import { createScroller } from '../../decorators/scroller-decorator.js';
import { renderWhenLoaded } from '../../decorators/skeleton-decorator.js';
import { contentTypeLabel, withStyleClasses } from '../../utils/card-list-config.js';
import { getAuthors } from '../../utils/data.js';
import { isAuthor, isEditing } from '../../utils/environment.js';
import { getPlaceholders } from '../../utils/placeholders.js';
import { readProperties, textOf } from '../../utils/properties.js';
import { getPages } from '../../utils/query-index.js';
import { loadRedirects, resolveRedirect } from '../../utils/redirects.js';
import { pageLink, toPublishedPath } from '../../utils/site.js';
import { resolveTags } from '../../utils/taxonomy.js';
import {
  buildCards, normalizeConfig, normalizePath, showsFeatureAuthor, validateConfig,
} from '../list/list-data.js';
import {
  BLOCK_NAME, cardsFromItems, childPagesRaw, isEdgeRendered, scrollDataset, scrollOptionsOf,
} from './child-pages-list-config.js';

/*
 * Child Pages List (blocks/child-pages-list/_child-pages-list.json): the child pages of a page as
 * cards, a separate block for pages an Edge Function renders. The authoring is the List block's
 * Child pages source (Parent page, Use the current page when empty, Direct children only, Child
 * depth, Order by, Sort order, Maximum items, the Display tab); the data comes from the List's
 * pure data module (blocks/list/list-data.js) and the presentation from the shared card list
 * decorator (decorators/card-list-decorator.js, styles/card-list.css), so the markup is the
 * List's.
 * - Edge-rendered (data-edge-rendered="child-pages-list"): the cards are in the delivered HTML.
 *   Nothing is fetched (no query index, placeholders, redirects, taxonomy) and no element is
 *   replaced; only the scroller (previous / next, indicator, drag, keys; its options from the
 *   scroller's data-scroll-* attributes) and the data layer state start. scripts.js keeps
 *   decorateBlock and decorateButtons off this markup.
 * - Otherwise (no Edge Function, Universal Editor, local preview): the List's Child pages
 *   rendering in the browser, from the query index, with its skeleton and empty states.
 */

const TYPE = `tcs-corp/components/${BLOCK_NAME}`;

/** AEM author serves pages with their .html extension, which page paths leave out */
const withPageExtension = (path) => (/^\/content\/(?:[^?#]*\/)?[^/.?#]+$/.test(path) ? `${path}.html` : path);

/** a published page path from an aem-content value (a link or a path) */
function pathOf(cell) {
  const href = cell?.querySelector('a[href]')?.getAttribute('href') || textOf(cell);
  if (!href) return '';
  const path = /^https?:/i.test(href) ? new URL(href).pathname : href;
  return normalizePath(toPublishedPath(path));
}

/** the authored properties as the List's normalizeConfig reads them (lower-case keys, text) */
function readRaw(block, props) {
  const raw = {};
  Object.entries(props).forEach(([key, cell]) => {
    raw[key] = key === 'parentpath' ? pathOf(cell) : textOf(cell);
  });
  // Style options arrive as block classes (AEM)
  return childPagesRaw(withStyleClasses(raw, block.classList));
}

/** the list's variant in the data layer: its Card style, else links (rows) or links-cards */
const variantOf = (config) => {
  if (config.displayAsTeaser) return config.cardStyle;
  return config.linksLayout === 'cards' ? 'links-cards' : 'links';
};

/**
 * Edge-rendered markup: starts the scroller and the data layer state, nothing else.
 * @param {Element} block
 */
function initEdgeRendered(block) {
  const viewport = block.querySelector('.list-scroller');
  const list = viewport?.querySelector('.list-items');
  if (viewport && list) {
    createScroller(viewport, {
      list,
      previous: block.querySelector('.list-previous'),
      next: block.querySelector('.list-next'),
      indicator: block.querySelector('.list-indicator'),
      ...scrollOptionsOf(viewport.dataset),
    });
  }
  if (block.dataset.analytics === 'off' || !block.id) return;
  const cards = cardsFromItems([...block.querySelectorAll('[data-cmp-id][data-cmp-position]')]
    .map((el) => ({
      id: el.dataset.cmpId,
      position: Number(el.dataset.cmpPosition),
      title: el.querySelector('.list-card-title, .list-feature-title, .list-row-title')?.textContent.trim(),
      url: el.querySelector('a[href]')?.href,
      dateISO: el.querySelector('time[datetime]')?.getAttribute('datetime'),
    })));
  const style = [...block.classList].find((name) => name.startsWith('style-'));
  trackCardList(block, {
    id: block.id,
    type: TYPE,
    title: block.querySelector('.list-title')?.textContent.trim(),
    cards,
    state: {
      'xdm:listSource': 'parent',
      'xdm:variant': style ? style.slice('style-'.length) : 'links',
    },
  });
}

/**
 * loads and decorates the block
 * @param {Element} block The block element
 */
export default async function decorate(block) {
  if (block.dataset.childPagesListDecorated) return;
  block.dataset.childPagesListDecorated = 'true';

  if (isEdgeRendered(block)) {
    initEdgeRendered(block);
    return;
  }

  const props = readProperties(block);
  const config = normalizeConfig(readRaw(block, props));
  const t = await getPlaceholders();
  const id = cardListId(config, block, BLOCK_NAME);
  const { header, heading } = buildCardListHeader({ props, legacy: false }, { base: id });
  block.id = id;
  config.componentId = id;

  const warnings = validateConfig(config);
  const loaded = Promise.all([
    getPages(),
    loadRedirects(),
    showsFeatureAuthor(config) ? getAuthors().catch(() => []) : [],
  ]);
  // laid out before the pages arrive, so the skeleton takes the list's grid / scroll layout
  applyCardListLayout(block, config);
  block.classList.add('source-parent');

  // pages from the query index: a skeleton while it loads (decorators/skeleton-decorator.js)
  await renderWhenLoaded(block, {
    data: loaded,
    skeleton: () => buildCardListSkeleton(config, { title: !!heading, count: Infinity }),
    render: async ([pages, redirects, authorRows]) => {
      const cards = buildCards(config, {
        pages,
        items: [],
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

      const authors = new Map(authorRows.map((row) => [row.id, row]));
      renderCardList(block, {
        config, cards, header, heading, id, t, authors,
      });
      // the scroller options in the markup, as an Edge Function renders them
      const viewport = block.querySelector('.list-scroller');
      if (viewport) Object.assign(viewport.dataset, scrollDataset(config));
      if (config.analytics) {
        trackCardList(block, {
          id,
          type: TYPE,
          title: heading?.textContent.trim() || config.listLabel,
          cards,
          state: { 'xdm:listSource': 'parent', 'xdm:variant': variantOf(config) },
        });
      } else {
        block.dataset.analytics = 'off';
      }
    },
  });
}
