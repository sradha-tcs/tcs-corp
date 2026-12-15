/*
 * Template decorator (decorators/template-decorator.js): the article and press release templates
 * add a Page Header only when the page has neither a Page Header nor a Hero. node --test
 */
import {
  describe, it, before, after,
} from 'node:test';
import assert from 'node:assert/strict';
import { ensurePageHeader } from '../../decorators/template-decorator.js';

/** a minimal element: class names, children, querySelector for one or more class selectors */
function element(className = '') {
  const el = {
    className,
    children: [],
    append(...nodes) { el.children.push(...nodes); },
    prepend(...nodes) { el.children.unshift(...nodes); },
    querySelector(selector) {
      const classes = selector.split(',').map((part) => part.trim().replace(/^\./, ''));
      const walk = (nodes) => nodes.find((node) => classes.some((c) => node.className.split(' ').includes(c)))
        || nodes.map((node) => walk(node.children)).find(Boolean);
      return walk(el.children) || null;
    },
  };
  return el;
}

/** a main element with one section holding a block of the given class */
function mainWith(blockClass) {
  const main = element();
  const section = element();
  if (blockClass) section.append(element(blockClass));
  main.append(section);
  return main;
}

describe('ensurePageHeader', () => {
  let saved;
  before(() => {
    saved = global.document;
    global.document = { createElement: () => element() };
  });
  after(() => { global.document = saved; });

  it('adds a Page Header as the first section when the page has none', () => {
    const main = mainWith('teaser');
    ensurePageHeader(main);
    assert.equal(main.children.length, 2);
    assert.equal(main.children[0].children[0].className, 'page-header');
  });

  it('adds nothing when the page has a Page Header', () => {
    const main = mainWith('page-header');
    ensurePageHeader(main);
    assert.equal(main.children.length, 1);
  });

  it('adds nothing when the page has a Hero (any variation)', () => {
    ['hero', 'hero variation-article-case-study', 'hero variation-minimal-text'].forEach((cls) => {
      const main = mainWith(cls);
      ensurePageHeader(main);
      assert.equal(main.children.length, 1, cls);
    });
  });

  it('adds a Page Header next to blocks whose class only contains "hero"', () => {
    const main = mainWith('superhero-banner');
    ensurePageHeader(main);
    assert.equal(main.children.length, 2);
  });
});
