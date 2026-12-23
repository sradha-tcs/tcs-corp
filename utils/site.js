/**
 * Site utils: the TCS Corporate site structure. Each locale site lives in AEM under
 * /content/tcs-corp/{country}/{language} (e.g. /content/tcs-corp/de/de-de) and is published at
 * a language-only path (e.g. /de-de, see paths.json). Every locale site holds its pages and its
 * own references, error pages, sheets and block library:
 *
 *   /de-de/                       Home (the locale page itself) and the content pages
 *   /de-de/references/            Header (nav), Footer (footer) and other fragments
 *   /de-de/error-pages/           404, 403, 500
 *   /de-de/placeholders.json      UI text (Key, Text, Description, Category)
 *   /de-de/taxonomy.json          tag titles (paths.json maps each taxonomy page)
 *   /de-de/metadata.json          bulk metadata (listed in the site config's metadata.source)
 *   /de-de/data/*.json            authors, locations, partners, social-links, media-contacts
 *   block-library/                block test pages, on author only (excluded in paths.json)
 *
 * Redirects sheets are per locale too (/de-de/redirects.json); the platform only applies a root
 * /redirects.json, so they need another mechanism (e.g. CDN rules).
 *
 * Pages outside a locale (e.g. site-global-templates, drafts) use the default locale.
 * paths.json is generated from LOCALES: run `npm run build:paths` after changing them.
 */

/**
 * The locale sites: AEM country and language folders, the published path segment and the
 * language tag (<html lang>).
 */
export const LOCALES = [
  { country: 'us', code: 'en', lang: 'en-US' },
  { country: 'de', code: 'de-de', lang: 'de-DE' },
  { country: 'fr', code: 'fr-fr', lang: 'fr-FR' },
  { country: 'ca', code: 'fr-ca', lang: 'fr-CA' },
  { country: 'es', code: 'es-es', lang: 'es-ES' },
  { country: 'pt', code: 'pt-pt', lang: 'pt-PT' },
  { country: 'nl', code: 'nl-nl', lang: 'nl-NL' },
  { country: 'se', code: 'sv-se', lang: 'sv-SE' },
  { country: 'dk', code: 'da-dk', lang: 'da-DK' },
  { country: 'no', code: 'no-no', lang: 'no-NO' },
  { country: 'cn', code: 'zh-cn', lang: 'zh-CN' },
  { country: 'jp', code: 'ja-jp', lang: 'ja-JP' },
  { country: 'kr', code: 'ko-kr', lang: 'ko-KR' },
];

export const [DEFAULT_LOCALE] = LOCALES;

// the site prefix of AEM author paths (/content/<site>), not present on the published site
const CONTENT_ROOT = /^\/content\/(?!dam\/)[^/]+(?=\/|$)/;

/** the AEM folder path of a locale (below the site root), e.g. /de/de-de */
const aemRootOf = (locale) => `/${locale.country}/${locale.code}`;

/** the published root of a locale, e.g. /de-de */
const rootOf = (locale) => `/${locale.code}`;

const startsWithFolder = (path, folder) => path === folder || path.startsWith(`${folder}/`);

/**
 * The path of the page the current document stands for: a helper page outside the content tree
 * (the Canvas answers page, /canvas.html) declares the page the visitor came from in
 * <meta name="context-path">, so its locale or review root, references (nav, footer), sheets and
 * query index are that page's; any other page is its own path.
 * @returns {string}
 */
