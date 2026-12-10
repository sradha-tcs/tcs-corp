/* Unit tests of the Canvas answers (scripts/canvas/canvas-response.js, the dummy model): npm test */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  answerFor, contextMessages, detectTopic, isMeaningful, pageImage, refinementsFor, relatedPages,
  revealTiming, validatePrompt, wordsOf,
} from '../../scripts/canvas/canvas-response.js';
import { parseInline, parseMarkdown } from '../../scripts/canvas/canvas-markdown.js';
import {
  CONTEXT_WINDOW_TURNS, MAX_PROMPT_LENGTH, RELATED_LIMIT, WORD_REVEAL_MAX_DURATION,
  WORD_REVEAL_MAX_INTERVAL,
} from '../../scripts/canvas/canvas-config.js';

const answers = JSON.parse(fs.readFileSync(new URL('../../scripts/canvas/data/canvas-answers.json', import.meta.url)));
const ask = (...prompts) => prompts.map((content) => ({ role: 'user', content }));

describe('validatePrompt', () => {
  it('empty, too long, meaningless or valid', () => {
    assert.equal(validatePrompt('  '), 'empty');
    assert.equal(validatePrompt('ab'.repeat(MAX_PROMPT_LENGTH)), 'too-long');
    assert.equal(validatePrompt('ab'.repeat(MAX_PROMPT_LENGTH / 2)), '');
    assert.equal(validatePrompt('A'), 'unclear');
    assert.equal(validatePrompt('How can AI help my business?'), '');
  });
});

describe('isMeaningful', () => {
  it('a single letter, digits or punctuation only, one character repeated: no', () => {
    ['A', 'a', ' a? ', '?', '!!!', '123', '2026', 'aaaa', 'zz', 'x.x', '...'].forEach((prompt) => {
      assert.equal(isMeaningful(prompt), false, prompt);
    });
  });

  it('two letters or digits with a letter, a word, a question: yes', () => {
    ['AI', 'ai', '5G', 'ok', 'Cloud', 'Agentic AI', 'Où êtes-vous ?', 'Café'].forEach((prompt) => {
      assert.equal(isMeaningful(prompt), true, prompt);
    });
  });

  it('one character is a word in Chinese, Japanese and Korean', () => {
    ['云', 'AI と', '클'].forEach((prompt) => assert.equal(isMeaningful(prompt), true, prompt));
  });
});

describe('contextMessages', () => {
  const turn = (i, status = 'complete') => ({ prompt: `q${i}`, answer: `a${i}`, status });

  it('keeps the last turns with an answer, then the question', () => {
    const messages = contextMessages(Array.from({ length: 10 }, (_, i) => turn(i)), 'next');
    assert.equal(messages.length, CONTEXT_WINDOW_TURNS * 2 + 1);
    assert.deepEqual(messages.at(-1), { role: 'user', content: 'next' });
    assert.equal(messages[0].content, `q${10 - CONTEXT_WINDOW_TURNS}`);
  });

  it('leaves failed and loading turns out', () => {
    const messages = contextMessages([turn(1, 'error'), turn(2, 'loading'), turn(3, 'stopped')], 'next');
    assert.deepEqual(messages.map((m) => m.content), ['q3', 'a3', 'next']);
  });
});

describe('the dummy answers (canvas-answers.json)', () => {
  it('every topic has an answer and refinements, and its pattern is valid', () => {
    Object.entries(answers.topics).forEach(([name, topic]) => {
      assert.ok(topic.answer?.length > 50, `${name} answer`);
      assert.ok(topic.refinements?.length >= 3, `${name} refinements`);
      if (topic.pattern) assert.doesNotThrow(() => new RegExp(topic.pattern, 'i'), name);
    });
    answers.topicOrder.forEach((name) => assert.ok(answers.topics[name], name));
  });

  it('the starters and the refinements of the design reach their own topics', () => {
    assert.equal(detectTopic(ask('Agentic AI'), answers), 'ai');
    assert.equal(detectTopic(ask('Explore AI and data'), answers), 'ai');
    assert.equal(detectTopic(ask('Modernise our cloud'), answers), 'cloud');
    assert.equal(detectTopic(ask('Show me industry examples'), answers), 'industry');
    assert.equal(detectTopic(ask('Create a phased roadmap'), answers), 'roadmap');
    assert.equal(detectTopic(ask('Speak to an expert'), answers), 'expert');
    assert.equal(detectTopic(ask('Hello'), answers), 'general');
  });

  it('a follow-up without a topic keeps the conversation\'s', () => {
    assert.equal(detectTopic(ask('Modernise our cloud', 'Tell me more'), answers), 'cloud');
  });

  it('answers in Markdown with a heading and a list (as the design)', () => {
    const { answer, refinements, topic } = answerFor(ask('Agentic AI'), answers);
    assert.equal(topic, 'ai');
    const blocks = parseMarkdown(answer);
    assert.equal(blocks.find((b) => b.type === 'heading')?.inline[0].text, 'Frame the opportunity');
    assert.equal(blocks.find((b) => b.type === 'list')?.items.length, 4);
    assert.deepEqual(refinements, ['Explore AI and data', 'Modernise our cloud', 'Show me industry examples', 'Create a phased roadmap']);
  });

  it('after a thumbs down the first refinement offers an expert', () => {
    assert.equal(answerFor(ask('Agentic AI'), answers, { feedback: 'down' }).refinements[0], 'Speak to an expert');
  });
});

