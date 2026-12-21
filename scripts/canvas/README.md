# Canvas answers page

The search capability of the Conversation Canvas (blocks/conversation-canvas): a question asked in any Canvas bar opens the answers page, which answers it as a conversation. There is **no AI model yet**: a dummy model answers from `data/canvas-answers.json`, and the related content is the site's own pages (the query index). A code page, `canvas.html` at the root of the code (like `404.html`), outside the content tree. Proposed in KB-D-095 (docs/handover/knowledge-base/decision-log.md).

## How it works

1. A visitor asks a question in a Canvas bar (header, floating, a section, the footer, or a quick action). The bar announces it with the cancelable `conversation-canvas:search` event (`detail.query`). Nothing handles it on a content page, so the bar opens the block's authored **Search page** with `?q=` when one is set, else the answers page: `/canvas.html?prompt=<question>&from=<page path>`.
2. `canvas.html` declares the page it was opened from (`<meta name="context-path">`, from `?from=`, else the same-site referrer). `utils/site.js` `pagePath()` returns it, so the locale or review root, the header and footer (inherited Navigation / Footer, `utils/inherited-metadata.js`), the placeholders and the query index are that page's.
3. `canvas-page.js` asks the `?prompt=` question once (it is removed from the URL; a question from another page starts a new conversation) and answers every later question asked in the page's bars (it handles their `conversation-canvas:search` events). The conversation is kept in sessionStorage (`tcs.canvas.conversation.v2`, the last 20 turns) for reloads.
4. An answer: `canvas-model.js` `askModel` (a connected model, else the dummy), then `relatedPages` finds up to 4 site pages for it; the answer streams in word by word. While it is pending every bar shows **Stop** (`conversation-canvas:busy`, `conversation-canvas:stop`).

## Connecting an AI model

No change to these files is needed: a page integration (e.g. in `scripts/delayed.js`, or a script of its own) answers the `conversation-canvas:answer` event:

```js
document.addEventListener('conversation-canvas:answer', (event) => {
  const { messages, signal } = event.detail; // [{ role: 'user' | 'assistant', content }], the question last
  event.detail.respondWith(fetch('/your/model/endpoint', {
    method: 'POST', body: JSON.stringify({ messages }), signal,
  }).then((r) => r.json())); // { answer: Markdown, keywords?: string[], refinements?: string[] }
});
```

`answer` is Markdown (paragraphs, `##` headings, `-` / `1.` lists, `**bold**`, `*emphasis*`, `[links](/path)`), rendered with `textContent` only (no HTML from the model). `keywords` help find the related site pages; `refinements` are the Where next? questions (up to 4). Stop aborts `signal`. Without an integration the dummy model answers. Connecting a model needs a decision log entry (integration, privacy: the questions leave the browser) and the source label (Local preview) changed.

## Files

