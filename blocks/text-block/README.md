# Text Block

Rich text with the built-in Text component's toolbar and output, plus a text size, alignment, maximum width and two columns. Shown as **Text Block** in Universal Editor; a proxy of the built-in Text (`core/franklin/components/text/v1/text`).

| Attribute | Value |
| --------- | ----- |
| Technical name | `text-block` (template name "Text Block", block class `text-block`) |
| Display name | Text Block |
| Block type | Independent block, key-value (one row per property); a proxy of the built-in Text component |
| Status | Active; offered next to the built-in Text (KB-D-084), which stays as it is |
| Parent / children | Added to a Section, a Columns Container column or a Tabs Container tab (filters `section`, `columns-container`, `tabs`); no child items |
| Owner / version / date | Not recorded |

## Overview

**Business purpose.** Lead paragraphs, centred or narrow text and two-column text without custom CSS.

**Why a proxy block.** In AEM Sites a proxy component inherits a core component (`sling:resourceSuperType`) and adds its own dialog fields. Edge Delivery Services can't extend the built-in Text that way: AEM renders it as default content and delivers only its fixed fields (its rich text), so a field added to it never reaches the page (AGENTS.md "AEM delivery rules"). A block delivers every field, so this proxy keeps the built-in's fields with the same names and types (Text `text` (rich text)), renders the same markup, and adds its own options, as the [Button](../button-block/README.md) does for the built-in Button (KB-D-031).

