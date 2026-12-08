/*
 * The Card style options of the List and Cards dialogs match the styles the card list renders
 * (utils/card-list-config.js): a value added to one and not the other is silently ignored or
 * never offered. node --test
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  CARD_KINDS, CARD_STYLES, CARD_THEMES, IMAGE_KINDS, paintedThemeOf,
} from '../../utils/card-list-config.js';

const json = (file) => JSON.parse(readFileSync(file, 'utf8'));
const fieldsOf = (node) => (Array.isArray(node) ? node.flatMap(fieldsOf) : [node]);
const options = (fields, name) => fields.find((field) => field.name === name)
  ?.options.map((option) => option.value).filter(Boolean);
const modelFields = (file, id) => json(file).models.find((model) => model.id === id).fields;

describe('Card style options', () => {
  it('the List and Cards Card style (models/_card-list.json) offers every CARD_STYLES value', () => {
    const shared = fieldsOf(Object.values(json('models/_card-list.json').fields));
    assert.deepEqual(options(shared, 'cardStyle'), CARD_STYLES);
  });

  it('a List Item and a Card offer every CARD_KINDS value (no Mixed: they are one card)', () => {
    assert.deepEqual(options(modelFields('blocks/list/_list.json', 'list-item'), 'kind'), CARD_KINDS);
    assert.deepEqual(options(modelFields('blocks/cards/_cards.json', 'card'), 'kind'), CARD_KINDS);
  });

  it('the List Item and Card rows recognise every CARD_KINDS value (list.js, cards.js)', () => {
    ['blocks/list/list.js', 'blocks/cards/cards.js'].forEach((file) => {
      const [, values] = readFileSync(file, 'utf8').match(/kind: \(cell\) => \/\^\(([^)]+)\)\$\/i/) || [];
      assert.deepEqual(values?.split('|'), CARD_KINDS, `${file} kind matcher`);
    });
  });
});

describe('Card colour on every card style (paintedThemeOf, KB-D-109)', () => {
  const solid = CARD_THEMES.filter((theme) => theme !== 'image');

  it('paints image and half image cards in every solid colour, as text cards', () => {
    CARD_KINDS.forEach((kind) => {
      solid.forEach((theme) => {
        assert.equal(paintedThemeOf({ theme }, '', kind), theme, `${kind} ${theme}`);
      });
    });
  });

  it('follows the Card colour precedence: the card, else the list, else the page', () => {
    assert.equal(paintedThemeOf({ theme: 'navy' }, 'dark', 'image'), 'navy');
    assert.equal(paintedThemeOf({}, 'dark', 'image'), 'dark');
    assert.equal(paintedThemeOf({ pageTheme: 'grey' }, '', 'half-image'), 'grey');
    assert.equal(paintedThemeOf({}, '', 'image'), '');
  });

  it('leaves Image background out on cards that show their own image', () => {
    IMAGE_KINDS.forEach((kind) => assert.equal(paintedThemeOf({ theme: 'image' }, '', kind), ''));
    assert.equal(paintedThemeOf({}, 'image', 'image'), '');
    assert.equal(paintedThemeOf({ theme: 'image' }, '', 'panel'), 'image');
  });

  it('skips unknown colours', () => {
    assert.equal(paintedThemeOf({ theme: 'purple' }, '', 'image'), '');
  });
});
