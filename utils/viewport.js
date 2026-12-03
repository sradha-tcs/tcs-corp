/**
 * Viewport utils: defer work until content is on screen, and follow it on and off screen.
 */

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
 * The current breakpoint: by default the project's (mobile < 600px, tablet 600-1199px, desktop
 * >= 1200px); a block with breakpoints of its own passes them (List and Cards:
 * CARD_LIST_BREAKPOINTS in utils/card-list-config.js, KB-D-080).
 * @param {{ tablet?: number, desktop?: number }} [breakpoints] the min-width (px) of tablet and
 *   desktop
 * @returns {'desktop'|'tablet'|'mobile'}
 */
export function currentBreakpoint({ tablet = 600, desktop = 1200 } = {}) {
  if (window.matchMedia(`(min-width: ${desktop}px)`).matches) return 'desktop';
  return window.matchMedia(`(min-width: ${tablet}px)`).matches ? 'tablet' : 'mobile';
}
