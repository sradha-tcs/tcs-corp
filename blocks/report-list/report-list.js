import { componentIdOf } from '../../decorators/data-layer-decorator.js';
import { createHiddenText } from '../../decorators/a11y-decorator.js';
import { buildEditorItems, editorItemHint } from '../../decorators/editor-item-decorator.js';
import { buildHeading } from '../../decorators/heading-decorator.js';
import { moveInstrumentation } from '../../scripts/scripts.js';
import { pushComponentEvent, pushComponents } from '../../utils/analytics.js';
import { itemRows, matchCells, withoutTabCells } from '../../utils/cells.js';
import { isAuthor, isEditing } from '../../utils/environment.js';
import { availableId, uniqueId } from '../../utils/ids.js';
import { getPlaceholders } from '../../utils/placeholders.js';
import { readProperties, textOf } from '../../utils/properties.js';
import { toSitePath } from '../../utils/urls.js';
import {
  BLOCK_FIELDS, FOLDER_FIELDS, FOLDER_MODEL, ITEM_FIELDS, ITEM_MODEL, SOURCE_FOLDER_CLASS,
  damFolderOf, fieldKey, groupByYear, normalizeYear, parseYearList, resourcePathOf, splitYears,
  visibleYearsOf,
} from './report-list-data.js';

/*
 * Report List (TCS Figma "advance Tab1 - Redesign", Compliance Reports): a heading, financial
 * year tabs with a More menu for the older years, and the downloadable reports of the selected
 * year, each a row with its title, a download icon and a divider.
 * The fields are those of _report-list.json (BLOCK_FIELDS, ITEM_FIELDS in report-list-data.js):
 *   Report List (key-value)   heading, headingType  -> the heading (buildHeading)
 *                             financialYears        -> the order of the year tabs
 *                             visibleYears          -> the years shown as tabs, the rest in More
 *                             moreLabel             -> the text of the More button
 *                             classes_* (Additional)-> block classes (block-options-decorator)
 *   Report Item (children)    reportName            -> the row's text
 *                             financialYear         -> the year tab it is listed in
 *                             reportFile            -> the download link
 *   Report Source             classes_reportsource  -> Individual PDFs (no class) or DAM folder
 *                                                      per tab (report-source-folder)
 *   Folder Tab (children)     folderYear            -> a year tab (the Folder Tabs' order first)
 *                             folderPath            -> its DAM folder: in Universal Editor, Load
 *                                                      PDFs adds a Report Item per PDF of it
 *                                                      (report-list-dam.js); not on the page
 */

const ITEM_KEYS = ITEM_FIELDS.map(fieldKey);
const FOLDER_KEYS = FOLDER_FIELDS.map(fieldKey);
// a Folder Tab row: the cell of its dialog tab, then Financial Year and DAM Folder
const FOLDER_LAYOUT = [null, ...FOLDER_KEYS];
// the property rows; headingType is delivered as the heading's level, not as a row of its own
const PROPERTY_KEYS = BLOCK_FIELDS.filter((name) => name !== 'headingType').map(fieldKey);

const isLinkCell = (cell) => {
  const a = cell.querySelector('a[href]');
  return a ? textOf(cell) === textOf(a) : /^(\/|https?:\/\/)\S*$/i.test(textOf(cell));
};
const isNumberCell = (cell) => /^\d{1,3}$/.test(textOf(cell));
// a Financial Years list: comma separated parts that each have a year (a 2+ digit number)
const isYearListCell = (cell) => !isNumberCell(cell) && textOf(cell).split(/[,;]/)
  .every((part) => /\d{2,}/.test(part) && part.trim().length <= 12);
