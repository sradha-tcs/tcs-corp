/* The List and Cards breakpoints (KB-D-080): the CSS and CARD_LIST_BREAKPOINTS agree. node --test */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CARD_LIST_BREAKPOINTS } from '../../utils/card-list-config.js';

const STYLESHEETS = ['styles/card-list.css', 'blocks/list/list.css', 'blocks/cards/cards.css'];
// the card list's 900px step (card padding, feature images) isn't a layout breakpoint
const STEPS = [900];

/** the px values of the width media queries of a stylesheet */
const mediaWidths = (file) => [...readFileSync(file, 'utf8').matchAll(/@media[^{]*/g)]
  .flatMap(([query]) => [...query.matchAll(/(\d+)px/g)].map(([, px]) => Number(px)));

describe('List and Cards breakpoints', () => {
  it('are mobile up to 640px, tablet 641-1023px, desktop 1024px and wider', () => {
    assert.deepEqual({ ...CARD_LIST_BREAKPOINTS }, { tablet: 641, desktop: 1024 });
    assert.ok(Object.isFrozen(CARD_LIST_BREAKPOINTS));
  });

  STYLESHEETS.forEach((file) => {
    it(`${file} uses only the card list breakpoints`, () => {
      // mobile ends at tablet - 1 (width <= 640px / width > 640px), desktop starts at desktop
      const allowed = [CARD_LIST_BREAKPOINTS.tablet - 1, CARD_LIST_BREAKPOINTS.desktop, ...STEPS];
      const widths = mediaWidths(file);
      assert.ok(widths.length, `${file} has width media queries`);
      assert.deepEqual(widths.filter((px) => !allowed.includes(px)), []);
    });
  });
});
