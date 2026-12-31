# Prompt: build the Conversation Canvas block from scratch (identical output and functionality)

> Give this whole file to the agent, together with the four attachments in this folder:
> `01-model-authoring.md`, `02-block-js.md`, `03-css.md`, `04-journey-page-integration.md`.
> They were produced from the working implementation (repository `sradha-tcs/tcs-corp`, branch `Praneeth`, commit `f97039b`) and are **normative**: where this prompt summarises, the attachment decides.

---

## Role and goal

You are a senior AEM Edge Delivery Services (xwalk / Universal Editor) developer. Build the **Conversation Canvas** block (`conversation-canvas`) and everything it needs, from scratch, so that:

1. The **authoring model is identical**: the same component definitions, models, fields (names, labels, order, defaults, options, descriptions, validation, conditions) and filters. Attachment 01, Appendix A has `_conversation-canvas.json` verbatim: reproduce it exactly.
2. The **rendered DOM is identical** for every variation and state: the same elements, class names, attributes (`aria-*`, `role`, `data-*`, `id` patterns, `inert`, `tabindex`) and texts (placeholder keys with the same English fallbacks). The contract is in attachment 02, section 3.
3. The **look is identical**, pixel for pixel. Attachment 03, Part F has `conversation-canvas.css` verbatim (all 2,146 lines); Parts G–I have the integration CSS verbatim. Reproduce them exactly. Don't restyle, rename or "improve" anything.
4. The **behaviour is identical**: interactions, keyboard, focus, events, the floating journey, the light/dark tone, the answers page and the data layer, including the documented quirks (the "Quirks to keep" list below). Attachments 02 and 04 have the logic, with the subtle parts quoted verbatim.
5. All **tests pass**: the 42 journey cases, the 12 tone cases and the 24 answers-page cases listed in attachment 04, section 6. Write those test files with exactly those cases.

Don't add features, options, dependencies or frameworks. Vanilla ES modules and CSS only, no build step.

---

## Project rules (keep)

- Edge Delivery boilerplate (`aem-boilerplate-xwalk`): blocks in `blocks/<name>/` with `<name>.js` (default export `decorate(block)`), `<name>.css` and `_<name>.json`. Never modify `scripts/aem.js`.
- After model changes, run `npm run build:json` (regenerates `component-definition.json`, `component-models.json`, `component-filters.json`). After import changes, run `npm run build:modules` (module preload lists). Then run `npm run lint` and `npm test`; both must pass.
- Reuse the project's shared modules (`utils/*`, `decorators/*`). Attachment 02, section 1.2 lists every imported function and what it must do. If a module is missing in the target project, create it with exactly that behaviour. Utils never import decorators.
- UI text comes from placeholders with an English fallback (`t(key, 'English')`). Attachment 01, section 6 and attachment 02, section 8.3 list every key and fallback.
- Accessibility WCAG 2.2 AA:
  - real `<button>`s, with `aria-expanded` / `aria-controls` where the attachments say so;
  - Escape closes popups and returns focus;
  - reduced motion is respected;
  - inactive rows are `inert`.
- Data layer: no pushes from the block. The central `decorators/data-layer-decorator.js` captures `cmp:click` and `cmp:search`; the block only provides `data-cmp-*` attributes where specified.
- Three-phase loading: no layout reads while decorating. The controller measures in a shared animation frame, never on scroll except `scrollY`.

---

## Files to create (exact paths)

**Block** (`blocks/conversation-canvas/`)

| File | Content |
|---|---|
| `_conversation-canvas.json` | Verbatim from attachment 01, Appendix A: definitions `conversation-canvas` (key-value block with item children) and `conversation-canvas-button`; models `conversation-canvas` (Content tab and Additional tab) and `conversation-canvas-button`; filter `conversation-canvas` → `["conversation-canvas-button"]` |
| `conversation-canvas.js` | The decorator; attachment 02 |
| `conversation-canvas.css` | Verbatim from attachment 03, Part F |
| `canvas-journey.js` | Pure state machine: `assignRoles`, `resolveJourney`, states and thresholds; attachment 04, section 1 |
| `canvas-controller.js` | Measures and applies the journey: default export `registerCanvas`, and `toneBehind`; attachment 04, section 2 |
| `canvas-tone.js` | Pure light/dark decision; attachment 04, section 3 |
| `README.md` | Block documentation in the structure of `blocks/README.md` |

**Answers page**
- `canvas.html` at the repository root: a code page like `404.html`, verbatim from attachment 04, section 4.3.
- `scripts/canvas/` (attachment 04, section 4):

