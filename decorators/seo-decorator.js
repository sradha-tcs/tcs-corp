/**
 * SEO decorator: the browser fallback for the head. Edge Delivery writes the head on the server,
 * from the page properties and the standard metadata names of the bulk metadata sheet
 * (html-lang, canonical, og:type, twitter:card, og:title, ...); crawlers that don't run
 * JavaScript read that HTML. This decorator only fills in what the server didn't deliver
 * (utils/seo-head.js decides tag by tag):
 *
 * | Legacy column                         | Head, when the server's tag is missing or the default |
 * |---------------------------------------|-------------------------------------------------------|
 * | meta-title                            | <title>, always (page properties win on the server)   |
 * | meta-description                      | description, always (as meta-title)                   |
 * | meta-keywords with keyword-action     | keywords (with the dialog's, utils/keywords.js)       |
 * | og-title, og-description, og-image    | og:title, og:description, og:image                    |
 * | og-type                               | og:type                                               |
 * | twitter-card, twitter-title,          | twitter:*                                             |
 * |   twitter-description, twitter-image  |                                                       |
 * | canonical-url                         | <link rel="canonical">, og:url                        |
 * | language                              | <html lang>, only without the server's html-lang      |
 *
 * A tag the server delivered from a standard metadata name (a value that differs from what the
 * platform derives from the Title, Description, image or page URL; any og:type; any html-lang)
 * wins over the legacy column. Social titles, descriptions and images fall back to the SEO ones
 * (og-* to meta-*, twitter-* to og-*). meta-title and meta-description override the page
 * dialog's Title and Description, as everywhere (utils/sheet-metadata.js). Keywords:
 * keyword-action default (the dialog's Keywords win), override (the sheet's meta-keywords win) or
 * merge (both, the dialog's first). Robots is a standard metadata name and needs no code.
 */
import { getMetadata } from '../scripts/aem.js';
import { getPageLanguage } from '../utils/metadata.js';
import { resolveKeywords } from '../utils/keywords.js';
import { headPlan } from '../utils/seo-head.js';

const LEGACY_COLUMNS = ['meta-title', 'meta-description', 'og-title', 'og-description', 'og-image',
  'og-type', 'twitter-card', 'twitter-title', 'twitter-description', 'twitter-image', 'canonical-url'];
const SERVED_META = ['og:title', 'og:description', 'og:image', 'og:type', 'twitter:card',
  'twitter:title', 'twitter:description', 'twitter:image'];

const attrOf = (name) => (name.startsWith('og:') ? 'property' : 'name');
const metaContent = (name) => document.head.querySelector(`meta[${attrOf(name)}="${name}"]`)?.content || '';

/** sets a <meta> (property="og:…" or name="…"), adding it when missing */
function setMeta(name, content) {
  if (!content) return;
  const attr = attrOf(name);
  let meta = document.head.querySelector(`meta[${attr}="${name}"]`);
  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute(attr, name);
    document.head.append(meta);
  }
  meta.content = content;
}

/** an absolute URL, or '' for an invalid one */
function absoluteUrl(value) {
  if (!value) return '';
  try {
    return new URL(value, window.location.href).href;
  } catch {
    return '';
  }
}

function setCanonical(href) {
  if (!href) return;
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.rel = 'canonical';
    document.head.append(link);
  }
  link.href = href;
  setMeta('og:url', href);
}

/** the head as the server delivered it (read before this decorator changes anything) */
function servedHead() {
  const served = {
    lang: document.documentElement.getAttribute('lang') || '',
    title: document.title,
    description: metaContent('description'),
    canonical: document.head.querySelector('link[rel="canonical"]')?.getAttribute('href') || '',
  };
  SERVED_META.forEach((name) => { served[name] = metaContent(name); });
  return served;
}

/** fills in the page's SEO and social metadata the server didn't deliver */
// eslint-disable-next-line import/prefer-default-export
export function decorateHead() {
  const sheet = Object.fromEntries(LEGACY_COLUMNS.map((name) => [name, getMetadata(name)]));
  const plan = headPlan(servedHead(), sheet, {
    pageUrl: window.location.href,
    lang: getPageLanguage(),
  });

  if (plan.lang) document.documentElement.lang = plan.lang;
  if (plan.title) document.title = plan.title;
  setMeta('description', plan.description);
  // the dialog's Keywords are the keywords <meta> AEM delivers, read before it's replaced
  setMeta('keywords', resolveKeywords(getMetadata('keywords'), getMetadata('meta-keywords'), getMetadata('keyword-action')));

  Object.entries(plan.meta).forEach(([name, value]) => {
    setMeta(name, name.endsWith(':image') ? absoluteUrl(value) : value);
  });
  setCanonical(absoluteUrl(plan.canonical));
}
