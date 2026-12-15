// AEM Forms block, the Date Range rules (blocks/form/tcs-dates.js): node --test (npm test)
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  addDays, dateOf, isoDate, rangeMinimum,
} from '../../blocks/form/tcs-dates.js';
import { withSavedEntries } from '../../blocks/form/tcs-submit.js';

describe('date range', () => {
  const today = '2026-12-15';

  it('keeps a Start date today or later', () => {
    assert.deepEqual(rangeMinimum('start', '', today), { min: today, reason: 'past' });
  });

  it('keeps an End date after its Start date (the same day is not allowed)', () => {
    assert.deepEqual(rangeMinimum('end', '2026-12-18', today), { min: '2026-12-19', reason: 'start' });
  });

  it('keeps an End date without a Start date, or after a past one, today or later', () => {
    assert.deepEqual(rangeMinimum('end', '', today), { min: today, reason: 'past' });
    assert.deepEqual(rangeMinimum('end', '2026-12-01', today), { min: today, reason: 'past' });
  });

  it('reads only real dates and moves across months', () => {
    assert.equal(dateOf('2026-02-31'), null);
    assert.equal(addDays('2026-12-31', 1), '2027-01-01');
    assert.equal(isoDate(new Date(2026, 0, 5)), '2026-01-05');
  });
});

describe('saved entries', () => {
  it('sends a Saved Entries panel as the list of its entries, without its fields', () => {
    const data = { firstName: 'Asha', board: '', passingYear: '' };
    const panels = [{ name: 'academicBackground', entries: [{ board: 'SSC', passingYear: '2016' }], fields: ['board', 'passingYear'] }];
    assert.deepEqual(withSavedEntries(data, panels), {
      firstName: 'Asha', academicBackground: [{ board: 'SSC', passingYear: '2016' }],
    });
  });
});
