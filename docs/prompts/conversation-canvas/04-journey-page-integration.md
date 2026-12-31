# Spec 4: Conversation Canvas floating journey, tone, answers page and page integration

Source: repository `the site repository`, branch `Praneeth` (HEAD f97039b). Everything below is read from the code. Where a comment, README or CSS comment disagrees with the code, the code wins and the difference is flagged as **QUIRK**. A rebuild has to keep the quirks to get the same behaviour.

Files covered:

- `blocks/conversation-canvas/canvas-journey.js` (180 lines, pure)
- `blocks/conversation-canvas/canvas-controller.js` (518 lines, DOM)
- `blocks/conversation-canvas/canvas-tone.js` (84 lines, pure)
- `test/conversation-canvas/canvas-journey.test.mjs`, `canvas-tone.test.mjs` (54 tests, all pass with `node --test test/conversation-canvas/`)
- `scripts/canvas/*`, `canvas.html`, `styles/canvas.css`, `test/canvas/canvas-response.test.mjs`
- Integration: `scripts/scripts.js`, `blocks/header/header.js|css`, `blocks/tcs-header/tcs-header.js`, `blocks/footer/footer.js`, `decorators/motion-decorator.js`, `models/_section.json`, `models/_page.json`, `utils/page-visibility.js`, `utils/site.js`, `head.html`, `scripts/module-graph.js`, `blocks/conversation-canvas/conversation-canvas.js|css` (only the parts that touch the journey and answers page), `drafts/*`.

Tests run with `npm test` → `node --test 'test/**/*.test.mjs'` (package.json:17).

---

## 1. canvas-journey.js: the pure state machine

It has no DOM access and no internal state. The result depends only on the input: "The state is derived from the position, never from the previous state, so fast scrolling or a jump (anchor link, End key) can't leave a stale state".

### 1.1 Exports (verbatim)

```js
export const STATES = Object.freeze({
  INITIAL: 'initial',
  FLOATING: 'floating',
  SECTION_DOCKED: 'section-docked',
  FLOATING_AFTER_SECTION: 'floating-after-section',
  FOOTER_DOCKED: 'footer-docked',
  HIDDEN: 'hidden',
});

/** the role of a Canvas in the journey, from where it is placed */
export const ROLES = Object.freeze({
  HEADER: 'header',
  SECTION: 'section',
  FOOTER: 'footer',
});

// px of rounding between the header Canvas row in place and the dock line
const AT_LINE = 2;

export const TRANSITIONS = Object.freeze({
  [INITIAL]: [FLOATING, SECTION_DOCKED, FOOTER_DOCKED, HIDDEN],
  [FLOATING]: [INITIAL, SECTION_DOCKED, FOOTER_DOCKED, HIDDEN],
  [SECTION_DOCKED]: [FLOATING, FLOATING_AFTER_SECTION, INITIAL, FOOTER_DOCKED, HIDDEN],
  [FLOATING_AFTER_SECTION]: [SECTION_DOCKED, FOOTER_DOCKED, HIDDEN],
  [FOOTER_DOCKED]: [FLOATING_AFTER_SECTION, FLOATING, SECTION_DOCKED, INITIAL, HIDDEN],
  [HIDDEN]: [INITIAL, FLOATING, SECTION_DOCKED, FLOATING_AFTER_SECTION, FOOTER_DOCKED],
});

/** whether continuous scrolling may go from one state to another */
export const isAllowedTransition = (from, to) => from === to || TRANSITIONS[from].includes(to);
```

`TRANSITIONS` is not used at runtime. Only the tests use it, to check that a continuous scroll produces only allowed changes. All three objects are frozen.

### 1.2 `assignRoles(canvases)` (verbatim)

```js
/**
 * @param {Array<{ primary?: boolean, inHeader?: boolean, inFirstSection?: boolean,
 *   inFooter?: boolean }>} canvases
 * @returns {Array<string|null>}
 */
export function assignRoles(canvases) {
  const footer = canvases.findLastIndex((c) => !c.primary && c.inFooter);
  const first = canvases.findIndex((c, i) => !c.primary && i !== footer);
  return canvases.map((c, i) => {
    if (c.primary) return null;
    if (i === footer) return ROLES.FOOTER;
    if (c.inHeader || (i === first && c.inFirstSection)) return ROLES.HEADER;
    return ROLES.SECTION;
  });
}
```

Rules:

- Primary → `null`. The controller writes this as `data-canvas-role="dock"`.
- Only the **last** non-primary Canvas inside `<footer>` gets `footer`. Earlier footer Canvases get `section`.
- `header` goes to every Canvas in `<header>` (all of them, not only the first), and to the first non-primary, non-footer Canvas when it is inside the page's opening section.
- Every other Canvas gets `section`.

### 1.3 `resolveJourney(input)`: signature and return value

```js
export function resolveJourney({
  scrollY, viewportHeight: vh, documentHeight, offset = 0, footerTop = null, suppressed = false,
  focused = -1, canvases,
})
// canvases[i]: { primary: boolean, floats: boolean, role: string|null, top: number|null,
//   bottom: number|null, rowHeight: number, inHeader?: boolean }
//   top/bottom = DOCUMENT coordinates of the search row's slot (null for Primary)
// returns { state: string, owner: number, docked: number, approaching: number, lift: number }
//   owner/docked/approaching are indexes into canvases (-1 = none); lift in px
```

Full body (verbatim; this is the whole algorithm):

```js
  const result = {
    state: INITIAL, owner: -1, docked: -1, approaching: -1, lift: 0,
  };
  const atBottom = scrollY + vh >= documentHeight - 1;
  // targets in viewport coordinates
  const targets = canvases
    .map((c, index) => ({ ...c, index }))
    .filter((c) => !c.primary && Number.isFinite(c.top) && Number.isFinite(c.bottom))
    .map((c) => ({
      ...c, place: c.top, top: c.top - scrollY, bottom: c.bottom - scrollY,
    }));
  const dockLine = (c) => vh - offset - c.rowHeight;
  const arrived = (c) => c.top <= dockLine(c)
    || (atBottom && c.role === ROLES.FOOTER && c.top < vh)
    || (c.index === focused && c.top < vh && c.bottom > 0);

  const onShortHero = (c) => c.inHeader && c.place < dockLine(c) - AT_LINE;
  const inPlace = (c) => {
    if (!c.inHeader) return c.bottom > 0;
    if (onShortHero(c)) return c.top >= c.place - AT_LINE;
    return c.top >= dockLine(c) - AT_LINE;
  };

  const footer = targets.find((c) => c.role === ROLES.FOOTER);
  const docked = footer && arrived(footer)
    ? footer : targets.findLast((c) => arrived(c) && inPlace(c));
  if (docked) {
    result.docked = docked.index;
    if (suppressed) return { ...result, state: HIDDEN };
    if (docked === footer) return { ...result, state: FOOTER_DOCKED };
    const atHeader = targets.some((c) => c.role === ROLES.HEADER && arrived(c) && inPlace(c));
    return { ...result, state: atHeader ? INITIAL : SECTION_DOCKED };
  }

  const passed = targets.filter((c) => arrived(c));
  const primary = canvases.findIndex((c) => c.primary && c.floats);
  const lastPassed = passed.findLast((c) => c.floats && c.role !== ROLES.FOOTER);
  const owner = primary >= 0 ? primary : (lastPassed?.index ?? -1);
  if (owner < 0) {
    return { ...result, state: passed.length || suppressed ? HIDDEN : INITIAL };
  }
  if (suppressed) return { ...result, state: HIDDEN };
  result.owner = owner;
  result.state = passed.some((c) => c.role === ROLES.SECTION) ? FLOATING_AFTER_SECTION : FLOATING;

  const approaching = targets.find((c) => !arrived(c) && c.top < vh && c.bottom > 0);
  if (approaching) result.approaching = approaching.index;
  else if (!footer && footerTop !== null) result.lift = Math.max(0, vh - (footerTop - scrollY));
  return result;
```

### 1.4 Definitions and thresholds

| Term | Exact rule |
| --- | --- |
| target | A non-primary canvas with finite `top` and `bottom`. Coordinates are converted to viewport coordinates (`top - scrollY`). `place` keeps the document top. |
| atBottom | `scrollY + vh >= documentHeight - 1` (1px tolerance) |
| dock line | `vh - offset - rowHeight`, computed per canvas. This is the viewport y of the **top** of the floating row. |
| arrived | Any one of: (a) `top <= dockLine`; (b) atBottom, role footer and `top < vh` (short page); (c) `index === focused` and the row is partly on screen (`top < vh && bottom > 0`). |
| inPlace, not header | `bottom > 0`: some part of the row is still below the top edge of the viewport |
| inPlace, header with hero filling the screen | `top >= dockLine - 2`. The row is docked only within 2px of the line, so it floats as soon as it would move up by more than 2px. |
| onShortHero | `inHeader && place < dockLine - 2`. The row's document top is more than 2px above the line. |
| inPlace, header on a short hero | `top >= place - 2`. Docked only while `scrollY <= 2`. |
| footer | The first target with role `footer`. There is at most one. |
| docked | If the footer target has arrived, the footer target. Otherwise the **last** target in DOM order that has arrived and is in place. Last in DOM order means nearest to the dock line. |
| state when docked | suppressed → HIDDEN; footer → FOOTER_DOCKED; any `header`-role target arrived and in place → INITIAL; otherwise SECTION_DOCKED. `docked` is still filled in even when the state is HIDDEN. |
| passed | Every arrived target. Being in place does not matter. |
| owner | Primary always wins. It is the first canvas with `primary && floats`, and the controller always registers Primary with `floats: true`. Otherwise the owner is the last passed target that has `floats` and is not the footer. |
| owner < 0 | HIDDEN if anything was passed or if suppressed. Otherwise INITIAL, meaning before the first target. |
| floating state | FLOATING_AFTER_SECTION if any passed target has role `section`, otherwise FLOATING |
| approaching | Only when something floats: the first target in DOM order that has not arrived and is partly on screen (`top < vh && bottom > 0`) |
| lift | Only when nothing is approaching, there is no footer target and `footerTop !== null`: `max(0, vh - (footerTop - scrollY))` |
| Invariant | `owner` and `docked` are never both ≥ 0 |

### 1.5 Worked numbers (from running the function; these match the tests)

vh 1000, offset 24, row 72, so the dock line is at 904. documentHeight 6400, footerTop 5800. Rows: hero 500–572, section 3000–3072, footer 6000–6072.

| scrollY from | result |
| --- | --- |
| 0 | initial, docked 0 |
| 572 | floating, owner 0. The hero row's bottom has left the top of the screen. |
| 2001 | floating, owner 0, approaching 1. The section top is now below 1000. |
| 2096 | section-docked, docked 1. The section reaches the dock line: 3000 − 904. |
| 3072 | floating-after-section, owner 1 |
| 5001 | floating-after-section, approaching 2 |
| 5096 | footer-docked, docked 2, until the bottom (MAX 5400) |

Without a footer Canvas, the lift starts at scrollY 4801 (lift 1) and grows by 1px per px of scroll: lift = scrollY + 1000 − 5800.

Header Canvas with offset 52: line = 1000 − 52 − 72 = 876. In the test the row's top is `LINE` (876). It is docked for scrollY 0–2 (`top >= line − 2`) and floats from scrollY 3. On a short hero (row top 756 = LINE − 120) it is docked only while scrollY ≤ 2 (`top >= place − 2`) and floats after that. In both cases the section docks at 3000 − 876 = 2124 and the footer at 6000 − 876 = 5124.

### 1.6 Prose summary of the journey (from the file header)

INITIAL → FLOATING → SECTION_DOCKED → FLOATING_AFTER_SECTION → … → FOOTER_DOCKED.

- A Canvas is docked while its row is on screen at or above the dock line. Nothing floats while one is docked.
- The header Canvas docks only at the dock line at the top of the page. The controller puts its row at the bottom of the first screen (see 2.4), so it starts floating without moving.
- After each section Canvas, the floating row belongs to that Canvas, so it shows that section's variation. Scrolling up hands the row back.
- The footer Canvas is the final stop. Without one, the floating row is lifted to stay above the footer.
- HIDDEN means suppressed: the header menu is open, or only non-floating Canvases were passed.

---

## 2. canvas-controller.js: measuring the page and applying the result

There is one controller per page, held in module-level state. All Canvases share it: header, page body, footer and Primary.

### 2.1 Imports, constants and module state (verbatim)

```js
import { prefersReducedMotion } from '../../utils/environment.js';
import { assignRoles, resolveJourney, STATES } from './canvas-journey.js';
import { LIGHT, toneAt, toneOf } from './canvas-tone.js';

const FLOATING = 'conversation-canvas-floating';
const OWNER = 'conversation-canvas-owner';
const APPROACHING = 'conversation-canvas-approaching';
const HANDOFF = 'conversation-canvas-handoff';
const GLIDE = 'conversation-canvas-glide';
const GLIDE_OPTIONS = { duration: 380, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' };
const glides = new WeakMap();
let shown = null;          // { entry, floating }: the row the user sees
const entries = [];
const registered = new WeakSet();
let geometry = null;
let previous = {};
let frame = 0;
let dirty = true;
let listening = false;
let suppressed = false;
let focusedEntry = null;
let firstSectionBottom = null;
let headerAtWindow = false;
const RESIZE_SETTLE = 100;
let settleTimer = 0;
const rootValues = new Map();
const tones = new WeakMap();
const BANDS = 'main > .section, main .section .block, footer, footer .block';
const COVERS = 0.5;
```

`prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches` (utils/environment.js:7).

### 2.2 Exports

- `export default function registerCanvas(entry)`. The entry is `{ block, row, slot, primary, floats }`:
  - `block`: the `.conversation-canvas` element.
  - `row`: the element that floats. That is `.conversation-canvas-search`, or `.conversation-canvas-dock` for Primary.
  - `slot`: `.conversation-canvas-search-slot`, or `null` for Primary.
  - `primary`: boolean.
  - `floats`: boolean. `false` means the Canvas is a docking point that never floats itself.
