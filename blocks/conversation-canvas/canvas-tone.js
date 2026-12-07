/*
 * Canvas tone: whether the page behind a Canvas search bar is light or dark, so the bar takes the
 * matching look (conversation-canvas.css, [data-background]). Pure and unit tested
 * (test/conversation-canvas/canvas-tone.test.mjs); canvas-controller.js measures the bands (the
 * page's sections and blocks with their tone) and looks the bar's place up while scrolling.
 */

export const LIGHT = 'light';
export const DARK = 'dark';

// below this relative luminance white text contrasts more than black (WCAG 1.4.3 midpoint)
const DARK_BELOW = 0.179;
// a background colour this opaque decides the tone on its own
const OPAQUE = 0.5;

/**
 * A computed CSS colour (`rgb()` / `rgba()`, comma or space separated, alpha as a number or %).
 * @param {string} value
 * @returns {{ r: number, g: number, b: number, a: number } | null}
 */
export function parseColor(value) {
  const match = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:\s*[,/]\s*([\d.]+)(%)?)?\s*\)$/i
    .exec(String(value || '').trim());
  if (!match) return null;
  const [, r, g, b, alpha, percent] = match;
  let a = alpha === undefined ? 1 : Number(alpha);
  if (percent) a /= 100;
  return {
    r: Number(r), g: Number(g), b: Number(b), a,
  };
}

/** relative luminance (WCAG) of a colour, 0 (black) to 1 (white) */
export function luminance({ r, g, b }) {
  const channel = (v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/** whether a colour is dark (white text reads better on it than black) */
export const isDark = (color) => luminance(color) < DARK_BELOW;

/**
 * The tone of an element's own background, from its computed styles.
 * - covered by an image or video (or a CSS background image): the tone its text was designed for
 *   (light text: a dark picture), dark without text (a photo)
 * - an opaque background colour: its tone
 * - otherwise none: the element shows what is behind it
 * @param {Object} style
 * @param {string} style.backgroundColor the computed background colour
 * @param {boolean} [style.media] an image, a video or a CSS background image covers it
 * @param {string} [style.textColor] the computed colour of its first text
 * @returns {'light' | 'dark' | null}
 */
export function toneOf({ backgroundColor, media = false, textColor = '' }) {
  if (media) {
    const text = parseColor(textColor);
    if (!text) return DARK;
    return isDark(text) ? LIGHT : DARK;
  }
  const background = parseColor(backgroundColor);
  if (background && background.a >= OPAQUE) return isDark(background) ? DARK : LIGHT;
  return null;
}

/**
 * The tone at a point of the page: the last band containing it (bands are listed outside in:
 * sections before their blocks), else the page's own tone.
 * @param {Array<{ top: number, bottom: number, left: number, right: number, tone: string }>} bands
 *   document px (top, bottom) and window px (left, right)
 * @param {number} x window px
 * @param {number} y document px
 * @param {string} [base] the page's tone
 * @returns {'light' | 'dark'}
 */
export function toneAt(bands, x, y, base = LIGHT) {
  for (let i = bands.length - 1; i >= 0; i -= 1) {
    const band = bands[i];
    if (y >= band.top && y < band.bottom && x >= band.left && x < band.right) return band.tone;
  }
  return base;
}
