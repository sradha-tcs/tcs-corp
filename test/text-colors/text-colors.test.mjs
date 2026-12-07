/* Unit tests of the text colour utils (utils/text-colors.js) and the Custom Text Block's colour
   dropdowns: npm test */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { TEXT_COLORS, textColor } from '../../utils/text-colors.js';

const styles = fs.readFileSync(new URL('../../styles/styles.css', import.meta.url), 'utf8');
const model = JSON.parse(fs.readFileSync(new URL('../../blocks/custom-text-block/_custom-text-block.json', import.meta.url), 'utf8'));
const full = (hex) => (hex.length === 4 ? `#${[...hex.slice(1)].map((c) => c + c).join('')}` : hex).toLowerCase();
const tokenValue = (token) => styles.match(new RegExp(`${token}:\\s*(#[0-9a-fA-F]+)`))?.[1];

describe('TEXT_COLORS', () => {
  it('offers at least 20 colours with unique names', () => {
    assert.ok(TEXT_COLORS.length >= 20);
    assert.equal(new Set(TEXT_COLORS.map((c) => c.name)).size, TEXT_COLORS.length);
  });

  it('each is a token of styles/styles.css with the hex its label shows', () => {
    TEXT_COLORS.forEach(({ token, hex, label }) => {
      const value = tokenValue(token);
      assert.ok(value, `${token} is defined`);
      assert.equal(full(value), full(hex), `${token}: ${value} = ${hex}`);
      assert.ok(label.includes(hex), label);
    });
  });
});

describe('textColor', () => {
  it('gives the var() of a named colour, else nothing', () => {
    assert.equal(textColor('brand-blue'), 'var(--brand-400)');
    assert.equal(textColor(' Black '), 'var(--black-1000)');
    assert.equal(textColor('magenta'), '');
    assert.equal(textColor(''), '');
  });
});

describe('Custom Text Block colour dropdowns', () => {
  const [{ fields }] = model.models;
  ['textcolor', 'underlinecolor', 'strikecolor', 'codecolor'].forEach((prefix) => {
    it(`classes_${prefix} lists the palette (and an empty default)`, () => {
      const field = fields.find((f) => f.name === `classes_${prefix}`);
      assert.equal(field?.component, 'select');
      assert.equal(field.options[0].value, '');
      assert.deepEqual(field.options.slice(1).map((o) => o.value), TEXT_COLORS.map((c) => `${prefix}-${c.name}`));
    });
  });

  it('has no colour text fields any more', () => {
    assert.ok(!fields.some((f) => f.component === 'text' && /color$/.test(f.name)));
  });
});
