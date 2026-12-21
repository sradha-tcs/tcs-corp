# Report List

The Report List shows downloadable reports (compliance reports, governance filings, audit reports) under a heading, grouped into financial year tabs. The newest years are tabs; the older years are in a **More** menu. Each report is a row with its title, a download icon and a divider; the whole row is the download link. It implements the TCS Figma "advance Tab1 - Redesign" (Compliance Reports, node 5578:25428, desktop, tablet and mobile frames). It is a key-value block: the reports are **Report** children added with Add, and the tabs are built from their Financial year, so authors never maintain the tabs.

| Attribute | Value |
| --------- | ----- |
| Technical name | `report-list` (model `report-list`, template name "Report List"); item `report-list-item` (model `report-list-item`, template name "Report") |
| Display name | Report List; item Report |
| Block type | Key-value block (`key-value: true`) with item children |
| Status | Active |
| Parent / children | Parent: Section (filter `section`). Children: Report (`report-list-item`), filter `report-list` |
| Owner / version / date | Not recorded / Not recorded / 21 December 2026 |

## Overview

- **Business purpose:** publishes regulatory and investor documents (quarterly governance filings, share capital audit reports, related party disclosures) by financial year, so visitors find the current year at once and older years one click away.
- **User experience:** the heading, then a row of underlined year tabs (the selected one bold with a brand underline) and More with a chevron; More opens a menu of the older years. Below, the reports of the selected year, each with a download icon on the right and a divider below.
- **Templates / page types:** any page (offered in Sections); typically investor relations and compliance pages.
- **Data source:** authored fields only; UI text (More, Financial years, Download, Other) from the locale's placeholders. No query index, sheets or page metadata.
- **Related blocks:** [Table List](../table-list/README.md) (linked items without years), [Tabs](../tabs/README.md) (tabs of any content).
- **When to use:** a list of files to download, grouped by financial or calendar year.
- **When not to use:** links to pages (Table List, List); tabs that hold other components (Tabs Container).
- **Realistic use cases:** "Compliance Reports" with the quarterly filings of the last ten financial years; "Annual Reports" with one report per year (one report per tab).

## Visual Reference

<!-- BEGIN GENERATED: screenshots (npm run build:docs) -->

No handover screenshot of this block was identified.

Universal Editor dialogs (no screenshot exists yet; to be captured on AEM author):

```text
[Screenshot Placeholder]

File name:
report-list-dialog-content-desktop.png

Purpose:
The Content tab of the Report List properties in Universal Editor, with the fields of the table "Content tab — Report List" in Authorable Fields below.

Annotations:
A = Heading
B = Heading Type
C = Years shown as tabs
D = Year order
```

```text
[Screenshot Placeholder]

File name:
report-list-dialog-additional-desktop.png

Purpose:
The Additional tab of the Report List properties in Universal Editor, with the fields of the table "Additional tab — Report List" in Authorable Fields below.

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
report-list-item-dialog-fields-desktop.png

Purpose:
The dialog of the Report properties in Universal Editor, with the fields of the table "Fields — Report" in Authorable Fields below.

Annotations:
A = Title
B = Financial year
C = File
```

<!-- END GENERATED: screenshots -->

No screenshots exist yet; to be captured on the feature preview and AEM author.

```text
[Screenshot Placeholder]

File name:
report-list-desktop-view.png

Purpose:
The Report List at 1440px: the 48px heading Compliance Reports, the tabs 2025-26 (selected), 2024-25, 2023-24, 2022-23 and More, then the reports of 2025-26 with download icons and dividers.

Annotations:
A = Heading
B = Selected year tab
C = More
D = Report row (download link)
```

```text
[Screenshot Placeholder]

File name:
report-list-more-open-desktop.png

Purpose:
The More menu open below More, listing the older years; the year shown is bold.

Annotations:
A = More (expanded)
B = Older years
```

```text
[Screenshot Placeholder]

File name:
report-list-mobile-view.png

Purpose:
The Report List at 390px: the 28px heading, the tabs wrapped onto two lines, the report titles wrapped next to the download icon.

Annotations:
A = Heading
B = Wrapped tabs
C = Report row
```

## For Content Authors

