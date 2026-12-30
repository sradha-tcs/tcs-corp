/**
 * Query index utils: the published pages and their metadata (helix-query.yaml, /query-index.json),
 * loaded once per page and read the same way in every block. Rows of the current locale site.
 */
import { indexRoot, REVIEW_ROOTS } from './site.js';
import { sheetOverrides } from './sheet-metadata.js';

const INDEX = '/query-index.json';
// rows per request: the requests after the first run in parallel
const PAGE_SIZE = 1000;
const YES = ['yes', 'true', '1', 'on', 'y'];

// the pages of each index, built from its rows once per page view (callers don't change them)
const pagesByIndex = new Map();

/**
 * The query index a root's pages are listed in: each review root has its own
 * ({root}/query-index.json, helix-query.yaml), the locales share /query-index.json.
 * @param {string} root a published root (indexRoot), e.g. /en or /language-masters/en
 * @returns {string}
 */
export const indexUrlOf = (root) => (REVIEW_ROOTS.includes(root) ? `${root}/query-index.json` : INDEX);

/** a multi-value column: a JSON array, or a comma-separated list */
export function listOf(value) {
  if (Array.isArray(value)) return value;
  const text = String(value || '').trim();
  if (text.startsWith('[')) {
    try {
      return JSON.parse(text);
    } catch {
      // not JSON: a list
    }
  }
  return text.split(',').map((item) => item.trim()).filter(Boolean);
}

const numberOf = (value) => {
  const number = parseFloat(value);
  return Number.isNaN(number) ? null : number;
};

const isYes = (value) => YES.includes(String(value || '').trim().toLowerCase());

/** a metadata column name (e.g. featured-image) as the index names it (featuredImage) */
const columnName = (name) => String(name || '').trim().replace(/-([a-z])/g, (m, c) => c.toUpperCase());

/**
 * A page of the index with its metadata columns.
 * @typedef {Object} IndexedPage
 * @property {string} path
 * @property {string} title
 * @property {string} description
 * @property {string} image the og:image path
 * @property {string[]} tags tag IDs
 * @property {string} pageType
 * @property {string} contentType
 * @property {string} publishDate
 * @property {string} readingTime
 * @property {string} thumbnailImage
 * @property {string} featuredImage
 * @property {string} author
 * @property {string} authorId
 * @property {boolean} featured the featured column (or feature-card)
 * @property {number|null} priority the priority column (or featured-priority)
 * @property {number} lastModified
 * @property {Object<string, string>} row every column of the page, by its index name
 */
/**
 * The tags of an index row: the article:tag column and the cq-tags column (the page's Tags as
 * AEM publishes them: one comma-separated meta).
 * @param {Object<string, string>} row
 * @returns {string[]} tag IDs
 */
export function tagsOf(row) {
  return [...new Set([...listOf(row.tags), ...listOf(row.cqTags)])];
}

function toPage(row) {
  const tags = tagsOf(row);
  // the metadata sheet's values override the page dialog's (utils/sheet-metadata.js), also in
  // the row, which the blocks' column mappings read (columnOf)
  const title = sheetOverrides(row.metaTitle, row.title);
  const description = sheetOverrides(row.metaDescription, row.description);
  const pageType = sheetOverrides(row.sheetPageType, row.pageType);
  return {
    path: row.path,
    title,
    description,
    image: row.image || '',
    tags,
    pageType,
    contentType: row.contentType || '',
    publishDate: row.publishDate || '',
    readingTime: row.readingTime || '',
    thumbnailImage: row.thumbnailImage || '',
    featuredImage: row.featuredImage || '',
    author: row.author || '',
    authorId: row.authorId || '',
    featured: isYes(row.featured) || isYes(row.featureCard),
    priority: numberOf(row.priority) ?? numberOf(row.featuredPriority),
    lastModified: Number(row.lastModified) || 0,
    row: {
      ...row, tags, title, description, pageType,
    },
  };
}

/**
 * A column of a page by its metadata name (e.g. featured-image, content-type or path).
 * @param {IndexedPage} page
 * @param {string} name
 * @returns {*} the value, or ''
 */
export function columnOf(page, name) {
  const key = columnName(name);
  return page.row[key] ?? page.row[name] ?? page[key] ?? '';
}

/** the offsets of the requests after the first one, for an index of `total` rows */
export const remainingOffsets = (first, total, size = PAGE_SIZE) => {
  const offsets = [];
  for (let offset = first; offset < total; offset += size) offsets.push(offset);
  return offsets;
};

/**
 * Every row of an index: the first request gives the total, the others run in parallel. A review
 * root whose own index doesn't exist yet (not reindexed) falls back to the shared index.
 */
async function fetchAll(url) {
  const resp = await fetch(`${url}?offset=0&limit=${PAGE_SIZE}`);
  if (!resp.ok) return url === INDEX ? [] : fetchAll(INDEX);
  const json = await resp.json();
  const rows = json.data || [];
  const rest = await Promise.all(remainingOffsets(rows.length, json.total || 0)
    .map((offset) => fetch(`${url}?offset=${offset}&limit=${PAGE_SIZE}`)
      .then((r) => (r.ok ? r.json() : {}))
      .then((j) => j.data || [])
      .catch(() => [])));
  return rows.concat(...rest);
}

