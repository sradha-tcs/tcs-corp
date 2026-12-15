/*
 * Table List headings (AI crawlability audit B.16, KB-D-121): the block heading and the item
 * titles are the authored heading elements, moved by buildHeading (not rebuilt from their text),
 * and new items get a Title heading level (titleType, collapses into Title). npm test
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const root = new URL('../../', import.meta.url);
const json = JSON.parse(readFileSync(new URL('blocks/table-list/_table-list.json', root), 'utf8'));
const js = readFileSync(new URL('blocks/table-list/table-list.js', root), 'utf8');
const item = json.models.find(({ id }) => id === 'table-list-card');
const field = (name) => item.fields.find((f) => f.name === name);

describe('Table List headings', () => {
  it('has Title heading level on the item, right after Title: H2 to H5, H3 by default', () => {
    const names = item.fields.map(({ name }) => name);
    assert.equal(names.indexOf('titleType'), names.indexOf('title') + 1);
    const level = field('titleType');
    assert.equal(level.label, 'Title heading level');
    assert.equal(level.component, 'select');
    assert.deepEqual(level.options.map(({ value }) => value), ['h2', 'h3', 'h4', 'h5']);
    assert.equal(level.value, 'h3');
    assert.equal(level.condition, undefined, 'shown for every item');
  });

  it('stores H3 for new items (template), no sample title', () => {
    const { template } = json.definitions.find(({ id }) => id === 'table-list-card').plugins.xwalk.page;
    assert.equal(template.titleType, 'h3');
    assert.equal(template.title, undefined);
  });

  it('moves the authored block heading and item titles with buildHeading', () => {
    assert.match(js, /import \{ buildHeading \} from '\.\.\/\.\.\/decorators\/heading-decorator\.js';/);
    assert.match(js, /buildHeading\(config\.headingCell, null, 'table-list-heading', config\.headingType\)/);
    assert.match(js, /buildHeading\(titleCell, null, 'table-list-title', config\.itemHeadingType\)/);
  });

  it('names the item link by the title read before it is moved', () => {
    const read = js.indexOf('const titleText = textOf(titleCell)');
    const moved = js.indexOf('buildHeading(titleCell');
    assert.ok(read > -1 && read < moved, 'titleText read before buildHeading moves the title');
    assert.match(js, /const name = titleText \|\|/);
  });
});
