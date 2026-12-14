/**
 * SEO head fallback rules (pure, unit tested in test/seo/seo-head.test.mjs; applied by
 * decorators/seo-decorator.js). Edge Delivery writes the head on the server: <title>,
 * description, canonical, og:* and twitter:* from the page's Title, Description and image, and
 * the standard metadata names (html-lang, canonical, og:type, twitter:card, og:title, ...) of the
 * page properties or the bulk metadata sheet. That HTML is what crawlers without JavaScript read,
 * so the browser only fills in what the server didn't deliver:
 *
 * - a tag the server delivered from a standard metadata name wins: <html lang>, og:type, and
 *   og:* / twitter:* / canonical values that differ from what the platform derives itself;
 * - a tag that still holds the platform's own default (derived from the Title, Description,
 *   image or page URL) or is missing takes the sheet's legacy column (og-title, og-description,
 *   og-image, og-type, twitter-card, twitter-*, canonical-url), as before;
 * - meta-title and meta-description keep overriding the page's Title and Description: the
 *   server can't apply them (page properties win over the bulk metadata sheet).
 */

/** the twitter:card the platform writes when no value is set */
export const PLATFORM_TWITTER_CARD = 'summary_large_image';

/** a BCP 47 language tag (en, en-US, zh-CN), as html-lang or the language column holds it */
export const isLanguageTag = (value) => /^[a-z]{2,3}(-[a-z0-9]{2,8})*$/i.test(String(value || '').trim());

const clean = (value) => String(value || '').trim();
const first = (...values) => values.map(clean).find(Boolean) || '';

/** the path of a URL (relative to base), or '' for an invalid one */
function pathOf(url, base) {
  try {
    return new URL(url, base).pathname.replace(/\/$/, '');
  } catch {
    return '';
  }
}

/**
 * Whether a served tag still holds the platform's own default, so the sheet's legacy column may
 * replace it. A missing tag counts as default.
 * @param {string} name e.g. og:title, twitter:card, canonical
 * @param {Object<string, string>} served the head as the server delivered it (see headPlan)
 * @param {string} pageUrl the page's URL
 * @returns {boolean}
 */
export function isPlatformDefault(name, served, pageUrl) {
  const value = clean(served[name]);
  if (!value) return true;
  const title = clean(served.title);
  const description = clean(served.description);
  switch (name) {
    // the platform writes og:title / twitter:title from the Title (<title> may add an
    // html-title:suffix after it)
    case 'og:title':
    case 'twitter:title':
      return title.startsWith(value);
    case 'og:description':
    case 'twitter:description':
      return value === description;
    // both from the same page image; when they differ, one comes from a standard column
    case 'og:image':
      return !clean(served['twitter:image']) || value === clean(served['twitter:image']);
    case 'twitter:image':
      return !clean(served['og:image']) || value === clean(served['og:image']);
    case 'twitter:card':
      return value === PLATFORM_TWITTER_CARD;
    // the platform writes no og:type: one served comes from the standard og:type name
    case 'og:type':
      return false;
    // the platform's canonical is the page's own URL; another path comes from the canonical name
    case 'canonical':
      return pathOf(value, pageUrl) === pathOf(pageUrl, pageUrl);
    default:
      return false;
  }
}

/**
 * What the browser still has to write into the head.
 * @param {Object<string, string>} served the head as delivered: lang, title, description,
 *   canonical, og:title, og:description, og:image, og:type, twitter:card, twitter:title,
 *   twitter:description, twitter:image
 * @param {Object<string, string>} sheet the legacy metadata columns: meta-title,
 *   meta-description, og-title, og-description, og-image, og-type, twitter-card, twitter-title,
 *   twitter-description, twitter-image, canonical-url
 * @param {{ pageUrl: string, lang: string }} page the page's URL and its language (language
 *   column, else the locale's)
 * @returns {{ lang: string, title: string, description: string, meta: Object<string, string>,
 *   canonical: string }} '' (and no meta entry) where nothing is to be written
 */
export function headPlan(served, sheet, { pageUrl, lang }) {
  const keep = (name) => !isPlatformDefault(name, served, pageUrl);
  const legacy = {
    'og:title': first(sheet['og-title'], sheet['meta-title']),
    'og:description': first(sheet['og-description'], sheet['meta-description']),
    'og:image': clean(sheet['og-image']),
    'og:type': clean(sheet['og-type']),
    'twitter:card': clean(sheet['twitter-card']),
    'twitter:title': first(sheet['twitter-title'], sheet['og-title'], sheet['meta-title']),
    'twitter:description': first(sheet['twitter-description'], sheet['og-description'], sheet['meta-description']),
    'twitter:image': first(sheet['twitter-image'], sheet['og-image']),
  };
  const meta = {};
  Object.entries(legacy).forEach(([name, value]) => {
    if (value && !keep(name)) meta[name] = value;
  });
  return {
    // html-lang (server) wins; else the language column or the locale
    lang: isLanguageTag(served.lang) ? '' : first(lang),
    title: clean(sheet['meta-title']),
    description: clean(sheet['meta-description']),
    meta,
    canonical: clean(sheet['canonical-url']) && !keep('canonical') ? clean(sheet['canonical-url']) : '',
  };
}
