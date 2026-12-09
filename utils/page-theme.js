/**
 * Page theme utils: the page property Page theme (models/_page.json; or the metadata sheet's
 * page-theme column), published as <meta name="page-theme" content="dark">. It applies to its own
 * page only (not inherited by child pages).
 *
 * scripts.js marks it on <html> (data-page-theme) in the eager phase, before the page is shown;
 * styles/styles.css paints the page background dark navy for it, so no white shows between dark
 * blocks. The sections after the last dark one keep the white background (page-theme-light,
 * markLightSections once the sections have loaded: a Teaser's BG Color is known only then).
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

/** a background colour that reads as dark: mostly opaque, with a low relative luminance */
function isDarkColor(color) {
  const [r, g, b, a = 1] = (color.match(/[\d.]+/g) || []).map(Number);
  if (r === undefined || a < 0.5) return false;
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 < 0.25;
}

/**
 * Whether a section is dark: its own background, or a visible block in it with a dark background
 * (Hero, navy / dark Teaser or Columns Container). Card teasers (cards on a light section) and
 * hidden blocks don't count.
 * @param {Element} section
 * @returns {boolean}
 */
export function isDarkSection(section) {
  if (isDarkColor(getComputedStyle(section).backgroundColor)) return true;
  return [...section.querySelectorAll('.block')]
    .filter((block) => !block.classList.contains('card') && !block.closest('.hideblock'))
    .some((block) => isDarkColor(getComputedStyle(block).backgroundColor));
}

/**
 * On a Dark navy page, marks the sections after the last dark section page-theme-light: they keep
 * the white page background (e.g. a closing "Intelligence in action" heading and its cards). Run
 * once the sections have loaded; reads computed colours only (no layout).
 * @param {Element} main
 */
export function markLightSections(main) {
  if (!main || !document.documentElement.dataset.pageTheme) return;
  const sections = [...main.querySelectorAll(':scope > .section')];
  const lastDark = sections.map(isDarkSection).lastIndexOf(true);
  sections.forEach((section, i) => section.classList.toggle('page-theme-light', i > lastDark));
}
