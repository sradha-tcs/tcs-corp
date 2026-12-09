/**
 * Page theme utils: the page property Page theme (models/_page.json; or the metadata sheet's
 * page-theme column), published as <meta name="page-theme" content="dark">. It applies to its own
 * page only (not inherited by child pages).
 *
 * scripts.js marks it on <html> (data-page-theme) in the eager phase, before the page is shown;
 * styles/styles.css paints the page background dark navy for it, so no white shows between dark
 * blocks (the last section with content keeps the white background).
 */

/** the page themes, by their metadata value */
export const PAGE_THEMES = ['dark'];

/** reads a <meta name> of the page, as getMetadata (aem.js) does */
const readMeta = (name) => [...document.head.querySelectorAll(`meta[name="${name}"]`)]
  .map((meta) => meta.content).join(', ');

/**
 * The page's theme: 'dark', or '' for the default (an empty or unknown value).
 * @param {(name: string) => string} [read] reads a metadata value by name (the page's <meta>)
 * @returns {string}
 */
export function pageTheme(read = readMeta) {
  const value = String(read('page-theme') ?? '').trim().toLowerCase();
  return PAGE_THEMES.includes(value) ? value : '';
}

/**
 * Marks the page theme on <html> (data-page-theme) for styles/styles.css, before the page is
 * shown; the default theme leaves no attribute.
 * @param {string} theme
 */
export function markPageTheme(theme) {
  if (theme) document.documentElement.dataset.pageTheme = theme;
  else delete document.documentElement.dataset.pageTheme;
}
