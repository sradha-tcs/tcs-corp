/*
 * Gen Carousel "Arrow navigation style" (arrowNavigationStyle; the former Navigation arrow style,
 * arrowStyle, is merged into it): the pure rules of where the arrows go, kept apart from the DOM
 * code so they can be unit tested (test/gen-carousel/gen-carousel-controls.test.mjs). scripts.js
 * buildCarouselSections passes the section's data-arrownavigationstyle / data-arrowstyle to the
 * block; gen-carousel.js turns them into the block's classes with arrowClasses (an old arrowStyle
 * value is read when Arrow navigation style is empty or Default).
 */

/**
 * The block classes of each Arrow navigation style option but Default ("on hover" is the White
 * Circle Arrows shown only while the pointer is over the slides). Default and unknown values get
 * no class: the arrows inline with the dots.
 */
export const ARROW_OPTIONS = {
  'arrows-overlay-circle': ['arrows-overlay-circle'],
  'arrows-inline-dots': ['arrows-inline-dots'],
  'arrows-top-right': ['arrows-top-right'],
  'arrows-outside': ['arrows-outside'],
  'arrows-none': ['arrows-none'],
  'arrows-triangle': ['arrows-triangle'],
  'arrows-counter': ['arrows-counter'],
  'arrows-white-circle': ['arrows-white-circle'],
  'arrows-white-circle-hover': ['arrows-white-circle', 'arrows-on-hover'],
};

/** an authored value in class-name form, as toClassName (scripts/aem.js) */
const slug = (value) => String(value ?? '').trim().toLowerCase()
  .replace(/[^0-9a-z]/g, '-')
  .replace(/-+/g, '-')
  .replace(/^-|-$/g, '');

/**
 * The block classes of the authored arrow options.
 * @param {Object} values the block's data attributes
 * @param {string} [values.arrownavigationstyle] Arrow navigation style
 * @param {string} [values.arrowstyle] the former Navigation arrow style, read when Arrow
 *   navigation style is empty or Default
 * @returns {string[]} the classes (none for Default and unknown values)
 */
export function arrowClasses({ arrownavigationstyle, arrowstyle } = {}) {
  const value = slug(arrownavigationstyle);
  const option = value && value !== 'default' ? value : slug(arrowstyle);
  return Object.hasOwn(ARROW_OPTIONS, option) ? [...ARROW_OPTIONS[option]] : [];
}

/**
 * The arrow styles: where the previous / next buttons go (placement), their icons (/icons) and
 * button type. Placements: inline (in the pagination bar, beside the dots), overlay (on the left
 * and right edges of the slides), outside (in gutters outside the slide track), header (top
 * right, above the slides), counter (a bar below the slides: the slide counter "01 / 05" on the
 * left, the arrows on the right, no dots), none (no arrows). loop false: previous / next stop at
 * the first and last slide, where they are disabled, instead of wrapping around.
 */
export const ARROW_STYLES = {
  'arrows-default': {
    placement: 'overlay', prev: 'chevron-left', next: 'chevron-right', type: 'secondary',
  },
  // Arrow navigation style "Overlay Circle Chevrons": royal blue circles, disabled at the ends
  'arrows-overlay-circle': {
    placement: 'overlay', prev: 'chevron-left', next: 'chevron-right', type: 'primary', loop: false,
  },
  'arrows-none': { placement: 'none' },
  'arrows-inline-dots': {
    placement: 'inline', prev: 'chevron-left', next: 'chevron-right', type: 'secondary',
  },
  'arrows-top-right': {
    placement: 'header', prev: 'arrow-left', next: 'arrow-right', type: 'tertiary',
  },
  'arrows-outside': {
    placement: 'outside', prev: 'chevron-bold-left', next: 'chevron-bold-right', type: 'tertiary',
  },
  // Arrow navigation style "01 / 05 Counter with Arrows": a bar with the slide counter and
  // long-tail arrows in outline circles, which stop (disabled) at the first and last slide
  'arrows-counter': {
    placement: 'counter', prev: 'arrow-left', next: 'arrow-right', type: 'secondary', loop: false,
  },
  // Arrow navigation style "White Circle Arrows (hide at ends)": white 40px circles with thin
  // arrows on the slide edges, no dots; at the first / last slide that arrow is hidden
  'arrows-white-circle': {
    placement: 'overlay', prev: 'arrow-left', next: 'arrow-right', type: 'secondary', loop: false, dots: false, hideEnds: true,
  },
  'arrows-triangle': {
    placement: 'overlay', prev: 'triangle-left', next: 'triangle-right', type: 'tertiary',
  },
};

/**
 * Carousels authored before the field (no class) keep their layout: the arrows inline with the
 * dots, which is the Inline with Dots style.
 */
export const LEGACY_ARROW_STYLE = 'arrows-inline-dots';

/** @param {{ contains: (name: string) => boolean }} classList @returns {string} */
export function readArrowStyle(classList) {
  return Object.keys(ARROW_STYLES).find((name) => classList.contains(name)) || LEGACY_ARROW_STYLE;
}

/**
 * Where the arrows go for the Navigation mode and arrow style.
 * @param {Object} options
 * @param {{ manual: boolean, auto: boolean }} options.nav the Navigation mode
 * @param {string} options.arrowStyle from readArrowStyle
 * @returns {{ arrows: string, loop: boolean }} arrows: the placement ('none' without Manual);
 *   loop: previous / next wrap around at the ends. The pagination bar (pause / play in Auto
 *   modes, the dots, the arrows when inline) is below the slides; controlsExtras says whether it
 *   shows the dots
 */
export function controlsLayout({ nav, arrowStyle }) {
  const style = ARROW_STYLES[arrowStyle] || ARROW_STYLES[LEGACY_ARROW_STYLE];
  return { arrows: nav.manual ? style.placement : 'none', loop: style.loop !== false };
}

/**
 * The extras of a style with arrows (White Circle Arrows): no dots, and the end arrow hidden.
 * Without arrows (Auto) the carousel keeps its dots.
 * @param {Object} options as controlsLayout
 * @returns {{ dots: boolean, hideEnds: boolean }} dots: the pagination bar shows the dots;
 *   hideEnds: the arrow of the first / last slide is hidden, not only disabled
 */
export function controlsExtras({ nav, arrowStyle }) {
  const style = ARROW_STYLES[arrowStyle] || ARROW_STYLES[LEGACY_ARROW_STYLE];
  const withArrows = nav.manual && style.placement !== 'none';
  return {
    dots: !withArrows || style.dots !== false,
    hideEnds: withArrows && Boolean(style.hideEnds),
  };
}
