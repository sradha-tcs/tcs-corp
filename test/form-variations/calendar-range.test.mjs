// Form Variations Calendar / Date Field, Date range (Start date / End date): node --test (npm test)
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  addDays, dateOf, earliestEnd, rangeLimit, sameDayOfMonth,
} from '../../blocks/form-variations/form-variations-dates.js';

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const model = JSON.parse(read('blocks/form-variations/_form-variations.json'))
  .models.find((m) => m.id === 'field-calendar');
const source = read('blocks/form-variations/form-variations.js');

// the calendar's FIELD_LAYOUT entry, as written in the block (it imports browser modules)
const layout = JSON.parse(source
  .match(/'field-calendar': (\[[^\]]*\]),/)[1].replaceAll("'", '"'));

describe('form variations calendar date range', () => {
  it('offers None, Start date and End date, none by default', () => {
    const field = model.fields.find((f) => f.name === 'dateRange');
    assert.equal(field?.component, 'select');
    assert.equal(field.value, '');
    assert.deepEqual(field.options.map((o) => o.value), ['', 'range-start', 'range-end']);
  });

  it('reads the item cells in the order of the model fields (a full row is read by position)', () => {
    const fields = model.fields.map((f) => f.name).filter((name) => name !== 'classes');
    assert.deepEqual(layout, fields);
  });

  it('tells a Date range cell from the other calendar values (rows with fields left out)', () => {
    assert.match(source, /dateRange: isRangeCell,/);
    ['fieldName', 'label', 'dependsOn'].forEach((name) => {
      assert.match(source, new RegExp(`${name}: noneOf\\([^)]*isRangeCell\\)`), name);
    });
  });

  it('an End date must be after its Start date (the same day is blocked)', () => {
    assert.deepEqual(earliestEnd(new Date(2026, 11, 11)), new Date(2026, 11, 12));
    assert.equal(earliestEnd(null), null);
  });
});

describe('form variations date range limits', () => {
  const today = new Date(2026, 11, 9);

  it('sets no limit on a calendar without a Date range', () => {
    assert.equal(rangeLimit('', null, today), null);
  });

  it('keeps a Start date today or later', () => {
    assert.deepEqual(rangeLimit('start', null, today), { min: today, reason: 'past' });
  });

  it('keeps an End date after its Start date', () => {
    assert.deepEqual(
      rangeLimit('end', new Date(2026, 11, 11), today),
      { min: new Date(2026, 11, 12), reason: 'start' },
    );
  });

  it('keeps an End date without a Start date, or after a past one, today or later', () => {
    assert.deepEqual(rangeLimit('end', null, today), { min: today, reason: 'past' });
    assert.deepEqual(rangeLimit('end', new Date(2026, 11, 1), today), { min: today, reason: 'past' });
  });

  it('allows an End date the day after a Start date of today', () => {
    assert.deepEqual(rangeLimit('end', today, today), { min: new Date(2026, 11, 10), reason: 'start' });
  });
});

describe('form variations calendar dates', () => {
  it('accepts only real dates', () => {
    assert.deepEqual(dateOf(2028, 2, 29), new Date(2028, 1, 29));
    assert.equal(dateOf(2026, 2, 31), null);
  });

  it('moves by days across months and by months to the last day of a shorter one', () => {
    assert.deepEqual(addDays(new Date(2026, 11, 31), 1), new Date(2027, 0, 1));
    assert.deepEqual(sameDayOfMonth(new Date(2026, 0, 31), 1), new Date(2026, 1, 28));
  });
});
