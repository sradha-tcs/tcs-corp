/*
 * Canvas answers: the dummy AI model of the answers page until a real one is connected, and the
 * site pages an answer points to. Pure (no DOM, no network): unit tested in
 * test/canvas/canvas-response.test.mjs.
 *
 * - validatePrompt, contextMessages: the question and the conversation sent with it (what a real
 *   model needs too)
 * - detectTopic, refinementsFor, answerFor: the dummy answer, from the topics of
 *   scripts/canvas/data/canvas-answers.json
 * - relatedPages: the site's pages (the query index) that match the question and its topic
 * - revealTiming: how fast an answer streams in
 */
import {
  CONTEXT_WINDOW_TURNS, MAX_PROMPT_LENGTH, RELATED_LIMIT, WORD_REVEAL_MAX_DURATION,
  WORD_REVEAL_MAX_INTERVAL,
} from './canvas-config.js';

/** turns whose answer can be part of the context: not failed, not still loading */
const CONTEXT_STATUSES = ['typing', 'complete', 'stopped'];

/** pages that are no content to recommend: references, error pages, block libraries, data */
const NOT_CONTENT = /\/(references|error-pages|block-library|data|drafts|nav|footer)(\/|$)/i;

/** words that say nothing about a question's subject */
const STOP_WORDS = new Set(('a an and are as at be by can do does for from how i in is it me '
  + 'my of on or our show tell that the this to us we what when where which who why with you your '
  + 'about help tcs').split(' '));

const text = (value) => String(value ?? '').trim();
const listOf = (value) => (Array.isArray(value) ? value.map(text).filter(Boolean) : []);

/** a pattern of the data (a string), as a case-insensitive RegExp; never throws */
const patternOf = (source) => {
  try {
    return source ? new RegExp(source, 'i') : null;
  } catch {
    return null;
  }
};

/** the meaningful words of a text, lower case */
export const wordsOf = (value) => (text(value).toLowerCase().match(/[\p{L}\p{N}]+/gu) || [])
  .filter((word) => word.length > 1 && !STOP_WORDS.has(word));

/** a character of a script where one character can be a word (Chinese, Japanese, Korean) */
const WORD_CHARACTER = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u;

/**
 * Whether a question means something: at least one letter and two letters or digits ("AI",
 * "5G"; one character is enough in Chinese, Japanese and Korean), not one character repeated.
 * A single letter ("A", "a?"), only digits or punctuation ("123", "!!!") or "aaaa" don't.
 * @param {string} prompt
 * @returns {boolean}
 */
export function isMeaningful(prompt) {
  const value = text(prompt);
  const letters = value.match(/\p{L}/gu) || [];
  if (!letters.length) return false;
  if (WORD_CHARACTER.test(value)) return true;
  const alphanumerics = value.match(/[\p{L}\p{N}]/gu) || [];
  if (alphanumerics.length < 2) return false;
  return new Set(alphanumerics.map((c) => c.toLowerCase())).size > 1;
}

/**
 * Checks a question: empty, too long, meaningless (isMeaningful), or valid.
 * @param {string} prompt
 * @returns {'empty' | 'too-long' | 'unclear' | ''} the error, '' when valid
 */
export function validatePrompt(prompt) {
  const value = text(prompt);
  if (!value) return 'empty';
  if (value.length > MAX_PROMPT_LENGTH) return 'too-long';
  if (!isMeaningful(value)) return 'unclear';
  return '';
}

/**
 * The context of a question: the last CONTEXT_WINDOW_TURNS turns with an answer (failed and
 * loading turns left out), as user / assistant messages, then the question.
 * @param {{ prompt: string, answer?: string, status: string }[]} turns earlier turns, oldest first
 * @param {string} prompt the question being asked
 * @returns {{ role: 'user' | 'assistant', content: string }[]}
 */
