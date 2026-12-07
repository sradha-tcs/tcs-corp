/* Unit tests of the type style utils (utils/type-styles.js): npm test */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { hexColor, TYPE_STYLES, typeStyle } from '../../utils/type-styles.js';

const styles = fs.readFileSync(new URL('../../styles/styles.css', import.meta.url), 'utf8');
const defined = new Set(styles.match(/--[a-z0-9-]+(?=\s*:)/g));

describe('typeStyle', () => {
  it('has the 12 global text styles of the design', () => {
    assert.deepEqual(TYPE_STYLES, ['display-1', 'display-2', 'display-3', 'heading-1', 'heading-2',
      'heading-3', 'heading-4', 'heading-5', 'body-large', 'body', 'body-small', 'label']);
  });

  it('reads only tokens styles/styles.css defines', () => {
    TYPE_STYLES.forEach((name) => {
      const style = typeStyle(name);
      const tokens = Object.values(style).join(' ').match(/--[a-z0-9-]+/g);
      tokens.forEach((token) => assert.ok(defined.has(token), `${name}: ${token}`));
    });
  });

  it('gives the size, line height, spacing and weight of a style', () => {
    assert.deepEqual(typeStyle('heading-2'), {
      label: 'Heading 2',
      fontSize: 'var(--heading-font-size-xl)',
      lineHeight: 'var(--heading-line-height-xl)',
      letterSpacing: 'calc(var(--heading-letter-spacing-xl) * var(--heading-font-size-xl))',
      fontWeight: 'var(--font-weight-regular)',
    });
    assert.equal(typeStyle('body-large').letterSpacing, 'normal');
    assert.equal(typeStyle('Heading-5').fontWeight, 'var(--font-weight-semibold)');
  });

  it('gives null for an unknown style', () => {
    assert.equal(typeStyle(''), null);
    assert.equal(typeStyle('heading-9'), null);
    assert.equal(typeStyle(undefined), null);
  });
});

describe('hexColor', () => {
  it('accepts #rgb and #rrggbb, normalised to lower case', () => {
    assert.equal(hexColor('#216AC3'), '#216ac3');
    assert.equal(hexColor(' #FFF '), '#fff');
  });

  it('refuses anything else (only hex reaches a style)', () => {
    ['', 'red', '#12345', '#1234567', 'rgb(0,0,0)', '#fff; background: url(x)', 'url(x)'].forEach((value) => {
      assert.equal(hexColor(value), '', value);
    });
  });
});
