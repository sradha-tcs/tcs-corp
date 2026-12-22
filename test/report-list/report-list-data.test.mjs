/* Unit tests of the Report List year grouping: node --test */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  BLOCK_FIELDS, BLOCK_MODEL, FOLDER_MODEL, ITEM_FIELDS, ITEM_MODEL, fieldKey,
  compareYearsNewestFirst, groupByYear, normalizeYear, parseYearList, splitYears, visibleYearsOf,
  VISIBLE_YEARS,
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

describe('Report List Financial Years list', () => {
  it('is split at commas, semicolons and new lines, trimmed, each year once', () => {
    assert.deepEqual(parseYearList(' 2025-26,2024-25 ; 2023-24\n2025-26, ,'), ['2025-26', '2024-25', '2023-24']);
  });
  it('is empty when not authored', () => {
    assert.deepEqual(parseYearList(''), []);
    assert.deepEqual(parseYearList(undefined), []);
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
  it('follow the Financial Years list, then the other years newest first', () => {
    assert.deepEqual(years(groupByYear(reports, ['2023-24', '2025-26'])), ['2023-24', '2025-26', '2024-25', '']);
  });
  it('give a listed year without reports no tab', () => {
    assert.deepEqual(years(groupByYear(reports, ['2019-20', '2024-25'])), ['2024-25', '2025-26', '2023-24', '']);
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

describe('Report List code and _report-list.json', () => {
  const json = JSON.parse(readFileSync(new URL('../../blocks/report-list/_report-list.json', import.meta.url), 'utf8'));
  const model = (id) => json.models.find((m) => m.id === id);
  // the fields read from the content: not the tabs, not the Additional tab's classes_* fields
  const contentFields = (id) => model(id).fields
    .filter(({ component, name }) => component !== 'tab' && !name.startsWith('classes_'))
    .map(({ name }) => name);

  it('reads every field of the Report List model, in dialog order', () => {
    assert.deepEqual(contentFields(BLOCK_MODEL), BLOCK_FIELDS);
  });
  it('reads every field of the Report Item model, in dialog order', () => {
    assert.deepEqual(contentFields(ITEM_MODEL), ITEM_FIELDS);
  });
  it('makes every Report Item field mandatory', () => {
    model(ITEM_MODEL).fields.forEach(({ name, required }) => {
      assert.equal(required, true, `${name} is required`);
    });
  });
  it('uses the model ids, the item definition and the filter of the JSON', () => {
    const [block, item] = json.definitions.map(({ id, plugins }) => ({ id, ...plugins.xwalk.page.template }));
    assert.deepEqual([block.id, block.model, block.filter], [BLOCK_MODEL, BLOCK_MODEL, BLOCK_MODEL]);
    assert.equal(block['key-value'], true);
    assert.deepEqual([item.id, item.model], [ITEM_MODEL, ITEM_MODEL]);
    assert.deepEqual(json.filters, [{ id: BLOCK_MODEL, components: [ITEM_MODEL, FOLDER_MODEL] }]);
  });
  it('has the default and limits of Years shown as tabs', () => {
    const visible = model(BLOCK_MODEL).fields.find(({ name }) => name === 'visibleYears');
    assert.equal(visible.value, VISIBLE_YEARS.default);
    assert.equal(visible.validation.numberMin, VISIBLE_YEARS.min);
    assert.equal(visible.validation.numberMax, VISIBLE_YEARS.max);
    assert.equal(json.definitions[0].plugins.xwalk.page.template.visibleYears, VISIBLE_YEARS.default);
  });
  it('maps the field names to the lower-cased keys AEM delivers', () => {
    assert.equal(fieldKey('financialYears'), 'financialyears');
    assert.equal(fieldKey('reportFile'), 'reportfile');
  });
});
