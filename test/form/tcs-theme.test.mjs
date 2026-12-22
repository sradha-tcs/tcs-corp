// AEM Forms block, the TCS theme's labels in fields (blocks/form/tcs-theme.js): node --test
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { placeholderText, backButtonEnabled } from '../../blocks/form/tcs-theme.js';

describe('Back button (form property)', () => {
  it('is enabled by default', () => {
    assert.equal(backButtonEnabled({}), true);
    assert.equal(backButtonEnabled(), true);
    assert.equal(backButtonEnabled({ backButtonOption: '' }), true);
  });

  it('follows Enabled / Disabled', () => {
    assert.equal(backButtonEnabled({ backButtonOption: 'enabled' }), true);
    assert.equal(backButtonEnabled({ backButtonOption: 'disabled' }), false);
    assert.equal(backButtonEnabled({ backButtonOption: ' Disabled ' }), false);
  });

  it('reads the former on / off property of forms authored before', () => {
    assert.equal(backButtonEnabled({ backButton: false }), false);
    assert.equal(backButtonEnabled({ backButton: 'false' }), false);
    assert.equal(backButtonEnabled({ backButton: true }), true);
  });

  it('lets Enabled / Disabled win over the former property', () => {
    assert.equal(backButtonEnabled({ backButton: false, backButtonOption: 'enabled' }), true);
    assert.equal(backButtonEnabled({ backButton: true, backButtonOption: 'disabled' }), false);
  });
});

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