const isTextCell = (cell) => !isNumberCell(cell) && !isYearListCell(cell) && !isLinkCell(cell);
// how a cell without a field name is recognised, per field of _report-list.json
const ITEM_MATCHERS = {
  [fieldKey('reportName')]: (cell) => !isLinkCell(cell),
  [fieldKey('financialYear')]: (cell) => !isLinkCell(cell),
  [fieldKey('reportFile')]: isLinkCell,
};
const PROPERTY_MATCHERS = {
  [fieldKey('heading')]: (cell) => !!cell.querySelector('h1, h2, h3, h4, h5, h6') || isTextCell(cell),
  [fieldKey('financialYears')]: isYearListCell,
  [fieldKey('visibleYears')]: isNumberCell,
  [fieldKey('moreLabel')]: isTextCell,
};

/**
 * A Report row: in Universal Editor by its model; on the page a row of three or more cells
 * (Report Title, Financial Year, Report PDF). Property rows have two cells (name | value) or,
 * when AEM or the importer writes them without names, one cell per property in model order.
 */
const isItemRow = (row) => row.children.length > 2;

/** the value of a cell: its link's destination, else its text */
const cellValue = (cell) => (cell?.querySelector('a[href]')?.getAttribute('href') || textOf(cell)).trim();

/**
 * A Folder Tab row: in Universal Editor by its model; on the page three cells, the first (its
 * dialog tab) empty and the last a DAM folder.
 */
const isFolderRow = (row) => {
  const cells = [...row.children];
  return cells.length === FOLDER_LAYOUT.length && !textOf(cells[0])
    && !!damFolderOf(cellValue(cells.at(-1)));
};
const FOLDER_MATCHERS = {
  [fieldKey('folderYear')]: (cell) => !damFolderOf(cellValue(cell)),
  [fieldKey('folderPath')]: (cell) => !!damFolderOf(cellValue(cell)),
};

/**
 * Reads the block properties: key-value rows (name | value), else the single-cell rows matched
 * to the fields in model order by their content (a field never set may be left out).
 * @param {Element} block
 * @returns {(name: string) => Element} the value cell of a field, by its _report-list.json name
 */
function readSettings(block) {
  const keyed = readProperties(block);
  const props = PROPERTY_KEYS.some((key) => keyed[key]) ? keyed : matchCells(
    [...block.children]
      .filter((row) => !row.dataset.aueModel && row.children.length === 1)
      .map((row) => row.firstElementChild),
    PROPERTY_KEYS,
    PROPERTY_MATCHERS,
  );
  return (name) => props[fieldKey(name)];
}

// the year shown per Report List, so a Report List re-rendered after an edit keeps its year
const shownYears = new Map();

/**
 * The destination of an authored file: a site path or AEM path (a DAM asset) or an http(s)
 * URL; anything else (e.g. javascript:, mailto:) is ignored.
 * @param {Element} cell
 * @returns {string}
 */
