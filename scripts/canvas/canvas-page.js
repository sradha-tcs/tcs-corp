/*
 * The Canvas answers page (canvas.html): the conversation a visitor has with TCS through any
 * Conversation Canvas bar. A question asked in a bar opens this page (?prompt=, ?from= the page
 * it was asked on); here the bars (header, floating, footer) ask the follow-ups: they announce
 * their questions with the conversation-canvas:search event, this page answers them and tells
 * the bars while an answer is pending (conversation-canvas:busy) so they offer Stop
 * (conversation-canvas:stop).
 *
 * A turn: the question (in quotes), the source (Local preview), the answer streaming in, the
 * actions (N related items, thumbs up / down, copy, regenerate), the related website content
 * (the list the related items button opens), More from TCS (cards of the same pages) and
 * Where next? (follow-up questions). New conversation (in the header) starts again.
 * Answers come from canvas-model.js (a dummy model until an AI model is connected); the related
 * pages are the site's own (the query index, canvas-response.js relatedPages).
 */
import { createOptimizedPicture } from '../aem.js';
import { hideVisually } from '../../decorators/a11y-decorator.js';
import { createIconButton } from '../../decorators/icon-button-decorator.js';
import { prefersReducedMotion } from '../../utils/environment.js';
import { getPlaceholders } from '../../utils/placeholders.js';
import { getPages } from '../../utils/query-index.js';
import { indexRoot, pageLink } from '../../utils/site.js';
import {
  CANVAS_PAGE_CLASS, CARDS_LIMIT, COPIED_DURATION, MAX_CONVERSATION_TURNS, PROMPT_PARAM,
  RELATED_LIMIT, STORAGE_KEY,
} from './canvas-config.js';
import {
  contextMessages, pageImage, relatedPages, revealTiming, validatePrompt,
} from './canvas-response.js';
import { askModel, loadAnswers } from './canvas-model.js';
import { renderMarkdown, wrapWords } from './canvas-markdown.js';

const state = {
  turns: [],
  pending: null, // { controller, turn }
  answers: null,
  t: (key, fallback) => fallback,
  root: null,
  ids: 0,
};

// what the turns' buttons call (set once ask and regenerateFrom are defined, below)
const on = { ask: () => {}, regenerate: () => {} };

const el = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};

/** a decorative icon (the icon set of /icons, as a mask in the text colour) */
const icon = (name) => {
  const span = el('span', `canvas-icon canvas-icon-${name}`);
  span.setAttribute('aria-hidden', 'true');
  span.style.setProperty('--canvas-icon', `url('${window.hlx?.codeBasePath || ''}/icons/${name}.svg')`);
  return span;
};

const wait = (ms, signal) => new Promise((resolve) => {
  if (signal?.aborted) {
    resolve();
    return;
  }
  const timer = setTimeout(resolve, ms);
  signal?.addEventListener('abort', () => { clearTimeout(timer); resolve(); }, { once: true });
});

/* ---------- storage ---------- */

/** the stored turns: not loading or typing (a reload shows them complete or stopped) */
function save() {
  const turns = state.turns.filter((turn) => turn.status !== 'loading').map((turn) => ({
    ...turn, status: turn.status === 'typing' ? 'complete' : turn.status,
  })).slice(-MAX_CONVERSATION_TURNS);
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(turns));
  } catch {
    // storage unavailable or full: the conversation lasts for the page view
  }
}

function restore() {
  try {
    const turns = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || '[]');
    if (!Array.isArray(turns)) return [];
    return turns.filter((turn) => turn?.prompt).slice(-MAX_CONVERSATION_TURNS);
  } catch {
    return [];
  }
}

/* ---------- the bars ---------- */

/**
 * Tells every Canvas bar whether an answer is pending (they show Stop then): an event for the
 * bars on the page, <html data-canvas-busy> for the ones still loading (the header, the footer)
 */
