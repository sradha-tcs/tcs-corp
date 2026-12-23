# Earnings Reports

The Earnings Reports block is the Investor Relations "Financials" component (as on tcs.com, `investor-relations/financial-statements`): the TCS Data Sheet, a financial year dropdown with the year's Annual Report and Subsidiary Financials, Q1 - Q4 tabs, and the selected quarter's document cards (IND AS, IFRS, Presentations, Shareholding Pattern & Capital Structure, Management Commentary). Every link is authored: an item that references a file in the DAM.

| Attribute | Value |
| --------- | ----- |
| Technical name | `earnings-reports` (items: `earnings-report`, `earnings-year-document`) |
| Display name | Earnings Reports (items: Earnings Report, Earnings Year Document) |
| Block type | Key-value block (one row per property) with item children |
| Status | Active |
| Parent / children | Parents: Section, Columns Container column, Tabs Container tab (filters `section`, `columns-container`, `tabs`); children: Earnings Report and Earnings Year Document (filter `earnings-reports`) |
| Owner / version / date | Not recorded / Not recorded / 22 December 2026 |

## Overview

- **Business purpose:** publish the company's financial disclosures (quarterly results under IND AS and IFRS, presentations, shareholding pattern and capital structure, earnings call webcasts and transcripts, annual report, subsidiary financials) in one findable, auditable place for investors, analysts, rating agencies and journalists.
- **User experience:** pick a financial year (newest first), pick a quarter (quarters without documents are disabled), open or download a document; the quarter heading gives its months in TCS's April - March financial year (Q1 April - June to Q4 January - March). The year and quarter are in the address (`#year=2025-26&quarter=quarter4`), so a quarter can be shared as a link.
- **Templates / page types:** the Investor Relations financial statements page.
- **Data source:** authored items only (static): each Earnings Report item is one link (year, quarter, card, label, file, kind), each Earnings Year Document item a year's Annual Report or Subsidiary Financials. The files live in the DAM (see Content and Asset Guidelines). The block doesn't read DAM folders itself (Edge Delivery has no server to list them).
- **Related blocks:** Tabs Container (in-page tabs of authored content), Modal (opens a webcast page), Table List (tabular listings).
- **When to use:** document libraries organised by financial year and quarter.
- **When not to use:** pages listed from the query index (List, Filter List); general content tabs (Tabs Container).
- **Realistic use cases:** the Earnings Reports of FY 2025-26 with all four quarters and the Annual Report; a new quarter added on results day by adding its items.

## Visual Reference

<!-- BEGIN GENERATED: screenshots (npm run build:docs) -->

No handover screenshot of this block was identified.

Universal Editor dialogs (no screenshot exists yet; to be captured on AEM author):

```text
[Screenshot Placeholder]

File name:
earnings-reports-dialog-content-desktop.png

Purpose:
The Content tab of the Earnings Reports properties in Universal Editor, with the fields of the table "Content tab — Earnings Reports" in Authorable Fields below.

Annotations:
A = Eyebrow
B = Title
C = Data sheet
D = Data sheet label
E = Default year
```

```text
[Screenshot Placeholder]

File name:
earnings-reports-dialog-additional-desktop.png

Purpose:
The Additional tab of the Earnings Reports properties in Universal Editor, with the fields of the table "Additional tab — Earnings Reports" in Authorable Fields below.

Annotations:
A = Anchor ID
B = Hide block
C = Animation Type
D = Motion Speed
E = Animation Trigger
F = Padding left
G = Padding right
H = Padding top
I = Padding bottom
J = Margin left
```

```text
[Screenshot Placeholder]

File name:
earnings-report-dialog-fields-desktop.png

Purpose:
The dialog of the Earnings Report properties in Universal Editor, with the fields of the table "Fields — Earnings Report" in Authorable Fields below.

Annotations:
A = Financial year
B = Quarter
C = Card
D = Link label
E = File
F = Link kind
```

