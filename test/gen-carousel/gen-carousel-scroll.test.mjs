// Gen Carousel Style "Sticky Scroll Teaser": the pure rules of the scroll-driven mode
// (blocks/gen-carousel/gen-carousel-scroll.js) and the contract between the model, scripts.js
// and the block: Default stays the first, default Style, the new option is a section class of
// its own that scripts.js turns into the block class. node --test
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  STICKY_SCROLL, STICKY_SCROLL_MEDIA, STICKY_SCROLL_SECTION,
  scrollDrivenAllowed, slideScrollTop, stepIndex,
} from '../../blocks/gen-carousel/gen-carousel-scroll.js';

const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
const models = JSON.parse(read('component-models.json'));
const definitions = JSON.parse(read('component-definition.json'));
const model = models.find((m) => m.id === 'gen-carousel');
const field = (name) => model.fields.find((f) => f.name === name);

describe('Gen Carousel Sticky Scroll Teaser: model', () => {
  it('keeps Default as the first and default Style, and adds the new option', () => {
    const style = field('style');
    assert.equal(style.value, 'gen-carousel-section');
    assert.deepEqual(style.options[0], { name: 'Default', value: 'gen-carousel-section' });
    assert.deepEqual(style.options[1], { name: 'Sticky Scroll Teaser', value: STICKY_SCROLL_SECTION });
  });

  it('stores Default on a new carousel (definition template)', () => {
    const def = definitions.groups.flatMap((g) => g.components).find((c) => c.id === 'gen-carousel');
    assert.equal(def.plugins.xwalk.page.template.style, 'gen-carousel-section');
  });

  it('leaves Navigation, the Additional tab and spacing fields as they were', () => {
    assert.deepEqual(field('carouselNavigation').options.map((o) => o.value), ['manual', 'auto', 'manual-auto']);
    ['containerAnchor', 'containerHide', 'containerAnimation', 'containerPaddingTop', 'containerMarginBottom']
      .forEach((name) => assert.ok(field(name), `${name} is in the model`));
  });

  it('is built by scripts.js as a carousel with the block class', () => {
    const scripts = read('scripts/scripts.js');
    assert.ok(scripts.includes(`.${STICKY_SCROLL_SECTION}`), 'buildCarouselSections selects the section');
    assert.ok(scripts.includes(`classList.add('${STICKY_SCROLL}')`), 'and adds the block class');
  });

  it('is desktop only (the project desktop breakpoint)', () => {
    assert.equal(STICKY_SCROLL_MEDIA, '(width >= 1200px)');
  });
});

describe('Gen Carousel Sticky Scroll Teaser: scroll-driven mode', () => {
  const on = {
    slides: 5, desktop: true, reducedMotion: false, editor: false, hidden: false,
  };

  it('runs on desktop with two or more slides', () => {
    assert.equal(scrollDrivenAllowed(on), true);
  });

  it('falls back to the standard carousel otherwise', () => {
    assert.equal(scrollDrivenAllowed({ ...on, desktop: false }), false, 'tablet / mobile');
    assert.equal(scrollDrivenAllowed({ ...on, reducedMotion: true }), false, 'reduced motion');
    assert.equal(scrollDrivenAllowed({ ...on, editor: true }), false, 'Universal Editor');
    assert.equal(scrollDrivenAllowed({ ...on, hidden: true }), false, 'Hide block');
    assert.equal(scrollDrivenAllowed({ ...on, slides: 1 }), false, 'a single slide');
  });

  it('takes the slide of the step under the reading line, forwards and backwards', () => {
    assert.equal(stepIndex(new Set([2]), 1), 2);
    assert.equal(stepIndex(new Set([1]), 2), 1);
    assert.equal(stepIndex(new Set([4]), 0), 4, 'a fast scroll skips slides');
  });

  it('keeps the current slide on the border of two steps, and without a step', () => {
    assert.equal(stepIndex(new Set([2, 3]), 3), 3);
    assert.equal(stepIndex(new Set([3, 2]), 0), 2);
    assert.equal(stepIndex(new Set(), 3), 3);
  });

  it('scrolls a control to the middle of the slide step, within the runway', () => {
    const geometry = { slides: 5, pinStart: 1000, step: 600 };
    assert.equal(slideScrollTop({ ...geometry, index: 0 }), 1300);
    assert.equal(slideScrollTop({ ...geometry, index: 2 }), 2500);
    assert.equal(slideScrollTop({ ...geometry, index: -1 }), 1300, 'no wrap before the first');
    assert.equal(slideScrollTop({ ...geometry, index: 9 }), 3700, 'no wrap after the last');
  });
});