function announceBusy(busy) {
  document.documentElement.toggleAttribute('data-canvas-busy', busy);
  document.body.classList.toggle('canvas-page-generating', busy);
  document.dispatchEvent(new CustomEvent('conversation-canvas:busy', { detail: { busy } }));
}

/* ---------- the related site pages ---------- */

/** what an answer keeps of a site page (also in sessionStorage) */
const pageSummary = (page) => ({
  path: page.path,
  title: page.row?.cardTitle || page.title,
  description: page.row?.cardDescription || page.description || '',
  image: pageImage(page),
  imageAlt: page.row?.cardImageAlt || '',
  eyebrow: page.row?.eyebrow || page.row?.category || page.contentType || '',
  readingTime: page.readingTime || '',
});

async function findRelated(question, keywords) {
  try {
    const pages = await getPages();
    return relatedPages(question, pages, { keywords, root: indexRoot(), limit: CARDS_LIMIT })
      .map(pageSummary);
  } catch {
    return [];
  }
}

/** a reading time as the cards show it: 14 -> 14m */
const readingTimeOf = (value) => (/^\d+$/.test(String(value).trim()) ? `${String(value).trim()}m` : String(value || '').trim());

/* ---------- rendering ---------- */

const statusText = (turn) => {
  const { t } = state;
  return {
    loading: t('canvasGenerating', 'Generating a response'),
    typing: t('canvasGenerating', 'Generating a response'),
    error: t('canvasError', 'Something went wrong. Please try again.'),
    stopped: t('canvasStopped', 'Response stopped'),
  }[turn.status] || t('canvasAnswered', 'Response ready');
};

/** the related website content: the list the related items button opens */
function buildRelatedList(turn, level) {
  const section = el('section', 'canvas-sources');
  section.id = `canvas-sources-${turn.id}`;
  section.hidden = true;
  const title = el(`h${level}`, 'canvas-sources-title', state.t('canvasRelatedTitle', 'Related website content'));
  title.id = `${section.id}-title`;
  section.setAttribute('aria-labelledby', title.id);
  const list = el('ul', 'canvas-sources-list');
  turn.related.slice(0, RELATED_LIMIT).forEach((page) => {
    const li = el('li', 'canvas-sources-row');
    const link = el('a', 'canvas-sources-item');
    link.href = pageLink(page.path);
    link.dataset.cmpInteraction = 'canvas-related';
    link.append(el('span', 'canvas-sources-text', page.title), icon('arrow-right'));
    li.append(link);
    list.append(li);
  });
  section.append(title, list);
  return section;
}

/**
 * The More from TCS carousel: the rail scrolls sideways (snapping to the cards); Previous and
 * Next show on hover and focus (always on touch screens), one card at a time, each only where
 * there is more to see.
 */
