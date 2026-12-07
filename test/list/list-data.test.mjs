/* Unit tests of the List block's data (blocks/list/list-data.js): run with npm test */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import {
  ITEM_DISPLAY, ITEM_FIELDS, ITEM_LAYOUT, ITEM_LAYOUT_BEFORE_CTA, ITEM_LAYOUT_BEFORE_ELLIPSIS,
  ITEM_LAYOUT_BEFORE_HOVER,
  ITEM_LAYOUT_BEFORE_STYLE, applyOverrides, itemDisplay, itemLayoutFor, mergeFixedItems, applyTagMatching, buildCards, ctaToggleApplies, deduplicateCards, isSafeUrl, kindOf, limitCards,
  normalizeConfig, normalizePageToCard, resolveFixedItems, resolveParentPages, showsFeatureAuthor,
  sortCards, toSafeId, validateConfig, withIds,
} from '../../blocks/list/list-data.js';
import { isContentTypeTag, showsCta, visibleTags } from '../../utils/card-list-config.js';
import { matchCells, withoutTabCells } from '../../utils/cells.js';
import modelLayout from '../model-layout.mjs';
import { resolveRedirect } from '../../utils/redirects.js';
import { PAGES } from './fixtures.mjs';

const paths = (cards) => cards.map((card) => card.sourcePath || card.url);
const config = (raw = {}) => normalizeConfig(raw);
const byPath = new Map(PAGES.map((page) => [page.path, page]));

describe('configuration', () => {
  it('defaults: fixed, manual order, all items, grid everywhere', () => {
    const c = config();
    assert.equal(c.source, 'fixed');
    assert.equal(c.orderBy, 'manual');
    assert.equal(c.maxItems, Infinity);
    assert.deepEqual(['desktop', 'tablet', 'mobile'].map((bp) => c.responsive[bp].mode), ['grid', 'grid', 'grid']);
  });
  it('has no search source', () => {
    assert.equal(config({ source: 'search' }).source, 'fixed');
  });
  it('empty and invalid maximum items mean all items', () => {
    assert.equal(config({ maxitems: '' }).maxItems, Infinity);
    assert.equal(config({ maxitems: 'abc' }).maxItems, Infinity);
    assert.equal(config({ maxitems: '-3' }).maxItems, Infinity);
    assert.equal(config({ maxitems: '2' }).maxItems, 2);
  });
  it('makes component ids safe', () => {
    assert.equal(toSafeId('My List!'), 'my-list');
    assert.equal(toSafeId('2026 news'), 'list-2026-news');
    assert.equal(toSafeId(''), '');
  });
  it('clamps invalid responsive values', () => {
    const c = config({
      desktopcolumns: '99', mobilegap: '-4', tabletvisible: 'x', mobilecardwidth: '50', desktopmode: 'masonry',
    });
    assert.equal(c.responsive.desktop.columns, 6);
    assert.equal(c.responsive.mobile.gap, 0);
    assert.equal(c.responsive.tablet.visible, 3.3);
    assert.equal(c.responsive.mobile.cardWidth, 0);
    assert.equal(c.responsive.desktop.mode, 'grid');
  });
  it('reports what an author can fix', () => {
    assert.deepEqual(validateConfig(config({ source: 'tags' })), ['tags-missing']);
    assert.deepEqual(validateConfig(config({ source: 'fixed' }), { fixedCount: 0 }), ['items-missing']);
    assert.deepEqual(validateConfig(config({ source: 'parent', parentusecurrentpage: 'false' })), ['parent-missing']);
  });

  const MODES = { g: 'grid', s: 'horizontal-scroll' };
  ['ggg', 'sss', 'sgg', 'gsg', 'ggs', 'ssg', 'sgs', 'gss'].forEach((combo) => {
    it(`responsive combination desktop/tablet/mobile = ${combo}`, () => {
      const [d, t, m] = [...combo].map((c) => MODES[c]);
      const c = config({ desktopmode: d, tabletmode: t, mobilemode: m });
      assert.deepEqual([c.responsive.desktop.mode, c.responsive.tablet.mode, c.responsive.mobile.mode], [d, t, m]);
    });
  });
});

describe('feature card author (Show author on feature card)', () => {
  const feature = { displayasteaser: 'true', featurefirst: 'true' };
  it('lists authored before show the author: on by default', () => {
    assert.equal(config().featureShowAuthor, true);
    assert.equal(showsFeatureAuthor(config(feature)), true);
  });
  it('off hides the author of the feature card', () => {
    assert.equal(config({ ...feature, featureshowauthor: 'false' }).featureShowAuthor, false);
    assert.equal(showsFeatureAuthor(config({ ...feature, featureshowauthor: 'false' })), false);
    assert.equal(showsFeatureAuthor(config({ ...feature, featureshowauthor: 'true' })), true);
  });
  it('only a feature card shows an author (no Authors sheet otherwise)', () => {
    assert.equal(showsFeatureAuthor(config({ displayasteaser: 'true' })), false);
    assert.equal(showsFeatureAuthor(config({ ...feature, displayasteaser: 'false' })), false);
  });
  it('the dialog field: List only, after First card as feature, shown only for a feature card', async () => {
    const models = JSON.parse(await readFile(new URL('../../component-models.json', import.meta.url), 'utf8'));
    const fields = (id) => models.find((m) => m.id === id).fields;
    const names = fields('list').map((f) => f.name);
    assert.equal(names[names.indexOf('featureFirst') + 1], 'featureShowAuthor');
    const field = fields('list').find((f) => f.name === 'featureShowAuthor');
    assert.equal(field.value, true);
    assert.deepEqual(JSON.stringify(field.condition).match(/"var":"\w+"/g), ['"var":"displayAsTeaser"', '"var":"featureFirst"']);
    // the Cards block has no authors: no field there
    assert.ok(!fields('cards').some((f) => f.name === 'featureShowAuthor'));
  });
});