```text
[Screenshot Placeholder]

File name:
earnings-year-document-dialog-fields-desktop.png

Purpose:
The dialog of the Earnings Year Document properties in Universal Editor, with the fields of the table "Fields — Earnings Year Document" in Authorable Fields below.

Annotations:
A = Financial year
B = Document
C = File
```

<!-- END GENERATED: screenshots -->

States without a screenshot:

```text
[Screenshot Placeholder]

File name:
earnings-reports-desktop.png

Purpose:
The block at 1440px: FINANCIALS / Earnings Reports with the TCS Data Sheet at the right, the year
dropdown, Annual Report and Subsidiary Financials, Q1 - Q4 with Q4 selected, January - March and
the five cards in three columns.

Annotations:
A = Year dropdown
B = Year documents
C = Quarter tabs (a quarter without documents is disabled)
D = A card of document links (download or webcast icon)
```

## For Content Authors

1. **Upload the files to the DAM** in the agreed folders (Content and Asset Guidelines) and **publish them**: files other than images are served only once published.
2. **Add the block** (Earnings Reports) to a section and fill the Content tab: Eyebrow (FINANCIALS), Title (Earnings Reports), Data sheet (the latest TCS Data Sheet), an optional Data sheet label and Default year.
3. **Add the year documents:** select the block, Add > Earnings Year Document, set Financial year (2025-26), Document (Annual Report or Subsidiary Financials) and File.
4. **Add the quarter's documents:** Add > Earnings Report for every link: Financial year, Quarter, Card, Link label (empty: the file name), File and Link kind (Download, or Webcast for the archived earnings call).
5. **Preview** the page: pick the year and quarter and open every link. Publish the page and the files.

## Authorable Fields

<!-- BEGIN GENERATED: fields (npm run build:docs) -->

### Earnings Reports (`earnings-reports`)

Model `earnings-reports`; template name "Earnings Reports" (the block class AEM renders); key-value block (one row per property); children: `earnings-report`, `earnings-year-document`.

#### Content tab — Earnings Reports

| Field label | Property | Type | Required | Default | Allowed values | Author guidance | Example |
| ----------- | -------- | ---- | -------- | ------- | -------------- | --------------- | ------- |
| Eyebrow | `eyebrow` | text | No | — | — | Small heading above the title, e.g. FINANCIALS. | — |
| Title | `title` | text | No | — | — | e.g. Earnings Reports | — |
| Data sheet | `dataSheet` | aem-content | No | — | — | The latest TCS Data Sheet in the DAM (e.g. /content/dam/tcs-corp/earnings-reports/data-sheet/…), shown at the top right. | — |
| Data sheet label | `dataSheetLabel` | text | No | — | — | Empty: "TCS Data Sheet" (placeholder tcsDataSheet). | — |
| Default year | `defaultYear` | text | No | — | — | The financial year shown first, e.g. 2025-26. Empty: the newest year with documents. | — |

#### Additional tab — Earnings Reports

