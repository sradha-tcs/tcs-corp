/*
 * The MarTech tracking modules (scripts/martech): link categories, CTAs, navigation, footer, card,
 * asset, media, form and error contexts, the page referrer, and the XDM mapping of their fields:
 * node --test
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

// the browser globals the modules read
// eslint-disable-next-line no-undef
globalThis.window = { location: { origin: 'https://www.example.com', pathname: '/en/about', search: '' } };

const { assetContext, assetTypeOf, assetClickContext } = await import('../../scripts/martech/assetTracking.js');
const { linkCategoryOf, ctaOf } = await import('../../scripts/martech/clickTracking.js');
const { navigationContext } = await import('../../scripts/martech/navigationTracking.js');
const { footerContext, socialNetworkOf } = await import('../../scripts/martech/footerTracking.js');
const { cardContext } = await import('../../scripts/martech/cardTracking.js');
const { mediaMilestone, mediaContext } = await import('../../scripts/martech/videoTracking.js');
const {
  apiFailure, assetFailure, resourceFailure, sourceOf,
} = await import('../../scripts/martech/errorTracking.js');
const { referrerOf } = await import('../../utils/urls.js');
const { toXdm, dataLayerState } = await import('../../utils/xdm.js');

const ORIGIN = 'https://www.example.com';

/*
 * A fake element tree with the selectors the modules use: tag, .class, [attr], [attr="value"],
 * compound (tag.class) and descendant (".a .b") selectors, comma lists.
 */
function node(spec = '', parent = null, { attrs = {}, text = '' } = {}) {
  const [tag = 'div', ...classes] = spec.split('.');
  const el = {
    tagName: tag.toUpperCase(),
    parentElement: parent,
    textContent: text,
    attrs,
    dataset: Object.fromEntries(Object.entries(attrs)
      .filter(([k]) => k.startsWith('data-'))
      .map(([k, v]) => [k.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase()), v])),
    classList: {
      contains: (name) => classes.includes(name),
      [Symbol.iterator]: () => classes[Symbol.iterator](),
    },
    children: [],
    getAttribute: (name) => attrs[name] ?? null,
    hasAttribute: (name) => name in attrs,
  };
  const simple = (target, sel) => {
    const m = /^([a-z0-9]*)((?:\.[\w-]+)*)((?:\[[^\]]+\])*)$/i.exec(sel);
    if (!m) return false;
    if (m[1] && target.tagName !== m[1].toUpperCase()) return false;
    if (m[2] && !m[2].split('.').filter(Boolean).every((c) => target.classList.contains(c))) return false;
    return (m[3].match(/\[[^\]]+\]/g) || []).every((part) => {
      const [, name, value] = /^\[([\w-]+)(?:="([^"]*)")?\]$/.exec(part);
      return value === undefined ? name in target.attrs : target.attrs[name] === value;
    });
  };
  const ancestors = (target) => {
    const list = [];
    for (let p = target.parentElement; p; p = p.parentElement) list.push(p);
    return list;
  };
  const one = (target, selector) => {
    const parts = selector.trim().split(/\s+/);
    if (!simple(target, parts.pop())) return false;
    let chain = ancestors(target);
    return parts.reverse().every((part) => {
      const index = chain.findIndex((a) => simple(a, part));
      if (index < 0) return false;
      chain = chain.slice(index + 1);
      return true;
    });
  };
  el.matches = (selector) => selector.split(',').some((s) => one(el, s));
  el.closest = (selector) => [el, ...ancestors(el)].find((t) => t.matches(selector)) || null;
  el.contains = (other) => other === el || ancestors(other).includes(el);
  el.querySelector = (selector) => {
    const all = (t) => t.children.flatMap((c) => [c, ...all(c)]);
    return all(el).find((t) => t.matches(selector)) || null;
  };
  el.add = (childSpec, options) => {
    const child = node(childSpec, el, options);
    el.children.push(child);
    return child;
  };
  return el;
}

