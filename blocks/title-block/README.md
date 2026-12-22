# Title Block

A heading with the options of the AEM core Title component and more: the built-in Title's text and level (H1–H6), plus a link, an eyebrow line and a visual size, alignment and colour of its own. Shown as **Title Block** in Universal Editor; a proxy of the built-in Title (`core/franklin/components/title/v1/title`).

| Attribute | Value |
| --------- | ----- |
| Technical name | `title-block` (template name "Title Block", block class `title-block`) |
| Display name | Title Block |
| Block type | Independent block, key-value (one row per property); a proxy of the built-in Title component |
| Status | Active; offered instead of the built-in Title in the Section, Columns Container and Tabs Container (KB-D-116); the built-in Title authored before stays editable |
| Parent / children | Added to a Section, a Columns Container column or a Tabs Container tab (filters `section`, `columns-container`, `tabs`); no child items |
| Owner / version / date | Not recorded |

## Overview

**Business purpose.** Section and page titles whose look doesn't have to follow their heading level, with an optional eyebrow and link, without breaking the heading order.

**Why a proxy block.** In AEM Sites a proxy component inherits a core component (`sling:resourceSuperType`) and adds its own dialog fields. Edge Delivery Services can't extend the built-in Title that way: AEM renders it as default content and delivers only its fixed fields (its text and Title Type), so a field added to it never reaches the page (AGENTS.md "AEM delivery rules"). A block delivers every field, so this proxy keeps the built-in's fields with the same names and types (Title `title` (text) and Title Type `titleType` (H1–H6, default H2)), renders the same markup, and adds its own options, as the [Button](../button-block/README.md) does for the built-in Button (KB-D-031).

**Inherited from the built-in Title.** The Title and Title Type fields (same names, types and default), rendered as the same `h1`–`h6` element with the site's heading styles (styles/styles.css: size, weight and letter-spacing per level), and in-place editing of the title text (`buildHeading` keeps the editor instrumentation). As in AEM's key-value blocks, Title Type is delivered as the level of the title's heading.

