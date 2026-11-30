/*
 * The Canvas answers page (canvas.html): the conversation a visitor has with TCS through any
 * Conversation Canvas bar. A question asked in a bar opens this page (?prompt=, ?from= the page
 * it was asked on); here the bars (header, footer) continue the conversation: they announce their
 * questions with the conversation-canvas:search event, this page answers them and tells the bars
 * when an answer is pending (conversation-canvas:busy) so they offer Stop
 * (conversation-canvas:stop).
 *
 * - empty state: title and starter prompts
 * - turns (sessionStorage, the last MAX_CONVERSATION_TURNS): the question (H1 for the first,
 *   H2 after), a status line, the answer revealed word by word, actions (related items, thumbs
 *   up / down, copy, regenerate), the related content rail and "Where next?" refinements
 * - an answer shows its three loading stages first; Stop keeps what has shown; an error offers
 *   Retry; reduced motion: no reveal, no stage animation
 * Answers come from the journey data (canvas-response.js answerFor, scripts/canvas/data).
 */
import { decorateButton } from '../../decorators/button-decorator.js';
import { createIconButton } from '../../decorators/icon-button-decorator.js';
import { prefersReducedMotion } from '../../utils/environment.js';
import { getPlaceholders } from '../../utils/placeholders.js';
import { indexRoot, pageLink } from '../../utils/site.js';
import { loadCanvasData } from './canvas-data.js';
import {
  COPIED_DURATION, LOADING_STAGE_DURATION, MAX_CONVERSATION_TURNS, PROMPT_PARAM, RAIL_ROOT_MARGIN,
  RAIL_THRESHOLD, STORAGE_KEY,
} from './canvas-config.js';
import {
  answerFor, contextMessages, revealTiming, supportingItems, validatePrompt,
} from './canvas-response.js';
import { renderMarkdown, wrapWords } from './canvas-markdown.js';

const state = {
  turns: [],
  pending: null, // { controller, turn, stop() }
  data: null,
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

/** a text button with a leading icon, through the button decorator */
function textButton(label, iconName, className, onClick) {
  const button = el('button', className);
  button.type = 'button';
  if (iconName) button.append(icon(iconName));
  button.append(el('span', 'canvas-button-label', label));
  decorateButton(button, { view: 'button', type: 'tertiary' });
  button.addEventListener('click', onClick);
  return button;
}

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
  document.dispatchEvent(new CustomEvent('conversation-canvas:busy', { detail: { busy } }));
}

/* ---------- rendering ---------- */

const statusText = (turn) => {
  const { t } = state;
  if (turn.status === 'loading') {
    const stages = state.data?.loadingStages || [];
    return t(`canvasLoadingStage${turn.stage + 1}`, stages[turn.stage] || t('canvasLoading', 'Loading'));
  }
  if (turn.status === 'error') return t('canvasError', 'Something went wrong. Please try again.');
  if (turn.status === 'stopped') return t('canvasStopped', 'Response stopped');
  return t('canvasAnswerSource', 'From TCS knowledge sources');
};

/** the href of a catalog item (paths relative to the site root of the page asked from) */
const itemHref = (item) => {
  const path = String(item.path || item.href || '');
  if (/^https?:|^\//.test(path)) return pageLink(path);
  return pageLink(`${indexRoot()}/${path.replace(/^\/+/, '')}`);
};

const typeLabel = (type) => ({
  article: state.t('canvasTypeArticle', 'Article'),
  'case-study': state.t('canvasTypeCaseStudy', 'Case study'),
  theme: state.t('canvasTypeTheme', 'Theme'),
}[type] || state.t('canvasTypeArticle', 'Article'));

/** the related content rail: cards of the catalog, rendered once the rail comes near the window */
function buildRail(turn, items, level) {
  const rail = el('section', 'canvas-rail');
  const titleId = `canvas-rail-${turn.id}`;
  // one level below the turn's question (H2 under the first turn's H1)
  const title = el(`h${level}`, 'canvas-rail-title', turn.railTitle || state.t('canvasRailTitle', 'Related content'));
  title.id = titleId;
  rail.setAttribute('aria-labelledby', titleId);
  const track = el('ul', 'canvas-rail-track');
  const controls = el('div', 'canvas-rail-controls');
  const scrollBy = (direction) => track.scrollBy({
    left: direction * track.clientWidth, behavior: prefersReducedMotion() ? 'auto' : 'smooth',
  });
  controls.append(
    createIconButton({ label: state.t('canvasRailPrevious', 'Previous'), icon: 'chevron-left', onClick: () => scrollBy(-1) }),
    createIconButton({ label: state.t('canvasRailNext', 'Next'), icon: 'chevron-right', onClick: () => scrollBy(1) }),
  );
  const head = el('div', 'canvas-rail-head');
  head.append(title, controls);
  rail.append(head, track);
  const fill = () => {
    track.replaceChildren(...items.map((item) => {
      const li = el('li', `canvas-card canvas-card-${item.type || 'article'}`);
      const link = el('a', 'canvas-card-link');
      link.href = itemHref(item);
      link.dataset.cmpInteraction = 'canvas-related-card';
      link.append(el('span', 'canvas-card-type', typeLabel(item.type)), el('span', 'canvas-card-title', item.title));
      if (item.description) link.append(el('span', 'canvas-card-description', item.description));
      li.append(link);
      return li;
    }));
    controls.hidden = items.length <= 1;
  };
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        observer.disconnect();
        fill();
      }
    }, { rootMargin: RAIL_ROOT_MARGIN, threshold: RAIL_THRESHOLD });
    observer.observe(rail);
  } else fill();
  return rail;
}