describe('links layout (Display as teaser off: Rows or Cards)', () => {
  const links = { displayasteaser: 'false' };
  it('lists authored before stay rows', () => {
    assert.equal(config().linksLayout, 'rows');
    assert.equal(config(links).linksLayout, 'rows');
    assert.equal(config({ ...links, linkslayout: '' }).linksLayout, 'rows');
    assert.equal(config({ ...links, linkslayout: 'unknown' }).linksLayout, 'rows');
  });
  it('Cards: link cards, only while Display as teaser is off', () => {
    assert.equal(config({ ...links, linkslayout: 'cards' }).linksLayout, 'cards');
    assert.equal(config({ ...links, linkslayout: 'Cards' }).linksLayout, 'cards');
    // a value saved before the teaser was turned on isn't read
    assert.equal(config({ displayasteaser: 'true', linkslayout: 'cards' }).linksLayout, 'rows');
    assert.equal(config({ linkslayout: 'cards' }).linksLayout, 'rows');
  });
  it('the dialog field: List only, shown only with Display as teaser off, Rows by default', async () => {
    const models = JSON.parse(await readFile(new URL('../../component-models.json', import.meta.url), 'utf8'));
    const fields = (id) => models.find((m) => m.id === id).fields;
    const field = fields('list').find((f) => f.name === 'linksLayout');
    assert.equal(field.value, '');
    assert.deepEqual(field.options.map((o) => o.value), ['', 'cards']);
    assert.deepEqual(field.condition, { '===': [{ var: 'displayAsTeaser' }, false] });
    // the Cards block's dialog is unchanged
    assert.ok(!fields('cards').some((f) => f.name === 'linksLayout'));
  });
});

describe('content type on image cards (Show content type)', () => {
  it('lists authored before show the content type: on by default', () => {
    assert.equal(config().showContentLabel, true);
    assert.equal(config({ showcontentlabel: '' }).showContentLabel, true);
  });
  it('off hides it, on shows it', () => {
    assert.equal(config({ showcontentlabel: 'false' }).showContentLabel, false);
    assert.equal(config({ showcontentlabel: 'true' }).showContentLabel, true);
  });
  it('off leaves the content type tag out of the tags; the next tags take its place', () => {
    const card = {
      tags: ['Article', 'Banking', 'AI', 'Agentic AI'],
      tagIds: ['tcs-corp:content-type/article', 'tcs-corp:industry/banking', 'tcs-corp:service/ai',
        'tcs-corp:topic/agentic-ai'],
    };
    assert.deepEqual(visibleTags(card, { max: 3 }), ['Article', 'Banking', 'AI']);
    assert.deepEqual(visibleTags(card, { contentType: false, max: 3 }), ['Banking', 'AI', 'Agentic AI']);
    // cards without tag IDs (Cards block) and tags of other roots keep every tag
    assert.deepEqual(visibleTags({ tags: ['Article'] }, { contentType: false }), ['Article']);
    assert.equal(isContentTypeTag('tcs-corp:content-type/case-study'), true);
    assert.equal(isContentTypeTag('content-type/blog'), true);
    assert.equal(isContentTypeTag('tcs-corp:topic/content-types'), false);
  });
  it('keeps the page metadata: the cards still carry their content type', () => {
    const cfg = config({ source: 'fixed', showcontentlabel: 'false' });
    const pages = [{ path: '/en/a', title: 'A', row: { path: '/en/a', contentType: 'case-study' } }];
    assert.equal(buildCards(cfg, { pages, items: [{ href: '/en/a' }] })[0].contentType, 'case-study');
  });
  it('the dialog field: List only, between Date format and Show call to action, for image cards', async () => {
    const models = JSON.parse(await readFile(new URL('../../component-models.json', import.meta.url), 'utf8'));
    const fields = (id) => models.find((m) => m.id === id).fields;
    const names = fields('list').map((f) => f.name);
    assert.equal(names[names.indexOf('dateFormat') + 1], 'showContentLabel');
    assert.equal(names[names.indexOf('showContentLabel') + 1], 'showCta');
    const field = fields('list').find((f) => f.name === 'showContentLabel');
    assert.equal(field.value, true);
    const condition = JSON.stringify(field.condition);
    assert.match(condition, /"var":"displayAsTeaser"/);
    assert.match(condition, /\[\{"var":"cardStyle"\},"image"\]/);
    assert.match(condition, /\[\{"var":"cardStyle"\},"mixed"\]/);
    // the Cards block types its Content label per card: no field there, its dialog unchanged
    const cards = fields('cards').map((f) => f.name);
    assert.ok(!cards.includes('showContentLabel'));
    assert.equal(cards[cards.indexOf('dateFormat') + 1], 'showCta');
  });
});

describe('parent / child pages', () => {
  it('lists the direct children of an explicit parent, not the parent or hidden pages', () => {
    const cards = buildCards(config({ source: 'parent', parentpath: '/en/insights' }), { pages: PAGES });
    assert.deepEqual(paths(cards), ['/en/insights/2026', '/en/insights/agentic-bank',
      '/en/insights/ai-report', '/en/insights/cloud-scale']);
  });
  it('falls back to the current page', () => {
    const cards = buildCards(config({ source: 'parent' }), { pages: PAGES, currentPath: '/en/insights/2026.html' });
    assert.deepEqual(paths(cards), ['/en/insights/2026/deep-dive']);
  });
  it('respects the child depth', () => {
    const depth2 = resolveParentPages(PAGES, '/en/insights', 2).map((p) => p.path);
    assert.ok(depth2.includes('/en/insights/2026/deep-dive'));
    assert.ok(!resolveParentPages(PAGES, '/en/insights', 1).map((p) => p.path).includes('/en/insights/2026/deep-dive'));
    const c = config({ source: 'parent', parentpath: '/en/insights', directchildrenonly: 'false', childdepth: '2' });
    assert.equal(c.childDepth, 2);
  });
  it('lists nothing for a missing parent', () => {
    assert.deepEqual(buildCards(config({ source: 'parent', parentpath: '/en/missing' }), { pages: PAGES }), []);
  });
});

