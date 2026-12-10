/*
 * Hero CTA List: Secondary CTA BG Color (with Dark navy #1d3142) and Secondary CTA Border color
 * (White by default, Black, Slate #f3f3f3; no Default (as the BG Color) or No border): every
 * option is read by hero.js (CTA_OPTIONS) and styled by hero.css. npm test
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const root = new URL('../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const ctaList = JSON.parse(read('blocks/hero/_hero.json')).models
  .find(({ id }) => id === 'hero').fields.find(({ name }) => name === 'ctas');
const field = (name) => ctaList.fields.find((f) => f.name === name);
const heroJs = read('blocks/hero/hero.js');
const heroCss = read('blocks/hero/hero.css');
const styles = read('styles/styles.css');
const secondary = heroJs.match(/secondary: \[([^\]]*)\]/)[1];

describe('Hero Secondary CTA colours (CTA List)', () => {
  it('offers Default (transparent), Light grey, Black 40% and Dark navy as BG Color', () => {
    assert.deepEqual(field('ctaBackground').options.map(({ name, value }) => [name, value]), [
      ['Default (transparent)', 'secondary-bg-default'], ['Light grey', 'secondary-bg-light-grey'],
      ['Black 40%', 'secondary-bg-black-40'], ['Dark navy', 'secondary-bg-dark-navy'],
    ]);
  });

  it('offers White (the default), Black and Slate as Border color, no Default or No border', () => {
    const border = field('ctaBorder');
    assert.equal(border.value, 'secondary-border-white');
    assert.deepEqual(border.options.map(({ name, value }) => [name, value]), [
      ['White', 'secondary-border-white'], ['Black', 'secondary-border-black'],
      ['Slate', 'secondary-border-slate-100'],
    ]);
  });

  it('reads every option and gives a Secondary CTA without a border colour a white one', () => {
    [...field('ctaBackground').options, ...field('ctaBorder').options]
      .map(({ value }) => value).filter((value) => !value.endsWith('-default'))
      .forEach((value) => assert.ok(secondary.includes(`'${value}'`), `${value} in CTA_OPTIONS`));
    assert.match(heroJs, /SECONDARY_BORDER_DEFAULT = 'secondary-border-white'/);
  });

  it('styles Dark navy #1d3142 and Slate with --slate-100 (#f3f3f3)', () => {
    assert.match(heroCss, /\.secondary-bg-dark-navy:not\(:hover, :focus-visible\) \{\s*background-color: #1d3142;/);
    assert.match(heroCss, /\.secondary-border-slate-100:not\(:hover, :focus-visible\) \{\s*border-color: var\(--slate-100\);/);
    assert.match(styles, /--slate-100: #f3f3f3;/);
  });
});

describe('Hero Default CTA hover', () => {
  it('keeps the gap between the text and the arrow, so the CTAs don\'t move', () => {
    assert.match(heroCss, /\.hero \.hero-ctas a\.button\.tertiary:is\(:hover, :focus-visible\) \{\s*gap: var\(--space-200\);/);
  });

  it('turns the text and arrow black on light Heroes only', () => {
    const rule = heroCss.split('}').find((block) => block.includes('a.button.tertiary:is(:hover, :focus-visible)')
      && block.includes('color: var(--black-1000)'));
    assert.ok(rule, 'a black hover rule for Default CTAs');
    ['.bg-dark', '.bg-dark-subtle', '.bg-black', '.bg-charcoal-80', '.bg-navy-60', '.bg-charcoal-40', '.bg-brand']
      .forEach((bg) => assert.ok(rule.includes(`${bg},`) || rule.includes(`${bg})`), `not on ${bg}`));
  });
});