| Field label | Property | Type | Required | Default | Allowed values | Author guidance | Example |
| ----------- | -------- | ---- | -------- | ------- | -------------- | --------------- | ------- |
| Anchor ID | `classes_anchor` | text | No | — | regExp: ^anchor-[a-z0-9][a-z0-9-]*$; customErrorMsg: Start with anchor-, then lower-case letters, digits and hyphens. | A unique ID of the block on the page, starting with anchor-, e.g. anchor-our-services; link to it with #anchor-our-services. Delivered as a block class. | — |
| Hide block | `classes_hideblock` | boolean | No | `false` | on / off | Hides the whole block on the page until it is turned off (shown faded in the editor). Delivered as a block class. | — |
| Animation Type | `classes_animation` | select | No | "" | None (""), Fade in (`motion-fade-in`), Fade up (`motion-fade-up`), Fade down (`motion-fade-down`), Fade left (`motion-fade-left`), Fade right (`motion-fade-right`), Slide up (`motion-slide-up`), Slide down (`motion-slide-down`), Slide left (`motion-slide-left`), Slide right (`motion-slide-right`), Scale in (`motion-scale-in`) | How the block's content appears; repeated items (cards, list items, accordion items, columns) appear one after another. None: shown as is. Not played in the editor or when the visitor prefers reduced motion. Delivered as a block class. | — |
| Motion Speed | `classes_animationspeed` | select | No | "" | Medium (""), Fast (`motion-fast`), Slow (`motion-slow`) | How fast the animation runs: 0.3, 0.6 or 0.9 seconds. Shown when `classes_animation` is set and `classes_animation` is not empty. Delivered as a block class. | — |
| Animation Trigger | `classes_animationtrigger` | select | No | "" | On Scroll / Viewport Entry (""), On Page Load (`motion-on-load`) | When the block's animations run. On Scroll: when the block comes into view (at once if it is in view when the page opens). On Page Load: as soon as the block is ready, wherever it is on the page. Shown when `classes_animation` is set and `classes_animation` is not empty. Delivered as a block class. | — |
| Padding left | `classes_paddingleft` | select | No | "" | Default (""), 0 (none) (`pl-0`), 0.25rem (space-100) (`pl-100`), 0.5rem (space-200) (`pl-200`), 0.75rem (space-300) (`pl-300`), 1rem (space-400) (`pl-400`), 1.25rem (space-500) (`pl-500`), 1.5rem (space-600) (`pl-600`), 2rem (space-800) (`pl-800`), 2.5rem (space-1000) (`pl-1000`), 3rem (space-1200) (`pl-1200`), 4rem (space-1600) (`pl-1600`), 5rem (space-2000) (`pl-2000`), 6rem (space-2400) (`pl-2400`), 7.5rem (space-3000) (`pl-3000`) | Delivered as a block class. | — |
| Padding right | `classes_paddingright` | select | No | "" | Default (""), 0 (none) (`pr-0`), 0.25rem (space-100) (`pr-100`), 0.5rem (space-200) (`pr-200`), 0.75rem (space-300) (`pr-300`), 1rem (space-400) (`pr-400`), 1.25rem (space-500) (`pr-500`), 1.5rem (space-600) (`pr-600`), 2rem (space-800) (`pr-800`), 2.5rem (space-1000) (`pr-1000`), 3rem (space-1200) (`pr-1200`), 4rem (space-1600) (`pr-1600`), 5rem (space-2000) (`pr-2000`), 6rem (space-2400) (`pr-2400`), 7.5rem (space-3000) (`pr-3000`) | Delivered as a block class. | — |
| Padding top | `classes_paddingtop` | select | No | "" | Default (""), 0 (none) (`pt-0`), 0.25rem (space-100) (`pt-100`), 0.5rem (space-200) (`pt-200`), 0.75rem (space-300) (`pt-300`), 1rem (space-400) (`pt-400`), 1.25rem (space-500) (`pt-500`), 1.5rem (space-600) (`pt-600`), 2rem (space-800) (`pt-800`), 2.5rem (space-1000) (`pt-1000`), 3rem (space-1200) (`pt-1200`), 4rem (space-1600) (`pt-1600`), 5rem (space-2000) (`pt-2000`), 6rem (space-2400) (`pt-2400`), 7.5rem (space-3000) (`pt-3000`) | Delivered as a block class. | — |
| Padding bottom | `classes_paddingbottom` | select | No | "" | Default (""), 0 (none) (`pb-0`), 0.25rem (space-100) (`pb-100`), 0.5rem (space-200) (`pb-200`), 0.75rem (space-300) (`pb-300`), 1rem (space-400) (`pb-400`), 1.25rem (space-500) (`pb-500`), 1.5rem (space-600) (`pb-600`), 2rem (space-800) (`pb-800`), 2.5rem (space-1000) (`pb-1000`), 3rem (space-1200) (`pb-1200`), 4rem (space-1600) (`pb-1600`), 5rem (space-2000) (`pb-2000`), 6rem (space-2400) (`pb-2400`), 7.5rem (space-3000) (`pb-3000`) | Delivered as a block class. | — |
| Margin left | `classes_marginleft` | select | No | "" | Default (""), 0 (none) (`ml-0`), 0.25rem (space-100) (`ml-100`), 0.5rem (space-200) (`ml-200`), 0.75rem (space-300) (`ml-300`), 1rem (space-400) (`ml-400`), 1.25rem (space-500) (`ml-500`), 1.5rem (space-600) (`ml-600`), 2rem (space-800) (`ml-800`), 2.5rem (space-1000) (`ml-1000`), 3rem (space-1200) (`ml-1200`), 4rem (space-1600) (`ml-1600`), 5rem (space-2000) (`ml-2000`), 6rem (space-2400) (`ml-2400`), 7.5rem (space-3000) (`ml-3000`) | Delivered as a block class. | — |
| Margin right | `classes_marginright` | select | No | "" | Default (""), 0 (none) (`mr-0`), 0.25rem (space-100) (`mr-100`), 0.5rem (space-200) (`mr-200`), 0.75rem (space-300) (`mr-300`), 1rem (space-400) (`mr-400`), 1.25rem (space-500) (`mr-500`), 1.5rem (space-600) (`mr-600`), 2rem (space-800) (`mr-800`), 2.5rem (space-1000) (`mr-1000`), 3rem (space-1200) (`mr-1200`), 4rem (space-1600) (`mr-1600`), 5rem (space-2000) (`mr-2000`), 6rem (space-2400) (`mr-2400`), 7.5rem (space-3000) (`mr-3000`) | Delivered as a block class. | — |
| Margin top | `classes_margintop` | select | No | "" | Default (""), 0 (none) (`mt-0`), 0.25rem (space-100) (`mt-100`), 0.5rem (space-200) (`mt-200`), 0.75rem (space-300) (`mt-300`), 1rem (space-400) (`mt-400`), 1.25rem (space-500) (`mt-500`), 1.5rem (space-600) (`mt-600`), 2rem (space-800) (`mt-800`), 2.5rem (space-1000) (`mt-1000`), 3rem (space-1200) (`mt-1200`), 4rem (space-1600) (`mt-1600`), 5rem (space-2000) (`mt-2000`), 6rem (space-2400) (`mt-2400`), 7.5rem (space-3000) (`mt-3000`) | Delivered as a block class. | — |
| Margin bottom | `classes_marginbottom` | select | No | "" | Default (""), 0 (none) (`mb-0`), 0.25rem (space-100) (`mb-100`), 0.5rem (space-200) (`mb-200`), 0.75rem (space-300) (`mb-300`), 1rem (space-400) (`mb-400`), 1.25rem (space-500) (`mb-500`), 1.5rem (space-600) (`mb-600`), 2rem (space-800) (`mb-800`), 2.5rem (space-1000) (`mb-1000`), 3rem (space-1200) (`mb-1200`), 4rem (space-1600) (`mb-1600`), 5rem (space-2000) (`mb-2000`), 6rem (space-2400) (`mb-2400`), 7.5rem (space-3000) (`mb-3000`) | Delivered as a block class. | — |