describe('page metadata', () => {
  it('uses card metadata first, then the page metadata', () => {
    const card = normalizePageToCard(byPath.get('/en/insights/cloud-scale'), config());
    assert.equal(card.title, 'Cloud, at scale');
    assert.equal(card.description, 'How the cloud scales.');
    assert.equal(card.image, '/en/media/cloud-card.jpg');
    assert.equal(card.imageAlt, 'A data centre');
    assert.equal(card.eyebrow, 'Perspective');
    assert.equal(card.dateISO, '2026-08-01');
    assert.equal(card.date, '01 Aug 26');
  });
  it('skips the default social image and falls back to the thumbnail', () => {
    const card = normalizePageToCard(byPath.get('/en/insights/agentic-bank'), config());
    assert.equal(card.image, '/en/media/agentic.jpg');
    assert.equal(normalizePageToCard(byPath.get('/en/insights/2026'), config()).image, '');
  });
  it('keeps optional fields empty when missing, and parses dates safely', () => {
    const card = normalizePageToCard(byPath.get('/en/insights/2026'), config({ dateformat: 'dd-mm-yyyy' }));
    assert.equal(card.description, '');
    assert.equal(card.eyebrow, '');
    assert.deepEqual(card.tagIds, []);
    assert.match(card.dateISO, /^\d{4}-\d{2}-\d{2}$/);
  });
  it('links to the redirect target', () => {
    const redirects = new Map([['/en/insights/agentic-bank', '/en/insights/the-agentic-bank']]);
    const card = normalizePageToCard(byPath.get('/en/insights/agentic-bank'), config(), {
      resolveUrl: (path) => resolveRedirect(redirects, path),
    });
    assert.equal(card.url, '/en/insights/the-agentic-bank');
  });
  it('follows redirect chains without looping', () => {
    const map = new Map([['/a', '/b'], ['/b', '/c'], ['/c', '/a']]);
    assert.equal(resolveRedirect(map, '/a'), '/a');
    assert.equal(resolveRedirect(new Map([['/a', '/b'], ['/b', 'https://x.example/']]), '/a'), 'https://x.example/');
  });
});

describe('fixed list', () => {
  const origin = 'https://www.tcs.com';
  it('an internal page takes its metadata', () => {
    const [card] = resolveFixedItems([{ href: '/en/insights/agentic-bank' }], byPath, config(), { origin });
    assert.equal(card.title, 'The agentic bank');
    assert.equal(card.external, false);
  });
  it('a page of the site without data is listed, titled from its path', () => {
    const [card] = resolveFixedItems([{ href: '/content/tcs-corp/us/en/our-story' }], byPath, config(), { origin });
    assert.equal(card.title, 'our story');
    assert.equal(card.url, '/content/tcs-corp/us/en/our-story');
    const [own] = resolveFixedItems([{ href: '/en/our-story', title: 'Our story' }], byPath, config(), { origin });
    assert.equal(own.title, 'Our story');
  });
  it('an external URL without a title is left out', () => {
    assert.deepEqual(resolveFixedItems([{ href: 'https://example.com/report' }], byPath, config(), { origin }), []);
  });
  it('an external URL keeps its link text, and is marked external', () => {
    const [card] = resolveFixedItems([{ href: 'https://example.com/report', linkText: 'Partner report' }], byPath, config(), { origin });
    assert.equal(card.title, 'Partner report');
    assert.equal(card.url, 'https://example.com/report');
    assert.equal(card.external, true);
    assert.equal(card.openInNewTab, false);
  });
  it('opens in a new tab when the item or the list says so', () => {
    const [own] = resolveFixedItems([{ href: '/en/x', linkText: 'X', newTab: 'true' }], byPath, config(), { origin });
    assert.equal(own.openInNewTab, true);
    const [list] = resolveFixedItems([{ href: '/en/x', linkText: 'X' }], byPath, config({ openinnewtab: 'true' }), { origin });
    assert.equal(list.openInNewTab, true);
    const [off] = resolveFixedItems([{ href: '/en/x', linkText: 'X', newTab: 'false' }], byPath, config({ openinnewtab: 'true' }), { origin });
    assert.equal(off.openInNewTab, false);
  });
  it('item overrides win over the page metadata', () => {
    const [card] = resolveFixedItems([{
      href: '/en/insights/agentic-bank', title: 'Custom title', description: 'Custom text', image: '/en/media/own.jpg', imageAlt: 'Own', eyebrow: 'Case study', tags: ['tcs:topic/x'], ctaLabel: 'Read', analyticsLabel: 'promo', accessibilityLabel: 'Read the agentic bank',
    }], byPath, config(), { origin });
    assert.equal(card.title, 'Custom title');
    assert.equal(card.description, 'Custom text');
    assert.equal(card.image, '/en/media/own.jpg');
    assert.equal(card.imageAlt, 'Own');
    assert.equal(card.eyebrow, 'Case study');
    assert.deepEqual(card.tagIds, ['tcs:topic/x']);
    assert.equal(card.ctaLabel, 'Read');
    assert.equal(card.analyticsLabel, 'promo');
    assert.equal(card.accessibilityLabel, 'Read the agentic bank');
  });
  it('skips unsafe links and links without a title', () => {
    // eslint-disable-next-line no-script-url
    const unsafe = 'javascript:alert(1)';
    const cards = resolveFixedItems([{ href: unsafe, linkText: 'x' }, { href: 'https://example.com' }, { href: '' }], byPath, config(), { origin });
    assert.deepEqual(cards, []);
    assert.equal(isSafeUrl('data:text/html,x'), false);
    assert.equal(isSafeUrl('/en/a'), true);
    assert.equal(isSafeUrl('mailto:a@b.c'), true);
  });
  it('reads absolute links to this site as pages', () => {
    const [card] = resolveFixedItems([{ href: `${origin}/en/insights/ai-report` }], byPath, config(), { origin });
    assert.equal(card.title, 'AI report');
    assert.equal(card.url, '/en/insights/ai-report');
  });
  it('keeps the authored order with manual ordering', () => {
    const items = [{ href: '/en/insights/cloud-scale' }, { href: '/en/insights/agentic-bank' }, { href: '/en/insights/ai-report' }];
    const cards = buildCards(config({ source: 'fixed' }), { pages: PAGES, items, origin });
    assert.deepEqual(paths(cards), ['/en/insights/cloud-scale', '/en/insights/agentic-bank', '/en/insights/ai-report']);
  });
});

