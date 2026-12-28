// Text Block Colour (KB-D-123): the RTE's Inline code marks the words (Edge Delivery publishes no
// inline colour), a Style tab select colours them through a block class; Underline stays an
// underline. node --test
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
const model = JSON.parse(read('component-models.json')).find((m) => m.id === 'text-block');
const filters = JSON.parse(read('component-filters.json'));
const css = read('blocks/text-block/text-block.css');

const field = model.fields.find((f) => f.name === 'classes_markcolor');
const colours = field.options.map((o) => o.value).filter(Boolean);
/** the rules of the Colour option (each targets inline code) */
const markRules = css.match(/[^{}]*\.mark-[a-z]+[^{]*\{[^}]*\}/g) || [];

describe('Text Block Colour', () => {
  it('is a block class select named Colour on the Style tab (npm run build:json was run)', () => {
    assert.equal(field.component, 'select');
    assert.equal(field.label, 'Colour');
    const tabs = model.fields.filter((f) => f.component === 'tab');
    const tabOf = (f) => tabs.filter((t) => model.fields.indexOf(t) < model.fields.indexOf(f)).pop();
    assert.equal(tabOf(field).name, 'styleTab');
  });

  it('defaults to None, so Text Blocks authored before are unchanged', () => {
    assert.equal(field.value, '');
    assert.equal(field.options.find((o) => o.value === '').name, 'None');
  });

  it('offers Blue, Gray and Green, each colouring inline code (not a code block)', () => {
    assert.deepEqual(colours, ['mark-blue', 'mark-gray', 'mark-green']);
    colours.forEach((c) => assert.match(css, new RegExp(`\\.text-block\\.${c} \\.text-block-content :not\\(pre\\) > code \\{`), c));
  });

  it('leaves Underline a normal underline', () => {
    assert.ok(markRules.length);
    markRules.forEach((rule) => {
      assert.doesNotMatch(rule.split('{')[0], /(^|[\s>,(])u([\s,{)]|$)/, `no <u> selector: ${rule}`);
      assert.doesNotMatch(rule, /text-decoration/, rule);
    });
  });

  it('colours with semantic tokens, never a hard-coded colour', () => {
    markRules.forEach((rule) => {
      const colour = rule.match(/(?<![-\w])color:\s*([^;]+);/);
      if (colour) assert.match(colour[1], /^var\(--color-/, rule);
    });
  });

  it('has the Text as its only rich text: Highlighted Text and its colour are removed', () => {
    const names = model.fields.map((f) => f.name);
    assert.deepEqual(model.fields.filter((f) => f.component === 'richtext').map((f) => f.name), ['text']);
    assert.ok(!names.includes('textSecondary') && !names.includes('classes_secondtextcolor'));
    assert.doesNotMatch(css, /second-text/);
  });

  it('relies on the toolbar Inline code, whose <code> Edge Delivery publishes; Underline stays', () => {
    const { toolbar } = filters.find((f) => f.id === 'richtext').rte;
    assert.ok(toolbar.format.includes('code_inline'));
    assert.ok(toolbar.format.includes('underline'));
    assert.ok(!toolbar.format.includes('text_color'), 'no inline colour tool (not published)');
  });
});
