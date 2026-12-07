# Custom Text Block

Rich text with the built-in Text component's toolbar plus the table tool, Text parts with their own alignment, a global text style, an alignment and an RGB colour for the whole text, three highlights (a global text style and colour) for parts of it, and the blur-and-fade word reveal of the Conversation Canvas title (on by default). Shown as **Custom Text Block** in Universal Editor.

| Attribute | Value |
| --------- | ----- |
| Technical name | `custom-text-block` (template name "Custom Text Block", block class `custom-text-block`) |
| Display name | Custom Text Block |
| Block type | Independent block, key-value (one row per property) |
| Status | Active; offered next to the Text Block and the built-in Text (KB-D-102, Proposed) |
| Parent / children | Added to a Section, a Columns Container column or a Tabs Container tab (filters `section`, `columns-container`, `tabs`); child items: **Text part** (`custom-text-block-part`, added with Add) |
| Owner / version / date | Not recorded |

## Overview

**Business purpose.** Text in one of the design's global text styles and any colour, with words or phrases picked out in their own style and colour (e.g. one brand-coloured phrase in Display 1), revealed word by word as the visitor scrolls to it.

**Why a new block.** The [Text Block](../text-block/README.md) stays as it is (the user's request; it is the built-in Text's proxy, KB-D-084). This block keeps its rich text field and toolbar and adds its own options.

**Parts of the text.** Edge Delivery publishes only semantic formatting: no colours, classes or styles on selected words (AGENTS.md "Rich text editor"), so the toolbar has no colour tool. The parts are marked with three of the toolbar's formats instead, each a **highlight** with its own global text style and colour in the Style tab: **Underline** (`<u>`), **Strikethrough** (`<del>`) and **Code** (`<code>`). A mark with a style or colour loses its own look (no underline, no line through, the text font instead of code); a mark without either keeps it. On the page a highlighted mark becomes a `span` (it is a highlight, not an underline, a deletion or code for screen readers); in Universal Editor the marks stay, so the text stays editable in place.

**Toolbar.** The block's own toolbar configuration (`custom-text-block-richtext` in `_custom-text-block.json`, named by its template and its Text parts'): every tool of the Text's toolbar (`richtext`, unchanged) plus **Table** (with table, row and cell properties). Tables are styled by the block (full width, lines between the rows, the header row on the grey surface) and scroll sideways in a keyboard-reachable container (`div.custom-text-block-table`, `role="region"`, placeholder `customTextBlockTable`) where they are wider than the block. Whether a table inside a block's rich text is published is not verified (in default content a table becomes a block of its own): check it on aem.page after publishing. The toolbar has **no alignment tool**: it saved the alignment as a `style` attribute, which Edge Delivery doesn't deliver (AGENTS.md "Rich text editor"; knowledge base `universal-editor.md`), so after saving every paragraph showed the block's Alignment.

**Alignment of parts of the text.** Text that needs its own alignment goes into **Text part** items (Add in the block): each has its own rich text (the same toolbar) and **Alignment** (As the block, Left, Center, Right, Justify), which wins over the block's Alignment (Style tab). The parts follow the block's Text in their order, with the block's text style, colours, highlights and word reveal (each part plays as it comes into view). A part without text is a placeholder in Universal Editor and left out on the page.

**Colours.** A dropdown of 23 colours of the design palette (`utils/text-colors.js` `TEXT_COLORS`: black, greys, white, the brand blues, navy, deep blue and teal, yellow, red; each shown with its hex, e.g. "Brand blue (#216AC3)"), for the whole text and each highlight; the choice arrives as a block class (`textcolor-brand-blue`, `underlinecolor-…`) and is set as its token (`var(--brand-400)`). Default follows the page's text colour (it turns light on dark backgrounds); a chosen colour doesn't, so check its contrast (WCAG AA 4.5:1, 3:1 for Display and Heading sizes). Blocks authored with the former RGB hex fields keep their colours (rows `textcolor`, `underlinecolor`, `strikecolor`, `codecolor`, read with `hexColor`).

**Text styles.** The 12 global text styles of `styles/styles.css` (Display 1-3, Heading 1-5, Body large, Body, Body small, Label), as their site tokens (`utils/type-styles.js` `typeStyle`: size, line height, letter spacing, weight; they change per breakpoint in styles.css).

**Templates / page types.** Any page type.