function buildCarousel(rail) {
  const carousel = el('div', 'canvas-carousel');
  const step = (direction) => {
    const card = rail.querySelector('.canvas-card');
    const gap = parseFloat(getComputedStyle(rail).columnGap) || 0;
    rail.scrollBy({
      left: direction * ((card?.offsetWidth || rail.clientWidth) + gap),
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  };
  const button = (direction, label, iconName, type) => {
    const control = createIconButton({
      label,
      icon: iconName,
      type,
      className: `canvas-carousel-button canvas-carousel-${direction < 0 ? 'previous' : 'next'}`,
      onClick: (event) => {
        // the arrow last used turns blue (styles/canvas.css), the other stays white
        carousel.querySelectorAll('.canvas-carousel-button').forEach((b) => b.classList.toggle('is-active', b === event.currentTarget));
        step(direction);
      },
    });
    control.setAttribute('aria-controls', rail.id);
    return control;
  };
  const previous = button(-1, state.t('canvasPrevious', 'Previous'), 'arrow-left', 'secondary');
  const next = button(1, state.t('canvasNext', 'Next'), 'arrow-right', 'secondary');
  // where the rail is: at its start no Previous, at its end no Next (read in a frame, on scroll)
  let frame = 0;
  const update = () => {
    frame = 0;
    const end = rail.scrollWidth - rail.clientWidth;
    previous.hidden = rail.scrollLeft <= 1;
    next.hidden = rail.scrollLeft >= end - 1;
  };
  const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
  rail.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  // the cards' images change the rail's width as they load
  if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(rail);
  schedule();
  carousel.append(rail, previous, next);
  return carousel;
}

/** More from TCS: the related pages as cards (an image card, or a text card without an image) */
function buildCards(turn, level) {
  const section = el('section', 'canvas-support');
  const title = el(`h${level}`, 'canvas-section-label', state.t('canvasMoreFrom', 'More from TCS'));
  title.id = `canvas-support-${turn.id}`;
  section.setAttribute('aria-labelledby', title.id);
  const list = el('ul', 'canvas-support-rail');
  turn.related.forEach((page) => {
    const li = el('li', `canvas-card ${page.image ? 'canvas-card-image' : 'canvas-card-text'}`);
    const link = el('a', 'canvas-card-link');
    link.href = pageLink(page.path);
    link.dataset.cmpInteraction = 'canvas-related-card';
    const meta = el('span', 'canvas-card-meta');
    [page.eyebrow, readingTimeOf(page.readingTime)].filter(Boolean)
      .forEach((part) => meta.append(el('span', 'canvas-card-meta-part', part)));
    const cardTitle = el('span', 'canvas-card-title', page.title);
    if (page.image) {
      const media = el('span', 'canvas-card-media');
      const sizes = [{ media: '(min-width: 641px)', width: '750' }, { width: '600' }];
      media.append(createOptimizedPicture(page.image, page.imageAlt, false, sizes));
      link.append(media);
      if (meta.childElementCount) link.append(meta);
      link.append(cardTitle);
      if (page.description) link.append(el('span', 'canvas-card-description', page.description));
    } else {
      if (meta.childElementCount) link.append(meta);
      link.append(cardTitle);
    }
    li.append(link);
    list.append(li);
  });
  list.id = `canvas-support-rail-${turn.id}`;
  section.append(title, buildCarousel(list));
  // the rail rises in once it comes into view (at once without IntersectionObserver)
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      section.classList.add('canvas-support-visible');
    }, { threshold: 0.12 });
    observer.observe(section);
  } else section.classList.add('canvas-support-visible');
  return section;
}

/** the actions of an answer: related items, feedback, copy, regenerate */
function buildActions(turn, index, body, related, live) {
  const { t } = state;
  const actions = el('div', 'canvas-answer-actions');
  if (related) {
    const toggle = el('button', 'canvas-related-toggle');
    toggle.type = 'button';
    const count = Math.min(turn.related.length, RELATED_LIMIT);
    toggle.append(icon('book-open'), el('span', '', t('canvasRelatedCount', '{count} related items', { count })));
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-controls', related.id);
    toggle.dataset.cmpInteraction = 'canvas-related-toggle';
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(open));
      related.hidden = !open;
    });
    actions.append(toggle);
  }
  const feedback = el('div', 'canvas-feedback');
  feedback.setAttribute('role', 'group');
  feedback.setAttribute('aria-label', t('canvasFeedback', 'Was this helpful?'));
  [['up', 'thumbs-up', t('canvasHelpful', 'Helpful')], ['down', 'thumbs-down', t('canvasNotHelpful', 'Not helpful')]]
    .forEach(([value, iconName, label]) => {
      const button = createIconButton({
        label,
        icon: iconName,
        type: 'tertiary',
        className: 'canvas-feedback-button',
        onClick: () => {
          turn.feedback = turn.feedback === value ? '' : value;
          feedback.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.value === turn.feedback)));
          live.textContent = turn.feedback ? t('canvasThanks', 'Thanks for your feedback') : '';
          save();
        },
      });
      button.dataset.value = value;
      button.dataset.cmpInteraction = 'canvas-feedback';
      button.dataset.cmpValue = value;
      button.setAttribute('aria-pressed', String(turn.feedback === value));
      feedback.append(button);
    });
  const copy = createIconButton({
    label: t('canvasCopy', 'Copy response'),
    icon: 'copy',
    type: 'tertiary',
    className: 'canvas-icon-button canvas-copy',
    onClick: async () => {
      try {
        await navigator.clipboard.writeText(body.innerText.trim());
        live.textContent = t('canvasCopied', 'Response copied');
        copy.classList.add('is-done');
      } catch {
        live.textContent = t('canvasCopyFailed', 'Copy failed: select the text to copy it');
      }
      setTimeout(() => copy.classList.remove('is-done'), COPIED_DURATION);
    },
  });
  copy.dataset.cmpInteraction = 'canvas-copy';
  const regenerate = createIconButton({
    label: t('canvasRegenerate', 'Regenerate response'),
    icon: 'refresh',
    type: 'tertiary',
    className: 'canvas-icon-button canvas-regenerate',
    onClick: () => on.regenerate(index),
  });
  regenerate.dataset.cmpInteraction = 'canvas-regenerate';
  regenerate.disabled = !!state.pending;
  actions.append(feedback, copy, regenerate);
  return actions;
}