/** the actions of an answer: related items, feedback, copy, regenerate */
function buildActions(turn, index, items, body) {
  const { t } = state;
  const actions = el('div', 'canvas-turn-actions');
  const parts = [];
  if (items.length) {
    const list = el('ul', 'canvas-turn-related');
    list.id = `canvas-related-${turn.id}`;
    list.hidden = true;
    items.forEach((item) => {
      const li = el('li');
      const link = el('a', '', item.title);
      link.href = itemHref(item);
      li.append(link, el('span', 'canvas-turn-related-type', ` · ${typeLabel(item.type)}`));
      list.append(li);
    });
    const toggle = textButton(t('canvasRelatedCount', '{count} related items', { count: items.length }), 'chevron-down', 'canvas-related-toggle', () => {
      const open = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(open));
      list.hidden = !open;
    });
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-controls', list.id);
    toggle.dataset.cmpInteraction = 'canvas-related';
    parts.push(toggle);
    actions.relatedList = list;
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
          save();
        },
      });
      button.dataset.value = value;
      button.dataset.cmpInteraction = 'canvas-feedback';
      button.dataset.cmpValue = value;
      button.setAttribute('aria-pressed', String(turn.feedback === value));
      feedback.append(button);
    });
  parts.push(feedback);
  const copy = textButton(t('canvasCopy', 'Copy response'), 'copy', 'canvas-copy', async () => {
    const label = copy.querySelector('.canvas-button-label');
    try {
      await navigator.clipboard.writeText(body.innerText.trim());
      label.textContent = t('canvasCopied', 'Copied');
    } catch {
      label.textContent = t('canvasCopyFailed', 'Copy failed: select the text to copy it');
    }
    setTimeout(() => { label.textContent = t('canvasCopy', 'Copy response'); }, COPIED_DURATION);
  });
  copy.dataset.cmpInteraction = 'canvas-copy';
  parts.push(copy);
  const regenerate = textButton(t('canvasRegenerate', 'Regenerate'), 'refresh', 'canvas-regenerate', () => on.regenerate(index));
  regenerate.dataset.cmpInteraction = 'canvas-regenerate';
  regenerate.disabled = !!state.pending;
  parts.push(regenerate);
  actions.append(...parts);
  return actions;
}

/** "Where next?": the refinements of an answer, each asking a new question */
function buildRefinements(turn) {
  const fieldset = el('fieldset', 'canvas-refinements');
  fieldset.append(el('legend', 'canvas-refinements-title', state.t('canvasWhereNext', 'Where next?')));
  const list = el('div', 'canvas-pills');
  turn.refinements.forEach((text) => {
    const pill = el('button', 'canvas-pill', text);
    pill.type = 'button';
    pill.disabled = !!state.pending;
    pill.dataset.cmpInteraction = 'canvas-refinement';
    pill.addEventListener('click', () => on.ask(text));
    list.append(pill);
  });
  fieldset.append(list);
  return fieldset;
}

/** the DOM of a turn */
function buildTurn(turn, index) {
  const article = el('article', `canvas-turn canvas-turn-${turn.status}`);
  article.dataset.turn = turn.id;
  const question = el(index === 0 ? 'h1' : 'h2', 'canvas-turn-question', turn.prompt);
  const status = el('p', 'canvas-turn-status');
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  status.append(icon(turn.status === 'loading' ? 'sparkles' : 'database'), el('span', 'canvas-turn-status-text', statusText(turn)));
  article.append(question, status);
  if (turn.status === 'loading') return article;
  // failed, or stopped before an answer came: Retry
  if (turn.status === 'error' || (turn.status === 'stopped' && !turn.answer)) {
    const retry = textButton(state.t('canvasRetry', 'Retry'), 'refresh', 'canvas-retry', () => on.regenerate(index));
    retry.disabled = !!state.pending;
    article.append(retry);
    return article;
  }
  const body = el('div', 'canvas-turn-answer');
  body.append(renderMarkdown(turn.answer || '', index === 0 ? 2 : 3));
  article.append(body);
  if (turn.status === 'typing') return article;
  const items = supportingItems(turn.supportingIds, state.data?.content);
  const actions = buildActions(turn, index, items, body);
  article.append(actions);
  if (actions.relatedList) article.append(actions.relatedList);
  if (items.length) article.append(buildRail(turn, items, index === 0 ? 2 : 3));
  if (turn.refinements?.length) article.append(buildRefinements(turn));
  return article;
}

