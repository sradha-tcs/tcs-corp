# Report List

The Report List shows downloadable reports (compliance reports, governance filings, audit reports) under a heading, grouped into financial year tabs. The newest years are tabs; the older years are in a **More** menu (below desktop the menu lists every year). Each report is a row with its title, the download icon (the Download link) and a divider. It works as the Compliance Reports on tcs.com (Investor Relations, Corporate Sustainability) with the look of the TCS Figma "advance Tab1 - Redesign" (Compliance Reports, node 5578:25428, desktop, tablet and mobile frames). It is a key-value block: the reports are **Report Item** children added with Add, and the tabs are built from their Financial Year, in the order of the block's **Financial Years** list (years not listed follow, newest first).

| Attribute | Value |
| --------- | ----- |
| Technical name | `report-list` (model `report-list`, template name "Report List"); item `report-list-item` (model `report-list-item`, template name "Report") |
| Display name | Report List; item Report Item |
| Block type | Key-value block (`key-value: true`) with item children |
| Status | Active |
| Parent / children | Parent: Section (filter `section`). Children: Report Item (`report-list-item`), filter `report-list` |
| Owner / version / date | Not recorded / Not recorded / 21 December 2026 |

## Overview

- **Business purpose:** publishes regulatory and investor documents (quarterly governance filings, share capital audit reports, related party disclosures) by financial year, so visitors find the current year at once and older years one click away.
- **User experience:** styled as the TCS Figma (desktop, tablet and mobile frames), working as the Compliance Reports on tcs.com (Investor Relations, Corporate Sustainability). The heading, then a row of underlined year tabs (the selected one bold with a brand underline) and More with a chevron, styled as a tab; they wrap onto more lines on small screens (3 + 2 on phones). More opens a menu: the older years on desktop (1024px and wider), every year below desktop (the selected one ticked). Below, the reports of the selected year: each row has its title, the download icon at its end (the Download link) and a divider, on all widths.
- **Templates / page types:** any page (offered in Sections); typically investor relations and compliance pages.
- **Data source:** authored fields only; UI text (More, Financial years, Download, Other) from the locale's placeholders. No query index, sheets or page metadata. With **Report Source DAM folder per tab**, the editor lists the published PDFs below each Folder Tab's DAM folder, newest first, and saves the list in the Folder Tab (a hidden field), which the published page reads (KB-D-122); no Report Items are created.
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
A = Report Source
B = Heading
C = Heading Type
D = Financial Years (comma separated)
E = Years shown as tabs
F = More label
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
The dialog of the Report Item properties in Universal Editor, with the fields of the table "Fields — Report Item" in Authorable Fields below.

Annotations:
A = Report Title
B = Financial Year
C = Report PDF
```

```text
[Screenshot Placeholder]

File name:
report-list-folder-dialog-folder-tab-desktop.png

Purpose:
The Folder Tab tab of the Folder Tab properties in Universal Editor, with the fields of the table "Folder Tab tab — Folder Tab" in Authorable Fields below.

Annotations:
A = Financial Year
B = DAM Folder
C = PDF list (saved by the editor)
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
The Report List at 390px: the 28px heading, the tabs wrapped 3 + 2 with More, the report titles wrapped next to the download icon.