/** pills that each ask a question (Where next? and the starters) */
function buildPills(questions, className) {
  const list = el('ul', className);
  questions.forEach((question) => {
    const li = el('li');
    const pill = el('button', 'tag tag-filter canvas-pill');
    pill.append(el('span', 'canvas-pill-label', question));
    pill.type = 'button';
    pill.disabled = !!state.pending;
    pill.dataset.cmpInteraction = className === 'canvas-starters' ? 'canvas-starter' : 'canvas-refinement';
    pill.addEventListener('click', () => on.ask(question));
    li.append(pill);
    list.append(li);
  });
  return list;
}

/** "Where next?": the follow-up questions of an answer */
function buildWhereNext(turn, level) {
  const section = el('section', 'canvas-where-next');
  const title = el(`h${level}`, 'canvas-section-label', state.t('canvasWhereNext', 'Where next?'));
  title.id = `canvas-where-next-${turn.id}`;
  section.setAttribute('aria-labelledby', title.id);
  section.append(title, buildPills(turn.refinements, 'canvas-refinements'));
  return section;
}

/** the DOM of a turn */
function buildTurn(turn, index) {
  const article = el('article', `canvas-turn canvas-turn-${turn.status}`);
  article.dataset.turn = turn.id;
  // the first question is the page's h1, the later ones h2; the answer's headings one below
  const level = index === 0 ? 2 : 3;
  const question = el(index === 0 ? 'h1' : 'h2', 'canvas-question', turn.prompt);
  // the source of the answer; while it is generating its icon twinkles (sparkles)
  const generating = turn.status === 'loading' || turn.status === 'typing';
  const source = el('p', 'canvas-answer-status');
  const sourceIcon = icon(generating ? 'sparkles' : 'database');
  if (generating) sourceIcon.classList.add('canvas-answer-status-activity');
  source.append(sourceIcon, el('span', '', state.t('canvasSource', 'Local preview')));
  // the turn's state for screen readers (the visible parts don't say it)
  const live = el('p', 'canvas-turn-status', statusText(turn));
  live.setAttribute('role', 'status');
  hideVisually(live);
  article.append(question, source, live);
  if (turn.status === 'loading') return article;
  // failed, or stopped before an answer came: what happened, and Retry
  if (turn.status === 'error' || (turn.status === 'stopped' && !turn.answer)) {
    const message = turn.status === 'error'
      ? el('p', 'canvas-error', state.t('canvasError', 'Something went wrong. Please try again.'))
      : el('p', 'canvas-stopped', state.t('canvasStopped', 'Response stopped'));
    const retry = el('button', 'tag tag-filter canvas-pill canvas-retry', state.t('canvasRetry', 'Retry'));
    retry.type = 'button';
    retry.disabled = !!state.pending;
    retry.addEventListener('click', () => on.regenerate(index));
    article.append(message, retry);
    return article;
  }
  const body = el('div', 'canvas-prose');
  body.append(renderMarkdown(turn.answer || '', level, state.t('opensInNewTab', '(opens in a new tab)')));
  article.append(body);
  if (turn.status === 'typing') return article;
  if (turn.status === 'stopped') article.append(el('p', 'canvas-stopped', state.t('canvasStopped', 'Response stopped')));
  const related = turn.related?.length ? buildRelatedList(turn, level + 1) : null;
  article.append(buildActions(turn, index, body, related, live));
  if (related) article.append(related);
  if (turn.related?.length) article.append(buildCards(turn, level));
  if (turn.refinements?.length) article.append(buildWhereNext(turn, level));
  return article;
}

