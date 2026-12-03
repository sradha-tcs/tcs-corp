/**
 * Data layer decorator: the page, its blocks and their interactions in the Adobe Client Data
 * Layer (utils/analytics.js), following the AEM Core Components data layer, which Adobe Tags and
 * the Web SDK read (eventInfo maps to XDM web.webInteraction: name, URL, type).
 * - page: { page: { 'page-{hash}': { '@type', 'dc:title', 'xdm:language', 'xdm:template', ... } } }
 * - blocks: { component: { '{id}': { '@type': '{COMPONENT_TYPE}/{block}', parentId, ... } } }
 *   once they're decorated; the id is the block's id, else '{block}-{n}' (data-cmp-id)
 * - events: page:view (once, after the page entry), cmp:click (links and buttons; mailto: /
 *   tel: links as their kind, email / phone, without the address), cmp:show / cmp:hide (accordion
 *   items, dialogs), cmp:media (play, pause, ended) and cmp:mediaProgress (25, 50, 75%),
 *   cmp:formStart (the first input in a form), cmp:submit (forms: their id and field names, no
 *   values), cmp:formSuccess / cmp:formError (the outcome a form announces with form:result),
 *   cmp:search (search forms), cmp:change (filters), app:error (script errors, without data)
 * Blocks refine it with data attributes: data-cmp-id (a child component, e.g. a card),
 * data-cmp-interaction (e.g. next, filter), data-cmp-value, data-analytics="off" (no tracking,
 * e.g. a Separator with Analytics off) or "custom" (the block pushes its own state).
 */
import {
  SCHEMA_VERSION, pushComponentEvent, pushComponents, pushDataLayerEvent, pushToDataLayer,
} from '../utils/analytics.js';
import { getPageContext } from '../utils/page-context.js';
import { COMPONENT_TYPE } from '../utils/martech-site.js';
import { currentBreakpoint } from '../utils/viewport.js';
import { contactLinkKind, redactSearchTerm } from '../utils/privacy.js';

