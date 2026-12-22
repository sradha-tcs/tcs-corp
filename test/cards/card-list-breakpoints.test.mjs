// The List and Cards breakpoints (D2, KB-D-126): node --test (npm test)
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { CARD_LIST_BREAKPOINTS } from '../../utils/card-list-config.js';
import { currentBreakpoint } from '../../utils/viewport.js';

const read = (path) => readFile(new URL(`../../${path}`, import.meta.url), 'utf8');

/** the widths (px) of the media queries of a stylesheet, without its comments */
const mediaWidths = (css) => [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/@media[^{]*/g)]
  .flatMap(([query]) => [...query.matchAll(/(\d+)px/g)].map(([, px]) => Number(px)));

/** currentBreakpoint at a viewport width (a minimal window: matchMedia for min-width queries) */
/* eslint-disable no-undef */
const at = (width, breakpoints) => {
  globalThis.window = {
    matchMedia: (query) => ({ matches: width >= Number(query.match(/min-width: (\d+)px/)[1]) }),
  };
  try {
    return currentBreakpoint(breakpoints);
  } finally {
    delete globalThis.window;
  }
};
/* eslint-enable no-undef */

describe('List and Cards breakpoints (D2)', () => {
  it('are mobile below 600px, tablet 600-1199px and desktop from 1200px', () => {
    assert.deepEqual(CARD_LIST_BREAKPOINTS, { tablet: 600, desktop: 1200 });
  });

  it('are the only widths of the media queries of the card list stylesheets', async () => {
    const files = ['styles/card-list.css', 'blocks/list/list.css', 'blocks/cards/cards.css'];
    const allowed = Object.values(CARD_LIST_BREAKPOINTS);
    await Promise.all(files.map(async (file) => {
      const widths = mediaWidths(await read(file));
      assert.deepEqual(widths.filter((px) => !allowed.includes(px)), [], file);
    }));
    assert.ok(mediaWidths(await read('styles/card-list.css')).length > 0);
  });

  it('pick the dialog settings of the D2 breakpoint (desktop, tablet, mobile)', () => {
    assert.equal(at(375, CARD_LIST_BREAKPOINTS), 'mobile');
    assert.equal(at(599, CARD_LIST_BREAKPOINTS), 'mobile');
    assert.equal(at(600, CARD_LIST_BREAKPOINTS), 'tablet');
    assert.equal(at(1024, CARD_LIST_BREAKPOINTS), 'tablet');
    assert.equal(at(1199, CARD_LIST_BREAKPOINTS), 'tablet');
    assert.equal(at(1200, CARD_LIST_BREAKPOINTS), 'desktop');
  });

  it('leave the other blocks on the site breakpoints (641 / 1024px)', () => {
    assert.equal(at(640), 'mobile');
    assert.equal(at(641), 'tablet');
    assert.equal(at(1024), 'desktop');
  });
});
