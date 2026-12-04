/* Unit tests of the Hero Title size (blocks/hero/hero-title.js): npm test */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_TITLE_SIZE, TITLE_SIZES, headingLevelFor, titleSizeOf,
} from '../../blocks/hero/hero-title.js';

describe('titleSizeOf', () => {
  it('reads the Title size class', () => {
    assert.equal(titleSizeOf(['hero', 'title-size-display-1', 'block']), 'display-1');
    assert.equal(titleSizeOf(['hero', 'title-size-h4']), 'h4');
  });

  it('is empty when no Title size is selected (Display 2 by the CSS default)', () => {
    assert.equal(titleSizeOf(['hero', 'align-center', 'title-black']), '');
    assert.equal(DEFAULT_TITLE_SIZE, 'display-2');
  });

  it('ignores unknown values', () => {
    assert.equal(titleSizeOf(['title-size-display-9', 'title-size-h6']), '');
  });

  it('offers Display 1 to H5, in order', () => {
    assert.deepEqual(TITLE_SIZES, ['display-1', 'display-2', 'display-3', 'h1', 'h2', 'h3', 'h4', 'h5']);
  });
});

describe('headingLevelFor', () => {
  it('makes Display 1-3 and H1 the h1', () => {
    ['display-1', 'display-2', 'display-3', 'h1'].forEach((size) => {
      assert.equal(headingLevelFor(size, { delivered: 'h2', earlierH1: false }), 'h1');
    });
  });

  it('keeps one h1 per page: a later Display or H1 title is an h2', () => {
    assert.equal(headingLevelFor('display-2', { delivered: 'h1', earlierH1: true }), 'h2');
    assert.equal(headingLevelFor('h1', { delivered: 'h1', earlierH1: true }), 'h2');
  });

  it('makes H2-H5 a heading of that level, whatever the page has before', () => {
    assert.equal(headingLevelFor('h2', { delivered: 'h1', earlierH1: false }), 'h2');
    assert.equal(headingLevelFor('h3', { delivered: 'h1', earlierH1: true }), 'h3');
    assert.equal(headingLevelFor('h5', { delivered: 'h2', earlierH1: false }), 'h5');
  });

  it('keeps the delivered element without a Title size (Display 2, heroes authored before)', () => {
    assert.equal(headingLevelFor('', { delivered: 'h2', earlierH1: false }), 'h2');
    assert.equal(headingLevelFor('', { delivered: 'h1', earlierH1: false }), 'h1');
  });

  it('keeps one h1 per page without a Title size too', () => {
    assert.equal(headingLevelFor('', { delivered: 'h1', earlierH1: true }), 'h2');
  });
});
