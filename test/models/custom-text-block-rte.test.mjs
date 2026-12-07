// The Custom Text Block's rich text toolbar (blocks/custom-text-block/_custom-text-block.json):
// its own filter, the Text's toolbar plus table, named by the block's template and its Text part
// items' (no alignment tool: Edge Delivery doesn't publish its style attribute, the Text parts
// have their own Alignment); the Text's shared filter keeps neither
// (test/models/text-rte-filter.test.mjs). node --test
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (file) => JSON.parse(readFileSync(new URL(`../../${file}`, import.meta.url)));
const definition = read('component-definition.json').groups.flatMap((g) => g.components)
  .find((c) => c.id === 'custom-text-block');
const filters = read('component-filters.json');
const own = filters.find((f) => f.id === 'custom-text-block-richtext');
const shared = filters.find((f) => f.id === 'richtext');
const part = read('component-definition.json').groups.flatMap((g) => g.components)
  .find((c) => c.id === 'custom-text-block-part');
const partModel = read('component-models.json').find((m) => m.id === 'custom-text-block-part');

describe('Custom Text Block RTE filter', () => {
  it('is the filter the block template names (npm run build:json was run)', () => {
    assert.equal(definition.plugins.xwalk.page.template.filter, 'custom-text-block-richtext');
    assert.ok(own?.rte?.toolbar && own.rte.actions);
  });

  it('offers the table tool, not the alignment tool (not published)', () => {
    const { toolbar, actions } = own.rte;
    assert.ok(!('alignment' in toolbar));
    assert.ok(toolbar.insert.includes('table') && actions.table);
    const { sections, ...groups } = toolbar;
    assert.deepEqual([...sections].sort(), Object.keys(groups).sort(), 'every group in sections, once');
  });

  it('lets authors add Text parts with the same toolbar and their own alignment', () => {
    assert.ok(own.components.includes('custom-text-block-part'));
    const { template } = part.plugins.xwalk.page;
    assert.equal(part.plugins.xwalk.page.resourceType, 'core/franklin/components/block/v1/block/item');
    assert.equal(template.filter, 'custom-text-block-richtext');
    assert.equal(template.model, 'custom-text-block-part');
    // a tab first: a key-value block's item has 1 or 3+ cells (utils/cells.js KEY_VALUE_ITEM)
    assert.deepEqual(partModel.fields.map((f) => f.component), ['tab', 'richtext', 'select']);
    const alignment = partModel.fields.find((f) => f.name === 'alignment');
    assert.deepEqual(alignment.options.map((o) => o.value), ['', 'left', 'center', 'right', 'justify']);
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