function buildEmpty() {
  const { t, answers } = state;
  const empty = el('div', 'canvas-empty');
  empty.append(
    el('h1', 'canvas-empty-title', t('canvasEmptyTitle', answers?.emptyTitle || 'What would you like to explore?')),
    buildPills((answers?.starters || []).map((text, i) => t(`canvasStarter${i + 1}`, text)), 'canvas-starters'),
  );
  return empty;
}

/** renders the conversation (one turn when given, else every turn) */
function render(turn) {
  const { root } = state;
  if (!state.turns.length) {
    root.replaceChildren(buildEmpty());
    return;
  }
  let list = root.querySelector(':scope > .canvas-turns');
  if (!list) {
    list = el('div', 'canvas-turns');
    root.replaceChildren(list);
  }
  if (turn) {
    const next = buildTurn(turn, state.turns.indexOf(turn));
    const current = list.querySelector(`:scope > [data-turn="${turn.id}"]`);
    if (current) current.replaceWith(next); else list.append(next);
    return;
  }
  list.replaceChildren(...state.turns.map(buildTurn));
}

/** enables or disables what asks a new question while an answer is pending */
function setPendingControls(pending) {
  state.root.querySelectorAll('.canvas-pill, .canvas-regenerate').forEach((button) => {
    button.disabled = pending;
  });
}

/* ---------- asking ---------- */

/** streams an answer in word by word (resolves when done or stopped) */
async function reveal(turn, signal) {
  const node = state.root.querySelector(`[data-turn="${turn.id}"] .canvas-prose`);
  if (!node || prefersReducedMotion()) return;
  const words = wrapWords(node);
  const { interval } = revealTiming(turn.answer);
  // the words due in a frame (16ms) show together: at most one style change per frame
  const batch = Math.max(1, Math.ceil(16 / interval));
  node.classList.add('canvas-prose-typing');
  // a list item's bullet (or number) shows with its first word, not before (styles/canvas.css)
  const show = (word) => {
    word.classList.add('canvas-word-shown');
    word.closest('li')?.classList.add('canvas-item-shown');
  };
  for (let i = 0; i < words.length && !signal.aborted; i += batch) {
    words.slice(i, i + batch).forEach(show);
    // eslint-disable-next-line no-await-in-loop
    await wait(interval * batch, signal);
  }
  // stopped: the rest shows at once
  words.forEach(show);
  node.classList.remove('canvas-prose-typing');
}