describe('assetTracking', () => {
  it('types PDF, PPT and Excel files', () => {
    assert.equal(assetTypeOf('report.PDF'), 'pdf');
    assert.equal(assetTypeOf('deck.pptx?x=1'), 'ppt');
    assert.equal(assetTypeOf('results.xlsx'), 'excel');
    assert.equal(assetTypeOf('/en/about'), '');
  });
  it('recognises OpenAPI, Dynamic Media, DAM and media bus assets', () => {
    assert.deepEqual(assetContext('https://delivery-p1-e2.adobeaemcloud.com/adobe/assets/urn:aaid:aem:1234/original/as/annual-report.pdf', ORIGIN), {
      assetType: 'pdf', assetName: 'annual-report.pdf', assetSource: 'openapi', assetId: 'urn:aaid:aem:1234',
    });
    assert.equal(assetContext('https://s7.example.net/is/image/tcs/hero', ORIGIN).assetSource, 'dynamic-media');
    assert.equal(assetContext('https://s7.example.net/is/image/tcs/hero', ORIGIN).assetType, 'image');
    assert.equal(assetContext('https://x.example.net/adobe/dynamicmedia/deliver/dm-aid--42/photo.jpg', ORIGIN).assetId, 'dm-aid--42');
    assert.equal(assetContext('/content/dam/tcs-corp/en/brochure.pdf', ORIGIN).assetSource, 'dam');
    assert.equal(assetContext('/en/media_1a2b3c4d5e6f.png?width=750', ORIGIN).assetSource, 'media-bus');
    assert.equal(assetContext('/en/files/q3.xlsx', ORIGIN).assetSource, 'site');
    assert.equal(assetContext('https://other.example.org/a.pdf', ORIGIN).assetSource, 'external');
  });
  it('leaves pages and other protocols out', () => {
    assert.deepEqual(assetContext('/en/about', ORIGIN), {});
    assert.deepEqual(assetContext('mailto:a@example.com', ORIGIN), {});
  });
  it('marks file links as downloads, not image links', () => {
    const pdf = { href: `${ORIGIN}/en/a.pdf`, hasAttribute: () => false };
    const img = { href: `${ORIGIN}/en/a.png`, hasAttribute: () => false };
    assert.equal(assetClickContext(null, pdf).download, true);
    assert.equal(assetClickContext(null, img).download, undefined);
    assert.deepEqual(assetClickContext(null, { href: `${ORIGIN}/en/about`, hasAttribute: () => false }), {});
  });
});

describe('clickTracking', () => {
  const page = { origin: ORIGIN, path: '/en/about' };
  it('categorises links', () => {
    assert.equal(linkCategoryOf('/en/contact', page), 'internal');
    assert.equal(linkCategoryOf('https://www.tata.com/', page), 'external');
    assert.equal(linkCategoryOf('/en/report.pdf', page), 'download');
    assert.equal(linkCategoryOf('#anchor-team', page), 'anchor');
    assert.equal(linkCategoryOf('/en/careers#jobs', page), 'internal');
    assert.equal(linkCategoryOf('mailto:a@example.com', page), 'email');
    assert.equal(linkCategoryOf('tel:+911234567', page), 'phone');
    assert.equal(linkCategoryOf('', page), 'none');
    assert.equal(linkCategoryOf('ftp://files.example.com/a', page), 'other');
  });
  it('recognises calls to action and their variant', () => {
    assert.deepEqual(ctaOf(node('a.button.primary')), { cta: true, ctaType: 'primary' });
    assert.deepEqual(ctaOf(node('a.link-button')), { cta: true, ctaType: 'link' });
    assert.deepEqual(ctaOf(node('a', null, { attrs: { 'data-cmp-interaction': 'cta' } })), { cta: true, ctaType: undefined });
    assert.deepEqual(ctaOf(node('a')), {});
  });
});

describe('navigationTracking', () => {
  const header = node('header');
  const wrapper = header.add('div.nav-wrapper');
  const brand = wrapper.add('div.section.nav-brand').add('a.tcs-header-brand');
  const tools = wrapper.add('div.section.nav-tools');
  const group = tools.add('a.tcs-header-group');
  const toggle = tools.add('button.tcs-header-menu-toggle');
  const item = wrapper.add('div.tcs-header-menu-drawer').add('li.tcs-accordion-item');
  const l1 = item.add('div.tcs-accordion-header').add('a.tcs-accordion-label', { text: 'Industries' });
  const l2 = item.add('ul.tcs-accordion-submenu').add('a.tcs-submenu-link', { text: 'Banking' });
  const panel = wrapper.add('div.tcs-header-l3-panel');
  const l3 = panel.add('ul.tcs-header-l3-list', { attrs: { 'aria-label': 'Consulting' } }).add('a.tcs-header-l3-link');

  it('names the logo, utility links and menu toggle', () => {
    assert.deepEqual(navigationContext(brand), { navArea: 'header', navType: 'logo', navLevel: undefined, navParent: undefined });
    assert.equal(navigationContext(group).navType, 'utility');
    assert.equal(navigationContext(toggle).navType, 'menu-toggle');
  });
  it('gives the menu levels and the parent item', () => {
    assert.deepEqual(navigationContext(l1), { navArea: 'header', navType: 'menu', navLevel: 1, navParent: undefined });
    assert.deepEqual(navigationContext(l2), { navArea: 'header', navType: 'megamenu', navLevel: 2, navParent: 'Industries' });
    assert.deepEqual(navigationContext(l3), { navArea: 'header', navType: 'megamenu', navLevel: 3, navParent: 'Consulting' });
  });
  it('is empty outside the header', () => {
    assert.deepEqual(navigationContext(node('main').add('a')), {});
    assert.deepEqual(navigationContext(node('main').add('div.tcs-header.block').add('a.tcs-header-brand')), {});
  });
});