describe('fixed list: Pages and List Items', () => {
  const hrefs = (items) => items.map((item) => item.href);
  it('lists the Pages in their order, then the List Items', () => {
    const items = mergeFixedItems(['/en/a', '/en/b'], [{ href: 'https://example.com/x', title: 'X' }]);
    assert.deepEqual(hrefs(items), ['/en/a', '/en/b', 'https://example.com/x']);
  });
  it('puts a List Item for one of the Pages in its place (it changes the card)', () => {
    const override = { href: '/en/b.html', title: 'B, edited' };
    const items = mergeFixedItems(['/en/a', '/en/b', '/en/c'], [{ href: '/en/z' }, override]);
    assert.deepEqual(hrefs(items), ['/en/a', '/en/b.html', '/en/c', '/en/z']);
    assert.equal(items[1], override);
  });
  it('matches AEM and published paths with the given key', () => {
    const keyOf = (path) => path.replace('/content/tcs-corp/us/en', '/en').replace(/\.html$/, '');
    const items = mergeFixedItems(['/content/tcs-corp/us/en/a.html'], [{ href: '/en/a', title: 'A' }], keyOf);
    assert.equal(items.length, 1);
    assert.equal(items[0].title, 'A');
  });
  it('keeps lists made with List Items only', () => {
    assert.deepEqual(hrefs(mergeFixedItems([], [{ href: '/en/a' }, { href: '/en/b' }])), ['/en/a', '/en/b']);
  });
});

describe('tag-based pages', () => {
  it('any: pages with at least one tag (and child tags)', () => {
    const cards = buildCards(config({ source: 'tags', rootpath: '/en', tags: 'tcs:topic/ai, tcs:industry/banking' }), { pages: PAGES });
    assert.deepEqual(paths(cards).sort(), ['/en/industries/banking', '/en/insights/2026/deep-dive',
      '/en/insights/agentic-bank', '/en/insights/ai-report']);
  });
  it('all: pages with every tag', () => {
    const cards = buildCards(config({
      source: 'tags', rootpath: '/en', tags: 'tcs:topic/ai, tcs:topic/cloud', tagmatch: 'all',
    }), { pages: PAGES });
    assert.deepEqual(paths(cards), ['/en/insights/ai-report']);
  });
  it('children of the root only, or down to the maximum depth', () => {
    const direct = buildCards(config({
      source: 'tags', rootpath: '/en/insights', tags: 'tcs:topic/ai', includedescendants: 'false',
    }), { pages: PAGES });
    assert.ok(!paths(direct).includes('/en/insights/2026/deep-dive'));
    const deep = buildCards(config({ source: 'tags', rootpath: '/en/insights', tags: 'tcs:topic/ai', maxdepth: '2' }), { pages: PAGES });
    assert.ok(paths(deep).includes('/en/insights/2026/deep-dive'));
  });
  it('no tags or no matches: no cards', () => {
    assert.deepEqual(buildCards(config({ source: 'tags', rootpath: '/en' }), { pages: PAGES }), []);
    assert.deepEqual(buildCards(config({ source: 'tags', rootpath: '/en', tags: 'tcs:topic/none' }), { pages: PAGES }), []);
    assert.deepEqual(applyTagMatching(PAGES, [], 'any'), []);
  });
  it('leaves out the current page', () => {
    const tags = config({ source: 'tags', rootpath: '/en', tags: 'tcs:topic/ai, tcs:industry/banking' });
    const cards = buildCards(tags, { pages: PAGES, currentPath: '/en/insights/agentic-bank/' });
    assert.deepEqual(paths(cards).sort(), ['/en/industries/banking', '/en/insights/2026/deep-dive',
      '/en/insights/ai-report']);
  });
  it('uses the current page as the root when empty', () => {
    const cards = buildCards(config({ source: 'tags', tags: 'tcs:industry/banking' }), { pages: PAGES, currentPath: '/en/industries' });
    assert.deepEqual(paths(cards), ['/en/industries/banking']);
  });
});

