/*
 * Report List data (pure, no DOM): groups the authored reports by their financial year and
 * splits the years into the tabs shown and the ones under More. Tested in
 * test/report-list/report-list-data.test.mjs.
 */

/** Year Order values (_report-list.json yearOrder): '' newest first, 'authored' as authored */
export const YEAR_ORDERS = ['', 'authored'];

/** Years shown as tabs before More: the default, the smallest and the largest value */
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
 * Groups reports by year. Reports keep their authored order inside their year. Reports
 * without a year form a last group whose year is '' (shown as Other), unless no report has a
 * year: then there is a single group and no tabs are needed.
 * @template {{ year?: string }} T
 * @param {T[]} reports
 * @param {string} [order] a YEAR_ORDERS value
 * @returns {{ year: string, reports: T[] }[]}
 */
export function groupByYear(reports, order = '') {
  const groups = new Map();
  reports.forEach((report) => {
    const year = normalizeYear(report.year);
    if (!groups.has(year)) groups.set(year, []);
    groups.get(year).push(report);
  });
  const years = [...groups.keys()].filter(Boolean);
  if (order !== 'authored') years.sort(compareYearsNewestFirst);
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
