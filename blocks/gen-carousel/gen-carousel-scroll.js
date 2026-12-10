/*
 * Gen Carousel Style "Sticky Scroll Teaser": the pure rules of the scroll-driven mode, kept apart
 * from the DOM code so they can be unit tested (test/gen-carousel/gen-carousel-scroll.test.mjs).
 */

/** the section class of the Style option (blocks/gen-carousel/_gen-carousel.json) */
export const STICKY_SCROLL_SECTION = 'gen-carousel-sticky-scroll';
/** the class scripts.js buildCarouselSections puts on the carousel block for it */
export const STICKY_SCROLL = 'sticky-scroll';
/** desktop only: on tablet and mobile the carousel is the standard swipe carousel */
export const STICKY_SCROLL_MEDIA = '(width >= 1024px)';

/**
 * Whether the page scroll drives the slides: a Sticky Scroll Teaser with two slides or more on
 * desktop, while every slide fits the pinned stage.
 * @param {Object} state
 * @param {number} state.slides the number of slides
 * @param {boolean} state.desktop the viewport matches STICKY_SCROLL_MEDIA
 * @param {boolean} state.reducedMotion the visitor prefers reduced motion
 * @param {boolean} state.editor the page is in Universal Editor (edit or preview)
 * @param {boolean} state.hidden the block is hidden (Hide block)
 * @param {boolean} [state.fits] every slide fits the pinned stage (slidesFit); false: a slide
 *   would be cut off, so it is the standard carousel at this window size
 * @returns {boolean}
 */
export function scrollDrivenAllowed({
  slides, desktop, reducedMotion, editor, hidden, fits = true,
}) {
  return slides > 1 && desktop && !reducedMotion && !editor && !hidden && fits;
}

/**
 * Whether every slide's content fits the pinned stage: measured while the scroll drives the
 * slides, where a slide is as tall as the stage and cuts off (overflow: hidden) what is taller.
 * @param {Iterable<{ scrollHeight: number, clientHeight: number }>} slides the slides' sizes
 * @returns {boolean}
 */
export function slidesFit(slides) {
  // 1px for rounding (fractional heights)
  return [...slides].every(({ scrollHeight, clientHeight }) => scrollHeight <= clientHeight + 1);
}

/**
 * The slide of the scroll step(s) under the reading line (the middle of the viewport). On the
 * border of two steps both touch it: the current slide is kept if it is one of them.
 * @param {Iterable<number>} inView the indexes of the steps the line crosses
 * @param {number} current the current slide
 * @returns {number}
 */
export function stepIndex(inView, current) {
  const steps = [...inView].sort((a, b) => a - b);
  if (!steps.length) return current;
  if (steps.length === 1 || !steps.includes(current)) return steps[0];
  return current;
}

/**
 * The page scroll position that shows a slide: the middle of its step of the runway.
 * @param {Object} geometry
 * @param {number} geometry.index the slide (clamped to the slides)
 * @param {number} geometry.slides the number of slides
 * @param {number} geometry.pinStart the page scroll position at which the stage is pinned
 * @param {number} geometry.step the scroll distance of one slide
 * @returns {number}
 */
export function slideScrollTop({
  index, slides, pinStart, step,
}) {
  const i = Math.max(0, Math.min(slides - 1, index));
  return Math.round(pinStart + i * step + step / 2);
}