- `export function toneBehind(element)` returns `'light' | 'dark'` (see 2.9).

How conversation-canvas.js calls them (blocks/conversation-canvas/conversation-canvas.js:1252–1346):

```js
  if (pageHides('canvas')) block.classList.add('hideblock');
  ...
  const primary = block.classList.contains('primary');
  ...
  const floats = !block.classList.contains('nofloat') && !block.classList.contains('decorative');
  if (primary) {
    const dock = buildDock(config, id, block);
    block.replaceChildren(dock);
    registerCanvas({
      block, row: dock, slot: null, primary, floats: true,
    });
    return;
  }
  ...
  const slot = document.createElement('div');
  slot.className = 'conversation-canvas-search-slot';
  const row = buildSearch(config, id);
  slot.append(row);
  content.append(slot);
  ...
  block.replaceChildren(...block.querySelectorAll(':scope > .conversation-canvas-background'), content);
  registerCanvas({
    block, row, slot, primary, floats,
  });
```

Primary is always `floats: true`. `nofloat` (Floating journey "Stays in place") and the legacy `decorative` class both give `floats: false`.

### 2.3 `registerCanvas` and the listeners (verbatim)

```js
export default function registerCanvas(entry) {
  if (registered.has(entry.block)) return;
  registered.add(entry.block);
  entries.push({ ...entry, seen: entry.block.isConnected });
  if (!listening) {
    listening = true;
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', remeasure);
    // the header menu covers the page (blocks/header): no floating Canvas while it's open
    suppressed = !!document.querySelector('header .nav-hamburger button[aria-expanded="true"]');
    document.addEventListener('header:menu', (e) => {
      suppressed = !!e.detail?.open;
      schedule();
    });
    document.addEventListener('focusin', (e) => {
      const held = entries.find((x) => !x.primary && x.row.contains(e.target));
      const next = held && !held.row.classList.contains(FLOATING) ? held : null;
      if (next === focusedEntry) return;
      focusedEntry = next;
      // at once, in this frame
      cancelAnimationFrame(frame);
      update();
    });
    document.addEventListener('focusout', (e) => {
      if (focusedEntry && !focusedEntry.row.contains(e.relatedTarget)) {
        focusedEntry = null;
        schedule();
      }
    });
    // sections, images, fonts, header and footer load later and move the page
    new ResizeObserver(remeasureSettled).observe(document.body);
  }
  remeasure();
}

function schedule() {
  if (!frame) frame = requestAnimationFrame(update);
}

function remeasure() {
  dirty = true;
  previous = {};
  schedule();
}

function remeasureSettled() {
  clearTimeout(settleTimer);
  settleTimer = setTimeout(remeasure, RESIZE_SETTLE);
}
```

- A block registers only once (WeakSet). When Universal Editor re-decorates, a new block element registers as a new entry.
- Scroll only schedules a frame. One rAF per frame runs `update()`, which never measures unless the geometry is `dirty`.
- `resize` calls `remeasure()` straight away (one rAF). A `<body>` ResizeObserver remeasures 100ms after the last resize (debounced). Registration remeasures straight away. There is **no MutationObserver**.
- **QUIRK:** the initial `suppressed` check uses `header .nav-hamburger button[aria-expanded="true"]`. The real header (TCS Header) uses `.tcs-header-menu-toggle`, so this check never matches and `suppressed` starts as `false`. Suppression comes only from the `header:menu` event (`detail.open`), which `blocks/tcs-header/tcs-header.js:442` dispatches.
- Focus: a non-floating row that receives focus becomes `focusedEntry` and runs `update()` synchronously. Focus inside a floating row does not count. On focusout, if focus leaves the row (`relatedTarget` outside it), the focus is cleared and a frame is scheduled.

### 2.4 `measure()`: layout reads (never while scrolling)

It runs only from `update()` when `dirty` is set. `dirty` is set by registration, window resize, the settled body resize, and the initial `let dirty = true`.

```js
function measure() {
  for (let i = entries.length - 1; i >= 0; i -= 1) {
    const entry = entries[i];
    if (entry.block.isConnected) entry.seen = true;
    else if (entry.seen) {
      release(entry);
      entries.splice(i, 1);
    }
  }
  const live = entries.filter((e) => e.block.isConnected && isActive(e)).sort(byDomOrder);
  entries.filter((e) => e.block.isConnected && !live.includes(e)).forEach((e) => {
    release(e);
    delete e.block.dataset.canvasRole;
  });
  const opener = openingSection();
  const roles = assignRoles(live.map((e) => ({
    primary: e.primary,
    inHeader: !!e.block.closest('header'),
    inFirstSection: !!opener?.contains(e.block),
    inFooter: !!e.block.closest('footer'),
  })));
  const { scrollY } = window;
  const header = document.querySelector('header');
  const pending = !!opener && opener.dataset.sectionStatus !== 'loaded';
  header?.toggleAttribute('data-canvas-opener-pending', pending);
  const place = pending ? null
    : restOf(live.find((e) => !e.primary && e.block.closest('header')));
  const rest = place ? place.rest : firstSectionBottom;
  if (place) headerAtWindow = place.atWindow;
  if (rest !== firstSectionBottom) {
    firstSectionBottom = rest;
    setRoot('--conversation-canvas-first-section-bottom', rest, header || document.documentElement);
  }
  const canvases = live.map((e, i) => {
    if (e.primary) {
      return {
        primary: true, floats: e.floats, role: null, top: null, bottom: null, rowHeight: 0,
      };
    }
    const rect = e.slot.getBoundingClientRect();
    const inHeader = !!e.block.closest('header');
    const at = inHeader && header?.hasAttribute('data-canvas-at-window') ? 0 : scrollY;
    return {
      primary: false,
      floats: e.floats,
      role: roles[i],
      inHeader,
      top: rect.top + at,
      bottom: rect.bottom + at,
      rowHeight: e.row.offsetHeight,
    };
  });
  const slot = live.find((e) => e.slot)?.slot;
  const offset = slot ? parseFloat(getComputedStyle(slot).scrollMarginBottom) || 0 : 0;
  const footer = document.querySelector('footer');
  const footerShown = !!footer?.getClientRects().length;
  geometry = {
    live,
    canvases,
    offset,
    footerTop: footerShown ? footer.getBoundingClientRect().top + scrollY : null,
    documentHeight: document.documentElement.scrollHeight,
    viewportHeight: window.innerHeight,
    viewportWidth: document.documentElement.clientWidth,
    bands: measureBands(scrollY),
    base: toneOf({ backgroundColor: getComputedStyle(document.body).backgroundColor }) || LIGHT,
  };
  dirty = false;
}
```

Helpers used by `measure` (verbatim):

```js
const byDomOrder = (a, b) => (
  a.block.compareDocumentPosition(b.block) === Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);

const isActive = (entry) => !entry.block.classList.contains('hideblock')
  && (entry.primary ? entry.block : entry.slot).getClientRects().length > 0;

function showsNothing(section, editing) {
  return ![...section.children].some((wrapper) => wrapper.matches('.section-background')
    || [...wrapper.children].some((item) => {
      if (item.matches('.section-metadata')) return false;
      if (item.classList.contains('block')) return editing || !item.classList.contains('hideblock');
      return !!(item.textContent.trim() || item.querySelector('img, picture, video, iframe'));
    }));
}

function openingSection() {
  const editing = document.documentElement.classList.contains('adobe-ue-edit');
  return [...document.querySelectorAll('main > .section')]
    .find((section) => !section.hidden && !showsNothing(section, editing)) || null;
}

function restOf(row) {
  if (!row) return { rest: '', atWindow: false };
  return { rest: `${Math.round(window.innerHeight)}px`, atWindow: true };
}
```

Key points:

- **Entries that were never attached are kept.** Header and footer Canvases are decorated inside their fragment before the fragment joins the page. An entry is removed (released) only if it was connected once (`seen`) and is now disconnected.
- **Active** means no `hideblock` class and the slot (the block, for Primary) has client rects. A hidden tab or section has no rects. An inactive connected Canvas is released and loses `data-canvas-role`.
- **Opening section**: the first `main > .section` that is not `[hidden]` and shows something. A wrapper `.section-background`, a visible block, or a non-block item with text or media counts as showing something. `.section-metadata` is ignored. In UE edit mode (`html.adobe-ue-edit`), hidden blocks count as showing.
- **Pending**: while the opener's `data-section-status !== 'loaded'`, `<header>` gets `data-canvas-opener-pending`. header.css then hides `.nav-canvas`, and `--conversation-canvas-first-section-bottom` stays unchanged.
- **restOf**: **QUIRK**, the name is historical. It ignores the opening section completely. When a header Canvas is live, `rest` is the window's innerHeight rounded, in px, and `headerAtWindow = true`. Without one, `rest` is `''` and `headerAtWindow = false`. Writing `''` through `style.setProperty` removes the property, so header.css falls back to `100dvh`.
- `--conversation-canvas-first-section-bottom` is written on `<header>`, or on `<html>` when there is no header, and only when the value changes.
- **Header pinned**: when `<header>` has `data-canvas-at-window` (the host is `position: fixed`), the header slot's rect does not move with scrolling, so `scrollY` is not added. The rect top is used directly as the document top, i.e. its place at scrollY 0.
- `rowHeight` is `row.offsetHeight`. Primary entries get `top/bottom null` and `rowHeight 0`.
- `offset` is the computed `scroll-margin-bottom` of the **first** live slot. CSS sets `.conversation-canvas-search-slot { scroll-margin-bottom: var(--conversation-canvas-float-offset) }`. The values are:
  - `.conversation-canvas`: `calc(var(--space-600) + env(safe-area-inset-bottom, 0rem))`, i.e. 24px plus safe area.
  - `.conversation-canvas:not(.primary)`: `calc(1.25rem + env(safe-area-inset-bottom))`, i.e. 20px.
  - From 1200px: `calc(3.25rem + env(...))`, i.e. 52px.
- `footerTop` is `null` when `<footer>` has no client rects. That happens with Hide Footer, and while sections load: scripts.js sets `footer.style.display = 'none'` until `loadMainSections` finishes.

### 2.5 `measureBands` and `coveredByMedia` (tone inputs, measured with the geometry)

```js
function coveredByMedia(element, box, style) {
  if (/url\(/.test(style.backgroundImage)) return true;
  const area = box.width * box.height;
  if (!area) return false;
  return [...element.querySelectorAll('img, video')].some((media) => {
    const r = media.getBoundingClientRect();
    return r.width * r.height >= area * COVERS;
  });
}

function measureBands(scrollY) {
  const bands = [];
  document.querySelectorAll(BANDS).forEach((element) => {
    if (element.classList.contains('hideblock') || element.closest('.conversation-canvas-search')) return;
    const box = element.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const style = getComputedStyle(element);
    const media = coveredByMedia(element, box, style);
    const text = media ? element.querySelector('h1, h2, h3, h4, h5, h6, p') : null;
    const tone = toneOf({
      backgroundColor: style.backgroundColor,
      media,
      textColor: text ? getComputedStyle(text).color : '',
    });
    if (!tone) return;
    bands.push({
      top: box.top + scrollY, bottom: box.bottom + scrollY, left: box.left, right: box.right, tone,
    });
  });
  return bands;
}
```

Bands are listed in `querySelectorAll` document order. A section comes before its blocks, so the innermost band comes later and wins in `toneAt`. Band `top/bottom` are document px. `left/right` are viewport px.

### 2.6 `update()`: the per-frame loop (verbatim)

```js
function update() {
  frame = 0;
  try {
    if (dirty) measure();
    if (!geometry?.live.length) return;
    const focused = focusedEntry ? geometry.live.indexOf(focusedEntry) : -1;
    const result = resolveJourney({
      ...geometry, scrollY: window.scrollY, suppressed, focused,
    });
    const changed = Object.keys(result).some((key) => result[key] !== previous[key]);
    if (changed) apply(result);
    applyTones(result);
    previous = result;
  } catch {
    // isolate the failure: nothing floats, every row stays in its place
    entries.forEach(release);
    setRoot('state', STATES.HIDDEN);
  }
}
```

- With **no live Canvas**, the function returns before `apply`. The state attribute is never written, so `html:not([data-canvas-journey-state]) header .nav-canvas` stays hidden. This is how Hide Conversation Canvas ends up with no `data-canvas-journey-state` (QA-15f). **QUIRK:** if Canvases become inactive later, the attribute already written stays at its last value.
- `apply` runs only when one of state, owner, docked, approaching or lift changed. After a remeasure `previous = {}`, so it always runs. `applyTones` runs on every frame.
- Any exception releases every entry and writes state `hidden`.

### 2.7 `apply(result)`: every write (verbatim)