**Added (custom features).** **Link** and **Open in a new tab** (the core Title component's Link: the whole title links); **Eyebrow** (a short line above the title, grouped with it in an `hgroup`); **Size** (the look of another level: Display 1–3 or the H1–H6 sizes, independent of Title Type); **Alignment** (left, center, right); **Colour** (default, secondary, brand: semantic tokens, light on the dark backgrounds); the Additional tab.

**Templates / page types.** Any page type.

**Data source.** The block's own properties.

**Related blocks.** The built-in Title (default content, no longer offered since KB-D-116; the ones authored before stay editable); [Text Block](../text-block/README.md), [Image Block](../image-block/README.md), [Teaser](../teaser/README.md) and [Page Header](../page-header/README.md) (titles with their own content).

**When to use.** A section title that needs a size different from its level, an eyebrow, a link, an alignment or a colour.

**When not to use.** A plain heading in running text (use the built-in Title or a heading in a Text); the page's main title (the Page Header).

## Visual Reference

<!-- BEGIN GENERATED: screenshots (npm run build:docs) -->

No handover screenshot of this block was identified.

Universal Editor dialogs (no screenshot exists yet; to be captured on AEM author):

```text
[Screenshot Placeholder]

File name:
title-block-dialog-content-desktop.png

Purpose:
The Content tab of the Title Block properties in Universal Editor, with the fields of the table "Content tab — Title Block" in Authorable Fields below.

Annotations:
A = Title
B = Title Type
C = Eyebrow
D = Link
E = Open in a new tab
```

```text
[Screenshot Placeholder]

File name:
title-block-dialog-style-desktop.png

Purpose:
The Style tab of the Title Block properties in Universal Editor, with the fields of the table "Style tab — Title Block" in Authorable Fields below.

Annotations:
A = Size
B = Alignment
C = Colour
```

```text
[Screenshot Placeholder]

File name:
title-block-dialog-additional-desktop.png

Purpose:
The Additional tab of the Title Block properties in Universal Editor, with the fields of the table "Additional tab — Title Block" in Authorable Fields below.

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

<!-- END GENERATED: screenshots -->

Test page: `drafts/proxy-blocks.html` (local preview), each variation next to the built-in Title it proxies. Screenshots: Not recorded.

## For Content Authors

Add **Title Block** from the component list of a Section, a Columns Container column or a Tabs Container tab (Add, then Title Block). The built-in **Title** is still offered next to it: use the built-in for plain headings, the Title Block when you need one of its options. Choose the **Title Type** for the document outline (one H1 per page, levels in order) and the **Size** for the look.

## Authorable Fields

<!-- BEGIN GENERATED: fields (npm run build:docs) -->

### Title Block (`title-block`)

Model `title-block`; template name "Title Block" (the block class AEM renders); key-value block (one row per property).

Stored on a new component (definition template): `titleType` = `"h2"`.

#### Content tab — Title Block

| Field label | Property | Type | Required | Default | Allowed values | Author guidance | Example |
| ----------- | -------- | ---- | -------- | ------- | -------------- | --------------- | ------- |
| Title | `title` | text | No | — | — | — | — |
| Title Type | `titleType` | select | No | `h2` | h1 (`h1`), h2 (`h2`), h3 (`h3`), h4 (`h4`), h5 (`h5`), h6 (`h6`) | One H1 per page (usually the Page Header); keep the levels in order. Delivered with `title` (field collapse). | — |
| Eyebrow | `eyebrow` | text | No | — | — | A short line above the title, e.g. a category (optional). | — |
| Link | `link` | aem-content | No | — | — | Makes the whole title a link, as the core Title component's Link (optional). | — |
| Open in a new tab | `openInNewTab` | boolean | No | `false` | on / off | Opens the link in a new tab; screen readers are told so. | — |

#### Style tab — Title Block

| Field label | Property | Type | Required | Default | Allowed values | Author guidance | Example |
| ----------- | -------- | ---- | -------- | ------- | -------------- | --------------- | ------- |
| Size | `classes_titlesize` | select | No | "" | Same as Title Type (""), Display 1 (`size-display-1`), Display 2 (`size-display-2`), Display 3 (`size-display-3`), H1 size (`size-h1`), H2 size (`size-h2`), H3 size (`size-h3`), H4 size (`size-h4`), H5 size (`size-h5`), H6 size (`size-h6`) | How large the title looks, independent of its level (Title Type keeps the heading order for screen readers). Delivered as a block class. | — |
| Alignment | `classes_titlealign` | select | No | "" | Left (""), Center (`align-center`), Right (`align-right`) | Alignment of the eyebrow and title. Delivered as a block class. | — |
| Colour | `classes_titlecolor` | select | No | "" | Default (""), Secondary (`color-secondary`), Brand (`color-brand`) | The title colour from the site tokens; it turns light on the dark backgrounds. Delivered as a block class. | — |

#### Additional tab — Title Block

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

<!-- END GENERATED: fields -->

The **Additional** tab is the one every block has: Anchor ID, Hide block, Animation Type / Motion Speed / Animation Trigger and Padding / Margin (see [blocks/README.md](../README.md)).

## Screenshot-Based Authoring Steps

### Authoring Step 1: Add the Title Block

In Universal Editor select a Section (or a Columns Container column, a Tabs Container tab), Add, choose **Title Block**. Screenshot: Not recorded.

### Values to Enter

| Field | Value |
| --- | --- |
| Title | Our purpose in action |
| Title Type | h2 |
| Eyebrow | Sustainability |
| Link | /en/sustainability (optional) |

### Authoring Step 2: Set its options

Open the **Style** tab of the dialog. Screenshot: Not recorded.

### Values to Enter

| Field | Value |
| --- | --- |
| Size | Display 2 |
| Alignment | Center |
| Colour | Default |

## Variations

- **Default:** the built-in Title's look: the heading of its Title Type.
- **Size:** Display 1 / 2 / 3 (`size-display-1` … `-3`) or H1–H6 size (`size-h1` … `size-h6`): the heading keeps its level, takes the other size, line height and letter-spacing.
- **Alignment:** Center (`align-center`), Right (`align-right`).
- **Colour:** Secondary (`color-secondary`, `--color-text-secondary`), Brand (`color-brand`, `--color-text-brand`).
- **Eyebrow:** a label (`--label-font-size`, secondary text) above the title, in an `hgroup`.
- **Link:** the heading text is a link (`a.title-block-link`, the title's colour, underlined on hover and focus); with Open in a new tab, it says so to screen readers.

## Complete Authoring Example

An H2 "Our purpose in action" with the eyebrow "Sustainability", Size Display 2, centred, linked to the sustainability page: authors get a display-size title that stays the page's second heading level.

## Content and Asset Guidelines

Keep titles short (one or two lines); the eyebrow a few words; one H1 per page (usually the Page Header).

## Accessibility

- A real heading of the authored level: Size changes only the look, so the document outline stays as authored (WCAG 1.3.1, 2.4.6).
- The eyebrow and the title are an `hgroup` (the eyebrow is read before the heading, not as part of its name).
- A linked title is a normal link inside the heading; a new tab is announced (`announceNewTab`, placeholder `opensInNewTab`).
- Colours are semantic tokens: they follow the dark backgrounds' theme contract (contrast as the site's text and brand tokens).

## Data Layer and Analytics

The block is a component entry of the Adobe Client Data Layer like every block (`decorators/data-layer-decorator.js`); a click on a linked title is captured centrally as a link click. The block pushes nothing itself.

## Personalization

None. No Target, AJO or consent integration exists.

## Responsive Behavior

The heading sizes are the site's tokens, larger from 641px, 768px and 1024px; Display and H sizes step up with them. Alignment and colour are the same at every width.

## For Developers

<!-- BEGIN GENERATED: files (npm run build:docs) -->

```text
blocks/title-block/
├── README.md
├── _title-block.json
├── title-block.css
└── title-block.js
```

| Decorator/Utility | Purpose | Execution or dependency point |
| ----------------- | ------- | ----------------------------- |
| [`decorators/content-decorator.js`](../../decorators/content-decorator.js) | `fromCell` (property content into an element, keeping editor instrumentation) | `title-block.js`: { fromCell } |
| [`decorators/heading-decorator.js`](../../decorators/heading-decorator.js) | `buildHeading` (Title + Title Type), `HEADINGS` | `title-block.js`: { buildHeading } |
| [`decorators/link-decorator.js`](../../decorators/link-decorator.js) | `setLinkTarget` (open in a new window), `announceNewTab` (tells screen reader users a link opens in a new tab: hidden text, or added to its aria-label) | `title-block.js`: { announceNewTab, setLinkTarget } |
| [`utils/environment.js`](../../utils/environment.js) | `prefersReducedMotion`, `scrollBehavior`, `isEditing`, `isInEditor`, `isAuthor` (the page is rendered by AEM author, which has no query index) | `title-block.js`: { isEditing } |
| [`utils/links.js`](../../utils/links.js) | `NEW_WINDOW`, `linkOf`, `linkPathsOf` (the paths of a page property, one or many), `readLinkItems` (CTA lists with Link Type and the items' other select values), `readLinkRows` (the same from link item rows, e.g. Hero CT | `title-block.js`: { linkOf } |
| [`utils/placeholders.js`](../../utils/placeholders.js) | `getPlaceholders`, `loadPlaceholders`, `fillPlaceholder` (UI text from the locale's placeholders, with English fallbacks) | `title-block.js`: { getPlaceholders } |
| [`utils/properties.js`](../../utils/properties.js) | `readProperties`, `textOf`, `isOn`, `isOnByDefault` (a toggle that defaults to on), `optionOf`, `normalizeKey`, `textSource` (key-value block properties) | `title-block.js`: { isOn, readProperties, textOf } |

<!-- END GENERATED: files -->

- **JavaScript (`title-block.js`):** `readTitleBlock` reads the key-value rows (`readProperties`, `textOf`, `isOn`, `linkOf`); `buildHeading` builds the heading of its level (or of the delivered heading) with its instrumentation; a link of its own wraps the heading text (`setLinkTarget`, `announceNewTab`); `fromCell` builds the eyebrow; an `hgroup` groups them. Without a title: an empty block, and in the editor a hint (placeholder `titleBlockEmpty`).
- **CSS (`title-block.css`):** The eyebrow, the link, the Size classes (`--display-font-size-*`, `--heading-font-size-*` with their letter-spacing), Alignment, Colour and the editor hint.
- **Input DOM (what AEM delivers):** `<div class="title-block size-display-2 align-center"><div><div>title</div><div><h3>…</h3></div></div><div><div>eyebrow</div><div>…</div></div><div><div>link</div><div><a href="…">…</a></div></div><div><div>openInNewTab</div><div>true</div></div></div>` (Title Type delivered as the heading level of the title).
- **Rendered DOM:** `<div class="title-block …"><hgroup class="title-block-group"><p class="title-block-eyebrow">…</p><h3 class="title-block-title"><a class="title-block-link" href="…">…</a></h3></hgroup></div>` (no `hgroup` without an eyebrow).
- **Model (`_title-block.json`):** Content: the built-in Title's `title`, `titleType`, then `eyebrow`, `link`, `openInNewTab`; Style: `classes_titlesize`, `classes_titlealign`, `classes_titlecolor`; Additional (shared).
- **Tests:** `test/models/proxy-blocks.test.mjs` checks the proxy contract: a key-value block named by its template, every field of the built-in Title with the same name and type, at most three tabs with the shared Additional tab last, no collapsing field names other than the built-in's own (`titleType`), and offered instead of the built-in in the `section`, `columns-container` and `tabs` filters, with the built-in still defined so the ones authored before stay editable (KB-D-116).

## Extending the Block

Add a field to `_title-block.json` (Style options as `classes_*` selects, read as block classes in the CSS; content as plain key-value fields read with `readProperties`), keep the built-in's fields as they are (the proxy contract test), avoid names ending in Text / Title / Type / Alt / MimeType for values the code must read, run `npm run build:json` and `npm run build:docs`, and add the variation to `drafts/proxy-blocks.html`.

## For Site Administrators

No configuration. UI texts from the locale's placeholders, with English fallbacks: `opensInNewTab`, `titleBlockEmpty` (editor only).

## For Architects

A proxy in the Edge Delivery sense (KB-D-084): a block that reuses a built-in component's fields and markup and adds its own, because built-in components deliver only their fixed fields. It reuses the shared modules instead of its own code: `decorators/heading-decorator.js` (`buildHeading`), `decorators/content-decorator.js` (`fromCell`), `decorators/link-decorator.js` (`setLinkTarget`, `announceNewTab`), `utils/properties.js`, `utils/links.js`, `utils/placeholders.js`, `utils/environment.js`. The built-in Title stays offered and unchanged; content authored with it is not migrated.

## For QA and Support Teams

| ID | Scenario | Steps | Expected |
| --- | --- | --- | --- |
| TB-QA-01 | Inherited | Title "Our purpose", Title Type h2 | An `h2` with the same size and spacing as a built-in Title H2 |
| TB-QA-02 | Size | Title Type h3, Size Display 2 | An `h3` at the Display 2 size |
| TB-QA-03 | Eyebrow | Eyebrow "Sustainability" | The eyebrow above the title, in an `hgroup` |
| TB-QA-04 | Link, new tab | Link set, Open in a new tab on | The title links; target _blank; screen readers hear "(opens in a new tab)" |
| TB-QA-05 | Colour on Dark | Colour Brand in a Section Style Dark | The title in the light brand colour |
| TB-QA-06 | Empty | No title, edit mode | The hint "Title Block: add a Title." in the editor; nothing on the page |

## Troubleshooting

- **The title has the wrong level:** Title Type sets the level, Size only the look.
- **The link doesn't show:** the Link must be a page or URL; the title keeps its colour (underlined on hover).

## Performance Considerations

No requests of its own (placeholders are loaded once per page); no layout reads.

## Security and Privacy

Authored content only; links are authored paths or URLs (no script URLs are created). No personal data is read or pushed to the data layer.

## Known Limitations

- No rich text in the title (a plain-text Title, as the built-in).
- The eyebrow isn't a link.
- Content authored with the built-in Title isn't converted.

## Related Documentation

- [Blocks documentation](../README.md)
- [Button](../button-block/README.md): the first proxy of a built-in component (KB-D-031)
- [Universal Editor](../../docs/handover/knowledge-base/universal-editor.md)
- [Decision log](../../docs/handover/knowledge-base/decision-log.md) (KB-D-084)

<!-- BEGIN GENERATED: usage (npm run build:docs) -->

No block library or curated design page using this block was recorded in the library snapshot.

Project-wide standards: [knowledge base](../../docs/handover/knowledge-base/README.md) ([block governance](../../docs/handover/knowledge-base/blocks.md)).

<!-- END GENERATED: usage -->

## Change History

| Date | Change | Decision |
| --- | --- | --- |
| 22 December 2026 | No longer offered next to the built-in Title: the Section, Columns Container and Tabs Container offer only the Title Block | KB-D-116 |
| — | Type aligned with the design's styles (KB-D-087 type follow-up): the eyebrow is regular; Display sizes with the display tracking | Design repository sradha-tcs/tcs-corp-design | 2 December 2026 |
| — | Design system V4 alignment on merge (KB-D-087, KB-D-088): in a Full Width section the block takes the page gutter (`--page-gutter`, 14 / 64 / 100px), the heading tokens step up at 641 / 768 / 1024px | feature/design-system-v4 | 1 December 2026 |
| 30 November 2026 | Created as a proxy of the built-in Title | KB-D-084 |
