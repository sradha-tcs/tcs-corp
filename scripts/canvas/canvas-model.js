/*
 * The model that answers the Canvas answers page. There is no AI model yet, so a DUMMY model
 * answers from scripts/canvas/data/canvas-answers.json (canvas-response.js answerFor) after a
 * short pause, as a real model would take its time.
 *
 * Connecting an AI model needs no change here: a page integration listens to the
 * `conversation-canvas:answer` event and calls `event.detail.respondWith(promise)` with the
 * model's answer ({ answer: Markdown, keywords?: string[], refinements?: string[], source?: string,
 * type?: string }); it gets the
 * conversation (`detail.messages`, user / assistant, the question last) and an AbortSignal
 * (`detail.signal`, Stop). Without one, the dummy model answers. See scripts/canvas/README.md.
 */
import { ANSWERS_URL, THINKING_DURATION } from './canvas-config.js';
import { answerFor } from './canvas-response.js';

let data = null;

/**
 * The dummy answers (starters, topics), loaded once per page; an unavailable file gives none.
 * @returns {Promise<Object>}
 */
export function loadAnswers() {
  if (!data) {
    data = fetch(`${window.hlx?.codeBasePath || ''}${ANSWERS_URL}`)
      .then((response) => (response.ok ? response.json() : {}))
      .catch(() => ({}));
  }
  return data;
}

/** waits, or stops waiting when the signal aborts (an AbortError then) */
const pause = (ms, signal) => new Promise((resolve, reject) => {
  const abort = () => reject(new DOMException('stopped', 'AbortError'));
  if (signal?.aborted) {
    abort();
    return;
  }
  const timer = setTimeout(resolve, ms);
  signal?.addEventListener('abort', () => { clearTimeout(timer); abort(); }, { once: true });
});

/**
 * Asks the model: a connected integration (conversation-canvas:answer) answers, else the dummy.
 * @param {{ messages: Object[], feedback?: string, signal?: AbortSignal }} request
 * @returns {Promise<{ answer: string, keywords: string[], refinements: string[], topic?: string,
 *   source?: string, type?: string }>}
 */
export async function askModel({ messages, feedback = '', signal }) {
  let response = null;
  document.dispatchEvent(new CustomEvent('conversation-canvas:answer', {
    detail: {
      messages,
      signal,
      respondWith(promise) {
        response = promise;
      },
    },
  }));
  if (response) {
    const result = await response;
    if (signal?.aborted) throw new DOMException('stopped', 'AbortError');
    return {
      answer: String(result?.answer || ''),
      keywords: result?.keywords || [],
      refinements: result?.refinements || [],
      // the model's own source and kind of answer, when it says (shown with the answer)
      source: String(result?.source || ''),
      type: String(result?.type || ''),
    };
  }
  const [answers] = await Promise.all([loadAnswers(), pause(THINKING_DURATION, signal)]);
  return answerFor(messages, answers, { feedback });
}