### Earnings Report (`earnings-report`)

Model `earnings-report`; template name "Earnings Report" (the block class AEM renders).

#### Fields — Earnings Report

| Field label | Property | Type | Required | Default | Allowed values | Author guidance | Example |
| ----------- | -------- | ---- | -------- | ------- | -------------- | --------------- | ------- |
| Financial year | `year` | text | Yes | — | — | e.g. 2025-26 | — |
| Quarter | `quarter` | select | Yes | — | Q1 (April - June) (`q1`), Q2 (July - September) (`q2`), Q3 (October - December) (`q3`), Q4 (January - March) (`q4`) | — | — |
| Card | `card` | select | Yes | — | IND AS (`ind-as`), IFRS (`ifrs`), Presentations (`presentations`), Shareholding Pattern & Capital Structure (`shareholding`), Management Commentary (`management-commentary`) | — | — |
| Link label | `label` | text | No | — | — | e.g. Press Release - INR. Empty: the file name. | — |
| File | `file` | aem-content | Yes | — | — | The document in the DAM (e.g. /content/dam/tcs-corp/earnings-reports/2025-26/q4/ind-as/…), or the webcast page. | — |
| Link kind | `kind` | select | No | `download` | Download (file) (`download`), Webcast (plays, opens the page) (`webcast`) | — | — |

