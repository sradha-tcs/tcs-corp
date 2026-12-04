/* Unit tests of the Hero meta values (blocks/hero/hero-meta.js), Article and case study: npm test */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { META_PROPS, mergeMeta, readAuthoredMeta } from '../../blocks/hero/hero-meta.js';

describe('readAuthoredMeta on the page (by kind)', () => {
  it('reads the content type, date, reading time and listen link in any order', () => {
    assert.deepEqual(readAuthoredMeta([
      { text: 'Case study' },
      { text: '2026-11-20' },
      { text: '15' },
      { text: '/content/dam/tcs/audio.mp3', href: '/content/dam/tcs/audio.mp3' },
    ]), {
      contentType: 'Case study', publishDate: '2026-11-20', readingTime: '15', listenLink: '/content/dam/tcs/audio.mp3',
    });
  });

  it('reads a date with a time and a sheet-style date', () => {
    assert.equal(readAuthoredMeta([{ text: '2026-11-20T00:00:00.000Z' }]).publishDate, '2026-11-20T00:00:00.000Z');
    assert.equal(readAuthoredMeta([{ text: '6/20/22' }]).publishDate, '6/20/22');
  });

  it('reads a reading time written with minutes', () => {
    assert.equal(readAuthoredMeta([{ text: '15 minutes' }]).readingTime, '15');
    assert.equal(readAuthoredMeta([{ text: '6 min' }]).readingTime, '6');
  });

  it('leaves out fields that are not authored (only the ones present)', () => {
    assert.deepEqual(readAuthoredMeta([{ text: '15' }]), { readingTime: '15' });
    assert.deepEqual(readAuthoredMeta([]), {});
    assert.deepEqual(readAuthoredMeta([{ text: '   ' }]), {});
  });

  it('keeps the first value of a kind', () => {
    assert.equal(readAuthoredMeta([{ text: 'Case study' }, { text: 'Insight' }]).contentType, 'Case study');
  });
});

describe('readAuthoredMeta in Universal Editor (by field)', () => {
  it('reads each part by its data-aue-prop, whatever its text', () => {
    assert.deepEqual(readAuthoredMeta([
      { prop: 'content_readingTime', text: '12' },
      { prop: 'content_contentLabel', text: '2026' },
      { prop: 'content_publishDate', text: '2026-12-01' },
      { prop: 'content_listenLink', text: 'Listen', href: '/audio.mp3' },
    ]), {
      readingTime: '12', contentType: '2026', publishDate: '2026-12-01', listenLink: '/audio.mp3',
    });
  });

  it('leaves out parts of other fields (e.g. an eyebrow authored before the variation)', () => {
    assert.deepEqual(readAuthoredMeta([{ prop: 'content_eyebrow', text: 'Old eyebrow' }]), {});
  });

  it('covers the four model fields', () => {
    assert.deepEqual(Object.values(META_PROPS).sort(), ['contentType', 'listenLink', 'publishDate', 'readingTime']);
  });
});

describe('mergeMeta: the page metadata (sheet) first, the authored value only as its fallback', () => {
  const authored = {
    contentType: 'Case study', publishDate: '2026-11-20', readingTime: '15', listenLink: '/audio.mp3',
  };

  it('uses the authored values when the metadata has none (author view, no sheet value)', () => {
    const merged = mergeMeta({
      title: 'T', contentType: '', publishDate: '', readingTime: '', listenLink: '',
    }, authored);
    assert.equal(merged.contentType, 'Case study');
    assert.equal(merged.publishDate, '2026-11-20');
    assert.equal(merged.readingTime, '15');
    assert.equal(merged.listenLink, '/audio.mp3');
    assert.equal(merged.title, 'T');
  });

  it('keeps every metadata value over the authored one', () => {
    const merged = mergeMeta({
      contentType: 'Press Release', publishDate: '5/19/2009', readingTime: '3', listenLink: '/sheet.mp3',
    }, authored);
    assert.deepEqual(merged, {
      contentType: 'Press Release', publishDate: '5/19/2009', readingTime: '3', listenLink: '/sheet.mp3',
    });
  });

  it('fills only the empty ones, field by field', () => {
    const merged = mergeMeta({
      contentType: 'Press Release', publishDate: '', readingTime: '  ', listenLink: '',
    }, { readingTime: '15' });
    assert.equal(merged.contentType, 'Press Release');
    assert.equal(merged.readingTime, '15');
    assert.equal(merged.publishDate, '');
  });

  it("doesn't change the metadata object", () => {
    const metadata = { contentType: '' };
    mergeMeta(metadata, authored);
    assert.equal(metadata.contentType, '');
  });
});
