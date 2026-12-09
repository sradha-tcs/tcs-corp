# List Block: Data Not Shown in Universal Editor

**Project:** TCS Corporate website (AEM Edge Delivery Services, Universal Editor)
**Component:** List block (`blocks/list`), shared card rendering (`decorators/card-list-decorator.js`)
**Environments compared:** AEM author with Universal Editor, preview (`aem.page`), live (`aem.live`)
**Basis:** the code on branch `feature/tarun` (commit 8c2c4b3) and measurements on preview and live
**Date:** 9 December 2026
**Status:** Analysis. No code changed. Measurements on the author instance: Requires validation (no author access during the analysis)

## 1. Summary

- In Universal Editor (AEM author), parts of the List block's data are **missing or load late**, while the same pages show **complete data on preview and live**.
- The cause is **where the data comes from**, not a fault in the content. On preview and live, the List reads the site's **query index** and the **sheets** (metadata, Authors, taxonomy, redirects) from Edge Delivery. **None of these exist on the author instance.**
- On author, the List falls back to **opening each linked page** and reading what the author renders. That gives the page's own properties (title, description, image, tags), but **not the values from the metadata sheet** (author, eyebrow, reading time, card image). It is also **slow**, because every linked page is rendered by the author.
- Lists that need the index (**Child pages**, **Tagged pages**) show **no cards** on author.
- The behaviour matches the knowledge base ("Lists, Filter Lists, placeholders and taxonomy labels only resolve on preview, not on author"). It can be improved with author-only code paths (section 7).

## 2. Symptoms

| # | Symptom in Universal Editor | On preview and live |
|---|---|---|
| S1 | The Feature card shows **no author** (name, role, photo) | Author with photo shown |
| S2 | **Eyebrow, reading time and card image** set in the metadata sheet are missing; cards fall back to the page's own values (e.g. the page title with " \| TCS", the first image of the page) | Values from the metadata sheet shown |
| S3 | Lists with source **Child pages** or **Tagged pages** show **no cards**, only a note on where the pages appear | Cards shown |
| S4 | Lists with a **Fixed list** of pages appear **late** | Appear quickly |
| S5 | Tag labels can show as tag IDs; redirect targets are not applied | Labels from the taxonomy; redirects applied |

## 3. How the List gets its data

`blocks/list/list.js` (`decorate`) loads three things in parallel, then builds the cards:

1. **The query index** (`getPages`, `utils/query-index.js`): one JSON file per site root, e.g. `/language-master/en/query-index.json`, with every page's title, description, image, tags and the metadata-sheet columns (authorId, eyebrow, readingTime, cardImage, ...).
2. **The redirects sheet** (`loadRedirects`, `utils/redirects.js`).
3. **The Authors sheet** (`getAuthors`, `utils/data.js`), only when a Feature card shows an author.

After that:

4. **Pages the index does not have** (List Items of a Fixed list) are read **from the pages themselves** (`getPagesAt`, `rowOfDocument` in `utils/query-index.js`): the page HTML is fetched and its `<meta>` tags, title and first image are read.
5. **Tag labels** come from the taxonomy (`resolveTags`, `utils/taxonomy.js`).

The sheet addresses come from `localeSheetPath` (`utils/site.js`), which returns the **published** path (e.g. `/language-master/en/data/authors.json`) in every environment, including the author instance.

## 4. Root causes

| # | Cause | Effect | Evidence |
|---|---|---|---|
| R1 | **No query index on author.** The index is built by Edge Delivery from published pages; the author instance does not serve it | Step 1 fails on author. Child and Tagged lists have no pages (S3); Fixed lists fall back to step 4 (S4) | `getPages` returns an empty list on a failed request (`.catch(() => [])`); knowledge base `authoring.md` |
| R2 | **The bulk metadata sheet is applied only by Edge Delivery.** Values such as `author-id`, `eyebrow`, `reading-time`, `card-image` come from the metadata sheet (`/language-master/en/metadata`), and Edge Delivery adds them to the page head when it serves the page. The author instance renders pages without them | When the List reads a page on author (step 4), those `<meta>` tags are not there (S1, S2) | Example article `…/dummy-pages/insights/enabling-banking-innovation-resilience-core-modernisation`: `<meta name="author-id" content="psethi">` on preview; not in the page's own content; set in the metadata sheet row for that URL. There is no Author ID page property |
| R3 | **Sheets are requested at their published address on the author host.** The Authors, redirects and taxonomy sheets live in AEM at `/content/tcs-corp/<root>/…`; the published address does not exist on author | No author name or photo even when an author ID is known (S1); no redirects, no tag labels (S5) | `localeSheetPath` in `utils/site.js`; knowledge base `authoring.md`. On author: Requires validation |
| R4 | **Pages are read one by one, after the failed index request.** Each linked page is a full page request that the author renders server-side; the page requests start only after the index request has failed, and the tag labels after them | Fixed lists appear late (S4) | `blocks/list/list.js`: `getPagesAt(missing)` runs inside `render`, after the `loaded` promise |

