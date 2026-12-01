/**
 * Error analysis tracking, besides the script errors and unhandled promise rejections the data
 * layer decorator pushes as app:error (interaction script / promise):
 * - API failures (interaction api): the site's own requests (same origin) that fail on the
 *   network, answer with a server error (5xx) or don't find a data sheet, index or fragment (4xx
 *   on .json / .plain.html), observed by wrapping window.fetch (the response is passed on as is)
 * - asset load failures (interaction asset): images, video / audio sources, scripts and
 *   stylesheets that fail to load (their error event, captured: it doesn't bubble)
 * At most 5 of each kind a page, each failure once; the source is a path without query string or
 * fragment. Where the browser gives the status of loaded resources (PerformanceResourceTiming
 * responseStatus: Chromium), failures are read from the resource timing, buffered from the start
 * of the page (the eager phase included); elsewhere (Safari, Firefox) only requests and assets
 * that fail after this module has loaded (the lazy phase) are seen. Network errors of requests are
 * always seen through the fetch wrapper only.
 */
import { pushDataLayerEvent } from '../../utils/analytics.js';
import { assetTypeOf } from './assetTracking.js';

const MAX_PER_KIND = 5;
const counts = { api: 0, asset: 0 };
const ASSET_TAGS = new Set(['img', 'video', 'audio', 'source', 'track', 'script', 'link']);

/**
 * A URL as an error source (pure): the path for the page's origin, else origin and path; no
 * query string or fragment.
 * @param {string} url
 * @param {string} origin
 */
export function sourceOf(url, origin) {
  try {
    const parsed = new URL(url, origin);
    return parsed.origin === origin ? parsed.pathname : `${parsed.origin}${parsed.pathname}`;
  } catch {
    return '';
  }
}

/**
 * Whether a request failure is reported, and how (pure).
 * @param {{ url: string, status?: number, network?: boolean, origin: string }} request
 * @returns {{ value: string, source: string }|null}
 */
export function apiFailure({
  url, status = 0, network = false, origin,
}) {
  let parsed;
  try {
    parsed = new URL(url, origin);
  } catch {
    return null;
  }
  if (parsed.origin !== origin) return null;
  const data = /\.(json|plain\.html)$/.test(parsed.pathname);
  if (!network && !(status >= 500 || (status >= 400 && data))) return null;
  return { value: network ? 'network' : String(status), source: parsed.pathname };
}

/**
 * The asset failure of an element's error event (pure on the element's attributes).
 * @param {{ tagName?: string, currentSrc?: string, src?: string, href?: string }} target
 * @param {string} origin
 * @returns {{ value: string, source: string, assetType?: string }|null}
 */
export function assetFailure(target, origin) {
  const tag = String(target?.tagName || '').toLowerCase();
  if (!ASSET_TAGS.has(tag)) return null;
  const url = target.currentSrc || target.src || target.href || '';
  if (!url || url.startsWith('data:')) return null;
  const source = sourceOf(url, origin);
  return source ? { value: tag, source, assetType: assetTypeOf(source) || undefined } : null;
}

/** the resource timing initiators of requests (the others are assets) */
const REQUEST_INITIATORS = new Set(['fetch', 'xmlhttprequest', 'beacon']);
const ASSET_INITIATORS = new Map([['img', 'img'], ['image', 'img'], ['video', 'video'], ['audio', 'audio'], ['track', 'track'], ['script', 'script'], ['link', 'link'], ['css', 'link']]);

/**
 * The failure of a resource timing entry (pure on its fields): a request (api) or an asset.
 * @param {{ name: string, initiatorType: string, responseStatus?: number }} entry
 * @param {string} origin
 * @returns {{ kind: 'api'|'asset', info: Object }|null}
 */
export function resourceFailure(entry, origin) {
  const status = entry?.responseStatus;
  if (!status) return null;
  if (REQUEST_INITIATORS.has(entry.initiatorType)) {
    const info = apiFailure({ url: entry.name, status, origin });
    return info ? { kind: 'api', info } : null;
  }
  const tag = ASSET_INITIATORS.get(entry.initiatorType);
  if (!tag || status < 400) return null;
  const source = sourceOf(entry.name, origin);
  return source ? { kind: 'asset', info: { value: tag, source, assetType: assetTypeOf(source) || undefined } } : null;
}

const reported = new Set();
function report(kind, info) {
  const key = `${kind}|${info.source}|${info.value}`;
  if (counts[kind] >= MAX_PER_KIND || reported.has(key)) return;
  reported.add(key);
  counts[kind] += 1;
  pushDataLayerEvent('app:error', { interaction: kind, ...info });
}

/** whether resource timing entries have their HTTP status */
const timingHasStatus = () => typeof PerformanceObserver === 'function'
  && typeof PerformanceResourceTiming === 'function'
  && 'responseStatus' in PerformanceResourceTiming.prototype;

function observeResources() {
  try {
    new PerformanceObserver((list) => {
      list.getEntries().forEach((entry) => {
        const failure = resourceFailure(entry, window.location.origin);
        if (failure) report(failure.kind, failure.info);
      });
    }).observe({ type: 'resource', buffered: true });
    return true;
  } catch {
    return false;
  }
}

function onResourceError(e) {
  // script errors (the window's ErrorEvent) are the decorator's
  if (!(e.target instanceof Element)) return;
  const failure = assetFailure(e.target, window.location.origin);
  if (failure) report('asset', failure);
}

function wrapFetch({ statuses = true } = {}) {
  const original = window.fetch;
  if (typeof original !== 'function' || original.martechTracked) return;
  const tracked = function trackedFetch(...args) {
    const request = original.apply(this, args);
    const input = args[0];
    const url = typeof input === 'string' ? input : input?.url || String(input || '');
    const { origin } = window.location;
    request.then((response) => {
      if (!statuses) return;
      const failure = apiFailure({ url: response.url || url, status: response.status, origin });
      if (failure) report('api', failure);
    }, (error) => {
      if (error?.name === 'AbortError') return;
      const failure = apiFailure({ url, network: true, origin });
      if (failure) report('api', failure);
    });
    return request;
  };
  tracked.martechTracked = true;
  window.fetch = tracked;
}

let listening = false;

/** observes the site's requests and asset loads (once) */
export function trackErrors() {
  if (listening) return;
  listening = true;
  const timing = timingHasStatus() && observeResources();
  // with the resource timing, the wrapper reports only network errors (no status in the timing)
  wrapFetch({ statuses: !timing });
  if (!timing) window.addEventListener('error', onResourceError, true);
}
