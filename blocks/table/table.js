/*
 * Table Block (Block Collection): a table from rows of columns.
 * https://www.aem.live/developer/block-collection/table
 * Adapted: the first row is the column headers (unless No Header), the first column the row
 * headers (First Column Header); the heading just before the table names it; a table wider than
 * its container scrolls in a labelled region keyboard users can focus. A table without Rows isn't
 * shown on the page (in the editor a hint asks for Rows). Financial: a grid with centred figures
 * and row headers; a Row with only Column 1 filled is a section row across the table.
 */
import { moveInstrumentation } from '../../scripts/scripts.js';
import { isAuthor, isEditing } from '../../utils/environment.js';
import { uniqueId } from '../../utils/ids.js';
import { getPlaceholders } from '../../utils/placeholders.js';

/** the heading right before the block in its section, if any */
function headingBefore(block) {
  const wrapper = block.parentElement;
  let previous = wrapper?.previousElementSibling;
  if (previous?.classList.contains('default-content-wrapper')) previous = previous.lastElementChild;
  return previous?.matches('h1, h2, h3, h4, h5, h6') ? previous : null;
}

/**
 * loads and decorates the block
 * @param {Element} block The block element
 */
export default async function decorate(block) {
  const t = await getPlaceholders();
  const table = document.createElement('table');
  const thead = document.createElement('thead');
  const header = !block.classList.contains('no-header');
  const financial = block.classList.contains('financial');
  const rowHeader = financial || block.classList.contains('row-header');

  const hasContent = (cell) => !!cell && (!!cell.textContent.trim()
    || !!cell.querySelector('img, picture, a'));
  // AEM delivers an empty row for each of the block's dialog tabs before the Row items
  const isTabRow = (row) => row.children.length <= 1 && !hasContent(row);
  const firstRow = [...block.children].findIndex((row) => !isTabRow(row));
  const rows = firstRow < 0 ? [] : [...block.children].slice(firstRow);

  // no Rows yet: nothing on the page; in the editor a hint, so the block stays visible
  if (!rows.length) {
    if (!isEditing() && !isAuthor()) {
      block.replaceChildren();
      block.parentElement?.setAttribute('hidden', '');
      return;
    }
    const hint = document.createElement('p');
    hint.className = 'table-empty';
    hint.textContent = t('tableEmpty', 'Choose Columns, then add Rows to the table.');
    block.replaceChildren(hint);
    return;
  }
  block.parentElement?.removeAttribute('hidden');
  // rows of a different Columns setting (changed after rows were added): every row as wide
  const width = Math.max(0, ...rows.map((row) => row.children.length));
  // Financial: a Row with only Column 1 filled is a section row across the table
  const isSectionRow = (row) => financial && width > 1 && hasContent(row.children[0])
    && [...row.children].slice(1).every((cell) => !hasContent(cell));
  let tbody = document.createElement('tbody');
  const bodies = [tbody];
  rows.forEach((row, i) => {
    const tr = document.createElement('tr');
    moveInstrumentation(row, tr);
    const inHead = i === 0 && header;
    if (!inHead && isSectionRow(row)) {
      // each section starts a group of rows its heading names
      if (tbody.rows.length) {
        tbody = document.createElement('tbody');
        bodies.push(tbody);
      }
      const cell = row.children[0];
      const th = document.createElement('th');
      th.setAttribute('scope', 'rowgroup');
      th.colSpan = width;
      moveInstrumentation(cell, th);
      th.append(...cell.childNodes);
      tr.className = 'table-section';
      tr.append(th);
      tbody.append(tr);
      return;
    }
    [...row.children].forEach((cell, j) => {
      const th = inHead || (rowHeader && j === 0);
      const td = document.createElement(th ? 'th' : 'td');
      if (th) td.setAttribute('scope', inHead ? 'col' : 'row');
      moveInstrumentation(cell, td);
      td.append(...cell.childNodes);
      tr.append(td);
    });
    while (tr.cells.length < width) tr.append(document.createElement(inHead ? 'th' : 'td'));
    if (inHead) thead.append(tr);
    else tbody.append(tr);
  });
  table.append(...(thead.children.length ? [thead] : []), ...bodies.filter((b) => b.rows.length));

  // the table's name: the heading before it
  const heading = headingBefore(block);
  if (heading) {
    heading.id = heading.id || uniqueId('table-title');
    table.setAttribute('aria-labelledby', heading.id);
  }
  block.replaceChildren(table);

  // wider than its container: a region keyboard users can focus to scroll it
  const label = heading?.textContent.trim() || t('table', 'Table');
  new ResizeObserver(() => {
    const scrolls = block.scrollWidth > block.clientWidth + 1;
    if (scrolls) {
      block.tabIndex = 0;
      block.setAttribute('role', 'region');
      block.setAttribute('aria-label', label);
    } else {
      block.removeAttribute('tabindex');
      block.removeAttribute('role');
      block.removeAttribute('aria-label');
    }
  }).observe(block);
}