Annotations:
A = Heading
B = Wrapped tabs
C = Report row
```

## For Content Authors

1. **Add the block.** In Universal Editor select a Section, use **Add (+)** and choose **Report List**.
2. **Open its properties.** Select the Report List (not a report); the properties panel has the tabs **Content** and **Additional**.
3. **Enter the heading (Content tab).** Heading (e.g. Compliance Reports) and Heading Type (H2, H3, H4).
4. **Set the tabs (Content tab).** Financial Years (comma separated, e.g. 2025-26, 2024-25, 2023-24): the tab order; empty shows all years newest first. Years shown as tabs (1–10, default 4): the first years as tabs, the others under More. More label: the button's text (default More).
5. **Choose the Report Source (Content tab).** **Individual PDFs** (the default; every Report List authored before uses it): add each report yourself (step 6). **DAM folder per tab**: the PDFs of a DAM folder per financial year are added for you (step 6b).
6. **Add the reports (Individual PDFs).** Select the Report List and use **Add (+)** → **Report Item**. Fill Report Title, Financial Year (e.g. 2025-26) and Report PDF (pick the PDF in the DAM). Repeat for every report; within a year the reports are listed in content tree order (drag to reorder).
   **6b. Add the folders (DAM folder per tab).** Select the Report List and use **Add (+)** → **Folder Tab**; fill **Financial Year** (e.g. 2025-26, the tab) and **DAM Folder** (the folder of that year's PDFs in AEM Assets, e.g. `/content/dam/tcs-corp/investors/compliance/2025-26`, or the folder's address in AEM Assets); add one Folder Tab per year, in the tab order. The tab lists every **published** PDF in the folder and its subfolders at once, **newest first** (the date the PDF was added to AEM Assets), titled with the PDF's DAM Title (else its file name), as in the Figma design; no Report Items are added. PDFs that were never published or were unpublished aren't listed: publish a PDF in AEM Assets, then open the page in the editor again and publish it. To change the order, the dates can't be edited: the newest upload comes first. The block saves each folder's PDF list in its Folder Tab (a field not shown in the dialog) for the published page; a line under the block says when it did. To change a title, change the PDF's Title in AEM Assets. When PDFs are added, published, unpublished or removed in the DAM later, open the page in the editor again (it saves the new lists) and publish it.
7. **Preview** in Universal Editor Preview or on aem.page, at mobile (up to 640px), tablet (641–1023px) and desktop (1024px and wider).
8. **Publish** the page and the PDFs: DAM files other than images are served only once published; with DAM folder per tab, publish the page after opening it in the editor so the site gets the folders' current PDFs.
9. **Validate the published output:** every year tab shows its reports; every row downloads its file.

- **Minimum required:** reports with a Report Title and a Report PDF (reports without them aren't shown on the page; in the editor they are placeholders).
- **Recommended:** a Heading; a Financial Year on every report, written the same way for the same year (and in the Financial Years list).
- **Optional:** Heading Type, Financial Years, Years shown as tabs, More label, the Additional tab.
- **DAM folder per tab:** a Folder Tab with a Financial Year and a DAM Folder for every year.

## Authorable Fields

<!-- BEGIN GENERATED: fields (npm run build:docs) -->

### Report List (`report-list`)

Model `report-list`; template name "Report List" (the block class AEM renders); key-value block (one row per property); children: `report-list-item`, `report-list-folder`.

Stored on a new component (definition template): `headingType` = `"h2"`, `visibleYears` = `4`.

#### Content tab — Report List

| Field label | Property | Type | Required | Default | Allowed values | Author guidance | Example |
| ----------- | -------- | ---- | -------- | ------- | -------------- | --------------- | ------- |
| Report Source | `classes_reportsource` | select | No | "" | Individual PDFs (""), DAM folder per tab (`report-source-folder`) | Individual PDFs: add a Report Item per report. DAM folder per tab: add a Folder Tab per financial year with the DAM folder of its PDFs; the tab lists every PDF below the folder (subfolders too). Opening the page in the editor brings its reports up to date with the folders; publish the page to show changes on the site. Delivered as a block class. | — |
| Heading | `heading` | text | No | — | — | The heading above the year tabs, e.g. Compliance Reports. | — |
| Heading Type | `headingType` | select | No | `h2` | H2 (`h2`), H3 (`h3`), H4 (`h4`) | Delivered with `heading` (field collapse). | — |
| Financial Years (comma separated) | `financialYears` | text | No | — | — | The year tabs in their order, e.g. 2025-26, 2024-25, 2023-24. Years of reports not listed follow, newest first; leave empty to show all years newest first. A year without reports gets no tab. | — |
| Years shown as tabs | `visibleYears` | number | No | `4` | numberMin: 1; numberMax: 10; customErrorMsg: Years shown as tabs must be between 1 and 10. | How many years are shown as tabs; the others are under More. | — |
| More label | `moreLabel` | text | No | — | — | The text of the button that opens the older years. Default: More (in the page language). | — |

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

### Report Item (`report-list-item`)

Model `report-list-item`; template name "Report Item" (the block class AEM renders).

#### Fields — Report Item

| Field label | Property | Type | Required | Default | Allowed values | Author guidance | Example |
| ----------- | -------- | ---- | -------- | ------- | -------------- | --------------- | ------- |
| Report Title | `reportName` | text | Yes | — | — | The report name shown in the list, e.g. Share Capital Audit Report for the quarter ended June 30, 2025. | — |
| Financial Year | `financialYear` | text | Yes | — | — | Example: 2025-26. Reports with the same year are listed in one tab. | — |
| Report PDF | `reportFile` | aem-content | Yes | — | — | The report to download: a PDF from the DAM or a URL. | — |

### Folder Tab (`report-list-folder`)

Model `report-list-folder`; template name "Folder Tab" (the block class AEM renders).

#### Folder Tab tab — Folder Tab

| Field label | Property | Type | Required | Default | Allowed values | Author guidance | Example |
| ----------- | -------- | ---- | -------- | ------- | -------------- | --------------- | ------- |
| Financial Year | `folderYear` | text | Yes | — | — | The tab of the folder's reports, e.g. 2025-26. Folder Tabs give the tab order. | — |
| DAM Folder | `folderPath` | text | Yes | — | regExp: /content/dam/.+; customErrorMsg: Enter the DAM folder's path, e.g. /content/dam/tcs-corp/investors/compliance/2025-26 (an AEM Assets address of the folder works too). | The DAM folder of the year's PDFs, e.g. /content/dam/tcs-corp/investors/compliance/2025-26 (or the folder's address in AEM Assets): every published PDF in it and its subfolders is listed, newest first (the date it was added to AEM Assets), titled with its DAM Title (else its file name). Unpublished PDFs aren't listed. | — |
| PDF list (saved by the editor) | `folderReports` | text | No | — | — | Filled automatically from the DAM Folder when the page is open in the editor, so the published page lists the folder's PDFs. Not shown in the dialog. Shown when `folderTab` is `never shown`. | — |

<!-- END GENERATED: fields -->

Notes the tables can't show:

- **Heading / Heading Type:** Heading Type collapses into the Heading (field collapse): the level is read from the delivered heading element; it changes the semantics only, the Figma size applies to every level.
- **Years shown as tabs:** clamped to 1–10, 4 when empty or not a number. With more years than that, the rest are in the More menu (below desktop the menu lists every year); with fewer, there is no More.
- **Financial Years:** the tab order, comma separated (semicolons and new lines work too; spaces and repeated years are ignored). A listed year without reports gets no tab; years of reports that aren't listed follow, newest first, so no report is hidden. Empty: all years newest first, sorted by their first number (2025-26, 2024-25, …; FY 2024 counts as 2024; labels without a number last).
- **More label:** the text of More; empty: "More" from the placeholders (`reportListMore`). While an older year is shown, the button shows that year.
- **Report Item fields are mandatory:** Report Title, Financial Year and Report PDF are required in the dialog (Universal Editor marks an item missing one of them as invalid). An item still missing its title or PDF is shown in the editor as a placeholder and isn't published.
- **Financial Year (Report Item):** free text; reports with the same text (white space ignored) are one tab. Reports without a year (items authored before the field was mandatory, or imported) are a last tab "Other" (placeholder `reportListOtherYear`); when no report has a year there are no tabs, only the list. A single year shows its list without tabs.
- **File:** a DAM path, a site path or an http(s) URL; AEM content paths become published paths (`toSitePath`); other values (e.g. `mailto:`, `javascript:`) are ignored and the report isn't shown.
- **Report Source (`classes_reportsource`):** Individual PDFs (no class, the default) or DAM folder per tab (`report-source-folder`). It changes what the editor offers, not how the page renders: in both, the page lists the Report Items. With DAM folder per tab, the Folder Tabs' years come first in the tab order, in their content tree order, then the Financial Years list. With Individual PDFs, Folder Tabs are ignored (the editor marks them "Used only with Report Source DAM folder per tab").
- **Folder Tab (`report-list-folder`):** Financial Year (`folderYear`) and DAM Folder (`folderPath`, both mandatory). The DAM Folder is read as authors paste it (`damFolderOf`): `/content/dam/…`, or an AEM Assets address holding the path (`…/assets.html/content/dam/…`, `…?path=%2Fcontent%2Fdam%2F…`), encoded or with spaces; the query, hash, `.html` and trailing slashes are dropped; a file (e.g. `.pdf`) or a value without `/content/dam/` isn't a folder: the editor then shows the Folder Tab as a placeholder quoting the value. In the editor the fields are read by their `data-aue-prop`. A Folder Tab isn't shown on the published page; in the editor it is its year's tab (or a placeholder saying why it has none). Its row has three cells (its dialog tab, then the two fields), so it is told apart from a Report Item on the page by its empty first cell and its folder path.
- **Which PDFs, in which order:** only published PDFs (`jcr:content/cq:lastReplicationAction` Activate: asked for in the query and checked per hit; never published, unpublished (Deactivate) and deleted ones are left out), so the site never lists a download it doesn't serve; newest first by the date the PDF was added to AEM Assets (`jcr:created`, not changed by metadata edits or republishing; PDFs without a date last). Two Folder Tabs with the same Financial Year are listed one after the other, each newest first.
- **Listing and updating:** only in Universal Editor (the page is then served by AEM author, and the requests use your own AEM login and permissions: read access to the folders, write access to the page). Opening or editing the page updates its Report Items when the folders changed; nothing is published. A Folder Tab shows as its year's tab (select the tab to edit it); a Folder Tab without a year or folder, or whose folder has no PDFs, shows as a placeholder saying so ("no published PDFs found in … or its subfolders": check the path and publish the PDFs).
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
D = Financial Years
E = More label
```

