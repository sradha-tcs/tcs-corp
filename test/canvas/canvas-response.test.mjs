/* Unit tests of the Canvas conversation logic (scripts/canvas): npm test */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  answerFor, contextMessages, detectJourney, detectTopic,
  refinementsFor, revealTiming, supportingItems, validatePrompt,
} from '../../scripts/canvas/canvas-response.js';
import { parseInline, parseMarkdown } from '../../scripts/canvas/canvas-markdown.js';
import { CONTEXT_WINDOW_TURNS, MAX_PROMPT_LENGTH } from '../../scripts/canvas/canvas-config.js';

const read = (file) => JSON.parse(fs.readFileSync(new URL(`../../scripts/canvas/data/${file}`, import.meta.url)));
const data = read('canvas-journeys.json');
const { items: catalog } = read('canvas-content.json');
const ask = (...prompts) => prompts.map((content) => ({ role: 'user', content }));

describe('validatePrompt', () => {
  it('empty, too long or valid', () => {
    assert.equal(validatePrompt('  '), 'empty');
    assert.equal(validatePrompt('x'.repeat(MAX_PROMPT_LENGTH + 1)), 'too-long');
    assert.equal(validatePrompt('x'.repeat(MAX_PROMPT_LENGTH)), '');
  });
});

describe('contextMessages', () => {
  const turn = (i, status = 'complete') => ({ prompt: `q${i}`, answer: `a${i}`, status });
  it('keeps the last turns with an answer, then the question', () => {
    const turns = Array.from({ length: 10 }, (_, i) => turn(i));
    const messages = contextMessages(turns, 'next');
    assert.equal(messages.length, CONTEXT_WINDOW_TURNS * 2 + 1);
    assert.deepEqual(messages[0], { role: 'user', content: 'q3' });
    assert.deepEqual(messages.at(-2), { role: 'assistant', content: 'a9' });
    assert.deepEqual(messages.at(-1), { role: 'user', content: 'next' });
  });
  it('leaves out failed and loading turns', () => {
    const messages = contextMessages([turn(1, 'error'), turn(2, 'loading'), turn(3, 'stopped')], 'q');
    assert.deepEqual(messages.map((m) => m.content), ['q3', 'a3', 'q']);
  });
});

describe('detectTopic', () => {
  it('routes by keywords, the latest question first, general as fallback', () => {
    assert.equal(detectTopic(ask('How can TCS help modernise our cloud?'), data.topics), 'cloud');
    assert.equal(detectTopic(ask('Show me digital twin use cases'), data.topics), 'manufacturing');
    assert.equal(detectTopic(ask('Are there vacancies in Pune?'), data.topics), 'careers');
    assert.equal(detectTopic(ask('Where is the annual report?'), data.topics), 'investors');
    assert.equal(detectTopic(ask('Hello'), data.topics), 'general');
  });
  it('a follow-up without keywords keeps the earlier topic', () => {
    assert.equal(detectTopic(ask('Tell me about retail lending', 'Create a phased roadmap'), data.topics), 'banking');
  });
  it('a bad pattern in the data never throws', () => {
    assert.equal(detectTopic(ask('cloud'), { cloud: { pattern: '(' } }), 'general');
  });
});

describe('the banking capabilities journey', () => {
  it('starts on a capability question about banking only', () => {
    assert.equal(detectJourney('Tell me about your banking capabilities', 'banking', data.journeys), 'banking-capabilities');
    assert.equal(detectJourney('Tell me about your cloud', 'cloud', data.journeys), '');
    assert.equal(detectJourney('Focus on UK regulation', 'banking', data.journeys), '');
  });
  it('the answer has the four sections, 8 related items and 4 refinements', () => {
    const answer = answerFor(ask('Tell me about your banking capabilities'), data);
    assert.equal(answer.journey, 'banking-capabilities');
    assert.equal(answer.topic, 'banking');
    assert.equal(answer.railTitle, 'Further reading');
    const headings = parseMarkdown(answer.answer).filter((b) => b.type === 'heading').map((b) => b.inline[0].text);
    assert.deepEqual(headings, ['Overview', 'Forces shaping banking', 'Segments we serve', 'Where to start']);
    assert.equal(supportingItems(answer.supportingIds, catalog).length, 8);
    assert.deepEqual(answer.refinements, [
      'How can we adopt agentic AI in retail banking?', 'Show me the lowest risk use cases',
      'Focus on UK regulation', 'Create a phased roadmap',
    ]);
  });
});

describe('refinements', () => {
  it('at most 4, unique, without the question just asked', () => {
    assert.deepEqual(refinementsFor(['a', 'b', 'a', 'c', 'd', 'e'], { prompt: 'B' }), ['a', 'c', 'd', 'e']);
  });
  it('after a thumbs down the first one offers an expert', () => {
    assert.deepEqual(refinementsFor(['a', 'b', 'c', 'd'], { feedback: 'down', expert: 'Speak to an expert' })[0], 'Speak to an expert');
    const answer = answerFor(ask('cloud'), data, { feedback: 'down' });
    assert.equal(answer.refinements[0], 'Speak to an expert');
    assert.equal(answer.refinements.length, 4);
  });
  it('every topic has 4 refinements and only known related items', () => {
    Object.entries(data.topics).forEach(([name, topic]) => {
      assert.equal(topic.refinements.length, 4, name);
      assert.equal(supportingItems(topic.supportingIds, catalog).length, topic.supportingIds.length, name);
    });
  });
});

describe('answerFor', () => {
  it('a follow-up keeps the topic of the conversation; an unknown one is answered in general', () => {
    assert.equal(answerFor(ask('Tell me about retail lending', 'Create a phased roadmap'), data).topic, 'banking');
    const general = answerFor(ask('Hello'), data);
    assert.equal(general.topic, 'general');
    assert.equal(general.journey, '');
    assert.ok(general.answer.length > 0);
  });
  it('without data the question is the answer (never empty)', () => {
    assert.equal(answerFor(ask('Hello'), null).answer, 'Hello');
  });
});

describe('revealTiming', () => {
  it('within 4.8 s, at most 32 ms a word', () => {
    assert.deepEqual(revealTiming('one two three'), { words: 3, interval: 32 });
    const long = revealTiming(Array.from({ length: 600 }, () => 'w').join(' '));
    assert.equal(long.interval, 8);
    assert.equal(revealTiming('').interval, 0);
  });
});

describe('parseMarkdown', () => {
  it('headings, paragraphs and lists', () => {
    const blocks = parseMarkdown('## Title\nline one\nline two\n\n- a\n- b\n1. one');
    assert.deepEqual(blocks.map((b) => b.type), ['heading', 'paragraph', 'list', 'list']);
    assert.equal(blocks[0].level, 1);
    assert.equal(blocks[1].inline[0].text, 'line one line two');
    assert.equal(blocks[2].items.length, 2);
    assert.equal(blocks[3].ordered, true);
  });
  it('inline parts; unsafe links stay text', () => {
    assert.deepEqual(parseInline('**b** *i* `c` [x](/p)').filter((p) => p.type !== 'text').map((p) => p.type), ['strong', 'em', 'code', 'link']);
    const unsafe = parseInline('[x](javascript:alert(1))');
    assert.ok(unsafe.every((p) => p.type === 'text'));
  });
});
