/*
 * SEO head fallback (utils/seo-head.js) and server JSON-LD detection
 * (utils/structured-data.js hasArticleSchema): node --test
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { headPlan, isLanguageTag, isPlatformDefault } from '../../utils/seo-head.js';
import { hasArticleSchema } from '../../utils/structured-data.js';

const PAGE = 'https://main--tcs-corp--sradha-tcs.aem.live/en/careers/our-stories';

/** the head the platform writes from the Title, Description and default image only */
const platformHead = (overrides = {}) => ({
  lang: '',
  title: 'Our stories',
  description: 'Behind every achievement lies a story.',
  canonical: PAGE,
  'og:title': 'Our stories',
  'og:description': 'Behind every achievement lies a story.',
  'og:image': 'https://main--tcs-corp--sradha-tcs.aem.live/default-meta-image.png',
  'og:type': '',
  'twitter:card': 'summary_large_image',
  'twitter:title': 'Our stories',
  'twitter:description': 'Behind every achievement lies a story.',
  'twitter:image': 'https://main--tcs-corp--sradha-tcs.aem.live/default-meta-image.png',
  ...overrides,
});

describe('isLanguageTag', () => {
  it('accepts BCP 47 tags and rejects the rest', () => {
    ['en', 'en-US', 'de-DE', 'zh-CN', 'no-NO'].forEach((tag) => assert.ok(isLanguageTag(tag), tag));
    ['', 'english', 'en_US', 'e', null, undefined].forEach((tag) => assert.ok(!isLanguageTag(tag), String(tag)));
  });
});

describe('isPlatformDefault', () => {
  it('treats the platform-derived tags as defaults', () => {
    const served = platformHead();
    ['og:title', 'twitter:title', 'og:description', 'twitter:description', 'og:image', 'twitter:image', 'twitter:card', 'canonical']
      .forEach((name) => assert.ok(isPlatformDefault(name, served, PAGE), name));
  });

  it('treats missing tags as defaults', () => {
    assert.ok(isPlatformDefault('og:type', platformHead(), PAGE));
    assert.ok(isPlatformDefault('og:title', platformHead({ 'og:title': '' }), PAGE));
  });

  it('keeps the og:title of a <title> with an html-title:suffix as the default', () => {
    assert.ok(isPlatformDefault('og:title', platformHead({ title: 'Our stories | TCS' }), PAGE));
  });

  it('recognises values from standard metadata names', () => {
    assert.ok(!isPlatformDefault('og:title', platformHead({ 'og:title': 'Chile: our stories' }), PAGE));
    assert.ok(!isPlatformDefault('og:description', platformHead({ 'og:description': 'Another text' }), PAGE));
    assert.ok(!isPlatformDefault('og:type', platformHead({ 'og:type': 'article' }), PAGE));
    assert.ok(!isPlatformDefault('twitter:card', platformHead({ 'twitter:card': 'summary' }), PAGE));
    assert.ok(!isPlatformDefault('og:image', platformHead({ 'og:image': 'https://example.com/share.png' }), PAGE));
    assert.ok(!isPlatformDefault('canonical', platformHead({ canonical: 'https://www.tcs.com/en/careers/stories' }), PAGE));
  });

  it('treats a canonical on the production host with the same path as the default', () => {
    assert.ok(isPlatformDefault('canonical', platformHead({ canonical: 'https://www.tcs.com/en/careers/our-stories' }), PAGE));
  });
});

describe('headPlan', () => {
  it('fills the legacy columns into tags that still hold the platform default', () => {
    const plan = headPlan(platformHead(), {
      'meta-title': 'Our stories | TCS',
      'meta-description': 'SEO description',
      'og-title': 'Chile our stories',
      'og-type': 'article',
      'twitter-card': 'summary',
      'canonical-url': 'https://www.tcs.com/en/stories',
    }, { pageUrl: PAGE, lang: 'en' });
    assert.equal(plan.lang, 'en');
    assert.equal(plan.title, 'Our stories | TCS');
    assert.equal(plan.description, 'SEO description');
    assert.deepEqual(plan.meta, {
      'og:title': 'Chile our stories',
      'og:description': 'SEO description',
      'og:type': 'article',
      'twitter:card': 'summary',
      'twitter:title': 'Chile our stories',
      'twitter:description': 'SEO description',
    });
    assert.equal(plan.canonical, 'https://www.tcs.com/en/stories');
  });

  it('keeps what the server delivered from standard metadata names', () => {
    const served = platformHead({
      lang: 'de-DE',
      'og:title': 'Unsere Geschichten',
      'og:type': 'website',
      'twitter:card': 'summary',
      canonical: 'https://www.tcs.com/de-de/geschichten',
    });
    const plan = headPlan(served, {
      'og-title': 'Legacy title', 'og-type': 'article', 'twitter-card': 'summary_large_image', 'canonical-url': '/x',
    }, { pageUrl: PAGE, lang: 'en' });
    assert.equal(plan.lang, '');
    assert.equal(plan.meta['og:title'], undefined);
    assert.equal(plan.meta['og:type'], undefined);
    assert.equal(plan.meta['twitter:card'], undefined);
    assert.equal(plan.canonical, '');
    // twitter:title still holds the platform default (from the Title): the legacy column fills it
    assert.equal(plan.meta['twitter:title'], 'Legacy title');
  });

  it('writes nothing without legacy columns (the server head stays as delivered)', () => {
    const plan = headPlan(platformHead({ lang: 'en-US' }), {}, { pageUrl: PAGE, lang: 'en' });
    assert.deepEqual(plan, {
      lang: '', title: '', description: '', meta: {}, canonical: '',
    });
  });
});

describe('hasArticleSchema', () => {
  it('finds article types at the top level, in arrays and in @graph', () => {
    assert.ok(hasArticleSchema(['{"@context":"https://schema.org","@type":"NewsArticle"}']));
    assert.ok(hasArticleSchema(['[{"@type":"Organization"},{"@type":"BlogPosting"}]']));
    assert.ok(hasArticleSchema(['{"@graph":[{"@type":"WebSite"},{"@type":["Article"]}]}']));
  });

  it('finds article types written as schema.org URLs or with the schema: prefix', () => {
    assert.ok(hasArticleSchema(['{"@type":"https://schema.org/NewsArticle"}']));
    assert.ok(hasArticleSchema(['{"@type":"http://schema.org/Article"}']));
    assert.ok(hasArticleSchema(['{"@graph":[{"@type":["schema:BlogPosting"]}]}']));
    assert.ok(!hasArticleSchema(['{"@type":"https://schema.org/Organization"}', '{"@type":42}']));
  });

  it('ignores other types and invalid JSON', () => {
    assert.ok(!hasArticleSchema(['{"@type":"Organization"}', 'not json', '']));
    assert.ok(!hasArticleSchema([]));
  });
});