describe('deduplicate, sort and limit', () => {
  const cards = ['/en/insights/agentic-bank', '/en/insights/cloud-scale', '/en/insights/ai-report']
    .map((path) => normalizePageToCard(byPath.get(path), config(), { sourceType: 'parent' }));
  it('removes duplicate destinations, keeping the first', () => {
    const fixed = resolveFixedItems([{ href: '/en/insights/ai-report' }, { href: '/en/insights/ai-report.html' }, { href: '/en/insights/ai-report/' }], byPath, config());
    assert.equal(deduplicateCards(fixed).length, 1);
  });
  it('title ascending and descending', () => {
    assert.deepEqual(sortCards(cards, 'title', 'ascending', 'en').map((c) => c.title), ['AI report', 'Cloud, at scale', 'The agentic bank']);
    assert.deepEqual(sortCards(cards, 'title', 'descending', 'en').map((c) => c.title), ['The agentic bank', 'Cloud, at scale', 'AI report']);
  });
  it('last modified ascending and descending', () => {
    // cloud-scale: modified-date 2026-08-01; the others: when they were last published
    assert.deepEqual(paths(sortCards(cards, 'lastmodified', 'ascending')), ['/en/insights/cloud-scale', '/en/insights/ai-report', '/en/insights/agentic-bank']);
    assert.deepEqual(paths(sortCards(cards, 'lastmodified', 'descending')), ['/en/insights/agentic-bank', '/en/insights/ai-report', '/en/insights/cloud-scale']);
  });
  it('manual: path order for pages (deterministic)', () => {
    assert.deepEqual(paths(sortCards(cards, 'manual', 'ascending')), ['/en/insights/agentic-bank', '/en/insights/ai-report', '/en/insights/cloud-scale']);
  });
  it('maximum items after sorting', () => {
    const c = config({
      source: 'parent', parentpath: '/en/insights', orderby: 'lastModified', sortorder: 'descending', maxitems: '2',
    });
    assert.deepEqual(paths(buildCards(c, { pages: PAGES })), ['/en/insights/agentic-bank', '/en/insights/ai-report']);
    assert.equal(limitCards(cards, Infinity).length, 3);
    assert.equal(limitCards(cards, 0).length, 3);
  });
  it('stable, unique card ids', () => {
    const a = withIds(cards, 'news');
    const b = withIds(cards, 'news');
    assert.deepEqual(a.map((c) => c.id), b.map((c) => c.id));
    assert.equal(new Set(a.map((c) => c.id)).size, 3);
    assert.match(a[0].id, /^news-item-[a-z0-9]+$/);
  });
});

describe('card kinds', () => {
  it('mixed: report pages as reports, pages without an image as panels', () => {
    const report = normalizePageToCard(byPath.get('/en/insights/ai-report'), config());
    const noImage = normalizePageToCard(byPath.get('/en/insights/2026'), config());
    const image = normalizePageToCard(byPath.get('/en/insights/agentic-bank'), config());
    assert.equal(kindOf(report, 'mixed'), 'report');
    assert.equal(kindOf(noImage, 'mixed'), 'panel');
    assert.equal(kindOf(image, 'mixed'), 'image');
    assert.equal(kindOf(applyOverrides(image, { kind: 'stat' }), 'mixed'), 'stat');
    assert.equal(kindOf(image, 'panel'), 'panel');
  });
});