describe('footerTracking', () => {
  const footer = node('footer');
  const social = footer.add('ul.footer-social').add('a', { attrs: { href: 'https://www.linkedin.com/company/x' } });
  social.href = 'https://www.linkedin.com/company/x';
  const legal = footer.add('div.footer-bar').add('nav.footer-links').add('a');
  const column = footer.add('div.section').add('a');

  it('tells social, legal and other footer links apart', () => {
    assert.deepEqual(footerContext(social, social), { footerType: 'social', socialNetwork: 'linkedin' });
    assert.deepEqual(footerContext(legal, legal), { footerType: 'legal', socialNetwork: undefined });
    assert.equal(footerContext(column).footerType, 'links');
    assert.deepEqual(footerContext(node('main').add('a')), {});
  });
  it('derives the social network from the host', () => {
    assert.equal(socialNetworkOf('https://x.com/tcs'), 'x');
    assert.equal(socialNetworkOf('https://m.youtube.com/@tcs'), 'youtube');
    assert.equal(socialNetworkOf('not a url'), '');
  });
});

describe('cardTracking', () => {
  const block = node('div.list.block.card-list.style-panel');
  const card = block.add('ul.list-items').add('li.list-item', { attrs: { 'data-cmp-position': '2', 'data-cmp-category': 'press-release' } });
  const link = card.add('a');
  const feature = block.add('article.list-feature', { attrs: { 'data-cmp-position': '1' } }).add('a');
  const next = block.add('button');

  it('gives the card style, category and featured flag', () => {
    assert.deepEqual(cardContext(link), {
      cardList: 'list', cardStyle: 'panel', cardFeatured: undefined, cardCategory: 'press-release',
    });
    assert.equal(cardContext(feature).cardFeatured, true);
  });
  it('is empty for the controls and outside card lists', () => {
    assert.deepEqual(cardContext(next), {});
    assert.deepEqual(cardContext(node('div.teaser').add('a')), {});
  });
});

describe('videoTracking', () => {
  it('names the milestones', () => {
    assert.equal(mediaMilestone('play', { firstPlay: true }), 'start');
    assert.equal(mediaMilestone('play'), 'resume');
    assert.equal(mediaMilestone('pause'), 'pause');
    assert.equal(mediaMilestone('pause', { ended: true }), undefined);
    assert.equal(mediaMilestone('ended'), 'complete');
    assert.equal(mediaMilestone('progress'), 'progress');
  });
  it('starts once per source, and again after the end', () => {
    const video = { tagName: 'VIDEO', currentSrc: `${ORIGIN}/content/dam/tcs-corp/film.mp4`, duration: 61.4 };
    assert.deepEqual(mediaContext(video, 'play'), {
      milestone: 'start', mediaType: 'video', mediaName: 'film.mp4', mediaSource: 'dam', assetId: undefined, duration: 61,
    });
    assert.equal(mediaContext(video, 'play').milestone, 'resume');
    assert.equal(mediaContext(video, 'ended').milestone, 'complete');
    assert.equal(mediaContext(video, 'play').milestone, 'start');
  });
});

describe('errorTracking', () => {
  it('reports the site’s failed data requests and server errors only', () => {
    assert.deepEqual(apiFailure({ url: '/en/placeholders.json?x=1', status: 404, origin: ORIGIN }), { value: '404', source: '/en/placeholders.json' });
    assert.deepEqual(apiFailure({ url: '/en/references/nav.plain.html', status: 404, origin: ORIGIN }), { value: '404', source: '/en/references/nav.plain.html' });
    assert.deepEqual(apiFailure({ url: `${ORIGIN}/query-index.json`, status: 503, origin: ORIGIN }), { value: '503', source: '/query-index.json' });
    assert.deepEqual(apiFailure({ url: '/en/data/authors.json', network: true, origin: ORIGIN }), { value: 'network', source: '/en/data/authors.json' });
    assert.equal(apiFailure({ url: '/language-masters/en/', status: 404, origin: ORIGIN }), null);
    assert.equal(apiFailure({ url: '/en/a.json', status: 200, origin: ORIGIN }), null);
    assert.equal(apiFailure({ url: 'https://edge.adobedc.net/ee', status: 500, origin: ORIGIN }), null);
  });
  it('describes failed assets without their query string', () => {
    assert.deepEqual(assetFailure({ tagName: 'IMG', currentSrc: `${ORIGIN}/en/media_1a2b3c4d5e6f.png?width=750` }, ORIGIN), {
      value: 'img', source: '/en/media_1a2b3c4d5e6f.png', assetType: 'image',
    });
    assert.equal(assetFailure({ tagName: 'IMG', src: 'data:image/png;base64,xx' }, ORIGIN), null);
    assert.equal(assetFailure({ tagName: 'DIV' }, ORIGIN), null);
    assert.equal(sourceOf('https://cdn.example.net/a.js?v=1#x', ORIGIN), 'https://cdn.example.net/a.js');
  });
});

