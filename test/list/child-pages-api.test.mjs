/*
 * Unit tests of the List's Child pages API (KB-D-123, utils/query-index.js apiRequestUrl,
 * getPagesFromApi): the request URL and the answers the List accepts or treats as failed (no pages).
 */
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { apiRequestUrl, getPagesFromApi } from '../../utils/query-index.js';

const PAGE = 'https://main--site--org.aem.live/en/industries';

describe('Child pages API request', () => {
  it('adds the parent page and the depth to the API URL', () => {
    const url = apiRequestUrl('https://edge.example.com/api/child-pages', { parent: '/en/industries', depth: 1 }, PAGE);
    assert.equal(url, 'https://edge.example.com/api/child-pages?parent=%2Fen%2Findustries&depth=1');
  });
  it('keeps the API URL\'s own parameters and resolves site paths', () => {
    const url = apiRequestUrl('/api/child-pages?site=tcs', { parent: '/en/x', depth: 2 }, PAGE);
    assert.equal(url, 'https://main--site--org.aem.live/api/child-pages?site=tcs&parent=%2Fen%2Fx&depth=2');
  });
  it('leaves out empty values', () => {
    assert.equal(apiRequestUrl('https://edge.example.com/api', { parent: '', depth: undefined }, PAGE), 'https://edge.example.com/api');
  });
});

// a minimal browser stand-in (window.location and fetch, which utils/query-index.js uses)
/* eslint-disable no-undef */
describe('Child pages API answer', () => {
  const answers = new Map();
  const requested = [];
  let saved;
  before(() => {
    saved = { window: globalThis.window, fetch: globalThis.fetch };
    globalThis.window = { location: { href: PAGE } };
    globalThis.fetch = async (url) => {
      requested.push(url);
      const answer = answers.get(new URL(url).pathname);
      if (answer instanceof Error) throw answer;
      if (answer === undefined) return { ok: false, json: async () => null };
      return { ok: true, json: async () => answer };
    };
  });
  after(() => {
    globalThis.window = saved.window;
    globalThis.fetch = saved.fetch;
  });

  it('reads index rows from { data } or a plain array, as index pages', async () => {
    answers.set('/rows', { data: [{ path: '/en/industries/banking', title: 'Banking', cardTitle: 'Banks' }, { title: 'no path' }] });
    answers.set('/array', [{ path: '/en/industries/retail', title: 'Retail', metaTitle: 'Retail | TCS' }]);
    const rows = await getPagesFromApi('/rows', { parent: '/en/industries', depth: 1 });
    assert.equal(rows.length, 1);
    assert.equal(rows[0].path, '/en/industries/banking');
    assert.equal(rows[0].row.cardTitle, 'Banks');
    const array = await getPagesFromApi('/array');
    // the metadata sheet's meta-title wins, as for index rows
    assert.equal(array[0].title, 'Retail | TCS');
  });
  it('accepts an empty answer (no child pages)', async () => {
    answers.set('/empty', { data: [] });
    assert.deepEqual(await getPagesFromApi('/empty'), []);
  });
  it('answers null (the List lists no pages, no query index fallback) when the API fails', async () => {
    answers.set('/broken', new Error('network'));
    answers.set('/wrong', { message: 'not rows' });
    assert.equal(await getPagesFromApi('/missing'), null);
    assert.equal(await getPagesFromApi('/broken'), null);
    assert.equal(await getPagesFromApi('/wrong'), null);
    assert.equal(await getPagesFromApi('http://[bad'), null);
  });
  it('requests each URL once per page view', async () => {
    answers.set('/once', { data: [] });
    await getPagesFromApi('/once', { parent: '/en/a' });
    await getPagesFromApi('/once', { parent: '/en/a' });
    assert.equal(requested.filter((url) => url.includes('/once')).length, 1);
  });
});
