// llms.txt (the site's summary for AI tools, llmstxt.org format; KB-D-129): node --test
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LOCALES, REVIEW_ROOTS } from '../../utils/site.js';

const text = readFileSync(new URL('../../llms.txt', import.meta.url), 'utf8');
const lines = text.split('\n');
const links = [...text.matchAll(/\]\(([^)]+)\)/g)].map(([, href]) => href);

describe('llms.txt', () => {
  it('starts with the site name (H1) and a one-line summary (blockquote)', () => {
    assert.match(lines[0], /^# \S/);
    assert.ok(lines.some((line) => line.startsWith('> ')), 'a blockquote summary');
    assert.equal(lines.filter((line) => line.startsWith('# ')).length, 1, 'one H1');
  });

  it('lists pages in link sections (H2)', () => {
    assert.ok(lines.some((line) => line.startsWith('## ')));
    assert.ok(links.length > 0);
  });

  it('links only to site paths below a locale or a review root (no hosts)', () => {
    const roots = [...LOCALES.map(({ code }) => `/${code}`), ...REVIEW_ROOTS];
    links.forEach((href) => {
      assert.ok(href.startsWith('/') && !href.startsWith('//'), href);
      assert.ok(roots.some((root) => href === root || href.startsWith(`${root}/`)), href);
    });
  });

  it('names every locale the site publishes', () => {
    LOCALES.forEach(({ code }) => assert.ok(text.includes(`/${code}/`), code));
  });
});
