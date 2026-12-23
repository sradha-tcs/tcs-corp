/*
 * Hero Title size: every option of the dialog (blocks/hero/_hero.json, classes_titlesize) names a
 * type style of styles/styles.css, and hero.css styles the title with that style's own tokens
 * (--STYLE-size, -weight, -line-height, -spacing) directly, without Hero variables. npm test
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const root = new URL('../../', import.meta.url);
const model = JSON.parse(readFileSync(new URL('blocks/hero/_hero.json', root), 'utf8'))
  .models.find(({ id }) => id === 'hero');
const field = model.fields.find(({ name }) => name === 'classes_titlesize');
const styles = readFileSync(new URL('styles/styles.css', root), 'utf8');
const heroCss = readFileSync(new URL('blocks/hero/hero.css', root), 'utf8');
const defined = (token) => new RegExp(`${token}\\s*:`).test(styles);
// hero.js TITLE_SIZE
const TITLE_SIZE = /^title-size-(display|heading)-(\d)$/;

describe('Hero Title size', () => {
  it('offers Display 1 to 3 and H1 to H5, each with its own value, Display 2 by default', () => {
    assert.deepEqual(field.options.map(({ value }) => value), [
      'title-size-display-1', 'title-size-display-2', 'title-size-display-3', 'title-size-heading-1',
      'title-size-heading-2', 'title-size-heading-3', 'title-size-heading-4', 'title-size-heading-5',
    ]);
    assert.equal(field.value, 'title-size-display-2');
  });

  it('names a styles.css type style with a size and a line height for every option', () => {
    field.options.forEach(({ value }) => {
      const [, kind, step] = value.match(TITLE_SIZE) || [];
      assert.ok(kind, `${value} is title-size-<display|heading>-<n>`);
      assert.ok(defined(`--${kind}-${step}-size`), `--${kind}-${step}-size in styles.css`);
      assert.ok(defined(`--${kind}-${step}-line-height`), `--${kind}-${step}-line-height in styles.css`);
      // Article and case study also takes the style's letter spacing and weight
      assert.ok(defined(`--${kind}-${step}-spacing`), `--${kind}-${step}-spacing in styles.css`);
      assert.ok(defined(`--${kind}-${step}-weight`), `--${kind}-${step}-weight in styles.css`);
    });
  });

  it('styles every Title size and Name size in hero.css with its global tokens directly', () => {
    field.options.forEach(({ value }) => {
      const [, kind, step] = value.match(TITLE_SIZE) || [];
      if (`${kind}-${step}` === 'display-2') return; // the default rule (base tokens)
      const style = `${kind}-${step}`;
      const rule = heroCss.split('}').find((block) => block.includes(`.title-size-${style}:`)
        && block.includes(`.name-size-${style})`));
      assert.ok(rule, `a rule for title-size-${style} and name-size-${style}`);
      ['size', 'weight', 'line-height', 'spacing'].forEach((token) => {
        assert.ok(rule.includes(`var(--${style}-${token})`), `${style}: var(--${style}-${token})`);
      });
    });
  });

  it('sets the CTA text in Body small (regular, not the shared buttons\' Medium)', () => {
    const rule = heroCss.split('}').find((block) => /\.hero \.hero-ctas a\.button\s*\{/.test(block));
    assert.ok(rule, 'a .hero .hero-ctas a.button rule');
    ['size', 'weight', 'line-height', 'spacing'].forEach((token) => {
      assert.ok(rule.includes(`var(--body-small-${token})`), `CTA: var(--body-small-${token})`);
      assert.ok(defined(`--body-small-${token}`), `--body-small-${token} in styles.css`);
    });
  });

  it('has no Hero variables for typography or colours', () => {
    const blockLevel = heroCss.match(/--hero-(title-(font-size|line-height|letter-spacing|font-weight|color)|eyebrow-color|description-color|icon-color|overlay|navy)\b/g);
    assert.equal(blockLevel, null);
  });

  it('is offered in every variation but Profile Hero; Title heading level is hidden', () => {
    assert.deepEqual(field.condition, { '!==': [{ var: 'classes_variation' }, 'variation-profile-hero'] });
    const titleType = model.fields.find((f) => f.name === 'content_titleType');
    assert.deepEqual(titleType.condition, { '===': [true, false] });
  });

  it('is Name size in Profile Hero: the same styles, values name-size-<style>', () => {
    const nameSize = model.fields.find((f) => f.name === 'classes_namesize');
    assert.equal(nameSize.label, 'Name size');
    assert.deepEqual(nameSize.condition, { '===': [{ var: 'classes_variation' }, 'variation-profile-hero'] });
    assert.deepEqual(
      nameSize.options.map(({ name, value }) => [name, value]),
      field.options.map(({ name, value }) => [name, value.replace('title-size-', 'name-size-')]),
    );
    assert.equal(nameSize.value, 'name-size-display-2');
  });

  it('has no Page Header style options (Article and case study is the Hero\'s own, KB-D-109)', () => {
    const pageHeaderOptions = ['classes_layout', 'classes_timingalignment', 'classes_titlefontdesktop',
      'classes_titlefonttablet', 'classes_titlefontmobile', 'classes_titleweight',
      'classes_descriptionfont', 'classes_descriptionweight'];
    assert.deepEqual(model.fields.filter((f) => pageHeaderOptions.includes(f.name)), []);
  });
});