### Earnings Year Document (`earnings-year-document`)

Model `earnings-year-document`; template name "Earnings Year Document" (the block class AEM renders).

#### Fields — Earnings Year Document

| Field label | Property | Type | Required | Default | Allowed values | Author guidance | Example |
| ----------- | -------- | ---- | -------- | ------- | -------------- | --------------- | ------- |
| Financial year | `year` | text | Yes | — | — | e.g. 2025-26 | — |
| Document | `document` | select | Yes | — | Annual Report (`annual-report`), Subsidiary Financials (`subsidiary-financials`) | — | — |
| File | `file` | aem-content | Yes | — | — | The document in the DAM (e.g. /content/dam/tcs-corp/earnings-reports/2025-26/annual-report/…). | — |

<!-- END GENERATED: fields -->

Notes:

- **Financial year:** `YYYY-YY` (2025-26); 2025-2026, 2025/26 and FY2025-26 are read too. Items with another value are left out.
- **Link label:** empty shows the file name (Press Release - INR.pdf becomes Press Release - INR; a slug like q4-fact-sheet.pdf becomes Q4 Fact Sheet).
- **Link kind:** Webcast shows a play icon; a webcast authored as a page of the site opens in the Modal, a file or an external address in a new tab.
- **Order:** links keep the order of their items inside each card; the cards always appear in the fixed order, and a card without links is left out.

## Screenshot-Based Authoring Steps

### Authoring Step 1: Add the block and set the header

```text
[Screenshot Placeholder]

File name:
earnings-reports-step-1.png

Purpose:
The Earnings Reports dialog, Content tab.

Annotations:
A = Eyebrow
B = Title
C = Data sheet
D = Default year
```

### Values to Enter

| Field | Value | Guidance |
| ----- | ----- | -------- |
| Eyebrow | FINANCIALS | Small uppercase line above the title |
| Title | Earnings Reports | The block's heading (h2) |
| Data sheet | `/content/dam/tcs-corp/earnings-reports/data-sheet/tcs-data-sheet-q2-fy27.xlsx` | Replace it with each new data sheet |
| Default year | 2025-26 | Empty: the newest year with documents |

- **Expected preview:** the title and the TCS Data Sheet link.

### Authoring Step 2: Add the documents

```text
[Screenshot Placeholder]

File name:
earnings-reports-step-2.png

Purpose:
The Earnings Report item dialog.

Annotations:
A = Financial year and Quarter
B = Card
C = Link label and File
D = Link kind
```

### Values to Enter

| Field | Value | Guidance |
| ----- | ----- | -------- |
| Financial year | 2025-26 | The same value for every item of the year |
| Quarter | Q4 (January - March) | |
| Card | IND AS | |
| Link label | Press Release - INR | |
| File | `/content/dam/tcs-corp/earnings-reports/2025-26/q4/ind-as/press-release-inr.pdf` | Published DAM file |
| Link kind | Download | Webcast for the archived earnings call |

- **Expected preview:** Q4 is enabled and shows the IND AS card with the link.

## Variations

### Download and webcast links

| Aspect | Detail |
| ------ | ------ |
| Purpose | Files to open or download; the archived earnings call to play |
| Fields / dialog | Earnings Report > Link kind (Download, Webcast) |
| Rendering | `a.earnings-reports-link[data-kind]` with a download or play icon (CSS mask), the underlined label; opens in a new tab (`target="_blank"`, "(opens in a new tab)" for screen readers); a webcast page opens in the Modal |
| Desktop / tablet / mobile | The same |
| Accessibility | Link text is the label; the new tab is announced |
| Data layer | `cmp:click`, `interaction` `download` or `webcast`, `value` the label |
| Personalization / fallback | No file: the item is left out |

