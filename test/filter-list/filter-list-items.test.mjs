/*
 * Filter List item roles (blocks/filter-list/filter-list-items.js): node --test
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { PAGE_ROLES, pageRoleOf } from '../../blocks/filter-list/filter-list-items.js';

describe('pageRoleOf', () => {
  it('reads the three Use values', () => {
    assert.deepEqual(PAGE_ROLES, ['listed', 'featured', 'crawler']);
    assert.equal(pageRoleOf('listed'), 'listed');
    assert.equal(pageRoleOf('featured'), 'featured');
    assert.equal(pageRoleOf('crawler'), 'crawler');
    assert.equal(pageRoleOf(' Crawler '), 'crawler');
  });

  it('treats items without a Use, or with an unknown one, as Listed', () => {
    ['', null, undefined, 'other'].forEach((value) => assert.equal(pageRoleOf(value), 'listed', String(value)));
  });
});