/** an image path of a loaded page: same-origin images by path, others by URL */
function imagePath(src, pageUrl) {
  if (!src) return '';
  const url = new URL(src, pageUrl);
  return url.origin === new URL(pageUrl).origin ? `${url.pathname}${url.search}` : url.href;
}

/**
 * An index row read from a page's HTML, as helix-query.yaml reads it: every named meta by its
 * column name (page-type → pageType, cq-tags → cqTags), og:title, description, og:image and the
 * article:tag metas; without them (as AEM author renders a page), the title, first heading and
 * first image of the page.
 * @param {Document} doc
 * @param {string} path the page path the row is for
 * @param {string} pageUrl the page's URL, to resolve its image
 * @returns {Object<string, string>}
 */
export function rowOfDocument(doc, path, pageUrl) {
  const row = { path };
  doc.head.querySelectorAll('meta[name]').forEach((meta) => {
    row[columnName(meta.name)] = meta.content.trim();
  });
  const property = (name) => doc.head.querySelector(`meta[property="${name}"]`)?.content.trim() || '';
  row.title = property('og:title') || doc.title.trim() || doc.querySelector('h1')?.textContent.trim() || '';
  row.description = row.description || property('og:description');
  const src = property('og:image') || doc.querySelector('main img[src]')?.getAttribute('src');
  row.image = imagePath(src, pageUrl);
  row.tags = [...doc.head.querySelectorAll('meta[property="article:tag"]')]
    .map((meta) => meta.content.trim()).filter(Boolean).join(', ');
  return row;
}

const loaded = new Map();

/**
 * Pages the index doesn't have, read from their own HTML: in the editor (AEM author has no query
 * index) or a page not indexed yet. Loaded in parallel, once per page; a page that fails to load
 * is left out.
 * @param {string[]} paths page paths (AEM or published, e.g. /content/tcs-corp/us/en/x.html)
 * @returns {Promise<IndexedPage[]>} with the paths as given
 */
export async function getPagesAt(paths) {
  const rows = await Promise.all([...new Set(paths)].map((path) => {
    if (!loaded.has(path)) {
      const url = new URL(path, window.location.href).href;
      loaded.set(path, fetch(url)
        .then((response) => (response.ok ? response.text() : Promise.reject(response.status)))
        .then((html) => rowOfDocument(new DOMParser().parseFromString(html, 'text/html'), path, url))
        .catch(() => null));
    }
    return loaded.get(path);
  }));
  return rows.filter(Boolean).map(toPage);
}

/**
 * The pages of the current locale site (its published path, e.g. /de-de/...; for the language
 * master under review, its own tree, see REVIEW_ROOTS), loaded once and cached in memory.
 * @returns {Promise<IndexedPage[]>} empty when the index isn't available (e.g. in the editor)
 */
export async function getPages() {
  const root = indexRoot();
  const url = indexUrlOf(root);
  if (!pagesByIndex.has(url)) {
    pagesByIndex.set(url, fetchAll(url).catch(() => [])
      .then((rows) => rows.filter((row) => row.path).map(toPage)));
  }
  // a new array on every call (callers sort and filter it), the same page objects
  return (await pagesByIndex.get(url))
    .filter(({ path }) => !root || path === root || path.startsWith(`${root}/`));
}

/*
 * The Tagged List edge function (AEM Edge Functions, KB-D-124): GET /api/tagged-list?root=&tags=
 * &match= returns the index rows of a root tagged with the tags, in the index's own shape, so a
 * page with only Tagged Lists doesn't load the whole index. Off until configured: a page turns it
 * on with the metadata tagged-list-api = on (a bulk metadata column, on the production domain,
 * where the CDN routes /api/tagged-list to the function); on localhost, ?tagged-list-api=local
 * (port 7676) or ?tagged-list-api=<port> calls the function served on this computer. Never on
 * *.aem.page / *.aem.live (no function there) or AEM author; any failure falls back to the index.
 */
export const TAGGED_PAGES_API = '/api/tagged-list';
const LOCAL_EDGE_PORT = '7676';
const EDGE_TIMEOUT = 3000;
// a function served on the same computer has no fetch cache: it reads the whole index each time
const LOCAL_EDGE_TIMEOUT = 15000;

/** how long to wait for the edge function before reading the index (pure) */
export const taggedPagesTimeout = (endpoint) => (/^http:\/\/127\.0\.0\.1:\d+\//.test(endpoint)
  ? LOCAL_EDGE_TIMEOUT : EDGE_TIMEOUT);
const NO_EDGE_HOSTS = ['.aem.page', '.aem.live', '.hlx.page', '.hlx.live', '.adobeaemcloud.com'];

/**
 * The edge function's address for a page (pure), or '' to read the query index.
 * @param {Object} context
 * @param {string} context.hostname
 * @param {string} [context.pathname]
 * @param {string} [context.search] the page's query string (local testing only)
 * @param {string} [context.setting] the page's tagged-list-api metadata
 * @returns {string}
 */
