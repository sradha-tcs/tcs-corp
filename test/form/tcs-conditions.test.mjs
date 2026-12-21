// AEM Forms block, Show only if dropdown value equals (blocks/form/tcs-conditions.js): node --test
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { conditionsOf, hiddenFields } from '../../blocks/form/tcs-conditions.js';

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
