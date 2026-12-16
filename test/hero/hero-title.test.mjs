/*
 * Hero Title size: every option of the dialog (blocks/hero/_hero.json, classes_titlesize) names a
 * type style of styles/styles.css that has the tokens hero.js sizeTitle points the title at
 * (--<style>-size, --<style>-line-height); the heading level is the authored Title / Name heading
 * level, not the size (AI crawlability audit B.15). npm test
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const root = new URL('../../', import.meta.url);
const model = JSON.parse(readFileSync(new URL('blocks/hero/_hero.json', root), 'utf8'))
  .models.find(({ id }) => id === 'hero');
const field = model.fields.find(({ name }) => name === 'classes_titlesize');
const styles = readFileSync(new URL('styles/styles.css', root), 'utf8');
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

  it('is offered in every variation but Profile Hero, next to Title heading level', () => {
    assert.deepEqual(field.condition, { '!==': [{ var: 'classes_variation' }, 'variation-profile-hero'] });
    const titleType = model.fields.find((f) => f.name === 'content_titleType');
    assert.deepEqual(titleType.condition, field.condition);
  });

  // AI crawlability audit B.15: the level is authored, so the delivered HTML and the page agree
  it('leaves the heading level to Title / Name heading level: visible, H1 to H5, H1 by default', () => {
    const levels = { content_titleType: field.condition, content_nameType: { '===': [{ var: 'classes_variation' }, 'variation-profile-hero'] } };
    Object.entries(levels).forEach(([name, condition]) => {
      const level = model.fields.find((f) => f.name === name);
      assert.deepEqual(level.condition, condition, `${name} is shown`);
      assert.deepEqual(level.options.map(({ value }) => value), ['h1', 'h2', 'h3', 'h4', 'h5'], `${name} options`);
      assert.equal(level.value, 'h1', `${name} default`);
    });
  });

  it('sets only the size: hero.js no longer derives the heading level from Title size', () => {
    const hero = readFileSync(new URL('blocks/hero/hero.js', root), 'utf8');
    assert.doesNotMatch(hero, /level\s*=\s*kind\s*===/, 'no level from the size class (the former hero.js:335)');
    assert.match(hero, /if \(level === 'h1' && earlierH1\)/, 'the duplicate h1 demotion stays');
  });

  it('shows the authored Minimal text Content type first, the page metadata as the fallback', () => {
    const hero = readFileSync(new URL('blocks/hero/hero.js', root), 'utf8');
    assert.match(hero, /const text = authored \|\| String\(getPageMetadata\(\)\.contentType/);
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