describe('resource timing failures', () => {
  it('reads failed requests and assets from resource timing entries', () => {
    assert.deepEqual(resourceFailure({ name: `${ORIGIN}/en/placeholders.json`, initiatorType: 'fetch', responseStatus: 404 }, ORIGIN), {
      kind: 'api', info: { value: '404', source: '/en/placeholders.json' },
    });
    assert.deepEqual(resourceFailure({ name: `${ORIGIN}/en/media_1a2b3c4d5e6f.jpg?w=750`, initiatorType: 'img', responseStatus: 404 }, ORIGIN), {
      kind: 'asset', info: { value: 'img', source: '/en/media_1a2b3c4d5e6f.jpg', assetType: 'image' },
    });
    assert.equal(resourceFailure({ name: `${ORIGIN}/en/a.json`, initiatorType: 'fetch', responseStatus: 200 }, ORIGIN), null);
    assert.equal(resourceFailure({ name: `${ORIGIN}/en/a.png`, initiatorType: 'img', responseStatus: 200 }, ORIGIN), null);
    // cross-origin without Timing-Allow-Origin: no status
    assert.equal(resourceFailure({ name: 'https://cdn.example.net/a.png', initiatorType: 'img', responseStatus: 0 }, ORIGIN), null);
    assert.equal(resourceFailure({ name: `${ORIGIN}/en/page`, initiatorType: 'navigation', responseStatus: 404 }, ORIGIN), null);
  });
});

describe('page referrer', () => {
  it('keeps the address without query string and tells internal from external', () => {
    assert.deepEqual(referrerOf('https://www.google.com/search?q=tcs', ORIGIN), { referrer: 'https://www.google.com/search', referrerType: 'external' });
    assert.deepEqual(referrerOf(`${ORIGIN}/en/?utm=1#top`, ORIGIN), { referrer: `${ORIGIN}/en/`, referrerType: 'internal' });
    assert.deepEqual(referrerOf('', ORIGIN), { referrer: '', referrerType: 'direct' });
    assert.deepEqual(referrerOf('android-app://com.example', ORIGIN), { referrer: '', referrerType: 'direct' });
  });
});

describe('XDM mapping of the MarTech fields', () => {
  const state = dataLayerState([{ page: { 'page-1': { pageName: 'en:about', pageURL: `${ORIGIN}/en/about`, referrerType: 'external' } } }]);
  const info = {
    eventId: 'e1', eventTimestamp: '2026-12-01T10:00:00.000Z', schemaVersion: '1.0',
  };
  it('sends the referrer as web.webReferrer on the page view', () => {
    const xdm = toXdm({ event: 'page:view', eventInfo: { ...info, path: 'page.page-1', referrer: 'https://www.google.com/search' } }, state, { tenantId: 'tenant' });
    assert.equal(xdm.web.webReferrer.URL, 'https://www.google.com/search');
    // eslint-disable-next-line no-underscore-dangle
    assert.equal(xdm._tenant.tcs.page.referrerType, 'external');
  });
  it('sends the click context in the tcs interaction object', () => {
    const xdm = toXdm({
      event: 'cmp:click',
      eventInfo: {
        ...info, path: 'page.page-1', linkCategory: 'download', assetType: 'pdf', assetSource: 'openapi', navType: 'logo',
      },
    }, state, { tenantId: 'tenant' });
    // eslint-disable-next-line no-underscore-dangle
    const { interaction } = xdm._tenant.tcs;
    assert.deepEqual([interaction.linkCategory, interaction.assetType, interaction.assetSource, interaction.navType], ['download', 'pdf', 'openapi', 'logo']);
  });
  it('maps cmp:formField', () => {
    assert.equal(toXdm({ event: 'cmp:formField', eventInfo: { ...info, path: 'component.form-1', fieldName: 'email' } }, state).eventType, 'tcs.formFieldInteraction');
  });
});