| File | Purpose |
| --- | --- |
| `/canvas.html` | The page: head (CSP, robots noindex, `hide-footer`: no footer, the context script), header, `main` with one section holding `#canvas-conversation` |
| `canvas-page.js` | The conversation: turns, thinking, streaming, actions, related list, More from TCS cards, Where next?, New conversation, storage, the bars' events |
| `canvas-model.js` | `askModel` (a connected model through `conversation-canvas:answer`, else the dummy), `loadAnswers` |
| `canvas-response.js` | Pure, unit tested: `composeAnswer` (a topic's answer composed for the question: one intro, one heading, a random 3 to 6 of its points in a random order, one closing, the preview note), `subjectOf`, `validatePrompt` (empty, too long, or `unclear`: `isMeaningful`, a single letter, only digits or punctuation, one character repeated), `contextMessages`, `detectTopic`, `refinementsFor`, `answerFor` (the dummy model), `relatedPages`, `pageImage`, `wordsOf`, `revealTiming` |
| `canvas-markdown.js` | `parseMarkdown` / `parseInline` (pure, tested), `renderMarkdown` (DOM, `textContent` only, safe links), `wrapWords` |
| `canvas-config.js` | Shared values (storage key, the page and its parameters, durations, limits) |
| `data/canvas-answers.json` | **Dummy** answers: empty title, starters, expert prompt, preview note, topic order (the industries before the general topics), 26 topics (label, pattern, keywords, intros, headings, points, closings, refinements): banking, insurance, retail, manufacturing, healthcare, telecom, energy, travel, public services, sustainability, cyber security, customer experience, future of work, supply chain, industry, cloud, AI, data, innovation, partners, careers, investors, about TCS, an expert, a roadmap and the general answer (which names the question) |
| `/styles/canvas.css` | The page's styles |
| `/test/canvas/canvas-response.test.mjs` | Unit tests (`npm test`) |

## The page

- **Empty state** (opened without a question, or after New conversation): "What would you like to explore?" and the four starters as pills.
- **Turn:** the question in quotes at the right (italic semibold Heading 2; h1 for the first turn, h2 after), the answer status (*Local preview*: a twinkling sparkles icon while the answer is generating, a database icon after), then the answer streaming in word by word (Body at line height 1.5; none for reduced motion), the actions, the related website content, More from TCS and Where next?; a failed answer says so (error colour) with Retry, a stopped one says *Response stopped*. Each list item's bullet (or number) shows with its first word, so a list builds up in step with the text (`canvas-item-shown`).
- **Generating:** while an answer is pending a blue and yellow glow turns round the window's edges (`body.canvas-page-generating`, 12s; still for reduced motion).
- **Layout** (after the Canvas reference stylesheet, on the site tokens): a 700px column inside the page gutter (the More from TCS cards wider, four columns from 1024px), turns 7rem apart (4.5rem on phones), 40px action controls on the light grey surface, the design's Pill (`.tag.tag-filter`) for Where next? and the starters.
- **Actions:** *N related items* (book icon; a disclosure, `aria-expanded` / `aria-controls`, opening the related list), Helpful / Not helpful (one pill, `aria-pressed`; nothing is sent; a thumbs down makes the next answer offer "Speak to an expert" first), Copy response, Regenerate response. A status for screen readers announces generating, ready, stopped, copied and feedback.
- **Related website content:** the first 4 pages as a list between two lines, each with an arrow in a circle; on hover and keyboard focus the row turns grey and its arrow turns diagonal (up right).
- **More from TCS:** a carousel of up to 8 pages (the list's and more), rising in when it comes into view; it scrolls sideways (snapping to the cards, four in view from 1024px), and Previous and Next (white; the one last clicked blue) show while the mouse is over the carousel or an arrow has keyboard focus and hide when it leaves (always shown on touch screens, which have no hover), one card at a time, each hidden where there is nothing more to see. The cards: image (16:9), meta (eyebrow / category / content type | reading time), title (3 lines), description (3 lines); a page without an image of its own is a text card (meta and title on a soft blue panel). Hover and focus: the title underlined in blue.
- **Where next?:** up to 4 follow-up questions as outlined pills at the right; on hover and keyboard focus the Canvas glow (blue and yellow comets) turns round the pill; disabled while an answer is pending.
- **New conversation** sits in the header between the logos (its label hidden below 641px, the plus icon keeps the name); it stops an answer and empties the conversation.
- **The bar:** "Ask a follow-up" (no rotating prompts), opaque white here, the note "AI responses may be incomplete." above it, Stop while an answer is pending; the answer fades out behind it (white from the bar down). No footer: the conversation ends with the bar.

## Placeholders (optional, English fallbacks in the code)

`canvasEmptyTitle`, `canvasStarter1`–`canvasStarter4`, `canvasSource`, `canvasGenerating`, `canvasAnswered`, `canvasError`, `canvasStopped`, `canvasRetry`, `canvasRelatedCount` (`{count} related items`), `canvasRelatedTitle`, `canvasMoreFrom`, `canvasPrevious`, `canvasNext`, `canvasWhereNext`, `canvasFeedback`, `canvasHelpful`, `canvasNotHelpful`, `canvasThanks`, `canvasCopy`, `canvasCopied`, `canvasCopyFailed`, `canvasRegenerate`, `canvasNewConversation`; in the bar: `canvasFollowUp`, `canvasDisclaimer`, `canvasStop`, `canvasPromptUnclear`.

## Data layer

Clicks are described with `data-cmp-interaction` (`canvas-starter`, `canvas-refinement`, `canvas-related-toggle`, `canvas-related`, `canvas-related-card`, `canvas-feedback` with `data-cmp-value` up / down, `canvas-copy`, `canvas-regenerate`, `canvas-new-conversation`) and captured centrally (`decorators/data-layer-decorator.js`); questions asked in the bars stay `cmp:search` with the term redacted. Answers and questions are never pushed.

## Known limitations

- The answers are **dummy** copy in `data/canvas-answers.json` (26 topics, composed at random from each topic's intros, headings, points and closings), not approved content; every answer ends with "This is a local preview…". A question is matched to a topic by words (patterns), not by meaning; a question outside the topics gets the general answer, which names it.
- The related pages are matched by words (title, tags, description), not by meaning; pages without metadata (eyebrow, reading time, card image) show less on their cards.
- The answers page is a code page: `canvas.html` is served from the code (aem.page / aem.live), not authored, and isn't in the query index or the sitemap (robots noindex).
- An authored **Search page** on a Canvas still wins over the answers page (`?q=`).
