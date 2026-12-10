// Gen Carousel Arrow navigation style: every option of the dropdown but Default reaches the block
// (scripts.js buildCarouselSections passes the section's data attributes, gen-carousel.js turns
// them into classes with gen-carousel-controls.js arrowClasses), its style is known to the block
// (ARROW_STYLES) and its icons are in icons/. node --test
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import {
  ARROW_OPTIONS, ARROW_STYLES, arrowClasses,
} from '../../blocks/gen-carousel/gen-carousel-controls.js';

const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
const model = JSON.parse(read('component-models.json')).find((m) => m.id === 'gen-carousel');
const options = model.fields.find((f) => f.name === 'arrowNavigationStyle').options.map((o) => o.value);

describe('Gen Carousel Arrow navigation style wiring', () => {
  it('has only Arrow navigation style (Navigation arrow style is merged into it)', () => {
    assert.ok(!model.fields.some((f) => f.name === 'arrowStyle'));
  });

  options.filter((value) => value !== 'default').forEach((value) => {
    it(`wires ${value} to the block`, () => {
      assert.ok(Object.hasOwn(ARROW_OPTIONS, value), `${value} is in ARROW_OPTIONS`);
      assert.ok(arrowClasses({ arrownavigationstyle: value }).length > 0);
    });
  });

  it('gives every wired class a style the block knows, with its icons in icons/', () => {
    Object.values(ARROW_OPTIONS).flat()
      .filter((name) => name !== 'arrows-on-hover')
      .forEach((name) => {
        const style = ARROW_STYLES[name];
        assert.ok(style, `${name} is in ARROW_STYLES`);
        [style.prev, style.next].filter(Boolean).forEach((icon) => {
          assert.ok(existsSync(new URL(`../../icons/${icon}.svg`, import.meta.url)), `icons/${icon}.svg`);
        });
      });
  });

  it('passes the section values to the block (scripts.js buildCarouselSections)', () => {
    const scripts = read('scripts/scripts.js');
    assert.ok(scripts.includes("['arrownavigationstyle', 'arrowstyle'].forEach"));
    assert.ok(read('blocks/gen-carousel/gen-carousel.js').includes('arrowClasses(block.dataset)'));
  });
});

describe('arrowClasses', () => {
  it('gives no class for Default, empty and unknown values', () => {
    assert.deepEqual(arrowClasses(), []);
    assert.deepEqual(arrowClasses({}), []);
    assert.deepEqual(arrowClasses({ arrownavigationstyle: 'default' }), []);
    assert.deepEqual(arrowClasses({ arrownavigationstyle: 'arrows-unknown' }), []);
    assert.deepEqual(arrowClasses({ arrownavigationstyle: 'constructor' }), []);
  });

  it('gives the on-hover option both its classes', () => {
    assert.deepEqual(
      arrowClasses({ arrownavigationstyle: 'arrows-white-circle-hover' }),
      ['arrows-white-circle', 'arrows-on-hover'],
    );
  });

  it('reads values in class-name form', () => {
    assert.deepEqual(arrowClasses({ arrownavigationstyle: ' Arrows-Outside ' }), ['arrows-outside']);
  });

  it('reads the former Navigation arrow style only when Arrow navigation style is empty or Default', () => {
    assert.deepEqual(arrowClasses({ arrowstyle: 'arrows-triangle' }), ['arrows-triangle']);
    assert.deepEqual(arrowClasses({ arrownavigationstyle: 'default', arrowstyle: 'arrows-triangle' }), ['arrows-triangle']);
    assert.deepEqual(
      arrowClasses({ arrownavigationstyle: 'arrows-counter', arrowstyle: 'arrows-triangle' }),
      ['arrows-counter'],
    );
  });

  it('returns a copy, so the option list stays unchanged', () => {
    arrowClasses({ arrownavigationstyle: 'arrows-none' }).push('x');
    assert.deepEqual(ARROW_OPTIONS['arrows-none'], ['arrows-none']);
  });
});