### Values to Enter

| Callout | Field | Value | Reason | Expected result |
| ------- | ----- | ----- | ------ | --------------- |
| A | Heading | Compliance Reports | The list heading | H2 heading |
| B | Heading Type | H2 | Under the page H1 | `h2` |
| C | Years shown as tabs | 4 | Four recent years as tabs | Older years under More |
| D | Financial Years | 2025-26, 2024-25, 2023-24, 2022-23, 2021-22 | The tab order | 2025-26 selected first |
| E | More label | (empty) | Default text | More |

- **Author action:** Add (+) → Report List; select it and fill the Content tab.
- **Expected preview:** the heading and the hint "Add Report Items with a report title, a financial year and a report PDF." until reports are added.
- **Business rules:** Years shown as tabs accepts 1–10 (the dialog validates it).
- **Validation:** heading level fits the page outline.
- **Common mistakes:** setting Years shown as tabs to the number of reports instead of years.

### Authoring Step 2: Add the reports

```text
[Screenshot Placeholder]

File name:
report-list-authoring-step-2.png

Purpose:
A Report Item selected in the content tree with its fields.

Annotations:
A = Report Title
B = Financial Year
C = Report PDF
```

### Values to Enter

| Callout | Field | Value | Reason | Expected result |
| ------- | ----- | ----- | ------ | --------------- |
| A | Report Title | Share Capital Audit Report for the quarter ended June 30, 2025 | The name visitors read | Row text |
| B | Financial Year | 2025-26 | The tab of the report | Listed under 2025-26 |
| C | Report PDF | The PDF in the DAM (asset picker) | The download | Row downloads the PDF |

- **Author action:** select the Report List, Add (+) → Report Item; repeat; drag to reorder within a year.
- **Expected preview:** a tab per year; selecting a report in the content tree opens its year.
- **Business rules:** a report without a Report Title or Report PDF is a placeholder in the editor and isn't shown on the page.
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

Two Report Sources share the rendering. Personalization and fallback: none; the authored reports render.

### Default (`report-list`)

- **Purpose / when to use:** downloadable reports by year.
- **Fields:** Heading, Heading Type, Financial Years, Years shown as tabs, More label; per Report Item: Report Title, Financial Year, Report PDF.
- **Dialog:** Content and Additional.
- **Rendering:** heading, year tabs with More (only with more than one year), one panel per year with a list of rows.
- **Responsive:** tabs and More wrap onto more lines; titles wrap next to the icon.
- **Accessibility:** ARIA tabs; More is a disclosure button with a menu of buttons.
- **Data layer:** `cmp:show` for the year shown; download clicks captured centrally.

### DAM folder per tab (`report-source-folder`)

