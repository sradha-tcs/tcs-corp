# Prompt: the Header's hamburger menu (mobile and tablet) from the query index

Copy everything below the line into a new chat to build (or rebuild) the Header block's
hamburger menu: the circular menu button and the full-screen drawer shown below 1024px, with
its pages read from `query-index.json`, its styles, and a shared **menu drawer decorator** that
produces the drawer's markup. It describes the menu as built on the branch `harsha`
(December 2026) and the improvements to make while rebuilding it (section 11).

---

## 1. Goal

On mobile and tablet, the Header shows a round **menu button** to the right of the TCS and TATA
logos. It opens a **full-screen drawer** below the logo bar with the site's pages in three levels:

- **L1** pages as accordions (the label links to the page, the chevron opens its L2 pages);
- **L2** pages as links, or, when they have child pages, as drill-down buttons;
- **L3** pages in a panel that replaces the main view, with **Back to {L1 title}**;
- an **AI search** field at the bottom.

The pages come from the **query index**, not from authored links: a new page appears in the menu
once it's published and indexed. Build the drawer's markup in a shared decorator,
`decorators/menu-drawer-decorator.js`, which `blocks/header/header.js` calls.

Work on the branch I name (or a new feature branch), never on `main`. Don't open a pull request,
push or merge unless I ask. Ask me before every commit and push.

## 2. Inputs

| Input | Value |
|---|---|
| Design (Figma) | TCS Designs, Mobile navigation: drawer 2957-18746, page order 2963-3302 / 5007-1364, L3 list 5007-1384, the circular menu toggle (FloatingPromptBar menu toggle, 59px; Circle Menu icons). Ask me for the file link and read the frames (structure, screenshot, variables) before writing CSS. If Figma refuses access (403), stop and tell me: the file must be shared with the account of the Figma token in Settings → Agent permissions |
| Breakpoints (KB-D-088) | Mobile up to 640px, tablet 641px to 1023px, desktop from 1024px. The menu button and drawer exist only below 1024px. If I give other device widths, use mine everywhere (CSS, `matchMedia`, the README) |
| Menu settings (Header dialog, Content tab, Menu group) | **Menu root path** (`menuRootPath`, a page: the parent of the L1 pages) and **Menu depth** (`menuDepth`, 1 to 3, default 3) |
| Test pages | A page of each root: a locale (`/en/...`), the review roots `/language-master/en/...`, `/language-masters/en/...` and `/design-block-master/en/...` |

## 3. Read first (in this order)

1. `docs/handover/knowledge-base/README.md` and `agent-guidelines.md`; `blocks.md`,
   `accessibility.md`, `content-architecture.md` (the review roots and the indexes).
2. `AGENTS.md`: **Header** (keep `header .nav-wrapper`, `#nav`, `nav[data-expanded]`,
   `--nav-height`), **Floating Canvas** (no Canvas logic in `header.js`; the header announces
   its menu with `header:menu`), **Site structure and site data** (the query index), the shared
   code rules (decorators may import utils; utils never import decorators), performance
   (no layout reads while decorating), accessibility (modal menus make the page inert).
3. `blocks/header/README.md` (the drawer, the logo theme, Header over the first block),
   `blocks/header/_header.json`, `blocks/header/header.js`, `header.css`, `header-theme.js`.
4. `utils/query-index.js`, `utils/menu-order.js`, `utils/site.js` (`getLocale`, `indexRoot`,
   `REVIEW_ROOTS`), `utils/urls.js` (`toSitePath`), `utils/placeholders.js`, `utils/ids.js`,
   `helix-query.yaml`; `decorators/README.md`, `utils/README.md`.
5. Tests: `test/site/page-tree.test.mjs`, `test/utils/menu-order.test.mjs`,
   `test/header/*.test.mjs`.
6. `docs/handover/knowledge-base/decision-log.md` (KB-D-087, KB-D-088, KB-D-117).

Code wins over documentation: record any difference you find.

## 4. How the data reaches the menu

