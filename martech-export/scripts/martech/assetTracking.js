/**
 * Asset tracking: what a link or media URL points to (file type, name, where it is served from:
 * Dynamic Media with OpenAPI, Dynamic Media, the AEM DAM, the Edge Delivery media bus), as flat
 * fields of the cmp:click the data layer decorator pushes (decorators/data-layer-decorator.js).
 * Pure functions, unit tested in test/martech/martech.test.mjs.
 */
import { deliveryAsset } from '../../utils/media.js';
import { safeDecode } from '../../utils/urls.js';

/** file types by extension, in reporting terms */
const TYPES = [
  ['pdf', /\.pdf$/i],
  ['ppt', /\.(pptx?|ppsx?|potx?|key)$/i],
  ['excel', /\.(xlsx?|xlsm|xlsb|ods)$/i],
  ['csv', /\.csv$/i],
  ['word', /\.(docx?|rtf|odt)$/i],
  ['zip', /\.(zip|7z|rar|gz|tgz)$/i],
  ['text', /\.txt$/i],
  ['video', /\.(mp4|webm|mov|m4v|ogv)$/i],
  ['audio', /\.(mp3|wav|m4a|aac|oga)$/i],
  ['image', /\.(jpe?g|png|gif|webp|avif|svg)$/i],
];

/** the types a link downloads (the others are pages, images or media shown in the page) */
export const DOWNLOAD_TYPES = new Set(['pdf', 'ppt', 'excel', 'csv', 'word', 'zip', 'text', 'audio', 'video']);

/** Dynamic Media (Scene7 image serving) and the Dynamic Media OpenAPI delivery path */
const DYNAMIC_MEDIA = /^\/is\/(image|content)\//;
const DM_OPENAPI = /^\/adobe\/dynamicmedia\/deliver\/([^/]+)\//;
/** the Edge Delivery media bus (images authored in the content) */
const MEDIA_BUS = /\/media_[0-9a-f]{10,}/;

/**
 * The reporting type of a file name.
 * @param {string} name
 * @returns {string} pdf, ppt, excel, csv, word, zip, text, video, audio, image or ''
 */
export function assetTypeOf(name) {
  const clean = String(name || '').split(/[?#]/)[0];
  return TYPES.find(([, pattern]) => pattern.test(clean))?.[0] || '';
}

/**
 * The asset context of a URL: empty for pages (no file type, not an asset source).
 * @param {string} href
 * @param {string} origin the page's origin
 * @returns {{ assetType?: string, assetName?: string, assetSource?: string, assetId?: string }}
 */
export function assetContext(href, origin) {
  let url;
  try {
    url = new URL(href, origin);
  } catch {
    return {};
  }
  if (!/^https?:$/.test(url.protocol)) return {};
  const delivery = deliveryAsset(url.href);
  const dmOpenApi = DM_OPENAPI.exec(url.pathname);
  const name = safeDecode(delivery?.name || url.pathname.split('/').filter(Boolean).pop() || '');
  const assetType = assetTypeOf(name);
  let assetSource = '';
  if (delivery || dmOpenApi) assetSource = 'openapi';
  else if (DYNAMIC_MEDIA.test(url.pathname)) assetSource = 'dynamic-media';
  else if (url.pathname.startsWith('/content/dam/')) assetSource = 'dam';
  else if (MEDIA_BUS.test(url.pathname)) assetSource = 'media-bus';
  if (!assetSource && !assetType) return {};
  if (!assetSource) assetSource = url.origin === origin ? 'site' : 'external';
  return {
    assetType: assetType || (assetSource === 'dynamic-media' && /\/is\/image\//.test(url.pathname) ? 'image' : 'other'),
    assetName: name.slice(0, 100) || undefined,
    assetSource,
    assetId: delivery?.id || dmOpenApi?.[1] || undefined,
  };
}

/**
 * The click context provider: the asset of a clicked link, and whether it is a download.
 * @param {Element} el the clicked element
 * @param {HTMLAnchorElement} [a] its link
 */
export function assetClickContext(el, a) {
  if (!a?.href) return {};
  const asset = assetContext(a.href, window.location.origin);
  if (!asset.assetType) return {};
  return {
    ...asset,
    download: a.hasAttribute?.('download') || DOWNLOAD_TYPES.has(asset.assetType) || undefined,
  };
}