- **Purpose / when to use:** many reports per year kept in one DAM folder per year, so authors don't add every report by hand.
- **Fields:** Report Source DAM folder per tab; per Folder Tab: Financial Year, DAM Folder and the saved PDF list (`folderReports`, hidden in the dialog).
- **Dialog:** Content and Additional; the Folder Tab has one tab.
- **Rendering:** as Default (Figma); the Folder Tabs give the tab order; each tab lists its folder's published PDFs, newest first; in the editor the tabs list the folders' PDFs as they are now, each tab carrying its Folder Tab's instrumentation; Folder Tabs not shown as a tab become placeholders; `p.report-list-sync[role=status]` says when the Report Items were updated.
- **Accessibility:** as Default; the editor's update line is a `role="status"`.
- **Data layer:** as Default.

## Complete Authoring Example

Scenario: Compliance Reports of the investor relations page (the Figma content).

| Field | Example value | Guidance |
| ----- | ------------- | -------- |
| Heading | Compliance Reports | H2 |
| Years shown as tabs | 4 | 2025-26 to 2022-23 as tabs |
| Financial Years | 2025-26, 2024-25, 2023-24, 2022-23, 2021-22 | The tab order |
| Report 1 | Integrated Filing - Governance Report for the quarter ended September 30, 2026 / 2025-26 / its PDF | Same year text for all 2025-26 reports |
| Report 2 | Share Capital Audit Report for the quarter ended March 31, 2025 / 2024-25 / its PDF | — |
| Reports of 2021-22 and older | Report Title / Financial Year / Report PDF | Shown under More |

Steps: add the Report List; fill the heading; add the reports; preview at 375, 768 and 1440px; publish the page and the PDFs.

- **Expected output:** the tabs 2025-26, 2024-25, 2023-24, 2022-23 and More (2021-22, 2020-21); the 2025-26 reports listed first.
- **Responsive:** tabs on two lines (3 + 2) at 390px; one line at 768px and wider (with the More label).
- **Accessibility:** tabs announced as "2025-26, tab, selected, 1 of 4"; Download links as "Download {title}, link".
- **Analytics / data layer:** `report-list-1` (or the Anchor ID) in the data layer; year panels `report-list-1-year-{n}`; `cmp:show` when a year is chosen; `cmp:click` with `xdm:linkType: download` on a report.
- **Personalization fallback:** none.
- **Pre-publish checklist:** every year written the same way; every report has a File; PDFs published; Years shown as tabs as intended.

## Content and Asset Guidelines

- **Heading:** up to about 50 characters (recommendation, not enforced).
- **Report titles:** the document's full name, plain text; expect two to three lines on mobile.
- **Financial Year:** a short label, the same text for the same year (e.g. 2025-26) in the reports and the Financial Years list; start with the year number so unlisted years sort newest first.
- **Files:** PDFs in the DAM, published with the page; descriptive file names.
- **Images and icons:** none authored; the icons are `icons/download.svg` and `icons/chevron-down.svg` masks.
- **Min / max items:** no limit in code; all reports of the selected year are shown. Recommended at most about 20 reports per year.
- **Missing content:** a report without a Title or File isn't shown; without reports the block isn't shown on the page.

## Accessibility

- **Semantic HTML:** the year tabs are `role="tablist"` (`aria-label` "Financial years") with `role="tab"` buttons (`aria-selected`, `aria-controls`); each year is a `role="tabpanel"` labelled by its tab (older years by More) with a `ul` of reports.
- **Headings:** the heading at Heading Type (H2–H4); the reports aren't headings.
- **Keyboard and focus:** Tab reaches the selected tab, More, the panel and each Download link; the global focus ring shows on every control.
- **Accessible names:** the download icon is a link named "Download {title}" (visually hidden text: placeholder `reportListDownload` and the title); the icons and the tick are decorative (`aria-hidden`, CSS). Its target is 28 × 28px (WCAG 2.5.8).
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
| Enter / Space on More | Opens or closes the menu: the older years on desktop, every year below desktop |
| Arrow Down on More | Opens the menu and focuses the year shown, else the first |
| Arrow Up / Arrow Down, Home / End in the menu | Moves between the years shown in the menu |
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
| Download link | `cmp:click` | `xdm:linkURL`, `xdm:linkType` `download`, `dc:title` ("Download {title}") | Download |

## Personalization

This block does not currently expose verified personalization behavior. There is no Adobe Target or Adobe Journey Optimizer integration in the repository.

## Responsive Behavior

| Viewport | Layout | Image behavior | Interaction behavior |
| -------- | ------ | -------------- | -------------------- |
| Mobile (up to 640px) | Heading 28 / 34px semibold; tabs and More wrap (32px apart, 3 + 2 on a 402px phone); More's menu lists every year, the selected one ticked; titles wrap next to the 20px icon | No images; SVG masks | Tap a tab or More |
| Tablet (641–1023px) | Heading 48 / 58px; tabs and More on one line when they fit; More's menu as on mobile | — | As mobile |
| Desktop (1024px and wider) | As tablet, in the page gutter; More's menu lists the older years only | — | Hover colours the download icon and darkens the tab text |

