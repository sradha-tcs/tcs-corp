// Gen Carousel header: the Title, Heading type, Description and CTA fields at the top of the
// Content tab (model) and what the header shows (blocks/gen-carousel/gen-carousel-intro.js).
// node --test
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  CTA_STYLES, DEFAULT_CTA_STYLE, DEFAULT_HEADING, HEADER_BLOCKS, INTRO_KEYS, ctaHref, headerCount,
  readIntro,
} from '../../blocks/gen-carousel/gen-carousel-intro.js';

const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
const model = JSON.parse(read('component-models.json')).find((m) => m.id === 'gen-carousel');
const names = model.fields.map((f) => f.name);
const field = (name) => model.fields.find((f) => f.name === name);
// a script URL, built so the test itself has none
const SCRIPT_URL = ['javascript', 'alert(1)'].join(':');

describe('Gen Carousel header: model', () => {
  it('adds the six fields at the top of the Content tab, above Style', () => {
    assert.deepEqual(names.slice(0, 8), ['contentTab', 'title', 'headingLevel', 'description', 'ctaLink', 'ctaLabel', 'ctaStyle', 'style']);
  });

  it('keeps the existing fields after them, in their order', () => {
    const at = names.indexOf('style');
    assert.deepEqual(names.slice(at, at + 5), ['style', 'carouselNavigation', 'arrowNavigationStyle', 'carouselAriaLabel', 'carouselInterval']);
  });

  it('has the labels, types and defaults asked for', () => {
    assert.deepEqual([field('title').component, field('title').label], ['text', 'Title']);
    assert.equal(field('title').description, 'The heading of the carousel, e.g. Feature card carousel.');
    assert.equal(field('headingLevel').label, 'Heading type');
    assert.equal(field('headingLevel').value, 'h2');
    assert.deepEqual(field('headingLevel').options.map((o) => o.value), ['h1', 'h2', 'h3', 'h4', 'h5', 'h6']);
    assert.deepEqual([field('description').component, field('description').label], ['richtext', 'Description']);
    assert.deepEqual([field('ctaLink').component, field('ctaLink').label], ['aem-content', 'CTA link']);
    assert.deepEqual([field('ctaLabel').component, field('ctaLabel').label], ['text', 'CTA text']);
    assert.equal(field('ctaStyle').label, 'CTA style');
    assert.equal(field('ctaStyle').value, DEFAULT_CTA_STYLE);
    assert.deepEqual(field('ctaStyle').options.map((o) => o.value), Object.keys(CTA_STYLES));
  });

  it('passes the fields from the section to the block (scripts.js)', () => {
    const scripts = read('scripts/scripts.js');
    assert.ok(scripts.includes(`[${INTRO_KEYS.map((k) => `'${k}'`).join(', ')}]`));
  });
});

describe('Gen Carousel header: content', () => {
  it('shows nothing when nothing is authored', () => {
    assert.equal(readIntro({}), null);
    assert.equal(readIntro({ headinglevel: 'h3', ctastyle: 'primary' }), null, 'options alone');
    assert.equal(readIntro({ ctalabel: 'View all' }), null, 'a CTA needs its link');
  });

  it('reads the title, heading level and description', () => {
    assert.deepEqual(readIntro({ title: ' Feature card carousel ', headinglevel: 'H3', description: '<p>Intro</p>' }), {
      title: 'Feature card carousel', level: 'h3', description: '<p>Intro</p>', cta: null,
    });
  });

  it('defaults to H2 and the text link (also when a value is missing or unknown)', () => {
    assert.equal(readIntro({ title: 'A' }).level, DEFAULT_HEADING);
    assert.equal(readIntro({ title: 'A', headinglevel: 'h7' }).level, 'h2');
    assert.equal(readIntro({ ctalink: '/en/about', ctalabel: 'About' }).cta.style, 'text-link');
    assert.equal(readIntro({ ctalink: '/en/about', ctalabel: 'About', ctastyle: 'fancy' }).cta.style, 'text-link');
  });

  it('builds the CTA, with a fallback label without CTA text', () => {
    assert.deepEqual(readIntro({ ctalink: '/en/about', ctalabel: 'View all', ctastyle: 'secondary' }).cta, {
      href: '/en/about', text: 'View all', style: 'secondary',
    });
    assert.equal(readIntro({ ctalink: '/en/about' }, { ctaFallback: 'View all' }).cta.text, 'View all');
  });

  it('keeps only safe links; AEM paths become published paths outside author', () => {
    assert.equal(ctaHref(SCRIPT_URL, false), '');
    assert.equal(ctaHref('https://www.tcs.com/', false), 'https://www.tcs.com/');
    assert.equal(ctaHref('/content/tcs-corp/us/en/about.html', false), '/en/about');
    assert.equal(ctaHref('/content/tcs-corp/us/en/about.html', true), '/content/tcs-corp/us/en/about.html', 'the editor keeps the AEM path');
    assert.equal(readIntro({ ctalink: SCRIPT_URL, ctalabel: 'x' }), null);
  });
});

describe('Gen Carousel header: authored blocks', () => {
  it('counts the Title, Text and Button Blocks before the first slide', () => {
    assert.deepEqual(HEADER_BLOCKS, ['title-block', 'text-block', 'button-block']);
    assert.equal(headerCount([['title-block', 'block'], ['text-block'], ['button-block'], ['hero'], ['teaser']]), 3);
    assert.equal(headerCount([['title-block'], ['hero'], ['text-block']]), 1);
  });

  it('counts none when the carousel starts with a slide (the section fields make the header)', () => {
    assert.equal(headerCount([['hero'], ['title-block'], ['teaser']]), 0);
    assert.equal(headerCount([['teaser'], ['cards']]), 0);
    assert.equal(headerCount([[], ['title-block']]), 0);
    assert.equal(headerCount([]), 0);
  });

  it('counts every content when there are only header blocks', () => {
    assert.equal(headerCount([['title-block'], ['button-block']]), 2);
  });

  it('offers the three header blocks in the carousel, before the slide components', () => {
    const filter = JSON.parse(read('component-filters.json')).find((f) => f.id === 'gen-carousel');
    assert.deepEqual(filter.components, ['title-block', 'text-block', 'button-block', 'hero', 'teaser', 'video', 'cards']);
  });
});