describe('list item cells', () => {
  // a cell as matchCells sees it: its text, a link or an image
  const cell = (value = '', { link, image } = {}) => ({
    textContent: value,
    querySelector: (selector) => {
      if (link && /a\[href\]/.test(selector)) return { getAttribute: () => link };
      if (image && /img|picture/.test(selector)) return {};
      return null;
    },
  });

  const fields = () => [cell('/en/insights/agentic-bank', { link: '/en/insights/agentic-bank' }),
    cell('true'), cell('The agentic bank'), cell('Banking is entering a new era.'),
    cell('', { image: true }), cell('Perspective'), cell('tcs:topic/ai'), cell('Revenue'),
    cell('Read more'), cell('panel'), cell('navy'), cell('agentic-bank'), cell('Read the agentic bank'),
    // Display: Hide Title, Show Description / Image / Eyebrow / Label / Action Label
    cell('true'), cell('false'), cell(''), cell('true'), cell('false'), cell('')];
  const assertRead = (cells) => {
    const text = (field) => cells[field]?.textContent;
    assert.equal(cells.link.querySelector('a[href]').getAttribute('href'), '/en/insights/agentic-bank');
    assert.equal(text('newTab'), 'true');
    assert.equal(text('headline'), 'The agentic bank');
    assert.equal(text('summary'), 'Banking is entering a new era.');
    assert.equal(text('ctaLabel'), 'Read more');
    assert.equal(text('kind'), 'panel');
    assert.equal(text('theme'), 'navy');
    assert.equal(text('ariaLabel'), 'Read the agentic bank');
    assert.equal(text('titleHidden'), 'true');
    assert.equal(text('showDescription'), 'false');
    assert.equal(text('showLabel'), 'false');
  };

  it('are read in the order of the list-item model, with its dialog tabs', () => {
    assert.deepEqual(ITEM_LAYOUT, modelLayout('blocks/list/_list.json', 'list-item'));
    assert.deepEqual(ITEM_FIELDS, ITEM_LAYOUT.filter(Boolean));
  });
  // the model before the title style: CTA style after Open in a new tab (Link tab)
  const fieldsWithCta = () => {
    const [link, newTab, ...content] = fields();
    return [link, newTab, cell('primary'), ...content];
  };
  // the model before the Card hover effect: Title size, Title colour and Description colour at
  // the end (Display tab)
  const fieldsBeforeHover = () => [...fieldsWithCta(), cell('h2'), cell('white'), cell('cdcdcd')];
  // the model before the Show 3-line ellipsis: the Card hover effect last (Display tab, KB-D-081)
  const fieldsBeforeEllipsis = () => [...fieldsBeforeHover(), cell('reveal')];
  // the current model: Show 3-line ellipsis below Show Description (Display tab)
  const fieldsNow = () => {
    const row = fieldsBeforeEllipsis();
    row.splice(16, 0, cell('true')); // after Show Description (cell 15)
    return row;
  };
  const withTabs = ([link, newTab, ctaStyle, ...content]) => [cell(), link, newTab, ctaStyle, cell(),
    ...content.slice(0, 7), cell(), ...content.slice(7)];
  const assertStyle = (cells) => {
    assert.equal(cells.ctaStyle.textContent, 'primary');
    assert.equal(cells.titleSize.textContent, 'h2');
    assert.equal(cells.titleColor.textContent, 'white');
    assert.equal(cells.descriptionColor.textContent, 'cdcdcd');
  };
  it('reads a row with a cell per field (25 cells, starting with the link)', () => {
    const row = fieldsNow();
    assert.equal(row.length, ITEM_FIELDS.length);
    assert.equal(row.length, 25);
    assert.deepEqual(itemLayoutFor(row.length, false), ITEM_FIELDS);
    const cells = matchCells(withoutTabCells(row, ITEM_LAYOUT), ITEM_FIELDS, {});
    assertRead(cells);
    assertStyle(cells);
    assert.equal(cells.descriptionEllipsis.textContent, 'true');
    assert.equal(cells.hoverEffect.textContent, 'reveal');
  });
  it('reads a row as AEM delivers it, with an empty cell per dialog tab (28 cells)', () => {
    const row = withTabs(fieldsNow());
    assert.equal(row.length, ITEM_LAYOUT.length);
    assert.equal(row.length, 28);
    assert.deepEqual(itemLayoutFor(row.length), ITEM_LAYOUT);
    const cells = matchCells(withoutTabCells(row, ITEM_LAYOUT), ITEM_FIELDS, {});
    assertRead(cells);
    assertStyle(cells);
    assert.equal(cells.descriptionEllipsis.textContent, 'true');
    assert.equal(cells.hoverEffect.textContent, 'reveal');
  });
  it('reads a row rendered before the Show 3-line ellipsis (27 cells): the full description', () => {
    const row = withTabs(fieldsBeforeEllipsis());
    assert.equal(row.length, 27);
    const layout = itemLayoutFor(row.length);
    assert.deepEqual(layout, ITEM_LAYOUT_BEFORE_ELLIPSIS);
    const cells = matchCells(withoutTabCells(row, layout), layout.filter(Boolean), {});
    assertRead(cells);
    assertStyle(cells);
    assert.equal(cells.descriptionEllipsis, undefined);
    assert.equal(cells.hoverEffect.textContent, 'reveal');
  });
  it('reads a row rendered before the Show 3-line ellipsis without its tab cells (24 cells)', () => {
    const row = fieldsBeforeEllipsis();
    assert.equal(row.length, 24);
    const layout = itemLayoutFor(row.length, false);
    assert.deepEqual(layout, ITEM_LAYOUT_BEFORE_ELLIPSIS.filter(Boolean));
    const cells = matchCells(withoutTabCells(row, layout), layout.filter(Boolean), {});
    assertRead(cells);
    assertStyle(cells);
    assert.equal(cells.descriptionEllipsis, undefined);
    assert.equal(cells.hoverEffect.textContent, 'reveal');
  });
  it('reads a row rendered before the Card hover effect (26 cells): the List decides', () => {
    const row = withTabs(fieldsBeforeHover());
    assert.equal(row.length, 26);
    const layout = itemLayoutFor(row.length);
    assert.deepEqual(layout, ITEM_LAYOUT_BEFORE_HOVER);
    const cells = matchCells(withoutTabCells(row, layout), layout.filter(Boolean), {});
    assertRead(cells);
    assertStyle(cells);
    assert.equal(cells.hoverEffect, undefined);
  });
  it('reads a row rendered before the Card hover effect without its tab cells (23 cells)', () => {
    const row = fieldsBeforeHover();
    assert.equal(row.length, 23);
    const layout = itemLayoutFor(row.length, false);
    assert.deepEqual(layout, ITEM_LAYOUT_BEFORE_HOVER.filter(Boolean));
    const cells = matchCells(withoutTabCells(row, layout), layout.filter(Boolean), {});
    assertRead(cells);
    assertStyle(cells);
    assert.equal(cells.hoverEffect, undefined);
  });
  it('reads a row rendered before the title style (23 cells, starting with a tab cell)', () => {
    const row = withTabs(fieldsWithCta());
    assert.equal(row.length, 23);
    const layout = itemLayoutFor(row.length, true);
    assert.deepEqual(layout, ITEM_LAYOUT_BEFORE_STYLE);
    const cells = matchCells(withoutTabCells(row, layout), layout.filter(Boolean), {});
    assertRead(cells);
    assert.equal(cells.ctaStyle.textContent, 'primary');
    assert.equal(cells.titleSize, undefined);
  });
  it('reads a row rendered before the title style without its tab cells (20 cells)', () => {
    const row = fieldsWithCta();
    assert.equal(row.length, 20);
    const layout = itemLayoutFor(row.length);
    assert.deepEqual(layout, ITEM_LAYOUT_BEFORE_STYLE.filter(Boolean));
    const cells = matchCells(withoutTabCells(row, layout), layout.filter(Boolean), {});
    assertRead(cells);
    assert.equal(cells.ctaStyle.textContent, 'primary');
  });
  it('gives a card its item\'s Title size, Title colour and Description colour', () => {
    const card = applyOverrides({ title: 'A' }, { titleSize: 'H3', titleColor: 'black', descriptionColor: 'cdcdcd' });
    assert.equal(card.titleSize, 'h3');
    assert.equal(card.titleColor, 'black');
    assert.equal(card.descriptionColor, 'cdcdcd');
    const none = applyOverrides({ title: 'A' }, { titleSize: '96', titleColor: 'red', descriptionColor: '' });
    assert.equal(none.titleSize, undefined);
    assert.equal(none.titleColor, undefined);
    assert.equal(none.descriptionColor, undefined);
  });
  it('reads a row rendered before CTA style (22 cells)', () => {
    const [link, newTab, ...content] = fields();
    const row = [cell(), link, newTab, cell(), ...content.slice(0, 7), cell(), ...content.slice(7)];
    assert.equal(row.length, 22);
    const layout = itemLayoutFor(row.length);
    assert.deepEqual(layout, ITEM_LAYOUT_BEFORE_CTA);
    const cells = matchCells(withoutTabCells(row, layout), layout.filter(Boolean), {});
    assertRead(cells);
    assert.equal(cells.ctaStyle, undefined);
  });
  it('gives a card its item\'s CTA style (else the card style\'s)', () => {
    assert.equal(applyOverrides({ title: 'A' }, { ctaStyle: 'secondary' }).ctaStyle, 'secondary');
    assert.equal(applyOverrides({ title: 'A' }, { ctaStyle: '' }).ctaStyle, undefined);
    assert.equal(applyOverrides({ title: 'A' }, { ctaStyle: 'list' }).ctaStyle, undefined);
  });
  it('reads a row rendered before the Display toggles (16 cells)', () => {
    const [link, newTab, ...content] = fields().slice(0, -ITEM_DISPLAY.length);
    const row = [cell(), link, newTab, cell(), ...content.slice(0, 7), cell(), ...content.slice(7)];
    assert.equal(row.length, 16);
    const layout = itemLayoutFor(row.length);
    const cells = matchCells(withoutTabCells(row, layout), layout.filter(Boolean), {});
    assert.equal(cells.ariaLabel.textContent, 'Read the agentic bank');
    assert.equal(cells.headline.textContent, 'The agentic bank');
    assert.equal(cells.titleHidden, undefined);
    assert.equal(itemLayoutFor(ITEM_LAYOUT.length), ITEM_LAYOUT);
  });
  it('reads a row rendered before CTA style without its tab cells (19 cells)', () => {
    const row = fields();
    assert.equal(row.length, 19);
    const layout = itemLayoutFor(row.length);
    assert.deepEqual(layout, ITEM_LAYOUT_BEFORE_CTA.filter(Boolean));
    const cells = matchCells(withoutTabCells(row, layout), layout.filter(Boolean), {});
    assertRead(cells);
    assert.equal(cells.showEyebrow.textContent, 'true');
  });
  it('reads a row rendered before the Display toggles without its tab cells (13 cells)', () => {
    const row = fields().slice(0, -ITEM_DISPLAY.length);
    assert.equal(row.length, 13);
    const layout = itemLayoutFor(row.length);
    const cells = matchCells(withoutTabCells(row, layout), layout.filter(Boolean), {});
    assert.equal(cells.ariaLabel.textContent, 'Read the agentic bank');
    assert.equal(cells.headline.textContent, 'The agentic bank');
    assert.equal(cells.titleHidden, undefined);
  });
  it('keeps a row whose tab cells have values', () => {
    const row = Array.from({ length: ITEM_LAYOUT.length }, (_, i) => cell(`v${i}`));
    assert.equal(withoutTabCells(row, ITEM_LAYOUT), row);
  });
});

