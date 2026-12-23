// AEM Forms block, the Dropdown List's Alignment (blocks/form/tcs-layout.js): node --test
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { alignmentOf } from '../../blocks/form/tcs-layout.js';

describe('dropdown alignment', () => {
  it('reads Center and Right, Left (the row as before) for anything else', () => {
    assert.equal(alignmentOf('center'), 'center');
    assert.equal(alignmentOf(' Right '), 'right');
    assert.equal(alignmentOf(''), '');
    assert.equal(alignmentOf('left'), '');
    assert.equal(alignmentOf(undefined), '');
  });
});
