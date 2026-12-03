/* Unit tests of the Canvas tone (blocks/conversation-canvas/canvas-tone.js): npm test */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  DARK, LIGHT, isDark, parseColor, toneAt, toneOf,
} from '../../blocks/conversation-canvas/canvas-tone.js';

describe('parseColor', () => {
  it('reads rgb and rgba, comma and space separated', () => {
    assert.deepEqual(parseColor('rgb(12, 12, 13)'), {
      r: 12, g: 12, b: 13, a: 1,
    });
    assert.deepEqual(parseColor('rgba(255, 255, 255, 0.9)'), {
      r: 255, g: 255, b: 255, a: 0.9,
    });
    assert.deepEqual(parseColor('rgb(0 0 0 / 50%)'), {
      r: 0, g: 0, b: 0, a: 0.5,
    });
  });

  it('gives null for values that are not rgb colours', () => {
    assert.equal(parseColor(''), null);
    assert.equal(parseColor('transparent'), null);
    assert.equal(parseColor(undefined), null);
  });
});

describe('isDark', () => {
  it('splits colours where white and black text contrast the same', () => {
    assert.equal(isDark(parseColor('rgb(0, 0, 0)')), true);
    assert.equal(isDark(parseColor('rgb(31, 40, 64)')), true); // the navy section
    assert.equal(isDark(parseColor('rgb(100, 100, 100)')), true);
    assert.equal(isDark(parseColor('rgb(255, 255, 255)')), false);
    assert.equal(isDark(parseColor('rgb(245, 245, 245)')), false); // bg-grey
    assert.equal(isDark(parseColor('rgb(128, 128, 128)')), false);
  });
});

describe('toneOf', () => {
  it('takes an opaque background colour', () => {
    assert.equal(toneOf({ backgroundColor: 'rgb(13, 13, 13)' }), DARK);
    assert.equal(toneOf({ backgroundColor: 'rgb(255, 255, 255)' }), LIGHT);
    assert.equal(toneOf({ backgroundColor: 'rgba(0, 0, 0, 0.6)' }), DARK);
  });

  it('ignores transparent and nearly transparent backgrounds', () => {
    assert.equal(toneOf({ backgroundColor: 'rgba(0, 0, 0, 0)' }), null);
    assert.equal(toneOf({ backgroundColor: 'rgba(0, 0, 0, 0.2)' }), null);
    assert.equal(toneOf({ backgroundColor: '' }), null);
  });

  it('reads a picture by the text designed for it', () => {
    assert.equal(toneOf({ backgroundColor: 'rgba(0, 0, 0, 0)', media: true, textColor: 'rgb(255, 255, 255)' }), DARK);
    assert.equal(toneOf({ backgroundColor: 'rgba(0, 0, 0, 0)', media: true, textColor: 'rgb(12, 12, 13)' }), LIGHT);
    // the picture wins over the colour under it
    assert.equal(toneOf({ backgroundColor: 'rgb(255, 255, 255)', media: true, textColor: 'rgb(255, 255, 255)' }), DARK);
  });

  it('takes a picture without text as dark (a photo)', () => {
    assert.equal(toneOf({ backgroundColor: 'rgba(0, 0, 0, 0)', media: true }), DARK);
  });
});

describe('toneAt', () => {
  const bands = [
    {
      top: 0, bottom: 1000, left: 0, right: 1440, tone: LIGHT,
    }, // a section
    {
      top: 1000, bottom: 2000, left: 0, right: 1440, tone: DARK,
    }, // a dark section
    {
      top: 1200, bottom: 1400, left: 300, right: 1140, tone: LIGHT,
    }, // a light block in it
  ];

  it('gives the tone of the band at the point', () => {
    assert.equal(toneAt(bands, 720, 500), LIGHT);
    assert.equal(toneAt(bands, 720, 1100), DARK);
  });

  it('prefers the inner band (listed later)', () => {
    assert.equal(toneAt(bands, 720, 1300), LIGHT);
  });

  it('checks the horizontal place too', () => {
    assert.equal(toneAt(bands, 100, 1300), DARK);
  });

  it('falls back to the page tone outside every band', () => {
    assert.equal(toneAt(bands, 720, 2500), LIGHT);
    assert.equal(toneAt(bands, 720, 2500, DARK), DARK);
    assert.equal(toneAt([], 0, 0), LIGHT);
  });

  it('treats the bottom edge as outside (bands touch)', () => {
    assert.equal(toneAt(bands, 720, 1000), DARK);
  });
});
