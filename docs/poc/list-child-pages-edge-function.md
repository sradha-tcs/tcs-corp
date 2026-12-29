# POC: List Child pages with an Edge Function (AI crawler visibility)

| | |
|---|---|
| Date | 29 December 2026 |
| Branch | `feature/childListpoc` (commits `0997bb5`, `c1eb016`, `12857ef`; not merged, no PR) |
| Decision | KB-D-123 (Proposed), [decision log](../handover/knowledge-base/decision-log.md) |
| Test page | `/language-master/en/block-library/list/list-child-pages-ef-poc` |

## 1. Problem

The List block's **Child pages** variation builds its cards in the browser. The page HTML that Edge Delivery sends contains only the List's settings (source, parent path, depth, ...); the JavaScript then reads the query index and draws the cards.

AI crawlers (GPTBot, ClaudeBot, PerplexityBot) don't run JavaScript. On the test page they received:

- the page title and headings,
- the List's settings as plain text (`source parent`, `parentPath ...`, `childDepth 3`, ...),
- **no cards**: no titles, descriptions, images or links of the child pages.

## 2. Goal

Make the child pages of a Child pages List part of the HTML a crawler receives, without changing what visitors see.

## 3. What was built

The POC has two parts: changes in this repository (the site) and an Edge Function in the separate edge function repository.

### 3.1 Site repository (`feature/childListpoc`)

| Change | Files | What it does |
|---|---|---|
| Child pages API URL field | `blocks/list/_list.json`, `component-models.json` | New List field `childPagesApi` (shown for Child pages). Accepts an `https://` URL, a site path (`/api/...`) or, for local testing only, `http://localhost` / `http://127.0.0.1`. |
| API call | `blocks/list/list.js`, `blocks/list/list-data.js`, `utils/query-index.js` | When the field is set, the List calls `GET {URL}?parent={parent path}&depth={child depth}` and renders the returned rows with the existing card code. No query index fallback: if the API fails, the List shows its empty state. |
| Remove the edge HTML | `scripts/scripts.js` (`decorateMain`) | Removes `[data-edge-prerender]` before the page is shown, so visitors see only the List's own cards. |
| Tests and docs | `test/list/*.test.mjs`, `blocks/list/README.md`, `utils/README.md`, `AGENTS.md`, decision log | `npm run lint`: 0 errors. `npm test`: 806 of 806 pass. |

### 3.2 Edge Function repository (Fastly Compute)

