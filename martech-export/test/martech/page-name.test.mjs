/*
 * The page name and site sections of a path (utils/page-name.js, MarTech package): node --test
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { rootOf, sectionsOf } from '../../utils/page-name.js';

describe('rootOf', () => {
  it('takes the longest matching site root', () => {
    assert.equal(rootOf('/en/about', ['/en', '/en/about']), '/en/about');
    assert.equal(rootOf('/de-de/x', ['/en', '/de-de/']), '/de-de');
    assert.equal(rootOf('/english', ['/en']), '');
    assert.equal(rootOf('/en/x'), '');
  });
});

describe('sectionsOf', () => {
  it('names the page from its path below the root', () => {
    assert.deepEqual(sectionsOf('/en/what-we-do/industries', '/en'), { siteSection: 'what-we-do', subSection: 'industries', pageName: 'en:what-we-do:industries' });
    assert.deepEqual(sectionsOf('/en/', '/en'), { siteSection: 'home', subSection: '', pageName: 'en:home' });
    assert.deepEqual(sectionsOf('/about/team.html'), { siteSection: 'about', subSection: 'team', pageName: 'about:team' });
    assert.equal(sectionsOf('/').pageName, 'home');
  });
});
