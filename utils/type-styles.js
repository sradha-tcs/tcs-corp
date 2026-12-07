/**
 * Type style utils: the global text styles of the design system (styles/styles.css, the design's
 * Display 1-3, Heading 1-5, Body large, Body, Body small, Label) as the site tokens a block sets
 * for an authored choice, e.g. the Custom Text Block's Text style and highlight styles. Pure:
 * unit tested in test/type-styles/type-styles.test.mjs.
 */

const calcSpacing = (factor, size) => `calc(var(${factor}) * var(${size}))`;

/**
 * name: [label, size token, line height token, letter spacing (a factor token, or a value),
 * weight token]; the weights follow the design per style (styles/README.md)
 */
const STYLES = {
  'display-1': ['Display 1', '--display-font-size-1', '--display-line-height', '--display-letter-spacing-1', '--font-weight-regular'],
  'display-2': ['Display 2', '--display-font-size-2', '--display-line-height', '--display-letter-spacing-2', '--font-weight-regular'],
  'display-3': ['Display 3', '--display-font-size-3', '--display-line-height-3', '--display-letter-spacing-3', '--font-weight-regular'],
  'heading-1': ['Heading 1', '--heading-font-size-xxl', '--heading-line-height-xxl', '--heading-letter-spacing-xxl', '--font-weight-regular'],
  'heading-2': ['Heading 2', '--heading-font-size-xl', '--heading-line-height-xl', '--heading-letter-spacing-xl', '--font-weight-regular'],
  'heading-3': ['Heading 3', '--heading-font-size-l', '--heading-line-height-l', '--heading-letter-spacing-l', '--font-weight-medium'],
  'heading-4': ['Heading 4', '--heading-font-size-m', '--heading-line-height-m', '--heading-letter-spacing-m', '--font-weight-regular'],
  'heading-5': ['Heading 5', '--heading-font-size-s', '--heading-line-height-s', '--heading-letter-spacing-s', '--font-weight-semibold'],
  'body-large': ['Body large', '--body-font-size-l', '--body-line-height', 'normal', '--font-weight-regular'],
  body: ['Body', '--body-font-size-m', '--body-line-height', '--body-letter-spacing', '--font-weight-regular'],
  'body-small': ['Body small', '--body-font-size-s', '--body-small-line-height', '--body-small-letter-spacing', '--font-weight-regular'],
  label: ['Label', '--label-font-size', '--label-line-height', '--label-letter-spacing', '--font-weight-regular'],
};

/** the style names, in the design's order */
export const TYPE_STYLES = Object.keys(STYLES);

/**
 * The CSS values of a global text style, as var() references to the site tokens.
 * @param {string} name e.g. heading-2
 * @returns {{ label: string, fontSize: string, lineHeight: string, letterSpacing: string,
 *   fontWeight: string } | null} null for an unknown name
 */
export function typeStyle(name) {
  const style = STYLES[String(name || '').trim().toLowerCase()];
  if (!style) return null;
  const [label, size, lineHeight, spacing, weight] = style;
  return {
    label,
    fontSize: `var(${size})`,
    lineHeight: `var(${lineHeight})`,
    letterSpacing: spacing.startsWith('--') ? calcSpacing(spacing, size) : spacing,
    fontWeight: `var(${weight})`,
  };
}

/**
 * A colour authored as RGB hex (#rgb or #rrggbb), normalised to lower case; '' when it isn't one
 * (only hex reaches a style, never another value).
 * @param {string} value
 * @returns {string}
 */
export function hexColor(value) {
  const hex = String(value || '').trim().toLowerCase();
  return /^#([0-9a-f]{3}|[0-9a-f]{6})$/.test(hex) ? hex : '';
}