| File | What it does |
|---|---|
| `src/index.js` | Sits in front of the site. Page requests: fetches the page from Edge Delivery and adds the child pages. `/api/child-pages`: returns the child pages as JSON. Everything else: passed through. |
| `src/lib/child-pages.js` | Reads the query index (the review root's own index, else `/query-index.json`), 1,000 rows per request, cached 300 seconds, and returns the rows below a parent page up to the depth. |
| `src/lib/list-prerender.js` | Finds every List block with Source = Child pages in the page HTML, reads its settings, builds the cards (hide-in-nav removed, order, maximum) and inserts them as plain HTML after the block. |
| `fastly.toml` | Backend `origin` = `main--tcs-corp--sradha-tcs.aem.live`. |

HTML added after each Child pages List:

```html
<div data-edge-prerender="list"><ul>
  <li><a href="/language-master/en/dummy-pages/insights/ai-agents-for-customer-service">
    <img src="..." alt="" loading="lazy">
    <h3>AI agents for customer service | TCS</h3>
    <p>People and AI agents resolving customer requests together.</p>
  </a></li>
  ...
</ul></div>
```

## 4. Flow

### 4.1 Before the POC

```
Browser / crawler ──► Edge Delivery ──► HTML with List settings only
Browser:  runs list.js ──► loads query index ──► draws cards        (visitor sees cards)
Crawler:  does not run JavaScript                                     (crawler sees settings text)
```

### 4.2 With the Edge Function

```mermaid
sequenceDiagram
  participant C as Visitor or crawler
  participant E as Edge Function
  participant O as Edge Delivery (aem.live)
  C->>E: GET /page
  E->>O: GET /page
  O-->>E: Page HTML (List settings only)
  E->>E: Find Child pages Lists, read parent and depth
  E->>O: GET query-index.json (cached 300 s)
  O-->>E: Index rows
  E->>E: Build cards, insert <div data-edge-prerender>
  E-->>C: Page HTML with the cards
  Note over C: Crawler: reads the cards in the HTML (done)
  Note over C: Browser: scripts.js removes data-edge-prerender,<br/>list.js draws the cards as before
```

Step by step:

1. A visitor or a crawler requests a page on the site's domain.
2. The Edge Function fetches the same page from Edge Delivery.
3. It looks for List blocks whose Source is Child pages and reads their Parent page, Child depth, Order by, Sort order and Maximum items.
4. It reads the query index (cached at the edge) and keeps the pages below the parent, up to the depth, without hide-in-nav pages, sorted and limited as the List does.
5. It inserts the cards (link, title, description, image) as plain HTML after the List block and returns the page. The response header `x-list-prerender` tells how many Lists were filled.
6. **Crawler:** reads the cards directly from the HTML. Nothing else is needed.
7. **Browser:** `scripts.js` removes the inserted HTML before the page is shown; the List block then draws its cards as before (from the Child pages API URL if set, else from the query index). Visitors see no duplicate.

Every visitor gets the same HTML; there is no user-agent check (no cloaking).

### 4.3 Child pages API (optional)

`GET /api/child-pages?parent=/language-master/en/dummy-pages/insights&depth=3` returns:

```json
{ "total": 10, "parent": "/language-master/en/dummy-pages/insights", "depth": 3, "data": [ { "path": "...", "title": "...", "description": "...", "image": "..." } ] }
```

The List uses it when an author sets the Child pages API URL. With the prerender in place, the API is optional for crawlers; it only changes where the browser gets its data.

## 5. Configuration

| Where | What to do |
|---|---|
| Edge repo | Add `src/index.js`, `src/lib/child-pages.js`, `src/lib/list-prerender.js`; set backend `origin` to the Edge Delivery host in `fastly.toml` and in the deployed service. |
| Edge repo, go-live | Change `ORIGIN` and the backend to the production host. |
| CDN | Route the site's production domain (page requests) through the Edge Function. |
| Site repo | Deploy `scripts/scripts.js` before or with the Edge Function, else visitors see a plain list below each List. |
| Universal Editor | Child pages List: Parent page, Child depth as today. **Child pages API URL**: empty, or `/api/child-pages` on the same domain. Never `127.0.0.1` on a published page. |

## 6. Testing and results

| Test | Result |
|---|---|
| List calls the API from the author page (`?ref=feature-childlistpoc`, API on `127.0.0.1:7676`) | Works: the List called `child-pages?parent=...&depth=...` and showed the cards (confirmed by the user). |
| Edge HTML, local test, GPTBot user agent | 200, `x-list-prerender: 1`, 10 cards with link, title, description and image. |
| Same page in a browser through the edge | `[data-edge-prerender]` removed (0 left), List shows the same 10 cards in the same order. |
| Live site and branch preview (no edge) | GPTBot, ClaudeBot, PerplexityBot: 200, `noindex, nofollow`, 0 cards, settings text visible. |
| Site checks | `npm run lint` 0 errors, `npm test` 806/806 pass. |

Crawler readiness score (own 10-point checklist, 10 points each, GPTBot without JavaScript):

| Check | Live site | Through edge |
|---|---|---|
| Reachable (200) | Pass | Pass |
| Indexable (no noindex, robots.txt allows) | Fail | Fail |
| Title and headings | Pass | Pass |
| Meta description | Fail | Fail |
| Child page titles in HTML | Fail | Pass |
| Crawlable links to child pages | Fail | Pass |
| Child page descriptions | Fail | Pass |
| Card images with alt text | Fail | Fail |
| No block settings text in content | Fail | Fail |
| No local / private URLs | Fail | Fail |
| **Score** | **20/100** | **50/100** |

Reasons for the remaining fails: aem.live / aem.page send `noindex, nofollow` and a robots.txt with `Disallow: /` (expected on these domains); the test page has no description; the child pages have no image alt text; the List's settings stay in the HTML because list.js needs them; the Child pages API URL holds `127.0.0.1`. With the production domain and the three authoring fixes, about 90/100 is expected.

## 7. Limitations

- The Edge Function isn't routed in front of the live site or the branch preview yet; those URLs still return HTML without cards.
- Production response headers and crawler behaviour aren't verified.
- Not covered by the edge: redirects of `/{locale}/redirects.json` on card links, Lists inside fragments (`.plain.html`), Tagged pages and Fixed sources, the Filter List.
- The edge code repeats List rules (fields, defaults, card columns); changes to the List must be made in both places.
- New child pages appear in the edge HTML within the cache time (300 seconds).

## 8. Next steps

1. Route the production domain through the Edge Function.
2. Deploy `scripts/scripts.js` from `feature/childListpoc` (PR, review, merge).
3. Clear the `127.0.0.1` Child pages API URL on the test page.
4. Allow crawlers on the production domain (robots.txt, no `noindex`).
5. Test the production URL with GPTBot, ClaudeBot and PerplexityBot and check the headers (`x-list-prerender`, `x-robots-tag`).

## 9. Conclusion

The current POC successfully demonstrates that the Edge Function can generate HTML containing all 10 List cards, making them accessible to AI crawlers without executing JavaScript. However, the main limitation is that the Edge Function is not yet integrated with the live AEM EDS website or branch preview, so crawlers accessing those URLs still receive HTML without the cards. Additionally, the List configuration exposes the local API URL (127.0.0.1), which needs to be removed, and the aem.live and aem.page preview domains return noindex, nofollow directives. The POC also lacks validation of the actual production response headers and crawler behavior. To complete the implementation, the Edge Function must be routed through the production domain, ensuring that the pre-rendered cards are included in the initial HTML response and that indexing directives permit crawler access. This must then be verified through production-level testing with GPTBot, ClaudeBot, and PerplexityBot.
