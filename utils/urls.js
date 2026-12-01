/**
 * URLs utils: convert AEM content paths into the paths the site serves.
 */
import { toPublishedPath } from './site.js';

/**
 * Converts an AEM content path to the path the site serves (following the locale mappings
 * of paths.json, e.g. /content/tcs-corp/de/de-de/about.html: /de-de/about); other URLs pass
 * through.
 * @param {string} path An AEM path or URL
 * @returns {string}
 */
// eslint-disable-next-line import/prefer-default-export
export function toSitePath(path) {
  if (!path) return '';
  try {
    const url = new URL(path, window.location.href);
    if (url.origin !== window.location.origin) return url.href;
    const pathname = toPublishedPath(url.pathname.replace(/\.html$/, '')) || '/';
    return `${pathname}${url.search}${url.hash}`;
  } catch {
    return path;
  }
}

/**
 * decodeURIComponent that never throws: a malformed escape (e.g. #%E0 in a shared link) keeps
 * the raw value instead of breaking the page or the block that reads it
 * @param {string} value
 * @returns {string}
 */
export function safeDecode(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/**
 * The referrer of a page (pure): its address without query string or fragment (they may carry
 * identifiers or search terms) and whether it is a page of the same site.
 * @param {string} referrer document.referrer
 * @param {string} origin the page's origin
 * @returns {{ referrer: string, referrerType: 'internal'|'external'|'direct' }}
 */
export function referrerOf(referrer, origin) {
  let url;
  try {
    url = referrer ? new URL(referrer) : null;
  } catch {
    url = null;
  }
  if (!url || !/^https?:$/.test(url.protocol)) return { referrer: '', referrerType: 'direct' };
  return {
    referrer: `${url.origin}${url.pathname}`,
    referrerType: url.origin === origin ? 'internal' : 'external',
  };
}
