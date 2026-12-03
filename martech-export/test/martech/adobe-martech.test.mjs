/*
 * The configuration and the pure rules around Adobe's aem-martech plugin
 * (scripts/martech/martechConfig.js, KB-D-080): node --test
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

const {
  ALLOY_INSTANCE_NAME, MARTECH_ENVIRONMENTS, forwardsToWebSdk, martechSettingsFor, mergeXdm, ootbDataLayerEntry,
  withoutProjectState, xdmStateOf,
} = await import('../../scripts/martech/martechConfig.js');

describe('martechSettingsFor', () => {
  it('runs on the local preview and *.aem.page with the development settings', () => {
    const local = martechSettingsFor('localhost');
    assert.equal(local.environment, 'dev');
    assert.equal(local.datastreamId, MARTECH_ENVIRONMENTS.dev.datastreamId);
    assert.match(local.launchUrls[0], /-development\.min\.js$/);
    assert.equal(martechSettingsFor('sravan--tcs-corp--sradha-tcs.aem.page').environment, 'stage');
  });
  it('is off on *.aem.live and the production domain until production values exist', () => {
    assert.equal(martechSettingsFor('main--tcs-corp--sradha-tcs.aem.live'), null);
    assert.equal(martechSettingsFor('www.tcs.com'), null);
  });
  it('names the Web SDK instance apart from a Tags extension\'s alloy', () => {
    assert.notEqual(ALLOY_INSTANCE_NAME, 'alloy');
  });
  it('returns a copy of the Tags URLs', () => {
    martechSettingsFor('localhost').launchUrls.push('x');
    assert.equal(MARTECH_ENVIRONMENTS.dev.launchUrls.length, 1);
  });
});

describe('ootbDataLayerEntry', () => {
  it('builds the tutorial entry, the URL without query string or fragment', () => {
    const entry = ootbDataLayerEntry({
      pageType: 'home', title: 'Home', url: 'https://x.aem.page/en/?q=secret#top', ecid: '123',
    });
    assert.deepEqual(entry.pageContext, {
      pageType: 'home', pageName: 'Home', eventType: 'visibilityHidden', maxXOffset: 0, maxYOffset: 0, minXOffset: 0, minYOffset: 0,
    });
    // eslint-disable-next-line no-underscore-dangle
    assert.equal(entry._experienceplatform.identification.core.ecid, '123');
    assert.deepEqual(entry.web, { webPageDetails: { name: 'Home', URL: 'https://x.aem.page/en/' } });
  });
  it('adds the referrer only when there is one', () => {
    assert.deepEqual(ootbDataLayerEntry({ title: 'A', url: '/a', referrer: 'https://www.google.com/search' }).web.webReferrer, { URL: 'https://www.google.com/search' });
    assert.equal(ootbDataLayerEntry({ title: 'A', url: '/a' }).web.webReferrer, undefined);
  });
});

describe('forwardsToWebSdk', () => {
  it('forwards only events in the plugin format (with xdm)', () => {
    assert.equal(forwardsToWebSdk({ event: 'custom', xdm: { eventType: 'custom' } }), true);
    assert.equal(forwardsToWebSdk({ event: 'cmp:click', eventInfo: { path: 'component.x' } }), false);
    assert.equal(forwardsToWebSdk({ event: 'page:view', eventInfo: {} }), false);
    assert.equal(forwardsToWebSdk(null), false);
  });
});

describe('XDM merge', () => {
  it('keeps the event’s web.webInteraction and adds the state’s page details', () => {
    const xdm = {
      eventType: 'web.webinteraction.linkClicks',
      web: { webInteraction: { name: 'Read', type: 'exit' }, webPageDetails: { URL: 'https://x/en/?q=1' } },
    };
    const merged = mergeXdm(xdm, { web: { webPageDetails: { name: 'Home', URL: 'https://x/en/' } } });
    assert.deepEqual(merged.web, {
      webInteraction: { name: 'Read', type: 'exit' }, webPageDetails: { URL: 'https://x/en/', name: 'Home' },
    });
    assert.equal(merged.eventType, 'web.webinteraction.linkClicks');
  });
  it('skips empty state values', () => {
    const merged = mergeXdm({ identification: { core: { ecid: 'E1' } } }, { identification: { core: { ecid: null } } });
    assert.equal(merged.identification.core.ecid, 'E1');
  });
  it('leaves the project’s page and component state out', () => {
    const entries = [
      { page: { 'page-1': { 'dc:title': 'Home' } } },
      { component: { 'hero-1': {} } },
      { event: 'cmp:click', eventInfo: {} },
      { pageContext: { pageType: 'home' }, web: { webPageDetails: { name: 'Home' } } },
    ];
    assert.deepEqual(xdmStateOf(entries), { pageContext: { pageType: 'home' }, web: { webPageDetails: { name: 'Home' } } });
    assert.deepEqual(xdmStateOf([], () => ({ page: {}, web: { a: 1 } })), { web: { a: 1 } });
    assert.deepEqual(withoutProjectState({ page: 1, component: 2, web: 3 }), { web: 3 });
  });
});
