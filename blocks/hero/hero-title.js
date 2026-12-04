/*
 * Hero Title size (classes_titlesize, blocks/hero/_hero.json): the title's size from the site's
 * type scale (styles/styles.css: Display 1-3, H1-H5; Display 2 when nothing is selected) and the
 * heading element it makes the title. The size sets the look (hero.css); the element keeps the
 * page's heading structure: Display 1-3 and H1 make the title an h1, only one per page (a later
 * one is an h2), H2-H5 an h2-h5. Without a Title size (Display 2, and heroes authored before) the
 * title keeps the element AEM delivers from its Title heading level (h1 for new heroes), with the
 * same one-h1 rule. Pure (no DOM): test/hero/hero-title.test.mjs.
 */

/** the Title size values, as the block classes title-size-<size> ('' in the dialog: Display 2) */
export const TITLE_SIZES = ['display-1', 'display-2', 'display-3', 'h1', 'h2', 'h3', 'h4', 'h5'];

/** the size the hero title has when no Title size is selected */
export const DEFAULT_TITLE_SIZE = 'display-2';

/**
 * The Title size of a hero from its classes.
 * @param {Iterable<string>} classes the block's classes
 * @returns {string} a TITLE_SIZES value, or '' when none is selected
 */
export function titleSizeOf(classes) {
  const names = [...classes];
  return TITLE_SIZES.find((size) => names.includes(`title-size-${size}`)) || '';
}

/**
 * The heading element of the hero title.
 * @param {string} size titleSizeOf()
 * @param {{ delivered: string, earlierH1: boolean }} context delivered: the element AEM delivered
 *   (h1 / h2, from the Title heading level); earlierH1: the page has an h1 before this title
 * @returns {string} h1 ... h5
 */
export function headingLevelFor(size, { delivered, earlierH1 }) {
  let level = delivered;
  if (size.startsWith('display')) level = 'h1';
  else if (TITLE_SIZES.includes(size)) level = size;
  return level === 'h1' && earlierH1 ? 'h2' : level;
}