```js
function release(entry) {
  glides.get(entry.row)?.cancel();
  entry.row.classList.remove(FLOATING, HANDOFF, GLIDE);
  entry.block.classList.remove(OWNER);
  entry.row.inert = !!entry.primary;
  if (entry.slot) {
    entry.slot.style.minHeight = '';
    entry.slot.classList.remove(APPROACHING);
  }
}

function inWindow(row) {
  const box = row.getBoundingClientRect();
  return box.width > 0 && box.top >= 0 && box.bottom <= window.innerHeight ? box : null;
}

function apply(result) {
  const { live, canvases, offset } = geometry;
  const was = shown && !shown.entry.primary && shown.entry.block.isConnected ? shown : null;
  const from = was ? inWindow(was.entry.row) : null;
  const rising = result.owner >= 0 ? live[result.owner] : null;
  const risingBox = rising && !rising.primary && !rising.row.classList.contains(FLOATING)
    ? inWindow(rising.row) : null;
  const floating = result.owner >= 0;
  const editing = document.documentElement.classList.contains('adobe-ue-edit');
  const headerIndex = live.findIndex((e) => !e.primary && e.block.closest('header'));
  document.querySelector('header')?.toggleAttribute('data-canvas-at-window', headerAtWindow
    && headerIndex >= 0 && (result.docked === headerIndex || result.owner === headerIndex));
  live.forEach((entry, i) => {
    const floats = i === result.owner;
    const { block, row, slot } = entry;
    block.dataset.canvasRole = canvases[i].role || 'dock';
    block.classList.toggle(OWNER, floats);
    if (entry.primary) {
      row.inert = !floats;
    } else {
      row.inert = floating && !floats && !editing;
      slot.style.minHeight = floats ? `${canvases[i].rowHeight}px` : '';
      slot.classList.toggle(APPROACHING, i === result.approaching && result.owner >= 0);
    }
    const wasFloating = row.classList.contains(FLOATING);
    if (!floats) row.classList.remove(HANDOFF, GLIDE);
    else if (!wasFloating) {
      row.classList.toggle(HANDOFF, result.approaching >= 0);
    }
    row.classList.toggle(FLOATING, floats);
    row.style.setProperty('--conversation-canvas-lift', floats ? `${result.lift}px` : '0px');
  });
  const index = result.owner >= 0 ? result.owner : result.docked;
  const now = index >= 0 ? { entry: live[index], floating: result.owner >= 0 } : null;
  if (from && now && !now.entry.primary
    && (now.entry !== was.entry || now.floating !== was.floating)) {
    handOver(now.entry.row, from, now.entry === was.entry);
  } else if (!from && risingBox) handOver(rising.row, risingBox, true);
  shown = now;
  const owner = canvases[result.owner];
  const obscured = owner && !owner.primary ? owner.rowHeight + offset : 0;
  setRoot('--conversation-canvas-obscured', `${obscured}px`);
  setRoot('state', result.state);
}

function setRoot(name, value, target = document.documentElement) {
  if (rootValues.get(name) === value) return;
  rootValues.set(name, value);
  if (name === 'state') target.dataset.canvasJourneyState = value;
  else target.style.setProperty(name, value);
}
```

Write table:

| Target | Attribute / class / property | Value |
| --- | --- | --- |
| `<html>` | `data-canvas-journey-state` | a STATES value; written only when it changes |
| `<html>` (inline style) | `--conversation-canvas-obscured` | `${owner.rowHeight + offset}px` when a non-primary row floats, else `0px` |
| `<header>` | `data-canvas-at-window` (boolean attribute) | `headerAtWindow && headerIndex >= 0 && (docked === headerIndex \|\| owner === headerIndex)` |
| `<header>` | `data-canvas-opener-pending` (from measure) | the opening section is not loaded |
| `<header>` (inline style) | `--conversation-canvas-first-section-bottom` (from measure) | `${Math.round(innerHeight)}px`, or removed |
| each live block | `data-canvas-role` | `header`, `section`, `footer` or `dock` (Primary) |
| each live block | class `conversation-canvas-owner` | it is the owner |
| owner row | class `conversation-canvas-floating` | it is the owner |
| owner row | class `conversation-canvas-handoff` | added only on the frame it starts floating while `approaching >= 0`; removed when it stops floating |
| row | class `conversation-canvas-glide` | added during a hand-over glide while the row floats; removed when it stops floating or the glide ends on a non-floating row |
| each row | `--conversation-canvas-lift` | owner `${lift}px`, others `0px` |
| non-primary row | `inert` | `floating && !isOwner && !editing` |
| Primary dock | `inert` | `!isOwner` |
| owner's slot | `style.minHeight` | `${rowHeight}px` (reserves the space, no CLS); `''` otherwise |
| slot | class `conversation-canvas-approaching` | `i === approaching && owner >= 0` |
| each non-primary row | `data-background` | `light`/`dark`, or removed (2.8) |

### 2.8 `handOver(row, from, sameRow)`: FLIP glide (verbatim)

```js
function handOver(row, from, sameRow = false) {
  glides.get(row)?.cancel();
  if (typeof row.animate !== 'function') return;
  if (row.classList.contains(FLOATING)) row.classList.add(GLIDE);
  const to = row.getBoundingClientRect();
  const still = prefersReducedMotion() || document.documentElement.classList.contains('adobe-ue-edit');
  const at = (y) => `translateY(${y}px)`;
  const size = (width) => (sameRow || Math.abs(from.width - to.width) < 1 ? {} : { width: `${width}px` });
  const keyframes = still
    ? [{ opacity: 1 }, { opacity: 1 }]
    : [
      { transform: at(Math.round(from.top - to.top)), opacity: 1, ...size(from.width) },
      { transform: at(0), opacity: 1, ...size(to.width) },
    ];
  const animation = row.animate(keyframes, still ? { duration: 200 } : GLIDE_OPTIONS);
  glides.set(row, animation);
  const done = () => {
    if (glides.get(row) !== animation) return;
    glides.delete(row);
    if (!row.classList.contains(FLOATING)) row.classList.remove(GLIDE);
  };
  animation.addEventListener('finish', done);
  animation.addEventListener('cancel', done);
}
```

When a hand-over happens:

1. The previously shown row was entirely inside the window (`inWindow`, read **before** the writes), and the newly shown row (owner, else docked) is non-primary and differs in entry or in floating status. The new row glides from the old box. `sameRow` is true when it is the same entry.
2. Otherwise, when the new owner was not floating before and its row was entirely in the window, the owner glides from its own pre-write box (`sameRow = true`). Example: the header row rising from below the hero content.

The glide is vertical only. Width is animated only when the row changes and the width differs by at least 1px. Normal glide: 380ms, `cubic-bezier(0.22, 1, 0.36, 1)`. Reduced motion or UE edit mode: a 200ms opacity-only no-op, so the swap is instant.

### 2.9 Tones: `applyTones(result)` and `toneBehind(element)` (verbatim)

```js
function applyTones(result) {
  const {
    live, canvases, bands, base, offset, viewportHeight, viewportWidth,
  } = geometry;
  live.forEach((entry, i) => {
    if (entry.primary) return;
    const { rowHeight, top, inHeader } = canvases[i];
    let middle = null;
    if (i === result.owner) {
      middle = window.scrollY + viewportHeight - offset - (result.lift || 0) - rowHeight / 2;
    } else if (inHeader) middle = top + rowHeight / 2;
    const tone = middle === null ? '' : toneAt(bands, viewportWidth / 2, middle, base);
    if (tones.get(entry.row) === tone) return;
    tones.set(entry.row, tone);
    if (tone) entry.row.dataset.background = tone;
    else delete entry.row.dataset.background;
  });
}

export function toneBehind(element) {
  if (element.dataset.background) return element.dataset.background;
  const box = element.getBoundingClientRect();
  const { backgroundColor } = getComputedStyle(document.body);
  const base = toneOf({ backgroundColor }) || LIGHT;
  const { scrollY } = window;
  const x = box.left + box.width / 2;
  return toneAt(measureBands(scrollY), x, box.top + box.height / 2 + scrollY, base);
}
```

- The floating owner is looked up at the document y of the floating row's vertical middle, at `x = clientWidth / 2`.
- A header row that is not the owner is looked up at the measured `top + rowHeight / 2`.
- Every other row (section or footer row in place) gets `''`, so `data-background` is removed and the row keeps its own look.
- Primary rows are never touched.
- `toneBehind` is called only when a Canvas site menu opens (conversation-canvas.js:966, `row.dataset.menuTone = toneBehind(row)`). It does a fresh layout read of the bands.

### 2.10 Coordinating several Canvases

- There is a single `entries` array, sorted into DOM order on each measure. All Canvases are resolved together, and only one can be the owner.
- Header Canvas: it lives in `header .nav-canvas`, so `closest('header')` is true and the role is header. The header row is pinned to the window via `<header data-canvas-at-window>` while it is the docked row or the owner. When a section or footer row takes over, the attribute is removed and the host returns to its absolute place at the top of the page, out of view.
- Footer Canvas: it lives in `footer .footer-canvas` and is the last Canvas in the footer, so its role is footer. Until the footer is displayed, `footerTop` is null and its slot has no rects, so it is not active.
- Primary: when present, it is always the owner unless a target is docked. Its dock is inert unless it floats.
- While a row floats, all other non-primary rows are inert (except in UE edit mode). With nothing floating, all rows are usable.

### 2.11 Journey-related CSS (blocks/conversation-canvas/conversation-canvas.css, verbatim excerpts)

```css
/* :28 */ .conversation-canvas { --conversation-canvas-gutter: 0.875rem; ... 
/* :56 */  --conversation-canvas-float-offset: calc(var(--space-600) + env(safe-area-inset-bottom, 0rem));
/* :57 */  --conversation-canvas-z-floating: 100;
/* :99 */ .conversation-canvas:not(.primary) { --conversation-canvas-float-offset: calc(1.25rem + env(safe-area-inset-bottom, 0rem)); }
/* :103 */ @media (width >= 600px) { .conversation-canvas { --conversation-canvas-gutter: 4rem; } }
/* :124-134 */ @media (width >= 1200px) { .conversation-canvas { --conversation-canvas-gutter: 6.25rem; ... }
  .conversation-canvas:not(.primary) { --conversation-canvas-float-offset: calc(3.25rem + env(safe-area-inset-bottom, 0rem)); } }
/* :345 */ .conversation-canvas .conversation-canvas-search-slot { display: flex; justify-content: center; width: 100%;
  scroll-margin-bottom: var(--conversation-canvas-float-offset); }
/* :1003 */ .conversation-canvas.conversation-canvas-owner { z-index: var(--conversation-canvas-z-floating); }
/* :1007 */ html:has(.conversation-canvas-owner) { scroll-padding-bottom: var(--conversation-canvas-obscured, 0); }
/* :1014 */ .conversation-canvas .conversation-canvas-search.conversation-canvas-floating {
  position: fixed; right: 0; bottom: var(--conversation-canvas-float-offset); left: 0;
  z-index: var(--conversation-canvas-z-floating); width: fit-content;
  max-width: calc(100vw - 2 * var(--conversation-canvas-gutter)); margin-inline: auto;
  translate: 0 calc(-1 * var(--conversation-canvas-lift, 0rem));
  animation: conversation-canvas-float-in 0.3s ease-out; }
/* :1027 */ ...floating.conversation-canvas-handoff, ...floating.conversation-canvas-glide { animation: none; }
/* :1032 */ ...floating .conversation-canvas-search-form { background-color: rgb(255 255 255 / 90%); backdrop-filter: blur(var(--blur-100)); }
/* :1039 */ .conversation-canvas .conversation-canvas-search-slot.conversation-canvas-approaching > .conversation-canvas-search:not(:focus-within) { opacity: 0; transition: none; }
@keyframes conversation-canvas-float-in { from { opacity: 0; transform: translateY(var(--space-400)); } to { opacity: 1; transform: none; } }
/* :1299 Primary dock */ .conversation-canvas .conversation-canvas-dock { position: fixed; right: 0; bottom: 0; left: 0;
  z-index: var(--conversation-canvas-z-floating); ... padding: var(--space-400) var(--space-600) var(--conversation-canvas-float-offset);
  background: linear-gradient(0deg, var(--color-bg-default) 55%, rgb(255 255 255 / 0%) 100%);
  opacity: 0; pointer-events: none; transform: translateY(var(--space-600)); visibility: hidden;
  transition: opacity 0.3s, transform 0.3s, visibility 0s 0.3s; }
/* :1316 */ .conversation-canvas .conversation-canvas-dock.conversation-canvas-floating { opacity: 1; transform: none;
  translate: 0 calc(-1 * var(--conversation-canvas-lift, 0rem)); visibility: visible; transition: opacity 0.3s, transform 0.3s; }
/* :1834 @media (width < 600px) */ .conversation-canvas .conversation-canvas-search.conversation-canvas-floating { display: flex; z-index: 9999;
  width: min(22.125rem, calc(100vw - 2 * var(--conversation-canvas-gutter))); opacity: 1; visibility: visible; }
  .conversation-canvas .conversation-canvas-search-slot.conversation-canvas-approaching > .conversation-canvas-search.conversation-canvas-floating { opacity: 1; }
/* :1807 */ header .nav-hamburger, header .header-hamburger, header .nav-toggle { display: none; }
/* :1813 */ header:has(.nav-hamburger button[aria-expanded='true']) .nav-canvas { visibility: hidden; }
/* :1817 */ html:not(.adobe-ue-edit) :is(header, footer) .conversation-canvas.hideblock { display: none; }
/* :1730.. */ .conversation-canvas:not(.primary) .conversation-canvas-search[data-background='dark'] { ...dark glass rgb(12 12 13 / 55%), white text, border rgb(255 255 255 / 80%) }
/* :2119 @media (prefers-reduced-motion: reduce) */ .conversation-canvas .conversation-canvas-search.conversation-canvas-floating { animation: none; } ...dock transitions none
```

`--space-600` is `1.5rem` (styles/styles.css:349). The README puts the site menu at z-index 101.

---

## 3. canvas-tone.js: deciding light or dark

Constants: `LIGHT = 'light'`, `DARK = 'dark'`, `DARK_BELOW = 0.179` (relative luminance; the WCAG midpoint where white and black text contrast the same), `OPAQUE = 0.5`.

```js
export function parseColor(value) {
  const match = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:\s*[,/]\s*([\d.]+)(%)?)?\s*\)$/i
    .exec(String(value || '').trim());
  if (!match) return null;
  const [, r, g, b, alpha, percent] = match;
  let a = alpha === undefined ? 1 : Number(alpha);
  if (percent) a /= 100;
  return {
    r: Number(r), g: Number(g), b: Number(b), a,
  };
}

export function luminance({ r, g, b }) {
  const channel = (v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export const isDark = (color) => luminance(color) < DARK_BELOW;

export function toneOf({ backgroundColor, media = false, textColor = '' }) {
  if (media) {
    const text = parseColor(textColor);
    if (!text) return DARK;
    return isDark(text) ? LIGHT : DARK;
  }
  const background = parseColor(backgroundColor);
  if (background && background.a >= OPAQUE) return isDark(background) ? DARK : LIGHT;
  return null;
}

export function toneAt(bands, x, y, base = LIGHT) {
  for (let i = bands.length - 1; i >= 0; i -= 1) {
    const band = bands[i];
    if (y >= band.top && y < band.bottom && x >= band.left && x < band.right) return band.tone;
  }
  return base;
}
```

