/*
 * Gen Carousel arrow styles: the pure rules of where the previous / next buttons go
 * (blocks/gen-carousel/gen-carousel-controls.js): node --test
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  ARROW_STYLES, LEGACY_ARROW_STYLE, controlsLayout, readArrowStyle,
} from '../../blocks/gen-carousel/gen-carousel-controls.js';

const classes = (...names) => ({ contains: (name) => names.includes(name) });
const PLACEMENTS = ['overlay', 'inline', 'header', 'outside', 'counter', 'none'];
const manual = { manual: true, auto: false };
const auto = { manual: false, auto: true };

describe('readArrowStyle', () => {
  it('reads the arrow style class of the block', () => {
    Object.keys(ARROW_STYLES).forEach((name) => {
      assert.equal(readArrowStyle(classes('gen-carousel', 'block', name)), name);
    });
  });
  it('keeps the arrows inline with the dots for carousels authored before the field', () => {
    assert.equal(LEGACY_ARROW_STYLE, 'arrows-inline-dots');
    assert.equal(readArrowStyle(classes('gen-carousel', 'block')), LEGACY_ARROW_STYLE);
    assert.equal(readArrowStyle(classes('arrows-unknown')), LEGACY_ARROW_STYLE);
  });
});

describe('ARROW_STYLES', () => {
  it('places every style somewhere the block builds, with icons when it has arrows', () => {
    Object.entries(ARROW_STYLES).forEach(([name, style]) => {
      assert.ok(PLACEMENTS.includes(style.placement), name);
      if (style.placement !== 'none') assert.ok(style.prev && style.next && style.type, name);
    });
  });
});

describe('controlsLayout', () => {
  it('places the arrows of the style with Manual navigation', () => {
    assert.deepEqual(controlsLayout({ nav: manual, arrowStyle: 'arrows-counter' }), { arrows: 'counter', loop: false });
    assert.deepEqual(controlsLayout({ nav: manual, arrowStyle: 'arrows-top-right' }), { arrows: 'header', loop: true });
    assert.deepEqual(controlsLayout({ nav: manual, arrowStyle: 'arrows-none' }), { arrows: 'none', loop: true });
  });
  it('has no arrows with Auto navigation only', () => {
    assert.equal(controlsLayout({ nav: auto, arrowStyle: 'arrows-counter' }).arrows, 'none');
  });
  it('stops at the first and last slide for Counter with Arrows and Overlay Circle Chevrons', () => {
    assert.equal(controlsLayout({ nav: manual, arrowStyle: 'arrows-overlay-circle' }).loop, false);
    assert.equal(controlsLayout({ nav: manual, arrowStyle: 'arrows-default' }).loop, true);
  });
  it('falls back to the legacy layout for an unknown style', () => {
    assert.deepEqual(controlsLayout({ nav: manual, arrowStyle: 'arrows-unknown' }), { arrows: 'inline', loop: true });
  });
});