## 5. Field by field: what the List shows in Universal Editor

| Card value | Source | Universal Editor | Preview / live |
|---|---|---|---|
| Title, description | Page properties (or the List Item) | Yes | Yes |
| Image | `card-image` (metadata sheet), else the page image | The page's first image (not `card-image`) | `card-image`, else the page image |
| Tags | Page tags | Yes (labels may show as IDs, R3) | Yes, with labels |
| Eyebrow, reading time, content type, dates | Metadata sheet (or the List Item for eyebrow) | Only if typed on the List Item | Yes |
| Author name, role, photo (Feature card) | `author-id` (metadata sheet) and the Authors sheet | No | Yes |
| Links to redirect targets | Redirects sheet | No | Yes |
| Child pages / Tagged pages | Query index | No cards (a note instead) | Yes |

## 6. Example: the curated home page

Page: `/language-master/en/curated-design-pages/home` (Universal Editor and preview).

| List | Source | On author |
|---|---|---|
| Transformation themes | Fixed list | Opens 4 linked pages |
| Insights & Opinions (Feature card) | Fixed list | Opens 17 linked pages; no author on the Feature card (R2, R3) |
| Related to Agentic AI | Tagged pages | No cards (R1) |
| Intelligence in Action | Child pages | No cards (R1) |
| Good evening, here's what's new | Child pages | No cards (R1) |

On author the page makes about 21 full page requests to the author instance for its Lists, each after a failed index request. On preview the same data comes from the query index: 4 index requests of up to 1,000 rows took about 80ms in total, the taxonomy about 15ms, the Authors sheet about 5ms and the redirects sheet about 600ms (measured 9 December 2026). Timings on the author instance: Requires validation.

## 7. Options

| # | Option | Effect | Effort | Notes |
|---|---|---|---|---|
| O1 | **Document and accept** (no code) | Authors check Lists, authors and sheet values on preview (`aem.page`) | None | Current documented behaviour; add it to the List README and the authoring guide |
| O2 | **Skip the query index on author** and start reading the linked pages at once | Saves the wait for the failed request | Small | Fixed lists only |
| O3 | **Read only the page head** (stop after `</head>`), as the header and footer code already does | Less data per page; the author still renders each page | Small | |
| O4 | **Read page properties as data instead of full pages** (the author's JSON page data) | Much faster: no page rendering | Medium | Requires validation on the author first |
| O5 | **Load the metadata sheet and the Authors sheet from their author paths** and apply the matching metadata rows to the pages read on author, as Edge Delivery does | Author, eyebrow, reading time and card image also in Universal Editor (S1, S2) | Medium | Same for redirects and taxonomy (S5); needs validation on the author and a decision-log entry |
| O6 | **Load linked pages only when the List scrolls into view** | Lists lower on the page don't hold up the rest | Small to medium | |
| O7 | **A data source for Child and Tagged pages on author** (e.g. AEM's page listing) | Cards for those sources in Universal Editor (S3) | Large | Separate design and validation |

## 8. Recommendation

1. **Now:** O1, documenting the behaviour for authors.
2. **Next:** O2 and O3 (small, low risk), then O5 once it can be validated on the author instance, because it fixes the most visible gap (S1, S2).
3. **Later, if needed:** O4 and O6 for speed; O7 only if authors must see Child and Tagged lists in Universal Editor.

## 9. Constraints and open points

- The analysis could not be verified on the author instance: access was not available (the Adobe credentials option was off). R3 and the author timings are marked "Requires validation".
- Any change must keep preview and live unchanged: the author-only paths run only when the page is opened on the author instance.
- A change to how Lists read data on author is a design decision: it needs a decision-log entry (Proposed until approved).
