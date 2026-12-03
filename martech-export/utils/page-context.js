/**
 * Page context utils: what the data layer says about the page (its page entry,
 * decorators/data-layer-decorator.js), from the page's standard metadata and its path. No
 * personal data: the author is its Author ID, the URL and referrer have no query string or
 * fragment (they may carry identifiers or search terms).
 *
 * Portable version (MarTech package): standard Edge Delivery metadata only (getMetadata), the page
 * name from the path and the site roots of utils/martech-site.js, the language from the language
 * metadata, else <html lang>.
 */
import { getMetadata } from '../scripts/aem.js';
import { rootOf, sectionsOf } from './page-name.js';
import { referrerOf } from './urls.js';

const LANGUAGE = /^[a-z]{2,3}(-[a-z0-9]{2,8})*$/i;

/** the page's tags: article:tag metas and cq-tags, else the comma-separated tags metadata */
export function getPageTags() {
  const tags = [...document.head.querySelectorAll('meta[property="article:tag"]')]
    .map((meta) => meta.content.trim())
    .concat(getMetadata('cq-tags').split(','))
    .map((tag) => tag.trim())
    .filter(Boolean);
  const list = tags.length ? tags : getMetadata('tags').split(',');
  return [...new Set(list.map((tag) => tag.trim()).filter(Boolean))];
}

/** the page language: the language metadata when it's a language code, else <html lang> */
export function getPageLanguage() {
  const language = getMetadata('language');
  if (LANGUAGE.test(language)) return language;
  return document.documentElement.lang || 'en';
}

/**
 * The page context.
 * @returns {Object} pageName, pageURL, pagePath, pageTitle, pageType, template, language, country,
 *   region, siteSection, subSection, contentType, publishDate, authorId, tags, referrer,
 *   referrerType
 */
export function getPageContext() {
  const { pathname, origin } = window.location;
  const pageType = getMetadata('sheet-page-type') || getMetadata('page-type') || getMetadata('template');
  return {
    ...sectionsOf(pathname, rootOf(pathname)),
    ...referrerOf(document.referrer, origin),
    pageURL: `${origin}${pathname}`,
    pagePath: pathname,
    pageTitle: getMetadata('meta-title') || getMetadata('og:title') || document.title,
    pageType,
    template: pageType,
    language: getPageLanguage(),
    country: getMetadata('country'),
    region: getMetadata('region'),
    contentType: getMetadata('content-type'),
    publishDate: getMetadata('publish-date') || getMetadata('publication-date'),
    authorId: getMetadata('author-id'),
    tags: getPageTags(),
  };
}
