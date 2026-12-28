import { fromCell } from '../../decorators/content-decorator.js';
import { isEditing, prefersReducedMotion } from '../../utils/environment.js';
import { getPlaceholders } from '../../utils/placeholders.js';
import { readProperties, textOf } from '../../utils/properties.js';
import { watchVisibility } from '../../utils/viewport.js';

/*
 * Text Block (blocks/text-block/_text-block.json, "Text Block" in Universal Editor): a proxy of
 * the built-in Text component (core/franklin/components/text/v1/text), as an AEM core component
 * proxy. It keeps the built-in Text's rich text, with the same toolbar (its template names the
 * Text's `richtext` filter), and renders the same paragraphs, headings, lists and links (authored
 * buttons included: scripts.js decorateButtons runs over the page before the blocks), and adds
 * Text size, Alignment, Maximum width and Columns as block classes (Style tab). A block, because
 * the built-in Text delivers only its rich text. Colour (Style tab, `mark-blue` / `mark-gray` /
 * `mark-green`) colours the words the author marks with Inline code in the Text, in CSS only
 * (KB-D-123; Underline stays an underline);
 * Enable Text Animation (Style tab, `textanimation` class) reveals the words one after another.
 * Key-value row: text (rich text); the Style and Additional tabs arrive as block classes. A
 * Highlighted Text (`textSecondary`) saved before it was removed is not shown.
 */

/** a rich text cell with something to show */
const hasContent = (cell) => !!cell && !!(textOf(cell) || cell.querySelector('picture, img'));

/**
 * The rich text cell of a Text Block, null when it has no content.
 * @param {Element} block
 * @returns {{ text: Element|null }}
 */
export function readTextBlock(block) {
  const { text } = readProperties(block);
  return { text: hasContent(text) ? text : null };
}

/** browsers with scroll-driven animations: the words follow the scroll (text-block.css) */
const SCROLL_DRIVEN = typeof CSS !== 'undefined' && CSS.supports?.('animation-timeline: view()');

/**
 * Enable Text Animation: the words of the rich text reveal one after another (text-block.css).
 * Where the browser has scroll-driven animations they follow the visitor's scrolling: as the
 * text moves up into the viewport the words appear one by one, scrolling back fades them again
 * (a view timeline, no script while scrolling); elsewhere they play each time the text comes
 * into view. Each word of the text nodes is wrapped in place, so paragraphs, headings, lists,
 * links, bold and buttons stay as authored.
 * None in Universal Editor edit mode (authors edit the text), for reduced motion or without
 * IntersectionObserver: the text shows as it is.
 * @param {Element} content the block's .text-block-content
 */
function revealWords(content) {
  if (isEditing() || prefersReducedMotion() || !('IntersectionObserver' in window)) return;
  const walker = document.createTreeWalker(content, NodeFilter.SHOW_TEXT, {
    acceptNode: (node) => (node.textContent.trim()
      ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT),
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  let index = 0;
  nodes.forEach((node) => {
    // the spaces stay text, so the lines wrap as before
    const parts = node.textContent.split(/(\s+)/).filter(Boolean).map((part) => {
      if (/^\s+$/.test(part)) return part;
      const word = document.createElement('span');
      word.className = 'text-block-word';
      word.style.setProperty('--text-block-word', index);
      word.textContent = part;
      index += 1;
      return word;
    });
    node.replaceWith(...parts);
  });
  if (!index) return;
  // where each word starts along the scroll (0 for the first word, 1 for the last), and how many
  // words share the scroll (each word's fade is sized by it)
  content.style.setProperty('--text-block-word-count', index);
  content.querySelectorAll('.text-block-word').forEach((word, i) => {
    word.style.setProperty('--text-block-word-progress', i / Math.max(index - 1, 1));
  });
  if (SCROLL_DRIVEN) {
    content.classList.add('text-block-scroll-reveal');
    return;
  }
  content.classList.add('text-block-reveal');
  // in view: the words play; fully out of view: they hide again, ready to play on the next visit
  watchVisibility(content, (visible) => {
    content.classList.toggle('text-block-revealed', visible);
  });
}

/**
 * loads and decorates the block
 * @param {Element} block The block element
 */
export default async function decorate(block) {
  const { text } = readTextBlock(block);
  if (!text) {
    block.replaceChildren();
    if (isEditing()) {
      const t = await getPlaceholders();
      const hint = document.createElement('p');
      hint.className = 'text-block-empty';
      hint.textContent = t('textBlockEmpty', 'Text Block: add Text.');
      block.append(hint);
    }
    return;
  }
  // the rich text as authored, with its editor instrumentation (in-place editing)
  const content = fromCell(text, 'div', 'text-block-content');
  block.replaceChildren(content);
  if (block.classList.contains('textanimation')) revealWords(content);
}