describe('refinementsFor', () => {
  it('at most 4, unique, without the question just asked', () => {
    assert.deepEqual(refinementsFor(['A', 'B', 'A', 'C', 'D', 'E'], { prompt: 'b' }), ['A', 'C', 'D', 'E']);
  });
});

describe('relatedPages (the site\'s pages)', () => {
  const page = (path, title, extra = {}) => ({
    path, title, description: '', tags: [], image: '/default-meta-image.png', lastModified: 1, ...extra,
  });
  const pages = [
    page('/en', 'Home'),
    page('/en/references/nav', 'Navigation agentic AI'),
    page('/en/block-library/cards', 'Cards agentic AI'),
    page('/en/insights/agentic-ai-banking', 'Agentic AI in banking operations', { image: '/en/insights/media_1.jpg' }),
    page('/en/insights/agentic-ai-hr', 'Agentic AI in HR'),
    page('/en/services/cloud', 'Cloud services', { description: 'Modernise with AI', image: '/en/media_2.jpg' }),
    page('/en/careers', 'Careers', { image: '/en/media_3.jpg', lastModified: 5 }),
    page('/en/hidden', 'Agentic AI hidden', { row: { hideInNav: 'yes' } }),
  ];

  it('ranks by the words of the title, tags and description; no references, block libraries or hidden pages', () => {
    const found = relatedPages('Agentic AI', pages, { root: '/en' }).map((p) => p.path);
    assert.deepEqual(found.slice(0, 2), ['/en/insights/agentic-ai-banking', '/en/insights/agentic-ai-hr']);
    assert.ok(!found.includes('/en/references/nav'));
    assert.ok(!found.includes('/en/block-library/cards'));
    assert.ok(!found.includes('/en/hidden'));
    assert.ok(!found.includes('/en'));
    assert.ok(found.length <= RELATED_LIMIT);
  });

  it('uses the topic keywords too', () => {
    assert.equal(relatedPages('Tell me more', pages, { keywords: ['cloud'] })[0].path, '/en/services/cloud');
  });

  it('without a match: the newest pages with an image', () => {
    assert.deepEqual(relatedPages('zzz', pages).map((p) => p.path), ['/en/careers', '/en/insights/agentic-ai-banking', '/en/services/cloud']);
  });

  it('a page\'s own image, not the default one', () => {
    assert.equal(pageImage(pages[0]), '');
    assert.equal(pageImage({ ...pages[0], row: { cardImage: '/c.jpg' } }), '/c.jpg');
  });

  it('wordsOf drops the words that say nothing', () => {
    assert.deepEqual(wordsOf('How can TCS help modernise our cloud?'), ['modernise', 'cloud']);
  });
});

describe('revealTiming', () => {
  it('all words within the maximum, at most the maximum interval', () => {
    assert.equal(revealTiming('a b c').interval, WORD_REVEAL_MAX_INTERVAL);
    const long = Array.from({ length: 1000 }, () => 'w').join(' ');
    assert.equal(revealTiming(long).interval, WORD_REVEAL_MAX_DURATION / 1000);
    assert.deepEqual(revealTiming(''), { words: 0, interval: 0 });
  });
});

describe('parseInline', () => {
  it('bold, emphasis and links', () => {
    assert.deepEqual(parseInline('**Start:** go').map((p) => p.type), ['strong', 'text']);
  });
});