Figma values (all widths unless noted): 51px between the heading, the tabs and the list; tabs 4 / 12px padding with a 1px underline, 32px apart, the row inset 12px; report rows 12px padding, 16px apart, 30px between title and icon, the divider 12px below the text; text 16 / 24px. The block padding is `--page-block-padding` (40 / 80 / 120px) and the page gutter in a full-width section (the Figma frames' 62px padding is the design canvas; the project's collection section spacing applies, KB-D-087). Colours are the semantic tokens listed in `report-list.css` (Figma #1853a0 underline → `--color-text-brand` #216ac3; #626262 → `--color-border-neutral-secondary` #767676), so dark sections invert them (the underline turns light blue). The More menu keeps a white surface on every background, with `--color-text-neutral` text and a `--color-border-brand-secondary` focus ring, which the dark theme contract doesn't change. The Figma file mixes Lato and Roboto in the tabs and rows; the block uses the site's Inter, with the same line height for selected and other tabs so choosing a year doesn't move the layout.

## For Developers

<!-- BEGIN GENERATED: files (npm run build:docs) -->

```text
blocks/report-list/
├── README.md
├── _report-list.json
├── report-list-dam.js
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
| [`utils/cells.js`](../../utils/cells.js) | `itemRows`, `KEY_VALUE_ITEM`, `FIELD_ROW_ITEM` (the item rows of a block: by model in the editor, by their cells on the page), `withoutTabCells` (drops the empty cell AEM renders for each dialog tab of an item model), `m | `report-list.js`: { itemRows, matchCells, withoutTabCells } |
| [`utils/environment.js`](../../utils/environment.js) | `prefersReducedMotion`, `scrollBehavior`, `isEditing`, `isInEditor`, `isAuthor` (the page is rendered by AEM author, which has no query index) | `report-list.js`: { isAuthor, isEditing } |
| [`utils/ids.js`](../../utils/ids.js) | `nextInstance`, `uniqueId`, `createIdFactory` (unique ids per block instance), `availableId` (an authored id kept, suffixed -2, -3, ... only when taken) | `report-list.js`: { availableId, uniqueId } |
| [`utils/placeholders.js`](../../utils/placeholders.js) | `getPlaceholders`, `loadPlaceholders`, `fillPlaceholder` (UI text from the locale's placeholders, with English fallbacks) | `report-list.js`: { getPlaceholders } |
| [`utils/properties.js`](../../utils/properties.js) | `readProperties`, `textOf`, `isOn`, `isOnByDefault` (a toggle that defaults to on), `optionOf`, `normalizeKey`, `textSource` (key-value block properties) | `report-list.js`: { readProperties, textOf } |
| [`utils/urls.js`](../../utils/urls.js) | `toSitePath` (AEM content paths to published paths, e.g. `/content/tcs-corp/de/de-de/x.html` → `/de-de/x`); `safeDecode` (decodeURIComponent that never throws) | `report-list.js`: { toSitePath } |

<!-- END GENERATED: files -->

- **Model and code:** the script reads exactly the fields of `_report-list.json`, by their names there: `BLOCK_FIELDS` (`heading`, `headingType`, `financialYears`, `visibleYears`, `moreLabel`), `ITEM_FIELDS` (`reportName`, `financialYear`, `reportFile`), `BLOCK_MODEL` / `ITEM_MODEL` and `VISIBLE_YEARS` (the default and limits of `visibleYears`) in `report-list-data.js`; `fieldKey` gives the lower-cased key AEM delivers. The Additional tab's `classes_*` fields arrive as block classes (shared decorators). `test/report-list/report-list-data.test.mjs` compares these lists with the JSON, so the test fails when a field is renamed, added or removed in only one of them.
- **JavaScript (`report-list.js`):** `decorate` reads the properties (`readSettings`: `readProperties`, else single-cell rows), the Report Item rows (`itemRows` by their model, else rows of three or more cells; cells matched by `matchCells`: `reportName`, `financialYear`, `reportFile`), loads the placeholders, groups the complete reports (`groupByYear`), builds the heading (`buildHeading`), the tabs and More (`buildYears`, only with more than one group) and the panels, and replaces the block's children.
- **DAM folder per tab:** `report-list.js` reads the Folder Tab rows (`itemRows` by `report-list-folder`, else `isFolderRow`: three or four cells, the first empty, the third a DAM folder; `readFolders` with `withoutTabCells` / `matchCells`, in the editor by `data-aue-prop`: year, folder, the saved list `folderReports` decoded with `decodeFolderReports`) and leaves them out of the reports; their years come first in the year list (with `report-source-folder`). On the page the tabs list each Folder Tab's saved list plus the Report Items of files outside the folders (`folderOfFile`). In Universal Editor (block with `data-aue-resource`) it imports `report-list-dam.js` (`readFolderPdfs`): `listFolderPdfs` asks the author's QueryBuilder for the published assets below each folder (`pdfQueryUrl`: subfolders included, `type=dam:Asset`, `property=jcr:content/cq:lastReplicationAction` = `Activate` (`PUBLISHED_PROPERTY` / `PUBLISHED_VALUE`), `orderby=@jcr:created` descending, all hits, `p.hits=full`, `p.nodedepth=2`), keeps the published PDFs newest first (`pdfsOf`: `.pdf` or `application/pdf`, not `/subassets/`, `isPublished` per hit, sorted by `createdOf` (`jcr:created`) with undated ones last; `reportTitleOf`: DAM Title, else the file name), `assignPdfs` gives each PDF to its most specific Folder Tab; the tabs show these lists, the tab buttons carry their Folder Tab's instrumentation (`group.source`; More options for older years), and `aue:ui-select` on a tab shows it. Then `syncFolders` runs `planSync` (each Folder Tab whose saved list differs from `encodeFolderReports` of its PDFs; the Report Items of PDFs in a Folder Tab's folder, made by an earlier version, to delete) and `applySync` (CSRF token `/libs/granite/csrf/token.json`, Sling POST servlet: `folderReports` on the Folder Tab, `:operation=delete` on the Report Item), one request after another; lists saved in this editor session aren't saved again on re-render (`savedChanges`). Errors: `FolderError` (`step` folder / save, `status`, `folder`). All requests are same-origin with the author's session (no host, token or id in the code); unit tested with a stand-in `fetch` in `test/report-list/report-list-dam.test.mjs`.
- **Data (`report-list-data.js`, pure):** the model's field lists (above), `SOURCE_FOLDER_CLASS`, `FOLDER_MODEL`, `FOLDER_FIELDS`, `damFolderOf`, `pathOf`, `folderOfFile`, `encodeFolderReports` / `decodeFolderReports` (the saved list: JSON `[[path, title], …]`), `resourcePathOf`, `visibleYearsOf`, `normalizeYear`, `parseYearList`, `compareYearsNewestFirst`, `groupByYear`, `splitYears`; unit tested in `test/report-list/report-list-data.test.mjs` and `report-list-dam.test.mjs`.
- **CSS (`report-list.css`):** mobile first, heading size from 641px; from 1024px the tab years' options of More (`report-list-more-option-tab`) are hidden; icons as CSS masks, the tick drawn with borders; the tablist uses `display: contents` so tabs and More wrap in one flex row.
- **Input DOM:** key-value rows `heading | <hN>`, `financialYears | list`, `visibleYears | n`, `moreLabel | text`, or (as Table List reads them) single-cell rows in model order, matched by content (`readSettings`: a heading or text, a comma separated year list, a 1–3 digit number, text). Report Item rows have three or more cells (Report Title, Financial Year, Report PDF link; a leading `report-list-item` cell written by the importer is dropped). In the editor rows carry `data-aue-model="report-list-item"`.
- **Rendered DOM:** `div.report-list` > `hN.report-list-title`, `div.report-list-years` (`div.report-list-tabs[role=tablist]` > `button.report-list-tab[role=tab]`, `div.report-list-more` > `button.report-list-more-button` (`span.report-list-more-label`, `span.report-list-chevron`) + `ul.report-list-more-menu` > `li` (`li.report-list-more-option-tab` for the tab years) > `button.report-list-more-option` (`aria-current` on the year shown)), `div.report-list-panel[role=tabpanel]` > `ul.report-list-items` > `li.report-list-item` (the row's instrumentation) > `div.report-list-row` > `p.report-list-name`, `a.report-list-link[download]` > `span.report-list-icon`, hidden "Download {title}". Without tabs: the `ul` directly. Editor only: `ul.report-list-pending` with editor item placeholders.
- **Decoration flow:** asynchronous (placeholders); click and key listeners on the tabs and More; one document click listener per block with More, removed once the block is re-rendered.
- **Universal Editor:** the year shown is remembered per block resource across re-renders; `aue:ui-select` on a report opens its year.
- **Exports:** default `decorate`; the data module's helpers.

## Extending the Block

1. **A dialog field:** edit `blocks/report-list/_report-list.json` and `BLOCK_FIELDS` (plus `PROPERTY_MATCHERS` in `report-list.js`), read it with `field('<name>')`, run `npm run build:json`, `npm run lint` and `npm run build:docs`.
2. **A Report field (e.g. a date or file size):** add it to the item model, `ITEM_FIELDS` (`report-list-data.js`) and `ITEM_MATCHERS` (keep the matchers distinct so unset fields don't shift the cells), and render it in `buildReport`.
3. **Delivery rules:** names ending in Text, Title, Type, Alt or MimeType collapse into their base field (`headingType` does on purpose: it becomes the heading's level).
4. **Accessibility and data layer:** names from placeholders (add keys to every locale sheet).
5. **Tests:** extend `test/report-list/report-list-data.test.mjs` for new grouping logic; its model test checks the field lists against the JSON.
6. **Other containers:** to offer the block in Columns Container columns or Tabs Containers, add `report-list` to their filters (`blocks/columns-container/_columns-container.json`, `blocks/tabs/_tabs.json`) and run `npm run build:json`.

## For Site Administrators

- **Availability:** offered in Sections (`models/_section.json` filter `section`); the `report-list` filter allows only Report.
- **Model governance:** `blocks/report-list/_report-list.json`.
- **Publishing dependencies:** the locale's placeholders sheet; the PDFs in the DAM (published).
- **Localization:** translate headings, titles and year labels per locale; the placeholder keys must exist in every locale.

| Dependency | Purpose | Location | Impact if unavailable |
| ---------- | ------- | -------- | --------------------- |
| Placeholders sheet | `reportListYears` (Financial years), `reportListMore` (More), `reportListDownload` (Download), `reportListOtherYear` (Other), `reportListEmpty` (editor hint); editor only (DAM folder per tab): `reportListFolderTab`, `reportListFolderUnused`, `reportListFolderNoYear`, `reportListFolderNoPath`, `reportListFolderBadPath`, `reportListFolderReadError`, `reportListFolderNoPdfs`, `reportListFolderCount`, `reportListFolderEmpty`, `reportListFolderSaving`, `reportListFolderSaved`, `reportListFolderSaveError` | `/{locale}/placeholders.json` | English fallbacks |
| Icons | Download and chevron masks | `icons/download.svg`, `icons/chevron-down.svg` | No visible icons |
| DAM files | The reports | AEM Assets (published) | 404 on download |
| AEM author QueryBuilder and Sling POST servlet (DAM folder per tab) | The editor lists the folders and updates the Report Items, with the author's own session and permissions | AEM author (`/bin/querybuilder.json`, `/libs/granite/csrf/token.json`, the page's block node) | The editor shows the Report Items as they are and says the folder couldn't be read or the reports couldn't be updated; the published page is unaffected |

## For Architects

- **Role:** a downloadable document list grouped by year.
- **Content model:** key-value container (`report-list`) with item children (`report-list-item`; with Report Source DAM folder per tab also `report-list-folder`); tabs derived from the items' Financial Year, ordered by the Folder Tabs and the Financial Years list.
- **DAM folder per tab (KB-D-122, Proposed):** an author-time listing, not a runtime integration: in Universal Editor the block lists the folders' published PDFs, newest first, with the author's QueryBuilder and saves each folder's PDF list in its Folder Tab (hidden field `folderReports`) with the Sling POST servlet, both same-origin with the author's session; no Report Items are created. The published page renders the saved lists, so it shows the folders as they were when the page was last opened in the editor and published. Not chosen: listing the folders on the published page (Dynamic Media with OpenAPI search, needs configuration and approved assets), an AEM backend list per folder, Report Items per PDF (rejected by the user).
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
| REPORT-LIST-QA-04 | No years | Reports without Financial Year | List without tabs |
| REPORT-LIST-QA-05 | Mixed | Some reports without year | Last tab "Other" |
| REPORT-LIST-QA-06 | Financial Years | 2023-24, 2025-26 with reports of 2025-26, 2024-25, 2023-24 | Tabs 2023-24, 2025-26, 2024-25 |
| REPORT-LIST-QA-14 | More label | Older years | More reads Older years |
| REPORT-LIST-QA-07 | Years shown as tabs | 2 | 2 tabs, the rest under More |
| REPORT-LIST-QA-08 | Missing file | Report without File | Not on the page; placeholder in the editor |
| REPORT-LIST-QA-09 | Keyboard | Arrow keys, Home / End, Arrow Down on More, Escape | As in the Accessibility table |
| REPORT-LIST-QA-10 | Viewports | 402, 768, 1440px | As the Figma frames: heading 28 / 48 / 48px; tabs 3 + 2 at 402px, one line at 768 and 1440px; the icon at the end of each row; no horizontal scroll |
| REPORT-LIST-QA-11 | Data layer | Choose a year; click a report | `cmp:show` with the year; `cmp:click` with `xdm:linkType: download` |
| REPORT-LIST-QA-12 | Editor | Select a report of an older year in the content tree | Its year opens |
| REPORT-LIST-QA-13 | Dark section | Section Style Dark | Text and dividers light (theme tokens) |
| REPORT-LIST-QA-15 | Report Source default | An existing Report List | Individual PDFs; renders as before |
| REPORT-LIST-QA-16 | Folder Tabs | DAM folder per tab, Folder Tabs 2025-26 and 2024-25 with PDFs (some in subfolders) | In the editor the tabs list every PDF below each folder, titled by DAM Title (else file name), at once; selecting a tab selects its Folder Tab |
| REPORT-LIST-QA-17 | No Report Items | Two or more Folder Tabs, open the page in the editor, then the content tree | Only the Folder Tabs (no Report Items added); the update line names the saved lists; after publishing, the site shows the same tabs and PDFs |
| REPORT-LIST-QA-18 | Folder changes | Add a PDF to and delete one from a folder, reopen the page in the editor, publish | The tab lists the new PDF, not the deleted one; nothing is saved when the folders didn't change; Report Items made by the earlier version for the folders' PDFs are deleted |
| REPORT-LIST-QA-19 | Errors and empty folders | A wrong DAM Folder / a folder without read access / a page without write access | "no PDFs found in …" placeholder / "could not be read" placeholder / "could not be updated" line; the published page unchanged |
| REPORT-LIST-QA-21 | Published only, newest first | A folder with three published PDFs added on different dates and one unpublished PDF | The tab lists the three published PDFs, the most recently added first; the unpublished one is missing; after publishing it, reopening the page in the editor and publishing the page, it is listed |
| REPORT-LIST-QA-20 | Individual PDFs with Folder Tabs | Report Source Individual PDFs | Folder Tabs as placeholders "used only with…"; no listing or updating; ignored on the page |

## Troubleshooting

| Symptom | Likely cause | Diagnostic steps | Resolution | Verification |
| ------- | ------------ | ---------------- | ---------- | ------------ |
| Two tabs for one year | The year written differently (dash, spaces) | Compare the reports' Financial Year | Use the same text | One tab |
| A report is missing | No Title or File, or an unsupported File | Select the report in the editor | Fill Title and File | Row shown |
| Download gives 404 | The PDF isn't published | Open the file URL on aem.live | Publish the asset | File downloads |
| Tabs in a strange order | The Financial Years list, or year labels without a leading number | Check the Financial Years list and the labels | List the years in order; start labels with the year | Expected order |
| A listed year has no tab | No report has that Financial Year (spelling) | Compare the list with the reports | Same text in both | Tab shown |
| Block missing on the page | No complete report | Check the reports | Add reports with Title and File | Block shown |
| "the DAM Folder \"…\" is not a DAM folder path" | The value has no `/content/dam/` path (e.g. the folder's title or a relative path) or is a file | Read the quoted value | Paste the folder's path or its AEM Assets address | The tab lists the PDFs |
| "no published PDFs found in … or its subfolders" | The DAM Folder isn't the folder holding the PDFs (e.g. the example path kept), it holds no PDFs, or none of them is published | Open the folder in AEM Assets; copy its path; check the PDFs' publish status | Correct the DAM Folder; publish the PDFs | The tab lists the PDFs |
| A PDF of the folder isn't listed | The PDF isn't published (never, or unpublished) | Check its publish status in AEM Assets | Publish the PDF, reopen the page in the editor, publish the page | The tab lists it |
| The PDFs are in the wrong order | The order is the date each PDF was added to AEM Assets, newest first | Compare the PDFs' created dates | Upload in the intended order, or use Report Items for a hand-made order | Expected order |
| "The folder could not be read" | Wrong DAM Folder, or no read access | Open the folder in AEM Assets | Correct the path or ask for access | PDFs added |
| "could not be added" | No write access to the page, or the session expired | Reload the editor | Sign in again; ask for page permissions | PDFs added |
| The site doesn't show a folder's new PDF | The page wasn't opened in the editor and published since | Open the page in the editor, check the update line | Publish the page (and the PDF) | The site lists it |

Evidence to collect: page URL, viewport width, the block's `.plain.html` rows, console messages, the `window.adobeDataLayer` entries. No credentials or tokens.

## Performance Considerations

- **Initialization:** decorated with its section; waits for the placeholders sheet (shared, cached).
- **Images:** none; icons are CSS masks.
- **Dynamic imports / requests:** none on the page; in the editor, with DAM folder per tab, `report-list-dam.js` and one QueryBuilder request per Folder Tab, then the update requests when the folders changed.
- **DOM size:** every report of every year is rendered (hidden panels).
- **Listeners / observers:** tab and menu listeners; one document click listener per block with More.
- **Layout shift risks:** the block rebuilds its children on decoration; selected and other tabs have the same height.
- **High-cost configurations:** hundreds of reports.

## Security and Privacy

- File values are accepted only as `/path` or `http(s)://…`; anything else (e.g. `javascript:`) is ignored. Same-origin paths are normalized with `toSitePath`.
- Titles and years are set with `textContent`.
- No external content, query strings or personal data.
- The DAM folder listing and update (editor only) send same-origin requests to AEM author with the author's own session and CSRF token; they never send credentials, hosts or ids from the code, and AEM's permissions decide what may be read and written.

## Known Limitations

| Limitation | Impact | Workaround | Planned correction |
| ---------- | ------ | ---------- | ------------------ |
| Offered in Sections only | Not in Columns Container columns or Tabs Containers | Place it in a Section | Not recorded (add to those filters if needed) |
| Year is free text | Different spellings create different tabs | Same text per year | Not recorded |
| The More menu isn't drawn in the Figma file | Its look uses the design system's tokens | — | Design review |
| Bulk import (md2jcr) drops the block's own properties | Content converted by the import tooling gets the template defaults (H2, 4 years) and no Heading, Financial Years or More label; key-value rows even become Report items. The same holds for Table List and Media Contacts (any key-value block with items) | Author the block in Universal Editor, or set the Heading after import | Converter limitation, not recorded |
| The download attribute applies only to same-origin files | Files on another host open in the browser | — | Not recorded |
| No file size or type shown | Visitors don't see the size | Put it in the Title | Not recorded |
| The site doesn't follow the folders by itself | PDFs added to, published, unpublished or removed from a folder reach the site only after the page is opened in the editor and published | Reopen and publish the page after changing a folder | Not recorded (a live listing on the site needs KB-D-122's alternatives) |
| Opening the page in the editor can change it | The Report Items are updated without a separate action (Universal Editor's content tree shows them after a reload) | — | By design (KB-D-122) |
| Not yet verified on AEM author | Built on the standard QueryBuilder and Sling POST servlet, tested with a stand-in | — | Check on the feature preview in Universal Editor (REPORT-LIST-QA-16 to 19) |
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
| — | Model: Heading / Heading Type (`heading`), Financial Years list (tab order, replaces Year order), More label; Report Item with Report Title (`reportName`), Financial Year, Report PDF (`reportFile`) | User request | 22 December 2026 |
| — | Code tied to the model: the script reads the fields by their `_report-list.json` names (`BLOCK_FIELDS`, `ITEM_FIELDS`), a test compares them with the JSON | User request | 22 December 2026 |
| — | Behaviour of the tcs.com Compliance Reports: the download icon is the Download link ("Download {title}"), the title is text; below desktop More's menu lists every year (the selected one ticked) | tcs.com Corporate Sustainability (Investor Relations) page | 22 December 2026 |
| — | Styling re-checked against the Figma desktop, tablet and mobile frames: icon only (no label), More styled as a tab at all widths, tabs wrap 3 + 2 on phones, title 16 / 24px with 0.6px tracking | Figma node 5578:25428 | 22 December 2026 |
| — | Report Item fields (Report Title, Financial Year, Report PDF) mandatory | User request | 22 December 2026 |
| — | Report Source (Individual PDFs, the default; DAM folder per tab): Folder Tab items (Financial Year, DAM Folder) whose Load PDFs adds the folder's PDFs as Report Items in Universal Editor (KB-D-122, Proposed) | User request | 22 December 2026 |

| — | DAM folder per tab without Load PDFs: the editor lists the PDFs below each folder (subfolders too) as the Figma tabs at once, and keeps the Report Items in step (added, year updated, deleted) for the published page | User request | 22 December 2026 |
| — | DAM Folder read as pasted (AEM Assets addresses, encoded paths, spaces) and by its field name in the editor; placeholders say which field is missing or quote a value that isn't a folder; the empty-block hint no longer shows with Folder Tabs | Author test in Universal Editor | 22 December 2026 |

| — | DAM folder per tab creates no Report Items: each Folder Tab's PDF list is saved in the Folder Tab (hidden field `folderReports`) for the published page; Report Items made by the earlier version for the folders' PDFs are deleted; subassets (page copies of a PDF) aren't listed | User request | 22 December 2026 |
| — | DAM folder per tab lists only published PDFs (`cq:lastReplicationAction` Activate), newest first (`jcr:created`) | User request | 23 December 2026 |
