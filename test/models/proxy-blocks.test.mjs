// Proxy blocks of the built-in Title, Text and Image components (KB-D-084): each proxy keeps the
// built-in's fields (same names and types, so in-place editing and the delivered markup stay the
// same), shares the Additional tab of the other blocks, and is offered instead of its built-in.
// node --test
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TEXT_RTE_FILTER } from '../../scripts/editor-support-rte.js';

const read = (file) => JSON.parse(readFileSync(new URL(`../../${file}`, import.meta.url)));
const definitions = read('component-definition.json').groups.flatMap((g) => g.components);
const models = read('component-models.json');
const filters = read('component-filters.json');
const definition = (id) => definitions.find((c) => c.id === id);
const model = (id) => models.find((m) => m.id === id);
const fieldsOf = (id) => model(id)?.fields || [];
const signature = (fields) => fields.filter((f) => f.component !== 'tab').map((f) => `${f.name}:${f.component}`);

const PROXIES = [
  { id: 'title-block', title: 'Title Block', builtIn: 'title' },
  { id: 'text-block', title: 'Text Block', builtIn: 'text' },
  { id: 'image-block', title: 'Image Block', builtIn: 'image' },
];

describe('proxy blocks', () => {
  PROXIES.forEach(({ id, title, builtIn }) => {
    describe(title, () => {
      const def = definition(id);
      const template = def?.plugins.xwalk.page.template;

      it('is a key-value block named by its template (its block class)', () => {
        assert.ok(def, `${id} is defined (npm run build:json)`);
        assert.equal(def.title, title);
        assert.equal(def.plugins.xwalk.page.resourceType, 'core/franklin/components/block/v1/block');
        assert.equal(template.name, title);
        assert.equal(template.model, id);
        assert.equal(template['key-value'], true);
      });

      it('inherits every field of the built-in component', () => {
        const own = signature(fieldsOf(id));
        signature(fieldsOf(builtIn)).forEach((field) => assert.ok(own.includes(field), `${id} has the built-in ${builtIn}'s ${field}`));
      });

      it('has at most three tabs, the last the shared Additional tab', () => {
        const fields = fieldsOf(id);
        const tabs = fields.filter((f) => f.component === 'tab');
        assert.ok(tabs.length <= 3);
        assert.equal(tabs.at(-1).name, 'additionalTab');
        const additional = (m) => signature(m.slice(m.findIndex((f) => f.name === 'additionalTab')));
        assert.deepEqual(additional(fields), additional(fieldsOf('button-block')));
      });

      it('reads no value from a field that would collapse (Text / Title / Type / Alt / MimeType suffixes)', () => {
        const collapsing = fieldsOf(id).map((f) => f.name)
          .filter((name) => /[a-z](Text|Title|Type|Alt|MimeType)$/.test(name));
        // the built-in fields that collapse on purpose: the level into the title, the alt into the image
        assert.deepEqual(collapsing.filter((name) => !['titleType', 'imageAlt'].includes(name)), []);
      });

      it('is offered instead of the built-in component (KB-D-116)', () => {
        ['section', 'columns-container', 'tabs'].forEach((filterId) => {
          const { components } = filters.find((f) => f.id === filterId);
          assert.ok(!components.includes(builtIn), `${filterId} no longer offers ${builtIn}`);
          assert.ok(components.includes(id), `${filterId} offers ${id}`);
        });
      });

      it('keeps the built-in component defined, so the ones authored before stay editable', () => {
        assert.ok(definition(builtIn), `${builtIn} is still defined`);
      });
    });
  });

  it('Text Block uses the Text component\'s rich text toolbar', () => {
    assert.equal(definition('text-block').plugins.xwalk.page.template.filter, TEXT_RTE_FILTER);
    assert.equal(definition('text').plugins.xwalk.page.template.filter, TEXT_RTE_FILTER);
    assert.ok(fieldsOf('text-block').some((f) => f.name === 'text' && f.component === 'richtext'));
  });
});
