/* Unit tests of the Child Pages List block's pure parts (blocks/child-pages-list): run with npm test */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  BLOCK_NAME, EDGE_ATTRIBUTE, cardsFromItems, childPagesRaw, isEdgeRendered, scrollDataset,
  scrollOptionsOf,
} from '../../blocks/child-pages-list/child-pages-list-config.js';
import { buildCards, normalizeConfig } from '../../blocks/list/list-data.js';

const json = (path) => JSON.parse(readFileSync(new URL(`../../${path}`, import.meta.url)));
const element = (attributes = {}) => ({ getAttribute: (name) => attributes[name] ?? null });

describe('child pages list: Edge-rendered markup', () => {
  it('is recognised by data-edge-rendered="child-pages-list" only', () => {
    assert.equal(EDGE_ATTRIBUTE, 'data-edge-rendered');
    assert.equal(isEdgeRendered(element({ 'data-edge-rendered': BLOCK_NAME })), true);
    assert.equal(isEdgeRendered(element({ 'data-edge-rendered': 'list' })), false);
    assert.equal(isEdgeRendered(element({ 'data-edge-rendered': '' })), false);
    assert.equal(isEdgeRendered(element()), false);
    assert.equal(isEdgeRendered(null), false);
  });
});

describe('child pages list: configuration', () => {
  it('always uses the List source Child pages, whatever is authored', () => {
    assert.equal(childPagesRaw({}).source, 'parent');
    assert.equal(childPagesRaw({ source: 'fixed' }).source, 'parent');
    assert.equal(normalizeConfig(childPagesRaw({ parentpath: '/en/services' })).source, 'parent');
  });
  it('reads Fallback (List Items, not in this block) as Message', () => {
    assert.equal(childPagesRaw({ emptybehavior: 'fallback' }).emptybehavior, 'message');
    assert.equal(childPagesRaw({ emptybehavior: 'hide' }).emptybehavior, 'hide');
    assert.equal(normalizeConfig(childPagesRaw({ emptybehavior: 'Fallback' })).emptyBehavior, 'message');
  });
  it('lists the child pages with the List rules (depth, current page, hidden pages)', () => {
    // pages as getPages() returns them: the index row in `row`
    const page = (path, title, row = {}) => ({ path, title, row: { path, title, ...row } });
    const pages = [
      page('/en/services', 'Services'),
      page('/en/services/cloud', 'Cloud'),
      page('/en/services/cloud/migration', 'Migration'),
      page('/en/services/ai', 'AI', { hideInNav: 'yes' }),
      page('/en/insights/x', 'X'),
    ];
    const titles = (raw, currentPath = '') => buildCards(normalizeConfig(childPagesRaw(raw)), { pages, currentPath })
      .map((card) => card.title);
    assert.deepEqual(titles({ parentpath: '/en/services' }), ['Cloud']);
    assert.deepEqual(titles({ parentpath: '/en/services', directchildrenonly: 'false', childdepth: '2' }), ['Cloud', 'Migration']);
    assert.deepEqual(titles({}, '/en/services'), ['Cloud']);
    assert.deepEqual(titles({ parentusecurrentpage: 'false' }, '/en/services'), []);
  });
});

describe('child pages list: scroller options in the markup', () => {
  it('round-trips the List scroll options through data-scroll-* attributes', () => {
    const config = {
      step: 'viewport', loop: true, drag: false, keyboard: false, initialIndex: 3,
    };
    assert.deepEqual(scrollOptionsOf(scrollDataset(config)), config);
  });
  it('defaults missing or invalid attributes to the List defaults', () => {
    assert.deepEqual(scrollOptionsOf({}), {
      step: 'one-card', loop: false, drag: true, keyboard: true, initialIndex: 0,
    });
    assert.deepEqual(scrollOptionsOf({ scrollStep: 'page', scrollInitialIndex: '-2', scrollLoop: 'yes' }), {
      step: 'one-card', loop: false, drag: true, keyboard: true, initialIndex: 0,
    });
    assert.equal(scrollOptionsOf({ scrollInitialIndex: '999' }).initialIndex, 200);
  });
});

describe('child pages list: data layer from Edge-rendered cards', () => {
  it('keeps the cards with an id, in position order', () => {
    const cards = cardsFromItems([
      { id: 'b', position: 2, title: 'Two', url: '/en/b' },
      { id: '', position: 3, title: 'No id' },
      { id: 'a', position: 1, title: 'One', dateISO: '2026-12-01' },
    ]);
    assert.deepEqual(cards.map((card) => card.id), ['a', 'b']);
    assert.equal(cards[0].dateISO, '2026-12-01');
    assert.equal(cards[1].url, '/en/b');
    assert.equal(cards[0].description, '');
  });
});

describe('child pages list: authoring model', () => {
  const models = json('component-models.json');
  const model = models.find((m) => m.id === BLOCK_NAME);
  const list = models.find((m) => m.id === 'list');
  it('has the List Child pages fields, not its other sources', () => {
    const names = model.fields.map((f) => f.name);
    ['parentPath', 'parentUseCurrentPage', 'directChildrenOnly', 'childDepth', 'orderBy', 'sortOrder', 'maxItems', 'emptyBehavior']
      .forEach((name) => assert.ok(names.includes(name), name));
    ['source', 'pageItems', 'rootPath', 'tags', 'tagMatch', 'includeDescendants', 'maxDepth']
      .forEach((name) => assert.ok(!names.includes(name), name));
    assert.ok(!JSON.stringify(model.fields.map((f) => f.condition || '')).includes('"source"'));
    assert.deepEqual(model.fields.filter((f) => f.component === 'tab').map((f) => f.label), ['Content', 'Display', 'Additional']);
  });
  it('keeps the List field definitions for the shared fields', () => {
    const byName = (m) => new Map(m.fields.filter((f) => f.name).map((f) => [f.name, f]));
    const own = byName(model);
    const theirs = byName(list);
    ['parentPath', 'cardStyle', 'desktopMode', 'tabletMode', 'mobileMode', 'showDescription', 'classes_animation']
      .forEach((name) => assert.deepEqual(own.get(name).options, theirs.get(name).options, name));
    assert.deepEqual(own.get('childDepth').condition, { '===': [{ var: 'directChildrenOnly' }, false] });
    assert.deepEqual(own.get('emptyBehavior').options.map((o) => o.value), ['hide', 'message']);
  });
  it('is offered where the List is, without children', () => {
    const filters = json('component-filters.json');
    ['section', 'columns-container', 'tabs'].forEach((id) => {
      assert.ok(filters.find((f) => f.id === id).components.includes(BLOCK_NAME), id);
    });
    const definition = json('component-definition.json').groups.flatMap((g) => g.components).find((c) => c.id === BLOCK_NAME);
    assert.equal(definition.plugins.xwalk.page.template.name, 'Child Pages List');
    assert.equal(definition.plugins.xwalk.page.template.filter, undefined);
    assert.equal(definition.plugins.xwalk.page.template.source, undefined);
  });
});
