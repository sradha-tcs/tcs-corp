/* Unit tests of the Filter List pagination (blocks/filter-list/filter-list-pages.js) and its card date: npm test */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { pageCount, pageItems } from '../../blocks/filter-list/filter-list-pages.js';
import { formatDate, indexDate } from '../../utils/dates.js';

describe('pageCount', () => {
  it('rounds up to whole pages', () => {
    assert.equal(pageCount(30, 4), 8);
    assert.equal(pageCount(12, 4), 3);
    assert.equal(pageCount(1, 9), 1);
  });

  it('has one page when there are no cards', () => {
    assert.equal(pageCount(0, 4), 1);
  });

  it('treats a page size below 1 as 1', () => {
    assert.equal(pageCount(3, 0), 3);
  });
});

describe('pageItems', () => {
  it('shows every page when they fit', () => {
    assert.deepEqual(pageItems(1, 1), [1]);
    assert.deepEqual(pageItems(1, 3), [1, 2, 3]);
    assert.deepEqual(pageItems(4, 7), [1, 2, 3, 4, 5, 6, 7]);
  });

  it('leaves out the last pages near the start', () => {
    assert.deepEqual(pageItems(1, 12), [1, 2, 3, 4, 5, null, 12]);
    assert.deepEqual(pageItems(3, 12), [1, 2, 3, 4, 5, null, 12]);
  });

  it('leaves out pages on both sides in the middle', () => {
    assert.deepEqual(pageItems(6, 12), [1, null, 5, 6, 7, null, 12]);
  });

  it('leaves out the first pages near the end', () => {
    assert.deepEqual(pageItems(12, 12), [1, null, 8, 9, 10, 11, 12]);
    assert.deepEqual(pageItems(10, 12), [1, null, 8, 9, 10, 11, 12]);
  });

  it('always includes the current page', () => {
    for (let page = 1; page <= 20; page += 1) assert.ok(pageItems(page, 20).includes(page));
  });

  it('clamps a current page out of range', () => {
    assert.deepEqual(pageItems(40, 12), pageItems(12, 12));
  });
});

describe('card date (dd-mmm-yyyy)', () => {
  it('formats the day, short month and full year', () => {
    assert.deepEqual(formatDate('2026-10-27', 'dd-mmm-yyyy'), { iso: '2026-10-27', text: '27 Oct 2026' });
    assert.deepEqual(formatDate('2026-11-04T10:00:00Z', 'dd-mmm-yyyy'), { iso: '2026-11-04', text: '04 Nov 2026' });
  });

  it('keeps a value that is not a date as it is', () => {
    assert.deepEqual(formatDate('7/16/24', 'dd-mmm-yyyy'), { iso: '', text: '7/16/24' });
  });
});

describe('indexDate (query index dates)', () => {
  it('reads spreadsheet style dates as month / day / year', () => {
    assert.equal(indexDate('10/14/2026'), '2026-10-14');
    assert.equal(indexDate('6/3/2026'), '2026-06-03');
    assert.equal(indexDate('7/16/24'), '2024-07-16');
    assert.equal(formatDate(indexDate('10/27/2026'), 'dd-mmm-yyyy').text, '27 Oct 2026');
  });

  it('keeps ISO dates, empty and other values as they are', () => {
    assert.equal(indexDate('2026-10-27'), '2026-10-27');
    assert.equal(indexDate(''), '');
    assert.equal(indexDate(undefined), '');
    assert.equal(indexDate('13/40/2026'), '13/40/2026');
    assert.equal(indexDate('Oct 2026'), 'Oct 2026');
  });
});

describe('pageItems on mobile (no neighbours)', () => {
  it('shows every page up to five', () => {
    assert.deepEqual(pageItems(2, 5, 0), [1, 2, 3, 4, 5]);
  });

  it('keeps the row to five items', () => {
    assert.deepEqual(pageItems(1, 6, 0), [1, 2, 3, null, 6]);
    assert.deepEqual(pageItems(4, 8, 0), [1, null, 4, null, 8]);
    assert.deepEqual(pageItems(6, 6, 0), [1, null, 4, 5, 6]);
    for (let page = 1; page <= 12; page += 1) {
      const items = pageItems(page, 12, 0);
      assert.equal(items.length, 5);
      assert.ok(items.includes(page));
    }
  });
});
