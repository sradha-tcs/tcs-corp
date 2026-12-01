/**
 * Global link and CTA tracking: the kind of a clicked link (internal, external, download, anchor)
 * and whether it is a call to action (a .button / .link-button from decorators/button-decorator.js
 * or data-cmp-interaction="cta"), as flat fields of the cmp:click the data layer decorator pushes
 * from its one document click listener (event delegation; nothing listens here).
 * Contact links (mailto:, tel:) get no fields from here: the decorator records only their kind.
 */
import { assetTypeOf, DOWNLOAD_TYPES } from './assetTracking.js';

/** the variants decorators/button-decorator.js adds as classes */
const CTA_VARIANTS = ['primary', 'secondary', 'tertiary'];

/**
 * The category of a link (pure).
 * @param {string} href
 * @param {{ origin: string, path?: string }} page the page's origin and path
 * @returns {'internal'|'external'|'download'|'anchor'|'email'|'phone'|'other'|'none'}
 */
export function linkCategoryOf(href, { origin, path = '' } = {}) {
  const raw = String(href || '').trim();
  if (!raw) return 'none';
  if (/^mailto:/i.test(raw)) return 'email';
  if (/^tel:/i.test(raw)) return 'phone';
  let url;
  try {
    url = new URL(raw, `${origin}${path}`);
  } catch {
    return 'other';
  }
  if (!/^https?:$/.test(url.protocol)) return 'other';
  if (DOWNLOAD_TYPES.has(assetTypeOf(url.pathname))) return 'download';
  if (url.origin !== origin) return 'external';
  if (url.hash && url.pathname === path) return 'anchor';
  return 'internal';
}

/**
 * Whether an element is a call to action, and its variant.
 * @param {Element} el
 * @returns {{ cta?: true, ctaType?: string }}
 */
export function ctaOf(el) {
  if (!el?.matches?.('.button, .link-button, [data-cmp-interaction="cta"]')) return {};
  const variant = CTA_VARIANTS.find((name) => el.classList?.contains(name));
  return { cta: true, ctaType: variant || (el.classList?.contains('link-button') ? 'link' : undefined) };
}

/**
 * The click context provider: link category, CTA and new-window flag.
 * @param {Element} el the clicked element
 * @param {HTMLAnchorElement} [a] its link
 */
export function clickContext(el, a) {
  const { origin, pathname } = window.location;
  return {
    linkCategory: a ? linkCategoryOf(a.getAttribute('href'), { origin, path: pathname }) : undefined,
    ...ctaOf(el),
    newWindow: a?.target === '_blank' || undefined,
  };
}