function buildEmpty() {
  const { t, data } = state;
  const empty = el('div', 'canvas-empty');
  empty.append(el('h1', 'canvas-empty-title', t('canvasEmptyTitle', data?.emptyTitle || 'What would you like to explore?')));
  const pills = el('div', 'canvas-pills canvas-starters');
  (data?.starters || []).forEach((text, i) => {
    const pill = el('button', 'canvas-pill', t(`canvasStarter${i + 1}`, text));
    pill.type = 'button';
    pill.dataset.cmpInteraction = 'canvas-starter';
    pill.addEventListener('click', () => on.ask(pill.textContent));
    pills.append(pill);
  });
  empty.append(pills);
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
    const index = state.turns.indexOf(turn);
    const next = buildTurn(turn, index);
    const current = list.querySelector(`:scope > [data-turn="${turn.id}"]`);
    if (current) current.replaceWith(next); else list.append(next);
    return;
  }
  list.replaceChildren(...state.turns.map(buildTurn));
}

/** enables or disables what asks a new question while an answer is pending */
function setPendingControls(pending) {
  state.root.querySelectorAll('.canvas-pill, .canvas-regenerate, .canvas-retry').forEach((button) => {
    button.disabled = pending;
  });
}

/* ---------- asking ---------- */

/** reveals an answer word by word (resolves when done or stopped) */
async function reveal(turn, signal) {
  const node = state.root.querySelector(`[data-turn="${turn.id}"] .canvas-turn-answer`);
  if (!node || prefersReducedMotion()) return;
  const words = wrapWords(node);
  const { interval } = revealTiming(turn.answer);
  // the words due in a frame (16ms) show together: at most one style change per frame
  const batch = Math.max(1, Math.ceil(16 / interval));
  node.classList.add('canvas-revealing');
  for (let i = 0; i < words.length && !signal.aborted; i += batch) {
    words.slice(i, i + batch).forEach((word) => word.classList.add('canvas-word-shown'));
    // eslint-disable-next-line no-await-in-loop
    await wait(interval * batch, signal);
  }
  // stopped: the rest shows at once
  words.forEach((word) => word.classList.add('canvas-word-shown'));
  node.classList.remove('canvas-revealing');
}

async function ask(prompt) {
  const question = String(prompt || '').trim();
  if (validatePrompt(question) || state.pending) return;
  const controller = new AbortController();
  const previous = state.turns.at(-1);
  state.ids += 1;
  const turn = {
    id: `${Date.now().toString(36)}-${state.ids}`, prompt: question, status: 'loading', stage: 0,
  };
  const context = contextMessages(state.turns, question);
  state.turns.push(turn);
  const trimmed = state.turns.length > MAX_CONVERSATION_TURNS;
  if (trimmed) state.turns.splice(0, state.turns.length - MAX_CONVERSATION_TURNS);
  state.pending = { controller, turn };
  announceBusy(true);
  // the whole list when the turns changed places (first turn, oldest dropped: H1 / H2)
  render(state.turns.length === 1 || trimmed ? undefined : turn);
  setPendingControls(true);
  state.root.querySelector(`[data-turn="${turn.id}"]`)?.scrollIntoView({ block: 'start', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });

  // the loading stages, one after the other; the answer shows once all have shown
  const stages = state.data?.loadingStages?.length || 3;
  const staging = (async () => {
    for (let stage = 1; stage < stages && !controller.signal.aborted; stage += 1) {
      // eslint-disable-next-line no-await-in-loop
      await wait(LOADING_STAGE_DURATION, controller.signal);
      if (controller.signal.aborted || turn.status !== 'loading') break;
      turn.stage = stage;
      const text = state.root.querySelector(`[data-turn="${turn.id}"] .canvas-turn-status-text`);
      if (text) text.textContent = statusText(turn);
    }
    await wait(LOADING_STAGE_DURATION, controller.signal);
  })();
  try {
    await staging;
    if (controller.signal.aborted) throw new DOMException('stopped', 'AbortError');
    Object.assign(turn, answerFor(context, state.data, { feedback: previous?.feedback }), { status: 'typing' });
    delete turn.stage;
    render(turn);
    await reveal(turn, controller.signal);
    turn.status = controller.signal.aborted ? 'stopped' : 'complete';
  } catch (error) {
    turn.status = error.name === 'AbortError' ? 'stopped' : 'error';
    delete turn.stage;
  }
  state.pending = null;
  render(turn);
  setPendingControls(false);
  announceBusy(false);
  save();
}

/** asks a turn's question again: the turns after it go, its feedback and content too */
function regenerateFrom(index) {
  if (state.pending) return;
  const { prompt } = state.turns[index];
  state.turns.splice(index);
  render();
  ask(prompt);
}

on.ask = ask;
on.regenerate = regenerateFrom;

/** stops the pending answer: the loading turn stops, a reveal shows what it had */
function stop() {
  state.pending?.controller.abort();
}

/* ---------- start ---------- */

async function init() {
  const root = document.getElementById('canvas-conversation');
  if (!root) return;
  state.root = root;
  root.classList.add('canvas-conversation');
  const [t, data] = await Promise.all([getPlaceholders(), loadCanvasData()]);
  state.t = t;
  state.data = data;
  state.turns = restore();
  render();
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
    ask(prompt);
  }
}

init();
