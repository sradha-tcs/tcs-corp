/**
 * Text Block item decorator (KB-D-117): renders Text Block items, a Text Block added with Add
 * inside another block (the Teaser's Short Description), as real Text Blocks: each item becomes a
 * `.text-block` block with the item's Text and Second Text rows and its Style values as classes,
 * decorated by blocks/text-block (its script and stylesheet), so it looks and behaves as a Text
 * Block anywhere else. The item's editor instrumentation moves to the wrapper (Universal Editor
 * selects the item), the rich text cells keep theirs (in-place editing).
 */
import { decorateBlock, loadBlock } from '../scripts/aem.js';
import { moveInstrumentation } from '../scripts/scripts.js';
import { withoutTabCells } from '../utils/cells.js';
import { textOf } from '../utils/properties.js';
import {
  TEXT_BLOCK_ITEM_FIELDS, TEXT_BLOCK_ITEM_LAYOUT, textBlockItemClasses,
} from '../utils/text-block-item.js';

/**
 * The cells of a Text Block item by field: by their editor property in Universal Editor, else in
 * model order (a cell per field once the tab cells are left out).
 * @param {Element} row
 * @returns {Object<string, Element>}
 */
function cellsOf(row) {
  const all = [...row.children];
  const byProp = Object.fromEntries(all
    .filter((cell) => TEXT_BLOCK_ITEM_FIELDS.includes(cell.dataset.aueProp))
    .map((cell) => [cell.dataset.aueProp, cell]));
  if (byProp.text || byProp.textSecondary) {
    // the Style values have no editor property: in model order after the rich text cells
    const cells = withoutTabCells(all, TEXT_BLOCK_ITEM_LAYOUT);
    TEXT_BLOCK_ITEM_FIELDS.forEach((field, i) => {
      const positional = cells.length === TEXT_BLOCK_ITEM_FIELDS.length;
      if (!byProp[field] && positional) byProp[field] = cells[i];
    });
    return byProp;
  }
  const cells = withoutTabCells(all, TEXT_BLOCK_ITEM_LAYOUT);
  if (cells.length !== TEXT_BLOCK_ITEM_FIELDS.length) return {};
  return Object.fromEntries(TEXT_BLOCK_ITEM_FIELDS.map((field, i) => [field, cells[i]]));
}

/** a rich text cell with something to show */
const hasContent = (cell) => !!cell && !!(textOf(cell) || cell.querySelector('picture, img'));

/**
 * Renders Text Block item rows as Text Blocks.
 * @param {Element[]} rows the item rows
 * @param {string} className the class of each Text Block's wrapper, e.g. 'teaser-short-description'
 * @returns {Promise<Element[]>} a wrapper per item (in Universal Editor also the empty ones, which
 *   the Text Block shows as a placeholder)
 */
// eslint-disable-next-line import/prefer-default-export
export async function buildTextBlockItems(rows, className) {
  const built = await Promise.all(rows.map(async (row) => {
    const cells = cellsOf(row);
    const editable = row.hasAttribute('data-aue-resource');
    if (!editable && !hasContent(cells.text) && !hasContent(cells.textSecondary)) return null;
    const values = Object.fromEntries(Object.entries(cells)
      .map(([field, cell]) => [field, textOf(cell)]));
    const wrapper = document.createElement('div');
    wrapper.className = className;
    const block = document.createElement('div');
    block.classList.add('text-block', ...textBlockItemClasses(values));
    wrapper.append(block);
    // decorated while empty (as tabs.js builds its Columns Container): decorateBlock() wraps the
    // text of a block's cells, which the rich text already is
    decorateBlock(block);
    ['text', 'textSecondary'].forEach((name) => {
      if (!cells[name]) return;
      const property = document.createElement('div');
      const key = document.createElement('div');
      key.textContent = name;
      property.append(key, cells[name]);
      block.append(property);
    });
    moveInstrumentation(row, wrapper);
    await loadBlock(block);
    return wrapper;
  }));
  return built.filter(Boolean);
}
