// Form Variations Calendar / Date Field, Date range (Start date / End date): node --test (npm test)
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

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
    assert.match(source, /export const earliestEnd = \(start\) => \(start \? addDays\(start, 1\) : null\);/);
  });
});