export function contextMessages(turns, prompt) {
  const valid = (turns || []).filter((turn) => CONTEXT_STATUSES.includes(turn.status)
    && text(turn.prompt) && text(turn.answer)).slice(-CONTEXT_WINDOW_TURNS);
  return [
    ...valid.flatMap((turn) => [
      { role: 'user', content: text(turn.prompt) },
      { role: 'assistant', content: text(turn.answer) },
    ]),
    { role: 'user', content: text(prompt) },
  ];
}

/**
 * The topic of a conversation: the latest question that matches a topic decides (topics tested
 * in the data's topicOrder), else the earlier ones (latest first), else general.
 * @param {{ role: string, content: string }[]} messages
 * @param {{ topics?: Object, topicOrder?: string[] }} data
 * @returns {string}
 */
export function detectTopic(messages, { topics = {}, topicOrder = [] } = {}) {
  const questions = (messages || []).filter((m) => m.role === 'user').map((m) => text(m.content)).reverse();
  const tests = topicOrder.map((name) => [name, patternOf(topics[name]?.pattern)])
    .filter(([, pattern]) => pattern);
  const match = questions.map((q) => tests.find(([, pattern]) => pattern.test(q))).find(Boolean);
  return match ? match[0] : 'general';
}

/**
 * The follow-up prompts of an answer ("Where next?"): up to 4, unique, without the question just
 * asked; after a thumbs down on the previous answer the first one offers a person.
 * @param {string[]} candidates the topic's refinements
 * @param {{ prompt?: string, feedback?: string, expert?: string }} [context]
 * @returns {string[]}
 */
export function refinementsFor(candidates, { prompt = '', feedback = '', expert = '' } = {}) {
  const asked = text(prompt).toLowerCase();
  const list = [...new Set((candidates || []).map(text).filter(Boolean))]
    .filter((item) => item.toLowerCase() !== asked);
  if (feedback === 'down' && text(expert)) {
    return [text(expert), ...list.filter((item) => item !== text(expert))].slice(0, 4);
  }
  return list.slice(0, 4);
}

/** the fewest and most points a composed answer lists */
const MIN_POINTS = 3;
const MAX_POINTS = 6;

/** a question as the answer can name it: no closing punctuation, no Markdown, 90 characters */
export const subjectOf = (prompt) => text(prompt)
  .replace(/[*_`#[\]\\]/g, '')
  .replace(/\s+/g, ' ')
  .replace(/[\s?!.:;,]+$/, '')
  .slice(0, 90)
  .trim();

/** a copy of a list in a random order (Fisher-Yates) */
const shuffled = (list, random) => {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

/**
 * A topic's answer to a question, composed (Markdown): one of its intros, one of its headings, a
 * random 3 to 6 of its points in a random order, one of its closings and the preview note;
 * `{subject}` in them is the question (subjectOf). A topic without points answers its `answer`.
 * @param {{ intros?: string[], headings?: string[], points?: string[], closings?: string[],
 *   answer?: string }} topic
 * @param {string} prompt the question
 * @param {{ random?: () => number, previewNote?: string }} [options] random: [0, 1) (tests pass
 *   their own)
 * @returns {string}
 */
export function composeAnswer(topic, prompt, { random = Math.random, previewNote = '' } = {}) {
  const points = listOf(topic?.points);
  if (!points.length) return text(topic?.answer);
  const subject = subjectOf(prompt) || 'this';
  const fill = (value) => text(value).replaceAll('{subject}', subject);
  const pick = (list) => {
    const items = listOf(list);
    return items.length ? items[Math.min(items.length - 1, Math.floor(random() * items.length))] : '';
  };
  const most = Math.min(MAX_POINTS, points.length);
  const least = Math.min(MIN_POINTS, most);
  const count = least + Math.min(most - least, Math.floor(random() * (most - least + 1)));
  const heading = fill(pick(topic.headings));
  return [
    fill(pick(topic.intros)),
    heading ? `## ${heading}` : '',
    shuffled(points, random).slice(0, count).map((point) => `- ${fill(point)}`).join('\n'),
    fill(pick(topic.closings)),
    text(previewNote),
  ].filter(Boolean).join('\n\n');
}

