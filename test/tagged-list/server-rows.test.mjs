/**
 * Server-rendered blocks (KB-D-125): the rows an edge function keeps in data-block-rows while it
 * renders a Tagged List's or List's cards for crawlers (utils/cells.js parseServerRows); anything else
 * leaves the block as delivered.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SERVER_ROWS_ATTRIBUTE, parseServerRows } from '../../utils/cells.js';

test('the rows of a server-rendered block are rows of cell HTML', () => {
  const rows = [
    ['title', '<h2 id="tagged-list">Tagged List</h2>'],
    ['', '<a href="/en/about">/en/about</a>', 'false', '', '', 'About us', 'Who we are'],
    ['rootPath', '<a href="/language-master/en/dummy-pages">/content/tcs-corp/language-master/en/dummy-pages</a>'],
    ['tags', '<ul><li>tcs-corp:service/ai</li></ul>'],
    ['maxItems', '4'],
  ];
  assert.deepEqual(parseServerRows(JSON.stringify(rows)), rows);
  assert.equal(SERVER_ROWS_ATTRIBUTE, 'data-block-rows');
});

test('missing, malformed or oversized rows leave the block as delivered', () => {
  [null, '', 'not json', '{}', '[]', '[[]]', '[["a", 1]]', '["a"]',
    JSON.stringify(Array.from({ length: 201 }, () => ['a', 'b'])),
    JSON.stringify([Array.from({ length: 61 }, () => '')])].forEach((value) => {
    assert.equal(parseServerRows(value), null, String(value).slice(0, 30));
  });
});
