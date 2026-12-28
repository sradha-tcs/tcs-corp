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
 * the built-in Text delivers only its rich text. An optional Second Text continues the Text's
 * last paragraph on the same line, in the Second Text Color (Style tab); Enable Text Animation
 * (Style tab, `textanimation` class) reveals the words one after another. Marked text color
 * (Style tab, `mark-blue` / `mark-gray` / `mark-green`) colours the underlined words in CSS only.
 * Key-value rows: text, textSecondary (rich text); the Style and Additional tabs arrive as block
 * classes.
 */

/** a rich text cell with something to show */
const hasContent = (cell) => !!cell && !!(textOf(cell) || cell.querySelector('picture, img'));

/**
 * The rich text cells of a Text Block, each null when it has no content.
 * @param {Element} block
 * @returns {{ text: Element|null, secondText: Element|null }}
 */
export function readTextBlock(block) {
  // textSecondary is read as `textsecondary` (readProperties normalizes the row names)
  const { text, textsecondary: secondText } = readProperties(block);
  return {
    text: hasContent(text) ? text : null,
    secondText: hasContent(secondText) ? secondText : null,
  };
}

/** browsers with scroll-driven animations: the words follow the scroll (text-block.css) */
const SCROLL_DRIVEN = typeof CSS !== 'undefined' && CSS.supports?.('animation-timeline: view()');

/**
 * Enable Text Animation: the words of the rich text (both texts, numbered on from one to the
 * other) reveal one after another (text-block.css). Where the browser has scroll-driven
 * animations they follow the visitor's scrolling: as the text moves up into the viewport the
 * words appear one by one, scrolling back fades them again (a view timeline, no script while
 * scrolling); elsewhere they play each time the text comes into view. Each word of the text nodes
 * is wrapped in place, so paragraphs, headings, lists, links, bold and buttons stay as authored.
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
  const { text, secondText } = readTextBlock(block);
  if (!text && !secondText) {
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
  let content;
  if (!secondText) {
    content = fromCell(text, 'div', 'text-block-content');
  } else {
    // with a Second Text: both texts in one content, joined by a space on the same line
    content = document.createElement('div');
    content.className = 'text-block-content';
    if (text) content.append(fromCell(text, 'div', 'primary-text'), ' ');
    content.append(fromCell(secondText, 'div', 'second-text'));
  }
  block.replaceChildren(content);
  if (block.classList.contains('textanimation')) revealWords(content);
}
