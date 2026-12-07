/**
 * Word reveal decorator: the words of a text slide in from the right out of a blur, one after
 * another (the Conversation Canvas title, the Custom Text Block). They play when the text comes
 * into view and again each time it comes back; with `scrollTimeline` (the Canvas title) they
 * follow the scroll instead where the browser has scroll-driven animations (a view timeline). A
 * text already in view when the page opens shows as it is, or plays at once with `playInView`
 * (the Custom Text Block). The words become spans inside the
 * text's own elements (bold, links and other inline formatting stay); the spaces stay text, so the
 * text wraps as before. None for reduced motion, in Universal Editor (authors edit the text) or
 * without IntersectionObserver: the text shows as it is.
 *
 * The block's stylesheet animates the classes and custom properties, named from `prefix` and
 * `vars` (conversation-canvas.css, custom-text-block.css):
 * - `{prefix}-word` (each word) holding `{prefix}-word-text`, with `{vars}-word` (its index) and
 *   `{vars}-word-progress` (where it starts in the view timeline: 0 for the first word, 1 for
 *   the last)
 * - on the text: `{prefix}-scroll-tracked` (the scroll-driven reveal), `{prefix}-scroll-reveal`
 *   (waiting to come into view) and `{prefix}-revealed` (in view: played)
 */
import { isInEditor, prefersReducedMotion } from '../utils/environment.js';

/**
 * Wraps every word of an element's text in `span.{prefix}-word > span.{prefix}-word-text`,
 * keeping the elements the words are in and the spaces between them.
 * @param {Element} element
 * @param {{ prefix: string, vars: string }} names
 * @returns {HTMLSpanElement[]} the words in reading order
 */
export function wrapRevealWords(element, { prefix, vars }) {
  const nodes = [];
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) nodes.push(walker.currentNode);
  const total = nodes.reduce((n, node) => n + (node.textContent.match(/\S+/g)?.length || 0), 0);
  const words = [];
  nodes.forEach((node) => {
    const pieces = node.textContent.split(/(\s+)/).filter((piece) => piece !== '');
    if (!pieces.some((piece) => /\S/.test(piece))) return;
    const fragment = document.createDocumentFragment();
    pieces.forEach((piece) => {
      if (/^\s+$/.test(piece)) {
        fragment.append(piece);
        return;
      }
      const index = words.length;
      const word = document.createElement('span');
      word.className = `${prefix}-word`;
      const text = document.createElement('span');
      text.className = `${prefix}-word-text`;
      text.textContent = piece;
      word.append(text);
      word.style.setProperty(`${vars}-word`, index);
      word.style.setProperty(`${vars}-word-progress`, index / Math.max(total - 1, 1));
      words.push(word);
      fragment.append(word);
    });
    node.replaceWith(fragment);
  });
  return words;
}

/**
 * Reveals an element's words as it comes into view (see the module comment).
 * @param {Element} element the text (a heading, the block's content)
 * @param {Element} block its block (no reveal in Universal Editor)
 * @param {{ prefix: string, vars: string }} names the class and custom property prefixes
 * @param {{ scrollTimeline?: boolean, playInView?: boolean }} [options] follow the scroll where
 *   supported (default true); play a text already in view when the page opens (default false)
 * @returns {boolean} whether the reveal was set up
 */
export function revealWords(element, block, names, options = {}) {
  const { scrollTimeline = true, playInView = false } = options;
  if (prefersReducedMotion() || isInEditor(block) || !('IntersectionObserver' in window)) return false;
  const { prefix } = names;
  const waiting = `${prefix}-scroll-reveal`;
  const tracked = `${prefix}-scroll-tracked`;
  const revealed = `${prefix}-revealed`;

  wrapRevealWords(element, names);
  element.classList.add(waiting);
  if (scrollTimeline) element.classList.add(tracked);

  let firstReport = true;
  let resizeObserver;
  const observer = new IntersectionObserver(([entry]) => {
    const { boundingClientRect: bounds, rootBounds } = entry;

    // not laid out yet (a hidden tab, a section still loading): observe again once it has a size
    if (firstReport && (!bounds.width || !bounds.height)) {
      if (!('ResizeObserver' in window)) {
        element.classList.remove(waiting, tracked);
        observer.disconnect();
      } else if (!resizeObserver) {
        resizeObserver = new ResizeObserver(([size]) => {
          if (!size.contentRect.width || !size.contentRect.height) return;
          resizeObserver.disconnect();
          observer.unobserve(element);
          observer.observe(element);
        });
        resizeObserver.observe(element);
      }
      return;
    }
    resizeObserver?.disconnect();

    // in view when the page opens: shown as it is (no reveal of what the visitor already sees)
    const alreadyVisible = firstReport && rootBounds
      && bounds.width > 0 && bounds.height > 0
      && bounds.top < rootBounds.bottom && bounds.bottom > rootBounds.top
      && bounds.left < rootBounds.right && bounds.right > rootBounds.left;
    firstReport = false;
    if (alreadyVisible && !playInView) {
      element.classList.remove(waiting);
      return;
    }

    if (entry.isIntersecting) {
      element.classList.add(revealed);
    } else {
      element.classList.add(waiting);
      element.classList.remove(revealed);
    }
  });
  observer.observe(element);
  return true;
}