```
publish ─► Edge Delivery indexes the page (helix-query.yaml) ─► /query-index.json (or {root}/query-index.json)
                                                                       │
menu button: first hover / touch / focus ─► getPages()  (utils/query-index.js, cached per page view)
                                                                       │ rows of the current site
                                     pageTree(rows, root, depth)  (utils/query-index.js, pure)
                                                                       │ + hide-in-nav filter, sortMenuChildren
                                     buildMenuDrawer(drawer, tree, …)  (decorators/menu-drawer-decorator.js)
                                                                       │
                                     the drawer's DOM (section 7), styled by blocks/header/header.css
```

### 4.1 Which index

- **`helix-query.yaml`** defines the indexes. The locales share **`/query-index.json`**. Each
  review root has its own: `/language-master/en/query-index.json`,
  `/language-masters/en/query-index.json` and `/design-block-master/en/query-index.json`.
  References, error pages, data, nav / footer, block libraries, templates, fragments and modals
  are excluded.
- **`indexRoot()`** (`utils/site.js`) gives the current page's root (`/en`, `/de-de`,
  `/language-masters/en`, …). **`indexUrlOf(root)`** (`utils/query-index.js`) turns it into the
  index URL.
- Columns the menu reads: **`path`** (the published path, e.g. `/en/what-we-do/services`),
  **`title`** (`og:title`, overridden by the metadata sheet's `meta-title`, `sheetOverrides`) and
  **`hideInNav`** (the `hide-in-nav` metadata: `yes` / `true` leaves the page out).

### 4.2 Loading it (reuse, don't re-implement)

Use **`getPages()`** from `utils/query-index.js`. It already does all of this:

- requests `{index}?offset=0&limit=1000`; if `total` is larger, the remaining pages
  (`remainingOffsets`) are requested **in parallel**;
- falls back to `/query-index.json` when a review root's own index doesn't exist yet;
- caches the rows **once per page view** (one request for the header, the List, the Filter List and
  the Canvas menu together);
- returns only the rows of the current root (`path === root` or `startsWith(root + '/')`);
- returns `[]` when the index isn't available, for example **in Universal Editor** (the AEM author
  has no query index): the drawer then shows only the search, never an error.

Never call `fetch('/query-index.json')` in the block or the decorator.

### 4.3 Building the tree

Use **`pageTree(rows, root, depth)`** (or `getPageTree(root, depth)`) from `utils/query-index.js`,
which is pure and unit tested. Today `header.js` has a copy of it (`loadMenuTree`): replace it.

- **The root:** `menuSettings(props)`. The authored **Menu root path** (an AEM path converted with
  `toSitePath`, e.g. `/content/tcs-corp/us/en.html` → `/en`). Without one:
  - on a curated design page, the path up to `/curated-design-pages`;
  - else the locale root (`getLocale().root`), else `/`.
- **The depth:** `Math.max(1, parseInt(menuDepth, 10) || 3)`, at most 3.
- **The levels:** the path segments below the root (L1 = 1 segment, …). A page whose parent page
  isn't in the index is left out. Without a title, the last segment with `-` as spaces.
- **Filter (new):** leave out rows whose `hideInNav` is `yes`, `true` or `1`, before building the
  tree, so their child pages go too. That's the same rule as `scripts/canvas/canvas-response.js`
  and the List block. Put the check in the util (e.g. `pageTree(rows, root, depth, { hidden })`, or
  a `visibleInNav(row)` helper) and unit test it.
- **The order:** `sortMenuChildren(children, level)` from `utils/menu-order.js`, the same order as
  the Conversation Canvas menu.
  - **L1:** What we do, Who We are, Insights, Careers, News & Events, Investors.
  - **L2:** Industries, Services, Products & Platforms, Customers, Partnerships, Research &
    Innovation.
  - Every other page follows A to Z.

### 4.4 When it loads (performance)

The drawer is in the DOM from the start (hidden, so `aria-controls` points at it), but its menu is
built only **on the first sign of intent**: the button's `pointerenter`, `pointerdown` or `focus`
(each `{ once: true, passive: true }`), and at the latest on the first click (`await buildMenu()`
before opening). Build it **once** and keep the promise. Never load the index or create the nodes
while the page loads: the header loads in the lazy phase and the menu isn't shown on desktop.

