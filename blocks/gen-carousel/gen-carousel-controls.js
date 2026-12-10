/*
 * Gen Carousel "Navigation arrow style" (arrowStyle) and "Arrow navigation style"
 * (arrowNavigationStyle): the pure rules of where the arrows go, kept apart from the DOM code so
 * they can be unit tested (test/gen-carousel/gen-carousel-controls.test.mjs). scripts.js
 * buildCarouselSections puts one of them on the block as a class: Arrow navigation style when it
 * isn't Default (its value is the class), else Navigation arrow style ("default" becomes
 * arrows-default, the other values are classes already).
 */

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
