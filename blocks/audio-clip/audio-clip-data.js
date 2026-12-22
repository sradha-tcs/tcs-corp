/*
 * Audio Clip data (blocks/audio-clip): what the player shows, without the DOM, so it is unit
 * tested (test/audio-clip/audio-clip-data.test.mjs): the time ("21:19 / 1:27:19"), the skip
 * seconds, the jumps clamped to the clip and the decorative waveform (TCS DS Figma "Audio Clip"
 * 13561:42527).
 */

/** Skip seconds options of the dialog; 20 by default (the design's "20") */
export const SKIP_OPTIONS = [10, 15, 20, 30];
export const DEFAULT_SKIP = 20;

/**
 * The Select audio options: the site's own audio files in blocks/audio-clip/media/, served with
 * the code (for clips not in AEM Assets). A new option: the file in media/, an entry here and an
 * option of the audioPreset field (_audio-clip.json).
 */
export const PRESET_AUDIO = {
  'audio-1': 'tcs-webcast-mar05-2015.mp3',
};

/**
 * The path of a Select audio option's file below the code base, else '' (no or unknown option).
 * @param {string} value the authored option, e.g. "audio-1"
 * @returns {string} e.g. "/blocks/audio-clip/media/tcs-webcast-mar05-2015.mp3"
 */
export function presetAudioPath(value) {
  const file = PRESET_AUDIO[String(value ?? '').trim().toLowerCase()];
  return file ? `/blocks/audio-clip/media/${file}` : '';
}

/**
 * The waveform's bar heights, the design's 62 bars (17 to 108px), as a share of the highest. The
 * waveform is decorative: it shows the progress, not the loudness of the audio, so nothing is
 * downloaded to draw it.
 */
const DESIGN_BARS = [38, 18, 42, 34, 19, 31, 75, 61, 36, 56, 36, 30, 24, 54, 34, 44, 34, 53, 24,
  30, 64, 70, 17, 61, 101, 83, 92, 40, 34, 41, 24, 76, 24, 97, 108, 70, 86, 26, 21, 32, 35, 101, 49,
  24, 26, 55, 32, 73, 53, 44, 60, 70, 67, 32, 44, 51, 64, 32, 39, 49, 26, 44];
const HIGHEST = Math.max(...DESIGN_BARS);
export const BARS = DESIGN_BARS.map((height) => Math.round((height / HIGHEST) * 1000) / 1000);

/** a number of seconds the media can use: finite and not negative, else 0 */
const valid = (seconds) => (Number.isFinite(seconds) && seconds > 0 ? seconds : 0);

/**
 * A time as the player shows it: m:ss, h:mm:ss from an hour (e.g. 0:05, 21:19, 1:27:19).
 * @param {number} seconds
 * @returns {string}
 */
export function formatTime(seconds) {
  const total = Math.floor(valid(seconds));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = String(total % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
}

/**
 * The Skip seconds of the block: an authored option, else 20.
 * @param {string} value the authored value, e.g. "15"
 * @returns {number}
 */
export function skipSeconds(value) {
  const seconds = parseInt(value, 10);
  return SKIP_OPTIONS.includes(seconds) ? seconds : DEFAULT_SKIP;
}

/**
 * The time after a jump back (negative) or forward, kept inside the clip.
 * @param {number} current the current time
 * @param {number} delta seconds to jump
 * @param {number} duration the clip's length (0 or not finite while unknown: no upper limit)
 * @returns {number}
 */
export function jumpTo(current, delta, duration) {
  const next = Math.max(0, valid(current) + delta);
  const end = valid(duration);
  return end ? Math.min(next, end) : next;
}

/**
 * How many bars of the waveform are played.
 * @param {number} current the current time
 * @param {number} duration the clip's length
 * @param {number} [count] the number of bars
 * @returns {number} 0 to count
 */
export function playedBars(current, duration, count = BARS.length) {
  const end = valid(duration);
  if (!end) return 0;
  return Math.min(count, Math.round((Math.min(valid(current), end) / end) * count));
}

/**
 * The file name the download saves, from the audio URL (e.g. "business-update.mp3"), else
 * "audio".
 * @param {string} href
 * @returns {string}
 */
export function fileNameOf(href) {
  try {
    const name = decodeURIComponent(new URL(href, 'https://example.com').pathname.split('/').pop());
    return name || 'audio';
  } catch {
    return 'audio';
  }
}
