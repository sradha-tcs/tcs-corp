/**
 * The Tagged List edge function (KB-D-124): where its address is used (utils/query-index.js
 * taggedPagesEndpoint) and which answers are taken (pagesOfTaggedAnswer); anything else reads
 * the query index.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  TAGGED_PAGES_API, pagesOfTaggedAnswer, taggedPagesEndpoint, taggedPagesTimeout,
} from '../../utils/query-index.js';

test('the production domain uses the function only when the page switches it on', () => {
  const page = { hostname: 'www.example.com', pathname: '/en/insights' };
  assert.equal(taggedPagesEndpoint(page), '');
  assert.equal(taggedPagesEndpoint({ ...page, setting: 'off' }), '');
  ['on', 'yes', 'true', 'ON'].forEach((setting) => {
    assert.equal(taggedPagesEndpoint({ ...page, setting }), TAGGED_PAGES_API);
  });
  assert.equal(TAGGED_PAGES_API, '/api/tagged-list');
});

test('Edge Delivery hosts and AEM author never use the function', () => {
  [
    'main--tcs-corp--sradha-tcs.aem.page',
    'main--tcs-corp--sradha-tcs.aem.live',
    'list-tags--tcs-corp--sradha-tcs.hlx.page',
    'author-p1-e2.adobeaemcloud.com',
  ].forEach((hostname) => {
    assert.equal(taggedPagesEndpoint({ hostname, setting: 'on' }), '', hostname);
  });
  assert.equal(taggedPagesEndpoint({
    hostname: 'www.example.com', pathname: '/content/tcs-corp/us/en.html', setting: 'on',
  }), '');
});

test('localhost calls the locally served function only when the query string asks', () => {
  const local = { hostname: 'localhost', setting: 'on' };
  assert.equal(taggedPagesEndpoint(local), '', 'the metadata alone does not switch it on locally');
  assert.equal(
    taggedPagesEndpoint({ ...local, search: '?tagged-list-api=local' }),
    'http://127.0.0.1:7676/api/tagged-list',
  );
  assert.equal(
    taggedPagesEndpoint({ hostname: '127.0.0.1', search: '?tagged-list-api=7777' }),
    'http://127.0.0.1:7777/api/tagged-list',
  );
  ['?tagged-list-api=evil.example.com', '?tagged-list-api=99999', '?tagged-list-api=0',
    '?tagged-list-api=//evil'].forEach((search) => {
    assert.equal(taggedPagesEndpoint({ hostname: 'localhost', search }), '', search);
  });
});

test('a complete answer becomes index pages below the root', () => {
  const pages = pagesOfTaggedAnswer({
    total: 3,
    data: [
      { path: '/en/a', title: 'A', tags: [], cqTags: 'tcs-corp:industry/banking, tcs-corp:service/cloud' },
      { path: '/de-de/b', title: 'B' },
      { title: 'no path' },
    ],
  }, '/en');
  assert.equal(pages.length, 1);
  assert.equal(pages[0].path, '/en/a');
  assert.deepEqual(pages[0].tags, ['tcs-corp:industry/banking', 'tcs-corp:service/cloud']);
  assert.deepEqual(pages[0].row.tags, pages[0].tags, 'the tags column the List matches on');
});

test('cut, empty or malformed answers fall back to the index', () => {
  assert.equal(pagesOfTaggedAnswer({ total: 5, data: [{ path: '/en/a' }] }, '/en'), null);
  assert.equal(pagesOfTaggedAnswer({ error: 'Unknown root' }, '/en'), null);
  assert.equal(pagesOfTaggedAnswer(null, '/en'), null);
  assert.deepEqual(pagesOfTaggedAnswer({ total: 0, data: [] }, '/en'), []);
});

test('a function on this computer gets longer to answer than the production one', () => {
  assert.equal(taggedPagesTimeout('http://127.0.0.1:7676/api/tagged-list'), 15000);
  assert.equal(taggedPagesTimeout('/api/tagged-list'), 3000);
  assert.equal(taggedPagesTimeout('http://127.0.0.1.evil.example/api/tagged-list'), 3000);
});