const TYPE = COMPONENT_TYPE;
const FILE = /\.(pdf|docx?|xlsx?|pptx?|zip|csv|txt|mp3|mp4)(\?|#|$)/i;
const counters = {};
let pageId = '';

const hash = (value) => {
  let h = 5381;
  [...String(value)].forEach((c) => {
    h = ((h * 33) ^ c.charCodeAt(0)) >>> 0; // eslint-disable-line no-bitwise
  });
  return h.toString(36);
};
const text = (el) => (el?.getAttribute?.('aria-label') || el?.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 100);
const tracked = (el) => !el.closest('[data-analytics="off"]');

/**
 * Context providers (scripts/martech): more flat eventInfo fields for the events these listeners
 * push, so the MarTech modules describe an interaction without listening to it a second time.
 * Kinds: click (el, link), media (media element, event type), formResult (form element, detail).
 */
const providers = { click: [], media: [], formResult: [] };

/**
 * Adds a context provider: a function returning more eventInfo fields (flat) for an event kind.
 * The listener's own fields win over a provider's; a provider that throws is ignored.
 * @param {'click'|'media'|'formResult'} kind
 * @param {Function} provider
 */
export function addEventContext(kind, provider) {
  if (providers[kind] && typeof provider === 'function' && !providers[kind].includes(provider)) {
    providers[kind].push(provider);
  }
}

const contextOf = (kind, ...args) => providers[kind].reduce((info, provider) => {
  try {
    return { ...info, ...(provider(...args) || {}) };
  } catch {
    return info;
  }
}, {});

/** the block element of an element (its .block, or the header / footer) */
const blockOf = (el) => el.closest('.block');
const nameOf = (block) => block.dataset.blockName || block.classList[0] || 'block';

/** a stable component id: the block's id, else {block}-{n} in page order */
export function componentIdOf(block) {
  if (!block.dataset.cmpId) {
    const name = nameOf(block);
    counters[name] = (counters[name] || 0) + 1;
    block.dataset.cmpId = block.id || `${name}-${counters[name]}`;
  }
  return block.dataset.cmpId;
}

/** the page entry, once */
export function trackPage() {
  if (pageId) return pageId;
  pageId = `page-${hash(window.location.pathname)}`;
  const context = getPageContext();
  pushToDataLayer({
    page: {
      [pageId]: {
        '@type': `${TYPE}/page`,
        'dc:title': context.pageTitle,
        'xdm:language': context.language,
        'xdm:template': context.template || undefined,
        'xdm:tags': context.tags,
        'repo:path': context.pagePath,
        // the page context of the data layer specification (no personal data)
        pageName: context.pageName,
        pageURL: context.pageURL,
        siteSection: context.siteSection,
        subSection: context.subSection || undefined,
        country: context.country || undefined,
        region: context.region || undefined,
        contentType: context.contentType || undefined,
        publishDate: context.publishDate || undefined,
        authorId: context.authorId || undefined,
        referrer: context.referrer || undefined,
        referrerType: context.referrerType,
        schemaVersion: SCHEMA_VERSION,
      },
    },
  });
  // the page view, once, after its state (Tags / the Web SDK bridge send it); the page load
  // fields again for rules that read the event only
  pushDataLayerEvent('page:view', {
    pageName: context.pageName,
    pageURL: context.pageURL,
    pageType: context.pageType || undefined,
    language: context.language,
    referrer: context.referrer || undefined,
    referrerType: context.referrerType,
  }, `page.${pageId}`);
  return pageId;
}

/**
 * Adds the blocks of a container to the data layer (state, once per block).
 * @param {Element|Document} container
 */
export function trackBlocks(container = document) {
  const components = {};
  container.querySelectorAll('.block').forEach((block) => {
    if (block.dataset.cmpTracked || block.closest('[data-analytics]')) return;
    block.dataset.cmpTracked = 'true';
    const id = componentIdOf(block);
    const parent = block.parentElement?.closest('.block');
    components[id] = {
      '@type': `${TYPE}/${nameOf(block)}`,
      parentId: parent ? componentIdOf(parent) : trackPage(),
      'dc:title': text(block.querySelector('h1, h2, h3, h4, h5, h6')) || undefined,
    };
  });
  if (Object.keys(components).length) pushComponents(components);
}

/** the component of an element: the nearest data-cmp-id, else its block */
function componentOf(el) {
  const own = el.closest('[data-cmp-id]');
  const block = blockOf(el);
  if (own && (!block || block.contains(own))) return own.dataset.cmpId;
  return block ? componentIdOf(block) : trackPage();
}

const linkType = (a) => {
  if (!a?.href) return 'other';
  if (a.hasAttribute('download') || FILE.test(a.href)) return 'download';
  return new URL(a.href, window.location.href).origin === window.location.origin ? 'other' : 'exit';
};

/** a search form: its submit is measured as one cmp:search, not also as a click */
const isSearchForm = (form) => !!form && (form.matches('[role="search"]') || !!form.querySelector('input[type="search"]'));

/** the position of a clicked element: its own, else its item's (a card), within its block */
function positionOf(el) {
  const block = blockOf(el);
  const item = el.closest('[data-cmp-position]');
  const value = item && (!block || block.contains(item)) ? item.dataset.cmpPosition : '';
  return value ? Number(value) : undefined;
}

function onClick(e) {
  const el = e.target.closest('a[href], button, summary, [role="tab"], [role="button"]');
  if (!el || !tracked(el) || el.matches('summary')) return;
  if (el.matches('button[type="submit"], button:not([type])') && isSearchForm(el.form)) return;
  // a drag of a horizontal scroller ends with a click the scroller cancels
  if (el.closest('[data-dragged="true"]')) return;
  // a disabled control (aria-disabled stays focusable) does nothing: no click
  if (el.closest('[aria-disabled="true"]')) return;
  const a = el.closest('a[href]');
  // outside the blocks, the links of the page's text (as the page's clicks)
  if (!blockOf(el) && !(a && a.closest('main'))) return;
  // mail and phone links: their kind, not the address (personal data)
  const contact = a ? contactLinkKind(a.getAttribute('href')) : '';
  pushComponentEvent('cmp:click', componentOf(el), {
    // contact links: no provider fields (they could carry the address)
    ...(contact ? {} : contextOf('click', el, a)),
    interaction: el.dataset.cmpInteraction || contact || (a ? 'link' : 'button'),
    'dc:title': contact || text(el),
    'xdm:linkURL': contact ? `${a.protocol}` : a?.href || undefined,
    'xdm:linkType': contact ? 'other' : linkType(a),
    value: el.dataset.cmpValue || undefined,
    position: positionOf(el),
    breakpoint: currentBreakpoint(),
  });
}

// accordion items (<details>) and dialogs: toggle and close don't bubble, so capture them
function onToggle(e) {
  const el = e.target;
  if (!(el instanceof HTMLDetailsElement) || !blockOf(el) || !tracked(el)) return;
  pushComponentEvent(el.open ? 'cmp:show' : 'cmp:hide', componentOf(el), {
    'dc:title': text(el.querySelector('summary')),
  });
}

function onClose(e) {
  if (!(e.target instanceof HTMLDialogElement) || !tracked(e.target)) return;
  pushComponentEvent('cmp:hide', componentOf(e.target), { interaction: 'dialog' });
}

function onMedia(e) {
  const media = e.target;
  if (!(media instanceof HTMLMediaElement) || !blockOf(media) || !tracked(media)) return;
  // background videos (muted, looping, no controls) aren't interactions
  if (!media.controls && media.loop && media.muted) return;
  // a play / pause the page made (e.g. paused off screen) isn't the visitor's
  if (media.dataset.cmpAuto) {
    delete media.dataset.cmpAuto;
    return;
  }
  pushComponentEvent('cmp:media', componentOf(media), {
    ...contextOf('media', media, e.type),
    interaction: e.type,
    'xdm:mediaURL': media.currentSrc || undefined,
    position: Math.round(media.currentTime),
  });
}

function onSubmit(e) {
  const form = e.target;
  if (!(form instanceof HTMLFormElement) || !blockOf(form) || !tracked(form)) return;
  if (isSearchForm(form)) {
    const input = form.querySelector('input[type="search"], input[name="q"], input[type="text"]');
    const term = redactSearchTerm(input?.value);
    if (term) pushComponentEvent('cmp:search', componentOf(form), { 'xdm:searchTerm': term });
    return;
  }
  // forms that validate themselves (novalidate): only valid submissions
  if (form.noValidate && !form.checkValidity()) return;
  // field names only: no values (personal data)
  const fields = [...new Set([...form.elements].map((field) => field.name).filter(Boolean))];
  pushComponentEvent('cmp:submit', componentOf(form), {
    'dc:title': form.getAttribute('aria-label')
      || document.getElementById(form.getAttribute('aria-labelledby') || '')?.textContent.trim()
      || form.id || nameOf(blockOf(form)),
    fields,
  });
}

function onChange(e) {
  const el = e.target.closest('[data-cmp-interaction]');
  if (!el || !blockOf(el) || !tracked(el) || !el.matches('input, select')) return;
  pushComponentEvent('cmp:change', componentOf(el), {
    interaction: el.dataset.cmpInteraction,
    value: el.dataset.cmpValue || el.value,
    checked: el.type === 'checkbox' ? el.checked : undefined,
  });
}

/**
 * The component context of an element (the data layer specification's component object): its
 * stable id (data-cmp-id, the block's Anchor ID or {block}-{n}, never its visible text), name,
 * type and position.
 * @param {Element} el
 * @returns {{ componentId: string, componentName: string, componentType: string,
 *   componentPosition?: number }}
 */
export function getComponentContext(el) {
  const block = el && blockOf(el);
  const name = block ? nameOf(block) : 'page';
  return {
    componentId: el ? componentOf(el) : trackPage(),
    componentName: name,
    componentType: `${TYPE}/${name}`,
    componentPosition: el ? positionOf(el) : undefined,
  };
}

// cmp:formStart: the first input of a form, once per form (not search forms)
const startedForms = new WeakSet();
function onInput(e) {
  const form = e.target?.form;
  if (!(form instanceof HTMLFormElement) || startedForms.has(form) || !blockOf(form)
    || !tracked(form) || isSearchForm(form)) return;
  startedForms.add(form);
  pushComponentEvent('cmp:formStart', componentOf(form), { 'dc:title': form.getAttribute('aria-label') || form.id || nameOf(blockOf(form)) });
}

// cmp:formSuccess / cmp:formError: the outcome a form block announces (a form:result event with
// detail { ok, reason }); never the values
function onFormResult(e) {
  const el = e.target;
  if (!(el instanceof Element) || !blockOf(el) || !tracked(el)) return;
  const { ok, reason } = e.detail || {};
  pushComponentEvent(ok ? 'cmp:formSuccess' : 'cmp:formError', componentOf(el), {
    ...contextOf('formResult', el, e.detail || {}),
    value: ok ? undefined : String(reason || 'error').slice(0, 50),
  });
}

// cmp:mediaProgress: 25, 50 and 75% of a played video or audio, once each per source
const milestones = new WeakMap();
function onTimeUpdate(e) {
  const media = e.target;
  if (!(media instanceof HTMLMediaElement) || !media.duration || !Number.isFinite(media.duration)
    || media.paused || !blockOf(media) || !tracked(media)) return;
  if (!media.controls && media.loop && media.muted) return;
  const seen = milestones.get(media)?.src === media.currentSrc ? milestones.get(media)
    : { src: media.currentSrc, done: new Set() };
  milestones.set(media, seen);
  const percent = (media.currentTime / media.duration) * 100;
  [25, 50, 75].filter((mark) => percent >= mark && !seen.done.has(mark)).forEach((mark) => {
    seen.done.add(mark);
    pushComponentEvent('cmp:mediaProgress', componentOf(media), {
      ...contextOf('media', media, 'progress'),
      interaction: 'progress',
      value: String(mark),
      'xdm:mediaURL': media.currentSrc || undefined,
    });
  });
}

// app:error: script errors, at most 5 a page, without data (no query strings, no personal data)
let errors = 0;
const sourceOf = (url) => String(url || '').split(/[?#]/)[0].replace(window.location.origin, '');
function onError(e) {
  if (errors >= 5) return;
  errors += 1;
  const error = e.reason || e.error;
  pushDataLayerEvent('app:error', {
    interaction: e.type === 'unhandledrejection' ? 'promise' : 'script',
    value: String(error?.name || 'Error').slice(0, 50),
    'dc:title': String(error?.message || e.message || '').split(/[?#]/)[0].slice(0, 150),
    source: sourceOf(e.filename),
  });
}

let listening = false;

/** listens for the interactions of the whole document (once) */
export function trackInteractions() {
  if (listening) return;
  listening = true;
  trackPage();
  document.addEventListener('click', onClick, true);
  document.addEventListener('toggle', onToggle, true);
  document.addEventListener('close', onClose, true);
  ['play', 'pause', 'ended'].forEach((type) => document.addEventListener(type, onMedia, true));
  document.addEventListener('submit', onSubmit, true);
  document.addEventListener('change', onChange, true);
  document.addEventListener('input', onInput, true);
  document.addEventListener('form:result', onFormResult, true);
  document.addEventListener('timeupdate', onTimeUpdate, true);
  window.addEventListener('error', onError);
  window.addEventListener('unhandledrejection', onError);
}
