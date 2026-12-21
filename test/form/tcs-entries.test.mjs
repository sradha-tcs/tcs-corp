// AEM Forms block, Saved Entries' Save Details ready state (blocks/form/tcs-entries.js): node --test
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { entryReady } from '../../blocks/form/tcs-entries.js';

const field = (required, filled, valid = true) => ({ required, filled, valid });

describe('Save Details ready state', () => {
  it('is ready once every required field is filled in with a valid value', () => {
    assert.equal(entryReady([field(true, true), field(true, true), field(false, false)]), true);
  });

  it('waits for a required field that is still empty', () => {
    assert.equal(entryReady([field(true, true), field(true, false)]), false);
  });

  it('waits while a value is invalid (a score out of its unit range)', () => {
    assert.equal(entryReady([field(true, true), field(true, true, false)]), false);
    assert.equal(entryReady([field(false, true, false)]), false);
  });

  it('needs at least one value (a panel of optional fields left empty)', () => {
    assert.equal(entryReady([field(false, false), field(false, false)]), false);
    assert.equal(entryReady([]), false);
  });
});
