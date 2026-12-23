// The site menu's page order (utils/menu-order.js): node --test (npm test)
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { menuRank, sortMenuChildren } from '../../utils/menu-order.js';

const titles = (list) => list.map(({ title }) => title);
const pages = (...list) => list.map((title) => ({ title }));

describe('menu order', () => {
  it('lists the first level in the design order (Figma Mobile navigation 2963-3302)', () => {
    const sorted = sortMenuChildren(pages('Who We are', 'What we do', 'News & Events', 'Investors', 'Insights', 'Careers'), 1);
    assert.deepEqual(titles(sorted), ['What we do', 'Who We are', 'Insights', 'Careers', 'News & Events', 'Investors']);
  });

  it('lists the second level in the design order (Figma 5007-1364), Products as Products & Platforms', () => {
    const sorted = sortMenuChildren(pages('Services', 'Research & Innovation', 'Products', 'Partnerships', 'Industries', 'Customers'), 2);
    assert.deepEqual(titles(sorted), ['Industries', 'Services', 'Products', 'Customers', 'Partnerships', 'Research & Innovation']);
  });

  it('puts the pages the design does not list after its pages, A to Z', () => {
    const sorted = sortMenuChildren(pages('Sustainability', 'Careers', 'Alumni', 'What we do'), 1);
    assert.deepEqual(titles(sorted), ['What we do', 'Careers', 'Alumni', 'Sustainability']);
  });

  it('lists the third level A to Z (Figma 5007-1384)', () => {
    const sorted = sortMenuChildren(pages('TCS Interactive', 'Cloud', 'Consulting', 'AI-led Data centers'), 3);
    assert.deepEqual(titles(sorted), ['AI-led Data centers', 'Cloud', 'Consulting', 'TCS Interactive']);
  });

  it('matches titles without regard to case or surrounding spaces', () => {
    assert.equal(menuRank('  who we are ', 1), 1);
    assert.equal(menuRank('Industries', 3), -1);
  });
});
