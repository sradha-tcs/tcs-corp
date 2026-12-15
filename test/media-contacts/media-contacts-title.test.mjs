/*
 * Media Contacts Title (AI crawlability audit B.17, KB-D-123): required, so the heading is
 * authored and in the delivered HTML; Title Type H2 by default; the placeholder heading stays as
 * the fallback for blocks authored before. npm test
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const root = new URL('../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const json = JSON.parse(read('blocks/media-contacts/_media-contacts.json'));
const model = json.models.find(({ id }) => id === 'media-contacts');
const field = (name) => model.fields.find((f) => f.name === name);

describe('Media Contacts Title', () => {
  it('is required, with Title Type H2 by default', () => {
    assert.equal(field('title').required, true);
    assert.equal(field('titleType').value, 'h2');
    const { template } = json.definitions.find(({ id }) => id === 'media-contacts').plugins.xwalk.page;
    assert.equal(template.titleType, 'h2');
    assert.equal(template.title, undefined, 'no sample title');
  });

  it('is required in the generated component-models.json', () => {
    const generated = JSON.parse(read('component-models.json')).find(({ id }) => id === 'media-contacts');
    assert.equal(generated.fields.find(({ name }) => name === 'title').required, true);
  });

  it('keeps the authored heading and the placeholder fallback for blocks authored before', () => {
    const js = read('blocks/media-contacts/media-contacts.js');
    assert.match(js, /buildHeading\(props\.title, props\.titletype, 'media-contacts-title'\)/);
    assert.match(js, /t\('mediaContacts', 'Media contacts'\)/);
  });
});
