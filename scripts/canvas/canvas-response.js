/*
 * Canvas answers: topic routing, curated journeys, refinements and the conversation context of a
 * question, answered from the journey data. Pure (no DOM, no network): unit tested in
 * test/canvas/canvas-response.test.mjs. The data (topics, journeys, starters, the content
 * catalog) comes from scripts/canvas/data/*.json.
 */
import {
  CONTEXT_WINDOW_TURNS, MAX_PROMPT_LENGTH, WORD_REVEAL_MAX_DURATION, WORD_REVEAL_MAX_INTERVAL,
} from './canvas-config.js';

/** the topics in the order they are tested (the first match wins); general is the fallback */
export const TOPIC_ORDER = ['banking', 'careers', 'investors', 'manufacturing', 'cloud'];

/** turns whose answer can be part of the context: not failed, not still loading */
const CONTEXT_STATUSES = ['typing', 'complete', 'stopped'];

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

/**
 * Checks a question: empty, too long, or valid.
 * @param {string} prompt
 * @returns {'empty' | 'too-long' | ''} the error, '' when valid
 */
export function validatePrompt(prompt) {
  const value = text(prompt);
  if (!value) return 'empty';
  if (value.length > MAX_PROMPT_LENGTH) return 'too-long';
  return '';
}

/**
 * The context of a question: the last CONTEXT_WINDOW_TURNS turns with an answer
 * (failed and loading turns left out), as user / assistant messages, then the question.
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
 * The topic of a conversation: the latest question that matches a topic decides, else the earlier
 * ones (latest first), else general.
 * @param {{ role: string, content: string }[]} messages
 * @param {Object} topics the topics of the data ({ banking: { pattern }, ... })
 * @returns {string}
 */
export function detectTopic(messages, topics = {}) {
  const questions = (messages || []).filter((m) => m.role === 'user').map((m) => text(m.content)).reverse();
  const tests = TOPIC_ORDER.map((name) => [name, patternOf(topics[name]?.pattern)])
    .filter(([, pattern]) => pattern);
  const match = questions.map((q) => tests.find(([, pattern]) => pattern.test(q))).find(Boolean);
  return match ? match[0] : 'general';
}

/**
 * The curated journey a question starts: the journey of the topic whose trigger matches the
 * latest question (e.g. banking-capabilities for "Tell me about your banking capabilities").
 * @param {string} prompt the latest question
 * @param {string} topic its topic
 * @param {Object} journeys the journeys of the data ({ id: { topic, pattern } })
 * @returns {string} the journey id, '' for none
 */
export function detectJourney(prompt, topic, journeys = {}) {
  const found = Object.entries(journeys).find(([, journey]) => journey.topic === topic
    && patternOf(journey.pattern)?.test(text(prompt)));
  return found ? found[0] : '';
}

/**
 * The follow-up prompts of an answer: up to 4, unique, without the question just asked; after a
 * thumbs down on the previous answer the first one offers a person (the data's expert prompt).
 * @param {string[]} candidates the journey's or topic's refinements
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

/**
 * The answer to the last question of a conversation, from the journey data: the curated
 * journey's answer when the question starts one (e.g. banking capabilities), else its topic's.
 * @param {{ role: string, content: string }[]} messages the context and the question (last)
 * @param {{ topics: Object, journeys: Object, expertPrompt?: string }} data
 * @param {{ feedback?: string }} [options] the feedback given on the previous answer
 * @returns {{ answer: string, supportingIds: string[], refinements: string[], topic: string,
 *   journey: string, railTitle: string }}
 */
export function answerFor(messages, data, { feedback = '' } = {}) {
  const { topics = {}, journeys = {}, expertPrompt = '' } = data || {};
  const prompt = text(messages?.filter((m) => m.role === 'user').at(-1)?.content);
  const topic = detectTopic(messages, topics);
  const journey = detectJourney(prompt, topic, journeys);
  const source = journeys[journey] || topics[topic] || topics.general || {};
  return {
    answer: text(source.answer) || text(topics.general?.answer) || prompt,
    supportingIds: listOf(source.supportingIds),
    refinements: refinementsFor(source.refinements, { prompt, feedback, expert: expertPrompt }),
    topic,
    journey,
    railTitle: text(source.railTitle),
  };
}

/**
 * The interval between the words of an answer's reveal: all words within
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

/**
 * The content items of an answer's related rail, in the answer's order, known ones only.
 * @param {string[]} ids
 * @param {{ id: string }[]} catalog
 * @returns {Object[]}
 */
export function supportingItems(ids, catalog) {
  const byId = new Map((catalog || []).map((item) => [text(item.id), item]));
  return [...new Set((ids || []).map(text))].map((id) => byId.get(id)).filter(Boolean);
}
