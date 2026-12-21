/*
 * Text Block items (KB-D-117): a Text Block added with Add inside another block (the Teaser's
 * Short Description, model teaser-text-block). An item can't be a block of its own (Edge Delivery
 * renders a block's children as its rows), so its model repeats the Text Block's fields under
 * names that are delivered as cells (no classes_* fields in items, no Text / Title / Type
 * suffixes). This module only reads such rows; decorators/text-block-item-decorator.js renders
 * them as real Text Blocks (blocks/text-block).
 */

/**
 * The cells AEM renders for a Text Block item, in model order (null: a dialog tab's empty cell).
 */
export const TEXT_BLOCK_ITEM_LAYOUT = [
  null, 'text', 'textSecondary',
  null, 'textAnimation', 'secondTextColor', 'textSize', 'textAlign', 'textWidth', 'textColumns',
];

/** the item's fields without its tabs */
export const TEXT_BLOCK_ITEM_FIELDS = TEXT_BLOCK_ITEM_LAYOUT.filter(Boolean);

/** the Text Block classes each Style field may give (blocks/text-block/_text-block.json) */
const OPTION_CLASSES = {
  secondTextColor: ['second-text-default', 'second-text-gray'],
  textSize: ['size-large', 'size-small'],
  textAlign: ['align-center', 'align-right'],
  textWidth: ['width-75', 'width-66', 'width-50', 'width-fixed-824'],
  textColumns: ['columns-2'],
};

/**
 * Whether a row on the page (outside Universal Editor, where rows have no model) is a Text Block
 * item: a cell per field and tab, or a cell per field (a row without its tab cells). Link items
 * (5 cells) and Stat items (3) never have that many.
 * @param {{ children: { length: number } }} row
 * @returns {boolean}
 */
export function isTextBlockItemRow(row) {
  const cells = row.children.length;
  return cells === TEXT_BLOCK_ITEM_LAYOUT.length || cells === TEXT_BLOCK_ITEM_FIELDS.length;
}

/**
 * The Text Block classes of an item's Style values (unknown values are left out).
 * @param {Object<string, string>} values the item's field values, by field name
 * @returns {string[]} e.g. ['textanimation', 'second-text-gray', 'size-large']
 */
export function textBlockItemClasses(values) {
  const classes = [];
  if (String(values.textAnimation || '').trim().toLowerCase() === 'true') classes.push('textanimation');
  Object.entries(OPTION_CLASSES).forEach(([field, allowed]) => {
    const value = String(values[field] || '').trim().toLowerCase();
    if (allowed.includes(value)) classes.push(value);
  });
  return classes;
}
