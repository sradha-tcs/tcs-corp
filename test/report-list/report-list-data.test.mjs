/* Unit tests of the Report List year grouping: node --test */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  compareYearsNewestFirst, groupByYear, normalizeYear, splitYears, visibleYearsOf, VISIBLE_YEARS,
} from '../../blocks/report-list/report-list-data.js';

const report = (title, year) => ({ title, year });
const years = (groups) => groups.map(({ year }) => year);

describe('Report List years shown as tabs', () => {
  it('defaults to 4 when empty or not a number', () => {
    assert.equal(visibleYearsOf(''), VISIBLE_YEARS.default);
    assert.equal(visibleYearsOf(undefined), 4);
    assert.equal(visibleYearsOf('many'), 4);
  });
  it('is clamped to 1–10', () => {
    assert.equal(visibleYearsOf('0'), 1);
    assert.equal(visibleYearsOf('-3'), 1);
    assert.equal(visibleYearsOf('25'), 10);
    assert.equal(visibleYearsOf(' 6 '), 6);
  });
});

describe('Report List year labels', () => {
  it('collapse their white space', () => {
    assert.equal(normalizeYear('  2025-26 '), '2025-26');
    assert.equal(normalizeYear('FY  2024'), 'FY 2024');
    assert.equal(normalizeYear(null), '');
  });
  it('sort newest first by their first number, labels without a number last', () => {
    const sorted = ['2022-23', 'Archive', '2025-26', 'FY 2024', '2023-24'].sort(compareYearsNewestFirst);
    assert.deepEqual(sorted, ['2025-26', 'FY 2024', '2023-24', '2022-23', 'Archive']);
  });
});

describe('Report List groups', () => {
  const reports = [
    report('A', '2024-25'), report('B', '2025-26'), report('C', ' 2024-25'), report('D', ''),
    report('E', '2023-24'),
  ];
  it('group the reports by year, newest first, keeping the authored order inside a year', () => {
    const groups = groupByYear(reports);
    assert.deepEqual(years(groups), ['2025-26', '2024-25', '2023-24', '']);
    assert.deepEqual(groups[1].reports.map(({ title }) => title), ['A', 'C']);
  });
  it('keep the order of the first report of each year with Year order As authored', () => {
    assert.deepEqual(years(groupByYear(reports, 'authored')), ['2024-25', '2025-26', '2023-24', '']);
  });
  it('put reports without a year in a last group', () => {
    assert.deepEqual(groupByYear(reports).at(-1).reports.map(({ title }) => title), ['D']);
  });
  it('are a single group when no report has a year', () => {
    const groups = groupByYear([report('A', ''), report('B')]);
    assert.equal(groups.length, 1);
    assert.equal(groups[0].year, '');
  });
  it('are empty without reports', () => {
    assert.deepEqual(groupByYear([]), []);
  });
});

describe('Report List tabs and More', () => {
  const groups = ['2025-26', '2024-25', '2023-24', '2022-23', '2021-22', '2020-21'];
  it('show the first years as tabs and the others under More', () => {
    assert.deepEqual(splitYears(groups, 4), { tabs: groups.slice(0, 4), more: ['2021-22', '2020-21'] });
  });
  it('have no More when all years fit', () => {
    assert.deepEqual(splitYears(groups, 6), { tabs: groups, more: [] });
    assert.deepEqual(splitYears(groups.slice(0, 2), 4), { tabs: groups.slice(0, 2), more: [] });
  });
});
