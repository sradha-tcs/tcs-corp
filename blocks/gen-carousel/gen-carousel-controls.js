/*
 * Gen Carousel "Navigation arrow style" (arrowStyle) and "Pagination & pause bar position"
 * (controlsPosition): the pure rules of where the controls go, kept apart from the DOM code so
 * they can be unit tested (test/gen-carousel/gen-carousel-controls.test.mjs). scripts.js
 * buildCarouselSections turns the section's values into block classes: arrowStyle "default"
 * becomes arrows-default (the other values are classes already), controlsPosition "<value>"
 * becomes controls-<value>.
 */

/**
 * The arrow styles: where the previous / next buttons go (placement), their icons (/icons) and
 * button type. Placements: inline (in the pagination bar, beside the dots), overlay (on the left
 * and right edges of the slides), outside (in gutters outside the slide track), header (top
 * right, above the slides), none (no arrows).
 */
export const ARROW_STYLES = {
  'arrows-default': {
    placement: 'overlay', prev: 'chevron-left', next: 'chevron-right', type: 'secondary',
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
  'arrows-triangle': {
    placement: 'overlay', prev: 'triangle-left', next: 'triangle-right', type: 'tertiary',
  },
};

/**
 * Carousels authored before the field (no class) keep their layout: the arrows inline with the
 * dots, which is the Inline with Dots style.
 */
export const LEGACY_ARROW_STYLE = 'arrows-inline-dots';

/** the bars of each position, in page order; carousels authored before: bottom */
export const CONTROL_POSITIONS = {
  'controls-bottom': ['bottom'],
  'controls-top': ['top'],
  'controls-both': ['top', 'bottom'],
  'controls-none': [],
};

/** @param {{ contains: (name: string) => boolean }} classList @returns {string} */
export function readArrowStyle(classList) {
  return Object.keys(ARROW_STYLES).find((name) => classList.contains(name)) || LEGACY_ARROW_STYLE;
}

/** @param {{ contains: (name: string) => boolean }} classList @returns {string[]} */
export function readControlBars(classList) {
  const position = Object.keys(CONTROL_POSITIONS).find((name) => classList.contains(name));
  return CONTROL_POSITIONS[position || 'controls-bottom'];
}

/**
 * What the carousel builds for its navigation and the two fields.
 * @param {Object} options
 * @param {{ manual: boolean, auto: boolean }} options.nav the Navigation mode
 * @param {string} options.arrowStyle from readArrowStyle
 * @param {string[]} options.bars from readControlBars
 * @returns {{
 *   arrows: string, bars: string[], dots: boolean, floatingToggle: boolean,
 * }} arrows: the placement ('none' without Manual); bars: the pagination bars (with the
 *   pause / play button in Auto modes, and the arrows when inline); dots: the bars show the
 *   dots (no: arrows only); floatingToggle: the pause / play button sits on the slides because
 *   there is no bar (moving content always has a pause button, WCAG 2.2.2)
 */
export function controlsLayout({ nav, arrowStyle, bars }) {
  const style = ARROW_STYLES[arrowStyle] || ARROW_STYLES[LEGACY_ARROW_STYLE];
  const arrows = nav.manual ? style.placement : 'none';
  if (bars.length) {
    return {
      arrows, bars, dots: true, floatingToggle: false,
    };
  }
  // no pagination bar: inline arrows keep a bar of their own (arrows only, below the slides)
  if (arrows === 'inline') {
    return {
      arrows, bars: ['bottom'], dots: false, floatingToggle: false,
    };
  }
  return {
    arrows, bars: [], dots: false, floatingToggle: nav.auto,
  };
}