export function taggedPagesEndpoint({
  hostname, pathname = '/', search = '', setting = '',
}) {
  const host = String(hostname || '').toLowerCase();
  if (host === 'localhost' || host === '127.0.0.1') {
    const value = new URLSearchParams(search).get('tagged-list-api') || '';
    const port = value === 'local' ? LOCAL_EDGE_PORT : value;
    const valid = /^\d{2,5}$/.test(port) && Number(port) > 0 && Number(port) <= 65535;
    return valid ? `http://127.0.0.1:${port}${TAGGED_PAGES_API}` : '';
  }
  if (!host || !isYes(setting) || String(pathname).startsWith('/content/')) return '';
  if (NO_EDGE_HOSTS.some((suffix) => host.endsWith(suffix))) return '';
  return TAGGED_PAGES_API;
}

/** the edge function's address for the current page, or '' */
export const currentTaggedPagesEndpoint = () => taggedPagesEndpoint({
  hostname: window.location.hostname,
  pathname: window.location.pathname,
  search: window.location.search,
  setting: document.head.querySelector('meta[name="tagged-list-api"]')?.content,
});

/**
 * The pages of an edge function answer (pure), or null when it isn't a complete answer for the
 * root (then the index is read instead): rows below the root, as getPages builds them.
 * @param {Object} json the answer: { total, data }
 * @param {string} root
 * @returns {IndexedPage[]|null}
 */
export function pagesOfTaggedAnswer(json, root) {
  if (!json || !Array.isArray(json.data)) return null;
  // a cut answer (more matches than rows) would lose pages after sorting: read the index
  if (Number(json.total) > json.data.length) return null;
  return json.data
    .filter((row) => typeof row?.path === 'string' && row.path.startsWith(`${root}/`))
    .map(toPage);
}

const taggedAnswers = new Map();

/**
 * The pages a Tagged List chooses from: the edge function's tagged rows where it is configured,
 * else (or when it fails, answers late: after 3s, 15s for a function on this computer, or
 * incompletely) every page of the index (getPages). The caller filters both the same way
 * (blocks/list/list-data.js buildCards).
 * @param {string[]} tags tag IDs
 * @param {'any'|'all'} [match]
 * @returns {Promise<IndexedPage[]>}
 */
export async function getTaggedPages(tags, match = 'any') {
  const endpoint = currentTaggedPagesEndpoint();
  const root = indexRoot();
  if (!endpoint || !root || !tags?.length) return getPages();
  const query = new URLSearchParams({
    root, tags: tags.join(','), match: match === 'all' ? 'all' : 'any',
  });
  const url = `${endpoint}?${query}`;
  if (!taggedAnswers.has(url)) {
    const signal = AbortSignal.timeout?.(taggedPagesTimeout(endpoint));
    taggedAnswers.set(url, fetch(url, { signal })
      .then((resp) => (resp.ok ? resp.json() : null))
      .then((json) => pagesOfTaggedAnswer(json, root))
      .catch(() => null));
  }
  // a new array on every call (callers sort and filter it)
  const pages = await taggedAnswers.get(url);
  return pages ? [...pages] : getPages();
}

/**
 * The site tree of pages below a root path, up to a depth (e.g. the TCS Header's tablet / mobile
 * menu): each node is { path, title, parent, children }, children in path order; a page whose
 * parent page isn't indexed is left out (as in the Conversation Canvas menus). Pure: rows are
 * index rows (path, title).
 * @param {{ path: string, title?: string }[]} rows
 * @param {string} root Site path of the tree's root (e.g. /en/home, or / for the whole site)
 * @param {number} depth Levels below the root
 * @returns {Object} the root node
 */
export function pageTree(rows, root, depth) {
  const base = root === '/' ? '' : String(root || '').replace(/\/$/, '');
  const tree = {
    path: base || '/', title: '', parent: null, children: [],
  };
  const levelOf = (path) => path.slice(base.length).split('/').filter(Boolean).length;
  const nodes = new Map([[tree.path, tree]]);
  (rows || [])
    .filter(({ path }) => path?.startsWith(`${base}/`) && levelOf(path) >= 1 && levelOf(path) <= depth)
    .sort((x, y) => levelOf(x.path) - levelOf(y.path) || x.path.localeCompare(y.path))
    .forEach(({ path, title }) => {
      const parent = nodes.get(path.slice(0, path.lastIndexOf('/')) || '/');
      if (!parent) return;
      const node = {
        path, title: title || path.split('/').pop().replace(/-/g, ' '), parent, children: [],
      };
      parent.children.push(node);
      nodes.set(path, node);
    });
  return tree;
}

/**
 * The site tree of the current locale's pages below a root path (see pageTree), from the query
 * index; an empty tree when the index isn't available (e.g. on AEM author).
 * @returns {Promise<Object>} the root node
 */
export async function getPageTree(root, depth) {
  return pageTree(await getPages().catch(() => []), root, depth);
}
