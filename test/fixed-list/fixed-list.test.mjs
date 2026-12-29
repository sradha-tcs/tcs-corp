/*
 * Fixed List (blocks/fixed-list): the List with only its Fixed list source. Its configuration
 * (fixed-list-data.js) and its model against the List's (_fixed-list.json, _list.json):
 * node --test
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FIXED_LIST_TYPE, needsIndex, normalizeFixedConfig } from '../../blocks/fixed-list/fixed-list-data.js';
import { buildCards, normalizeConfig } from '../../blocks/list/list-data.js';
import { PAGES } from '../list/fixtures.mjs';

const repo = new URL('../../', import.meta.url);
const json = (path) => JSON.parse(readFileSync(new URL(path, repo), 'utf8'));
const fixed = json('blocks/fixed-list/_fixed-list.json');
const list = json('blocks/list/_list.json');
const modelOf = (file, id) => file.models.find((m) => m.id === id);
const keyOf = (field) => field.name || field['...'];

describe('Fixed List configuration', () => {
  it('always uses the Fixed list source', () => {
    assert.equal(normalizeFixedConfig().source, 'fixed');
    assert.equal(normalizeFixedConfig({ source: 'tags', tags: 'tcs:topic/ai' }).source, 'fixed');
    assert.equal(normalizeFixedConfig({ source: 'parent' }).source, 'fixed');
  });

  it('has the List configuration otherwise', () => {
    const raw = {
      orderby: 'title', sortorder: 'descending', maxitems: '3', cardstyle: 'panel', desktopcolumns: '3',
    };
    assert.deepEqual(normalizeFixedConfig(raw), normalizeConfig({ ...raw, source: 'fixed' }));
  });

  it('hides or shows a message without items, never fallback items', () => {
    assert.equal(normalizeFixedConfig({ emptybehavior: 'hide' }).emptyBehavior, 'hide');
    assert.equal(normalizeFixedConfig({ emptybehavior: 'message' }).emptyBehavior, 'message');
    assert.equal(normalizeFixedConfig({ emptybehavior: 'fallback' }).emptyBehavior, 'message');
    assert.equal(normalizeFixedConfig().emptyBehavior, 'message');
  });

  it('loads the query index only for items that link to paths', () => {
    assert.equal(needsIndex([{ href: 'https://example.com/a' }]), false);
    assert.equal(needsIndex([{ href: 'https://example.com/a' }, { href: '/en/about' }]), true);
    assert.equal(needsIndex([]), false);
    assert.equal(needsIndex(), false);
  });

  it('builds the cards of its List Items in the authored order with the List code', () => {
    const config = normalizeFixedConfig({ source: 'tags' });
    const items = [
      { href: '/en/insights/cloud-scale' },
      { href: 'https://example.com/x', title: 'External' },
      { href: '/en/insights/agentic-bank', title: 'Agentic override' },
    ];
    const cards = buildCards(config, { pages: PAGES, items, origin: 'https://www.tcs.com' });
    assert.deepEqual(cards.map((card) => card.title), ['Cloud, at scale', 'External', 'Agentic override']);
    assert.ok(cards.every((card) => card.sourceType === 'fixed'));
  });

  it('reports its own component type', () => {
    assert.equal(FIXED_LIST_TYPE, 'tcs-corp/components/fixed-list');
  });
});

describe('Fixed List model', () => {
  const definition = fixed.definitions.find((d) => d.id === 'fixed-list');
  const { template } = definition.plugins.xwalk.page;
  const { fields } = modelOf(fixed, 'fixed-list');

  it('renders as the fixed-list block with List Item children', () => {
    assert.equal(template.name, 'Fixed List');
    assert.equal(template.model, 'fixed-list');
    assert.equal(template.filter, 'fixed-list');
    assert.equal(template['key-value'], true);
    assert.deepEqual(fixed.filters, [{ id: 'fixed-list', components: ['list-item'] }]);
  });

  it('reuses the List Item instead of a copy', () => {
    assert.deepEqual(fixed.definitions.map((d) => d.id), ['fixed-list']);
    assert.deepEqual(fixed.models.map((m) => m.id), ['fixed-list']);
    assert.ok(modelOf(list, 'list-item'), 'the List Item model is the List\'s');
  });

  it('has no source, Child pages, Tagged pages or legacy Pages fields', () => {
    const names = fields.map(keyOf);
    ['source', 'pageItems', 'parentPath', 'parentUseCurrentPage', 'directChildrenOnly', 'childDepth',
      'rootPath', 'tagsUseCurrentPage', 'tags', 'tagMatch', 'includeDescendants', 'maxDepth', 'showCta']
      .forEach((name) => assert.ok(!names.includes(name), name));
    assert.ok(!('source' in template));
    fields.filter((f) => f.condition)
      .forEach((f) => assert.ok(!JSON.stringify(f.condition).includes('"source"'), keyOf(f)));
  });

  it('keeps the other List fields in the same order', () => {
    const names = fields.map(keyOf);
    const fromList = modelOf(list, 'list').fields.map(keyOf).filter((name) => names.includes(name));
    assert.deepEqual(names, fromList);
  });

  it('offers no fallback items when there are no items', () => {
    const empty = fields.find((f) => f.name === 'emptyBehavior');
    assert.deepEqual(empty.options.map((o) => o.value), ['hide', 'message']);
  });

  it('stores the List template values except the source', () => {
    const { source, ...listValues } = list.definitions.find((d) => d.id === 'list').plugins.xwalk.page.template;
    assert.equal(source, 'fixed');
    assert.deepEqual(
      { ...template, name: 'List', model: 'list', filter: 'list' },
      listValues,
    );
  });

  it('is offered in Sections', () => {
    const section = json('component-filters.json').find((f) => f.id === 'section');
    assert.ok(section.components.includes('fixed-list'));
    assert.ok(section.components.includes('list'), 'the List stays offered');
  });
});