**Inherited from the built-in Text.** The rich text field (same name and type) with the same toolbar as the Text component (its template names the Text's `richtext` filter: formats, headings, lists, links, images, superscript / subscript), rendered as the same paragraphs, headings, lists and links with the site's styles; authored buttons (bold / italic links on their own line) become buttons as in a Text (`scripts.js` `decorateButtons` runs over the page before the blocks); in-place editing of the rich text (`fromCell` keeps the editor instrumentation).

**Added (custom features).** **Text size** (Regular, Large: the lead size `--body-font-size-l`, Small: `--body-font-size-s`); **Alignment** (left, center, right); **Maximum width** (75 / 66 / 50%, or Fixed Width 824px, from 641px); **Columns** (two columns from 768px); **Second Text** (`textSecondary`, optional rich text that continues the Text's last paragraph on the same line) with its **Second Text Color** (Default `second-text-default`: #0C0C0D, the text colour; Gray `second-text-gray`: #767676, the default for new blocks; Blue `second-text-blue`: #216AC3, the brand text colour); **Marked text color** (`classes_markcolor`: None, the default, Blue `mark-blue`, Gray `mark-gray`, Green `mark-green`: colours the words the author underlines in the Text and Highlighted Text, KB-D-123); **Enable Text Animation** (`classes_textanimation`, off by default: the words reveal one after another as the visitor scrolls the text into view); the Additional tab.

**Templates / page types.** Any page type.

**Data source.** The block's own properties.

**Related blocks.** The built-in Text (default content, still offered); [Title Block](../title-block/README.md), [Image Block](../image-block/README.md), [Button](../button-block/README.md).

**When to use.** A lead paragraph, centred text, a shorter line length or text in two columns.

**When not to use.** Plain running text (the built-in Text is lighter to author); a title alone (Title Block).

## Visual Reference

<!-- BEGIN GENERATED: screenshots (npm run build:docs) -->

No handover screenshot of this block was identified.

Universal Editor dialogs (no screenshot exists yet; to be captured on AEM author):

```text
[Screenshot Placeholder]

File name:
text-block-dialog-content-desktop.png

Purpose:
The Content tab of the Text Block properties in Universal Editor, with the fields of the table "Content tab — Text Block" in Authorable Fields below.

Annotations:
A = Text
B = Highlighted Text
```

```text
[Screenshot Placeholder]

File name:
text-block-dialog-style-desktop.png

Purpose:
The Style tab of the Text Block properties in Universal Editor, with the fields of the table "Style tab — Text Block" in Authorable Fields below.

Annotations:
A = Enable Text Animation
B = Highlighted Text Color
C = Marked text color
D = Text size
E = Alignment
F = Maximum width
G = Columns
```

```text
[Screenshot Placeholder]

File name:
text-block-dialog-additional-desktop.png

Purpose:
The Additional tab of the Text Block properties in Universal Editor, with the fields of the table "Additional tab — Text Block" in Authorable Fields below.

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

Test page: `drafts/proxy-blocks.html` (local preview), each variation next to the built-in Text it proxies. Screenshots: Not recorded.

## For Content Authors

Add **Text Block** from the component list of a Section, a Columns Container column or a Tabs Container tab (Add, then Text Block). The built-in **Text** is still offered next to it: use the built-in for plain text, the Text Block when you need one of its options. Write and format the text in place, as in a Text; set its look in the Style tab.

## Authorable Fields

<!-- BEGIN GENERATED: fields (npm run build:docs) -->

### Text Block (`text-block`)

Model `text-block`; template name "Text Block" (the block class AEM renders); key-value block (one row per property); children: `richtext`.

#### Content tab — Text Block

| Field label | Property | Type | Required | Default | Allowed values | Author guidance | Example |
| ----------- | -------- | ---- | -------- | ------- | -------------- | --------------- | ------- |
| Text | `text` | richtext | No | "" | — | — | — |
| Highlighted Text | `textSecondary` | richtext | No | "" | — | Optional: continues the Text's last paragraph on the same line, in the Second Text Color (Style tab). | — |

#### Style tab — Text Block

| Field label | Property | Type | Required | Default | Allowed values | Author guidance | Example |
| ----------- | -------- | ---- | -------- | ------- | -------------- | --------------- | ------- |
| Enable Text Animation | `classes_textanimation` | boolean | No | `false` | on / off | Reveals the text word by word when it comes into view (not in the editor or for visitors who prefer reduced motion). Delivered as a block class. | — |
| Highlighted Text Color | `classes_secondtextcolor` | select | No | `second-text-gray` | Default (`second-text-default`), Gray (`second-text-gray`), Blue (`second-text-blue`) | Color applied only to the Second Text field. Delivered as a block class. | — |
| Marked text color | `classes_markcolor` | select | No | "" | None (""), Blue (`mark-blue`), Gray (`mark-gray`), Green (`mark-green`) | Colours the words you mark in the Text and Highlighted Text: select them and press Underline in the toolbar. None: marked words stay underlined. Delivered as a block class. | — |
| Text size | `classes_textsize` | select | No | "" | Regular (""), Large (`size-large`), Small (`size-small`) | Large: the lead text size; Small: the small body size. Delivered as a block class. | — |
| Alignment | `classes_textalign` | select | No | "" | Left (""), Center (`align-center`), Right (`align-right`) | Alignment of the text. Delivered as a block class. | — |
| Maximum width | `classes_textwidth` | select | No | "" | Full width (""), 75% (`width-75`), 66% (`width-66`), 50% (`width-50`), Fixed Width (`width-fixed-824`) | Limits the line length (from 641px; full width on smaller screens). Fixed Width: at most 824px. Delivered as a block class. | — |
| Columns | `classes_textcolumns` | select | No | "" | One column (""), Two columns (`columns-2`) | Flows the text into two columns from 641px. Delivered as a block class. | — |

#### Additional tab — Text Block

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

### Authoring Step 1: Add the Text Block

In Universal Editor select a Section (or a Columns Container column, a Tabs Container tab), Add, choose **Text Block**. Screenshot: Not recorded.

### Values to Enter

| Field | Value |
| --- | --- |
| Text | Two or three sentences, a list, a bold link on its own line for a button |

### Colour a word in the text

To show "text" in blue in "this is a text block": select **text** in the rich text, press **Underline** in the toolbar, then in the **Style** tab set **Marked text color** to Blue. Every underlined word of the block takes that colour (and loses its underline); with None they stay underlined. The toolbar has no colour picker because Edge Delivery doesn't publish inline colours (they would show in the editor only).

### Authoring Step 2: Set its options

Open the **Style** tab of the dialog. Screenshot: Not recorded.

### Values to Enter

| Field | Value |
| --- | --- |
| Text size | Large |
| Alignment | Center |
| Maximum width | 66% |
| Columns | One column |

## Variations

- **Default:** the built-in Text's look.
- **Text size:** Large (`size-large`), Small (`size-small`).
- **Alignment:** Center (`align-center`), Right (`align-right`).
- **Maximum width:** 75% / 66% / 50% (`width-75`, `width-66`, `width-50`) or Fixed Width (`width-fixed-824`, at most 824px) from 641px, centred or right-aligned with the Alignment.
- **Columns:** Two columns (`columns-2`) from 641px; headings stay with the text after them, list items and buttons aren't split.
- **Second Text:** the Text's last paragraph and the Second Text's first run on as one line, joined by a space; Second Text Color Default (`second-text-default`, `--color-text-default` #0C0C0D, white on Dark, Dark Green and Navy backgrounds) or Gray (`second-text-gray`, `--slate-600` #767676, 4.5:1 on white; the light secondary text colour on Dark, Dark Green and Navy backgrounds) or Blue (`second-text-blue`, `--color-text-brand` #216AC3, 5.4:1 on white; #A7C8F1 on Dark, Dark Green and Navy backgrounds, back to #216AC3 in a Grey Teaser or Columns Container); a block saved before the option had a value has neither class and takes the text colour, as Default. Without a Second Text the block renders as before.
- **Marked text color:** the underlined words (`<u>`, the toolbar's Underline) of both texts take the colour instead of the underline: Blue (`mark-blue`, `--color-text-brand` #216AC3, 5.4:1 on white; #A7C8F1 on Dark, Dark Green and Navy backgrounds), Gray (`mark-gray`, `--color-text-neutral-tertiary` #767676, 4.5:1 on white; the light secondary text colour on the dark backgrounds), Green (`mark-green`, the brand Dark green `--color-bg-dark-green` #003B39, 12.5:1 on white; the design system has no light green, so on the dark backgrounds it is the default text colour); back to the light-background colours in a Grey Teaser or Columns Container. None (no class) keeps the underline, so Text Blocks authored before are unchanged.
- **Enable Text Animation** (`textanimation`): the words of both texts fade in out of a blur in their place (on their line, without moving), one after another, following the visitor's scrolling: as the text moves up from the bottom of the viewport to its upper half the words appear one by one, about three fading in at a time whatever the length of the text (each word's fade is sized by the word count, `--text-block-word-count`, at most 20% of the scroll; hidden until their turn), and scrolling back hides them again (a scroll-driven view timeline, `--text-block-scroll-start` / `-span` / `-overlap`; no script while scrolling). Browsers without scroll-driven animations play the words in time instead (1.2s each, 0.08s apart, at most 30 steps) each time the text comes into view; the markup stays as authored (each word of the text nodes is wrapped in place); not in Universal Editor edit mode or for reduced motion.

## Complete Authoring Example

A centred lead paragraph at the Large size and 66% width under a Title Block, with a Primary button (a bold link on its own line).

## Content and Asset Guidelines

Short paragraphs; two columns only for longer text; headings in order (H2 then H3).

## Accessibility

- The text's own semantics (headings, lists, links) as authored; text alignment and width don't change the reading order.
- Two columns read top to bottom, then the second column (CSS columns keep the DOM order).
- Links and buttons as in a Text; the toolbar offers only published formats.
- Marked text color is colour only (WCAG 1.4.1): don't let the colour alone carry meaning; the three colours meet 4.5:1 on white and, as described in Variations, on the dark backgrounds.
- Enable Text Animation keeps the text's semantics (the words are spans inside the authored elements; links keep their underline) and doesn't play for visitors who prefer reduced motion.

## Data Layer and Analytics

The block is a component entry of the Adobe Client Data Layer like every block (`decorators/data-layer-decorator.js`); link and button clicks are captured centrally. The block pushes nothing itself.

## Personalization

None. No Target, AJO or consent integration exists.

## Responsive Behavior

One column and the full width up to 640px; the Maximum width and Columns apply from 641px. In a Full Width section a Text Block takes the page gutter (`--page-gutter`, 14 / 64 / 100px); with Maximum width Fixed Width it has side padding of 16px, 24px from 641px and 80px from 1024px instead, in every section (in a fixed-width section on top of the section's gutter; the Additional tab's Padding options win). The text sizes are the site's tokens.

## For Developers

<!-- BEGIN GENERATED: files (npm run build:docs) -->

```text
blocks/text-block/
├── README.md
├── _text-block.json
├── text-block.css
└── text-block.js
```

| Decorator/Utility | Purpose | Execution or dependency point |
| ----------------- | ------- | ----------------------------- |
| [`decorators/content-decorator.js`](../../decorators/content-decorator.js) | `fromCell` (property content into an element, keeping editor instrumentation) | `text-block.js`: { fromCell } |
| [`utils/environment.js`](../../utils/environment.js) | `prefersReducedMotion`, `scrollBehavior`, `isEditing`, `isInEditor`, `isAuthor` (the page is rendered by AEM author, which has no query index) | `text-block.js`: { isEditing, prefersReducedMotion } |
| [`utils/placeholders.js`](../../utils/placeholders.js) | `getPlaceholders`, `loadPlaceholders`, `fillPlaceholder` (UI text from the locale's placeholders, with English fallbacks) | `text-block.js`: { getPlaceholders } |
| [`utils/properties.js`](../../utils/properties.js) | `readProperties`, `textOf`, `isOn`, `isOnByDefault` (a toggle that defaults to on), `optionOf`, `normalizeKey`, `textSource` (key-value block properties) | `text-block.js`: { readProperties, textOf } |
| [`utils/viewport.js`](../../utils/viewport.js) | `onVisible` (once), `watchVisibility` (on / off screen), `currentBreakpoint` (mobile / tablet / desktop), `sectionProgress` (a section's progress through the viewport: -1 entering from the bottom, 0 centred, 1 leaving th | `text-block.js`: { watchVisibility } |

<!-- END GENERATED: files -->

- **JavaScript (`text-block.js`):** `readTextBlock` reads the rich text rows `text` and `textSecondary` (`readProperties`: the row name arrives as `textsecondary`; each null without content); `fromCell` moves the Text into `div.text-block-content` with its instrumentation, or, with a Second Text, both into `div.primary-text` and `div.second-text` inside it, joined by a space. Without either text: an empty block, and in the editor a hint (placeholder `textBlockEmpty`). With `textanimation`, `revealWords` wraps each word of the content's text nodes in `span.text-block-word` (numbered on across both texts, `--text-block-word`) and gives each word its place along the scroll (`--text-block-word-progress`, 0 to 1); with scroll-driven animations (`CSS.supports('animation-timeline: view()')`) the content gets `text-block-scroll-reveal` and the CSS view timeline does the rest; elsewhere it toggles `text-block-revealed` with the content's visibility, so the reveal plays again on every visit (`watchVisibility`, `utils/viewport.js`; skipped for `isEditing` and `prefersReducedMotion`, `utils/environment.js`).
- **CSS (`text-block.css`):** Text size, Alignment, Maximum width and Columns (from 641px), the page gutter in Full Width sections and the Fixed Width side padding (16 / 24 / 80px), the Second Text (`display: contents` wrappers, the joined paragraphs inline) and its colour, the Marked text color (`u` inside `.text-block-content`, no script), the word reveal (`--text-block-word-*` timing, `text-block-word-reveal` keyframes), and the editor hint; the text itself keeps styles/styles.css.
- **Input DOM (what AEM delivers):** `<div class="text-block size-large width-66 align-center"><div><div>text</div><div><p>…</p><ul>…</ul></div></div></div>`.
- **Rendered DOM:** `<div class="text-block …"><div class="text-block-content"><p>…</p><ul>…</ul><p class="button-wrapper"><a class="button primary">…</a></p></div></div>`.
- **Model (`_text-block.json`):** Content: the built-in Text's rich text `text` and the Second Text `textSecondary` (not `second_text`: an underscore name is a grouped field, which key-value blocks don't deliver); Style: `classes_textanimation`, `classes_secondtextcolor`, `classes_markcolor`, `classes_textsize`, `classes_textalign`, `classes_textwidth`, `classes_textcolumns`; Additional (shared). The definition's template names the Text component's `richtext` filter (its RTE toolbar).
- **Tests:** `test/models/proxy-blocks.test.mjs` checks the proxy contract: a key-value block named by its template, every field of the built-in Text with the same name and type, at most three tabs with the shared Additional tab last, no collapsing field names other than the built-in's own (none), and offered next to the built-in in the `section`, `columns-container` and `tabs` filters. `test/text-block/mark-color.test.mjs` checks the Marked text color: a Style tab select defaulting to None, Blue / Gray / Green each styled in the CSS with semantic tokens, and the toolbar's Underline (no inline colour tool).

## Extending the Block

Add a field to `_text-block.json` (Style options as `classes_*` selects, read as block classes in the CSS; content as plain key-value fields read with `readProperties`), keep the built-in's fields as they are (the proxy contract test), avoid names ending in Text / Title / Type / Alt / MimeType for values the code must read, run `npm run build:json` and `npm run build:docs`, and add the variation to `drafts/proxy-blocks.html`.

## For Site Administrators

No configuration. UI texts from the locale's placeholders, with English fallbacks: `textBlockEmpty` (editor only).

## For Architects

A proxy in the Edge Delivery sense (KB-D-084): a block that reuses a built-in component's fields and markup and adds its own, because built-in components deliver only their fixed fields. It reuses the shared modules instead of its own code: `decorators/content-decorator.js` (`fromCell`), `decorators/content-buttons-decorator.js` (via `scripts.js`), `utils/properties.js`, `utils/placeholders.js`, `utils/environment.js`, the Text's RTE filter (`models/_component-filters.json`). The built-in Text stays offered and unchanged; content authored with it is not migrated.

## For QA and Support Teams

| ID | Scenario | Steps | Expected |
| --- | --- | --- | --- |
| XB-QA-01 | Inherited | A paragraph with a link and a bold link on its own line | The same paragraph and Primary button as in a built-in Text |
| XB-QA-02 | Size and width | Large, 66%, Center at 1440px | Larger text, two thirds of the width, centred |
| XB-QA-03 | Columns | Two columns, a long text, 1440px / 390px | Two columns at 1440px, one at 390px |
| XB-QA-04 | Toolbar | Edit the text in Universal Editor | The Text component's toolbar |
| XB-QA-05 | Empty | No text, edit mode | The hint "Text Block: add a Text." |
| XB-QA-06 | Highlighted Text Blue | Highlighted Text, Color Blue, on White and on a Dark / Navy Section | Highlighted Text #216AC3 on white, #A7C8F1 on dark |
| XB-QA-07 | Marked text color | "this is a text block" with "text" underlined; Marked text color Blue, Gray, Green, None; on White and on a Dark Section; then publish | "text" #216AC3 / #767676 / #003B39 without underline on white (#A7C8F1 / light grey / white on dark); underlined with None; the same on aem.page / aem.live as in the editor |

## Troubleshooting

- **The toolbar differs from the Text's:** the Text Block definition must name the `richtext` filter (`npm run build:json`).
- **No two columns:** they start at 641px.

## Performance Considerations

No requests of its own; CSS columns, no layout reads.

## Security and Privacy

Authored content only; links are authored paths or URLs (no script URLs are created). No personal data is read or pushed to the data layer.

## Known Limitations

- Maximum width and Columns are the same for every width from 641px.
- Marked text color is one colour per block, and while it is set underline can't be used as an underline in that block. A per-word colour would need a mark Edge Delivery publishes for each colour (KB-D-123).
- Content authored with the built-in Text isn't converted.
- Converting a key-value block whose rich text has two or more paragraphs with md2jcr (DA to AEM import tooling) fails or misreads the row (a tooling limitation; AEM authoring and delivery are not affected).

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
| 28 December 2026 | Marked text color (`classes_markcolor`: None / Blue / Gray / Green): colours the words underlined in the rich text | KB-D-123 |
| 22 December 2026 | Highlighted Text Color Blue (`second-text-blue`, `--color-text-brand`: #216AC3, #A7C8F1 on the dark backgrounds) | — |
| 12 December 2026 | The 16 / 24 / 80px side padding applies only with Maximum width Fixed Width; other Text Blocks take the page gutter in Full Width sections again (14 / 64 / 100px) | — |
| 10 December 2026 | Maximum width Fixed Width (`width-fixed-824`, 824px); Maximum width and Columns from 641px (was 768px); side padding 16 / 24 / 80px on every Text Block, in every section (was the page gutter 14 / 64 / 100px in Full Width sections); bold text in list items medium; Highlighted Text Gray as `--color-text-neutral-tertiary` (#767676) | — |
| 8 December 2026 | Enable Text Animation: the words fade in on their line (no longer rise from below) | — |
| 8 December 2026 | Enable Text Animation: words not reached yet are fully hidden (were faint, 15%) | — |
| 8 December 2026 | Enable Text Animation reveals word by word: about three words fade in at a time (each word's fade sized by the word count), instead of a line at a time | — |
| 8 December 2026 | Enable Text Animation follows the scroll: the words appear one by one as the text moves up the viewport (scroll-driven view timeline; the time-based reveal stays for browsers without it) | — |
| 8 December 2026 | Enable Text Animation: the reveal plays again each time the text comes back into view (scrolled away and back) | — |
| 8 December 2026 | Enable Text Animation (`classes_textanimation`): word-by-word reveal of the text when it comes into view | — |
| 7 December 2026 | Second Text (`textSecondary`) and Second Text Color (`classes_secondtextcolor`: Default / Gray): an optional second rich text continuing the Text's last paragraph on the same line | — |
| — | Design system V4 alignment on merge (KB-D-087, KB-D-088): in a Full Width section the block takes the page gutter (`--page-gutter`, 14 / 64 / 100px), its Maximum width and Columns from 768px (was 900px) | feature/design-system-v4 | 1 December 2026 |
| 30 November 2026 | Created as a proxy of the built-in Text | KB-D-084 |
