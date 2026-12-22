/*
 * Gen Carousel Style "Sticky Scroll Teaser": the pure rules of the scroll-driven mode
 * (blocks/gen-carousel/gen-carousel-scroll.js) and the wiring of the Style option from the model
 * to scripts.js buildCarouselSections: node --test
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  STICKY_SCROLL, STICKY_SCROLL_SECTION, scrollDrivenAllowed, slideScrollTop, slidesFit, stepIndex,
} from '../../blocks/gen-carousel/gen-carousel-scroll.js';

const desktopOn = {
  slides: 5, desktop: true, reducedMotion: false, editor: false, hidden: false,
};

describe('scrollDrivenAllowed', () => {
  it('drives the slides on desktop with two slides or more', () => {
    assert.equal(scrollDrivenAllowed(desktopOn), true);
  });
  it('is the standard carousel on tablet and mobile, for reduced motion, in the editor, hidden, or with one slide', () => {
    assert.equal(scrollDrivenAllowed({ ...desktopOn, desktop: false }), false);
    assert.equal(scrollDrivenAllowed({ ...desktopOn, reducedMotion: true }), false);
    assert.equal(scrollDrivenAllowed({ ...desktopOn, editor: true }), false);
    assert.equal(scrollDrivenAllowed({ ...desktopOn, hidden: true }), false);
    assert.equal(scrollDrivenAllowed({ ...desktopOn, slides: 1 }), false);
  });
  it('is the standard carousel when a slide doesn\'t fit the pinned stage', () => {
    assert.equal(scrollDrivenAllowed({ ...desktopOn, fits: false }), false);
    assert.equal(scrollDrivenAllowed({ ...desktopOn, fits: true }), true);
  });
});

describe('slidesFit', () => {
  it('fits when no slide is taller than the stage (1px for rounding)', () => {
    assert.equal(slidesFit([{ scrollHeight: 858, clientHeight: 858 }, { scrollHeight: 859, clientHeight: 858 }]), true);
    assert.equal(slidesFit([]), true);
  });
  it('doesn\'t fit when one slide would be cut off', () => {
    assert.equal(slidesFit([{ scrollHeight: 600, clientHeight: 676 }, { scrollHeight: 869, clientHeight: 676 }]), false);
  });
});

describe('stepIndex', () => {
  it('takes the step under the reading line', () => {
    assert.equal(stepIndex([2], 0), 2);
    assert.equal(stepIndex(new Set([3]), 1), 3);
  });
  it('keeps the current slide on the border of two steps, else the first of them', () => {
    assert.equal(stepIndex([1, 2], 2), 2);
    assert.equal(stepIndex([2, 1], 0), 1);
  });
  it('keeps the current slide when no step is under the line', () => {
    assert.equal(stepIndex([], 4), 4);
  });
});

describe('slideScrollTop', () => {
  it('scrolls to the middle of the slide\'s step, clamped to the slides', () => {
    assert.equal(slideScrollTop({
      index: 0, slides: 5, pinStart: 1000, step: 540,
    }), 1270);
    assert.equal(slideScrollTop({
      index: 3, slides: 5, pinStart: 1000, step: 540,
    }), 2890);
    assert.equal(slideScrollTop({
      index: 9, slides: 5, pinStart: 1000, step: 540,
    }), slideScrollTop({
      index: 4, slides: 5, pinStart: 1000, step: 540,
    }));
    assert.equal(slideScrollTop({
      index: -2, slides: 5, pinStart: 1000, step: 540,
    }), 1270);
  });
});

describe('Style option wiring', () => {
  const model = JSON.parse(readFileSync(new URL('../../blocks/gen-carousel/_gen-carousel.json', import.meta.url)));
  const style = model.models.find((m) => m.id === 'gen-carousel').fields.find((f) => f.name === 'style');
  const scripts = readFileSync(new URL('../../scripts/scripts.js', import.meta.url), 'utf8');

  it('offers Default and Sticky Scroll Teaser', () => {
    assert.deepEqual(style.options.map((o) => o.value), ['gen-carousel-section', STICKY_SCROLL_SECTION]);
  });
  it('makes a carousel of a section with any Style option (scripts.js buildCarouselSections)', () => {
    style.options.forEach(({ value }) => {
      assert.ok(scripts.includes(`.section.${value}`), `buildCarouselSections doesn't select .section.${value}`);
    });
  });
  it('gives a Sticky Scroll Teaser carousel the block class the block reads', () => {
    assert.ok(scripts.includes(`classList.contains('${STICKY_SCROLL_SECTION}')) carousel.classList.add('${STICKY_SCROLL}')`));
  });
});
