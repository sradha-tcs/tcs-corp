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
  damFolderOf, decodeFolderReports, fieldKey, folderOfFile, groupByYear, normalizeYear,
  parseYearList, resourcePathOf, splitYears, visibleYearsOf,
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
 *                             folderPath            -> its DAM folder: in Universal Editor the
 *                                                      tab lists the PDFs below it
 *                                                      (report-list-dam.js)
 *                             folderReports         -> (hidden in the dialog) the folder's PDF
 *                                                      list the editor saves; the page lists it
 */

const ITEM_KEYS = ITEM_FIELDS.map(fieldKey);
const FOLDER_KEYS = FOLDER_FIELDS.map(fieldKey);
// a Folder Tab row: the cell of its dialog tab, then Financial Year, DAM Folder and PDF list
const FOLDER_LAYOUT = [null, ...FOLDER_KEYS];
const isListCell = (cell) => textOf(cell).startsWith('[');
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
 * A Folder Tab row: in Universal Editor by its model; on the page the cell of its dialog tab
 * (empty), Financial Year, DAM Folder and, once the editor saved it, the PDF list (a Folder Tab
 * saved before the list existed has three cells).
 */
const isFolderRow = (row) => {
  const cells = [...row.children];
  return cells.length >= 3 && cells.length <= FOLDER_LAYOUT.length && !textOf(cells[0])
    && !!damFolderOf(cellValue(cells[2]));
};
const FOLDER_MATCHERS = {
  [fieldKey('folderYear')]: (cell) => !damFolderOf(cellValue(cell)) && !isListCell(cell),
  [fieldKey('folderPath')]: (cell) => !!damFolderOf(cellValue(cell)),
  [fieldKey('folderReports')]: isListCell,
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
      file: cellValue(field('reportFile')), // as authored (a DAM path), for the DAM folders
    };
  });
}

/**
 * Reads the Folder Tab items, in authored order.
 * @param {Element[]} rows
 * @returns {{ row: Element, year: string, folder: string, path: string, saved: string,
 *   pdfs: { path: string, title: string }[] }[]} path: the DAM Folder as authored; saved: the
 *   saved PDF list as delivered; pdfs: that list
 */
function readFolders(rows) {
  return rows.map((row) => {
    const own = withoutTabCells([...row.children], FOLDER_LAYOUT);
    const cells = matchCells(own, FOLDER_KEYS, FOLDER_MATCHERS);
    // in Universal Editor by the field's name (data-aue-prop), else by its place
    const field = (name) => row.querySelector(`[data-aue-prop="${name}"]`) || cells[fieldKey(name)];
    // a DAM Folder that isn't a folder path is still read, so the editor can show it
    const second = own.length > 1 && own[1] !== field('folderYear') ? own[1] : null;
    const path = cellValue(field('folderPath')) || (isListCell(second) ? '' : cellValue(second));
    const saved = textOf(field('folderReports'));
    return {
      row,
      year: normalizeYear(textOf(field('folderYear'))),
      folder: damFolderOf(path),
      path,
      saved,
      pdfs: decodeFolderReports(saved),
    };
  });
}

/**
 * DAM folder per tab in Universal Editor: lists the PDFs below every Folder Tab's folder
 * (report-list-dam.js, imported only here) for the tabs shown in the editor.
 * @returns {Promise<{ dam: Object, folders: Object[], error: Object|null }>} folders with their
 *   PDFs (each PDF under its most specific Folder Tab); error: a folder that couldn't be read
 */
async function readFolderPdfs(folders) {
  const dam = await import('./report-list-dam.js');
  const valid = folders.filter(({ year, folder }) => year && folder);
  try {
    const lists = await Promise.all(valid.map(({ folder }) => dam.listFolderPdfs(folder)));
    return {
      dam,
      folders: dam.assignPdfs(valid.map((tab, i) => ({ ...tab, pdfs: lists[i] }))),
      error: null,
    };
  } catch (error) {
    return { dam, folders: [], error };
  }
}

