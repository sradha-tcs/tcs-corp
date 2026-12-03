// Gen Carousel "Navigation arrow style" and "Pagination & pause bar position": the pure layout
// rules (blocks/gen-carousel/gen-carousel-controls.js) and the model fields, placed below
// Navigation without changing the existing fields. node --test
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  ARROW_STYLES, LEGACY_ARROW_STYLE, controlsLayout, readArrowStyle, readControlBars,
} from '../../blocks/gen-carousel/gen-carousel-controls.js';

const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
const model = JSON.parse(read('component-models.json')).find((m) => m.id === 'gen-carousel');
const names = model.fields.map((f) => f.name);
const field = (name) => model.fields.find((f) => f.name === name);
const classes = (...list) => ({ contains: (name) => list.includes(name) });
// scripts.js: arrowStyle "default" becomes arrows-default, controlsPosition <v> controls-<v>
const arrowClass = (value) => (value === 'default' ? 'arrows-default' : value);

const MANUAL = { manual: true, auto: false };
const AUTO = { manual: false, auto: true };
const BOTH = { manual: true, auto: true };

describe('Gen Carousel controls: model', () => {
  it('adds the two fields directly below Navigation, before Accessible name', () => {
    const at = names.indexOf('carouselNavigation');
    assert.deepEqual(names.slice(at, at + 4), ['carouselNavigation', 'arrowStyle', 'controlsPosition', 'carouselAriaLabel']);
  });

  it('keeps Style, Navigation and Autoplay interval as they were', () => {
    assert.deepEqual(field('style').options.map((o) => o.value), ['gen-carousel-section', 'gen-carousel-sticky-scroll']);
    assert.deepEqual(field('carouselNavigation').options.map((o) => o.value), ['manual', 'auto', 'manual-auto']);
    assert.equal(field('carouselInterval').value, 5);
  });

  it('offers the six arrow styles, each known to the block', () => {
    const values = field('arrowStyle').options.map((o) => o.value);
    assert.deepEqual(values, ['default', 'arrows-none', 'arrows-inline-dots', 'arrows-top-right', 'arrows-outside', 'arrows-triangle']);
    values.forEach((value) => assert.ok(arrowClass(value) in ARROW_STYLES, value));
    assert.deepEqual(field('arrowStyle').condition, { '!==': [{ var: 'carouselNavigation' }, 'auto'] }, 'no arrows in Auto');
  });

  it('offers the four bar positions', () => {
    assert.deepEqual(field('controlsPosition').options.map((o) => o.value), ['bottom', 'top', 'both', 'none']);
  });

  it('passes both fields from the section to the block (scripts.js)', () => {
    const scripts = read('scripts/scripts.js');
    assert.ok(scripts.includes('arrowstyle: arrowStyle, controlsposition: controlsPosition'));
    assert.ok(scripts.includes("'arrows-default'") && /`controls-\$\{bars\}`/.test(scripts));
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
    assert.deepEqual(readControlBars(classes('manual')), ['bottom']);
    assert.deepEqual(controlsLayout({ nav: MANUAL, arrowStyle: LEGACY_ARROW_STYLE, bars: ['bottom'] }), {
      arrows: 'inline', bars: ['bottom'], dots: true, floatingToggle: false,
    });
  });

  it('places the arrows of each style', () => {
    const placement = (style) => controlsLayout({ nav: MANUAL, arrowStyle: style, bars: ['bottom'] }).arrows;
    assert.equal(placement('arrows-default'), 'overlay');
    assert.equal(placement('arrows-none'), 'none');
    assert.equal(placement('arrows-inline-dots'), 'inline');
    assert.equal(placement('arrows-top-right'), 'header');
    assert.equal(placement('arrows-outside'), 'outside');
    assert.equal(placement('arrows-triangle'), 'overlay');
  });

  it('has no arrows in Auto, whatever the style', () => {
    assert.equal(controlsLayout({ nav: AUTO, arrowStyle: 'arrows-default', bars: ['bottom'] }).arrows, 'none');
  });

  it('reads the bar positions', () => {
    assert.deepEqual(readControlBars(classes('controls-top')), ['top']);
    assert.deepEqual(readControlBars(classes('controls-both')), ['top', 'bottom']);
    assert.deepEqual(readControlBars(classes('controls-none')), []);
    assert.equal(readArrowStyle(classes('arrows-unknown')), LEGACY_ARROW_STYLE, 'unknown values: as before');
  });

  it('Hidden keeps a pause button while the slides play (WCAG 2.2.2)', () => {
    assert.deepEqual(controlsLayout({ nav: BOTH, arrowStyle: 'arrows-default', bars: [] }), {
      arrows: 'overlay', bars: [], dots: false, floatingToggle: true,
    });
    assert.equal(controlsLayout({ nav: MANUAL, arrowStyle: 'arrows-default', bars: [] }).floatingToggle, false);
  });

  it('Hidden with inline arrows keeps a bar for the arrows, without dots', () => {
    assert.deepEqual(controlsLayout({ nav: BOTH, arrowStyle: 'arrows-inline-dots', bars: [] }), {
      arrows: 'inline', bars: ['bottom'], dots: false, floatingToggle: false,
    });
  });
});