| File | Content |
|---|---|
| `canvas-config.js` | Verbatim values |
| `canvas-page.js` | The answers page |
| `canvas-model.js` | The `conversation-canvas:answer` contract and the dummy model |
| `canvas-response.js` | Pure; `validatePrompt` and response shaping |
| `canvas-markdown.js` | Markdown rendering rules |
| `data/canvas-answers.json` | The dummy model's 26 topics |
| `README.md` | Page documentation |

- `styles/canvas.css`: verbatim from attachment 03, Part H.

**Tests**
- `test/conversation-canvas/canvas-journey.test.mjs` (42 cases)
- `test/conversation-canvas/canvas-tone.test.mjs` (12 cases)
- `test/canvas/canvas-response.test.mjs` (24 cases)

All three use Node's test runner, with the cases and expectations from attachment 04, section 6.

**Integration edits in existing files.** Attachment 04, section 5 quotes each one verbatim with file:line.
- `scripts/scripts.js`: add `conversation-canvas` to `CHROME_BLOCKS` and `CHROME_PART_BLOCKS` (header and footer). In `prefetchData`, prefetch the query index and taxonomy when the page has `.conversation-canvas`. Skip the Canvas preloads when the page hides the Canvas (`hidden.canvas`). In `loadLazy`, keep the footer `display:none` until every section has loaded.
- `utils/page-visibility.js`: the page property **Hide Conversation Canvas** (`hide-canvas`; `hiddenParts`, `markHiddenParts`, `pageHides`) gives every Canvas of the page Hide block.
- `blocks/header/header.js` and `header.css` (attachment 03, G.1): a nav page section with a Canvas becomes `header .nav-canvas`. The header only hosts it and has no Canvas logic.
- The site header's menu (`blocks/tcs-header`) dispatches `header:menu` with `detail.open`. The journey is hidden while the menu is open.
- `blocks/footer/footer.js`, `footer.css` (attachment 03, G.2) and `_footer.json`: the field `conversationCanvas`, "Conversation Canvas Page", e.g. `references/footer-conversation-canvas`. The footer loads that page as a fragment; it only hosts the Canvas.
- `templates/home/home.css`: verbatim from attachment 03, G.3.
- `decorators/motion-decorator.js`: the Canvas is a content animation target (`.conversation-canvas-content`) and a background animation target.
- Filters: the Canvas can be added in `section` and `columns-container`, not in `tabs` or `main`. The page model has `hide-canvas`.

---

## What the block is (summary; the attachments are normative)

The Conversation Canvas is the site's "ask us" panel: an optional icon, eyebrow, title (always `h2.conversation-canvas-title`), text and background, a **search row**, and **quick actions** (Conversation Canvas Button items). It has three **Canvas Styles**:

- **Default**:
  - a white panel (`--color-bg-default`) with 1.25rem corners, a blue glow on the left and a yellow glow on the right, and centred content;
  - a search row with a site menu button. The menu button and its menu show from 1200px only.
- **Secondary**: as Default, but:
  - the glows are reversed and the intro has a 2.5rem gap;
  - it has an empty, hidden filter list `ul.conversation-canvas-filters` (`aria-label` "Suggestions") that a script fills with `setConversationCanvasFilters(block, tags)`.
- **Primary (sticky)**: the block is replaced by `.conversation-canvas-dock`, fixed at the bottom of the window:
  - below 900px: only a 17.5rem search pill;
  - from 900px: the menu button, the navigation (Pills or Text links) and a sub-page panel over a white fade, or a black fade with BG Style Dark;
  - its navigation views and suggestions work as in attachment 02, section 3.7 and section 4.7, with `setConversationCanvasSuggestions(block, suggestions)` exported.

**Search** (all styles):
- Each bar shows a field with rotating prompts (`canvasPrompt1` to `canvasPrompt5`), a voice (mic) button and a submit button (`button primary|secondary|tertiary icon-button`, arrow icon or the authored icon).
- On submit, an unclear question (one letter, only digits or punctuation, one repeated character; `validatePrompt`) shows `canvasPromptUnclear` above the bar. Otherwise the form dispatches `conversation-canvas:search` (bubbles, cancelable, `detail.query`) **on the form**. Then, in order:
  1. If the event is cancelled, an integration handled it.
  2. Otherwise, if a Search page is authored, it opens with `?q=`.
  3. Otherwise it opens `/canvas.html?prompt=…&from=…`.
- All bars on a page share one value.
- On the answers page the bar shows Stop while busy (events `conversation-canvas:busy` and `conversation-canvas:stop` on `document`).

**Site menu** (Default and Secondary): it lists the pages below the Menu root path from the query index, Menu depth 1–3 (an empty depth falls back to 3 in the code).
- At a site root, the first level is only `what-we-do`, `who-we-are`, `insights`, `careers`, `news-and-events`, `investor`, in that order (`L1_PAGES`).
- It shows a skeleton while loading.
- Escape closes the panel, then the menu. A click outside or a scroll closes it and resets it to the first level.