1. **Add the block.** In Universal Editor select a Section, use **Add (+)** and choose **Report List**.
2. **Open its properties.** Select the Report List (not a report); the properties panel has the tabs **Content** and **Additional**.
3. **Enter the heading (Content tab).** Heading (e.g. Compliance Reports) and Heading Type (H2, H3, H4).
4. **Set the tabs (Content tab).** Years shown as tabs (1–10, default 4): the newest years shown as tabs, the others under More. Year order: Newest first (default) or As authored.
5. **Add the reports.** Select the Report List and use **Add (+)** → **Report**. Fill Title, Financial year (e.g. 2025-26) and File (pick the PDF in the DAM). Repeat for every report; within a year the reports are listed in content tree order (drag to reorder).
6. **Preview** in Universal Editor Preview or on aem.page, at mobile (up to 640px), tablet (641–1023px) and desktop (1024px and wider).
7. **Publish** the page and the PDFs: DAM files other than images are served only once published.
8. **Validate the published output:** every year tab shows its reports; every row downloads its file.

- **Minimum required:** reports with a Title and a File (reports without them aren't shown on the page; in the editor they are placeholders).
- **Recommended:** a Heading; a Financial year on every report, written the same way for the same year.
- **Optional:** Heading Type, Years shown as tabs, Year order, the Additional tab.

## Authorable Fields

<!-- BEGIN GENERATED: fields (npm run build:docs) -->

### Report List (`report-list`)

Model `report-list`; template name "Report List" (the block class AEM renders); key-value block (one row per property); children: `report-list-item`.

Stored on a new component (definition template): `titleType` = `"h2"`, `visibleYears` = `4`, `yearOrder` = `""`.

#### Content tab — Report List

| Field label | Property | Type | Required | Default | Allowed values | Author guidance | Example |
| ----------- | -------- | ---- | -------- | ------- | -------------- | --------------- | ------- |
| Heading | `title` | text | No | — | — | The heading above the year tabs, e.g. Compliance Reports. | — |
| Heading Type | `titleType` | select | No | `h2` | H2 (`h2`), H3 (`h3`), H4 (`h4`) | Delivered with `title` (field collapse). | — |
| Years shown as tabs | `visibleYears` | number | No | `4` | numberMin: 1; numberMax: 10; customErrorMsg: Years shown as tabs must be between 1 and 10. | How many financial years are shown as tabs; the older years are under More. | — |
| Year order | `yearOrder` | select | No | "" | Newest first (""), As authored (`authored`) | Newest first: the years sorted by their first number (2025-26, 2024-25, ...). As authored: in the order of the first Report of each year. | — |

#### Additional tab — Report List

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

### Report (`report-list-item`)

Model `report-list-item`; template name "Report" (the block class AEM renders).

#### Fields — Report

| Field label | Property | Type | Required | Default | Allowed values | Author guidance | Example |
| ----------- | -------- | ---- | -------- | ------- | -------------- | --------------- | ------- |
| Title | `title` | text | No | — | — | The report name shown in the list, e.g. Share Capital Audit Report for the quarter ended June 30, 2025. | — |
| Financial year | `year` | text | No | — | — | The year tab the report is listed under, e.g. 2025-26. Reports with the same text are grouped in one tab. | — |
| File | `file` | aem-content | No | — | — | The report to download: a PDF from the DAM or a URL. | — |

<!-- END GENERATED: fields -->

Notes the tables can't show:

- **Heading / Heading Type:** Heading Type collapses into the Heading (field collapse): the level is read from the delivered heading element; it changes the semantics only, the Figma size applies to every level.
- **Years shown as tabs:** clamped to 1–10, 4 when empty or not a number. With more years than that, the rest are in the More menu; with fewer, there is no More.
- **Year order:** Newest first sorts the years by their first number (2025-26, 2024-25, …; FY 2024 counts as 2024); labels without a number come last. As authored keeps the order of the first report of each year.
- **Financial year:** free text; reports with the same text (white space ignored) are one tab. Reports without a year are a last tab "Other" (placeholder `reportListOtherYear`); when no report has a year there are no tabs, only the list. A single year shows its list without tabs.
- **File:** a DAM path, a site path or an http(s) URL; AEM content paths become published paths (`toSitePath`); other values (e.g. `mailto:`, `javascript:`) are ignored and the report isn't shown.
- **Data layer:** no field changes the data layer; see Data Layer and Analytics.
- **Additional tab:** Anchor ID, Hide block, Animation Type / Motion Speed / Animation Trigger, padding and margin, as described in AGENTS.md "Additional tab" and "Animation and skeletons". The block isn't in the motion decorator's `CONTENT_TARGETS`, so an animation plays on the whole block (not report by report).

## Screenshot-Based Authoring Steps

### Authoring Step 1: Add the Report List and its heading

```text
[Screenshot Placeholder]

File name:
report-list-authoring-step-1.png

Purpose:
The Report List added to a section, with the Content tab open.

Annotations:
A = Heading
B = Heading Type
C = Years shown as tabs
D = Year order
```

### Values to Enter

| Callout | Field | Value | Reason | Expected result |
| ------- | ----- | ----- | ------ | --------------- |
| A | Heading | Compliance Reports | The list heading | H2 heading |
| B | Heading Type | H2 | Under the page H1 | `h2` |
| C | Years shown as tabs | 4 | Four recent years as tabs | Older years under More |
| D | Year order | Newest first | Current year first | 2025-26 selected first |

- **Author action:** Add (+) → Report List; select it and fill the Content tab.
- **Expected preview:** the heading and the hint "Add Report items with a title, a financial year and a file." until reports are added.
- **Business rules:** Years shown as tabs accepts 1–10 (the dialog validates it).
- **Validation:** heading level fits the page outline.
- **Common mistakes:** setting Years shown as tabs to the number of reports instead of years.

### Authoring Step 2: Add the reports

```text
[Screenshot Placeholder]

File name:
report-list-authoring-step-2.png

Purpose:
A Report selected in the content tree with its fields.

Annotations:
A = Title
B = Financial year
C = File
```

### Values to Enter

| Callout | Field | Value | Reason | Expected result |
| ------- | ----- | ----- | ------ | --------------- |
| A | Title | Share Capital Audit Report for the quarter ended June 30, 2025 | The name visitors read | Row text |
| B | Financial year | 2025-26 | The tab of the report | Listed under 2025-26 |
| C | File | The PDF in the DAM (asset picker) | The download | Row downloads the PDF |

- **Author action:** select the Report List, Add (+) → Report; repeat; drag to reorder within a year.
- **Expected preview:** a tab per year; selecting a report in the content tree opens its year.
- **Business rules:** a report without a Title or File is a placeholder in the editor and isn't shown on the page.
- **Common mistakes:** writing the same year two ways (2025-26 and 2025–26 with an en dash) creates two tabs.

### Authoring Step 3: Preview, publish and validate

```text
[Screenshot Placeholder]

File name:
report-list-authoring-step-3.png

Purpose:
The published Report List on aem.live at desktop width with More open.

Annotations:
A = Year tabs
B = More menu
C = Report rows
```

### Values to Enter

| Callout | Field | Value | Reason | Expected result |
| ------- | ----- | ----- | ------ | --------------- |
| A | Hide block (Additional) | Off | Show the block | Block visible |
| B | Anchor ID (Additional) | anchor-compliance-reports | Optional deep link | Block id `anchor-compliance-reports` |
| C | — | — | Publish the PDFs too | Downloads work on aem.live |

- **Author action:** preview at 375, 768 and 1440px; publish the page and the PDFs.
- **Expected published result:** the same tabs and rows as the preview.
- **Validation:** open every year, download a report of each.
- **Common mistakes:** PDFs not published (404 on download).

## Variations

The block has no variations. Personalization and fallback: none; the authored reports render.

### Default (`report-list`)

- **Purpose / when to use:** downloadable reports by year.
- **Fields:** Heading, Heading Type, Years shown as tabs, Year order; per Report Title, Financial year, File.
- **Dialog:** Content and Additional.
- **Rendering:** heading, year tabs with More (only with more than one year), one panel per year with a list of rows.
- **Responsive:** tabs wrap onto more lines; titles wrap next to the icon.
- **Accessibility:** ARIA tabs; More is a disclosure button with a menu of buttons.
- **Data layer:** `cmp:show` for the year shown; download clicks captured centrally.

## Complete Authoring Example

Scenario: Compliance Reports of the investor relations page (the Figma content).

| Field | Example value | Guidance |
| ----- | ------------- | -------- |
| Heading | Compliance Reports | H2 |
| Years shown as tabs | 4 | 2025-26 to 2022-23 as tabs |
| Year order | Newest first | — |
| Report 1 | Integrated Filing - Governance Report for the quarter ended September 30, 2026 / 2025-26 / its PDF | Same year text for all 2025-26 reports |
| Report 2 | Share Capital Audit Report for the quarter ended March 31, 2025 / 2024-25 / its PDF | — |
| Reports of 2021-22 and older | Title / year / PDF | Shown under More |

Steps: add the Report List; fill the heading; add the reports; preview at 375, 768 and 1440px; publish the page and the PDFs.

- **Expected output:** the tabs 2025-26, 2024-25, 2023-24, 2022-23 and More (2021-22, 2020-21); the 2025-26 reports listed first.
- **Responsive:** tabs on two lines at 390px; one line at 768px and wider.
- **Accessibility:** tabs announced as "2025-26, tab, selected, 1 of 4"; rows as "{title}, Download, link".
- **Analytics / data layer:** `report-list-1` (or the Anchor ID) in the data layer; year panels `report-list-1-year-{n}`; `cmp:show` when a year is chosen; `cmp:click` with `xdm:linkType: download` on a report.
- **Personalization fallback:** none.
- **Pre-publish checklist:** every year written the same way; every report has a File; PDFs published; Years shown as tabs as intended.

## Content and Asset Guidelines

- **Heading:** up to about 50 characters (recommendation, not enforced).
- **Report titles:** the document's full name, plain text; expect two to three lines on mobile.
- **Financial year:** a short label, the same text for the same year (e.g. 2025-26); start with the year number so Newest first sorts it.
- **Files:** PDFs in the DAM, published with the page; descriptive file names.
- **Images and icons:** none authored; the icons are `icons/download.svg` and `icons/chevron-down.svg` masks.
- **Min / max items:** no limit in code; all reports of the selected year are shown. Recommended at most about 20 reports per year.
- **Missing content:** a report without a Title or File isn't shown; without reports the block isn't shown on the page.

## Accessibility

- **Semantic HTML:** the year tabs are `role="tablist"` (`aria-label` "Financial years") with `role="tab"` buttons (`aria-selected`, `aria-controls`); each year is a `role="tabpanel"` labelled by its tab (older years by More) with a `ul` of reports.
- **Headings:** the heading at Heading Type (H2–H4); the reports aren't headings.
- **Keyboard and focus:** Tab reaches the selected tab, More, the panel and each report; the global focus ring shows on every control.
- **Accessible names:** a report link reads "{title}, Download" (visually hidden text, placeholder `reportListDownload`); the icons are `aria-hidden`.
- **More:** a disclosure button (`aria-expanded`, `aria-controls`); the menu's buttons mark the year shown with `aria-current`; Escape closes it and returns focus; focus or a click elsewhere closes it.
- **Reduced motion:** the chevron doesn't animate.
- **Contrast:** text `--color-text-default` and `--color-text-secondary` (6.9:1); the selected tab is shown by weight, colour and underline, not by colour alone.
- **Reflow:** tabs and titles wrap at 320px without horizontal scrolling.

**Author responsibilities:** meaningful report titles; Heading Type without skipped levels.

**Developer responsibilities:** keep the ARIA tabs, the disclosure, the hidden "Download" text and placeholders.

| Key | Expected behavior |
| --- | ----------------- |
| Tab / Shift+Tab | Moves through the selected tab, More, the year panel and the reports |
| Arrow Left / Arrow Right | Moves between the year tabs and shows the year (wraps around) |
| Home / End | First / last year tab |
| Enter / Space on More | Opens or closes the menu of older years |
| Arrow Down on More | Opens the menu and focuses the year shown, else the first |
| Arrow Up / Arrow Down, Home / End in the menu | Moves between the older years |
| Escape | Closes the menu and returns focus to More |
| Enter on a report | Downloads the file |

## Data Layer and Analytics

- **Component:** registered centrally by `decorators/data-layer-decorator.js` (`@type: tcs-corp/components/report-list`, id the Anchor ID, else `report-list-{n}`); the block registers its year panels as components (`@type: tcs-corp/components/report-list/year`, `parentId` the block, `dc:title` the year).
- **Interactions:** the year shown is pushed with `pushComponentEvent` (`cmp:show`, the panel id, `dc:title` the year), not on the first render; report clicks are captured centrally as `cmp:click` (links with `download`: `xdm:linkType: download`).
- **Path:** Adobe Client Data Layer → Adobe Data Collection (Tags) → AEP Web SDK is the intended path; Tags and the Web SDK aren't configured. No consent mechanism is implemented.

| Trigger | Data-layer event | Required properties | Analytics behavior |
| ------- | ---------------- | ------------------- | ------------------ |
| Block decorated | `component` state | `@type`, `parentId`, `dc:title` | Block and year panels known |
| Year tab or More year chosen | `cmp:show` | `path: component.{panel id}`, `dc:title` (the year) | Year viewed |
| Report row | `cmp:click` | `xdm:linkURL`, `xdm:linkType` `download`, `dc:title` ("{title}, Download") | Download |

## Personalization

This block does not currently expose verified personalization behavior. There is no Adobe Target or Adobe Journey Optimizer integration in the repository.

## Responsive Behavior

| Viewport | Layout | Image behavior | Interaction behavior |
| -------- | ------ | -------------- | -------------------- |
| Mobile (up to 640px) | Heading 28 / 34px semibold; tabs wrap onto more lines (32px apart); titles wrap next to the 20px icon | No images; SVG masks | Tap a tab or More |
| Tablet (641–1023px) | Heading 48 / 58px; tabs on one line when they fit | — | As mobile |
| Desktop (1024px and wider) | As tablet, in the page gutter | — | Hover underlines the report title and darkens the tab text |

Figma values (all widths unless noted): 51px between the heading, the tabs and the list; tabs 4 / 12px padding with a 1px underline, 32px apart, the row inset 12px; report rows 12px padding, 16px apart, 30px between title and icon, the divider 12px below the text; text 16 / 24px. The block padding is `--page-block-padding` (40 / 80 / 120px) and the page gutter in a full-width section (the Figma frames' 62px padding is the design canvas; the project's collection section spacing applies, KB-D-087). Colours are the semantic tokens listed in `report-list.css` (Figma #1853a0 underline → `--color-text-brand` #216ac3; #626262 → `--color-border-neutral-secondary` #767676), so dark sections invert them (the underline turns light blue). The More menu keeps a white surface on every background, with `--color-text-neutral` text and a `--color-border-brand-secondary` focus ring, which the dark theme contract doesn't change. The Figma file mixes Lato and Roboto in the tabs and rows; the block uses the site's Inter, with the same line height for selected and other tabs so choosing a year doesn't move the layout.

## For Developers

<!-- BEGIN GENERATED: files (npm run build:docs) -->

```text
blocks/report-list/
├── README.md
├── _report-list.json
├── report-list-data.js
├── report-list.css
└── report-list.js
```

| Decorator/Utility | Purpose | Execution or dependency point |
| ----------------- | ------- | ----------------------------- |
| [`decorators/data-layer-decorator.js`](../../decorators/data-layer-decorator.js) | `trackPage`, `trackBlocks`, `trackInteractions`, `componentIdOf` (Adobe Client Data Layer for every block, Core Components schema, read by Adobe Tags / Web SDK; see "Data layer" below); `getComponentContext`; events page | `report-list.js`: { componentIdOf } |
| [`decorators/a11y-decorator.js`](../../decorators/a11y-decorator.js) | `hideVisually`, `createHiddenText` (with `.visually-hidden` in `styles/styles.css`); `addSkipLink` (the "Skip to main content" link, WCAG 2.4.1) | `report-list.js`: { createHiddenText } |
| [`decorators/editor-item-decorator.js`](../../decorators/editor-item-decorator.js) | `buildEditorItems`, `editorItemHint` (in Universal Editor, an item the block doesn't render yet, e.g. a CTA just added, as a dashed placeholder the author can select; styles in `styles/lazy-styles.css`; the hint loaded o | `report-list.js`: { buildEditorItems, editorItemHint } |
| [`decorators/heading-decorator.js`](../../decorators/heading-decorator.js) | `buildHeading` (Title + Title Type), `HEADINGS` | `report-list.js`: { buildHeading } |
| [`scripts/scripts.js`](../../scripts/scripts.js) | Page decoration (moveInstrumentation and shared page helpers) | `report-list.js`: { moveInstrumentation } |
| [`utils/analytics.js`](../../utils/analytics.js) | `pushToDataLayer`, `pushComponents`, `pushComponentEvent` (Adobe Client Data Layer, Core Components schema; never throws); since KB-D-074 `pushDataLayerEvent`, `createDataLayerEvent`, `generateEventId`, `sanitizeDataLaye | `report-list.js`: { pushComponentEvent, pushComponents } |
| [`utils/cells.js`](../../utils/cells.js) | `itemRows`, `KEY_VALUE_ITEM`, `FIELD_ROW_ITEM` (the item rows of a block: by model in the editor, by their cells on the page), `withoutTabCells` (drops the empty cell AEM renders for each dialog tab of an item model), `m | `report-list.js`: { itemRows, matchCells } |
| [`utils/environment.js`](../../utils/environment.js) | `prefersReducedMotion`, `scrollBehavior`, `isEditing`, `isInEditor`, `isAuthor` (the page is rendered by AEM author, which has no query index) | `report-list.js`: { isAuthor, isEditing } |
| [`utils/ids.js`](../../utils/ids.js) | `nextInstance`, `uniqueId`, `createIdFactory` (unique ids per block instance), `availableId` (an authored id kept, suffixed -2, -3, ... only when taken) | `report-list.js`: { availableId, uniqueId } |
| [`utils/placeholders.js`](../../utils/placeholders.js) | `getPlaceholders`, `loadPlaceholders`, `fillPlaceholder` (UI text from the locale's placeholders, with English fallbacks) | `report-list.js`: { getPlaceholders } |
| [`utils/properties.js`](../../utils/properties.js) | `readProperties`, `textOf`, `isOn`, `isOnByDefault` (a toggle that defaults to on), `optionOf`, `normalizeKey`, `textSource` (key-value block properties) | `report-list.js`: { readProperties, textOf } |
| [`utils/urls.js`](../../utils/urls.js) | `toSitePath` (AEM content paths to published paths, e.g. `/content/tcs-corp/de/de-de/x.html` → `/de-de/x`); `safeDecode` (decodeURIComponent that never throws) | `report-list.js`: { toSitePath } |

<!-- END GENERATED: files -->

- **JavaScript (`report-list.js`):** `decorate` reads the properties (`readProperties`), the Report rows (`itemRows` with `KEY_VALUE_ITEM`; cells matched by `matchCells`: title, year, file), loads the placeholders, groups the complete reports (`groupByYear`), builds the heading (`buildHeading`), the tabs and More (`buildYears`, only with more than one group) and the panels, and replaces the block's children.
- **Data (`report-list-data.js`, pure):** `visibleYearsOf`, `normalizeYear`, `compareYearsNewestFirst`, `groupByYear`, `splitYears`; unit tested in `test/report-list/report-list-data.test.mjs`.
- **CSS (`report-list.css`):** mobile first, heading size from 641px; icons as CSS masks; the tablist uses `display: contents` so tabs and More wrap in one flex row.
- **Input DOM:** key-value rows `title | <hN>`, `visibleYears | n`, `yearOrder | value`, or (as Table List reads them) single-cell rows in model order, matched by content (`readSettings`: a heading or text, a 1–3 digit number, `authored`). Report rows have three or more cells (title, year, file link; a leading `report-list-item` cell written by the importer is dropped). In the editor rows carry `data-aue-model="report-list-item"`.
- **Rendered DOM:** `div.report-list` > `hN.report-list-title`, `div.report-list-years` (`div.report-list-tabs[role=tablist]` > `button.report-list-tab[role=tab]`, `div.report-list-more` > `button.report-list-more-button` + `ul.report-list-more-menu` > `li` > `button.report-list-more-option`), `div.report-list-panel[role=tabpanel]` > `ul.report-list-items` > `li.report-list-item` (the row's instrumentation) > `a.report-list-link[download]` > `span.report-list-name`, hidden text, `span.report-list-icon`. Without tabs: the `ul` directly. Editor only: `ul.report-list-pending` with editor item placeholders.
- **Decoration flow:** asynchronous (placeholders); click and key listeners on the tabs and More; one document click listener per block with More, removed once the block is re-rendered.
- **Universal Editor:** the year shown is remembered per block resource across re-renders; `aue:ui-select` on a report opens its year.
- **Exports:** default `decorate`; the data module's helpers.

## Extending the Block

1. **A dialog field:** edit `blocks/report-list/_report-list.json`, run `npm run build:json`, `npm run lint` and `npm run build:docs`.
2. **A Report field (e.g. a date or file size):** add it to the item model, `ITEM_FIELDS` and `ITEM_MATCHERS` (keep the matchers distinct so unset fields don't shift the cells), and render it in `buildReport`.
3. **Delivery rules:** names ending in Text, Title, Type, Alt or MimeType collapse into their base field (`titleType` does on purpose).
4. **Accessibility and data layer:** names from placeholders (add keys to every locale sheet).
5. **Tests:** extend `test/report-list/report-list-data.test.mjs` for new grouping logic.
6. **Other containers:** to offer the block in Columns Container columns or Tabs Containers, add `report-list` to their filters (`blocks/columns-container/_columns-container.json`, `blocks/tabs/_tabs.json`) and run `npm run build:json`.

## For Site Administrators

- **Availability:** offered in Sections (`models/_section.json` filter `section`); the `report-list` filter allows only Report.
- **Model governance:** `blocks/report-list/_report-list.json`.
- **Publishing dependencies:** the locale's placeholders sheet; the PDFs in the DAM (published).
- **Localization:** translate headings, titles and year labels per locale; the placeholder keys must exist in every locale.

| Dependency | Purpose | Location | Impact if unavailable |
| ---------- | ------- | -------- | --------------------- |
| Placeholders sheet | `reportListYears` (Financial years), `reportListMore` (More), `reportListDownload` (Download), `reportListOtherYear` (Other), `reportListEmpty` (editor hint) | `/{locale}/placeholders.json` | English fallbacks |
| Icons | Download and chevron masks | `icons/download.svg`, `icons/chevron-down.svg` | No visible icons |
| DAM files | The reports | AEM Assets (published) | 404 on download |

## For Architects

- **Role:** a downloadable document list grouped by year.
- **Content model:** key-value container (`report-list`) with item children (`report-list-item`); tabs derived from the items' Financial year.
- **Rendering and data source:** client-side decoration of authored HTML; only the placeholders sheet is fetched.
- **Dependencies:** `decorators/heading-decorator.js`, `decorators/editor-item-decorator.js`, `decorators/a11y-decorator.js`, `decorators/data-layer-decorator.js`, `utils/cells.js`, `utils/properties.js`, `utils/urls.js`, `utils/ids.js`, `utils/environment.js`, `utils/placeholders.js`, `utils/analytics.js`, `scripts/scripts.js` (`moveInstrumentation`).
- **Data layer / Web SDK / Target:** central tracking plus `cmp:show`; Tags, Web SDK and Target aren't configured.
- **Consent and identity:** none; no personal data.
- **Caching:** the content is part of the page HTML cached by the CDN.
- **Performance:** no images; all panels are in the DOM (hidden), suitable for the first section.
- **Security:** only `/` and `http(s)` destinations; text via `textContent`.
- **Scalability:** every report is rendered; very long lists (hundreds) make a larger DOM.

```mermaid
graph LR
  AEM[AEM authored block HTML] --> RL[blocks/report-list/report-list.js]
  RL --> Data[report-list-data.js]
  RL --> Cells[utils/cells.js]
  RL --> Props[utils/properties.js]
  RL --> Heading[decorators/heading-decorator.js]
  RL --> Placeholders[utils/placeholders.js]
  Placeholders --> Sheet["/{locale}/placeholders.json"]
  RL --> Analytics[utils/analytics.js]
  Analytics --> ACDL[window.adobeDataLayer]
```

## For QA and Support Teams

| Test ID | Scenario | Configuration | Expected result |
| ------- | -------- | ------------- | --------------- |
| REPORT-LIST-QA-01 | Default | 6 years of reports, defaults | 4 tabs newest first, More with 2 years, newest selected |
| REPORT-LIST-QA-02 | More | Choose a year in More | Its reports shown; More shows the year, bold with brand underline; no tab selected |
| REPORT-LIST-QA-03 | Few years | 2 years | 2 tabs, no More |
| REPORT-LIST-QA-04 | No years | Reports without Financial year | List without tabs |
| REPORT-LIST-QA-05 | Mixed | Some reports without year | Last tab "Other" |
| REPORT-LIST-QA-06 | Year order | As authored | Tabs in authored order |
| REPORT-LIST-QA-07 | Years shown as tabs | 2 | 2 tabs, the rest under More |
| REPORT-LIST-QA-08 | Missing file | Report without File | Not on the page; placeholder in the editor |
| REPORT-LIST-QA-09 | Keyboard | Arrow keys, Home / End, Arrow Down on More, Escape | As in the Accessibility table |
| REPORT-LIST-QA-10 | Viewports | 390, 768, 1440px | Heading 28 / 48 / 48px; tabs wrap on mobile; no horizontal scroll |
| REPORT-LIST-QA-11 | Data layer | Choose a year; click a report | `cmp:show` with the year; `cmp:click` with `xdm:linkType: download` |
| REPORT-LIST-QA-12 | Editor | Select a report of an older year in the content tree | Its year opens |
| REPORT-LIST-QA-13 | Dark section | Section Style Dark | Text and dividers light (theme tokens) |

## Troubleshooting

| Symptom | Likely cause | Diagnostic steps | Resolution | Verification |
| ------- | ------------ | ---------------- | ---------- | ------------ |
| Two tabs for one year | The year written differently (dash, spaces) | Compare the reports' Financial year | Use the same text | One tab |
| A report is missing | No Title or File, or an unsupported File | Select the report in the editor | Fill Title and File | Row shown |
| Download gives 404 | The PDF isn't published | Open the file URL on aem.live | Publish the asset | File downloads |
| Tabs in a strange order | Year labels without a leading number, or Year order As authored | Check the labels and Year order | Start labels with the year; Newest first | Newest first |
| Block missing on the page | No complete report | Check the reports | Add reports with Title and File | Block shown |

Evidence to collect: page URL, viewport width, the block's `.plain.html` rows, console messages, the `window.adobeDataLayer` entries. No credentials or tokens.

## Performance Considerations

- **Initialization:** decorated with its section; waits for the placeholders sheet (shared, cached).
- **Images:** none; icons are CSS masks.
- **Dynamic imports / requests:** none of its own.
- **DOM size:** every report of every year is rendered (hidden panels).
- **Listeners / observers:** tab and menu listeners; one document click listener per block with More.
- **Layout shift risks:** the block rebuilds its children on decoration; selected and other tabs have the same height.
- **High-cost configurations:** hundreds of reports.

## Security and Privacy

- File values are accepted only as `/path` or `http(s)://…`; anything else (e.g. `javascript:`) is ignored. Same-origin paths are normalized with `toSitePath`.
- Titles and years are set with `textContent`.
- No external content, query strings or personal data.

## Known Limitations

| Limitation | Impact | Workaround | Planned correction |
| ---------- | ------ | ---------- | ------------------ |
| Offered in Sections only | Not in Columns Container columns or Tabs Containers | Place it in a Section | Not recorded (add to those filters if needed) |
| Year is free text | Different spellings create different tabs | Same text per year | Not recorded |
| The More menu isn't drawn in the Figma file | Its look uses the design system's tokens | — | Design review |
| Bulk import (md2jcr) drops the block's own properties | Content converted by the import tooling gets the template defaults (H2, 4 years, Newest first) and no Heading; key-value rows even become Report items. The same holds for Table List and Media Contacts (any key-value block with items) | Author the block in Universal Editor, or set the Heading after import | Converter limitation, not recorded |
| The download attribute applies only to same-origin files | Files on another host open in the browser | — | Not recorded |
| No file size or type shown | Visitors don't see the size | Put it in the Title | Not recorded |
| No screenshots in this README yet | — | — | Capture on the feature preview |

## Related Documentation

- [Blocks documentation](../README.md)
- [Table List](../table-list/README.md), [Tabs](../tabs/README.md)
- Model: [`_report-list.json`](_report-list.json)

<!-- BEGIN GENERATED: usage (npm run build:docs) -->

No block library or curated design page using this block was recorded in the library snapshot.

Project-wide standards: [knowledge base](../../docs/handover/knowledge-base/README.md) ([block governance](../../docs/handover/knowledge-base/blocks.md)).

<!-- END GENERATED: usage -->

## Change History

| Version | Change | Source | Date |
| ------- | ------ | ------ | ---- |
| — | New block from the TCS Figma "advance Tab1 - Redesign" (Compliance Reports) | Figma node 5578:25428 | 21 December 2026 |
| — | Review: dark backgrounds (More menu readable, underline follows the theme); properties also read from single-cell rows; importer component id cell | Review | 21 December 2026 |
