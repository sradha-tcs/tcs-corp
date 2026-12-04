# Templates

Code for the **Site Global Templates** (`/content/tcs-corp/site-global-templates/`): AEM pages
that authors copy to create pages of a kind (home, press release, blog, article, ...). The
template pages are excluded from publishing in `paths.json`.

A page's **Page Type** selects its template: the `sheet-page-type` column of the locale's metadata
sheet (e.g. `/en/newsroom/**` → `press-release`), which overrides the Page Type page property
(`page-type`), else that property (`utils/sheet-metadata.js`). A sheet column must not be named
`page-type`: Edge Delivery lets the page's own value of the same name win. The value is added as a body class, and when it's in `TEMPLATES`
(`scripts/scripts.js`), `templates/{name}/{name}.js` and `.css` are loaded eagerly. The
template's default export gets `main` before it's decorated, so it can add structure.

| Template | Page Type | Adds |
|---|---|---|
| `home/` | `home` | Layout styles only (the first section meets the header; the opening hero fills the first screen with its content clear of the header Conversation Canvas row (not in Universal Editor, whose frame can be as high as the page: there the hero keeps its own height); on screens under 640px high its title is one display size smaller and its gaps tighter) |
| `article/` | `article` | A Page Header from the page metadata (unless authored); "About the author" from the Authors data sheet (`author-id`; a card with `--border-width-100` / `--color-border-default` and `--radius-image` corners, its heading `--heading-font-size-s` with the design's Heading 5 tracking, -0.01em, KB-D-087); schema.org Article JSON-LD (`decorators/structured-data-decorator.js`, loaded on its own) |
| `blog/` | `blog` | The article structure and styles; BlogPosting JSON-LD |
| `press-release/` | `press-release` | A Page Header (unless authored). The media contacts are the Media Contacts block (`blocks/media-contacts`), authored on the page (KB-D-054); NewsArticle JSON-LD |

## Adding a template

1. Create the template page under Site Global Templates in AEM (the page name is the Page Type,
   e.g. `case-study`).
2. Add `templates/case-study/case-study.js` (default export `decorate(main)`) and
   `case-study.css`; scope selectors to the content the template adds or to `body.case-study`.
3. Add the name to `TEMPLATES` in `scripts/scripts.js` and as an option of Page Type in
   `models/_page.json`, then run `npm run build:json`.
4. Build added content with decorators (`decorators/template-decorator.js`
   `ensurePageHeader`, `appendLoadedSection`) and data from utils; keep LCP content authored,
   and load sheet data without blocking (`appendLoadedSection`).
