/*
 * Video block configuration rules without the DOM (unit tested in test/video): the model a block
 * was authored with, the playback for reduced motion, the time range and when a player needs
 * the block's own pause / play button.
 */

// the model fields in dialog order; poster / posterAlt (the alt text collapses into the image)
// were placeholder_image / placeholder_imageAlt, an element group AEM doesn't deliver in
// key-value blocks
export const FIELDS = [
  'uri', 'label', 'caption', 'transcript', 'poster', 'playback', 'muted', 'loop',
  'controls', 'starttime', 'endtime', 'openinmodal', 'pauseoffscreen', 'captions',
  'captionslanguage', 'captionslabel', 'aspectratio', 'size', 'alignment', 'rounded',
  'privacymode',
];

export const PLAYBACKS = ['click', 'autoplay', 'background'];

export const ASPECT_RATIOS = {
  '16-9': '16 / 9', '4-3': '4 / 3', '1-1': '1 / 1', '21-9': '21 / 9', '9-16': '9 / 16',
};

export const SIZES = ['full', 'large', 'medium', 'small'];

export const ALIGNMENTS = ['center', 'left', 'right'];

/**
 * The model a block was authored with.
 * @param {{ keys: string[], rowTexts: string[] }} rows keys: the normalized first cells of the
 *   rows with two cells; rowTexts: the text of every row in class-name form
 * @returns {'key-value'|'rows'|'legacy'} key-value: the current model (name | value rows);
 *   rows: one row per field in dialog order (blocks added before the model became key-value);
 *   legacy: the first model (a link, a picture and an "autoplay" block option)
 */
export function modelOf({ keys = [], rowTexts = [] } = {}) {
  if (keys.some((key) => FIELDS.includes(key))) return 'key-value';
  // one row per field: the playback row tells it apart from the first model
  return PLAYBACKS.includes(rowTexts[FIELDS.indexOf('playback')]) ? 'rows' : 'legacy';
}

/**
 * A number of seconds from an authored value.
 * @param {string} text
 * @returns {number} 0 when empty, negative or not a number
 */
export const secondsOf = (text) => Math.max(0, parseFloat(text) || 0);

/**
 * The part of the video that plays: an End At that isn't after Start At is left out (the
 * browsers would ignore the whole range).
 * @param {number} start seconds
 * @param {number} end seconds, 0 for the end of the video
 * @returns {{ start: number, end: number }}
 */
export function timeRange(start, end) {
  const from = Math.max(0, start || 0);
  const to = Math.max(0, end || 0);
  return { start: from, end: to > from ? to : 0 };
}

/**
 * How the video plays for the visitor. With reduced motion nothing starts on its own: an
 * autoplay video waits for a click; a background video (decorative) stays still, its poster or
 * a file's first frame, unless it is a YouTube or Vimeo video without a poster, which has no
 * still to show and waits for a click.
 * @param {string} playback the authored playback (click, autoplay or background)
 * @param {{ reducedMotion?: boolean, poster?: boolean, file?: boolean }} context
 * @returns {'click'|'autoplay'|'background'|'still'}
 */
export function playbackFor(playback, {
  reducedMotion = false, poster = false, file = false,
} = {}) {
  const authored = PLAYBACKS.includes(playback) ? playback : 'click';
  if (!reducedMotion || authored === 'click') return authored;
  if (authored === 'background' && (poster || file)) return 'still';
  return 'click';
}

/**
 * Whether a player shows its own controls: never for a background video; always for a video
 * without a poster that waits for a click (its controls are the only way to start it), else
 * Show Player Controls.
 * @param {{ playback: string, controls: boolean, poster: boolean, modal?: boolean }} config
 *   playback: the visitor's playback (playbackFor)
 * @returns {boolean}
 */
export function showsControls({
  playback, controls, poster, modal = false,
}) {
  if (playback === 'background') return false;
  if (playback === 'click' && !poster && !modal) return true;
  return controls !== false;
}

/**
 * Whether the block adds its pause / play button: every player that plays without its own
 * controls, so moving content and sound can be paused (WCAG 1.4.2, 2.2.2).
 * @param {{ playback: string, controls: boolean }} player playback: the visitor's playback;
 *   controls: showsControls
 * @returns {boolean}
 */
export const needsPlaybackToggle = ({ playback, controls }) => playback !== 'still' && !controls;
