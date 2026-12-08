/**
 * Media utils: recognize video providers and build their player URLs.
 */
import { safeDecode } from './urls.js';

export const isYoutube = (link) => /youtube\.com|youtu\.be/.test(link);
export const isVimeo = (link) => /vimeo\.com/.test(link);
export const isAnimation = (href) => /\.json([?#]|$)/i.test(href);
// a video file (DAM path or delivery URL of the original file), not a YouTube / Vimeo page
export const isVideoFile = (href) => /\.(mp4|webm|ogv|mov|m4v)([?#]|$)/i.test(href);

/**
 * The video id of a YouTube watch / share / embed URL.
 * @param {URL} url
 * @returns {string}
 */
export function youtubeId(url) {
  if (url.hostname.includes('youtu.be')) return url.pathname.split('/')[1] || '';
  const embed = url.pathname.match(/^\/(?:embed|shorts|live)\/([^/?#]+)/);
  return embed ? embed[1] : new URLSearchParams(url.search).get('v') || '';
}

/**
 * The YouTube embed URL for a watch / share URL.
 * @param {URL} url
 * @param {Object<string, string>} [params] player parameters, e.g. { autoplay: '1' }
 * @param {{ privacy?: boolean }} [options] privacy: the privacy-enhanced youtube-nocookie.com
 *   player (no cookies until the video plays)
 * @returns {string}
 */
export function youtubeEmbedUrl(url, params = {}, { privacy = false } = {}) {
  const vid = youtubeId(url);
  const host = privacy ? 'https://www.youtube-nocookie.com' : 'https://www.youtube.com';
  const src = new URL(vid ? `${host}/embed/${encodeURIComponent(vid)}` : `${host}${url.pathname}`);
  src.searchParams.set('rel', '0');
  // the player takes pause commands (e.g. when its tab is hidden, blocks/tabs)
  src.searchParams.set('enablejsapi', '1');
  Object.entries(params).forEach(([key, value]) => src.searchParams.set(key, value));
  return src.href;
}

/**
 * The Vimeo player URL for a video URL.
 * @param {URL} url
 * @param {Object<string, string>} [params] player parameters, e.g. { autoplay: '1' }
 * @param {{ start?: number }} [options] start: the start time in seconds
 * @returns {string}
 */
export function vimeoEmbedUrl(url, params = {}, { start = 0 } = {}) {
  // the id is the numeric path segment (vimeo.com/123, player.vimeo.com/video/123,
  // vimeo.com/channels/name/123); an unlisted video's hash follows it (vimeo.com/123/abc) or is ?h=
  const parts = url.pathname.split('/').filter(Boolean);
  const at = parts.findIndex((part) => /^\d+$/.test(part));
  const video = at >= 0 ? parts[at] : parts[0] || '';
  const src = new URL(`https://player.vimeo.com/video/${encodeURIComponent(video)}`);
  const hash = url.searchParams.get('h') || (at >= 0 && /^[\da-f]+$/i.test(parts[at + 1] || '') ? parts[at + 1] : '');
  if (hash) src.searchParams.set('h', hash);
  Object.entries(params).forEach(([key, value]) => src.searchParams.set(key, value));
  if (start > 0) src.hash = `t=${Math.floor(start)}s`;
  return src.href;
}

/**
 * The text alternative of an animation link: AEM delivers the Alt text of a non-image reference
 * as the link text (without one, the text is the file path); a title from older markup is kept.
 * @param {HTMLAnchorElement} link
 * @returns {string} '' for a decorative animation
 */
export function animationLabel(link) {
  const text = link.textContent.trim();
  const title = (link.title || '').trim();
  if (title && title !== text) return title;
  return text && !isAnimation(text) && !/^(\/|https?:)/i.test(text) ? text : '';
}

/**
 * The postMessage command that pauses or plays a YouTube or Vimeo player (youtubeEmbedUrl
 * enables YouTube's API).
 * @param {string} src the player URL
 * @param {'pause'|'play'} command
 * @returns {string}
 */
export function frameCommand(src, command) {
  if (isVimeo(src)) return JSON.stringify({ method: command });
  return JSON.stringify({ event: 'command', func: `${command}Video`, args: '' });
}

/**
 * Pauses or plays a YouTube or Vimeo player through its postMessage API.
 * @param {HTMLIFrameElement} frame
 * @param {'pause'|'play'} command
 */
export function commandFrame(frame, command) {
  let origin = '';
  try {
    ({ origin } = new URL(frame.src));
  } catch {
    return;
  }
  // only to the player's own origin (an about:blank frame has none)
  if (!origin || origin === 'null') return;
  frame.contentWindow?.postMessage(frameCommand(frame.src, command), origin);
}

/**
 * Pauses the media of content that is no longer shown (WCAG 1.4.2): video elements, and YouTube
 * and Vimeo players through their postMessage API (youtubeEmbedUrl enables YouTube's). Used for
 * hidden tab panels (blocks/tabs), inactive carousel slides (blocks/gen-carousel) and videos
 * scrolled out of view (blocks/video).
 * @param {Element} container
 */
export function pauseMedia(container) {
  container.querySelectorAll('video').forEach((video) => video.pause());
  container.querySelectorAll('iframe').forEach((frame) => commandFrame(frame, 'pause'));
}

/** the MIME type of a video file URL, e.g. video/mp4 */
export const videoType = (source) => `video/${source.split('?')[0].split('.').pop()}`;

// a Dynamic Media with OpenAPI delivery URL of an AEM Assets environment (EDAM, KB-D-064):
// https://<delivery host>/adobe/assets/urn:aaid:aem:<id>/as/<name> (an image rendition) or
// .../<id>/original/as/<name> (the original file: videos, audio, documents)
const DELIVERY = /^\/adobe\/assets\/(urn:aaid:aem:[^/]+)(\/original)?\/as\/([^/]+)$/;
const RESIZABLE = /\.(jpe?g|png|gif|webp|avif)$/i;

/**
 * The asset of a Dynamic Media with OpenAPI delivery URL.
 * @param {string} href an absolute URL
 * @returns {{ id: string, name: string, original: boolean, image: boolean, resizable: boolean }
 *   | null} image: an image rendition URL (not the original file); resizable: it takes a width
 */
export function deliveryAsset(href) {
  let url;
  try {
    url = new URL(href);
  } catch {
    return null;
  }
  const m = DELIVERY.exec(url.pathname);
  if (!m || !/^https?:$/.test(url.protocol)) return null;
  const name = safeDecode(m[3]);
  const original = !!m[2];
  const image = !original && (RESIZABLE.test(name) || /\.svg$/i.test(name));
  return {
    id: m[1], name, original, image, resizable: image && RESIZABLE.test(name),
  };
}

/**
 * A delivery image URL at a width (and in WebP where the browser takes it).
 * @param {string} href a delivery image URL (deliveryAsset(href).resizable)
 * @param {string|number} width in pixels
 * @param {{ webp?: boolean }} [options]
 * @returns {string}
 */
export function deliveryImageUrl(href, width, { webp = false } = {}) {
  const url = new URL(href);
  url.searchParams.set('width', String(width));
  if (webp) url.searchParams.set('preferwebp', 'true');
  else url.searchParams.delete('preferwebp');
  return url.href;
}
