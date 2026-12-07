// The Custom Text Block's rich text toolbar (blocks/custom-text-block/_custom-text-block.json):
// its own filter, the Text's toolbar plus alignment and table, named by the block's template; the
// Text's shared filter keeps neither (test/models/text-rte-filter.test.mjs). node --test
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (file) => JSON.parse(readFileSync(new URL(`../../${file}`, import.meta.url)));
const definition = read('component-definition.json').groups.flatMap((g) => g.components)
  .find((c) => c.id === 'custom-text-block');
const filters = read('component-filters.json');
const own = filters.find((f) => f.id === 'custom-text-block-richtext');
const shared = filters.find((f) => f.id === 'richtext');

describe('Custom Text Block RTE filter', () => {
  it('is the filter the block template names (npm run build:json was run)', () => {
    assert.equal(definition.plugins.xwalk.page.template.filter, 'custom-text-block-richtext');
    assert.ok(own?.rte?.toolbar && own.rte.actions);
  });

  it('offers the alignment and table tools', () => {
    const { toolbar, actions } = own.rte;
    assert.deepEqual(toolbar.alignment, ['left', 'center', 'right', 'justify']);
    assert.ok(toolbar.insert.includes('table') && actions.table);
    const { sections, ...groups } = toolbar;
    assert.deepEqual([...sections].sort(), Object.keys(groups).sort(), 'every group in sections, once');
  });

  it('has no Alignment of its own that would override the text alignment', () => {
    const model = read('component-models.json').find((m) => m.id === 'custom-text-block');
    assert.ok(!model.fields.some((f) => /align/i.test(f.name)));
  });

  it('keeps every tool of the Text toolbar', () => {
    Object.entries(shared.rte.toolbar).forEach(([group, tools]) => {
      tools.forEach((tool) => assert.ok(own.rte.toolbar[group].includes(tool), `${group}: ${tool}`));
    });
  });

  it('leaves the Text toolbar without alignment and table', () => {
    assert.ok(!('alignment' in shared.rte.toolbar));
    assert.ok(!shared.rte.toolbar.insert.includes('table'));
  });
});