function fileHrefOf(cell) {
  const value = cellValue(cell);
  if (value.startsWith('/') || /^https?:\/\//i.test(value)) return toSitePath(value);
  return '';
}

/**
 * Reads the Report items, in authored order.
 * @param {Element[]} rows
 * @returns {{ row: Element, title: string, year: string, href: string }[]}
 */
function readReports(rows) {
  return rows.map((row) => {
    const all = [...row.children];
    // rows written by the importer may start with the component id
    const withId = all.length > ITEM_KEYS.length && textOf(all[0]) === ITEM_MODEL;
    const own = withId ? all.slice(1) : all;
    const cells = matchCells(own, ITEM_KEYS, ITEM_MATCHERS);
    const field = (name) => cells[fieldKey(name)];
    return {
      row,
      title: textOf(field('reportName')),
      year: textOf(field('financialYear')),
      href: fileHrefOf(field('reportFile')),
      file: cellValue(field('reportFile')), // as authored (a DAM path), for Load PDFs
    };
  });
}

/**
 * Reads the Folder Tab items, in authored order.
 * @param {Element[]} rows
 * @returns {{ row: Element, year: string, folder: string }[]}
 */
function readFolders(rows) {
  return rows.map((row) => {
    const own = withoutTabCells([...row.children], FOLDER_LAYOUT);
    const cells = matchCells(own, FOLDER_KEYS, FOLDER_MATCHERS);
    const field = (name) => cells[fieldKey(name)];
    return {
      row,
      year: normalizeYear(textOf(field('folderYear'))),
      folder: damFolderOf(cellValue(field('folderPath'))),
    };
  });
}

/**
 * Load PDFs of a Folder Tab: adds the folder's PDFs as Report Items (report-list-dam.js, loaded
 * only now), reports the outcome in the status, then reloads the page so Universal Editor shows
 * the new Report Items.
 */
async function loadPdfs(button, status, {
  folder, year, block, listed,
}, t) {
  button.disabled = true;
  status.textContent = t('reportListFolderLoading', 'Loading the PDFs of the folder…');
  try {
    const { loadFolderReports } = await import('./report-list-dam.js');
    const { found, added } = await loadFolderReports({
      folder, year, block, listed,
    });
    if (!added) {
      status.textContent = found
        ? t('reportListFolderUpToDate', 'Every PDF of this folder is listed already.')
        : t('reportListFolderNoPdfs', 'This folder has no PDFs.');
      button.disabled = false;
      return;
    }
    status.textContent = t('reportListFolderAdded', '{count} Report Items added. Reloading…')
      .replace('{count}', added);
    window.setTimeout(() => window.location.reload(), 1200);
  } catch (error) {
    if (error?.step === 'folder') {
      status.textContent = t('reportListFolderReadError', 'The folder could not be read: check the DAM Folder and your access to it.');
    } else if (error?.added) {
      status.textContent = t('reportListFolderPartError', '{count} Report Items were added, then adding stopped: reload the page and choose Load PDFs again.')
        .replace('{count}', error.added);
    } else {
      status.textContent = t('reportListFolderSaveError', 'The Report Items could not be added: reload the page and try again.');
    }
    button.disabled = false;
  }
}

/**
 * The Folder Tabs in Universal Editor (selectable, with their instrumentation): each with its
 * year and folder and, with Report Source DAM folder per tab, its Load PDFs button. Nothing on
 * the page (rows without instrumentation).
 * @returns {Element|null}
 */
function buildFolders(block, folders, reports, t) {
  const editable = folders.filter(({ row }) => row.hasAttribute('data-aue-resource'));
  if (!editable.length) return null;
  const folderMode = block.classList.contains(SOURCE_FOLDER_CLASS);
  const blockPath = resourcePathOf(block.dataset.aueResource);
  const list = document.createElement('ul');
  list.className = 'report-list-folders';
  list.append(...editable.map(({ row, year, folder }) => {
    const item = document.createElement('li');
    item.className = 'report-list-folder';
    moveInstrumentation(row, item);
    const label = document.createElement('p');
    label.className = 'report-list-folder-label';
    label.textContent = `${t('reportListFolderTab', 'Folder Tab')} ${year || '–'}: ${folder
      || t('reportListFolderNoPath', 'add a DAM Folder')}`;
    item.append(label);
    if (!folderMode) {
      const note = document.createElement('p');
      note.className = 'report-list-folder-status';
      note.textContent = t('reportListFolderUnused', 'Used only with Report Source DAM folder per tab.');
      item.append(note);
      return item;
    }
    if (!year || !folder || !blockPath) return item;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'report-list-folder-load';
    button.textContent = t('reportListFolderLoad', 'Load PDFs');
    const status = document.createElement('p');
    status.className = 'report-list-folder-status';
    status.setAttribute('role', 'status');
    button.addEventListener('click', () => loadPdfs(button, status, {
      folder, year, block: blockPath, listed: reports.map(({ file }) => file),
    }, t));
    item.append(button, status);
    return item;
  }));
  return list;
}

/**
 * A report row: the title and, at its end, the download icon (Figma), which is the Download link
 * (as on tcs.com, Compliance Reports); its accessible name is "Download {title}".
 */
function buildReport(report, t) {
  const item = document.createElement('li');
  item.className = 'report-list-item';
  moveInstrumentation(report.row, item);
  const row = document.createElement('div');
  row.className = 'report-list-row';
  const name = document.createElement('p');
  name.className = 'report-list-name';
  name.textContent = report.title;
  const link = document.createElement('a');
  link.className = 'report-list-link';
  link.href = report.href;
  link.setAttribute('download', '');
  const icon = document.createElement('span');
  icon.className = 'report-list-icon';
  icon.setAttribute('aria-hidden', 'true');
  link.append(icon, createHiddenText(`${t('reportListDownload', 'Download')} ${report.title}`));
  row.append(name, link);
  item.append(row);
  return item;
}

/** the list of a year's reports */
function buildList(reports, t) {
  const list = document.createElement('ul');
  list.className = 'report-list-items';
  list.append(...reports.map((report) => buildReport(report, t)));
  return list;
}

/**
 * The year tabs, the More menu and one panel per year.
 * @param {Element} block
 * @param {{ year: string, reports: Object[] }[]} groups
 * @param {{ visible: number, moreText: string }} options the years shown as tabs, More's text
 * @param {Function} t the placeholders
 * @returns {{ nav: Element, panels: Element[] }}
 */
function buildYears(block, groups, { visible, moreText }, t) {
  const baseId = block.id || uniqueId('report-list');
  const labelOf = (year) => year || t('reportListOtherYear', 'Other');
  const { tabs: tabGroups, more: moreGroups } = splitYears(groups, visible);

  const nav = document.createElement('div');
  nav.className = 'report-list-years';
  const tablist = document.createElement('div');
  tablist.className = 'report-list-tabs';
  tablist.setAttribute('role', 'tablist');
  tablist.setAttribute('aria-label', t('reportListYears', 'Financial years'));
  nav.append(tablist);

  const panels = groups.map((group, i) => {
    const panel = document.createElement('div');
    panel.className = 'report-list-panel';
    panel.id = availableId(`${baseId}-year-${i + 1}`);
    panel.dataset.cmpId = panel.id;
    panel.setAttribute('role', 'tabpanel');
    panel.tabIndex = 0;
    panel.append(buildList(group.reports, t));
    return panel;
  });

  const tabs = tabGroups.map((group, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'report-list-tab';
    button.id = availableId(`${panels[i].id}-tab`);
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-controls', panels[i].id);
    button.textContent = labelOf(group.year);
    panels[i].setAttribute('aria-labelledby', button.id);
    tablist.append(button);
    return button;
  });

  /*
   * More: a disclosure button (styled as a tab, Figma) with the older years on desktop; below
   * desktop its menu lists every year, as on tcs.com (the tab years' options are hidden on
   * desktop by the CSS, report-list-more-option-tab)
   */
  let moreButton = null;
  let moreLabel = null;
  let menu = null;
  const options = [];
  if (moreGroups.length) {
    const more = document.createElement('div');
    more.className = 'report-list-more';
    moreButton = document.createElement('button');
    moreButton.type = 'button';
    moreButton.className = 'report-list-more-button';
    moreButton.id = availableId(`${baseId}-more`);
    moreButton.setAttribute('aria-expanded', 'false');
    moreLabel = document.createElement('span');
    moreLabel.className = 'report-list-more-label';
    moreLabel.textContent = moreText;
    const chevron = document.createElement('span');
    chevron.className = 'report-list-chevron';
    chevron.setAttribute('aria-hidden', 'true');
    moreButton.append(moreLabel, chevron);
    menu = document.createElement('ul');
    menu.className = 'report-list-more-menu';
    menu.id = availableId(`${baseId}-more-menu`);
    menu.hidden = true;
    moreButton.setAttribute('aria-controls', menu.id);
    groups.forEach((group, index) => {
      const option = document.createElement('li');
      if (index < tabGroups.length) option.className = 'report-list-more-option-tab';
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'report-list-more-option';
      button.textContent = labelOf(group.year);
      button.dataset.index = index;
      if (index >= tabGroups.length) panels[index].setAttribute('aria-labelledby', moreButton.id);
      option.append(button);
      menu.append(option);
      options.push(button);
    });
    more.append(moreButton, menu);
    nav.append(more);
  }

  // the options shown at the current width (read on key presses, not while decorating)
  const shownOptions = () => options.filter((option) => option.checkVisibility?.() ?? true);
  const setMenu = (open, { focus = false } = {}) => {
    if (!menu) return;
    menu.hidden = !open;
    moreButton.setAttribute('aria-expanded', open);
    if (!open || !focus) return;
    const shown = shownOptions();
    (shown.find((o) => o.getAttribute('aria-current')) || shown[0])?.focus();
  };

  const key = block.dataset.aueResource;
  let current = -1;
  const select = (index, { focus = false, notify = true } = {}) => {
    const inMore = index >= tabs.length;
    tabs.forEach((button, i) => {
      button.setAttribute('aria-selected', i === index);
      // one tab stays in the tab order, also when an older year is shown
      button.tabIndex = i === index || (inMore && i === 0) ? 0 : -1;
    });
    options.forEach((option) => {
      if (Number(option.dataset.index) === index) option.setAttribute('aria-current', 'true');
      else option.removeAttribute('aria-current');
    });
    if (moreButton) {
      moreButton.classList.toggle('is-selected', inMore);
      moreLabel.textContent = inMore ? labelOf(groups[index].year) : moreText;
    }
    panels.forEach((panel, i) => { panel.hidden = i !== index; });
    if (focus) (inMore ? moreButton : tabs[index]).focus();
    const changed = current !== index;
    current = index;
    if (key) shownYears.set(key, groups[index].year);
    if (!notify || !changed) return;
    // Adobe Client Data Layer: the year shown (clicks are captured centrally)
    pushComponentEvent('cmp:show', panels[index].id, { 'dc:title': labelOf(groups[index].year) });
  };

  tabs.forEach((button, i) => button.addEventListener('click', () => select(i)));
  tablist.addEventListener('keydown', (e) => {
    const at = tabs.indexOf(document.activeElement);
    if (at < 0) return;
    const last = tabs.length - 1;
    const index = {
      ArrowLeft: at === 0 ? last : at - 1,
      ArrowRight: at === last ? 0 : at + 1,
      Home: 0,
      End: last,
    }[e.key];
    if (index === undefined) return;
    e.preventDefault();
    select(index, { focus: true });
  });

  if (menu) {
    moreButton.addEventListener('click', () => setMenu(menu.hidden));
    moreButton.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowDown') return;
      e.preventDefault();
      setMenu(true, { focus: true });
    });
    options.forEach((option) => {
      option.addEventListener('click', () => {
        setMenu(false);
        select(Number(option.dataset.index), { focus: true });
      });
      option.addEventListener('keydown', (e) => {
        const shown = shownOptions();
        const at = shown.indexOf(option);
        const index = {
          ArrowDown: Math.min(at + 1, shown.length - 1),
          ArrowUp: Math.max(at - 1, 0),
          Home: 0,
          End: shown.length - 1,
        }[e.key];
        if (index === undefined) return;
        e.preventDefault();
        shown[index].focus();
      });
    });
    nav.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || menu.hidden) return;
      e.preventDefault();
      setMenu(false);
      moreButton.focus();
    });
    // the menu closes when the focus or a click goes elsewhere
    nav.addEventListener('focusout', (e) => {
      if (!menu.hidden && !nav.querySelector('.report-list-more').contains(e.relatedTarget)) {
        setMenu(false);
      }
    });
    const closeOutside = (e) => {
      // a Report List re-rendered by Universal Editor drops its listener
      if (!nav.isConnected) {
        document.removeEventListener('click', closeOutside);
        return;
      }
      if (!menu.hidden && !moreButton.parentElement.contains(e.target)) setMenu(false);
    };
    document.addEventListener('click', closeOutside);
  }

  // register the year panels in the data layer, like the Tabs panels
  pushComponents(Object.fromEntries(panels.map((panel, i) => [panel.id, {
    '@type': 'tcs-corp/components/report-list/year',
    parentId: componentIdOf(block),
    'dc:title': labelOf(groups[i].year),
  }])));

  const indexOf = (year) => groups.findIndex((group) => group.year === year);
  const remembered = key && shownYears.has(key) ? indexOf(shownYears.get(key)) : -1;
  select(remembered >= 0 ? remembered : 0, { notify: false });

  // Universal Editor: show the year of the Report selected in the editor
  block.addEventListener('aue:ui-select', (e) => {
    if (!e.detail?.selected) return;
    const index = panels.findIndex((panel) => panel.contains(e.target));
    if (index >= 0 && index !== current) select(index);
  });

  return { nav, panels };
}

