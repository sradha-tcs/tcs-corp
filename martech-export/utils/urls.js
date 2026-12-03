/**
 * URL utils (MarTech package): decoding and the referrer of a page.
 */

/**
 * decodeURIComponent that never throws.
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
