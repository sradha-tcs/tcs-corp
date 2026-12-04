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
 * the built-in Text delivers only its rich text.
 * Key-value rows: text (rich text); the Style and Additional tabs arrive as block classes.
 */

/**
 * The rich text cell of a Text Block, or null when it has no content.
 * @param {Element} block
 * @returns {Element|null}
 */
export function readTextBlock(block) {
  const { text } = readProperties(block);
  return text && (textOf(text) || text.querySelector('picture, img')) ? text : null;
}

/**
 * loads and decorates the block
 * @param {Element} block The block element
 */
export default async function decorate(block) {
  const text = readTextBlock(block);
  if (!text) {
    block.replaceChildren();
    if (isEditing()) {
      const t = await getPlaceholders();
      const hint = document.createElement('p');
      hint.className = 'text-block-empty';
      hint.textContent = t('textBlockEmpty', 'Text Block: add a Text.');
      block.append(hint);
    }
    return;
  }
  // the rich text as authored, with its editor instrumentation (in-place editing)
  block.replaceChildren(fromCell(text, 'div', 'text-block-content'));
}
