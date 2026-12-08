import { fromCell } from '../../decorators/content-decorator.js';
import { isEditing } from '../../utils/environment.js';
import { getPlaceholders } from '../../utils/placeholders.js';
import { readProperties, textOf } from '../../utils/properties.js';

/*
 * Text Block (blocks/text-block/_text-block.json, "Text Block" in Universal Editor): a proxy of
 * the built-in Text component (core/franklin/components/text/v1/text), as an AEM core component
 * proxy. It keeps the built-in Text's rich text, with the same toolbar (its template names the
 * Text's `richtext` filter), and renders the same paragraphs, headings, lists and links (authored
 * buttons included: scripts.js decorateButtons runs over the page before the blocks), and adds
 * Text size, Alignment, Maximum width and Columns as block classes (Style tab). A block, because
 * the built-in Text delivers only its rich text. An optional Second Text continues the Text's
 * last paragraph on the same line, in the Second Text Color (Style tab).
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
  if (!secondText) {
    block.replaceChildren(fromCell(text, 'div', 'text-block-content'));
    return;
  }
  // with a Second Text: both texts in one content, joined by a space on the same line
  const content = document.createElement('div');
  content.className = 'text-block-content';
  if (text) content.append(fromCell(text, 'div', 'primary-text'), ' ');
  content.append(fromCell(secondText, 'div', 'second-text'));
  block.replaceChildren(content);
}