**Data source.** The block's own properties.

**Related blocks.** [Text Block](../text-block/README.md) (sizes, width, columns), [Title Block](../title-block/README.md), the built-in Text; the [Conversation Canvas](../conversation-canvas/README.md) title shares the word reveal (`decorators/word-reveal-decorator.js`).

**When to use.** A statement or lead text in a design style, with a word or phrase in another colour or style, optionally revealed word by word.

**When not to use.** Plain running text (the built-in Text or the Text Block); several columns or a maximum width (Text Block); text whose colour must follow dark sections (leave the colour empty: the page's text colour adapts).

## Visual Reference

<!-- BEGIN GENERATED: screenshots (npm run build:docs) -->

No handover screenshot of this block was identified.

Universal Editor dialogs (no screenshot exists yet; to be captured on AEM author):

```text
[Screenshot Placeholder]

File name:
custom-text-block-dialog-content-desktop.png

Purpose:
The Content tab of the Custom Text Block properties in Universal Editor, with the fields of the table "Content tab — Custom Text Block" in Authorable Fields below.

Annotations:
A = Text
```

```text
[Screenshot Placeholder]

File name:
custom-text-block-dialog-style-desktop.png

Purpose:
The Style tab of the Custom Text Block properties in Universal Editor, with the fields of the table "Style tab — Custom Text Block" in Authorable Fields below.

Annotations:
A = Text style
B = Alignment
C = Text colour
D = Text animation
E = Underline highlight: style
F = Underline highlight: colour
G = Strikethrough highlight: style
H = Strikethrough highlight: colour
I = Code highlight: style
J = Code highlight: colour
```

```text
[Screenshot Placeholder]

File name:
custom-text-block-dialog-additional-desktop.png

Purpose:
The Additional tab of the Custom Text Block properties in Universal Editor, with the fields of the table "Additional tab — Custom Text Block" in Authorable Fields below.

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
custom-text-block-part-dialog-text-part-desktop.png

Purpose:
The Text part tab of the Text part properties in Universal Editor, with the fields of the table "Text part tab — Text part" in Authorable Fields below.

Annotations:
A = Text
B = Alignment
```

<!-- END GENERATED: screenshots -->

Test page: `drafts/custom-text-block.html` (open its blocks in a page of the local preview). Screenshots: Not recorded.

## For Content Authors

Add **Custom Text Block** from the component list of a Section, a Columns Container column or a Tabs Container tab. Write the text in place; select a word or phrase and press **Underline**, **Strikethrough** or **Code** in the toolbar to make it a highlight; set the styles and colours in the **Style** tab.

The **Additional** tab is the one every block has: Anchor ID, Hide block, Animation Type / Motion Speed / Animation Trigger (the block's entrance, independent of the Text animation) and Padding / Margin (see [blocks/README.md](../README.md)).

## Authorable Fields

<!-- BEGIN GENERATED: fields (npm run build:docs) -->

### Custom Text Block (`custom-text-block`)

Model `custom-text-block`; template name "Custom Text Block" (the block class AEM renders); key-value block (one row per property); children: `richtext`, `custom-text-block-part`.

#### Content tab — Custom Text Block

| Field label | Property | Type | Required | Default | Allowed values | Author guidance | Example |
| ----------- | -------- | ---- | -------- | ------- | -------------- | --------------- | ------- |
| Text | `text` | richtext | No | "" | — | Underline, Strikethrough and Code in the toolbar mark the parts that get the Highlight styles (Style tab). | — |

#### Style tab — Custom Text Block

| Field label | Property | Type | Required | Default | Allowed values | Author guidance | Example |
| ----------- | -------- | ---- | -------- | ------- | -------------- | --------------- | ------- |
| Text style | `classes_textstyle` | select | No | "" | Default (as the page) (""), Display 1 (`style-display-1`), Display 2 (`style-display-2`), Display 3 (`style-display-3`), Heading 1 (`style-heading-1`), Heading 2 (`style-heading-2`), Heading 3 (`style-heading-3`), Heading 4 (`style-heading-4`), Heading 5 (`style-heading-5`), Body large (`style-body-large`), Body (`style-body`), Body small (`style-body-small`), Label (`style-label`) | One of the global text styles (styles/styles.css) for the whole text; headings in the text keep their own size. Delivered as a block class. | — |
| Alignment | `classes_textalign` | select | No | "" | Left (""), Center (`align-center`), Right (`align-right`) | Alignment of the text. Delivered as a block class. | — |
| Text colour | `classes_textcolor` | select | No | "" | Default (the page text colour) (""), Black (#0C0C0D) (`textcolor-black`), Near black (#1E2222) (`textcolor-neutral`), Graphite (#2C2C2C) (`textcolor-graphite`), Dark grey (#303030) (`textcolor-dark-grey`), Charcoal (#434343) (`textcolor-charcoal`), Grey (#5A5A5A) (`textcolor-grey`), Mid grey (#767676) (`textcolor-mid-grey`), Light grey (#949494) (`textcolor-light-grey`), Silver (#B2B2B2) (`textcolor-silver`), Pale grey (#CDCDCD) (`textcolor-pale-grey`), White (#FFFFFF) (`textcolor-white`), Brand blue (#216AC3) (`textcolor-brand-blue`), Blue (#4673DB) (`textcolor-blue`), Sky blue (#A7C8F1) (`textcolor-sky-blue`), Pale blue (#CEDFF4) (`textcolor-pale-blue`), Navy (#011627) (`textcolor-navy`), Deep blue (#001747) (`textcolor-deep-blue`), Muted blue (#20293C) (`textcolor-muted-blue`), Deep teal (#00303E) (`textcolor-deep-teal`), Yellow (#E8B931) (`textcolor-yellow`), Red (#A32121) (`textcolor-red`), Light red (#FF9A9A) (`textcolor-light-red`), Hero dark (#202126) (`textcolor-hero-dark`) | A colour of the design palette for the whole text; Default follows the page (it turns light on dark backgrounds, a chosen colour doesn’t). Check the contrast (WCAG AA 4.5:1). Delivered as a block class. | — |
| Text animation | `classes_textreveal` | select | No | "" | On (blur and fade) (""), Off (`reveal-off`) | The words slide in out of a blur and fade in as the text comes into view (not in the editor, not for reduced motion). Delivered as a block class. | — |
| Underline highlight: style | `classes_underlinestyle` | select | No | "" | Keep underline (""), Display 1 (`underline-display-1`), Display 2 (`underline-display-2`), Display 3 (`underline-display-3`), Heading 1 (`underline-heading-1`), Heading 2 (`underline-heading-2`), Heading 3 (`underline-heading-3`), Heading 4 (`underline-heading-4`), Heading 5 (`underline-heading-5`), Body large (`underline-body-large`), Body (`underline-body`), Body small (`underline-body-small`), Label (`underline-label`) | The global text style of the underlined words; with a style or colour they are no longer underlined. Delivered as a block class. | — |
| Underline highlight: colour | `classes_underlinecolor` | select | No | "" | As the text (""), Black (#0C0C0D) (`underlinecolor-black`), Near black (#1E2222) (`underlinecolor-neutral`), Graphite (#2C2C2C) (`underlinecolor-graphite`), Dark grey (#303030) (`underlinecolor-dark-grey`), Charcoal (#434343) (`underlinecolor-charcoal`), Grey (#5A5A5A) (`underlinecolor-grey`), Mid grey (#767676) (`underlinecolor-mid-grey`), Light grey (#949494) (`underlinecolor-light-grey`), Silver (#B2B2B2) (`underlinecolor-silver`), Pale grey (#CDCDCD) (`underlinecolor-pale-grey`), White (#FFFFFF) (`underlinecolor-white`), Brand blue (#216AC3) (`underlinecolor-brand-blue`), Blue (#4673DB) (`underlinecolor-blue`), Sky blue (#A7C8F1) (`underlinecolor-sky-blue`), Pale blue (#CEDFF4) (`underlinecolor-pale-blue`), Navy (#011627) (`underlinecolor-navy`), Deep blue (#001747) (`underlinecolor-deep-blue`), Muted blue (#20293C) (`underlinecolor-muted-blue`), Deep teal (#00303E) (`underlinecolor-deep-teal`), Yellow (#E8B931) (`underlinecolor-yellow`), Red (#A32121) (`underlinecolor-red`), Light red (#FF9A9A) (`underlinecolor-light-red`), Hero dark (#202126) (`underlinecolor-hero-dark`) | The colour of the underlined words. Delivered as a block class. | — |
| Strikethrough highlight: style | `classes_strikestyle` | select | No | "" | Keep strikethrough (""), Display 1 (`strike-display-1`), Display 2 (`strike-display-2`), Display 3 (`strike-display-3`), Heading 1 (`strike-heading-1`), Heading 2 (`strike-heading-2`), Heading 3 (`strike-heading-3`), Heading 4 (`strike-heading-4`), Heading 5 (`strike-heading-5`), Body large (`strike-body-large`), Body (`strike-body`), Body small (`strike-body-small`), Label (`strike-label`) | The global text style of the struck-through words; with a style or colour they are no longer struck through. Delivered as a block class. | — |
| Strikethrough highlight: colour | `classes_strikecolor` | select | No | "" | As the text (""), Black (#0C0C0D) (`strikecolor-black`), Near black (#1E2222) (`strikecolor-neutral`), Graphite (#2C2C2C) (`strikecolor-graphite`), Dark grey (#303030) (`strikecolor-dark-grey`), Charcoal (#434343) (`strikecolor-charcoal`), Grey (#5A5A5A) (`strikecolor-grey`), Mid grey (#767676) (`strikecolor-mid-grey`), Light grey (#949494) (`strikecolor-light-grey`), Silver (#B2B2B2) (`strikecolor-silver`), Pale grey (#CDCDCD) (`strikecolor-pale-grey`), White (#FFFFFF) (`strikecolor-white`), Brand blue (#216AC3) (`strikecolor-brand-blue`), Blue (#4673DB) (`strikecolor-blue`), Sky blue (#A7C8F1) (`strikecolor-sky-blue`), Pale blue (#CEDFF4) (`strikecolor-pale-blue`), Navy (#011627) (`strikecolor-navy`), Deep blue (#001747) (`strikecolor-deep-blue`), Muted blue (#20293C) (`strikecolor-muted-blue`), Deep teal (#00303E) (`strikecolor-deep-teal`), Yellow (#E8B931) (`strikecolor-yellow`), Red (#A32121) (`strikecolor-red`), Light red (#FF9A9A) (`strikecolor-light-red`), Hero dark (#202126) (`strikecolor-hero-dark`) | The colour of the struck-through words. Delivered as a block class. | — |
| Code highlight: style | `classes_codestyle` | select | No | "" | Keep code (""), Display 1 (`code-display-1`), Display 2 (`code-display-2`), Display 3 (`code-display-3`), Heading 1 (`code-heading-1`), Heading 2 (`code-heading-2`), Heading 3 (`code-heading-3`), Heading 4 (`code-heading-4`), Heading 5 (`code-heading-5`), Body large (`code-body-large`), Body (`code-body`), Body small (`code-body-small`), Label (`code-label`) | The global text style of the words marked as code; with a style or colour they show in the text font. Delivered as a block class. | — |
| Code highlight: colour | `classes_codecolor` | select | No | "" | As the text (""), Black (#0C0C0D) (`codecolor-black`), Near black (#1E2222) (`codecolor-neutral`), Graphite (#2C2C2C) (`codecolor-graphite`), Dark grey (#303030) (`codecolor-dark-grey`), Charcoal (#434343) (`codecolor-charcoal`), Grey (#5A5A5A) (`codecolor-grey`), Mid grey (#767676) (`codecolor-mid-grey`), Light grey (#949494) (`codecolor-light-grey`), Silver (#B2B2B2) (`codecolor-silver`), Pale grey (#CDCDCD) (`codecolor-pale-grey`), White (#FFFFFF) (`codecolor-white`), Brand blue (#216AC3) (`codecolor-brand-blue`), Blue (#4673DB) (`codecolor-blue`), Sky blue (#A7C8F1) (`codecolor-sky-blue`), Pale blue (#CEDFF4) (`codecolor-pale-blue`), Navy (#011627) (`codecolor-navy`), Deep blue (#001747) (`codecolor-deep-blue`), Muted blue (#20293C) (`codecolor-muted-blue`), Deep teal (#00303E) (`codecolor-deep-teal`), Yellow (#E8B931) (`codecolor-yellow`), Red (#A32121) (`codecolor-red`), Light red (#FF9A9A) (`codecolor-light-red`), Hero dark (#202126) (`codecolor-hero-dark`) | The colour of the words marked as code. Delivered as a block class. | — |

#### Additional tab — Custom Text Block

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

### Text part (`custom-text-block-part`)

Model `custom-text-block-part`; template name "Text part" (the block class AEM renders); children: `richtext`, `custom-text-block-part`.

#### Text part tab — Text part

| Field label | Property | Type | Required | Default | Allowed values | Author guidance | Example |
| ----------- | -------- | ---- | -------- | ------- | -------------- | --------------- | ------- |
| Text | `text` | richtext | No | "" | — | Shown after the block's Text, in its order, with the block's styles, highlights and animation. | — |
| Alignment | `alignment` | select | No | "" | As the block (""), Left (`left`), Center (`center`), Right (`right`), Justify (`justify`) | Alignment of this part; it wins over the block's Alignment (Style tab). | — |

<!-- END GENERATED: fields -->

## Screenshot-Based Authoring Steps

### Authoring Step 1: Add the Custom Text Block

In Universal Editor select a Section (or a Columns Container column, a Tabs Container tab), Add, choose **Custom Text Block**. Screenshot: Not recorded.

### Values to Enter

| Field | Value |
| --- | --- |
| Text | `Let's build the future together`, with `the future` selected and **Underline** pressed |

### Authoring Step 2: Set its style

Open the **Style** tab of the dialog. Screenshot: Not recorded.

### Values to Enter

| Field | Value |
| --- | --- |
| Text style | Display 1 |
| Alignment | Center |
| Text colour | Default (the page text colour) |
| Text animation | On (blur and fade) |
| Underline highlight: style | Display 1 |
| Underline highlight: colour | Brand blue (#216AC3) |

## Variations

- **Text style:** any of the 12 global styles (`style-display-1` … `style-label`); Default keeps the page's text style. Headings in the text keep their own size and take the colour.
- **Alignment:** Left, Center (`align-center`), Right (`align-right`) for the whole block; each Text part: As the block, Left, Center, Right, Justify (`custom-text-block-part-{left|center|right|justify}`), winning over the block's.
- **Text colour:** one of the 23 palette colours (`textcolor-*`).
- **Text animation:** On (default), Off (`reveal-off`).
- **Highlights:** Underline (`underline-*`, `underlinecolor-*`), Strikethrough (`strike-*`, `strikecolor-*`), Code (`code-*`, `codecolor-*`), each a global style and / or a palette colour.

## Complete Authoring Example

`Let's build the future together` in Display 1, centred, with `the future` underlined and the Underline highlight set to Display 1 in `#216AC3`: the sentence in the page's text colour with "the future" in brand blue, revealed word by word as it comes into view.

## Content and Asset Guidelines

One statement or a short paragraph per block; one or two highlighted phrases; the same colours as the design (brand blue `#216AC3`, the text colour) unless a campaign needs others.

## Accessibility

- The text's own semantics (headings, lists, links) as authored; highlights are spans on the page (no "underline", "deleted" or "code" announced).
- Colours are the author's choice: check the contrast (WCAG 1.4.3 AA: 4.5:1, 3:1 for Display and Heading sizes); a set colour doesn't adapt to dark sections.
- The word reveal is off for reduced motion, plays once per coming into view (no endless motion, WCAG 2.2.2) and leaves the text readable as one (the words are spans of the same elements).

## Data Layer and Analytics

The block is a component entry of the Adobe Client Data Layer like every block (`decorators/data-layer-decorator.js`); link and button clicks are captured centrally. The block pushes nothing itself.

## Personalization

None. No Target, AJO or consent integration exists.

## Responsive Behavior

The global text styles change size per breakpoint in `styles/styles.css` (mobile, 641px, 1024px); the block has no breakpoints of its own.

## For Developers

<!-- BEGIN GENERATED: files (npm run build:docs) -->

```text
blocks/custom-text-block/
├── README.md
├── _custom-text-block.json
├── custom-text-block.css
└── custom-text-block.js
```

| Decorator/Utility | Purpose | Execution or dependency point |
| ----------------- | ------- | ----------------------------- |
| [`decorators/content-decorator.js`](../../decorators/content-decorator.js) | `fromCell` (property content into an element, keeping editor instrumentation) | `custom-text-block.js`: { fromCell } |
| [`decorators/editor-item-decorator.js`](../../decorators/editor-item-decorator.js) | `buildEditorItems`, `editorItemHint` (in Universal Editor, an item the block doesn't render yet, e.g. a CTA just added, as a dashed placeholder the author can select; styles in `styles/lazy-styles.css`; the hint loaded o | `custom-text-block.js`: { buildEditorItems, editorItemHint } |
| [`decorators/word-reveal-decorator.js`](../../decorators/word-reveal-decorator.js) | `revealWords` (the words of a text slide in out of a blur, one after another, each time it comes into view; options `scrollTimeline`, following the scroll where supported (default, the Canvas title), `playInView`, playin | `custom-text-block.js`: { revealWords } |
| [`scripts/scripts.js`](../../scripts/scripts.js) | Page decoration (moveInstrumentation and shared page helpers) | `custom-text-block.js`: { moveInstrumentation } |
| [`utils/cells.js`](../../utils/cells.js) | `itemRows`, `KEY_VALUE_ITEM`, `FIELD_ROW_ITEM` (the item rows of a block: by model in the editor, by their cells on the page), `withoutTabCells` (drops the empty cell AEM renders for each dialog tab of an item model), `m | `custom-text-block.js`: { KEY_VALUE_ITEM, itemRows, withoutTabCells } |
| [`utils/environment.js`](../../utils/environment.js) | `prefersReducedMotion`, `scrollBehavior`, `isEditing`, `isInEditor`, `isAuthor` (the page is rendered by AEM author, which has no query index) | `custom-text-block.js`: { isEditing, isInEditor } |
| [`utils/placeholders.js`](../../utils/placeholders.js) | `getPlaceholders`, `loadPlaceholders`, `fillPlaceholder` (UI text from the locale's placeholders, with English fallbacks) | `custom-text-block.js`: { getPlaceholders } |
| [`utils/properties.js`](../../utils/properties.js) | `readProperties`, `textOf`, `isOn`, `isOnByDefault` (a toggle that defaults to on), `optionOf`, `normalizeKey`, `textSource` (key-value block properties) | `custom-text-block.js`: { readProperties, textOf } |
| [`utils/text-colors.js`](../../utils/text-colors.js) | `TEXT_COLORS` (23 named colours of the design palette, each a token of styles/styles.css with its hex, for colour dropdowns), `textColor` (a colour name as its token's var(), else ''); pure, unit tested | `custom-text-block.js`: { textColor } |
| [`utils/type-styles.js`](../../utils/type-styles.js) | `typeStyle` (a global text style of styles/styles.css, Display 1-3, Heading 1-5, Body large, Body, Body small, Label, as its site tokens: size, line height, letter spacing, weight), `TYPE_STYLES`, `hexColor` (an RGB hex  | `custom-text-block.js`: { hexColor, typeStyle } |

<!-- END GENERATED: files -->

- **JavaScript (`custom-text-block.js`):** reads the rows (`readProperties`, `textOf`); the Text style and the highlight styles from the block classes (`style-*`, `underline-*`, `strike-*`, `code-*`), the colours from the rows (`hexColor`); sets `--custom-text-block-{text|underline|strike|code}-{size|line-height|spacing|weight|color}` on the block (only what is chosen) and `has-text-style` / `has-{underline|strike|code}-highlight`; `fromCell` moves the rich text into `div.custom-text-block-content` with its instrumentation; outside the editor the highlighted marks become `span.custom-text-block-{underline|strike|code}`; then `revealWords` (unless `reveal-off`) with `scrollTimeline: false, playInView: true, editorPreview: true`: time-based, playing as the text comes into view, also on the first screen, and each time it comes back (the Canvas title instead follows the scroll where supported and shows at once on the first screen). Without text: an empty block, and in the editor a hint (placeholder `customTextBlockEmpty`).
- **CSS (`custom-text-block.css`):** alignment (the block's, each Text part's; the paragraph spacing between the parts); the custom properties onto the text and the highlights; the word reveal (`custom-text-block-word`, `-word-text`, `-scroll-reveal`, `-revealed`, keyframes `custom-text-block-reveal`, the words starting within `--custom-text-block-reveal-spread` 1.2s whatever the text's length, each over 1.8s); reduced motion.
- **Input DOM:** `<div class="custom-text-block style-display-1 align-center underline-display-1 underlinecolor-brand-blue"><div><div>text</div><div><p>Let's build <u>the future</u> together</p></div></div><div><div></div><div><p>A Text part</p></div><div>right</div></div></div>` (a Text part item: its tab cell, Text, Alignment).
- **Rendered DOM:** `<div class="custom-text-block … has-text-style has-underline-highlight" style="--custom-text-block-text-size: var(--display-font-size-1); …"><div class="custom-text-block-content custom-text-block-scroll-tracked …"><p><span class="custom-text-block-word">…</span> <span class="custom-text-block-underline">…</span></p></div><div class="custom-text-block-part custom-text-block-part-right"><div class="custom-text-block-content …">…</div></div></div>`.
- **Model (`_custom-text-block.json`):** Content: `text` (rich text, the block's own filter `custom-text-block-richtext`: the Text's tools plus table, and the block's child items); Style: `classes_textstyle`, `classes_textalign`, `classes_textcolor`, `classes_textreveal`, `classes_underlinestyle`, `classes_underlinecolor`, `classes_strikestyle`, `classes_strikecolor`, `classes_codestyle`, `classes_codecolor` (the colour dropdowns generated from `TEXT_COLORS`); Additional (shared).
- **Tests:** `test/type-styles/type-styles.test.mjs` (the style map reads only tokens styles.css defines; hex colours only); `test/models/custom-text-block-rte.test.mjs` (the block's toolbar: the Text's tools plus table, no alignment tool; the Text's toolbar without them; the Text part item: its template, toolbar, tab first, Alignment options); `test/text-colors/text-colors.test.mjs` (at least 20 colours, each a token of styles.css with the hex its label shows; the four dropdowns list exactly the palette).

## Extending the Block

Add a style to `utils/type-styles.js` and the selects of `_custom-text-block.json` together (a colour to `utils/text-colors.js` and the four colour selects: the test checks they match); a fourth highlight needs another published inline format (superscript and subscript change the size and position) and an entry in `HIGHLIGHTS`; run `npm run build:json` and `npm run build:docs`.

## For Site Administrators

No configuration. UI texts from the locale's placeholders, with English fallbacks: `customTextBlockEmpty` (editor only), `customTextBlockTable` (the name of a table's scroll region).

## For Architects

A new block next to the Text Block (KB-D-102, Proposed: the user asked to leave the Text Block as it is, an exception to "reuse before create"). It reuses the shared modules: `decorators/content-decorator.js` (`fromCell`), `decorators/word-reveal-decorator.js` (`revealWords`, also the Conversation Canvas title's), `utils/type-styles.js` (`typeStyle`, `hexColor`), `utils/properties.js`, `utils/placeholders.js`, `utils/environment.js`, the Text's RTE filter.

## For QA and Support Teams

| ID | Scenario | Steps | Expected |
| --- | --- | --- | --- |
| CTB-QA-01 | Text style | Display 1, Center | The text at the Display 1 size of each breakpoint, centred |
| CTB-QA-02 | Colour | Text colour Brand blue (#216AC3), then Default | Brand blue; Default: the page's text colour |
| CTB-QA-03 | Highlight | Underline a phrase, Underline highlight: Heading 2, Yellow (#E8B931) | The phrase in Heading 2 and yellow, not underlined; a screen reader reads it as plain text |
| CTB-QA-04 | Mark kept | Strikethrough a word, no Strikethrough highlight | The word struck through as usual |
| CTB-QA-05 | Animation | On; a block on the first screen, one further down: scroll to it, away and back; then Off | The words slide in out of a blur one after another (about 3s) on the first screen, on coming into view and again on coming back; with Off the text shows as it is |
| CTB-QA-06 | Reduced motion | Reduce motion in the OS | No reveal |
| CTB-QA-07 | Editor | Edit the text in Universal Editor, switch to Preview, back to edit | Edit: the toolbar, the marks editable, no reveal; Preview: the words play in; edit again: the plain text |
| CTB-QA-08 | Empty | No text, edit mode | The hint "Custom Text Block: add a Text." |
| CTB-QA-09 | Text part alignment | Block Alignment Center; add three Text parts: Left, Right, As the block; save, Preview, publish, open aem.page | The block's Text centred, the parts left, right and centred, in the editor and on aem.page (published: Not recorded) |
| CTB-QA-11 | Empty Text part | Add a Text part, leave its Text empty | Editor: the placeholder "Not shown yet: fill in this item’s properties."; page: left out |
| CTB-QA-10 | Table | Insert a 3 x 5 table with a header row, publish, open aem.page at 1440 / 390px | The styled table, scrolling sideways at 390px; published: Not recorded |

## Troubleshooting

- **A highlight doesn't apply:** the phrase must be marked with the same format (Underline, Strikethrough or Code) as the highlight that has a style or colour.
- **A colour from before isn't in the dropdown:** blocks authored with the former hex fields keep their hex colour until a palette colour is chosen.
- **A line isn't aligned on its own:** put it in a **Text part** with its own Alignment; the block's Alignment (Style tab) aligns the block's Text and the parts set to As the block.
- **No reveal:** Text animation Off or reduced motion; in Universal Editor it plays in **Preview** mode only (in edit mode the text stays plain, editable in place).

## Performance Considerations

No requests of its own; one IntersectionObserver per block (the word reveal), no layout reads while decorating; the scroll-driven reveal runs on the compositor where supported.

## Security and Privacy

Authored content only; colours reach a style only from the fixed palette (`textColor`) or as validated hex (`hexColor`, former fields), styles only from the fixed list (`typeStyle`). No personal data is read or pushed to the data layer.

## Known Limitations

- Three highlights per block (Underline, Strikethrough, Code): the published inline formats that don't change the text's size or position.
- Tables in the text are not verified on the published page.
- A chosen colour doesn't adapt to dark backgrounds; Universal Editor has no colour picker, so the colours are a fixed palette of 23.
- No alignment in the toolbar (Edge Delivery doesn't publish it): a text aligned differently is a Text part; alignment applies to whole parts, not to part of a line.
- The words are inline blocks while they reveal: a decoration of a parent other than their own link or mark (e.g. an underlined link around bold text) doesn't reach them.

## Related Documentation

- [blocks/README.md](../README.md), [Text Block](../text-block/README.md), [Conversation Canvas](../conversation-canvas/README.md)
- [utils/README.md](../../utils/README.md) (`type-styles.js`), [decorators/README.md](../../decorators/README.md) (`word-reveal-decorator.js`)
- [Decision log](../../docs/handover/knowledge-base/decision-log.md) KB-D-102

<!-- BEGIN GENERATED: usage (npm run build:docs) -->

No block library or curated design page using this block was recorded in the library snapshot.

Project-wide standards: [knowledge base](../../docs/handover/knowledge-base/README.md) ([block governance](../../docs/handover/knowledge-base/blocks.md)).

<!-- END GENERATED: usage -->

## Change History

| Version / decision | Change | Source | Date |
| --- | --- | --- | --- |
| KB-D-102 (Proposed) | The block: rich text, a global text style, alignment, an RGB colour, three highlights (Underline, Strikethrough, Code) with their own style and colour, the blur-and-fade word reveal (on by default, Off option) | Design request, branch Praneeth, not committed | 7 December 2026 |
| KB-D-102 (Proposed) | The block's own toolbar (`custom-text-block-richtext`): the Text's tools plus alignment (left, center, right, justify) and table, at the user's request; tables styled and scrolling sideways in a keyboard-reachable region; publishing of both not verified | Design request, branch Praneeth, not committed | 7 December 2026 |
| KB-D-102 (Proposed) | Text animation fixed: time-based (it followed the scroll in Chrome and finished within the first 30% of the block's way through the window, so it seldom showed) and also on the first screen (it was shown at once), replaying each time the block comes back into view; the Canvas title unchanged (`revealWords` options `scrollTimeline`, `playInView`) | Design request, branch Praneeth, not committed | 7 December 2026 |
| KB-D-102 (Proposed) | Colours from a dropdown of 23 palette colours (each with its hex) instead of typed hex (the user's request: hex codes are hard for authors); blocks with a typed hex keep it; the word reveal plays in Universal Editor's Preview mode (plain, editable text in edit mode); the toolbar alignment documented as per paragraph | Design request, branch Praneeth, not committed | 7 December 2026 |
| KB-D-102 (Proposed) | Toolbar alignment replaced by **Text part** items (`custom-text-block-part`: rich text and Alignment, winning over the block's): the toolbar's alignment is a `style` attribute, which Edge Delivery doesn't deliver, so the block's Alignment always showed (the user's report); the alignment tool removed from the block's toolbar | Design request, branch Praneeth, not committed | 7 December 2026 |