describe('list item display', () => {
  it('shows everything for an item authored before the Display toggles or never changed', () => {
    assert.deepEqual(itemDisplay({}), {
      titleHidden: false,
      showDescription: true,
      showImage: true,
      showEyebrow: true,
      showLabel: true,
      showActionLabel: true,
      descriptionEllipsis: false,
    });
  });
  it('turns a Show option off only for an authored "false", Hide Title on only for "true"', () => {
    const display = itemDisplay({
      titleHidden: 'true', showDescription: 'false', showImage: 'FALSE', showEyebrow: '', showLabel: 'true',
    });
    assert.equal(display.titleHidden, true);
    assert.equal(display.showDescription, false);
    assert.equal(display.showImage, false);
    assert.equal(display.showEyebrow, true);
    assert.equal(display.showLabel, true);
    assert.equal(display.showActionLabel, true);
  });
  it('turns Show Action Label off only for an authored "false" (on by default)', () => {
    assert.equal(itemDisplay({ showActionLabel: 'true' }).showActionLabel, true);
    assert.equal(itemDisplay({ showActionLabel: 'false' }).showActionLabel, false);
    assert.equal(itemDisplay({ showActionLabel: 'FALSE' }).showActionLabel, false);
    assert.equal(itemDisplay({ showActionLabel: '' }).showActionLabel, true);
    assert.equal(itemDisplay({}).showActionLabel, true);
  });
  it('turns Show 3-line ellipsis on only for an authored "true" (off by default)', () => {
    assert.equal(itemDisplay({ descriptionEllipsis: 'true' }).descriptionEllipsis, true);
    assert.equal(itemDisplay({ descriptionEllipsis: 'TRUE' }).descriptionEllipsis, true);
    assert.equal(itemDisplay({ descriptionEllipsis: 'false' }).descriptionEllipsis, false);
    assert.equal(itemDisplay({ descriptionEllipsis: '' }).descriptionEllipsis, false);
    assert.equal(itemDisplay({}).descriptionEllipsis, false);
  });
  it('the List Item model has Show 3-line ellipsis below Show Description, off, shown with it', () => {
    const models = JSON.parse(readFileSync(new URL('../../component-models.json', import.meta.url)));
    const { fields } = models.find((model) => model.id === 'list-item');
    const index = fields.findIndex((f) => f.name === 'descriptionEllipsis');
    assert.equal(fields[index - 1].name, 'showDescription');
    assert.equal(fields[index].component, 'boolean');
    assert.equal(fields[index].label, 'Show 3-line ellipsis');
    assert.equal(fields[index].value, false);
    assert.deepEqual(fields[index].condition, { '!==': [{ var: 'showDescription' }, false] });
  });
  it('the List Item model has Show Action Label on by default, in its Display tab', () => {
    const models = JSON.parse(readFileSync(new URL('../../component-models.json', import.meta.url)));
    const { fields } = models.find((model) => model.id === 'list-item');
    const index = fields.findIndex((f) => f.name === 'showActionLabel');
    assert.equal(fields[index].value, true);
    assert.equal(fields[index].condition, undefined);
    const tab = fields.slice(0, index).reverse().find((f) => f.component === 'tab');
    assert.equal(tab.label, 'Display');
  });
  it('travels with the card of a List Item', () => {
    const card = applyOverrides({ title: 'Page title' }, { showImage: 'false', titleHidden: 'true' });
    assert.equal(card.title, 'Page title');
    assert.equal(card.display.showImage, false);
    assert.equal(card.display.titleHidden, true);
    assert.equal(card.display.showDescription, true);
  });
});

