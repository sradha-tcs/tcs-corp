// AEM Forms block, the TCS theme's labels in fields (blocks/form/tcs-theme.js): node --test
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { placeholderText } from '../../blocks/form/tcs-theme.js';

describe('label in the field', () => {
  it('shows the label, with * when the field is required (design: First name*)', () => {
    assert.equal(placeholderText('First name', true), 'First name*');
    assert.equal(placeholderText('Phone', false), 'Phone');
  });

  it('adds the marker once, also when the label has it', () => {
    assert.equal(placeholderText('Email ID *', true), 'Email ID*');
    assert.equal(placeholderText('  Sector  ', true), 'Sector*');
    assert.equal(placeholderText('', true), '');
  });
});
