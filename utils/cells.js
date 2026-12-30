/**
 * Cells utils: tell the item rows of a block from its own rows, read the cells of item rows (one
 * cell per model field) when AEM may leave out fields that were never set, and drop the cells
 * AEM renders for the dialog tabs.
 */

const isEmpty = (cell) => !cell?.textContent.trim() && !cell?.querySelector('img, picture, a[href]');

/** an item row of a key-value block: its own rows are name | value; items have 1 or 3+ cells */
export const KEY_VALUE_ITEM = (row) => row.children.length !== 2;

/** an item row of a block with a row per field (one cell each): item models have 2+ cells */
export const FIELD_ROW_ITEM = (row) => row.children.length > 1;

/**
 * The item rows of a block (components added to it with Add, e.g. a Hero's CTAs): AEM renders
 * them after the block's own rows, a cell per field of the item model, empty cells included. In
 * Universal Editor the rows carry their model; on the page the row's cells tell them apart.
 * @param {Element} block
 * @param {string[]} models the item models, e.g. ['hero-cta']
 * @param {(row: Element) => boolean} isItem KEY_VALUE_ITEM or FIELD_ROW_ITEM, maybe narrowed
 *   when a block has items of several models
 * @returns {Element[]}
 */
export function itemRows(block, models, isItem) {
  return [...block.children].filter((row) => {
    const model = row.dataset.aueModel;
    return model ? models.includes(model) : isItem(row);
  });
}

/**
 * The field cells of an item row without its dialog tabs: AEM renders an empty cell for each tab
 * (component "tab") of the item model, in model order. A row with a cell per field and tab loses
 * the tab cells; a row without them (e.g. markup of a block made before tabs, or fields AEM left
 * out) is returned as it is.
 * @param {Element[]} cells
 * @param {Array<string|null>} layout the model's fields and tabs in order (null for a tab;
 *   collapsed and grouped fields count once)
 * @returns {Element[]}
 */
export function withoutTabCells(cells, layout) {
  const tabCells = layout.map((field, i) => (field === null ? cells[i] : null)).filter(Boolean);
  if (cells.length !== layout.length || !tabCells.every(isEmpty)) return cells;
  return cells.filter((cell, i) => layout[i] !== null);
}

/**
 * Matches the cells of a row to its model fields: a row with a cell per field is read in field
 * order; otherwise an empty cell keeps its field's place and a cell with a value goes to the
 * next field it fits (a field AEM left out is skipped).
 * @param {Element[]} cells
 * @param {string[]} fields the model's fields, in order (grouped fields count once)
 * @param {Object<string, (cell: Element) => boolean>} matchers what a value of each field is like
 * @returns {Object<string, Element>} the cell of each field found
 */
export function matchCells(cells, fields, matchers) {
  const matched = {};
  if (cells.length === fields.length) {
    fields.forEach((field, i) => {
      if (!isEmpty(cells[i])) matched[field] = cells[i];
    });
    return matched;
  }
  let next = 0;
  cells.forEach((cell) => {
    if (next >= fields.length) return;
    if (isEmpty(cell)) {
      next += 1;
      return;
    }
    const index = fields.findIndex((field, i) => i >= next && (matchers[field]?.(cell) ?? true));
    if (index < 0) return;
    matched[fields[index]] = cell;
    next = index + 1;
  });
  return matched;
}

/*
 * Server-rendered blocks (KB-D-125): an edge function may render a block's content into the page
 * HTML for crawlers that don't run JavaScript (the Tagged List's and List's cards) and keep the
 * block's own rows in this attribute ([[cell HTML, ...], ...]: settings rows and item rows, every
 * cell), an attribute, so not page text. The block restores them before it reads its rows, so it
 * decorates as it always does.
 */
export const SERVER_ROWS_ATTRIBUTE = 'data-block-rows';
const MAX_SERVER_ROWS = 200;
const MAX_SERVER_CELLS = 60;

/**
 * The rows kept in a server-rendered block's attribute (pure), or null when there are none or
 * they aren't a list of rows of cell HTML strings.
 * @param {string|null} value the attribute's value
 * @returns {string[][]|null}
 */
export function parseServerRows(value) {
  if (!value) return null;
  let rows;
  try {
    rows = JSON.parse(value);
  } catch {
    return null;
  }
  const valid = Array.isArray(rows) && rows.length > 0 && rows.length <= MAX_SERVER_ROWS
    && rows.every((row) => Array.isArray(row) && row.length > 0 && row.length <= MAX_SERVER_CELLS
      && row.every((cell) => typeof cell === 'string'));
  return valid ? rows : null;
}

/**
 * Puts back the rows of a block the edge rendered (its rendered content is replaced) and removes
 * the attribute; a block without them is left as it is.
 * @param {Element} block
 * @returns {boolean} whether rows were restored
 */
export function restoreServerRows(block) {
  if (!block?.hasAttribute(SERVER_ROWS_ATTRIBUTE)) return false;
  const rows = parseServerRows(block.getAttribute(SERVER_ROWS_ATTRIBUTE));
  block.removeAttribute(SERVER_ROWS_ATTRIBUTE);
  if (!rows) return false;
  block.replaceChildren(...rows.map((cells) => {
    const row = document.createElement('div');
    cells.forEach((html) => {
      const cell = document.createElement('div');
      // the page's own HTML, moved into the attribute by the edge: the same trust as the page
      cell.innerHTML = html;
      row.append(cell);
    });
    return row;
  }));
  return true;
}