// lists already saved in this editor session, so a re-render doesn't save them again
const savedChanges = new Set();

/**
 * Saves each Folder Tab's PDF list when the folder changed (planSync, applySync), so the
 * published page lists the same PDFs, deletes the Report Items of PDFs a Folder Tab lists, and
 * tells the author in the status line.
 */
async function syncFolders(dam, folders, items, status, t) {
  const plan = dam.planSync(folders, items);
  plan.folders = plan.folders.filter(({ resource, value }) => !savedChanges.has(`${resource} ${value}`));
  plan.remove = plan.remove.filter((resource) => !savedChanges.has(`remove ${resource}`));
  if (!plan.folders.length && !plan.remove.length) return;
  status.textContent = t('reportListFolderSaving', 'Saving the PDF lists of the DAM folders in the page…');
  try {
    const changes = await dam.applySync(plan);
    plan.folders.forEach(({ resource, value }) => savedChanges.add(`${resource} ${value}`));
    plan.remove.forEach((resource) => savedChanges.add(`remove ${resource}`));
    status.textContent = t('reportListFolderSaved', 'The PDF lists of the DAM folders were saved in the page ({count} changes): publish the page to show them on the site.')
      .replace('{count}', changes);
  } catch {
    status.textContent = t('reportListFolderSaveError', 'The PDF lists of the DAM folders could not be saved in the page: reload the page; check your permissions on it.');
  }
}

/**
 * A report row: the title and, at its end, the download icon (Figma), which is the Download link
 * (as on tcs.com, Compliance Reports); its accessible name is "Download {title}".
 */
