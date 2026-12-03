/**
 * Video tracking: the media milestones of a played video or audio file (start, resume, pause,
 * progress, complete), its duration and its asset, as flat fields of the cmp:media and
 * cmp:mediaProgress events the data layer decorator pushes from its media listeners (play, pause,
 * ended; 25, 50, 75%). Background videos and the page's own play / pause stay excluded there.
 * YouTube and Vimeo players aren't tracked beyond their play button (no third-party player API).
 */
import { assetContext } from './assetTracking.js';

/** the source each media element was last started with */
const started = new WeakMap();

/**
 * The milestone of a media event (pure).
 * @param {string} type play, pause, ended or progress
 * @param {{ firstPlay?: boolean, ended?: boolean }} [state]
 * @returns {string|undefined} start, resume, pause, progress, complete
 */
export function mediaMilestone(type, { firstPlay = false, ended = false } = {}) {
  if (type === 'play') return firstPlay ? 'start' : 'resume';
  // the pause that comes with the end isn't the visitor's
  if (type === 'pause') return ended ? undefined : 'pause';
  if (type === 'ended') return 'complete';
  if (type === 'progress') return 'progress';
  return undefined;
}

/**
 * The media context provider.
 * @param {HTMLMediaElement} media
 * @param {string} type the media event type, or progress
 */
export function mediaContext(media, type) {
  const src = media.currentSrc || '';
  let firstPlay = false;
  if (type === 'play') {
    firstPlay = started.get(media) !== src;
    started.set(media, src);
  }
  // played again after its end: a new start
  if (type === 'ended') started.delete(media);
  const asset = src ? assetContext(src, window.location.origin) : {};
  return {
    milestone: mediaMilestone(type, { firstPlay, ended: media.ended }),
    mediaType: String(media.tagName || '').toLowerCase() || undefined,
    mediaName: asset.assetName,
    mediaSource: asset.assetSource,
    assetId: asset.assetId,
    duration: Number.isFinite(media.duration) ? Math.round(media.duration) : undefined,
  };
}
