/**
 * Viewport utils: defer work until content is on screen, follow it on and off screen, and how far
 * it has scrolled through the viewport.
 */

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/**
 * How far a section has scrolled through the viewport: -1 when it enters from the bottom, 0 when
 * its centre and the viewport's centre align, 1 when it leaves through the top (clamped).
 * @param {{ top: number, height: number }} rect the section's box (getBoundingClientRect())
 * @param {number} viewportHeight
 * @returns {number}
 */
export function sectionProgress({ top, height }, viewportHeight) {
  const travel = (viewportHeight + height) / 2;
  if (travel <= 0) return 0;
  const offsetFromCentre = viewportHeight / 2 - (top + height / 2);
  return clamp(offsetFromCentre / travel, -1, 1);
}

/**
 * Runs a callback once, the first time an element comes near the viewport.
 * @param {Element} el
 * @param {Function} callback
 * @param {IntersectionObserverInit} [options]
 * @returns {IntersectionObserver}
 */
export function onVisible(el, callback, options = {}) {
  const observer = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    observer.disconnect();
    callback();
  }, options);
  observer.observe(el);
  return observer;
}

/**
 * Calls back whenever an element enters or leaves the viewport.
 * @param {Element} el
 * @param {(visible: boolean) => void} callback
 * @param {IntersectionObserverInit} [options]
 * @returns {IntersectionObserver}
 */
export function watchVisibility(el, callback, options = {}) {
  const observer = new IntersectionObserver(([entry]) => callback(entry.isIntersecting), options);
  observer.observe(el);
  return observer;
}

/**
 * The current breakpoint (by default the project's: mobile <= 640px, tablet 641-1023px, desktop
 * >= 1024px; a block on other breakpoints passes their minimum widths, e.g. the List and Cards
 * the D2 600 / 1200px).
 * @param {{ tablet: number, desktop: number }} [breakpoints] the minimum widths in px
 * @returns {'desktop'|'tablet'|'mobile'}
 */
export function currentBreakpoint({ tablet = 641, desktop = 1024 } = {}) {
  if (window.matchMedia(`(min-width: ${desktop}px)`).matches) return 'desktop';
  return window.matchMedia(`(min-width: ${tablet}px)`).matches ? 'tablet' : 'mobile';
}
