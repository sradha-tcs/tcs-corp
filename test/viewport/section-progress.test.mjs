import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { sectionProgress } from '../../utils/viewport.js';

// a 1024px high section in a 900px high viewport
const viewport = 900;
const height = 1024;

describe('sectionProgress', () => {
  it('is -1 when the section enters from the bottom', () => {
    assert.equal(sectionProgress({ top: viewport, height }, viewport), -1);
  });

  it('is 0 when the section and viewport centres align', () => {
    assert.equal(sectionProgress({ top: viewport / 2 - height / 2, height }, viewport), 0);
  });

  it('is 1 when the section leaves through the top', () => {
    assert.equal(sectionProgress({ top: -height, height }, viewport), 1);
  });

  it('is linear in between', () => {
    // half way from entering to centred
    const top = (viewport + (viewport / 2 - height / 2)) / 2;
    assert.ok(Math.abs(sectionProgress({ top, height }, viewport) + 0.5) < 1e-9);
  });

  it('is clamped before the section enters and after it leaves', () => {
    assert.equal(sectionProgress({ top: viewport + 500, height }, viewport), -1);
    assert.equal(sectionProgress({ top: -height - 500, height }, viewport), 1);
  });

  it('is 0 without travel', () => {
    assert.equal(sectionProgress({ top: 0, height: 0 }, 0), 0);
  });
});
