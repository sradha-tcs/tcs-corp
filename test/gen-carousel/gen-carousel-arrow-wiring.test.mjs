// Gen Carousel Arrow navigation style: every option of the dropdown but Default reaches the block
// (scripts.js buildCarouselSections gives it the style's class), its style is known to the block
// (gen-carousel-controls.js ARROW_STYLES) and its icons are in icons/. node --test
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { ARROW_STYLES } from '../../blocks/gen-carousel/gen-carousel-controls.js';

const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
const model = JSON.parse(read('component-models.json')).find((m) => m.id === 'gen-carousel');
const options = model.fields.find((f) => f.name === 'arrowNavigationStyle').options.map((o) => o.value);
const scripts = read('scripts/scripts.js');
const wired = scripts.slice(scripts.indexOf('const wiredArrows = {'), scripts.indexOf('};', scripts.indexOf('const wiredArrows = {')));

describe('Gen Carousel Arrow navigation style wiring', () => {
  it('has only Arrow navigation style (Navigation arrow style is merged into it)', () => {
    assert.ok(!model.fields.some((f) => f.name === 'arrowStyle'));
  });

  options.filter((value) => value !== 'default').forEach((value) => {
    it(`wires ${value} to the block`, () => {
      assert.ok(wired.includes(`'${value}':`), `${value} is in wiredArrows (scripts.js)`);
    });
  });

  it('gives every wired class a style the block knows, with its icons in icons/', () => {
    [...wired.matchAll(/\['([^\]]+)'\]/g)].flatMap(([, list]) => list.split(/',\s*'/))
      .filter((name) => name !== 'arrows-on-hover')
      .forEach((name) => {
        const style = ARROW_STYLES[name];
        assert.ok(style, `${name} is in ARROW_STYLES`);
        [style.prev, style.next].filter(Boolean).forEach((icon) => {
          assert.ok(existsSync(new URL(`../../icons/${icon}.svg`, import.meta.url)), `icons/${icon}.svg`);
        });
      });
  });
});