## 5. The menu drawer decorator (`decorators/menu-drawer-decorator.js`)

There's no menu decorator yet: create one with one purpose (the drawer's markup and its
interaction), so the header and later the Conversation Canvas menu can share it. It may import
utils and other decorators; utils never import it.

```js
/**
 * The mobile / tablet menu drawer: L1 accordions with their L2 pages, an L3 panel, an optional
 * bottom slot (the header's AI search). Pure DOM, no layout reads.
 * @param {Element} drawer the empty, hidden drawer element (it has an id)
 * @param {Object} tree the root node of pageTree (children: L1 pages)
 * @param {{ t: Function, currentPath: string, footer?: Element }} options
 * @returns {{ showMain: Function }} showMain({ restoreFocus }) returns to the L1 view
 */
export function buildMenuDrawer(drawer, tree, { t, currentPath, footer }) { … }

/** a link to a menu page, aria-current="page" for the current page */
export function menuLink(node, currentPath, className) { … }
```

**What it does:**

- builds the DOM of section 7 (ids from the drawer's id: `{id}-l1-{n}`, `{id}-l3`);
- **accordions:** one open at a time. The chevron button has `aria-expanded` and `aria-controls`,
  and clicking the row (not on a link or button) toggles it. Only an L1 page with children gets a
  chevron;
- **drill-down:** an L2 page with children opens the L3 panel. The panel has **Back to {L1 title}**,
  which gets the focus; the drill button has `aria-expanded="true"`; the drawer scrolls to the top;
  the main view is hidden. Back returns to the main view, keeps the accordion open and focuses the
  drill button again;
- `showMain()` for the header to call when the menu closes;
- marks the current page (`aria-current="page"`, paths compared without `.html` and the trailing
  slash).

**What it doesn't do:** it doesn't load the index, open or close the drawer, add the search, or
know about the header. The header passes the tree, the placeholders and the search as `footer`.

Register it in `decorators/README.md`, and add unit tests for its pure parts (e.g. the current
path comparison) in `test/decorators/` or `test/header/`.

## 6. The Header block's part (`blocks/header/header.js`)

- **The button:**
  - a `<button type="button" class="header-menu-toggle">`;
  - `aria-label` = placeholder `mainNavigation` ("Main navigation");
  - `aria-expanded="false"` and `aria-controls` = the drawer's id;
  - in `.header-bar` after the logos.
- **The drawer:**
  - `<div class="header-menu-drawer" id="header-menu-{uuid}" hidden>`, after the bar;
  - once the header is mounted (`decorateSiteHeader`), moved into `header .nav-wrapper`, so it
    stays when the nav fragment's block moves.
- **Opening and closing** (`setMenuOpen(open)`):
  - sets `aria-expanded` and the drawer's `hidden`;
  - `body.nav-menu-open` stops the page scrolling;
  - `inert` on `body > main` and `body > footer` (a modal menu);
  - dispatches `header:menu` with `detail.open`: the Canvas journey hides, and the logo theme turns
    light;
  - on close, calls `showMain()`.
- **Closing triggers:**
  - the button again;
  - **Escape** (focus back to the button);
  - focus moving out of the header (`focusin`);
  - the window reaching desktop (`matchMedia('(min-width: 1024px)')`).
- **Bottom search** (`buildMobileSearch(t)`), passed to the decorator as `footer`:
  - a `role="search"` form with a visually hidden label (`headerSearchLabel`), the input
    (`headerSearchPlaceholder`, 16px so iOS doesn't zoom), a mic button (`searchByVoice`,
    `aria-disabled="true"`: not built yet) and a submit button (`submitSearch`, disabled while
    empty);
  - on submit, today `/search?q=…`. Ask me whether it should hand over to the Conversation Canvas
    instead (`conversation-canvas:search`, the answers page `canvas.html`, AGENTS.md).
- **Not here:** no Canvas logic, no layout reads while decorating. The logo theme
  (`setupDynamicLogoTheme`) measures in an animation frame and listens to `header:menu`.

## 7. The drawer's DOM (contract for the CSS)

```html
<div class="header-menu-drawer" id="header-menu-…" hidden>
  <div class="header-drawer-content">
    <div class="header-drawer-main">
      <div class="header-accordion-list">
        <div class="header-accordion-item [is-open]">
          <div class="header-accordion-header">
            <a class="header-accordion-label" href="/en/what-we-do">What we do</a>
            <button type="button" class="header-accordion-toggle" aria-expanded="false"
                    aria-controls="header-menu-…-l1-1" aria-label="What we do submenu">
              <span class="header-accordion-chevron"></span>
            </button>
          </div>
          <ul class="header-accordion-submenu" id="header-menu-…-l1-1" hidden>
            <li><button type="button" class="header-submenu-drill" aria-expanded="false" aria-controls="header-menu-…-l3">
                  <span class="header-submenu-drill-label">Industries</span><span class="header-submenu-drill-icon"></span></button></li>
            <li><a class="header-submenu-link" href="/en/what-we-do/customers">Customers</a></li>
          </ul>
        </div>
      </div>
      <div class="header-mobile-search"><form class="header-search-form" role="search">…</form></div>
    </div>
    <div class="header-l3-panel" id="header-menu-…-l3" hidden>
      <button type="button" class="header-l3-back">Back to What we do</button>
      <ul class="header-l3-list" aria-label="Industries"><li><a class="header-l3-link" href="…">Banking</a></li></ul>
    </div>
  </div>
</div>
```

Keep these class names: `header.css`, the logo theme (`.header-menu-toggle[aria-expanded]`) and
the header layout rules rely on them.

## 8. Styles (`blocks/header/header.css`)

All drawer rules sit inside `@media (width < 1024px)`. From 1024px, the button and the drawer are
`display: none`. Scope every rule to `.header-menu-drawer`, because the drawer is moved out of the
block into `.nav-wrapper`. Use the semantic tokens, rem units and the Figma values:

| Part | Values |
|---|---|
| Menu button | 3.6875rem (59px) circle, `--color-bg-brand`, `backdrop-filter: blur(0.8563rem)`, no border; the 1rem menu icon (three lines), the 1.25rem close icon (✕) while open, both CSS masks in `--color-icon-on-brand`; to the right of the logos (`margin-left: auto`) |
| Drawer | `position: fixed; inset: var(--nav-height) 0 0`; `max-height: calc(100dvh - var(--nav-height))`; `--color-bg-default`; scrolls (`overflow-y: auto`); `z-index` 40 (button 50); a `box-shadow` of `--space-200` upwards in the background colour (no line on scaled displays) |
| Content | `padding: var(--space-400) var(--space-400) var(--space-1000)`; main view gap `--space-800`; `--header-nav-open-bg: #f2f6fc` (Figma open background, no token) |
| L1 rows | Border top on the list, a bottom border per item (`--border-width-100`, `--color-border-default`); row at least 4.5rem (72px), padding `0 var(--space-400)`; label 1.5rem / 1.2, medium, `letter-spacing: calc(-0.015 * 1.5rem)`; open item `--header-nav-open-bg` without its bottom border; open or current label `--color-text-brand` |
| Chevron | A 3rem touch target around a 0.75 × 0.375rem chevron mask in `--color-text-brand`, rotated 180° when open (0.25s) |
| L2 list | `padding: 0 var(--space-400) var(--space-400) var(--space-800)`, no bullets |
| L2 / L3 rows | At least 3rem, `padding: 0.625rem 0`, `--body-font-size-l` / 1.5, medium, `letter-spacing: calc(-0.005 * var(--body-font-size-l))`; underline on hover; current page `--color-text-brand`; drill icon a right chevron `--icon-size-s` in `--color-icon-default` |
| L3 panel | Back: brand colour, a left arrow `--icon-size-s`, gap `--space-300`; the list on `--header-nav-open-bg`, padding `--space-400` |
| AI search | A 4.5rem pill (`border-radius: 3.625rem`, `--border-width-200` solid `rgb(12 12 13 / 80%)`, `--shadow-400`), padding `--space-300`; input 1rem medium (light from 641px); 2.25rem mic (`icons/mic.svg`, `--slate-700`) and submit (`#e8e8e8`, `--brand-400` once there's text, `icons/arrow-right.svg`); focus ring on the form (`:has(input:focus-visible)`) |
| Page behind | `body.nav-menu-open { overflow: hidden; }`; the bar turns solid white while the menu is open (`header .nav-wrapper:has(.header-menu-toggle[aria-expanded='true'])`) and `.nav-canvas` hides |
| Reduced motion | No transitions on items, labels and chevrons |

## 9. Accessibility (WCAG 2.2 AA, KB-D-075)

- Real `<button>`s with `aria-expanded` / `aria-controls` for the menu, accordions and
  drill-downs; links for pages; `aria-current="page"`.
- The open menu is modal: the page behind is `inert`; Escape closes it and returns the focus.
- Focus moves to Back when the L3 panel opens, and back to the drill button on Back.
- Visible focus on every control; touch targets at least 3rem (2.25rem only for the search icons,
  above the 24px minimum); text contrast at least 4.5:1, including the brand blue on `#f2f6fc`.
- Every text from placeholders with an English fallback: `mainNavigation`, `submenu`, `backTo`,
  `headerSearchPlaceholder`, `headerSearchLabel`, `searchByVoice`, `submitSearch`, `tcsLogo`,
  `tataLogo`; page titles come from the index.

## 10. Tests and checks

1. Unit tests:
   - the tree: levels, missing parents, depth 1–3, the root at `/`, a locale, a review root, and
     **hide-in-nav** pages and their children left out;
   - the order (`sortMenuChildren`);
   - the decorator's pure helpers.

   Keep `test/site/page-tree.test.mjs` and `test/utils/menu-order.test.mjs` passing.
2. Browser checks at 375, 640, 641, 768, 1023 and 1024px:
   - the button shows below 1024px only;
   - the drawer fills the window below the bar;
   - accordions open one at a time, drill-down and Back work, Escape works, resizing to 1024px closes it;
   - the page behind is inert and doesn't scroll;
   - the logos turn dark while the menu is open;
   - no request to the query index until the button is hovered, touched or focused (Network tab),
     and only one request set after that, shared with the List / Canvas on the page.
3. Universal Editor: the drawer opens without errors with an empty index.
4. Performance: Lighthouse on a mobile page; no new long task while the page loads; record the
   score, or write "Not recorded".
5. Run `npm run build:modules` (the new decorator's import), `npm run build:docs`, `npm run lint`,
   `npm test`, `node docs/handover/knowledge-base/validate-knowledge-base.mjs`; report the real
   results.

## 11. Improvements to make while building it

1. Replace `loadMenuTree` in `header.js` with `pageTree` / `getPageTree` (`utils/query-index.js`).
2. Move the drawer's DOM building (`buildMobileDrawer`, `menuLink`) into
   `decorators/menu-drawer-decorator.js`.
3. Leave out **hide-in-nav** pages.
4. Read the 1024px breakpoint from one place (a constant used by `matchMedia`, matching
   `header.css`).
5. Ask me where the search should go (section 6).

## 12. Documentation

- `blocks/header/README.md`:
  - the drawer's data (index, root, depth, order, hide-in-nav), the decorator, the DOM contract and
    the styles;
  - the Responsive Behavior and QA sections;
  - a Change History row.
- `decorators/README.md` (the new decorator), `utils/README.md` (any new util export).
- `AGENTS.md` **Header** paragraph if the contract changes; the decision log if a decision changes
  (Proposed until I approve).
- Ask me before committing; then commit on the agreed branch and push only that branch.

## 13. Done when

- Below 1024px the round button opens a full-screen drawer with the pages of the Menu root path in
  three levels, in the design's order, without hide-in-nav pages, styled as Figma.
- The index is requested only once there's intent, through `getPages()`; the tree comes from
  `pageTree`; the markup from `decorators/menu-drawer-decorator.js`.
- Keyboard, screen reader and Escape behaviour as section 9; the page behind is inert.
- Lint has no new errors, every test passes, the knowledge base validator passes, and the READMEs
  describe the result.