/**
 * loads and decorates the block
 * @param {Element} block The block element
 */
export default async function decorate(block) {
  const field = readSettings(block);
  const rows = itemRows(block, [ITEM_MODEL], (row) => isItemRow(row) && !isFolderRow(row));
  const folders = readFolders(itemRows(block, [FOLDER_MODEL], isFolderRow));
  const [t, itemHint] = await Promise.all([getPlaceholders(), editorItemHint(rows)]);
  const reports = readReports(rows);
  const complete = reports.filter(({ title, href }) => title && href);
  const pending = buildEditorItems(reports.filter((report) => !complete.includes(report))
    .map(({ row }) => row), itemHint, 'li');

  const heading = buildHeading(field('heading'), field('headingType'), 'report-list-title');
  // DAM folder per tab: the Folder Tabs' years first, in their order, then Financial Years
  const folderMode = block.classList.contains(SOURCE_FOLDER_CLASS);
  const folderYears = folderMode ? folders.map(({ year }) => year) : [];
  const yearList = parseYearList([...folderYears, textOf(field('financialYears'))].join(','));
  const groups = groupByYear(complete, yearList);
  const folderList = buildFolders(block, folders, reports, t);
  const content = [];
  if (heading) content.push(heading);
  if (folderList) content.push(folderList);

  if (!complete.length && !pending.length) {
    if (!isEditing() && !isAuthor()) {
      block.replaceChildren();
      block.parentElement?.setAttribute('hidden', '');
      return;
    }
    const hint = document.createElement('p');
    hint.className = 'report-list-empty';
    hint.textContent = folderMode
      ? t('reportListFolderEmpty', 'Add a Folder Tab per financial year with its DAM folder, then choose Load PDFs on it (in Preview).')
      : t('reportListEmpty', 'Add Report Items with a report title, a financial year and a report PDF.');
    block.replaceChildren(...content, hint);
    return;
  }

  // tabs only when the reports have more than one year (or one year and reports without)
  if (groups.length > 1) {
    const { nav, panels } = buildYears(block, groups, {
      visible: visibleYearsOf(textOf(field('visibleYears'))),
      moreText: textOf(field('moreLabel')) || t('reportListMore', 'More'),
    }, t);
    content.push(nav, ...panels);
  } else if (groups.length) {
    content.push(buildList(groups[0].reports, t));
  }
  if (pending.length) {
    const list = document.createElement('ul');
    list.className = 'report-list-items report-list-pending';
    list.append(...pending);
    content.push(list);
  }
  block.parentElement?.removeAttribute('hidden');
  block.replaceChildren(...content);
}