export function pagePath() {
  const context = document.querySelector('meta[name="context-path"]')?.content.trim() || '';
  return /^\/(?!\/)[^?#\s]*$/.test(context) ? context : window.location.pathname;
}

/** the locale whose published root (/de-de) starts the path */
const localeOfSitePath = (path) => LOCALES
  .find((locale) => startsWithFolder(path.toLowerCase(), rootOf(locale)));

/** the locale whose AEM folders (/de/de-de, below /content/tcs-corp) start the path */
const localeOfAemPath = (path) => LOCALES
  .find((locale) => startsWithFolder(path.toLowerCase(), aemRootOf(locale)));

/**
 * A locale with its paths.
 * @typedef {{
 *   country: string, code: string, lang: string, language: string, root: string,
 *   aemRoot: string, contentRoot: string
 * }} Locale
 * code: the published path segment (e.g. de-de); lang: the language tag (de-DE); language: the
 * ISO 639-1 language (de); root: the published root (/de-de); aemRoot: the AEM folders below the
 * site root (/de/de-de); contentRoot: the AEM site root (/content/tcs-corp) when editing,
 * otherwise ''
 */

/**
 * The locale site of a page: from its AEM path when editing, else from its published path.
 * @param {string} [pathname] defaults to the current page
 * @returns {Locale}
 */
export function getLocale(pathname = pagePath()) {
  const contentRoot = pathname.match(CONTENT_ROOT)?.[0] || '';
  const path = pathname.slice(contentRoot.length);
  const locale = (contentRoot ? localeOfAemPath(path) : localeOfSitePath(path)) || DEFAULT_LOCALE;
  return {
    ...locale,
    language: locale.lang.split('-')[0].toLowerCase(),
    root: rootOf(locale),
    aemRoot: aemRootOf(locale),
    contentRoot,
  };
}

/*
 * TEMPORARY, for the review of the language master before its rollout to /en: pages published
 * below these roots (the paths.json mapping /content/tcs-corp/language-masters/en/ ->
 * /language-masters/en/) list the pages of their own tree from the query index, as a locale site
 * does. tools/paths/generate-paths.mjs maps each root as a locale (npm run build:paths): its
 * folder (child pages and sheets), its root page (the Home page, at {root}/), its taxonomy page.
 * Remove with the mappings once the language master is rolled out and unpublished.
 * Four roots, each a site of its own with its references, error pages and sheets (KB-D-068):
 * /language-master/en tests page functionality with dummy content, /language-masters/en is the
 * language master (the migrated content, the source of the global site and the regions) and
 * /design-block-master/en holds the block library and the curated design pages, and
 * /design-block-master-ssr/en the EMA block library (KB-D-125).
 */
export const REVIEW_ROOTS = ['/language-master/en', '/language-masters/en', '/design-block-master/en', '/design-block-master-ssr/en'];

/**
 * The sheets published below the review roots (paths mapped in the site configuration), read
 * there by their pages; any other sheet comes from the locale.
 */
export const REVIEW_SHEETS = ['placeholders', 'redirects', 'taxonomy', 'data/authors',
  'data/locations', 'data/partners', 'data/social-links', 'data/media-contacts',
  'data/conf-med-cont/contacts', 'data/conf-med-cont/regions',
  'data/conf-med-cont/media-contacts-config', 'web-sdk'];

/**
 * The page folders published below the review roots: their pages use the review root's
 * references (nav, footer and the pages they load), error pages (the 404 page when no 404 Page
 * is inherited) and root page (Home, e.g. the 404 page's Go home).
 */
export const REVIEW_PAGES = ['references/', 'error-pages/'];

/**
 * The review root of a page, or '': from its published path, or from its AEM path on author
 * (/content/tcs-corp/language-masters/en/... is published at /language-masters/en/...)
 */
const reviewRootOf = (pathname) => {
  const siteRoot = pathname.match(CONTENT_ROOT)?.[0] || '';
  // the review root's own page too (/content/tcs-corp/language-masters/en.html on author)
  const path = (siteRoot ? pathname.slice(siteRoot.length) : pathname).toLowerCase()
    .replace(/(\.plain)?\.html$/, '').replace(/\/index$/, '');
  return REVIEW_ROOTS.find((root) => startsWithFolder(path, root)) || '';
};

/**
 * The published root whose pages a page's lists show (the query index rows below it): a review
 * root for the pages below it, else the page's locale root (e.g. /de-de).
 * @param {string} [pathname] defaults to the current page
 * @returns {string}
 */
export function indexRoot(pathname = pagePath()) {
  return reviewRootOf(pathname) || getLocale(pathname).root;
}

/**
 * The parent pages of a page up to its locale's Home page (the locale page itself), nearest
 * first, as the URLs to load: published paths (/de-de/insights/blogs, /de-de/insights,
 * /de-de/), or AEM page URLs when editing (/content/tcs-corp/de/de-de/insights.html, …,
 * /content/tcs-corp/de/de-de.html). Empty for the Home page and for pages outside a locale.
 * @param {string} [pathname] defaults to the current page
 * @returns {string[]}
 */
export function getParentPages(pathname = pagePath()) {
  const contentRoot = pathname.match(CONTENT_ROOT)?.[0] || '';
  const path = pathname.slice(contentRoot.length)
    .replace(/(\.plain)?\.html$/, '')
    .replace(/\/(index)?$/, '');
  // a page under review inherits up to its review root's page (e.g. /language-masters/en), whose
  // AEM path is its published path below the site root
  const review = reviewRootOf(pathname);
  const localeOf = contentRoot ? localeOfAemPath : localeOfSitePath;
  const locale = review ? null : localeOf(path);
  if (!locale && !review) return [];
  const localeRoot = contentRoot ? aemRootOf : rootOf;
  const root = review || localeRoot(locale);
  const segments = path.slice(root.length).split('/').filter(Boolean);
  if (!segments.length) return [];
  const parents = [];
  for (let depth = segments.length - 1; depth > 0; depth -= 1) {
    const parent = `${root}/${segments.slice(0, depth).join('/')}`;
    parents.push(contentRoot ? `${contentRoot}${parent}.html` : parent);
  }
  parents.push(contentRoot ? `${contentRoot}${root}.html` : `${root}/`);
  return parents;
}

/**
 * The URLs a published page may be served at, the expected one first. A root (Home) page is
 * published as its folder's index (/language-masters/en/) where the site's paths.json maps the root
 * page (/content/<site>/language-masters/en:/language-masters/en/), else at its own path
 * (/language-masters/en): both are tried, the second only when the first is missing. Other pages
 * and AEM page URLs (Universal Editor) have one form.
 * @param {string} url a URL of getParentPages
 * @returns {string[]}
 */
export function pageUrlForms(url) {
  if (url.length > 1 && url.endsWith('/') && !CONTENT_ROOT.test(url)) return [url, url.slice(0, -1)];
  return [url];
}

/**
 * Converts an AEM page path (/content/tcs-corp/de/de-de/about) to its published path
 * (/de-de/about), following paths.json; other paths are returned unchanged.
 * @param {string} pathname
 * @returns {string}
 */
export function toPublishedPath(pathname) {
  const siteRoot = pathname.match(CONTENT_ROOT)?.[0];
  if (!siteRoot) return pathname;
  const path = pathname.slice(siteRoot.length) || '/';
  const locale = localeOfAemPath(path);
  if (!locale) return path;
  return `${rootOf(locale)}${path.slice(aemRootOf(locale).length)}` || '/';
}

/**
 * Converts a published path (/de-de/about) to its AEM page path
 * (/content/tcs-corp/de/de-de/about) below the given site root; AEM paths are returned
 * unchanged.
 * @param {string} pathname
 * @param {string} contentRoot e.g. /content/tcs-corp
 * @returns {string}
 */
export function toAemPath(pathname, contentRoot) {
  if (CONTENT_ROOT.test(pathname)) return pathname;
  const locale = localeOfSitePath(pathname);
  if (!locale) return `${contentRoot}${pathname}`;
  return `${contentRoot}${aemRootOf(locale)}${pathname.slice(rootOf(locale).length)}`;
}

/**
 * A page link to follow here: on AEM author a published page path becomes its AEM page
 * (/language-masters/en/x becomes /content/tcs-corp/language-masters/en/x.html); on the site, and
 * for other links, the link as it is.
 * @param {string} href
 * @param {string} [pathname] defaults to the current page
 * @returns {string}
 */
export function pageLink(href, pathname = pagePath()) {
  const contentRoot = pathname.match(CONTENT_ROOT)?.[0] || '';
  if (!contentRoot || !href.startsWith('/') || href.startsWith('//') || CONTENT_ROOT.test(href)) {
    return href;
  }
  const [, path, rest] = href.match(/^([^?#]*)(.*)$/);
  if (/\.[a-z0-9]+$/i.test(path)) return href;
  const page = path.replace(/\/(index)?$/, '') || '/';
  return `${toAemPath(page, contentRoot)}.html${rest}`;
}

/**
 * The locale sites to choose from (a country or region selector, e.g. the Footer flyout): each
 * locale with the link to its Home page (its published root as a folder, /de-de/; its AEM page
 * on author, pageLink) and whether it is the current page's locale (a page outside the locales,
 * e.g. below a review root, is in the default locale).
 * @param {string} [pathname] defaults to the current page
 * @returns {{ country: string, code: string, lang: string, href: string, current: boolean }[]}
 */
export function localeChoices(pathname = pagePath()) {
  const { code: currentCode } = getLocale(pathname);
  return LOCALES.map(({ country, code, lang }) => ({
    country,
    code,
    lang,
    href: pageLink(`${rootOf({ code })}/`, pathname),
    current: code === currentCode,
  }));
}

/**
 * The path of a page in the current locale, e.g. references/nav: /de-de/references/nav
 * (/content/tcs-corp/de/de-de/references/nav when editing in AEM).
 * @param {string} path relative to the locale root
 * @param {string} [pathname] a page of the locale to use, defaults to the current page
 */
export function localePagePath(path, pathname = pagePath()) {
  const { root, aemRoot, contentRoot } = getLocale(pathname);
  const relative = path.replace(/^\//, '');
  // a page under review uses its review root's references (its AEM path on author)
  const own = !relative || REVIEW_PAGES.some((folder) => relative.startsWith(folder));
  const review = own ? reviewRootOf(pathname) : '';
  if (contentRoot) return `${contentRoot}${review || aemRoot}/${relative}`;
  return `${review || root}/${relative}`;
}

/**
 * A path relative to the site root of a page, at any depth: the review root for a page below one
 * (/language-masters/en/references/header-collection/tcsheader), else the locale root (unlike
 * localePagePath, which keeps only references/ and error-pages/ in the review root).
 * @param {string} path e.g. header-collection/tcsheader or references/footer-collection/tcsfooter
 * @param {string} pathname the current page
 * @returns {string}
 */
const siteRootPagePath = (path, pathname) => {
  const { root, aemRoot, contentRoot } = getLocale(pathname);
  const review = reviewRootOf(pathname);
  const relative = path.replace(/^\//, '');
  if (contentRoot) return `${contentRoot}${review || aemRoot}/${relative}`;
  return `${review || root}/${relative}`;
};

/**
 * The path of a configured page (e.g. the nav or footer metadata), else of the locale's default
 * page. A configured value may name a page at any path and depth: an AEM path
 * (/content/tcs-corp/de/de-de/references/nav-jobs), a published path (/de-de/references/nav-jobs),
 * a URL, or a path relative to the page's site root, its review root or locale root
 * (references/header-collection/tcsheader, header-collection/tcsheader); it's returned as the path
 * to fetch here: the AEM path when editing, the published path on the site.
 * @param {string} value the configured path, may be empty
 * @param {string} fallback the default page, relative to the locale root (e.g. references/nav)
 * @param {string} [pathname] the current page, defaults to the page it stands for (pagePath)
 * @returns {string}
 */
export function resolvePagePath(value, fallback, pathname = pagePath()) {
  const configured = (value || '').trim();
  if (!configured) return localePagePath(fallback, pathname);
  if (!configured.startsWith('/') && !/^[a-z]+:/i.test(configured)) {
    return siteRootPagePath(configured, pathname);
  }
  let path;
  try {
    // only the path of the value is used: any base resolves an absolute path or URL the same way
    path = new URL(configured, 'https://localhost/').pathname;
  } catch {
    return localePagePath(fallback, pathname);
  }
  path = path.replace(/(\.plain)?\.html$/, '');
  const { contentRoot } = getLocale(pathname);
  return contentRoot ? toAemPath(path, contentRoot) : toPublishedPath(path);
}

/**
 * The URL of a spreadsheet of the current locale, e.g. placeholders: /de-de/placeholders.json;
 * for a page under review, its review root's copy of a REVIEW_SHEETS sheet
 * @param {string} name the sheet path relative to the locale root, without .json
 * @param {string} [pathname] defaults to the current page
 */
export function localeSheetPath(name, pathname = pagePath()) {
  const sheet = name.replace(/^\//, '');
  const review = REVIEW_SHEETS.includes(sheet) ? reviewRootOf(pathname) : '';
  return `${review || getLocale(pathname).root}/${sheet}.json`;
}

/**
 * The rows of a spreadsheet JSON; for a multi-sheet JSON (e.g. a taxonomy with translated
 * titles) the given sheet, or the default one.
 * @param {Object} json
 * @param {string} [sheet]
 * @returns {Object[]}
 */
export function sheetRows(json, sheet) {
  if (!json) return [];
  if (json[':type'] === 'multi-sheet') {
    return (json[sheet] || json.default || json[json[':names']?.[0]])?.data || [];
  }
  return json.data || [];
}

/**
 * The site sections of a path below its root (pure): /en/what-we-do/industries/banking with the
 * root /en is what-we-do / industries.
 * @param {string} pathname
 * @param {string} root e.g. /en, /language-masters/en
 * @returns {{ siteSection: string, subSection: string, pageName: string }}
 */
export function sectionsOf(pathname, root = '') {
  const path = String(pathname || '/').replace(/\/index$/, '/').replace(/\.html$/, '');
  const inRoot = root && (path === root || path.startsWith(`${root}/`));
  const below = inRoot ? path.slice(root.length) : path;
  const parts = below.split('/').filter(Boolean);
  const rootName = root.split('/').filter(Boolean).join(':');
  return {
    siteSection: parts[0] || 'home',
    subSection: parts[1] || '',
    // e.g. en:what-we-do:industries:banking (the Analytics page name convention: path segments)
    pageName: [rootName, ...(parts.length ? parts : ['home'])].filter(Boolean).join(':'),
  };
}