The algorithm:

1. For each band element (`main > .section`, `main .section .block`, `footer`, `footer .block`), skip it if it has `hideblock`, is inside a search row, or has zero size.
2. **Media**: the element counts as covered by media if its CSS `background-image` contains `url(`, or if any `img`/`video` inside it has an area of at least 50% of the element's area. If covered, the tone comes from the computed colour of the element's first `h1–h6, p`. Dark text means a light picture, so the tone is LIGHT. Light text gives DARK. No text, or text with an unparseable colour, gives DARK. Media wins over the background colour.
3. Otherwise, if the background colour has alpha ≥ 0.5, the tone follows its luminance: below 0.179 is DARK, otherwise LIGHT.
4. Otherwise the band has no tone of its own (null) and is left out, so the band behind it shows through.
5. Look-up: the **last** band that contains the point wins. Edges are half-open: `top`/`left` inclusive, `bottom`/`right` exclusive. If no band matches, the base is used. The base is the body background tone, or LIGHT.
6. Only `rgb()`/`rgba()` strings parse. Keywords such as `transparent`, empty strings and `undefined` give `null`. Alpha can be a number or a percentage, and the separator can be a comma or a slash.

Reference values (from the tests): rgb(100,100,100) is dark; rgb(128,128,128) is light. The navy section rgb(31,40,64) is dark. bg-grey rgb(245,245,245) is light.

The section Style field (models/_section.json: `bg-grey`, `bg-dark`, `bg-dark-green`, `bg-navy-color`, and Background Image) feeds this only through the computed `background-color`, `background-image` or child images.

---

## 4. The answers page (canvas.html) end to end

### 4.1 How a question reaches it

On submit, the bar (blocks/conversation-canvas/conversation-canvas.js:755–786, verbatim):

```js
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const query = input.value.trim();
    if (form.classList.contains('is-busy')) return;
    const problem = validatePrompt(query);
    if (problem === 'unclear') {
      showMessage(t('canvasPromptUnclear', 'Please ask a question in a few words, e.g. "How can AI help my business?"'));
      input.focus();
      return;
    }
    if (problem) return;
    const handled = !form.dispatchEvent(new CustomEvent('conversation-canvas:search', {
      bubbles: true, cancelable: true, detail: { query },
    }));
    if (handled) {
      input.value = '';
      updateSearchState();
      shareValue(input);
      return;
    }
    const searchPage = linkOf(config.searchpage)?.getAttribute('href') || textOf(config.searchpage);
    if (searchPage && isSafeUrl(searchPage)) {
      const url = new URL(searchPage, window.location.href);
      url.searchParams.set('q', query);
      window.location.href = url.href;
      return;
    }
    const url = new URL(`${window.hlx?.codeBasePath || ''}${CANVAS_PAGE}`, window.location.href);
    url.searchParams.set(PROMPT_PARAM, query);
    url.searchParams.set(FROM_PARAM, pagePath());
    window.location.href = url.href;
  });
```

The event is dispatched on the **form** and bubbles. (**QUIRK:** the README says "on the block".) The submit button is disabled when the value is empty, longer than 2000 characters, or the form is `is-busy`. The precedence is: an integration that cancels the event, then the authored Search page (`?q=`), then `/canvas.html?prompt=<q>&from=<pagePath()>`. `searchFields` share one value across every bar on the page, so the floating, header and footer bars show the same text.

### 4.2 canvas-config.js (verbatim values)

```js
export const STORAGE_KEY = 'tcs.canvas.conversation.v2';
export const CANVAS_PAGE = '/canvas.html';
export const CANVAS_PAGE_CLASS = 'canvas-page';
export const FROM_PARAM = 'from';
export const PROMPT_PARAM = 'prompt';
export const THINKING_DURATION = 1200;
export const WORD_REVEAL_MAX_DURATION = 4800;
export const WORD_REVEAL_MAX_INTERVAL = 32;
export const MAX_PROMPT_LENGTH = 2000;
export const MAX_CONVERSATION_TURNS = 20;
export const CONTEXT_WINDOW_TURNS = 7;
export const RELATED_LIMIT = 4;
export const CARDS_LIMIT = 8;
export const COPIED_DURATION = 1800;
export const ANSWERS_URL = '/scripts/canvas/data/canvas-answers.json';
```

### 4.3 canvas.html (repository root; a code page like 404.html; verbatim)

```html
<!DOCTYPE html>
<html>
<head>
  <meta http-equiv="Content-Security-Policy"
    content="script-src 'nonce-aem' 'strict-dynamic' 'unsafe-inline' http: https:; base-uri 'self'; object-src 'none';"
    move-to-http-header="true">
  <title>Ask TCS</title>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <!-- no footer: the conversation ends with the bar (utils/page-visibility.js, Hide Footer) -->
  <meta name="hide-footer" content="true">
  <meta property="og:title" content="Ask TCS">
  <script nonce="aem" type="text/javascript">
    (function contextPath() {
      var path = '';
      try {
        path = new URLSearchParams(window.location.search).get('from') || '';
        if (!path && document.referrer) {
          var referrer = new URL(document.referrer);
          if (referrer.origin === window.location.origin && referrer.pathname !== window.location.pathname) path = referrer.pathname;
        }
      } catch (e) {
        path = '';
      }
      if (/^\/(?!\/)[^?#\s]*$/.test(path)) {
        var meta = document.createElement('meta');
        meta.name = 'context-path';
        meta.content = path;
        document.head.append(meta);
      }
    }());
  </script>
  <script nonce="aem" src="/scripts/aem.js" type="module"></script>
  <script nonce="aem" src="/scripts/scripts.js" type="module"></script>
  <script nonce="aem" src="/scripts/canvas/canvas-page.js" type="module"></script>
  <link rel="stylesheet" href="/styles/styles.css">
  <link rel="stylesheet" href="/styles/canvas.css">
</head>
<body class="canvas-page">
  <header></header>
  <main>
    <div data-sectionwidth="fixed-width">
      <div id="canvas-conversation"></div>
    </div>
  </main>
  <footer></footer>
</body>
</html>
```

`utils/site.js:63` `pagePath()` returns the `context-path` meta (same regex), else `location.pathname`. Because of that, the header (Navigation, inherited), placeholders, query index and `indexRoot()` all belong to the page the visitor came from. `hide-footer` means scripts.js never loads the footer, so there is no footer Canvas. On this page the header Canvas floats all the way to the end.

### 4.4 canvas-page.js state and module wiring

```js
const state = {
  turns: [],
  pending: null, // { controller, turn }
  answers: null,
  t: (key, fallback) => fallback,
  root: null,
  ids: 0,
};
const on = { ask: () => {}, regenerate: () => {} };   // set to ask / regenerateFrom after definition
```

Turn object: `{ id: `${Date.now().toString(36)}-${state.ids}`, prompt, status, answer?, refinements?, related?, feedback? }`.

- `status` is one of `'loading' | 'typing' | 'complete' | 'stopped' | 'error'`.
- `related` is a list of pageSummary objects:
  `{ path, title: row.cardTitle||title, description: row.cardDescription||description||'', image: pageImage(page), imageAlt: row.cardImageAlt||'', eyebrow: row.eyebrow||row.category||contentType||'', readingTime: readingTime||'' }`.
- `feedback` is `'' | 'up' | 'down'`.

`init()` (runs on module load):

1. Get `#canvas-conversation`; return if it is missing.
2. Add `body.canvas-page` and `root.canvas-conversation`.
3. `await Promise.all([getPlaceholders(), loadAnswers()])`.
4. `state.turns = restore()`, then `render()` and `addNewConversation()`.
5. Listen to `conversation-canvas:search` with `e.preventDefault(); ask(e.detail?.query)`. It calls preventDefault unconditionally, so the bar always empties its field.
6. Listen to `conversation-canvas:stop` with `stop`.
7. If `?prompt=` is present: delete it from the URL with `history.replaceState(null, '', pathname + (rest ? '?'+rest : '') + hash)`, then set `state.turns = []` and call `ask(prompt)`. A question from another page starts a new conversation, and a reload does not ask it again. `?from=` stays in the URL.

Storage (sessionStorage `tcs.canvas.conversation.v2`):

- `save()` drops `loading` turns, maps `typing` to `complete`, keeps the last 20 and writes them. Errors are swallowed.
- `restore()` parses the stored JSON, keeps only array entries that have a `prompt`, and returns the last 20. Errors give `[]`.

### 4.5 Asking (verbatim core)

```js
function announceBusy(busy) {
  document.documentElement.toggleAttribute('data-canvas-busy', busy);
  document.body.classList.toggle('canvas-page-generating', busy);
  document.dispatchEvent(new CustomEvent('conversation-canvas:busy', { detail: { busy } }));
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

function regenerateFrom(index) {           // Regenerate / Retry
  if (state.pending) return;
  const { prompt } = state.turns[index];
  state.turns.splice(index);
  render();
  ask(prompt);
}
function stop() { state.pending?.controller.abort(); }
function newConversation() {
  stop();
  state.turns = [];
  save();
  render();
  window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  document.querySelector('.conversation-canvas-search-form input')?.focus({ preventScroll: true });
}
```

- `findRelated(question, keywords)` calls `getPages()` (the query index), then `relatedPages(question, pages, { keywords, root: indexRoot(), limit: 8 }).map(pageSummary)`. Errors give `[]`.
- `setPendingControls(p)` disables every `.canvas-pill` and `.canvas-regenerate` inside the root.
- `reveal(turn, signal)`:
  1. Find `[data-turn=id] .canvas-prose`. Return straight away if it is missing or reduced motion is on.
  2. `words = wrapWords(node)`, `interval = revealTiming(answer).interval`, `batch = max(1, ceil(16 / interval))`.
  3. Add `canvas-prose-typing`.
  4. Each step adds `canvas-word-shown` to `batch` words, and `canvas-item-shown` to each word's closest `li`, then waits `interval * batch` ms (abortable).
  5. At the end, or on stop, show every word and remove `canvas-prose-typing`.
- Stop while loading: `askModel` throws AbortError, so the status is `stopped` with no answer, and the page shows "Response stopped" with Retry. Stop while typing: the remaining words show at once, the status is `stopped`, and the full turn renders with a `p.canvas-stopped`.

### 4.6 canvas-model.js: the `conversation-canvas:answer` contract and the dummy model (verbatim)

```js
export function loadAnswers() {
  if (!data) {
    data = fetch(`${window.hlx?.codeBasePath || ''}${ANSWERS_URL}`)
      .then((response) => (response.ok ? response.json() : {}))
      .catch(() => ({}));
  }
  return data;
}
const pause = (ms, signal) => new Promise((resolve, reject) => {
  const abort = () => reject(new DOMException('stopped', 'AbortError'));
  if (signal?.aborted) { abort(); return; }
  const timer = setTimeout(resolve, ms);
  signal?.addEventListener('abort', () => { clearTimeout(timer); abort(); }, { once: true });
});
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
      answer: String(result?.answer || ''), keywords: result?.keywords || [], refinements: result?.refinements || [],
    };
  }
  const [answers] = await Promise.all([loadAnswers(), pause(THINKING_DURATION, signal)]);
  return answerFor(messages, answers, { feedback });
}
```

Event summary:

