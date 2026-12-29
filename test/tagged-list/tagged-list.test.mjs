// Tagged List (blocks/tagged-list, KB-D-123): the List's Tagged pages source as a block of its
// own. Its dialog is the List's without the other sources and List Items (same field names and
// types, so the List's code reads them), it has no children and it lists what a List with the
// source Tagged pages lists (blocks/list/list-data.js).
// node --test
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildCards, normalizeConfig } from '../../blocks/list/list-data.js';
import { PAGES } from '../list/fixtures.mjs';

const read = (file) => JSON.parse(readFileSync(new URL(`../../${file}`, import.meta.url)));
const definitions = read('component-definition.json').groups.flatMap((g) => g.components);
const models = read('component-models.json');
const filters = read('component-filters.json');
const fieldsOf = (id) => models.find((m) => m.id === id)?.fields || [];
const named = (fields) => new Map(fields.filter((f) => f.name && f.component !== 'tab')
  .map((f) => [f.name, f]));

// the List's fields of its other sources, its List Items and its Child pages call to action
const LIST_ONLY = ['source', 'pageItems', 'parentPath', 'parentUseCurrentPage',
  'directChildrenOnly', 'childDepth', 'showCta'];
const TAG_FIELDS = ['rootPath', 'tagsUseCurrentPage', 'tags', 'tagMatch', 'includeDescendants',
  'maxDepth'];

describe('Tagged List', () => {
  const list = named(fieldsOf('list'));
  const tagged = named(fieldsOf('tagged-list'));

  it('is a key-value block named Tagged List, without children or a source', () => {
    const def = definitions.find((c) => c.id === 'tagged-list');
    const template = def?.plugins.xwalk.page.template;
    assert.equal(def?.title, 'Tagged List');
    assert.equal(template.name, 'Tagged List');
    assert.equal(template.model, 'tagged-list');
    assert.equal(template['key-value'], true);
    assert.equal(template.filter, undefined);
    assert.equal(template.source, undefined);
    assert.ok(!filters.some((f) => f.id === 'tagged-list'));
  });

  it('is offered in sections, next to the List', () => {
    const section = filters.find((f) => f.id === 'section')?.components || [];
    assert.ok(section.includes('tagged-list'));
    assert.ok(section.includes('list'));
  });

  it('has the List\'s fields without the other sources and List Items', () => {
    const expected = [...list.keys()].filter((name) => !LIST_ONLY.includes(name));
    assert.deepEqual([...tagged.keys()], expected);
    tagged.forEach((field, name) => {
      assert.equal(field.component, list.get(name).component, name);
      assert.equal(field.valueType, list.get(name).valueType, name);
    });
  });

  it('shows the tag fields without a List source condition', () => {
    TAG_FIELDS.forEach((name) => {
      assert.ok(tagged.has(name), name);
      assert.ok(!JSON.stringify(tagged.get(name).condition || {}).includes('"source"'), name);
    });
  });

  it('has no Fallback when there are no items (it has no List Items)', () => {
    const values = tagged.get('emptyBehavior').options.map((o) => o.value);
    assert.deepEqual(values, ['hide', 'message']);
  });

  it('ends with the Additional tab of the other blocks', () => {
    const fields = fieldsOf('tagged-list');
    const tab = fields.findIndex((f) => f.name === 'additionalTab');
    assert.ok(tab > 0);
    assert.ok(fields.slice(tab + 1).every((f) => f.name.startsWith('classes_')));
    assert.ok(fields.slice(tab + 1).some((f) => f.name === 'classes_animation'));
  });

  it('lists what a List with the source Tagged pages lists', () => {
    const raw = { rootpath: '/en/insights', tags: 'tcs:topic/ai', orderby: 'title' };
    const data = { pages: PAGES, currentPath: '/en/insights/agentic-bank' };
    const cards = buildCards(normalizeConfig({ ...raw, source: 'tags' }), data);
    assert.ok(cards.length > 0);
    assert.ok(cards.every((card) => card.sourceType === 'tags'));
    assert.ok(!cards.some((card) => card.sourcePath === '/en/insights/agentic-bank'));
  });
});