```text
[Screenshot Placeholder]

File name:
earnings-reports-webcast.png

Purpose:
The Management Commentary card with a webcast (play icon) and a transcript (download icon).

Annotations:
A = Webcast link
B = Download link
```

## Complete Authoring Example

Scenario: FY 2025-26, results of Q4 published on 9 April 2026.

| Field | Example value | Guidance |
| ----- | ------------- | -------- |
| Eyebrow / Title | FINANCIALS / Earnings Reports | |
| Data sheet | `…/data-sheet/tcs-data-sheet-q4-fy26.xlsx` | |
| Earnings Year Document | 2025-26 / Annual Report / `…/2025-26/annual-report/annual-report-2025-26.pdf` | Once published |
| Earnings Report items | 2025-26 / Q4 / IND AS / Press Release - INR / `…/2025-26/q4/ind-as/press-release-inr.pdf` / Download, and the other eleven links of the quarter | About 12 per quarter |

- **Expected output:** 2025-26 selected, Q4 selected, January - March, five cards.
- **Pre-publish checklist:** files published; every link opens; quarters without documents are disabled; the labels match the documents.

## Content and Asset Guidelines

- **DAM folders:** `/content/dam/tcs-corp/earnings-reports/data-sheet/`; `/content/dam/tcs-corp/earnings-reports/<year>/annual-report/`, `…/<year>/subsidiary-financials/`; `…/<year>/<q1-q4>/<ind-as | ifrs | presentations | shareholding | management-commentary>/`. Lowercase names with hyphens (no spaces or `&`).
- **Files:** PDF and Excel (and an audio or video file or page for the webcast); publish them with the page, as files other than images are served only once published.
- **Labels:** the document titles investors know (Press Release - INR, Consolidated, Audited - USD); dates in the label where they matter (Shareholding Pattern as on Mar 31, 2026).
- **Min / max items:** no technical limit; about 12 items per quarter and 50 per year.

## Accessibility

- **Semantic HTML:** the title is an `h2`, the quarter heading an `h3`, card titles `h4`; the cards are `section` elements named by their title; links are lists.
- **Year:** a native `select` with a visually hidden label ("Financial year", placeholder `financialYear`).
- **Quarters:** a `tablist` ("Quarters", placeholder `quarters`) of `button role="tab"` with `aria-selected` and `aria-controls`; the panel is a `tabpanel` labelled by its tab; quarters without documents are `disabled`.
- **Keyboard:** Tab reaches the year, the current quarter, then the links; Left / Right / Home / End move between the quarters with documents.
- **New tabs:** every document link announces "(opens in a new tab)" (placeholder `opensInNewTab`).
- **Reduced motion:** the tab colour transition is removed.

| Key | Expected behavior |
| --- | ----------------- |
| Tab / Shift+Tab | The Data Sheet, the year, the year documents, the current quarter, the links |
| Left / Right | The previous / next quarter with documents |
| Home / End | The first / last quarter with documents |
| Enter on a link | Opens the document in a new tab (a webcast page: the Modal) |

## Data Layer and Analytics

- **Component:** added by the central data layer like every block.
- **Interactions** are described with `data-cmp-*` attributes; the block pushes no events itself.

| Trigger | Data-layer event | Required properties | Analytics behavior |
| ------- | ---------------- | ------------------- | ------------------ |
| Document link | `cmp:click` | `interaction` `download`, `value` the label | Which documents are opened |
| Webcast link | `cmp:click` | `interaction` `webcast`, `value` the label | Webcast use |
| Quarter tab | `cmp:click` | `interaction` `quarter`, `value` q1 - q4 | Quarter use |
| Year | `cmp:change` | `interaction` `year` | Year use |

## Personalization

This block does not currently expose verified personalization behavior; every visitor sees the authored documents.

## Responsive Behavior

