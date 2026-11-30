# Canvas answers page

The canvas journey of the Canvas specification (its UX, UI and behaviour, not its prototype's API): the conversation a visitor has with TCS through any Conversation Canvas bar (blocks/conversation-canvas), answered from journey data. A code page, `canvas.html` at the root of the code (like `404.html`), outside the content tree. Proposed in KB-D-077 (docs/handover/knowledge-base/decision-log.md).

## How it works

1. A visitor asks a question in a Canvas bar on any page. The bar announces it with the cancelable `conversation-canvas:search` event (`detail.query`); nothing handles it there, so the bar opens the answers page, `/canvas.html?prompt=<question>&from=<page path>` (the block's authored **Search page**, when set, instead).
2. `canvas.html` declares the page it was opened from (`<meta name="context-path">`, from `?from=`, else the same-site referrer). `utils/site.js` `pagePath()` returns it, so the locale or review root, the header and footer (inherited Navigation / Footer, `utils/inherited-metadata.js`), the placeholders, the sheets and the query index are that page's.
3. `canvas-page.js` restores the conversation (sessionStorage `tcs.canvas.conversation.v1`, the last 20 turns), asks the `?prompt=` question once (it is removed from the URL) and answers every later question asked in the page's bars (it handles their `conversation-canvas:search` events).
4. An answer: the journey data answers it (`canvas-response.js` `answerFor`: the curated journey the question starts, else its topic), shown after the three loading stages; nothing is sent anywhere. Stop ends the loading or the reveal.

## Files

| File | Purpose |
| --- | --- |
| `/canvas.html` | The page: head (CSP, robots noindex, the context script), header, `main` with one fixed-width section holding `#canvas-conversation`, footer |
| `canvas-page.js` | The conversation: empty state, turns, loading stages, word reveal, actions, rail, refinements, storage, the bars' events |
| `canvas-data.js` | `loadCanvasData()`: the journey data and the content catalog, loaded once per page |
| `canvas-response.js` | Pure, unit tested: `validatePrompt`, `contextMessages`, `detectTopic`, `detectJourney`, `refinementsFor`, `answerFor`, `revealTiming`, `supportingItems` |
| `canvas-markdown.js` | `parseMarkdown` / `parseInline` (pure, tested), `renderMarkdown` (DOM, `textContent` only, safe links), `wrapWords` |
| `canvas-config.js` | The specification's values (storage key, durations, limits, the page and its parameters, the data files) |
| `data/canvas-journeys.json` | **Sample**: empty title, starters, loading stages, expert prompt, topics (pattern, answer, refinements, related ids, rail title), journeys (banking-capabilities) |
| `data/canvas-content.json` | **Sample** content catalog: id, type (article, case-study, theme), topic, title, description, path (relative to the site root of the page asked from) |
| `/styles/canvas.css` | The page's styles |
| `/test/canvas/canvas-response.test.mjs` | Unit tests (`npm test`) |

## Conversation

- **Empty state:** "What would you like to explore?" and the four starter prompts as pills.
- **Turn:** the question (H1 for the first turn, H2 after), a status line (`role="status"`, polite) with an icon (sparkles while loading, database after: "From TCS knowledge sources") and its text, the answer, then the actions, the related items list, the rail and the refinements.
- **Loading:** the three stages, 1.1s each; the answer shows once all have shown (and the answer has come).
- **Reveal:** word by word, at most 4.8s in total and 32ms a word, a batch of words per frame; none for reduced motion.
- **States:** `loading`, `typing`, `complete`, `error` (Retry), `stopped` (Stop in a bar: what has shown stays; before an answer came: Retry).
- **Actions:** *N related items* (a disclosure: `aria-expanded`, `aria-controls`), Helpful / Not helpful (`aria-pressed`; not sent anywhere; a thumbs down makes the next preview answer offer "Speak to an expert" first), Copy response (Copied for 1.8s; a failure says to select the text), Regenerate (the turns after it go, the question is asked again).
- **Related content rail:** the answer's catalog items as cards (Article, Case study, Theme), 1 / 2 / 3 / 4 a row (mobile / 600 / 900 / 1200px), scrolled with Previous / Next, rendered once near the window (IntersectionObserver, 100px margin, 12%).
- **Where next?:** up to 4 refinements (a fieldset with its legend); disabled while an answer is pending.
- **The bars:** while an answer is pending every Canvas bar on the page is busy (`conversation-canvas:busy`, `<html data-canvas-busy>` for bars still loading): the field waits and Stop (`conversation-canvas:stop`) replaces Submit.

## Topics and journeys

- **Topic:** the latest question that matches a topic pattern decides, else the earlier ones (latest first), else General. Order: banking, careers, investors, manufacturing, cloud.
- **Journey:** a topic's journey starts when its pattern matches the latest question: `banking-capabilities` (Overview, Forces shaping banking, Segments we serve, Where to start; 8 related items; Further reading; 4 refinements).
- **Refinements:** the journey's or the topic's, at most 4, without the question just asked.

## Placeholders (optional, English fallbacks in the code)

`canvasEmptyTitle`, `canvasStarter1`–`canvasStarter4`, `canvasLoadingStage1`–`canvasLoadingStage3`, `canvasLoading`, `canvasError`, `canvasStopped`, `canvasAnswerSource`, `canvasRelatedCount` (`{count} related items`), `canvasFeedback`, `canvasHelpful`, `canvasNotHelpful`, `canvasCopy`, `canvasCopied`, `canvasCopyFailed`, `canvasRegenerate`, `canvasRetry`, `canvasRailTitle`, `canvasRailPrevious`, `canvasRailNext`, `canvasTypeArticle`, `canvasTypeCaseStudy`, `canvasTypeTheme`, `canvasWhereNext`; in the bar: `canvasClear`, `canvasStop`, `canvasTooLong` (`{max}`).

## Data layer

Clicks are described with `data-cmp-interaction` (`canvas-starter`, `canvas-refinement`, `canvas-related`, `canvas-related-card`, `canvas-feedback` with `data-cmp-value` up / down, `canvas-copy`, `canvas-regenerate`) and captured centrally (`decorators/data-layer-decorator.js`); questions asked in the bars stay `cmp:search` with the term redacted. Answers and questions are never pushed.

## Known limitations

- The answers, journeys and catalog are **sample** data in the code; for production they need approved copy, ideally as authored sheets per site root.
- Answers are the curated journey and topic answers only: no AI service is called (the prototype's `POST /api/canvas`, its live / preview source labels and response contract are left out on purpose).
- The catalog paths are pages of `/language-master/en`; from another site root those links may not exist.
- The rail shows each item once (the specification's duplicated slides for fewer than 4 items would repeat links for screen readers).
- The bar following the footer (the specification's 500px trigger zone) is the existing Canvas journey (the footer Canvas docking).
