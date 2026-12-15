/*
 * Page property JSON-LD (structured data) (models/_page.json, AI crawlability audit B.14,
 * KB-D-122): the aem.live special metadata `json-ld`, which Edge Delivery renders server side as
 * <script type="application/ld+json">; optional, no default, no block code reads it. npm test
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const root = new URL('../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const page = JSON.parse(read('models/_page.json')).models.find(({ id }) => id === 'page-metadata');
const generated = JSON.parse(read('component-models.json')).find(({ id }) => id === 'page-metadata');

describe('Page property JSON-LD', () => {
  it('is an optional text field named json-ld, after Keywords, without a default', () => {
    const names = page.fields.map(({ name }) => name);
    assert.equal(names.indexOf('json-ld'), names.indexOf('keywords') + 1);
    const field = page.fields.find(({ name }) => name === 'json-ld');
    assert.equal(field.component, 'text');
    assert.equal(field.label, 'JSON-LD (structured data)');
    assert.equal(field.value, undefined, 'no sample content');
    assert.equal(field.required, undefined);
  });

  it('is in the generated component-models.json', () => {
    assert.ok(generated.fields.some(({ name }) => name === 'json-ld'));
  });

  it('is rendered by Edge Delivery, not by block code (server-delivered, KB-D-122)', () => {
    const video = read('blocks/video/video.js');
    assert.doesNotMatch(video, /ld\+json|json-ld/i, 'the Video block adds no JSON-LD in the browser');
  });
});