| Viewport | Layout | Image behavior | Interaction behavior |
| -------- | ------ | -------------- | -------------------- |
| Up to 640px | Everything stacked at full width (Data Sheet below the title, the year dropdown, the year documents one below the other); the quarter heading centred; one card a row | No images | Four quarter tabs in a row |
| 641px to 1023px | Stacked at full width as on mobile; the quarter heading at the start; two cards a row in a grid of at most 37.5rem (the cards don't stretch) | No images | As above |
| 1024px and wider | The Data Sheet beside the title (22rem); the year dropdown 22rem; the year documents side by side; three cards a row across the width | No images | As above |

In a full-width section the block keeps its content in the page gutter (`--page-gutter`); the Additional tab's Padding classes replace it.

## For Developers

<!-- BEGIN GENERATED: files (npm run build:docs) -->

```text
blocks/earnings-reports/
├── README.md
├── _earnings-reports.json
├── earnings-reports-data.js
├── earnings-reports.css
└── earnings-reports.js
```

| Decorator/Utility | Purpose | Execution or dependency point |
| ----------------- | ------- | ----------------------------- |
| [`decorators/editor-item-decorator.js`](../../decorators/editor-item-decorator.js) | `buildEditorItems`, `editorItemHint` (in Universal Editor, an item the block doesn't render yet, e.g. a CTA just added, as a dashed placeholder the author can select; styles in `styles/lazy-styles.css`; the hint loaded o | `earnings-reports.js`: { buildEditorItems, editorItemHint } |
| [`decorators/link-decorator.js`](../../decorators/link-decorator.js) | `setLinkTarget` (open in a new window), `announceNewTab` (tells screen reader users a link opens in a new tab: hidden text, or added to its aria-label) | `earnings-reports.js`: { announceNewTab, setLinkTarget } |
| [`utils/cells.js`](../../utils/cells.js) | `itemRows`, `KEY_VALUE_ITEM`, `FIELD_ROW_ITEM` (the item rows of a block: by model in the editor, by their cells on the page), `withoutTabCells` (drops the empty cell AEM renders for each dialog tab of an item model), `m | `earnings-reports.js`: { KEY_VALUE_ITEM, itemRows } |
| [`utils/ids.js`](../../utils/ids.js) | `nextInstance`, `uniqueId`, `createIdFactory` (unique ids per block instance), `availableId` (an authored id kept, suffixed -2, -3, ... only when taken) | `earnings-reports.js`: { uniqueId } |
| [`utils/placeholders.js`](../../utils/placeholders.js) | `getPlaceholders`, `loadPlaceholders`, `fillPlaceholder` (UI text from the locale's placeholders, with English fallbacks) | `earnings-reports.js`: { getPlaceholders } |
| [`utils/properties.js`](../../utils/properties.js) | `readProperties`, `textOf`, `isOn`, `isOnByDefault` (a toggle that defaults to on), `optionOf`, `normalizeKey`, `textSource` (key-value block properties) | `earnings-reports.js`: { readProperties, textOf } |
| [`blocks/modal/modal.js`](../../blocks/modal/modal.js) | — | `earnings-reports.js`: (dynamic import) |

<!-- END GENERATED: files -->

- **Reading:** `readProperties` for the block's rows; `itemRows(block, ['earnings-report', 'earnings-year-document'], KEY_VALUE_ITEM)` for the items, their cells by `data-aue-prop` in the editor, else by position (Earnings Report: 6 cells, Earnings Year Document: 3).
- **Grouping:** `earnings-reports-data.js` (pure, unit tested in `test/earnings-reports/`): `groupReports`, `pickSelection`, `parseHash` / `toHash`, `yearOf`, `quarterOf`, `cardOf`, `labelFromHref`.
- **Address:** `history.replaceState` keeps `#year=…&quarter=quarterN` current without a history entry; `hashchange` follows links to another quarter.
- **Model limits:** the Earnings Report item has six fields (`xwalk/max-cells` override `earnings-report: 6` in `.eslintrc.js`); the Link kind field isn't named `…Type` (AEM collapses `Type` fields).

## Extending the Block

1. **A new card:** add it to `CARDS` in `earnings-reports-data.js` (id, placeholder key, label) and to the Card options of the Earnings Report model; run `npm run build:json` and `npm run build:docs`.
2. **A new year document:** add it to `YEAR_DOCUMENTS` (and an icon in `icons/` and the CSS) and to the Document options.
3. **Tests:** extend `test/earnings-reports/earnings-reports-data.test.mjs`.

## For Site Administrators

- **Placeholders:** `tcsDataSheet`, `annualReport`, `subsidiaryFinancials`, `financialYear`, `quarters`, `earningsQ1Months` - `earningsQ4Months`, `earningsIndAs`, `earningsIfrs`, `earningsPresentations`, `earningsShareholding`, `earningsManagementCommentary`, `earningsNoReports`, `opensInNewTab` (English fallbacks in code).
- **Publishing:** the page and every referenced DAM file must be published.

## For Architects

- **Static by design:** tcs.com lists the DAM folders through a server endpoint (`content.statementList.fetchJson`); Edge Delivery has none, so the links are authored items. Publishing is the only release step for a new quarter.
- **Dependencies:** `decorators/editor-item-decorator.js`, `decorators/link-decorator.js`, `utils/cells.js`, `utils/ids.js`, `utils/placeholders.js`, `utils/properties.js`; the Modal block on demand for webcast pages.

## For QA and Support Teams

| Test | Expected |
| ---- | -------- |
| Open the page without an address | The default year (else the newest) and its latest quarter with documents |
| Change the year | Its documents and quarters; the address updates |
| A quarter without documents | Disabled tab |
| `#year=2025-26&quarter=quarter2` | 2025-26 Q2 selected |
| Arrow keys on the tabs | The next / previous enabled quarter |
| Every link | Opens the file in a new tab |
| 390 / 800 / 1440px | One / two / three cards a row, no horizontal scrolling |

## Troubleshooting

| Symptom | Cause | Fix |
| ------- | ----- | --- |
| A link is missing | The item's year isn't YYYY-YY, or Quarter, Card or File is empty | Correct the item |
| A quarter is disabled | It has no items | Add its Earnings Report items |
| A link opens a 404 | The DAM file isn't published | Publish the file |
| A label shows the file name | Link label is empty | Fill in Link label |

## Performance Considerations

- No data requests: everything is in the page; only the selected quarter is rendered.
- The Modal block loads only when a webcast page is opened.

## Security and Privacy

- No personal data; links are authored DAM files or pages; new tabs use `rel="noopener noreferrer"`.

## Known Limitations

- Not dynamic: new documents must be added as items (the block doesn't list DAM folders).
- About 50 items a year make long item lists in Universal Editor; split older years into another block if needed.
- No end date or "results on" message for an upcoming quarter (a disabled tab only).

## Related Documentation

- [Blocks documentation](../README.md)
- [Modal README](../modal/README.md), [Tabs README](../tabs/README.md)
- Model file: [`_earnings-reports.json`](_earnings-reports.json); data: [`earnings-reports-data.js`](earnings-reports-data.js)
- Tests: [test/earnings-reports/earnings-reports-data.test.mjs](../../test/earnings-reports/earnings-reports-data.test.mjs)
- Shared modules: [decorators/README.md](../../decorators/README.md), [utils/README.md](../../utils/README.md)

<!-- BEGIN GENERATED: usage (npm run build:docs) -->

No block library or curated design page using this block was recorded in the library snapshot.

Project-wide standards: [knowledge base](../../docs/handover/knowledge-base/README.md) ([block governance](../../docs/handover/knowledge-base/blocks.md)).

<!-- END GENERATED: usage -->

## Change History

| Version | Change | Source | Date |
| ------- | ------ | ------ | ---- |
| — | New block: year dropdown, Q1 - Q4 tabs and document cards from authored DAM references | Investor Relations requirement (tcs.com financial statements) | 22 December 2026 |
| — | Tablet and mobile as in the design: stacked at full width below 1024px, two narrower cards a row on tablet, the quarter heading centred on mobile | Design (tablet and mobile references) | 22 December 2026 |