| Event (on `document` unless noted) | Dispatched by | detail | Listener |
| --- | --- | --- | --- |
| `conversation-canvas:search` (on the bar's form, bubbles, cancelable) | the bar on submit | `{ query }` | canvas-page.js calls `preventDefault()` and `ask(query)`; any integration can do the same |
| `conversation-canvas:busy` | canvas-page.js `announceBusy` | `{ busy: boolean }` | each answers-page bar's `setBusy`: Stop replaces Submit; `<html data-canvas-busy>` covers bars built later (conversation-canvas.js:789) |
| `conversation-canvas:stop` | the Stop button (answers page only; label `canvasStop` "Stop response", icon `stop`, primary) | none | canvas-page.js `stop()` |
| `conversation-canvas:answer` | canvas-model.js `askModel`, synchronously | `{ messages: [{role:'user'\|'assistant', content}], signal: AbortSignal, respondWith(promise) }` | an optional integration. The promise must resolve to `{ answer: Markdown, keywords?: string[], refinements?: string[] }`. If more than one listener responds, the last `respondWith` wins. With none, the dummy model answers after 1200ms. |

The answers-page bar (conversation-canvas.js):

- The placeholder is a single `t('canvasFollowUp', 'Ask a follow-up')` instead of the 5 rotating prompts.
- It gets a note `p.conversation-canvas-search-note`, `t('canvasDisclaimer', 'AI responses may be incomplete.')`.
- Busy: `form.is-busy`, the submit button is swapped with stop, and focus moves to stop (or back to the input) if it was on one of them.

### 4.7 canvas-response.js (pure; behaviour)

- `wordsOf(v)`: the lowercase `[\p{L}\p{N}]+` words longer than 1 character, minus these STOP_WORDS: `a an and are as at be by can do does for from how i in is it me my of on or our show tell that the this to us we what when where which who why with you your about help tcs`.
- `isMeaningful(p)`:
  - It needs at least one letter.
  - If the text contains a Han, Hiragana, Katakana or Hangul character, it is meaningful.
  - Otherwise it needs at least 2 letters or digits, and more than 1 distinct one (case-insensitive).
- `validatePrompt(p)` returns `'empty'`, `'too-long'` (more than 2000 characters, trimmed), `'unclear'`, or `''` when valid.
- `contextMessages(turns, prompt)`:
  1. Keep turns whose status is `typing`, `complete` or `stopped` and that have a non-empty prompt and answer.
  2. Take the last 7.
  3. Flatten each into user then assistant messages, and append `{role:'user', content: prompt}`.
- `detectTopic(messages, {topics, topicOrder})`:
  1. Take the user questions, newest first.
  2. For each question, find the first `topicOrder` topic whose `new RegExp(pattern, 'i')` matches. Invalid patterns are skipped.
  3. The first question with a match decides the topic. Without any match, the topic is `'general'`.
- `refinementsFor(candidates, {prompt, feedback, expert})`:
  1. Trim the candidates, drop empty ones, and dedupe.
  2. Remove the one equal to the prompt (case-insensitive).
  3. If `feedback === 'down'` and there is an expert prompt, put the expert first and remove its duplicate.
  4. Return at most 4.
- `subjectOf(p)`:
  1. Remove ``* _ ` # [ ] \``.
  2. Collapse whitespace.
  3. Strip trailing `[\s?!.:;,]+`.
  4. Truncate to 90 characters and trim.
- `composeAnswer(topic, prompt, {random=Math.random, previewNote})`:
  1. Without points, return `topic.answer`.
  2. `subject = subjectOf(prompt) || 'this'`, and `fill` replaces `{subject}` with it.
  3. `pick(list)` returns `items[min(len-1, floor(random()*len))]`.
  4. `most = min(6, points.length)`, `least = min(3, most)`, `count = least + min(most-least, floor(random()*(most-least+1)))`.
  5. The answer is `[fill(pick(intros)), heading ? '## '+heading : '', the first count of the Fisher-Yates shuffled points as '- '+fill(p) joined by '\n', fill(pick(closings)), previewNote]`, with empty entries filtered out and the rest joined by `'\n\n'`.
  6. `random()` is called in a fixed order, which tests with a seeded generator depend on. Exact code:
  ```js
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
  ```
  So the call order is: count, heading, intro, shuffle (n−1 calls, `j = floor(random()*(i+1))` for i from n−1 down to 1), closing.
- `answerFor(messages, data, {feedback, random})`:
  - `prompt` is the last user message.
  - `topic = detectTopic(...)`, `source = topics[topic] || topics.general || {}`.
  - The answer is `composeAnswer(source) || composeAnswer(topics.general) || prompt`.
  - It returns `keywords: source.keywords`, `refinements: refinementsFor(source.refinements, {prompt, feedback, expert: expertPrompt})` and `topic`.
- `pageImage(page)`: the first non-empty value of `[row.cardImage, cardImage, featuredImage, thumbnailImage, image]` that does not match `/default-meta-image/`, else `''`.
- `relatedPages(question, pages, {keywords=[], limit=4, root=''})` (verbatim):
  ```js
  const NOT_CONTENT = /\/(references|error-pages|block-library|data|drafts|nav|footer)(\/|$)/i;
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
  ```
- `revealTiming(answer)` returns `{ words: count of \S+, interval: words ? min(32, 4800/words) : 0 }`.

### 4.8 canvas-markdown.js: rendering rules

`parseInline(line)` uses the regex `/\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)/g`. The parts are `text`, `strong`, `em`, `code`, and `link {text, href}`. A link with an unsafe URL becomes plain text. `isSafeUrl` accepts `http(s):`, `mailto:` and `tel:`, rejects any other scheme, and otherwise needs a value starting with `/`, `./`, `../`, `#`, `?` or a word character.

`parseMarkdown(md)`:

1. Normalise CRLF and CR to `\n`, split into lines, and trim each line.
2. A blank line flushes the current paragraph and list.
3. `^(#{1,4})\s+(.+)$` is a heading with `level = max(1, hashes - 1)`. So `#` and `##` give 1, `###` gives 2, `####` gives 3. A heading flushes first.
4. `^[-*]\s+(.+)$` is a bullet. `^\d+[.)]\s+(.+)$` is a numbered item.
   - An open paragraph is pushed first.
   - A change of ordered/unordered closes the list.
   - Each item is parsed inline.
5. Any other line closes an open list and joins the paragraph. Paragraph lines are joined with `' '`.
6. A final flush ends the parse.

Output: `[{type:'heading', level, inline} | {type:'paragraph', inline} | {type:'list', ordered, items}]`.

`renderMarkdown(md, headingLevel = 3, newTabHint = '(opens in a new tab)')`:

- A heading becomes `h{min(6, headingLevel + level - 1)}`. canvas-page passes `level = index === 0 ? 2 : 3`, so for the first turn `##` renders as h2, and for later turns as h3.
- Paragraphs become `p`. Lists become `ol` or `ul` with `li` items.
- Only `textContent` and text nodes are used, never HTML.
- Links: `a.href = href`. If the href matches `^https?:` and its origin differs from the page origin, the link gets `target=_blank`, `rel=noopener` and `announceNewTab(el, hint)`. That appends hidden text `' ' + hint`, or extends an existing aria-label.

`wrapWords(el)`: a TreeWalker visits the text nodes. Each node is split on `(\s+)`. Nodes that are only whitespace are skipped. Each word becomes a `span.canvas-word`, and the whitespace between words is kept.

### 4.9 Rendered DOM (canvas-page.js)

Root: `#canvas-conversation.canvas-conversation`.

- **Empty state** (no turns): `div.canvas-empty` containing:
  - `h1.canvas-empty-title` with `t('canvasEmptyTitle', answers.emptyTitle || 'What would you like to explore?')`.
  - `ul.canvas-starters`, built from the starters as `t('canvasStarter'+(i+1), text)`. Each starter is `li > button.tag.tag-filter.canvas-pill[type=button][data-cmp-interaction=canvas-starter] > span.canvas-pill-label`. The button is disabled while pending and asks its question on click.
- **Turns**: a `div.canvas-turns` list. `render(turn)` replaces or appends one `[data-turn=id]`. `render()` rebuilds everything.
- **Turn**: `article.canvas-turn.canvas-turn-{status}[data-turn]`.
  - The question is `h1` for index 0 and `h2` after that, with class `canvas-question`. CSS adds the quotes `“ ”`.
  - `p.canvas-answer-status`: an icon (`sparkles` with `.canvas-answer-status-activity` while loading or typing, else `database`) and a span with `t('canvasSource','Local preview')`.
  - `p.canvas-turn-status[role=status]` (visually hidden). Its text by status:
    - loading or typing: `canvasGenerating` "Generating a response"
    - error: `canvasError` "Something went wrong. Please try again."
    - stopped: `canvasStopped` "Response stopped"
    - otherwise: `canvasAnswered` "Response ready"
  - A `loading` turn ends here.
  - An error turn, or a stopped turn without an answer, adds `p.canvas-error` or `p.canvas-stopped` and `button.tag.tag-filter.canvas-pill.canvas-retry` (`canvasRetry` "Retry", disabled while pending, calls regenerate(index)).
  - Otherwise the turn adds `div.canvas-prose` with the rendered markdown. A typing turn ends here. A stopped turn with an answer adds `p.canvas-stopped`.
  - Then come the actions, the related list (when there are related pages), the cards (when there are related pages), and Where next (when there are refinements).
- **Actions** `div.canvas-answer-actions`:
  - When there is a related list: `button.canvas-related-toggle[aria-expanded=false][aria-controls=canvas-sources-{id}][data-cmp-interaction=canvas-related-toggle]` containing icon `book-open` and `t('canvasRelatedCount','{count} related items',{count:min(related.length,4)})`. It toggles the list's `hidden`.
  - `div.canvas-feedback[role=group][aria-label=canvasFeedback "Was this helpful?"]` with two `createIconButton` tertiary buttons, `.canvas-feedback-button`:
    - up: `thumbs-up`, `canvasHelpful` "Helpful".
    - down: `thumbs-down`, `canvasNotHelpful` "Not helpful".
    - Attributes: `data-value`, `data-cmp-interaction=canvas-feedback`, `data-cmp-value`, `aria-pressed`.
    - A click toggles `turn.feedback`, updates aria-pressed, sets the live text to `canvasThanks` "Thanks for your feedback" (or '') and calls `save()`.
  - Copy: `.canvas-icon-button.canvas-copy`, icon `copy`, `canvasCopy` "Copy response". It runs `navigator.clipboard.writeText(body.innerText.trim())`. On success the live text is `canvasCopied` "Response copied" and the button gets `.is-done`; on failure the live text is `canvasCopyFailed` "Copy failed: select the text to copy it". `.is-done` is removed after 1800ms.
  - Regenerate: `.canvas-icon-button.canvas-regenerate`, icon `refresh`, `canvasRegenerate` "Regenerate response". It is disabled while pending.
- **Related list**: `section.canvas-sources#canvas-sources-{id}[hidden][aria-labelledby]` containing:
  - `h{level+1}.canvas-sources-title` with `canvasRelatedTitle` "Related website content".
  - `ul.canvas-sources-list`, holding the first 4 pages as `li.canvas-sources-row > a.canvas-sources-item[href=pageLink(path)][data-cmp-interaction=canvas-related] > span.canvas-sources-text + icon arrow-right`.
- **More from TCS**: `section.canvas-support[aria-labelledby]` containing:
  - `h{level}.canvas-section-label#canvas-support-{id}` with `canvasMoreFrom` "More from TCS".
  - `div.canvas-carousel` containing `ul.canvas-support-rail#canvas-support-rail-{id}` and Previous/Next buttons.
    - Cards are `li.canvas-card.canvas-card-image|canvas-card-text > a.canvas-card-link[data-cmp-interaction=canvas-related-card]`.
    - An image card holds `span.canvas-card-media` (createOptimizedPicture with eager=false and sizes `[{media:'(min-width: 641px)',width:'750'},{width:'600'}]`), `span.canvas-card-meta` (only if there are parts: eyebrow and reading time, where `/^\d+$/` becomes `14m`), `span.canvas-card-title` and an optional `span.canvas-card-description`. A text card holds only the meta and title.
    - The buttons are `createIconButton` secondary, `canvasPrevious` with `arrow-left` and `canvasNext` with `arrow-right`, classes `canvas-carousel-button canvas-carousel-previous|next`, `aria-controls=rail id`. A click sets `.is-active` on the clicked button only, and scrolls by the card width plus the column gap (smooth unless reduced motion).
    - Visibility is updated in an rAF on rail scroll, window resize and a rail ResizeObserver: Previous is hidden when `scrollLeft <= 1`, Next when `scrollLeft >= scrollWidth - clientWidth - 1`.
    - An IntersectionObserver with threshold 0.12 adds `.canvas-support-visible` once, then disconnects. Without IntersectionObserver the class is added straight away.
- **Where next**: `section.canvas-where-next` containing `h{level}.canvas-section-label` (`canvasWhereNext` "Where next?") and `ul.canvas-refinements` with pills `[data-cmp-interaction=canvas-refinement]`.
- **New conversation**: `button.canvas-new[type=button][data-cmp-interaction=canvas-new-conversation]` containing icon `plus` and `span.canvas-new-label` (`canvasNewConversation` "New conversation").
  - It is appended to `header nav` when that exists.
  - Without a `<header>`, it goes before the root.
  - Otherwise a MutationObserver on the header (childList, subtree) appends it once `nav` appears, then disconnects.
- **Icons**: `span.canvas-icon.canvas-icon-{name}[aria-hidden=true]`, with style `--canvas-icon: url('${codeBasePath}/icons/{name}.svg')`. CSS applies it as a mask.

### 4.10 The dummy data (scripts/canvas/data/canvas-answers.json)

Top-level keys:

- `description`
- `emptyTitle` "What would you like to explore?"
- `starters`: ["Agentic AI", "How can TCS help modernise our cloud?", "Show me industry examples", "Create a phased roadmap"]
- `expertPrompt` "Speak to an expert"
- `previewNote` "This is a local preview using the site's own pages, not a live search of TCS systems."
- `topicOrder`: [expert, roadmap, banking, insurance, retail, manufacturing, healthcare, telecom, energy, travel, public, sustainability, cybersecurity, experience, workplace, supply, industry, cloud, ai, data, innovation, partners, careers, investors, about]
- `topics`: 26 topics, the 25 above plus `general`, which has no pattern.

Each topic has `label`, `pattern` (a case-insensitive regex string), `keywords`, `intros` (2–3), `headings` (2–3), `points` (6–8), `closings` (2) and `refinements` (4).

Patterns:

| topic | pattern |
| --- | --- |
| expert | `expert\|speak to\|talk to\|contact\|call me\|sales` |
| roadmap | `roadmap\|phase\|plan\|next step\|where to start\|get started` |
| banking | `\bbank\|banking\|financial services\|fintech\|payments?\b\|lending\|wealth\|capital markets` |
| insurance | `insur\|underwrit\|claims?\b\|policyholder\|actuar` |
| retail | `retail\|e-?commerce\|shopp\|store\|consumer goods\|\bcpg\b\|merchandis` |
| manufacturing | `manufactur\|factory\|factories\|plant\|industrial\|\biot\b\|production line\|smart factory` |
| healthcare | `health\|hospital\|patient\|pharma\|life sciences\|clinical\|medical\|biotech` |
| telecom | `telecom\|telco\|5g\|network operator\|\bmedia\b\|streaming\|broadcast\|entertainment` |
| energy | `energy\|utilit\|oil\|gas\|power\|grid\|renewable\|electric` |
| travel | `travel\|airline\|airport\|hotel\|hospitality\|logistics\|transport\|rail` |
| public | `public sector\|government\|citizen\|public service\|education\|universit\|school` |
| sustainability | `sustainab\|\besg\b\|net zero\|carbon\|climate\|emission\|green` |
| cybersecurity | `cyber\|security\|secure\|threat\|ransomware\|zero trust\|identity\|privacy` |
| experience | `customer experience\|\bcx\b\|marketing\|personali[sz]\|loyalty\|contact cent\|service desk` |
| workplace | `future of work\|workplace\|employee experience\|hybrid work\|productivity\|collaboration\|workforce` |
| supply | `supply chain\|procurement\|sourcing\|inventory\|warehouse\|fulfil` |
| industry | `industr\|example\|case stud\|customer stor\|sector` |
| cloud | `cloud\|migrat\|moderni[sz]\|infrastructure\|data cent` |
| ai | `\bai\b\|agentic\|artificial intelligence\|genai\|gen ai\|machine learning\|\bdata\b\|analytics` |
| data | `data platform\|data strategy\|data governance\|data quality\|warehouse\|lakehouse\|\bbi\b\|dashboard\|reporting` |
| innovation | `innovat\|research\|quantum\|emerging tech\|blockchain\|metaverse\|future tech\|r&d` |
| partners | `partner\|alliance\|ecosystem\|hyperscaler\|aws\|azure\|google cloud\|microsoft\|sap\|salesforce\|oracle` |
| careers | `career\|\bjobs?\b\|skills\|vacanc\|work at tcs\|life at tcs\|\broles?\b\|hiring\|join tcs\|joining tcs\|apply to tcs\|work for tcs` |
| investors | `invest\|shareholder\|financial results\|annual report\|dividend\|earnings` |
| about | `who (are\|is) tcs\|about tcs\|tata consultancy\|history\|founded\|headquarter\|how big\|what does tcs do\|tcs offer` |

The copy itself (intros, points and so on) must be copied from the JSON file as-is (1048 lines). For example, `general.intros[0]` = "You asked about **{subject}**. A useful starting point is to connect it to a specific business outcome.". `ai.headings[0]` is "Frame the opportunity", and `ai.refinements` are ["Explore AI and data","Modernise our cloud","Show me industry examples","Create a phased roadmap"].

### 4.11 Placeholders

The answers page uses: `canvasEmptyTitle`, `canvasStarter1`–`4`, `canvasSource`, `canvasGenerating`, `canvasAnswered`, `canvasError`, `canvasStopped`, `canvasRetry`, `canvasRelatedCount` (`{count}`), `canvasRelatedTitle`, `canvasMoreFrom`, `canvasPrevious`, `canvasNext`, `canvasWhereNext`, `canvasFeedback`, `canvasHelpful`, `canvasNotHelpful`, `canvasThanks`, `canvasCopy`, `canvasCopied`, `canvasCopyFailed`, `canvasRegenerate`, `canvasNewConversation` and `opensInNewTab`.

The bar uses: `canvasFollowUp`, `canvasDisclaimer`, `canvasStop` and `canvasPromptUnclear`.

`getPlaceholders()` returns `(key, fallback, vars) => fillPlaceholder(map.get(normalizeKey(key)) || fallback, vars)`. Keys are compared lowercase with non-alphanumerics stripped. `{name}` is filled from vars.

### 4.12 styles/canvas.css (key rules, all quoted from the file)

- `.canvas-page { --canvas-body-size: 1rem; min-height: 100dvh; background: var(--color-bg-default); color: var(--color-text-default) }`. From 900px, `--canvas-body-size: 1.125rem`.
- Generating glow: `.canvas-page.canvas-page-generating::after` is fixed with `inset 0`, `z-index 4`, `padding 2.5rem`, `conic-gradient(from var(--canvas-glow-angle) ...)` in yellow and blue at 82%, `blur(1.5rem)`, `opacity .5`, a ring mask (`content-box exclude`) and `animation: canvas-glow-cycle 12s linear infinite`. `@property --canvas-glow-angle` is an `<angle>` starting at 0deg. With reduced motion: opacity .42 and no animation.
- `.canvas-page main > .section { min-height: 100dvh; padding-block: calc(var(--header-overlay-space, 0rem) + 2.25rem) 12.5rem }`. Up to 640px the top padding is `calc(... + var(--space-600))`.
- `.canvas-conversation { width: min(100% - 2 * var(--page-gutter), 43.75rem); margin: 0 auto }`.
- `.canvas-page main::after` is a fixed bottom fade, 14rem high, `z-index 10`: `linear-gradient(0deg, var(--color-bg-default) 30%, rgb(255 255 255 / 85%) 55%, rgb(255 255 255 / 0%))`.
- `.canvas-page .conversation-canvas { --conversation-canvas-surface: var(--white-1000) }` makes the bar opaque.
- `.canvas-page header nav .canvas-new` is absolute at the centre (`top/left 50%`, `translate -50% -50%`, `z-index 1`). Up to 640px it is 2.75rem wide and icon-only (the label is visually hidden).
- `.canvas-page .conversation-canvas-search-note`: `position:absolute; bottom: calc(100% + var(--space-300)); left:50%; translate:-50% 0; white-space:nowrap`.
- Placeholder animation is set to none on the answers page.
- Streaming:
  - `.canvas-prose-typing .canvas-word { opacity: 0 }`
  - `.canvas-word.canvas-word-shown { animation: canvas-word-reveal 0.26s ease-out both }` (opacity 0 to 1)
  - `.canvas-prose-typing li:not(.canvas-item-shown)::marker { color: transparent }`
- Turns are 7rem apart (4.5rem at 640px and below), with `scroll-margin-top: calc(var(--nav-height,0rem) + 2.5rem)`. The question is italic semibold `--heading-font-size-xl`, right-aligned, with `\201C`/`\201D` quotes.
- The rail starts at `opacity:0; transform: translateY(1rem)`. With `.canvas-support-visible` or `:focus-within` it goes to opacity 1. Columns: `minmax(15rem, 78%)`, then `42%` above 640px, then 4 columns from 1024px. The carousel breaks out to `min(100vw - 2*gutter, 98rem)`.
- Carousel buttons: 3.5rem, opacity 0 until `:hover` or `:has(:focus-visible)`. They always show with `(hover: none)`. `.is-active` uses `--brand-400`.
- Pills: the glow `::before` (conic comets at 35%, `blur(1.25rem)`) shows on `:hover`/`:focus-visible` when not disabled, with `animation: canvas-glow-cycle 4.5s`. Disabled pills have opacity .45.
- Related rows: on hover/focus the background turns grey and the icon gets `rotate: -45deg`.

**QUIRK:** the comment at canvas.css:69 says the header row "rests at the bottom of the opening section". The code (`restOf`) places it at the bottom of the window.

---

## 5. Integration hooks in other files (verbatim, file:line)

### 5.1 scripts/scripts.js

```js
// :23
import { hiddenParts, markHiddenParts } from '../utils/page-visibility.js';
// :497-507
// the header and footer and the blocks of their fragments, on every page
const CHROME_BLOCKS = ['header', 'footer', 'fragment', 'tcs-header', 'conversation-canvas'];
// the blocks the header and the footer bring: only those of the parts the page shows are preloaded
const CHROME_PART_BLOCKS = {
  header: ['header', 'fragment', 'tcs-header', 'conversation-canvas'],
  footer: ['footer', 'fragment', 'conversation-canvas'],
};
// the parts of the page its Hide Header / Hide Footer / Hide Conversation Canvas page properties
// hide (utils/page-visibility.js), read once
const hidden = hiddenParts();
// :552-560
function prefetchData(main) {
  const listsPages = !!main?.querySelector('.list, .filter-list, .conversation-canvas');
  if (!listsPages) return;
  import('../utils/query-index.js').then(({ getPages }) => getPages());
  import('../utils/taxonomy.js').then(({ loadTaxonomy }) => loadTaxonomy());
  if (main.querySelector('.list')) {
    import('../utils/redirects.js').then(({ loadRedirects }) => loadRedirects());
  }
}
// :622 (loadEager)
  markHiddenParts(hidden);
// :686-702 (loadLazy)
  const chrome = CHROME_BLOCKS.filter((name) => Object.keys(CHROME_PART_BLOCKS)
    .some((part) => !hidden[part] && CHROME_PART_BLOCKS[part].includes(name)))
    .filter((name) => !(name === 'conversation-canvas' && hidden.canvas));
  preloadBlockModules(chrome.filter((name) => name === 'header' || name === 'footer'));
  preloadBlockModules(chrome, { styles: false });
  prefetchData(main);
  if (!hidden.header) loadHeader(doc.querySelector('header'));
  const footer = doc.querySelector('footer');
  if (footer) footer.style.display = 'none';
  if (!hidden.footer) loadFooter(footer);

  await loadMainSections(main);
  if (footer) footer.style.display = '';
```

What this means for the journey:

- The footer is `display:none` until every section has loaded. Until then the controller reads `footerTop = null`, and the footer Canvas slot has no rects, so it is inactive.
- When the footer is shown, the body resize triggers a settled remeasure.
- Section loading sets `data-section-status` to `initialized`, `loading` and then `loaded` (aem.js:478–665). The controller's `pending` check reads this value.
- With Hide Conversation Canvas, `conversation-canvas` module preloads are skipped. With Hide Header or Hide Footer, that part is not loaded at all, so its Canvas never registers.

### 5.2 utils/page-visibility.js (verbatim)

```js
export const PAGE_PARTS = {
  header: 'hide-header',
  footer: 'hide-footer',
  canvas: 'hide-canvas',
};
const YES = ['yes', 'true', '1', 'on', 'y'];
export const isOn = (value) => YES.includes(String(value ?? '').trim().toLowerCase());
const readMeta = (name) => [...document.head.querySelectorAll(`meta[name="${name}"]`)]
  .map((meta) => meta.content).join(', ');
export function hiddenParts(read = readMeta) {
  return Object.fromEntries(Object.entries(PAGE_PARTS)
    .map(([part, name]) => [part, isOn(read(name))]));
}
export const pageHides = (part, read = readMeta) => !!PAGE_PARTS[part]
  && isOn(read(PAGE_PARTS[part]));
export function markHiddenParts(hidden) {
  Object.keys(PAGE_PARTS).forEach((part) => {
    document.documentElement.toggleAttribute(`data-hide-${part}`, !!hidden[part]);
  });
}
```

**Hide Conversation Canvas** (`hide-canvas`) works like this:

1. `models/_page.json:94-100` defines the boolean page property `hide-canvas` with label "Hide Conversation Canvas" and default false. Its description: "Hides every Conversation Canvas on this page: the header's, the footer's and the page's own (faded in the editor, as with Hide block). This page only, not its child pages (metadata sheet column hide-canvas)."
2. `<html data-hide-canvas>` is set in the eager phase. **QUIRK:** no CSS uses `data-hide-canvas`.
3. conversation-canvas.js:1252 runs `if (pageHides('canvas')) block.classList.add('hideblock');` on every Canvas, including those in header and footer fragments. Because the property is read from the current document's `<meta>`, fragments inherit the page's value.
4. Hiding:
   - `styles/styles.css:1744` `html:not(.adobe-ue-edit) main .block.hideblock` hides Canvases in `main`.
   - `conversation-canvas.css:1817` `html:not(.adobe-ue-edit) :is(header, footer) .conversation-canvas.hideblock { display: none; }` hides them in the header and footer.
   - In UE edit mode they show faded.
5. The controller's `isActive` is false for any `hideblock` Canvas, so `live` is empty, the state is never written, and the header `.nav-canvas` stays hidden by `html:not([data-canvas-journey-state])`.
6. Related page toggles: `hide-header` sets `--nav-height: 0rem` and `header {display:none}`; `hide-footer` sets `footer {display:none}` (styles/styles.css:576-582). `canvas.html` uses `hide-footer`.

### 5.3 blocks/header/header.js: hosting `.nav-canvas`

```js
// :95-111
  const nav = document.createElement('nav');
  nav.id = 'nav';
  nav.setAttribute('aria-label', t('mainNavigation', 'Main navigation'));
  while (fragment.firstElementChild) nav.append(fragment.firstElementChild);

  const canvasSections = [...nav.children].filter((section) => section.querySelector('.conversation-canvas'));
  canvasSections.forEach((section) => {
    const bar = section.querySelector('.tcs-header');
    if (bar) {
      const own = document.createElement('div');
      own.className = 'section';
      own.append(bar.closest('.tcs-header-wrapper') || bar);
      section.before(own);
    }
    section.remove();
  });
// :125-131
  if (canvasSections.length) {
    const navCanvas = document.createElement('div');
    navCanvas.className = 'nav-canvas';
    navCanvas.append(...canvasSections);
    block.append(navCanvas);
    await prepareMotion(navCanvas);
  }
```

- Any section of the Navigation page that contains a `.conversation-canvas` is moved out of `nav` into `header .header(block) > .nav-canvas`, after `.nav-wrapper`.
- A TCS Header block in the same section is first moved into its own `div.section` before it, so it stays in the nav.
- The Canvas was already decorated inside the fragment (loadFragment) and registered while detached. `seen` is false, so the entry is kept, and it joins the journey once it is connected and measured.
- `prepareMotion(navCanvas)` runs the block animations.
- The header and the Canvas do not import each other. The only contract is the `header:menu` event.

### 5.4 blocks/header/header.css:191-267 (verbatim)

```css
header:has(.nav-canvas) {
  height: var(--nav-height);
}

header .nav-canvas {
  position: absolute;
  inset: 0 0 auto;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  box-sizing: border-box;
  height: var(--conversation-canvas-first-section-bottom, 100dvh);
  pointer-events: none;
}

header[data-canvas-at-window] .nav-canvas {
  position: fixed;
}

header[data-canvas-opener-pending] .nav-canvas {
  visibility: hidden;
}

html:not([data-canvas-journey-state]) header .nav-canvas {
  visibility: hidden;
}

header:has(.tcs-header-menu-toggle[aria-expanded='true']) .nav-canvas {
  visibility: hidden;
}

header .nav-canvas .conversation-canvas {
  border-radius: 0;
  padding: 0 var(--conversation-canvas-gutter) var(--conversation-canvas-float-offset);
  background-color: transparent;
}

header .nav-canvas .conversation-canvas-content {
  box-sizing: border-box;
  width: 100% !important;
  max-width: 100% !important;
  height: auto !important;
  padding: 0;
}

header .nav-canvas .conversation-canvas-search {
  pointer-events: auto;
}

header .nav-canvas .conversation-canvas:not(.conversation-canvas-owner) {
  z-index: 2;
}

header .nav-canvas .conversation-canvas::before {
  display: none;
}

@media (width > 640px) {
  header .nav-canvas .conversation-canvas-search {
    width: auto;
    max-width: 100%;
  }
}
```

The geometry: `.nav-canvas` is `innerHeight` px tall, with content at the bottom. The Canvas has a bottom padding of the float offset. So the row's bottom is at `innerHeight - offset` and its top is exactly at the dock line, `vh - offset - rowHeight`. That is why the header Canvas is "at the line" at scrollY 0 and starts floating without moving. While the header row is docked or owner, `data-canvas-at-window` makes the host fixed, so the row stays put as the page scrolls.

### 5.5 blocks/tcs-header/tcs-header.js: the `header:menu` event

```js
// :427-443
  const setMenuOpen = (nextState) => {
    toggleBtn.setAttribute('aria-expanded', String(nextState));
    drawer.hidden = !nextState;
    if (!nextState) menu?.then(({ showMain }) => showMain());
    document.body.classList.toggle('nav-menu-open', nextState);
    const targetDrawer = document.querySelector('.tcs-header-menu-drawer') || drawer;
    targetDrawer.hidden = !nextState;
    document.querySelectorAll('body > main, body > footer').forEach((el) => { el.inert = nextState; });
    document.dispatchEvent(new CustomEvent('header:menu', { detail: { open: nextState } }));
  };
```

The controller sets `suppressed = !!e.detail?.open` and schedules a frame. The state becomes HIDDEN, and `owner` becomes -1, which removes every floating class. Separately, header.css hides `.nav-canvas` while `.tcs-header-menu-toggle[aria-expanded='true']`. tcs-header.js:70 also listens to `header:menu` for its own logo theme.

### 5.6 blocks/footer/footer.js: the footer Canvas page

```js
// :74-85
/** the conversation canvas page of the Conversation Canvas Page property, as a fragment */
async function buildCanvas(cell) {
  const value = cell?.querySelector('a[href]')?.getAttribute('href') || cell?.textContent.trim();
  if (!value) return null;
  const fragment = await loadFragment(resolvePagePath(value, ''));
  if (!fragment?.children.length) return null;
  const canvas = document.createElement('div');
  canvas.className = 'footer-canvas';
  moveInstrumentation(cell, canvas);
  canvas.append(...fragment.children);
  return canvas;
}
// :150-157, :174-176, :184
  const linkRows = itemRows(block, ['footer-link'], FIELD_ROW_ITEM);
  const [canvasRow, copyrightRow, linksRow, ...brandRows] = [...block.children]
    .filter((row) => !linkRows.includes(row));
  const flyout = block.classList.contains('flyout');
  const [t, canvas, hint] = await Promise.all([
    getPlaceholders(), buildCanvas(canvasRow?.firstElementChild), editorItemHint(linkRows),
  ]);
  ...
  if (!flyout) {
    block.replaceChildren(...[canvas, bar].filter(Boolean));
    return;
  }
  ...
  block.replaceChildren(...[canvas, buildBrand(brandRows), bar].filter(Boolean));
// :225-227 (page footer)
  block.append(footer);
  // the block animations of the footer page (e.g. its Canvas), once it is in the page
  await prepareMotion(block);
```

- The first row of the authored Footer block, "Conversation Canvas Page" (e.g. `references/footer-conversation-canvas`), is loaded as a fragment into `div.footer-canvas`. That fragment's Canvas becomes the last Canvas in `<footer>`, so it gets the footer role (the final stop).
- An empty or unpublished page means no footer Canvas, so the floating row is lifted above the footer instead.

### 5.7 decorators/motion-decorator.js

```js
// :33  (CONTENT_TARGETS)
  'conversation-canvas': { targets: ':scope > .conversation-canvas-content' },
// :62  (BACKGROUNDS)
  'conversation-canvas': { layers: ':scope > .conversation-canvas-background', overlay: true },
```

`prepareMotion` is called on the header `.nav-canvas` (header.js:130), on the page footer block (footer.js:227), and on each section with `.block[class*="motion-"]` (scripts.js:579-583).

### 5.8 models/_section.json

- Line 189: `"conversation-canvas"` is in the `section` filter's components, so it can be added to any section.
- The section fields that affect the journey and tone only indirectly are `style`, with options Default `""`, `bg-grey`, `bg-dark`, `bg-dark-green`, `bg-navy-color`, and `backgroundImage`. They work through the computed background, a `.section-background` wrapper (which counts as "shows something" for the opening section), and `sectionWidth` (`main > .section:not(.fixed-width) .conversation-canvas:not(.primary) { border-radius: 0 }`).
- No section field is specific to the Canvas.

### 5.9 head.html and scripts/module-graph.js

- head.html has nothing specific to the Canvas: CSP, viewport, aem.js, scripts.js, styles.css, and a generated modulepreload list (a11y, block-options, button, content-buttons, link, responsive-image decorators, module-graph, buttons, header-space, ids, media, metadata, page-visibility, placeholders, sheet-metadata, site, urls, viewport).
- scripts/module-graph.js is generated by `npm run build:modules`. It lists `blocks/conversation-canvas/{canvas-controller,canvas-journey,canvas-tone,conversation-canvas}.js` and `scripts/canvas/{canvas-config,canvas-response}.js`.
- `blockModules('conversation-canvas')` resolves to:
  - canvas-controller, canvas-journey, canvas-tone, conversation-canvas
  - decorators: data-layer, editor-item, icon-button, motion, skeleton
  - scripts/canvas: canvas-config, canvas-response
  - utils: analytics, environment, links, motion, multifield, objects, page-context, privacy, properties, query-index, tags, taxonomy
- `conversation-canvas` is in `STYLED`, so its stylesheet is preloaded.
- canvas-page.js, canvas-model.js and canvas-markdown.js are not in the graph. canvas.html loads them directly.

### 5.10 Draft test pages (`aem up --html-folder drafts`)

| Page | Content | What it exercises |
| --- | --- | --- |
| `drafts/canvas-journey.html` | 10 sections: s1 Default Canvas (eyebrow "Infrastructure to Intelligence", title "We help brands turn AI ambition into competitive advantage", titleSize bigger, menuRootPath /en/, menuDepth 2, searchButtonStyle primary); s4 Default ("Let's make it happen", medium); s6 `secondary` ("Secondary Canvas"); s8 `nofloat` ("Don't float Canvas", "Pinned search"); the rest filler with columns | The full journey across all variations: hero as header role, section docking, Secondary, Stays in place |
| `drafts/canvas-journey-header.html` | `<meta name="nav" content="/drafts/nav-canvas">`; s1 Default Canvas; then "No intermediate Canvas", "Floating to the footer", "Footer without a Canvas" | A header Canvas from the nav page plus a hero Canvas |
| `drafts/nav-canvas.plain.html` | 4 sections: brand link, a ul menu, Tools link, and `div.conversation-canvas` (title "Header Canvas", medium, searchPlaceholder "Ask from the header", menuDepth 2) | The nav page section that header.js moves to `.nav-canvas` |
| `drafts/canvas-journey-fallback.html` | `<meta name="footer" content="/drafts/footer-no-canvas">`; s1 Default Canvas plus 3 filler sections | No footer Canvas, so the lift is used |
| `drafts/footer-no-canvas.plain.html` | `div.footer` with an empty canvas row, "© TATA Consultancy Services {year}", a "Privacy & Terms" link | A footer without a Canvas |
| `drafts/canvas-journey-primary.html` | s1 `conversation-canvas primary` (searchPlaceholder "Ask TCS..."), s4 Default ("Let's make it happen") | Primary dock owner, docking on the section Canvas |
| `drafts/canvas-journey-primary-text.html` | as above, with Primary `primary text-links` | Primary text links |
| `drafts/canvas-journey-primary-dark.html` | Primary `primary text-links`, bgStyle dark | Primary dark |
| `drafts/footer-flyout.html` | nav `/language-master/en/references/nav`, footer `/drafts/footer-flyout-footer` | Footer flyout |
| `drafts/footer-flyout-footer.plain.html` | `div.footer.flyout`: row 1 a link to `/language-master/en/references/footer-conversation-canvas` (the Conversation Canvas Page), "©TATA Consultancy Services {year}", an empty link list, logo (Tata Consultancy Services), logo link /language-master/en/, secondary logo (Tata Group), an empty link, then 4 footer-link rows: Terms of use, Privacy policy, Cookies, Cookie settings | A footer Canvas page loaded into `.footer-canvas` |
| `drafts/page-visibility-canvas.html` | `<meta name="hide-canvas" content="true">`, nav `/language-masters/en/references/tcs-header`, footer `/language-masters/en/references/footer`; 4 text sections | Hide Conversation Canvas: no Canvas shown, nothing floats, no `data-canvas-journey-state` |

### 5.11 README sections (blocks/conversation-canvas/README.md), as they relate to the code

- **Floating journey** (README:840–866): the targets, the dock line, docked (2px tolerance for the header row), the owner, approaching (hidden at once, no fade), the hand-over (0.38s FLIP, only from a row entirely in the window; reduced motion and UE swap at once), the bar glass and tone, the final stop, and the lift.
- The state table:

  | state | meaning |
  | --- | --- |
  | initial | the header Canvas or hero in place, or nothing floating yet |
  | floating | the owner floats; no section Canvas crossed yet |
  | section-docked | a section Canvas is in place |
  | floating-after-section | floating after at least one section Canvas |
  | footer-docked | the final stop |
  | hidden | the menu is open, or only non-floating Canvases were passed |

- Bar tone values from the README:
  - Light: surface `#fff`, text, placeholder and mic `#0c0c0d`, border `rgb(12 12 13 / 80%)`.
  - Dark: glass `rgb(12 12 13 / 55%)` with a 1rem blur, white text, border `rgb(255 255 255 / 80%)`.
  - The submit button while empty: `#e8e8e8` with a `#5a5a5a` arrow on light; `rgb(255 255 255 / 16%)` with a white arrow on dark. It turns brand blue once text is typed.
  - The glass is the form's `::after`, in front of the glow `::before`.
- **Mechanics** (README:880–888):
  - The row floats with `position: fixed` inside its own block: no DOM moves or clones, and the slot keeps its min-height.
  - Measurement happens on registration, resize and the body ResizeObserver, settled after 100ms, never on scroll.
  - Scroll: one passive listener, one rAF, writes only on change.
  - The owner block's z-index is `--conversation-canvas-z-floating` (100). The site menu is at 101.
  - Lift uses the `translate` property, not `transform`.
  - Universal Editor: re-decorated blocks are new entries, removed ones are released, fragment Canvases join once attached, there is no MutationObserver.
  - Failures are isolated: state `hidden`.
- **For Architects** (README:946–972): one page-level controller coordinates all Canvases through a pure function. The header and footer host Canvases from their pages. The diagram shows AEM rows, query-index, taxonomy and placeholders feeding conversation-canvas.js, which calls registerCanvas on the controller, which uses journey.js. The header sends `header:menu` to the controller, the footer fragment feeds conversation-canvas.js, and conversation-canvas.js sends `conversation-canvas:search` to an integration or Search page and `cmp:click`/`cmp:search` to the ACDL. "No layout reads while scrolling; writes only on change".
- **For QA** (README:974–1020), the journey-relevant cases:

  | case | expectation |
  | --- | --- |
  | QA-14 | states initial → floating → section-docked → floating-after-section → footer-docked and back, with one floating row |
  | QA-15 | Stays in place: never floats, and the floating row lands on it |
  | QA-15b | one row in use: the others are inert while floating; all work when docked; typing keeps a docked row docked |
  | QA-15c | Hide block on any Canvas: never shown or floating |
  | QA-15e | the full cycle on desktop and mobile |
  | QA-15f | the hide-canvas page shows no Canvas and has no `data-canvas-journey-state` |
  | QA-16 | no footer Canvas: the row stays above the footer |
  | QA-17 | header menu below 1200px: `hidden` |
  | QA-18 | a focused link scrolls clear of the floating row (scroll-padding-bottom) |
  | QA-20 | no layout shift |
  | QA-26 | bar tone over light and dark sections |
  | QA-35 | an opening hero taller than the window: the bar at the bottom of the window from the start, floating as soon as the page scrolls |

- **Troubleshooting** (README:1022–1035):

  | symptom | cause and fix |
  | --- | --- |
  | Primary never appears | Hide block, or a Canvas in place on screen |
  | `hidden` after the last section Canvas | that Canvas is Stays in place and no earlier Canvas may float; set "Floats and docks" |
  | the row stops above the footer | the footer Canvas page is missing or unpublished |

  Evidence to collect: `document.documentElement.dataset.canvasJourneyState` and each Canvas's `data-canvas-role`.

---

## 6. Every test case

### 6.1 test/conversation-canvas/canvas-journey.test.mjs (42 `it` cases)

Fixtures:

- VH = 1000, ROW = 72, `slot(top, extra) = { primary:false, floats:true, top, bottom: top+72, rowHeight:72, ...extra }`.
- `PRIMARY = { primary:true, floats:true, top:null, bottom:null, rowHeight:0 }`.
- `page(canvases, places, extra)(scrollY, more)` calls resolveJourney with vh 1000, documentHeight 6400, offset 24, footerTop 5800, and roles from `assignRoles`, where place `'header'` sets inHeader, `'hero'` sets inFirstSection and `'footer'` sets inFooter. The `'header'` place sets only the role (via assignRoles). The `inHeader` flag that resolveJourney reads comes only from `slot(top, {inHeader:true})`.
- `arrival(top) = top - 904`, `MAX = 5400`.
- `home = page([slot(500), slot(3000), slot(6000)], ['hero','section','footer'])`.
- `walk(resolve, step=5)` samples y = 0..MAX and back, and collects any transitions `isAllowedTransition` rejects.

**roles from placement**

1. "header, section and footer": `assignRoles([{inHeader:true},{},{inFooter:true}])` gives `[header, section, footer]`.
2. "the hero (first Canvas, in the first section) starts the journey without a header Canvas": `[{inFirstSection:true},{},{inFooter:true}]` gives `[header, section, footer]`.
3. "a first Canvas further down the page is a section, not the start": `[{},{inFooter:true}]` gives `[section, footer]`.
4. "only the last Canvas in the footer is the footer stop; Primary has no role": `[{primary:true},{inFooter:true},{inFooter:true}]` gives `[null, section, footer]`.

**the journey down the page**

5. "INITIAL: the hero Canvas in place": home(0) gives state initial, docked 0, owner −1.
6. "FLOATING once the hero row has scrolled off the top": home(600) gives floating, owner 0.
7. "still FLOATING while the section Canvas comes up (the landing target)": home(arrival(3000) − 50 = 2046) gives floating, approaching 1.
8. "SECTION_DOCKED when the section row reaches the floating position": home(2096) gives section-docked, docked 1, owner −1.
9. "FLOATING_AFTER_SECTION: the section Canvas floats on (its variation)": home(3100) gives floating-after-section, owner 1.
10. "FOOTER_DOCKED at the footer Canvas, down to the very bottom": home(arrival(6000) − 1 = 5095).approaching is 2; home(5096).state is footer-docked; home(MAX) is footer-docked with owner −1.
11. "at most one Canvas floats, never while one is docked": for y = 0..MAX step 25, `owner === -1 || docked === -1`.

**transitions**

12. "continuous scrolling down and up only makes allowed transitions": walk(home) has no bad pairs. The distinct states, sorted, are exactly {floating, floating-after-section, footer-docked, initial, section-docked}.
13. "scrolling up: FOOTER_DOCKED -> FLOATING_AFTER_SECTION -> SECTION_DOCKED -> FLOATING -> INITIAL": from MAX down to 0 in steps of 5, the deduplicated sequence is exactly [footer-docked, floating-after-section, section-docked, floating, initial].
14. "the state depends on the position only (a jump gives the same result as scrolling)": home(3100) deep-equals home(3100); home(MAX).state is footer-docked; home(0).state is initial.
15. "every state can become HIDDEN and back": for every non-hidden state s, `TRANSITIONS[s]` includes hidden and `TRANSITIONS.hidden` includes s.

**HIDDEN**

16. "while the header menu is open nothing floats; the state comes back when it closes": home(3100, {suppressed:true}) gives hidden, owner −1; home(3100).state is floating-after-section.
17. "when only Canvases that dock but never float were passed": `page([slot(500,{floats:false}), slot(6000)], ['hero','footer'])` gives hidden at 2000 and initial at 0.

**page variations**

18. "a Docks only section Canvas is a stop; the hero floats on after it": with `[slot(500), slot(3000,{floats:false}), slot(6000)]`, arrival(3000) gives section-docked; 3100 gives owner 0 and floating-after-section; walk has no bad pairs.
19. "a Primary dock floats from the top and docks at the Canvases in place": with `[PRIMARY, slot(3000), slot(6000)]` and places `[null, section, footer]`:
    - 0 gives floating, owner 0
    - arrival(3000) gives section-docked
    - 3100 gives owner 0
    - arrival(6000) gives footer-docked
    - walk has no bad pairs
20. "no intermediate Canvas: FLOATING straight to FOOTER_DOCKED and back": with `[slot(500), slot(6000)]` and `[hero, footer]`, 3000 gives floating, MAX gives footer-docked, walk has no bad pairs.
21. "no footer Canvas: the floating row is lifted to stay above the footer": with `[slot(500), slot(3000)]` and `[hero, section]`, 5000 gives floating-after-section with lift = 5000 + 1000 − 5800 = 200; 4000 gives lift 0; walk has no bad pairs.
22. "no footer at all (Hide Footer: footerTop null): the floating row is never lifted": with `page([slot(500)], ['header'], {footerTop:null})`, lift is 0 for every y in 0..MAX step 100; MAX gives floating; walk has no bad pairs. The role is header (place 'header') but there is no inHeader flag, so the plain inPlace applies.
23. "a Canvas only in the footer: INITIAL until it docks": with `[slot(6000)]` and `['footer']`, 1000 gives initial and MAX gives footer-docked.
24. "two Canvases on screen: the one nearest to the floating position is docked": with `[slot(500), slot(800), slot(6000)]` and `[hero, section, footer]`:
    - 0 gives docked 1 and state initial (the hero is still arrived and in place)
    - 700 gives docked 1 and section-docked
    - walk has no bad pairs
25. "a header Canvas and the hero on screen together: INITIAL until the header Canvas leaves": with `[slot(200), slot(600), slot(6000)]` and `[header, section, footer]` (no inHeader flag), 0 gives initial, 300 gives section-docked, 800 gives floating-after-section; walk has no bad pairs.
26. "a short page: the footer Canvas docks at the bottom even before the dock line": with `[slot(500), slot(2350)]`, `[hero, footer]`, `{documentHeight:2450, footerTop:2200}`, scrollY 1450 gives footer-docked. Here the footer row's viewport top is 2350 − 1450 = 900, and atBottom is true (1450 + 1000 ≥ 2449). So the row counts as arrived both through `top <= dockLine` (904) and through the atBottom rule.

**the header Canvas at the bottom of the window** (OFFSET 52, LINE = 876, `header(top) = slot(top,{inHeader:true})`, `site = page([header(876), slot(3000), slot(6000)], [header, section, footer], {offset:52})`)

27. "INITIAL at the top of the page: in place at the dock line (the bottom of the first screen)": site(0) gives initial, docked 0, owner −1.
28. "FLOATING as soon as it would move up: the same row, fixed at the same bottom offset": site(1) is initial (within the rounding tolerance); site(10) gives floating, owner 0, docked −1; site(400) is still floating.
29. "back to INITIAL when scrolled back to the top": site(500) gives floating, site(0) gives initial.
30. Nested group "over a hero shorter than the window (Figma tablet and mobile)", with REST = 756 and `short = [header(756), slot(3000), slot(6000)]`:
    - 30a "INITIAL at the top of the page: docked on the hero, nothing floats": short(0) gives initial, docked 0, owner −1; short(1) is initial.
    - 30b "FLOATING as soon as the page scrolls (it glides down to the bottom of the window)": y in [5, 20, 200, 956] gives floating, owner 0, docked −1.
    - 30c "docks on the hero again when scrolled back to the top": 300 gives floating, 0 gives initial.
    - 30d "then the journey as before (section, after it, footer), only allowed transitions": 2124 gives section-docked; 3100 gives floating-after-section; 5124 gives footer-docked; walk has no bad pairs; the first and last states are initial.
    - 30e "at most one Canvas floats, never while one is docked": checked in steps of 25.
    - 30f "a hero that fills the window (row at the dock line) behaves as before": header(875) gives initial at 0 and floating at 10.
31. "then section docking, floating after it and the footer stop as before, both directions": site(2124) gives section-docked; 3100 gives floating-after-section; 5124 gives footer-docked; walk has no bad pairs; first and last states are initial.
32. "at most one Canvas floats, never while one is docked": on `site`, in steps of 25.
33. "a Canvas in the hero section (not the header) keeps its place until it leaves the screen": with `[slot(850), slot(3000), slot(6000)]`, `[hero, section, footer]`, offset 52, scrollY 0 and 400 both give initial (non-header inPlace is `bottom > 0`).

**a row in place that holds focus (focused)** (y = arrival(3000) − 60 = 2036)

34. "without focus: the hero row floats and the section row is approaching": home(2036) gives floating, owner 0, approaching 1.
35. "focus on the section row: it docks at once, nothing floats (one row on screen)": home(2036, {focused:1}) gives section-docked, owner −1, docked 1.
36. "focus on the footer row coming up: the footer docks, nothing floats": home(5036, {focused:2}) gives footer-docked, owner −1.
37. "a focused row off screen changes nothing": home(1696, {focused:2}) deep-equals home(1696).

(Items 1–29, 30a–30f and 31–37 are the file's 42 `it` blocks. `node --test test/conversation-canvas/` reports 54 tests, 42 journey plus 12 tone, all passing.)

### 6.2 test/conversation-canvas/canvas-tone.test.mjs (12 `it` cases)

**parseColor**

1. "reads rgb and rgba, comma and space separated":
   - `'rgb(12, 12, 13)'` gives {12,12,13,a:1}
   - `'rgba(255, 255, 255, 0.9)'` gives a 0.9
   - `'rgb(0 0 0 / 50%)'` gives a 0.5
2. "gives null for values that are not rgb colours": `''`, `'transparent'` and `undefined` all give null.

**isDark**

3. "splits colours where white and black text contrast the same": rgb(0,0,0), rgb(31,40,64) (navy) and rgb(100,100,100) are dark; rgb(255,255,255), rgb(245,245,245) (bg-grey) and rgb(128,128,128) are not.

**toneOf**

4. "takes an opaque background colour": rgb(13,13,13) gives dark; rgb(255,255,255) gives light; rgba(0,0,0,0.6) gives dark.
5. "ignores transparent and nearly transparent backgrounds": rgba(0,0,0,0), rgba(0,0,0,0.2) and `''` all give null.
6. "reads a picture by the text designed for it": media with white text gives dark; media with rgb(12,12,13) text gives light; a white background with media and white text gives dark (the picture wins).
7. "takes a picture without text as dark (a photo)": media with no textColor gives dark.

**toneAt** (bands: {0–1000, 0–1440, light}, {1000–2000, 0–1440, dark}, {1200–1400, 300–1140, light})

8. "gives the tone of the band at the point": (720, 500) gives light; (720, 1100) gives dark.
9. "prefers the inner band (listed later)": (720, 1300) gives light.
10. "checks the horizontal place too": (100, 1300) gives dark.
11. "falls back to the page tone outside every band": (720, 2500) gives light; (720, 2500, DARK) gives dark; `toneAt([], 0, 0)` gives light.
12. "treats the bottom edge as outside (bands touch)": (720, 1000) gives dark.

### 6.3 test/canvas/canvas-response.test.mjs (answers page, 24 `it` cases)

- **validatePrompt** "empty, too long, meaningless or valid":
  - `'  '` gives empty
  - `'ab'.repeat(2000)` gives too-long
  - `'ab'.repeat(1000)` gives `''`
  - `'A'` gives unclear
  - "How can AI help my business?" gives `''`
- **isMeaningful**:
  - false for A, a, ` a? `, ?, !!!, 123, 2026, aaaa, zz, x.x, ...
  - true for AI, ai, 5G, ok, Cloud, Agentic AI, Où êtes-vous ?, Café
  - true for 云, `AI と`, 클
- **contextMessages**:
  - 10 complete turns plus 'next' gives 15 messages, the last being {user,'next'} and the first content `q3`.
  - An error turn, a loading turn and a stopped turn give ['q3','a3','next'].
- **dummy answers**:
  - Every topic has at least 1 intro, heading and closing, at least 6 points, a label, at least 3 refinements, and a valid pattern. Every topicOrder name exists.
  - Topic detection: Agentic AI → ai; Explore AI and data → ai; Modernise our cloud → cloud; Show me industry examples → industry; Create a phased roadmap → roadmap; Speak to an expert → expert; Hello → general.
  - ['Modernise our cloud', 'Tell me more'] gives cloud.
  - answerFor(Agentic AI, random 0): topic ai, first heading "Frame the opportunity", a list of 3 items, refinements [Explore AI and data, Modernise our cloud, Show me industry examples, Create a phased roadmap]. With random 0.999 the list has 6 items.
  - More detection: AI in banking → banking; How do retailers use data? → retail; Tell me about cyber security → cybersecurity; What is TCS doing on net zero? → sustainability; Who is TCS? → about; quantum computing → innovation; How can I join TCS? → careers; supply chain resilience → supply; 5G for enterprises → telecom; patient experience in hospitals → healthcare; What does a smart factory look like? → manufacturing.
  - 'Best pizza in town?' gives an answer matching `/\*\*Best pizza in town\*\*/`.
  - feedback 'down' makes refinements[0] 'Speak to an expert'.
- **refinementsFor**: `['A','B','A','C','D','E']` with prompt 'b' gives ['A','C','D','E'].
- **relatedPages**:
  - 'Agentic AI' with root /en: the first two are /en/insights/agentic-ai-banking (it has an image) and /en/insights/agentic-ai-hr. The results exclude /en/references/nav, /en/block-library/cards, /en/hidden (hideInNav yes) and /en, and have at most 4 entries.
  - 'Tell me more' with keywords ['cloud'] gives /en/services/cloud first.
  - 'zzz' gives [/en/careers (lastModified 5), /en/insights/agentic-ai-banking, /en/services/cloud].
  - pageImage(default-meta-image) gives ''; `row.cardImage '/c.jpg'` gives '/c.jpg'.
  - wordsOf('How can TCS help modernise our cloud?') gives ['modernise','cloud'].
- **revealTiming**: 'a b c' gives interval 32; 1000 words give 4.8; '' gives {words:0, interval:0}.
- **parseInline**: '**Start:** go' gives types [strong, text].
- **composeAnswer**:
  - With an LCG random, 40 runs over 8 points: point counts cover exactly {3,4,5,6}, no point appears twice, each answer starts with 'On Cloud: one' or 'two', contains '## H', and ends with 'end\n\nnote'.
  - `{answer:'Fixed.'}` gives 'Fixed.'.
  - subjectOf('  How *can* TCS help?  ') gives 'How can TCS help'.

---

## 7. Rebuild checklist (identical behaviour)

1. Keep canvas-journey.js pure, with the exact formulas in 1.3: `AT_LINE = 2`, `atBottom` with −1, the `arrived`/`inPlace`/`onShortHero` definitions, footer precedence, `findLast` for docked, Primary precedence for the owner, and lift only when nothing is approaching and there is no footer target.
2. The controller never reads layout on scroll except `scrollY`. The only exceptions are the hand-over boxes (`inWindow` and `handOver` read rects inside `apply` when the result changes) and `toneBehind` when a menu opens.
3. Write `<html>` properties and the state only on change (`rootValues`). Put `--conversation-canvas-first-section-bottom` on `<header>`.
4. Header host: `.nav-canvas` `innerHeight` px tall, content at the bottom, float-offset bottom padding; fixed via `data-canvas-at-window`; hidden while the opener is pending, before the first state, and while the menu is open.
5. Keep the quirks: the `.nav-hamburger` initial-suppression selector, `restOf` ignoring the opener, `data-hide-canvas` unused by CSS, a stale state when every Canvas becomes inactive, and the search event dispatched on the form.
6. The answers page: canvas.html as quoted, canvas-page.js with sessionStorage v2 and 20 turns, a context of 7 turns, the 1200ms dummy pause, word reveal capped at 4800ms total and 32ms per word in 16ms batches, the `conversation-canvas:answer`/`respondWith` hook, and busy/stop events plus `<html data-canvas-busy>`.
