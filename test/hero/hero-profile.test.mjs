/*
 * Hero Variation Profile Hero dialog (blocks/hero/_hero.json): its own Avatar image, Avatar image
 * alt text, Name (with a hidden heading level) and Role fields, shown only for it, and the fields
 * they replace hidden for it. npm test
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const json = JSON.parse(readFileSync(new URL('../../blocks/hero/_hero.json', import.meta.url), 'utf8'));
const model = json.models.find(({ id }) => id === 'hero');
const field = (name) => model.fields.find((f) => f.name === name);
const PROFILE = 'variation-profile-hero';
const only = { '===': [{ var: 'classes_variation' }, PROFILE] };
const shownFor = (condition, variation) => JSON.stringify(condition || '').includes(variation);

describe('Hero Profile Hero fields', () => {
  it('has Avatar image, Avatar image alt text, Name, Name size and Role only for Profile Hero', () => {
    [['avatar', 'Avatar image'], ['avatarAlt', 'Avatar image alt text'], ['content_name', 'Name'],
      ['classes_namesize', 'Name size'], ['content_role', 'Role']].forEach(([name, label]) => {
      assert.equal(field(name)?.label, label, `${name} label`);
      assert.deepEqual(field(name).condition, only, `${name} only for Profile Hero`);
    });
  });

  it('hides the fields they replace in Profile Hero', () => {
    ['image', 'imageAlt', 'content_title', 'classes_titlesize'].forEach((name) => {
      const { condition } = field(name);
      assert.ok(shownFor(condition, PROFILE), `${name} has a Profile Hero condition`);
      assert.ok(!JSON.stringify(condition).includes('"==="'), `${name} is hidden (not shown) for it`);
    });
  });

  it('makes the Name a heading: Name heading level shown in Profile Hero (KB-D-120), h1 for new Heroes', () => {
    assert.deepEqual(field('content_nameType').condition, only);
    assert.equal(field('content_nameType').value, 'h1');
    const { template } = json.definitions.find(({ id }) => id === 'hero').plugins.xwalk.page;
    assert.equal(template.content_nameType, 'h1');
  });
});