**Floating journey**: all Canvases of a page (header `.nav-canvas`, body, footer Canvas page, Primary) share one floating row.
- `canvas-journey.js` decides the state. It is written to `<html data-canvas-journey-state>` as one of `initial`, `floating`, `section-docked`, `floating-after-section`, `footer-docked` or `hidden`.
- The roles come from placement (`data-canvas-role`: header / section / footer / dock):
  - **header**: a Canvas in `<header>`, or the first Canvas in the opening section;
  - **footer**: the last Canvas in `<footer>`;
  - **section**: the rest;
  - **dock**: Primary.
- One row is in use; the other rows are `inert` placeholders (`.conversation-canvas-approaching` while the floating row comes up to them).
- Hidden Canvases (Hide block, hidden tab or section, Hide Conversation Canvas) are inactive.
- With no footer Canvas, the row is lifted above the footer's top edge.
- Authors never set offsets, z-index or thresholds.
- The exact formulas, thresholds (for example `AT_LINE = 2`) and the controller's writes are in attachment 04, sections 1 and 2.

**Tone**: the bars turn light or dark with what's behind them (`data-background`, `canvas-tone.js`): luminance below 0.179, colour opacity at least 0.5, media covering at least 50%.

**Glow** (`classes_glow`): 8 variants, Twin comets by default. The colours are `#0076DF` and `#F5A623` at 30%, turning around the bar and the pills. On desktop (from 1200px, hover pointer) the glow shows on hover; on tablet and mobile, on focus or tap. With reduced motion it shows without turning.

**Additional tab**: Anchor ID, Hide block, the content animation (`.conversation-canvas-content`), the background animation, padding and margin. Hide block also applies in the header and footer; spacing applies only in `main`.

---

## Quirks to keep (the code wins over its README; reproduce these exactly)

- The "Search bar water mark" field (`searchPlaceholder`) is read but never shown. The placeholder and the hidden label come from `canvasPrompt1` to `canvasPrompt5`.
- The status line "Search isn't available yet." (`searchUnavailable`) is never written.
- An empty Menu depth falls back to 3 in the JS, although the model default is 1.
- `FIELDS` has 18 entries.
- `conversation-canvas:search` is dispatched on the form, not on the block.
- The initial menu check uses the selector `.nav-hamburger`, which matches nothing on this site. Only the `header:menu` event hides the floating bar.
- `restOf` ignores the opening section and always places the header bar at the bottom of the window.
- No CSS reads `data-hide-canvas`.
- The journey state keeps its last value if every Canvas later becomes inactive.
- The Primary menu button has no `aria-expanded`. The menu doesn't close on focus loss. The voice language falls back to `navigator.language`, then `en-US`.
- The global tokens step at 641px and 1024px; the Canvas and footer CSS step at 600px, 900px and 1200px. Keep both.
- Answers page: `sessionStorage` v2 with 20 turns, a context of 7 turns, a 1200ms dummy pause, and a word reveal capped at 4800ms in total and 32ms per word, in 16ms batches. It also sets `<html data-canvas-busy>`.

---

## How to work

1. Read all four attachments before writing code.
2. Create the model first (verbatim) and run `npm run build:json`.
3. Write the pure modules (`canvas-journey.js`, `canvas-tone.js`, `canvas-response.js`, `canvas-markdown.js`) and their tests. Make the tests pass before the DOM code.
4. Write `conversation-canvas.js` following attachment 02 section by section: `readBlock`, `imageOf`, `buildListButton`, `loadMenuTree`, `buildMenuList`, `buildSearchForm`, `buildSearch`, `buildDock`, `revealTitleWords`, `glowOnTap`, `shareValue`, the exports, then `decorate`.
5. Write `canvas-controller.js` (attachment 04, section 2), then the answers page.
6. Copy the CSS verbatim (attachment 03, Parts F, G, H).
7. Make the integration edits (attachment 04, section 5), then run `npm run build:modules`, `npm run lint` and `npm test`.
8. Verify in the local preview (`aem up`), using the draft pages in attachment 04, section 5.10 and the published library pages:
   - every variation;
   - the journey states while scrolling: `document.documentElement.dataset.canvasJourneyState` should read `footer-docked` at the bottom;
   - the tone on dark sections;
   - the menu, search, unclear prompt and answers page;
   - keyboard and Escape;
   - reduced motion;
   - Universal Editor edit mode: no rows inert, Hide block faded.
9. Report real results only. Where something can't be checked, write "Not recorded".

## Definition of done

- The model is identical to Appendix A.
- The CSS is identical to Part F, G and H.
- DOM, behaviour and events match attachments 02 and 04.
- All 78 test cases pass.
- Lint passes.
- Every variation renders as on the reference site.