/**
 * The dummy model's answer to the last question of a conversation: its topic's answer composed
 * for the question (composeAnswer; Markdown: paragraphs, ## headings, lists, **bold**), the
 * topic's keywords for the related pages and the refinements. A real model returns the same
 * shape (see scripts/canvas/README.md).
 * @param {{ role: string, content: string }[]} messages the context and the question (last)
 * @param {{ topics: Object, topicOrder?: string[], expertPrompt?: string, previewNote?: string }}
 *   data
 * @param {{ feedback?: string, random?: () => number }} [options] the feedback given on the
 *   previous answer; random: [0, 1) (tests pass their own)
 * @returns {{ answer: string, keywords: string[], refinements: string[], topic: string }}
 */
export function answerFor(messages, data, { feedback = '', random = Math.random } = {}) {
  const { topics = {}, expertPrompt = '', previewNote = '' } = data || {};
  const prompt = text(messages?.filter((m) => m.role === 'user').at(-1)?.content);
  const topic = detectTopic(messages, data);
  const source = topics[topic] || topics.general || {};
  return {
    answer: composeAnswer(source, prompt, { random, previewNote })
      || composeAnswer(topics.general, prompt, { random, previewNote }) || prompt,
    keywords: listOf(source.keywords),
    refinements: refinementsFor(source.refinements, { prompt, feedback, expert: expertPrompt }),
    topic,
  };
}

/** a page's image, when it has its own (not the site's default social image) */
export const pageImage = (page) => [page.row?.cardImage, page.cardImage, page.featuredImage,
  page.thumbnailImage, page.image].map(text).find((src) => src && !/default-meta-image/.test(src)) || '';

/**
 * The site pages an answer points to: the pages of the query index whose title, description or
 * tags share the most words with the question and the topic's keywords (title words count 3,
 * tags 2, description 1); pages with their own image first on a tie, then the newest. Without a
 * match, the newest pages with an image. No references, error pages, block libraries or pages
 * hidden from navigation; not the root page.
 * @param {string} question
 * @param {Object[]} pages query index pages ({ path, title, description, tags, image, ... })
 * @param {{ keywords?: string[], limit?: number, root?: string }} [options]
 * @returns {Object[]} at most `limit` pages
 */
export function relatedPages(question, pages, { keywords = [], limit = RELATED_LIMIT, root = '' } = {}) {
  const wanted = new Set([...wordsOf(question), ...keywords.flatMap(wordsOf)]);
  const candidates = (pages || []).filter((page) => text(page.title) && text(page.path)
    && !NOT_CONTENT.test(page.path) && page.path.replace(/\/$/, '') !== root.replace(/\/$/, '')
    && !/^(yes|true|1)$/i.test(text(page.hideInNav ?? page.row?.hideInNav)));
  const hits = (value, weight) => wordsOf(value).filter((word) => wanted.has(word)).length * weight;
  const scored = candidates.map((page) => ({
    page,
    score: hits(page.title, 3) + hits(listOf(page.tags).join(' '), 2) + hits(page.description, 1),
    image: pageImage(page) ? 1 : 0,
    modified: Number(page.lastModified) || 0,
  }));
  const byRank = (a, b) => b.score - a.score || b.image - a.image || b.modified - a.modified
    || a.page.path.localeCompare(b.page.path);
  const matched = scored.filter((entry) => entry.score > 0).sort(byRank);
  const fallback = scored.filter((entry) => entry.score === 0 && entry.image).sort(byRank);
  return [...matched, ...fallback].slice(0, limit).map((entry) => entry.page);
}

/**
 * The interval between the words of an answer as it streams in: all words within
 * WORD_REVEAL_MAX_DURATION, at most WORD_REVEAL_MAX_INTERVAL per word.
 * @param {string} answer
 * @returns {{ words: number, interval: number }}
 */
export function revealTiming(answer) {
  const words = text(answer).match(/\S+/g)?.length || 0;
  return {
    words,
    interval: words ? Math.min(WORD_REVEAL_MAX_INTERVAL, WORD_REVEAL_MAX_DURATION / words) : 0,
  };
}
