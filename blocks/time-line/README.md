# Time Line

The Time Line block tells a chronology as a horizontal timeline on a light grey background. A year row ("1968 —— Today") with a progress line sits above a strip of milestone cards, each with its image above a large year, a title and a description, and round arrows over the strip move it. The design is the screenshot approved on 9 December 2026. It is a key-value block with item children: each milestone is a **Time Line Milestone** item (`time-line-item`) added to the block with Add.

| Attribute | Value |
| --------- | ----- |
| Technical name | `time-line` (model `time-line`, template name "Time Line"); item `time-line-item` (template name "Time Line Milestone") |
| Display name | Time Line |
| Block type | Key-value block (`key-value: true`) with item children |
| Status | Active (new block; its overlap with History Timeline is decision KB-D-111, Proposed) |
| Parent / children | Parents: Section, Columns Container, Tabs Container (filters `section`, `columns-container`, `tabs`). Children: Time Line Milestone (`time-line-item`, filter `time-line`) |
| Owner / version / date | Not recorded / Not recorded / 9 December 2026 |

## Overview

- **Business purpose:** presents the company's history (or any chronology: a programme, a partnership, a product) as cards the visitor scrolls through, with a picture for each step.
- **User experience:** the strip scrolls sideways (swipe, mouse drag, the arrows, or the arrow keys, Home and End on the focused strip). The line above it fills as the visitor moves along. With a mouse the arrows show only while the pointer is over the strip (or the strip or an arrow has keyboard focus); on touch screens they stay shown. The previous arrow appears once the strip has moved and the next one fades out at the end.
- **Templates / page types:** any page, typically an About or History page. No template adds the block.
- **Data source:** authored fields and items only. Placeholders: `timeLine` (the strip's label), `timeLinePrevious` / `timeLineNext` (the arrows), `timeLineEnd` (the closing panel), `itemEditorHint` (items without content in Universal Editor).
- **Related blocks:** History Timeline (`blocks/history-timeline`), a timeline with the text above the image, outlined cards and a light background (see KB-D-111); Cards (`blocks/cards`) for cards without a chronology.
- **When to use:** three or more dated milestones that are read in order.
- **When not to use:** unrelated cards (use Cards); a single milestone (use a Teaser); the page's opening banner (use a Hero).

## Visual Reference

<!-- BEGIN GENERATED: screenshots (npm run build:docs) -->

No handover screenshot of this block was identified.

Universal Editor dialogs (no screenshot exists yet; to be captured on AEM author):

```text
[Screenshot Placeholder]

File name:
time-line-dialog-content-desktop.png

Purpose:
The Content tab of the Time Line properties in Universal Editor, with the fields of the table "Content tab — Time Line" in Authorable Fields below.

Annotations:
A = Start label
B = End label
C = Milestone heading level
D = Image position
E = Background color
F = Show closing panel
G = Closing panel text
```

```text
[Screenshot Placeholder]

File name:
time-line-dialog-additional-desktop.png

Purpose:
The Additional tab of the Time Line properties in Universal Editor, with the fields of the table "Additional tab — Time Line" in Authorable Fields below.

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
time-line-item-dialog-milestone-desktop.png

Purpose:
The Milestone tab of the Time Line Milestone properties in Universal Editor, with the fields of the table "Milestone tab — Time Line Milestone" in Authorable Fields below.

Annotations:
A = Year
B = Title
C = Description
D = Image
E = Image Alt Text
```

<!-- END GENERATED: screenshots -->

The approved screenshots of 9 December 2026: cards 317px wide and 13px apart, all of the same height; each image (8px corners) fills what its text leaves of the card, so a card with less text has a taller image (312px for the most text); background #f5f5f5, text #0c0c0d, descriptions #5a5a5a, the year row's line #e6e6e6 with its progress #0c0c0d; a white round next arrow (a black arrow, a 1px #e6e6e6 edge, #f5f5f5 on hover) over the right of the strip.

## For Content Authors

Add a Time Line to a section, then add one **Time Line Milestone** per step of the story with Add, in chronological order: Year, Title, Description, Image and Image Alt Text. The block's **Start label** and **End label** label the two ends of the line above the strip (for example 1968 and Today); left empty, they show the first and the last milestone's Year. **Milestone heading level** sets the level of every milestone title (H3 by default), and **Image position** puts the image of every card at the Top (above the year, title and description, the default) or at the Bottom (below them), and **Background color** is Grey (#f5f5f5, the default) or White. **Show closing panel** (off by default) adds a panel after the last milestone; its **Closing panel text** (shown in the dialog once the panel is on) is “The story continues” when left empty. A milestone needs at least a year, a title, a description or an image to be shown; one just added shows as a placeholder in the editor until it has one.

## Authorable Fields

<!-- BEGIN GENERATED: fields (npm run build:docs) -->

### Time Line (`time-line`)

Model `time-line`; template name "Time Line" (the block class AEM renders); key-value block (one row per property); children: `time-line-item`.

Stored on a new component (definition template): `headingLevel` = `"h3"`, `imagePosition` = `"top"`, `backgroundColor` = `"grey"`.

#### Content tab — Time Line

| Field label | Property | Type | Required | Default | Allowed values | Author guidance | Example |
| ----------- | -------- | ---- | -------- | ------- | -------------- | --------------- | ------- |
| Start label | `startLabel` | text | No | — | — | The left end of the timeline line, e.g. 1968. Leave empty for the first milestone's year. | — |
| End label | `endLabel` | text | No | — | — | The right end of the timeline line, e.g. Today. Leave empty for the last milestone's year. | — |
| Milestone heading level | `headingLevel` | select | No | `h3` | H2 (`h2`), H3 (`h3`), H4 (`h4`), H5 (`h5`), H6 (`h6`) | The heading level of each milestone title; choose the level after the heading above the timeline. | — |
| Image position | `imagePosition` | select | No | `top` | Top (`top`), Bottom (`bottom`) | Where the image sits in every milestone card: above the year, title and description (Top) or below them (Bottom). | — |
| Background color | `backgroundColor` | select | No | `grey` | Grey (default) (`grey`), White (`white`) | The colour behind the timeline: Grey (#f5f5f5, the default) or White. Inside a Dark, Dark green or Navy section the block takes the section's colour. | — |
| Show closing panel | `showClosing` | boolean | No | `false` | on / off | Shows a panel after the last milestone, e.g. The story continues. Off: no panel. | — |
| Closing panel text | `closingLabel` | text | No | — | — | The text of the panel after the last milestone. Leave empty for “The story continues”. Shown when `showClosing` is `true`. | — |

#### Additional tab — Time Line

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

### Time Line Milestone (`time-line-item`)

Model `time-line-item`; template name "Time Line Milestone" (the block class AEM renders).

#### Milestone tab — Time Line Milestone

| Field label | Property | Type | Required | Default | Allowed values | Author guidance | Example |
| ----------- | -------- | ---- | -------- | ------- | -------------- | --------------- | ------- |
| Year | `year` | text | No | — | — | e.g. 1968 or Today. The first and last milestones' years label the timeline line. | — |
| Title | `title` | text | No | — | — | — | — |
| Description | `description` | richtext | No | "" | — | — | — |
| Image | `image` | reference | No | — | — | — | — |
| Image Alt Text | `imageAlt` | text | No | — | — | Describe the image; leave empty when it is decorative. Delivered with `image` (field collapse). | — |

<!-- END GENERATED: fields -->

Notes:

- **Image Alt Text** collapses into the Milestone image (AEM delivery rules): it is delivered as the image's alt.
- The year row is shown when both ends have a label: Start / End label, or two milestones with a Year.
- Choose the Milestone heading level after the heading above the block so the page's heading hierarchy doesn't skip a level.
- **Image position** is set once on the Time Line and applies to all its milestones (block class `image-top` or `image-bottom`); a milestone has no position of its own. In both positions the cards are of the same height and the image fills what the text leaves.
- **Show closing panel** off: no panel. On: a framed, italic panel after the last milestone, at the bottom of the cards; **Closing panel text** empty: the placeholder `timeLineEnd` (“The story continues”).
- **Background color** (Grey, the default, or White) is the block class `background-grey` or `background-white`; inside a Dark, Dark green or Navy section the block takes the section's colour whatever the choice (the text turns light there).

## Screenshot-Based Authoring Steps

### Authoring Step 1: Add the Time Line

Not recorded: no Universal Editor screenshots were taken (Blocked: author access).

### Values to Enter

| Field | Value |
| --- | --- |
| Component | Time Line (in the section's Add menu) |
| Start label / End label | Empty (1968 and Today from the milestones) |
| Milestone heading level | H3 (a heading H2 above the block) |

### Authoring Step 2: Add the milestones

Not recorded: no Universal Editor screenshots were taken (Blocked: author access).

### Values to Enter

| Year | Title | Description | Image |
| --- | --- | --- | --- |
| 1968 | An idea takes shape | Mr. Fakir Chand Kohli, fondly known as the Father of Indian IT, … | A portrait from the DAM |
| 1971 | Beyond borders | TCS wins its first external contract … | A photo from the DAM |
| Today | Building what comes next | Our history is still being written. … | A photo from the DAM |

## Variations

None: the block has one design. Its options are the Start / End labels, the Milestone heading level, the Image position, the Background color and the closing panel.

### Image position Top (default)

The image above the year, title and description of every card; the cards' text ends on one line.

### Image position Bottom

The year, title and description above the image of every card; the images end on one line.

### Closing panel

With Show closing panel on, a panel after the last milestone (14rem wide, a 1px #e6e6e6 frame, Heading 5 italic in #5a5a5a, at the bottom of the cards), as in the approved screenshot.

### Background color Grey (default) or White

Grey: #f5f5f5 (`--color-bg-secondary`). White: #fff (`--color-bg-default`). The text, the description and the year row's line keep their colours.

## Complete Authoring Example

A Time Line with eight milestones, as delivered by AEM (a key-value row per property, then a row per milestone: the tab cell, year, title, description, image):

```html
<div class="time-line">
  <div><div>headingLevel</div><div>h3</div></div>
  <div><div>imagePosition</div><div>top</div></div>
  <div><div>backgroundColor</div><div>grey</div></div>
  <div><div></div><div><p>1968</p></div><div><p>An idea takes shape</p></div><div><p>Mr. Fakir Chand Kohli …</p></div><div><picture><img src="…" alt="Portrait of F. C. Kohli"></picture></div></div>
</div>
```

## Content and Asset Guidelines

- Images are cropped to fill what the text leaves of the card (`object-fit: cover`, about square to a little taller): keep the subject in the centre; at least 640px wide.
- Every card has the same, fixed height (524px for the 317px desktop card, scaled with the card width: about 496px on tablet, 463px on mobile); the image takes what the text leaves. Text longer than the whole card hides that card's image and is cut at the card's bottom with an ellipsis, so keep descriptions to about 40 words.
- Keep descriptions to about 40 words.
- A four-digit Year is marked up as `<time datetime="YYYY">`; other values (Today, 1990s) are plain text.
- Write alt text for informative images; leave it empty for decorative ones.

## Accessibility

- The milestones are an ordered list inside a region labelled with the placeholder `timeLine` ("Timeline"); each title is a heading of the authored level.
- The year row is `aria-hidden`: the list and the arrows give the same information.
- The closing panel is a paragraph after the list, not a list item: it isn't announced or counted as a milestone.
- A description cut to fit its card (class `is-clamped`) is cut visually only: its whole text stays in the page for assistive technology.
- The arrows are `<button>`s with accessible names (`timeLinePrevious`, `timeLineNext`) and `aria-controls`; with a mouse they show while the pointer is over the strip, and for keyboard users whenever the strip or an arrow has focus (`:focus-visible`), so they are never focused while hidden; on touch screens (no hover) they stay shown. At the start / end they are `aria-disabled` and fade out, but stay visible while focused. The focused strip scrolls with the arrow keys, Home and End; the focus ring is drawn inside its edge.
- Contrast on #f5f5f5: the text (#0c0c0d) 17.93:1, the description (#5a5a5a) 6.33:1; on White: 19.55:1 and 6.9:1; the text never sits on the images. Inside a Dark, Dark green or Navy section the block takes the section's colour and the theme contract's light tokens.
- Nothing moves on its own; transitions are off for reduced motion.

## Data Layer and Analytics

The block is added to the Adobe Client Data Layer by `decorators/data-layer-decorator.js` like every block. The arrows carry `data-cmp-interaction="previous"` / `"next"`; clicks are captured centrally. The block pushes no events itself.

## Personalization

None. No personalization is implemented on the site (see the knowledge base page personalization.md).

## Responsive Behavior

Mobile first, the site's breakpoints (KB-D-087).

| Width | Layout |
| --- | --- |
| < 600px | Cards 17.5rem wide (the next one peeks in), arrows 2.75rem |
| 600–1199px | Cards 18.75rem wide |
| >= 1200px | Cards 19.8125rem (317px) wide, arrows 3.125rem (50px) |

The block takes the page gutter (`--page-gutter`; in a section that already has it, the block adds none). Type follows the design's levels: the year labels Heading 4 (`--heading-font-size-m`), the year Heading 2 semibold (`--heading-font-size-xl`), the title Heading 5 (`--heading-font-size-s`), the description Label (`--label-font-size`).

## For Developers

<!-- BEGIN GENERATED: files (npm run build:docs) -->

```text
blocks/time-line/
├── README.md
├── _time-line.json
├── time-line.css
└── time-line.js
```

| Decorator/Utility | Purpose | Execution or dependency point |
| ----------------- | ------- | ----------------------------- |
| [`scripts/scripts.js`](../../scripts/scripts.js) | Page decoration (moveInstrumentation and shared page helpers) | `time-line.js`: { moveInstrumentation } |
| [`decorators/content-decorator.js`](../../decorators/content-decorator.js) | `fromCell` (property content into an element, keeping editor instrumentation) | `time-line.js`: { fromCell } |
| [`decorators/editor-item-decorator.js`](../../decorators/editor-item-decorator.js) | `buildEditorItems`, `editorItemHint` (in Universal Editor, an item the block doesn't render yet, e.g. a CTA just added, as a dashed placeholder the author can select; styles in `styles/lazy-styles.css`; the hint loaded o | `time-line.js`: { buildEditorItems, editorItemHint } |
| [`decorators/heading-decorator.js`](../../decorators/heading-decorator.js) | `buildHeading` (Title + Title Type), `HEADINGS` | `time-line.js`: { buildHeading } |
| [`decorators/icon-button-decorator.js`](../../decorators/icon-button-decorator.js) | `createIconButton` | `time-line.js`: { createIconButton } |
| [`decorators/image-decorator.js`](../../decorators/image-decorator.js) | `pictureOf` (image with its alt text field) | `time-line.js`: { pictureOf } |
| [`decorators/scroller-decorator.js`](../../decorators/scroller-decorator.js) | `createScroller` (previous / next, scroll indicator, mouse drag, keyboard, loop and initial item for a CSS horizontal scroller; active only while it scrolls) | `time-line.js`: { createScroller } |
| [`utils/cells.js`](../../utils/cells.js) | `itemRows`, `KEY_VALUE_ITEM`, `FIELD_ROW_ITEM` (the item rows of a block: by model in the editor, by their cells on the page), `withoutTabCells` (drops the empty cell AEM renders for each dialog tab of an item model), `m | `time-line.js`: { itemRows, matchCells, withoutTabCells } |
| [`utils/ids.js`](../../utils/ids.js) | `nextInstance`, `uniqueId`, `createIdFactory` (unique ids per block instance), `availableId` (an authored id kept, suffixed -2, -3, ... only when taken) | `time-line.js`: { uniqueId } |
| [`utils/placeholders.js`](../../utils/placeholders.js) | `getPlaceholders`, `loadPlaceholders`, `fillPlaceholder` (UI text from the locale's placeholders, with English fallbacks) | `time-line.js`: { getPlaceholders } |
| [`utils/properties.js`](../../utils/properties.js) | `readProperties`, `textOf`, `isOn`, `isOnByDefault` (a toggle that defaults to on), `optionOf`, `normalizeKey`, `textSource` (key-value block properties) | `time-line.js`: { isOn, optionOf, readProperties, textOf, } |

<!-- END GENERATED: files -->

- `time-line.js` reads the properties (`readProperties`) and the Milestone rows (`itemRows`, 4+ cells; `withoutTabCells` / `matchCells` against `MILESTONE_LAYOUT`: tab, year, title, description, image), adds the Image position and Background color classes (`image-top` / `image-bottom` and `background-grey` / `background-white`, `optionOf` against `IMAGE_POSITIONS` and `BACKGROUND_COLORS`; Top and Grey when not set), builds the closing panel (`p.time-line-closing` after the list in the viewport, when `showclosing` is on), the year row (`.time-line-header`, its line the scroller's indicator) and the strip (`.time-line-strip` > `.time-line-viewport` > `ol.time-line-list` + the arrows), and hands it to `createScroller` (`decorators/scroller-decorator.js`).
- The progress line's width is `(1 + offset × (count − 1)) / count` from the scroller's `--scroller-thumb-offset` and `--time-line-count` (set on the block): one milestone's share at the start, all of it at the end; 100% when the strip doesn't scroll. No layout is read during decoration.
- Styles: no value is written in a rule of `time-line.css`. The rules use the variables of `styles/styles.css` (colours, spacing including `--space-0`, type, radius, borders, focus, `--button-height`, `--icon-button-size`) and the block's own, all declared in one place on `.time-line` (and changed per breakpoint there): colours (`--time-line-bg`, `--time-line-bg-white`, `--time-line-bg-on-dark`, `--time-line-line-color`, `--time-line-progress-color`, `--time-line-text-color`, `--time-line-description-color`, `--time-line-image-bg`, `--time-line-arrow-*`), sizes (`--time-line-inset`, `--time-line-card`, `--time-line-card-ratio`, `--time-line-card-height`, `--time-line-description-lines`, `--time-line-full`, `--time-line-arrow-size`, `--time-line-arrow-top`, `--time-line-arrow-shift`, `--time-line-focus-inset`), the progress (`--time-line-count`, set by `time-line.js`; `--time-line-share`; `--scroller-thumb-offset`, set by the scroller, 0 by default; `--time-line-progress`, declared on the line), order, layer and motion (`--time-line-image-bottom-order`, `--time-line-arrow-layer`, `--time-line-arrow-hidden`, `--time-line-arrow-transition`; styles.css has no transition token). Only the breakpoints (640px, 1024px) are written in the media queries: CSS doesn't allow variables there.
- Card height: every card is `--time-line-card-height` (`--time-line-card` × `--time-line-card-ratio`); the image (`flex: auto`, no minimum) fills what the text leaves, the text (`flex: initial`, overflow hidden) never makes the card taller. `clampLongText` (a ResizeObserver on the viewport and each card's text, one measuring pass per animation frame, reads before writes, never while decorating) marks a card whose text is longer than the card `is-clamped` with `--time-line-description-lines`: its image is hidden and its description cut with an ellipsis.
- Editor: rows without content render as placeholders (`buildEditorItems`); every rendered element keeps its instrumentation (`moveInstrumentation`, `fromCell`, `buildHeading`, `pictureOf`).
- Animation: registered in `decorators/motion-decorator.js` (`CONTENT_TARGETS`: the year row and the milestones, one after another).

## Extending the Block

- A different card height: change `--time-line-card-ratio` (the card's height as a share of its width) in `time-line.css`.
- A new Milestone field: add it to the `time-line-item` model, `MILESTONE_LAYOUT`, `MATCHERS` and `test/items/item-rows.test.mjs`, and raise `time-line-item` in `xwalk/max-cells` (`.eslintrc.js`).

## For Site Administrators

Placeholders used (add them to each locale's placeholders sheet to translate): `timeLine` (Timeline), `timeLinePrevious` (Previous milestones), `timeLineNext` (Next milestones), `timeLineEnd` (The story continues, the closing panel without its own text), `itemEditorHint` (editor only). Images are delivered with the page; nothing else needs publishing.

## For Architects

A new block requested by the user next to History Timeline (KB-D-111, Proposed): it reuses the scroller, icon button, heading, image, content and editor item decorators and the cells, ids, placeholders and properties utils, and imports nothing from History Timeline. Content model: item children (decision log: item children instead of composite multifields).

## For QA and Support Teams

Check on a page with a Time Line of six or more milestones (authored in Universal Editor; the repository has no test page for it) at 1855, 1440, 800 and 390px: the card sizes and image heights; the progress line at the start (one milestone's share) and the end (full); both Image positions (Top: the text ends on one line; Bottom: the images end on one line); both Background colors (and White inside a Dark section: the section's colour, light text); Show closing panel on (the panel after the last card, at its bottom, reached with End) and off (none); the arrows hidden until the pointer is over the strip (shown with keyboard focus and on touch screens), the previous arrow hidden at the start and the next one at the end; the arrow keys, Home and End on the focused strip; no horizontal page scroll on mobile.

## Troubleshooting

| Symptom | Cause | Resolution |
| --- | --- | --- |
| A milestone isn't shown | It has no year, title, description or image | Fill in at least one of them |
| The year row is missing | No Start / End label and fewer than two milestones with a Year | Fill in Start label and End label |
| The arrows are missing | The strip doesn't scroll (all cards fit) | Expected |
| Time Line isn't in the editor's Add menu | Universal Editor reads the component definitions from the branch the site is configured with (`main`) | Merge the pull request into `main` |

## Performance Considerations

No dependencies and no layout reads while decorating: the scroller measures in a shared animation frame. Images are the authored, optimized `<picture>`s, lazy as delivered. The progress line is a CSS width from one custom property.

## Security and Privacy

No personal data, no external requests.

## Known Limitations

- The cards' height is fixed: a description longer than the card leaves the card without its image and is cut with an ellipsis (`-webkit-line-clamp`); the whole text stays in the page for screen readers and search engines, but sighted visitors don't see the end of it. Images are cropped to their space and don't follow their own shapes.
- The approved screenshot is a desktop design: the tablet and mobile card widths (18.75rem, 17.5rem) are derived from it.

## Related Documentation

- [blocks/README.md](../README.md)
- [History Timeline](../history-timeline/README.md)
- [decorators/README.md](../../decorators/README.md) (scroller, icon button and editor item decorators)

<!-- BEGIN GENERATED: usage (npm run build:docs) -->

No block library or curated design page using this block was recorded in the library snapshot.

Project-wide standards: [knowledge base](../../docs/handover/knowledge-base/README.md) ([block governance](../../docs/handover/knowledge-base/blocks.md)).

<!-- END GENERATED: usage -->

## Change History

| Date | Change |
| --- | --- |
| 22 December 2026 | Media queries on the D2 width ranges (KB-D-125, Proposed): mobile below 600px, tablet 600-1199px, desktop from 1200px (they were 640 / 1024px); the item titles in the D2 Heading 5 weight (600; was medium); branch feature/d2design |
| 9 December 2026 | New block from the PeopleSection React component |
| 9 December 2026 | Variations Default (the approved timeline screenshot) and People; the supplied People drafts made to build, render and pass lint and tests |
| 9 December 2026 | One design: the Variation field, the People variation and the Time Line Photo and Time Line Button items removed; Time Line Milestone is the only child |
| 9 December 2026 | Cards of the same height, the image filling what the text leaves (less text, taller image); the light colours of the approved screenshot |
| 9 December 2026 | The arrows show on hover of the strip (with keyboard focus, and always on touch screens) |
| 9 December 2026 | Image position (Top, Bottom) on the Time Line, applied to every milestone card |
| 9 December 2026 | Background color (Grey, the default, or White) |
| 9 December 2026 | No value written in a rule of `time-line.css`: every value from a `styles/styles.css` variable or a block variable declared on `.time-line` (the arrows' 50px from `--button-height`, zeros from `--space-0`) |
| 9 December 2026 | The arrows: a white circle with a black arrow and a light grey edge (#e6e6e6), light grey (#f5f5f5) on hover |
| 9 December 2026 | Show closing panel (off by default) and Closing panel text: a panel after the last milestone |
| 10 December 2026 | The test page `drafts/time-line.html` and its placeholder images removed |
| 10 December 2026 | Cards of a fixed height (524px on desktop, scaled with the card width): more text, a smaller image (down to none), never a taller card; text longer than the card cut with an ellipsis |
