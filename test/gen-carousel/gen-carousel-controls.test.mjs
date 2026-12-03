// Gen Carousel "Navigation arrow style" and "Arrow navigation style": the pure layout rules
// (blocks/gen-carousel/gen-carousel-controls.js) and the model fields, placed below Navigation
// without changing the existing fields; the Pagination & pause bar position field was removed.
// node --test
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  ARROW_STYLES, LEGACY_ARROW_STYLE, controlsLayout, readArrowStyle,
} from '../../blocks/gen-carousel/gen-carousel-controls.js';

const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
const model = JSON.parse(read('component-models.json')).find((m) => m.id === 'gen-carousel');
const definitions = JSON.parse(read('component-definition.json'));
const names = model.fields.map((f) => f.name);
const field = (name) => model.fields.find((f) => f.name === name);
const classes = (...list) => ({ contains: (name) => list.includes(name) });
// scripts.js: arrowStyle "default" becomes arrows-default; arrowNavigationStyle values are classes
const arrowClass = (value) => (value === 'default' ? 'arrows-default' : value);
const NO_ARROWS_IN_AUTO = { '!==': [{ var: 'carouselNavigation' }, 'auto'] };

const MANUAL = { manual: true, auto: false };
const AUTO = { manual: false, auto: true };
const BOTH = { manual: true, auto: true };

describe('Gen Carousel controls: model', () => {
  it('has the arrow fields below Navigation, before Accessible name', () => {
    const at = names.indexOf('carouselNavigation');
    assert.deepEqual(names.slice(at, at + 4), ['carouselNavigation', 'arrowStyle', 'arrowNavigationStyle', 'carouselAriaLabel']);
  });

  it('no longer has the Pagination & pause bar position field', () => {
    assert.ok(!names.includes('controlsPosition'));
    assert.ok(!read('scripts/scripts.js').includes('controlsposition'));
  });

  it('keeps Style, Navigation and Autoplay interval as they were', () => {
    assert.deepEqual(field('style').options.map((o) => o.value), ['gen-carousel-section', 'gen-carousel-sticky-scroll']);
    assert.deepEqual(field('carouselNavigation').options.map((o) => o.value), ['manual', 'auto', 'manual-auto']);
    assert.equal(field('carouselInterval').value, 5);
  });

  it('keeps the six Navigation arrow styles, each known to the block', () => {
    const { options, condition } = field('arrowStyle');
    assert.deepEqual(options.map((o) => o.value), ['default', 'arrows-none', 'arrows-inline-dots', 'arrows-top-right', 'arrows-outside', 'arrows-triangle']);
    options.forEach(({ value }) => assert.ok(arrowClass(value) in ARROW_STYLES, value));
    assert.deepEqual(condition, NO_ARROWS_IN_AUTO, 'no arrows in Auto');
  });

  it('adds Arrow navigation style with its five options, each a class known to the block', () => {
    const {
      label, component, value, options, condition,
    } = field('arrowNavigationStyle');
    assert.equal(label, 'Arrow navigation style');
    assert.equal(component, 'select');
    assert.equal(value, 'default');
    assert.deepEqual(options, [
      { name: 'Default', value: 'default' },
      { name: '‹ › Overlay Circle Chevrons', value: 'arrows-overlay-circle' },
      { name: '‹ • • • › Inline with Dots', value: 'arrows-inline-dots' },
      { name: '← → Top-Right Header Arrows', value: 'arrows-top-right' },
      { name: '❮ ❯ Outside Edge Bold Chevrons', value: 'arrows-outside' },
    ]);
    options.slice(1).forEach((o) => assert.ok(o.value in ARROW_STYLES, o.value));
    assert.deepEqual(condition, NO_ARROWS_IN_AUTO, 'no arrows in Auto');
  });

  it('stores Default for both arrow fields on a new carousel', () => {
    const def = definitions.groups.flatMap((g) => g.components).find((c) => c.id === 'gen-carousel');
    const { template } = def.plugins.xwalk.page;
    assert.equal(template.arrowStyle, 'default');
    assert.equal(template.arrowNavigationStyle, 'default');
    assert.ok(!('controlsPosition' in template));
  });

  it('passes the fields to the block, Arrow navigation style first (scripts.js)', () => {
    const scripts = read('scripts/scripts.js');
    assert.ok(scripts.includes('arrowstyle: arrowStyle, arrownavigationstyle: arrowNavigationStyle'));
    assert.ok(scripts.includes("navStyle && navStyle !== 'default'"), 'Default leaves Navigation arrow style');
    assert.ok(scripts.includes("'arrows-default'"));
  });

  it('has the icons of every arrow style', () => {
    Object.values(ARROW_STYLES).filter((s) => s.prev).forEach(({ prev, next }) => {
      [prev, next].forEach((icon) => assert.ok(read(`icons/${icon}.svg`).startsWith('<svg'), icon));
    });
  });
});

describe('Gen Carousel controls: layout', () => {
  it('keeps the layout of carousels authored before the fields', () => {
    assert.equal(readArrowStyle(classes('manual')), LEGACY_ARROW_STYLE);
    assert.equal(readArrowStyle(classes('arrows-unknown')), LEGACY_ARROW_STYLE, 'unknown values: as before');
    assert.deepEqual(controlsLayout({ nav: BOTH, arrowStyle: LEGACY_ARROW_STYLE }), { arrows: 'inline', loop: true });
  });

  it('places the arrows of each style', () => {
    const placement = (style) => controlsLayout({ nav: MANUAL, arrowStyle: style }).arrows;
    assert.equal(placement('arrows-default'), 'overlay');
    assert.equal(placement('arrows-overlay-circle'), 'overlay');
    assert.equal(placement('arrows-none'), 'none');
    assert.equal(placement('arrows-inline-dots'), 'inline');
    assert.equal(placement('arrows-top-right'), 'header');
    assert.equal(placement('arrows-outside'), 'outside');
    assert.equal(placement('arrows-triangle'), 'overlay');
  });

  it('Overlay Circle Chevrons: royal blue circles that stop at the ends', () => {
    assert.deepEqual(controlsLayout({ nav: BOTH, arrowStyle: 'arrows-overlay-circle' }), { arrows: 'overlay', loop: false });
    assert.equal(ARROW_STYLES['arrows-overlay-circle'].type, 'primary');
  });

  it('the other styles wrap around', () => {
    ['arrows-default', 'arrows-inline-dots', 'arrows-top-right', 'arrows-outside', 'arrows-triangle']
      .forEach((style) => assert.equal(controlsLayout({ nav: MANUAL, arrowStyle: style }).loop, true, style));
  });

  it('has no arrows in Auto, whatever the style', () => {
    assert.equal(controlsLayout({ nav: AUTO, arrowStyle: 'arrows-default' }).arrows, 'none');
    assert.equal(controlsLayout({ nav: AUTO, arrowStyle: 'arrows-overlay-circle' }).arrows, 'none');
  });
});
