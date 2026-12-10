import { test } from 'node:test';
import assert from 'node:assert/strict';

const { initialOverlay, FIRST_VISIT_OVERLAY } = await import('../../utils/header-space.js');

test('a visitor\'s first page starts in the mode the Navigation pages use', () => {
  assert.equal(FIRST_VISIT_OVERLAY, 'always');
  assert.equal(initialOverlay('', null), 'always');
  assert.equal(initialOverlay('', undefined), 'always');
});

test('the remembered mode of the last header wins over the first-visit mode', () => {
  assert.equal(initialOverlay('', 'never'), 'never');
  assert.equal(initialOverlay('', 'always'), 'always');
  assert.equal(initialOverlay('', 'auto'), 'auto');
});

test('a mode the page declares (metadata header-overlay) wins over everything', () => {
  assert.equal(initialOverlay('never', 'always'), 'never');
  assert.equal(initialOverlay('always', 'auto'), 'always');
  assert.equal(initialOverlay('always', null), 'always');
});

test('unknown values fall back to the first-visit mode', () => {
  assert.equal(initialOverlay('sometimes', 'later'), 'always');
});

// the eager-phase guess and its settling, with a minimal browser stand-in (the globals
// utils/header-space.js and utils/viewport.js use)
/* eslint-disable no-undef */
function fakeBrowser(stored = {}) {
  const store = new Map(Object.entries(stored));
  globalThis.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  };
  globalThis.window = { matchMedia: () => ({ matches: false }) };
  globalThis.document = {
    documentElement: { dataset: {}, style: { setProperty() {} } },
    head: { querySelector: () => null },
  };
  return store;
}
/* eslint-enable no-undef */

async function freshModule() {
  return import(`../../utils/header-space.js?case=${Math.random()}`);
}

test('first visit: Always before the header loads, kept when the nav sets Always', async () => {
  const store = fakeBrowser();
  const m = await freshModule();
  m.reserveHeaderSpace();
  assert.equal(document.documentElement.dataset.headerOverlay, 'always');
  m.setHeaderOverlay('always');
  m.settleHeaderOverlay();
  assert.equal(document.documentElement.dataset.headerOverlay, 'always');
  assert.equal(store.get('header-overlay-v1'), 'always');
});

test('first visit, nav set to Auto: automatic once the header loads, remembered as auto', async () => {
  const store = fakeBrowser();
  const m = await freshModule();
  m.reserveHeaderSpace();
  m.setHeaderOverlay('');
  m.settleHeaderOverlay();
  assert.equal(document.documentElement.dataset.headerOverlay, undefined);
  assert.equal(store.get('header-overlay-v1'), 'auto');
});

test('first visit, nav without a Header block: the guess goes back to automatic', async () => {
  fakeBrowser();
  const m = await freshModule();
  m.reserveHeaderSpace();
  m.settleHeaderOverlay();
  assert.equal(document.documentElement.dataset.headerOverlay, undefined);
});

test('a remembered mode is applied before the header loads and never settled away', async () => {
  fakeBrowser({ 'header-overlay-v1': 'never' });
  let m = await freshModule();
  m.reserveHeaderSpace();
  m.settleHeaderOverlay();
  assert.equal(document.documentElement.dataset.headerOverlay, 'never');
  fakeBrowser({ 'header-overlay-v1': 'auto' });
  m = await freshModule();
  m.reserveHeaderSpace();
  assert.equal(document.documentElement.dataset.headerOverlay, undefined);
});
