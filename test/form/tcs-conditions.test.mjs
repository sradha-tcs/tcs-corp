// AEM Forms block, Show only if dropdown value equals (blocks/form/tcs-conditions.js): node --test
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  conditionsOf, hiddenFields, sharedSpan, spanOf,
} from '../../blocks/form/tcs-conditions.js';

const form = {
  ':itemsOrder': ['sector', 'other', 'panel'],
  ':items': {
    sector: { id: 's', name: 'sector', fieldType: 'drop-down' },
    other: { id: 'o', name: 'other', properties: { dependsOn: ' Other ' } },
    panel: {
      id: 'p',
      name: 'panel',
      ':itemsOrder': ['kind', 'detail'],
      ':items': {
        kind: { id: 'k', name: 'kind', properties: { dependsOn: 'other' } },
        detail: { id: 'd', name: 'detail', properties: { dependsOn: 'Partner' } },
      },
    },
  },
};

describe('show only if dropdown value equals', () => {
  it('finds the fields with a condition, also inside panels', () => {
    assert.deepEqual(conditionsOf(form).map(({ id, dependsOn }) => [id, dependsOn]), [
      ['o', 'other'], ['k', 'other'], ['d', 'partner'],
    ]);
  });

  it('reads a Contact Card\'s Show when dropdown value equals as its condition', () => {
    const cards = {
      ':itemsOrder': ['apac', 'always'],
      ':items': {
        apac: {
          id: 'c1', name: 'contact_card1', fieldType: 'plain-text', ':type': 'contact-card', properties: { showWhen: ' Asia Pacific ' },
        },
        always: {
          id: 'c2', name: 'contact_card2', fieldType: 'plain-text', ':type': 'contact-card', properties: {},
        },
      },
    };
    const conditions = conditionsOf(cards);
    assert.deepEqual(conditions.map(({ id, dependsOn }) => [id, dependsOn]), [['c1', 'asia pacific']]);
    assert.deepEqual([...hiddenFields(conditions, () => ['APAC', 'Asia Pacific'])], []);
    assert.deepEqual([...hiddenFields(conditions, () => ['India'])], ['c1']);
  });

  it('shows a field while its value is chosen (upper / lower case ignored)', () => {
    const conditions = conditionsOf(form);
    assert.deepEqual([...hiddenFields(conditions, () => ['Retail'])], ['o', 'k', 'd']);
    assert.deepEqual([...hiddenFields(conditions, () => ['OTHER'])], ['d']);
  });

  it('hides a field whose value comes only from a hidden dropdown (chains)', () => {
    const conditions = [{ id: 'a', dependsOn: 'yes' }, { id: 'b', dependsOn: 'partner' }];
    // "partner" is chosen in field a, which is hidden while "yes" isn't chosen
    const valuesOf = (hidden) => (hidden.has('a') ? [] : ['Partner']);
    assert.deepEqual([...hiddenFields(conditions, valuesOf)], ['a', 'b']);
  });
});

describe('a dropdown sharing its row with the field it shows', () => {
  it('reads a field\'s Column Span, else the full row', () => {
    assert.equal(spanOf({ classList: ['field-wrapper', 'col-6'] }), 6);
    assert.equal(spanOf({ classList: ['field-wrapper'] }), 12);
    assert.equal(spanOf({ classList: ['col-0'] }), 12);
    assert.equal(spanOf(null), 12);
  });

  it('narrows a full-width dropdown to what the shown field leaves (Industry Others)', () => {
    assert.equal(sharedSpan(12, 6), 6);
    assert.equal(sharedSpan(12, 4), 8);
    assert.equal(sharedSpan(8, 6), 6);
  });

  it('leaves the dropdown when both fit or the shown field takes the whole row', () => {
    assert.equal(sharedSpan(6, 6), null);
    assert.equal(sharedSpan(12, 12), null);
  });
});
