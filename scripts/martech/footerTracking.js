/**
 * Footer tracking: which part of the site footer a click happened in (social links, the legal
 * links of the footer bar beside the copyright, the footer Conversation Canvas, the other link
 * lists of the footer page), from the classes blocks/footer builds, as flat fields of the
 * cmp:click the data layer decorator pushes. The social network comes from the link's host.
 */

/** [selector, footerType]: the first match wins */
const FOOTER_ITEMS = [
  ['.footer-social', 'social'],
  ['.footer-bar .footer-links, .footer-copyright', 'legal'],
  ['.footer-canvas', 'canvas'],
];

/**
 * The social network of a URL (pure): its host's name without www. and the top-level domain.
 * @param {string} href
 * @returns {string} e.g. linkedin, x, youtube; '' when it isn't a web address
 */
export function socialNetworkOf(href) {
  try {
    const { hostname, protocol } = new URL(href);
    if (!/^https?:$/.test(protocol)) return '';
    const parts = hostname.replace(/^(www|m)\./, '').split('.');
    return parts.length > 1 ? parts[parts.length - 2] : parts[0];
  } catch {
    return '';
  }
}

/**
 * The footer context of a clicked element: empty outside the footer.
 * @param {Element} el
 * @param {HTMLAnchorElement} [a]
 * @returns {{ footerType?: string, socialNetwork?: string }}
 */
export function footerContext(el, a) {
  if (!el?.closest?.('footer')) return {};
  const footerType = FOOTER_ITEMS.find(([selector]) => el.closest(selector))?.[1] || 'links';
  return {
    footerType,
    socialNetwork: footerType === 'social' && a?.href ? socialNetworkOf(a.href) || undefined : undefined,
  };
}

/** the click context provider */
export const footerClickContext = (el, a) => footerContext(el, a);
