/*
 * Report List data (pure, no DOM): groups the authored reports by their financial year, orders
 * the years (the authored Financial Years list first, the other years newest first) and splits
 * them into the tabs shown and the ones under More. Tested in
 * test/report-list/report-list-data.test.mjs.
 */

/*
 * The model of the block (blocks/report-list/_report-list.json): the fields of the Report List
 * (Content tab, in dialog order; the Additional tab's classes_* fields arrive as block classes)
 * and of its Report Item children. test/report-list/report-list-data.test.mjs fails when these
 * and the JSON differ, so a field renamed, added or removed there is changed here too.
 */
export const BLOCK_MODEL = 'report-list';
export const ITEM_MODEL = 'report-list-item';
export const BLOCK_FIELDS = ['heading', 'headingType', 'financialYears', 'visibleYears', 'moreLabel'];
export const ITEM_FIELDS = ['reportName', 'financialYear', 'reportFile'];
/** the Report Item's template name and resource type, as AEM stores a new Report Item */
export const ITEM_NAME = 'Report Item';
export const ITEM_RESOURCE_TYPE = 'core/franklin/components/block/v1/block/item';
/*
 * Report Source DAM folder per tab (classes_reportsource, a block class): Folder Tab children
 * (a tab cell, then Financial Year and DAM Folder) whose Load PDFs adds the folder's PDFs as
 * Report Items
 */
export const SOURCE_FOLDER_CLASS = 'report-source-folder';
export const FOLDER_MODEL = 'report-list-folder';
export const FOLDER_FIELDS = ['folderYear', 'folderPath'];

/** the AEM path of an editor resource (urn:aemconnection:/content/... -> /content/...) */
export const resourcePathOf = (resource) => String(resource ?? '').replace(/^urn:[^:]+:/, '');

/** decodeURIComponent that never throws */
const decoded = (value) => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

/**
 * A Folder Tab's DAM Folder, as an author may paste it: a /content/dam/... path, or an AEM
 * Assets address holding one (e.g. https://…/assets.html/content/dam/a/b, …?path=%2Fcontent
 * %2Fdam%2Fa%2Fb), encoded or with spaces; its query, hash, a trailing .html and trailing
 * slashes dropped. '' when there is no folder in it, or it is a file (e.g. report.pdf).
 * @param {string} value
 * @returns {string} the folder path, e.g. /content/dam/a/b
 */
export function damFolderOf(value) {
  const text = decoded(String(value ?? '').trim());
  const start = text.indexOf('/content/dam/');
  if (start < 0) return '';
  const folder = text.slice(start).split(/[?#&]/)[0].replace(/\.html$/i, '').replace(/\/+$/, '').trim();
  if (folder.length <= '/content/dam/'.length || /\.[a-z][a-z0-9]{1,4}$/i.test(folder)) return '';
  return folder;
}

/**
 * The key of a model field in the delivered block: AEM writes field names lower-cased
 * (financialYears -> financialyears).
 * @param {string} name the field name in _report-list.json
 * @returns {string}
 */
export const fieldKey = (name) => name.toLowerCase();

/**
 * Years shown as tabs before More: the default, the smallest and the largest value (the value
 * and validation of visibleYears in _report-list.json)
 */
export const VISIBLE_YEARS = { default: 4, min: 1, max: 10 };

/**
 * The number of years shown as tabs, from the authored Years shown as tabs value: a whole
 * number clamped to 1–10, the default (4) when empty or not a number.
 * @param {string} value
 * @returns {number}
 */
export function visibleYearsOf(value) {
  const number = Number.parseInt(String(value ?? '').trim(), 10);
  if (Number.isNaN(number)) return VISIBLE_YEARS.default;
  return Math.min(VISIBLE_YEARS.max, Math.max(VISIBLE_YEARS.min, number));
}

/** a year label as authored, with its white space collapsed (e.g. " 2025-26 " -> "2025-26") */
export const normalizeYear = (value) => String(value ?? '').replace(/\s+/g, ' ').trim();

/**
 * The authored Financial Years list: comma separated (new lines and semicolons work too), each
 * year once, empty entries left out.
 * @param {string} value e.g. "2025-26, 2024-25,2023-24"
 * @returns {string[]}
 */
export function parseYearList(value) {
  const years = String(value ?? '').split(/[,;\n]/).map(normalizeYear).filter(Boolean);
  return [...new Set(years)];
}

/**
 * Compares two year labels newest first: by their first number (2025-26 before 2024-25, 2025
 * before 2024), labels without a number after the others, ties in label order.
 * @param {string} a
 * @param {string} b
 * @returns {number}
 */
export function compareYearsNewestFirst(a, b) {
  const first = (label) => {
    const match = label.match(/\d+/);
    return match ? Number(match[0]) : Number.NEGATIVE_INFINITY;
  };
  const difference = first(b) - first(a);
  if (difference !== 0 && Number.isFinite(difference)) return difference;
  if (first(a) !== first(b)) return Number.isFinite(first(a)) ? -1 : 1;
  return a.localeCompare(b);
}

/**
 * Groups reports by year. Reports keep their authored order inside their year. The years of
 * the Financial Years list come first, in its order (a listed year without reports gets no
 * tab); the other years follow, newest first, so no report is left out. Reports without a year
 * form a last group whose year is '' (shown as Other); when no report has a year there is a
 * single group and no tabs are needed.
 * @template {{ year?: string }} T
 * @param {T[]} reports
 * @param {string[]} [yearList] the authored Financial Years (parseYearList)
 * @returns {{ year: string, reports: T[] }[]}
 */
export function groupByYear(reports, yearList = []) {
  const groups = new Map();
  reports.forEach((report) => {
    const year = normalizeYear(report.year);
    if (!groups.has(year)) groups.set(year, []);
    groups.get(year).push(report);
  });
  const listed = yearList.filter((year) => year && groups.has(year));
  const others = [...groups.keys()].filter((year) => year && !listed.includes(year))
    .sort(compareYearsNewestFirst);
  const years = [...listed, ...others];
  if (groups.has('')) years.push('');
  return years.map((year) => ({ year, reports: groups.get(year) }));
}

/**
 * Splits the groups into the tabs shown and the ones under More: the first `visible` groups
 * are tabs, the rest are under More (no More when they all fit).
 * @template G
 * @param {G[]} groups
 * @param {number} visible
 * @returns {{ tabs: G[], more: G[] }}
 */
export function splitYears(groups, visible) {
  if (groups.length <= visible) return { tabs: groups, more: [] };
  return { tabs: groups.slice(0, visible), more: groups.slice(visible) };
}
