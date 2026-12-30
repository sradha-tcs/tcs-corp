/**
 * Server-rendered blocks (KB-D-125): the rows an edge function keeps in data-block-rows while it
 * renders a Tagged List's cards for crawlers (utils/cells.js parseServerRows); anything else
 * leaves the block as delivered.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SERVER_ROWS_ATTRIBUTE, parseServerRows } from '../../utils/cells.js';

test('the rows of a server-rendered block are [name, value HTML] pairs', () => {
  const rows = [
    ['title', '<h2 id="tagged-list">Tagged List</h2>'],
    ['rootPath', '<a href="/language-master/en/dummy-pages">/content/tcs-corp/language-master/en/dummy-pages</a>'],
    ['tags', '<ul><li>tcs-corp:service/ai</li></ul>'],
    ['maxItems', '4'],
  ];
  assert.deepEqual(parseServerRows(JSON.stringify(rows)), rows);
  assert.equal(SERVER_ROWS_ATTRIBUTE, 'data-block-rows');
});

test('missing, malformed or oversized rows leave the block as delivered', () => {
  [null, '', 'not json', '{}', '[]', '[["only one cell"]]', '[["a", 1]]', '[["a","b","c"]]',
    JSON.stringify(Array.from({ length: 201 }, () => ['a', 'b']))].forEach((value) => {
    assert.equal(parseServerRows(value), null, String(value).slice(0, 30));
  });
});
