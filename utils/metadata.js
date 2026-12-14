/**
 * Metadata utils: the page's metadata, set on the page (Title, Description, Keywords, Tags)
 * or by the locale's bulk metadata spreadsheet (e.g. /de-de/metadata.json, applied once listed
 * in the site configuration's metadata.source). Every sheet column is published as a <meta>
 * named after it:
 *
 * url (the pattern of the pages a row applies to), sheet-page-type (the Page Type, overriding the
 * page dialog's page-type), meta-title, meta-description (overriding the page's Title and
 * Description; utils/sheet-metadata.js),
 * meta-keywords, keyword-action, author-id, publish-date, modified-date, reading-time, og-title,
 * og-description, og-image, og-type, twitter-card, twitter-title, twitter-description,
 * twitter-image, canonical-url, robots, region, country, language, persona, thumbnail-image,
 * featured-image, campaign-id, content-type, featured, priority, audio-file-path / listen-link
 *
 * The standard metadata names (html-lang, canonical, og:type, twitter:card, ...) are written into
 * the head by the server; the legacy SEO and social columns above are filled in by
 * decorators/seo-decorator.js where the server didn't deliver a value (utils/seo-head.js).
 */
import { getMetadata } from '../scripts/aem.js';
import { getLocale } from './site.js';
import { sheetOverrides } from './sheet-metadata.js';

/** the first non-empty metadata value of the names */
const metaOf = (...names) => names.map((name) => getMetadata(name)).find(Boolean) || '';

// the page title and description as authored, read when the module loads: the SEO decorator
// replaces document.title and the description <meta> with meta-title / meta-description
const AUTHORED = {
  title: getMetadata('og:title') || document.title,
  description: getMetadata('description'),
};

/** true for yes / true / 1 / on */
const isYes = (value) => ['yes', 'true', '1', 'on', 'y'].includes(value.trim().toLowerCase());

/**
 * The page tags: each Tags value published as <meta property="article:tag">, and the page's
 * Tags (cq:tags) as AEM publishes them, one comma-separated <meta name="cq-tags">.
 * @returns {string[]} tag IDs (e.g. tcs-corp:topic/cloud) or titles, as authored
 */
export function getPageTags() {
  const tags = [...document.head.querySelectorAll('meta[property="article:tag"]')]
    .map((meta) => meta.content.trim())
    .concat(getMetadata('cq-tags').split(','))
    .map((tag) => tag.trim())
    .filter(Boolean);
  // a "tags" meta (comma separated) as a fallback, e.g. from the bulk metadata sheet
  const list = tags.length ? tags : getMetadata('tags').split(',');
  return [...new Set(list.map((tag) => tag.trim()).filter(Boolean))];
}

/**
 * The page language: the <html lang> the server delivered (the html-lang metadata name), else
 * the Language metadata when it's a language code (e.g. en, en-US), otherwise the language tag of
 * the locale site (e.g. de-DE).
 * @returns {string}
 */
// a BCP 47 language tag (as utils/seo-head.js isLanguageTag; kept here so the eager phase doesn't
// load the SEO head rules)
const isLanguageTag = (value) => /^[a-z]{2,3}(-[a-z0-9]{2,8})*$/i.test(String(value || '').trim());

export function getPageLanguage() {
  const served = document.documentElement.getAttribute('lang');
  if (isLanguageTag(served)) return served;
  const language = getMetadata('language');
  return isLanguageTag(language) ? language : getLocale().lang;
}

/**
 * The page's metadata as typed values.
 * @returns {{
 *   title: string, description: string, image: string, pageType: string, contentType: string,
 *   category: string, tags: string[], authorId: string, author: string, publishDate: string,
 *   modifiedDate: string, readingTime: string, thumbnailImage: string, featuredImage: string,
 *   imageAlt: string,
 *   listenLink: string,
 *   region: string, country: string, language: string, persona: string, campaignId: string,
 *   featured: boolean, priority: number | null
 * }}
 */
export function getPageMetadata() {
  const priority = parseFloat(getMetadata('priority'));
  return {
    // the sheet's meta-title / meta-description override the dialog's (utils/sheet-metadata.js)
    title: sheetOverrides(getMetadata('meta-title'), AUTHORED.title),
    description: sheetOverrides(getMetadata('meta-description'), AUTHORED.description),
    image: metaOf('featured-image', 'og:image'),
    // Page Type; the standard Template metadata as a fallback
    pageType: sheetOverrides(getMetadata('sheet-page-type'), getMetadata('page-type') || getMetadata('template')),
    contentType: getMetadata('content-type'),
    category: getMetadata('category'),
    tags: getPageTags(),
    authorId: getMetadata('author-id'),
    // the standard Author metadata, for pages without an Author ID
    author: getMetadata('author'),
    publishDate: metaOf('publish-date', 'publication-date'),
    modifiedDate: getMetadata('modified-date'),
    readingTime: getMetadata('reading-time'),
    // an audio version of the page (the page header's listen action)
    // the migrated sheets' audio-file-path, else listen-link (pages authored before)
    listenLink: getMetadata('audio-file-path') || getMetadata('listen-link'),
    thumbnailImage: getMetadata('thumbnail-image'),
    featuredImage: getMetadata('featured-image'),
    imageAlt: getMetadata('image-alt'),
    region: getMetadata('region'),
    country: getMetadata('country') || getLocale().country,
    language: getPageLanguage(),
    persona: getMetadata('persona'),
    campaignId: getMetadata('campaign-id'),
    featured: isYes(getMetadata('featured')),
    priority: Number.isNaN(priority) ? null : priority,
  };
}