async function ask(prompt) {
  const question = String(prompt || '').trim();
  if (validatePrompt(question) || state.pending) return;
  const controller = new AbortController();
  const previous = state.turns.at(-1);
  state.ids += 1;
  const turn = { id: `${Date.now().toString(36)}-${state.ids}`, prompt: question, status: 'loading' };
  const messages = contextMessages(state.turns, question);
  state.turns.push(turn);
  const trimmed = state.turns.length > MAX_CONVERSATION_TURNS;
  if (trimmed) state.turns.splice(0, state.turns.length - MAX_CONVERSATION_TURNS);
  state.pending = { controller, turn };
  announceBusy(true);
  // the whole list when the turns changed places (first turn, oldest dropped: h1 / h2)
  render(state.turns.length === 1 || trimmed ? undefined : turn);
  setPendingControls(true);
  const behavior = prefersReducedMotion() ? 'auto' : 'smooth';
  state.root.querySelector(`[data-turn="${turn.id}"]`)?.scrollIntoView({ block: 'start', behavior });
  try {
    const { signal } = controller;
    const result = await askModel({ messages, feedback: previous?.feedback, signal });
    const related = await findRelated(question, result.keywords);
    if (controller.signal.aborted) throw new DOMException('stopped', 'AbortError');
    Object.assign(turn, {
      answer: result.answer, refinements: result.refinements, related, status: 'typing',
    });
    render(turn);
    await reveal(turn, controller.signal);
    turn.status = controller.signal.aborted ? 'stopped' : 'complete';
  } catch (error) {
    turn.status = error.name === 'AbortError' ? 'stopped' : 'error';
  }
  state.pending = null;
  render(turn);
  setPendingControls(false);
  announceBusy(false);
  save();
}

/** asks a turn's question again: the turns after it go, its feedback too */
function regenerateFrom(index) {
  if (state.pending) return;
  const { prompt } = state.turns[index];
  state.turns.splice(index);
  render();
  ask(prompt);
}

on.ask = ask;
on.regenerate = regenerateFrom;

/** stops the pending answer: the loading turn stops, a streaming answer shows what it had */
function stop() {
  state.pending?.controller.abort();
}

/** New conversation: stops any answer, forgets the turns, back to the starters */
function newConversation() {
  stop();
  state.turns = [];
  save();
  render();
  window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  document.querySelector('.conversation-canvas-search-form input')?.focus({ preventScroll: true });
}

/**
 * New conversation, in the header between the logos once the header has loaded (else at the top
 * of the conversation)
 */
function addNewConversation() {
  const button = el('button', 'canvas-new');
  button.type = 'button';
  button.append(icon('plus'), el('span', 'canvas-new-label', state.t('canvasNewConversation', 'New conversation')));
  button.dataset.cmpInteraction = 'canvas-new-conversation';
  button.addEventListener('click', newConversation);
  const header = document.querySelector('header');
  const place = () => {
    const nav = header?.querySelector('nav');
    if (!nav) return false;
    nav.append(button);
    return true;
  };
  if (place()) return;
  if (!header) {
    state.root.before(button);
    return;
  }
  const observer = new MutationObserver(() => { if (place()) observer.disconnect(); });
  observer.observe(header, { childList: true, subtree: true });
}

/* ---------- start ---------- */

async function init() {
  const root = document.getElementById('canvas-conversation');
  if (!root) return;
  document.body.classList.add(CANVAS_PAGE_CLASS);
  state.root = root;
  root.classList.add('canvas-conversation');
  const [t, answers] = await Promise.all([getPlaceholders(), loadAnswers()]);
  state.t = t;
  state.answers = answers;
  state.turns = restore();
  render();
  addNewConversation();
  document.addEventListener('conversation-canvas:search', (e) => {
    e.preventDefault();
    ask(e.detail?.query);
  });
  document.addEventListener('conversation-canvas:stop', stop);
  // the question asked on the page the visitor came from (once: a reload doesn't ask it again)
  const params = new URLSearchParams(window.location.search);
  const prompt = params.get(PROMPT_PARAM);
  if (prompt) {
    params.delete(PROMPT_PARAM);
    const query = params.toString();
    window.history.replaceState(null, '', `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`);
    // a new question from another page starts a new conversation
    state.turns = [];
    ask(prompt);
  }
}

init();
