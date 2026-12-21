// Text Block items (a Text Block added inside the Teaser, KB-D-117): node --test
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  TEXT_BLOCK_ITEM_FIELDS, TEXT_BLOCK_ITEM_LAYOUT, isTextBlockItemRow, textBlockItemClasses,
} from '../../utils/text-block-item.js';
import modelLayout from '../model-layout.mjs';

const row = (cells) => ({ children: { length: cells } });

describe('Text Block items', () => {
  it('the layout is the Teaser item model as AEM renders it', () => {
    assert.deepEqual(modelLayout('blocks/teaser/_teaser.json', 'teaser-text-block'), TEXT_BLOCK_ITEM_LAYOUT);
  });

  it('repeats the Text Block\'s Content and Style options', () => {
    const textBlock = modelLayout('blocks/text-block/_text-block.json', 'text-block');
    // the Text Block's own rows: its rich text fields (the Style tab arrives as classes)
    ['text', 'textSecondary'].forEach((field) => assert.ok(textBlock.includes(field)));
    assert.deepEqual(TEXT_BLOCK_ITEM_FIELDS.slice(0, 2), ['text', 'textSecondary']);
  });

  it('tells Text Block rows from the Teaser\'s Link (5 cells) and Stat (3 cells) rows', () => {
    assert.equal(isTextBlockItemRow(row(TEXT_BLOCK_ITEM_LAYOUT.length)), true);
    assert.equal(isTextBlockItemRow(row(TEXT_BLOCK_ITEM_FIELDS.length)), true);
    [1, 2, 3, 5].forEach((cells) => assert.equal(isTextBlockItemRow(row(cells)), false));
  });

  it('turns the Style values into the Text Block classes', () => {
    assert.deepEqual(textBlockItemClasses({
      textAnimation: 'true',
      secondTextColor: 'second-text-gray',
      textSize: 'size-large',
      textAlign: 'align-center',
      textWidth: 'width-fixed-824',
      textColumns: 'columns-2',
    }), ['textanimation', 'second-text-gray', 'size-large', 'align-center', 'width-fixed-824', 'columns-2']);
  });

  it('leaves out empty, off and unknown values', () => {
    assert.deepEqual(textBlockItemClasses({
      textAnimation: 'false', textSize: '', textAlign: 'middle', textWidth: 'width-90',
    }), []);
  });

  it('offers the same Style values as the Text Block', async () => {
    const { default: fs } = await import('node:fs');
    const json = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
    const own = json('blocks/text-block/_text-block.json').models.find((m) => m.id === 'text-block').fields;
    const item = json('blocks/teaser/_teaser.json').models.find((m) => m.id === 'teaser-text-block').fields;
    const values = (fields, name) => (fields.find((f) => f.name === name)?.options || []).map((o) => o.value);
    [['classes_secondtextcolor', 'secondTextColor'], ['classes_textsize', 'textSize'], ['classes_textalign', 'textAlign'],
      ['classes_textwidth', 'textWidth'], ['classes_textcolumns', 'textColumns']].forEach(([a, b]) => {
      assert.deepEqual(values(item, b), values(own, a), b);
    });
  });
});