describe('list call to action', () => {
  it('reads Show call to action for Child pages with Panel cards only', () => {
    const panel = { source: 'parent', displayasteaser: 'true', cardstyle: 'panel' };
    assert.equal(config({ ...panel, showcta: 'true' }).showCta, true);
    assert.equal(config({ ...panel, showcta: 'false' }).showCta, false);
    assert.equal(config(panel).showCta, true);
    assert.equal(ctaToggleApplies(config(panel)), true);
  });
  it('elsewhere a value saved before is not read: the cards keep their call to action', () => {
    [
      { source: 'parent', displayasteaser: 'true', cardstyle: 'image' },
      { source: 'parent', displayasteaser: 'true', cardstyle: 'mixed' },
      { source: 'parent', displayasteaser: 'false', cardstyle: 'panel' },
      { source: 'tags', displayasteaser: 'true', cardstyle: 'panel' },
      { source: 'fixed', displayasteaser: 'true', cardstyle: 'panel' },
      {},
    ].forEach((raw) => {
      const cfg = config({ ...raw, showcta: 'false' });
      assert.equal(ctaToggleApplies(cfg), false, JSON.stringify(raw));
      assert.equal(cfg.showCta, true, JSON.stringify(raw));
    });
  });
  it('the toggle is in the List dialog for Child pages + Panel only; Cards keeps its own', () => {
    const models = JSON.parse(readFileSync(new URL('../../component-models.json', import.meta.url)));
    const fieldOf = (id) => models.find((model) => model.id === id).fields.find((f) => f.name === 'showCta');
    const shown = (values) => fieldOf('list').condition.and
      .every(({ '===': [{ var: name }, value] }) => values[name] === value);
    assert.equal(shown({ source: 'parent', displayAsTeaser: true, cardStyle: 'panel' }), true);
    [
      { source: 'parent', displayAsTeaser: true, cardStyle: 'report' },
      { source: 'parent', displayAsTeaser: false, cardStyle: 'panel' },
      { source: 'tags', displayAsTeaser: true, cardStyle: 'panel' },
      { source: 'fixed', displayAsTeaser: true, cardStyle: 'panel' },
    ].forEach((values) => assert.equal(shown(values), false, JSON.stringify(values)));
    assert.equal(fieldOf('cards').condition, undefined);
  });
  it('shows a List Item\'s call to action unless its Show Action Label is off', () => {
    const on = applyOverrides({ title: 'A' }, { showActionLabel: 'true' });
    const off = applyOverrides({ title: 'B' }, { showActionLabel: 'false' });
    const unset = applyOverrides({ title: 'C' }, {});
    assert.equal(showsCta(config(), on.display), true);
    assert.equal(showsCta(config(), off.display), false);
    assert.equal(showsCta(config(), unset.display), true);
    // the List's Show call to action (Child pages + Panel only) never overrides an item
    const listOff = config({
      source: 'parent', displayasteaser: 'true', cardstyle: 'panel', showcta: 'false',
    });
    assert.equal(showsCta(listOff, unset.display), true);
    assert.equal(showsCta(config({ showcta: 'true' }), off.display), false);
  });
  it('decides per item: one List Item\'s toggle leaves the others unchanged', () => {
    const cards = [{ showActionLabel: 'true' }, {}, { showActionLabel: 'true', titleHidden: 'true' },
      { showActionLabel: 'false', titleHidden: 'true' }]
      .map((item, i) => applyOverrides({ title: `Card ${i}` }, item));
    assert.deepEqual(cards.map((card) => showsCta(config(), card.display)), [true, true, true, false]);
  });
  it('cards from the query index (no List Item) follow the List: Child pages + Panel toggle', () => {
    const page = byPath.get('/en/insights/agentic-bank');
    const panel = { source: 'parent', displayasteaser: 'true', cardstyle: 'panel' };
    const off = config({ ...panel, showcta: 'false' });
    const on = config({ ...panel, showcta: 'true' });
    assert.equal(showsCta(off, normalizePageToCard(page, off).display), false);
    assert.equal(showsCta(on, normalizePageToCard(page, on).display), true);
    // another source or card style: the cards keep their call to action
    const tags = config({ source: 'tags', cardstyle: 'panel', showcta: 'false' });
    assert.equal(showsCta(tags, normalizePageToCard(page, tags).display), true);
  });
});