function buildReport(report, t) {
  const item = document.createElement('li');
  item.className = 'report-list-item';
  if (report.row) moveInstrumentation(report.row, item);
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
    // DAM folder per tab in the editor: the tab is its Folder Tab (selectable, editable)
    if (group.source) moveInstrumentation(group.source, button);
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
      if (index >= tabGroups.length) {
        panels[index].setAttribute('aria-labelledby', moreButton.id);
        if (group.source) moveInstrumentation(group.source, button);
      }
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
    const option = e.target.closest?.('.report-list-more-option');
    const index = [tabs.indexOf(e.target), option ? Number(option.dataset.index) : -1,
      panels.findIndex((panel) => panel.contains(e.target))].find((i) => i >= 0) ?? -1;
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
  const folderMode = block.classList.contains(SOURCE_FOLDER_CLASS);
  // Universal Editor: the block's and the Report Items' AEM paths (before instrumentation moves)
  const blockPath = resourcePathOf(block.dataset.aueResource);
  [...reports, ...folders].forEach((entry) => {
    // eslint-disable-next-line no-param-reassign
    entry.resource = resourcePathOf(entry.row.dataset.aueResource);
  });

  /*
   * DAM folder per tab: each Folder Tab lists the PDFs below its folder, in the editor as they
   * are now (read from the DAM), on the page as the editor saved them; Report Items of other
   * files (authored by hand) are listed too, those of the folders' PDFs not (they are deleted)
   */
  const valid = folders.filter(({ year, folder }) => year && folder);
  const live = folderMode && blockPath && valid.length ? await readFolderPdfs(folders) : null;
  const listed = live && !live.error ? live.folders : valid;
  let shown = reports;
  if (folderMode) {
    const fromFolders = listed.flatMap((tab) => tab.pdfs.map((pdf) => ({
      row: null,
      title: pdf.title,
      year: tab.year,
      href: toSitePath(pdf.path),
    })));
    shown = [...fromFolders, ...reports.filter(({ file }) => !folderOfFile(file, valid))];
  }
  const complete = shown.filter(({ title, href }) => title && href);
  const incomplete = shown.filter((report) => !complete.includes(report) && report.row);
  const pending = buildEditorItems(incomplete
    .map(({ row }) => row), itemHint, 'li');

  const heading = buildHeading(field('heading'), field('headingType'), 'report-list-title');
  // DAM folder per tab: the Folder Tabs' years first, in their order, then Financial Years
  const folderYears = folderMode ? folders.map(({ year }) => year) : [];
  const yearList = parseYearList([...folderYears, textOf(field('financialYears'))].join(','));
  const groups = groupByYear(complete, yearList);
  const content = [];
  if (heading) content.push(heading);

  // tabs only when the reports have more than one year (or one year and reports without)
  if (groups.length > 1) {
    if (folderMode) {
      groups.forEach((group) => {
        // eslint-disable-next-line no-param-reassign
        group.source = folders.find(({ year }) => year && year === group.year)?.row;
      });
    }
    const { nav, panels } = buildYears(block, groups, {
      visible: visibleYearsOf(textOf(field('visibleYears'))),
      moreText: textOf(field('moreLabel')) || t('reportListMore', 'More'),
    }, t);
    content.push(nav, ...panels);
  } else if (groups.length) {
    content.push(buildList(groups[0].reports, t));
  }

  // editor only: the Folder Tabs not shown as a tab, as placeholders saying why
  const folderHint = ({ year, folder, path }) => {
    const label = `${t('reportListFolderTab', 'Folder Tab')} ${year || '–'}`;
    if (!folderMode) return `${label}: ${t('reportListFolderUnused', 'used only with Report Source DAM folder per tab.')}`;
    if (!year) return `${label}: ${t('reportListFolderNoYear', 'add a Financial Year.')}`;
    if (!path) return `${label}: ${t('reportListFolderNoPath', 'add a DAM Folder.')}`;
    if (!folder) {
      return `${label}: ${t('reportListFolderBadPath', 'the DAM Folder "{value}" is not a DAM folder path: copy the folder\'s path from AEM Assets, e.g. /content/dam/tcs-corp/investors/compliance/2025-26.')
        .replace('{value}', path)}`;
    }
    if (live?.error) return `${label}: ${t('reportListFolderReadError', 'the DAM folder could not be read: check its path and your access to it.')}`;
    const count = listed.find((tab) => tab.folder === folder)?.pdfs.length || 0;
    // only published PDFs are listed (report-list-dam.js), so the site serves every download
    if (!count) return `${label}: ${t('reportListFolderNoPdfs', 'no published PDFs found in {folder} or its subfolders: publish the PDFs in AEM Assets.').replace('{folder}', folder)}`;
    return `${label}: ${t('reportListFolderCount', '{count} PDFs.').replace('{count}', count)}`;
  };
  const folderItems = folders.filter(({ row }) => row.hasAttribute('data-aue-resource'))
    .flatMap((tab) => buildEditorItems([tab.row], folderHint(tab), 'li'));
  const placeholders = [...pending, ...folderItems];

  if (!complete.length && !placeholders.length) {
    if (!isEditing() && !isAuthor()) {
      block.replaceChildren();
      block.parentElement?.setAttribute('hidden', '');
      return;
    }
  }
  if (!complete.length && (isEditing() || isAuthor()) && !(folderMode && folders.length)) {
    const hint = document.createElement('p');
    hint.className = 'report-list-empty';
    hint.textContent = folderMode
      ? t('reportListFolderEmpty', 'Add a Folder Tab per financial year with the DAM folder of its PDFs: its PDFs are listed here.')
      : t('reportListEmpty', 'Add Report Items with a report title, a financial year and a report PDF.');
    content.push(hint);
  }
  if (placeholders.length) {
    const list = document.createElement('ul');
    list.className = 'report-list-items report-list-pending';
    list.append(...placeholders);
    content.push(list);
  }
  let status = null;
  if (live) {
    status = document.createElement('p');
    status.className = 'report-list-sync';
    status.setAttribute('role', 'status');
    content.push(status);
  }
  block.parentElement?.removeAttribute('hidden');
  block.replaceChildren(...content);

  if (live && !live.error) {
    const items = reports.filter(({ resource }) => resource)
      .map(({ resource, file }) => ({ resource, file }));
    syncFolders(live.dam, live.folders, items, status, t);
  }
}
