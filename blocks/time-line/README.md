# Time Line

The Time Line block has two variations, chosen with its **Variation** field:

- **Default:** a horizontal timeline on a dark background. A year row ("1968 —— Today") with a progress line sits above a strip of milestone cards, each with its image above a large year, a title and a description. Round arrows over the strip move it. The design is the screenshot approved on 9 December 2026.
- **People:** a title, a description and buttons centred on a blue background, framed by up to nine decorative photos under a dark gradient (the PeopleSection React component).

It is a key-value block with item children, added with Add: **Time Line Milestone** items (`time-line-item`) for Default, **Time Line Photo** (`time-line-image`) and **Time Line Button** (`time-line-cta`) items for People.

| Attribute | Value |
| --------- | ----- |
| Technical name | `time-line` (model `time-line`, template name "Time Line"); items `time-line-item` ("Time Line Milestone"), `time-line-image` ("Time Line Photo"), `time-line-cta` ("Time Line Button") |
| Display name | Time Line |
| Block type | Key-value block (`key-value: true`) with item children |
| Status | Active (new block; its overlap with History Timeline and Image Collage is decision KB-D-110, Proposed) |
| Parent / children | Parents: Section, Columns Container, Tabs Container (filters `section`, `columns-container`, `tabs`). Children: Time Line Milestone, Time Line Photo, Time Line Button (filter `time-line`) |
| Owner / version / date | Not recorded / Not recorded / 9 December 2026 |

## Overview

- **Business purpose:** Default tells a chronology (the company's history, a programme, a partnership) as cards the visitor scrolls through; People sets one message about people or culture among team photos, with the actions that follow from it.
- **User experience:** Default: the strip scrolls sideways (swipe, mouse drag, the arrows, or the arrow keys, Home and End on the focused strip); the line above it fills as the visitor moves along; the previous arrow appears once the strip has moved, the next one fades out at the end. People: a blue block at least 37.5rem high (40rem from 641px) with a centred column; the photos sit around and behind it.
- **Templates / page types:** any page, typically an About, History, People or Careers page. No template adds the block.
- **Data source:** authored fields and items only. Placeholders: `timeLine` (the strip's label), `timeLinePrevious` / `timeLineNext` (the arrows), `opensInNewTab` (People buttons opening a new window), `itemEditorHint` (items without content in Universal Editor).
- **Related blocks:** History Timeline (`blocks/history-timeline`), a timeline with the text above the image and outlined cards; Image Collage (`blocks/image-collage`), a collage like People with more options (see KB-D-110).
- **When to use:** Default for three or more dated milestones read in order; People for one message with a few buttons, framed by photos that set the mood.
- **When not to use:** unrelated cards (use Cards); photos that carry information (People hides them from assistive technology); the page's opening banner (use a Hero).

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
A = Variation
B = Start label
C = End label
D = Milestone heading level
E = Title
F = Title Type
G = Description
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

```text
[Screenshot Placeholder]

File name:
time-line-image-dialog-fields-desktop.png

Purpose:
The dialog of the Time Line Photo properties in Universal Editor, with the fields of the table "Fields — Time Line Photo" in Authorable Fields below.

Annotations:
A = Photo
```

```text
[Screenshot Placeholder]

File name:
time-line-cta-dialog-button-desktop.png

Purpose:
The Button tab of the Time Line Button properties in Universal Editor, with the fields of the table "Button tab — Time Line Button" in Authorable Fields below.

Annotations:
A = Button Link
B = Button Label
C = Open in
```

<!-- END GENERATED: screenshots -->

Default: the approved screenshot of 9 December 2026 (1855px wide: cards 317px wide, 13px apart, images 314 / 328 / 314 / 342 / 342 / 342px high with 8px corners, background #1e2223). People: the PeopleSection React component (`PeopleSection.jsx`, `PeopleSection.css`) of 9 December 2026, desktop and mobile (below 641px).

## For Content Authors

1. Add a Time Line to a section and choose its **Variation** (Content tab). The dialog shows only the fields of that variation.
2. **Default:** optionally fill in **Start label** and **End label** (left empty, the first and the last milestone's Year), and choose the **Milestone heading level**. Then add one **Time Line Milestone** per step, in order: Year, Title, Description, Image and Image Alt Text.
3. **People:** fill in **Title** (and **Title Type**) and **Description**. Then add the **Time Line Photo** items (one photo each, up to nine) and the **Time Line Button** items (link, label, Open in).

Items of the other variation aren't shown (Milestones in People, Photos and Buttons in Default). An item just added shows as a placeholder in the editor until it has content.

## Authorable Fields

<!-- BEGIN GENERATED: fields (npm run build:docs) -->

### Time Line (`time-line`)

Model `time-line`; template name "Time Line" (the block class AEM renders); key-value block (one row per property); children: `time-line-item`, `time-line-image`, `time-line-cta`.

Stored on a new component (definition template): `classes_variation` = `""`, `headingLevel` = `"h3"`, `titleType` = `"h2"`.

#### Content tab — Time Line

| Field label | Property | Type | Required | Default | Allowed values | Author guidance | Example |
| ----------- | -------- | ---- | -------- | ------- | -------------- | --------------- | ------- |
| Variation | `classes_variation` | select | No | "" | Default (""), People (`people`) | Default: a horizontal timeline of milestones (add Time Line Milestone items). People: a title, description and buttons framed by decorative photos (add Time Line Photo and Time Line Button items). Delivered as a block class. Delivered as a block class. | — |
| Start label | `startLabel` | text | No | — | — | The left end of the timeline line, e.g. 1968. Leave empty for the first milestone's year. Shown when `classes_variation` is not `people`. | — |
| End label | `endLabel` | text | No | — | — | The right end of the timeline line, e.g. Today. Leave empty for the last milestone's year. Shown when `classes_variation` is not `people`. | — |
| Milestone heading level | `headingLevel` | select | No | `h3` | H2 (`h2`), H3 (`h3`), H4 (`h4`), H5 (`h5`), H6 (`h6`) | The heading level of each milestone title; choose the level after the heading above the timeline. Shown when `classes_variation` is not `people`. | — |
| Title | `title` | text | No | — | — | The heading in the centre of the block, e.g. Progress starts with people. Shown when `classes_variation` is `people`. | — |
| Title Type | `titleType` | select | No | `h2` | H1 (`h1`), H2 (`h2`), H3 (`h3`), H4 (`h4`), H5 (`h5`), H6 (`h6`) | The heading level of the title; choose the level after the heading above the block. Shown when `classes_variation` is `people`. Delivered with `title` (field collapse). | — |
| Description | `description` | richtext | No | "" | — | The text under the title. Shown when `classes_variation` is `people`. | — |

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

### Time Line Photo (`time-line-image`)

Model `time-line-image`; template name "Time Line Photo" (the block class AEM renders).

#### Fields — Time Line Photo

| Field label | Property | Type | Required | Default | Allowed values | Author guidance | Example |
| ----------- | -------- | ---- | -------- | ------- | -------------- | --------------- | ------- |
| Photo | `image` | reference | No | — | — | People variation: a decorative photo around the text (hidden from screen readers). Up to nine photos have a place; the first nine are shown. | — |

### Time Line Button (`time-line-cta`)

Model `time-line-cta`; template name "Time Line Button" (the block class AEM renders).

#### Button tab — Time Line Button

| Field label | Property | Type | Required | Default | Allowed values | Author guidance | Example |
| ----------- | -------- | ---- | -------- | ------- | -------------- | --------------- | ------- |
| Button Link | `link` | aem-content | Yes | — | — | — | — |
| Button Label | `linkText` | text | No | — | — | e.g. Meet our people. Delivered with the link (field collapse). Delivered with `link` (field collapse). | — |
| Open in | `linkTarget` | select | No | "" | Same window (""), New window (`new-window`) | — | — |

<!-- END GENERATED: fields -->

Notes:

- **Variation** is a `classes_*` field: it is delivered as the block class `people` (Default has none), which picks the rendering and the styles.
- **Title Type** collapses into the Title, **Image Alt Text** into the Milestone image and **Button Label** into the Button Link (AEM delivery rules).
- A milestone needs at least a year, a title, a description or an image to be shown. The year row needs both ends: Start / End label, or two milestones with a Year.
- People photos have no alt text field: they are decorative (`aria-hidden`), as in the design. A tenth photo and the ones after it aren't shown (placeholders in the editor so they can be removed).
- A People button opens a new window only with **Open in: New window**, and then says so to screen reader users.

## Screenshot-Based Authoring Steps

### Authoring Step 1: Add the Time Line

Not recorded: no Universal Editor screenshots were taken (Blocked: author access).

### Values to Enter

| Field | Value |
| --- | --- |
| Component | Time Line (in the section's Add menu) |
| Variation | Default |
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

### Default

The timeline of the approved screenshot: year row, cards with the image on top (staggered heights in a cycle of six), round arrows.

### People

The PeopleSection design: title, description, up to two or more buttons, nine photo places per layout.

## Complete Authoring Example

The test page `drafts/time-line.html` holds a Default timeline (eight milestones) and two People blocks (the design's content, and one with a title, one photo and a button opening a new window); the images are placeholders. As delivered by AEM:

```html
<div class="time-line">
  <div><div>headingLevel</div><div>h3</div></div>
  <div><div></div><div><p>1968</p></div><div><p>An idea takes shape</p></div><div><p>Mr. Fakir Chand Kohli …</p></div><div><picture><img src="…" alt="Portrait of F. C. Kohli"></picture></div></div>
</div>

<div class="time-line people">
  <div><div>title</div><div><h2>Progress starts with people</h2></div></div>
  <div><div>description</div><div><p>Different perspectives make better possibilities. …</p></div></div>
  <div><div><picture><img src="…" alt=""></picture></div></div>
  <div><div></div><div><p><a href="/people">Meet our people</a></p></div><div></div></div>
</div>
```

On the page the rows are told apart by their cells: properties 2, Photo 1, Button 3, Milestone 4 or more (in Universal Editor, by their model).

## Content and Asset Guidelines

- Default: images are cropped to fill their card (`object-fit: cover`, about square): keep the subject in the centre; at least 640px wide. Keep descriptions to about 40 words.
- Default: a four-digit Year is marked up as `<time datetime="YYYY">`; other values (Today, 1990s) are plain text.
- People: photos are shown at 40% to 66% opacity under a dark gradient; they set the mood and never need to be read. Keep the description to two or three lines.

## Accessibility

- Default: the milestones are an ordered list inside a region labelled with the placeholder `timeLine` ("Timeline"); each title is a heading of the authored level. The year row is `aria-hidden` (the list gives the same information). The arrows are `<button>`s with accessible names and `aria-controls`; at the start / end they are `aria-disabled` and fade out, but stay visible while focused. The focused strip scrolls with the arrow keys, Home and End.
- People: the block is a region named by its title; the photos are decorative (`aria-hidden`, empty alt); the buttons are links at least 3rem high and announce a new window.
- Contrast: Default white (#fff) and the description (#cdcdcd) on #202126: 16.07:1 and 10.11:1 (the text never sits on the images); People white on #064b83 8.97:1, the description 6.82:1.
- Nothing moves on its own; transitions are off for reduced motion.

## Data Layer and Analytics

The block is added to the Adobe Client Data Layer by `decorators/data-layer-decorator.js` like every block. The arrows carry `data-cmp-interaction="previous"` / `"next"`, the People buttons `data-cmp-interaction="cta"`; clicks are captured centrally. The block pushes no events itself.

## Personalization

None. No personalization is implemented on the site (see the knowledge base page personalization.md).

## Responsive Behavior

Mobile first, the site's breakpoints (KB-D-087): `@media (width > 640px)` tablet, `@media (width >= 1024px)` desktop.

| Width | Default | People |
| --- | --- | --- |
| <= 640px | Cards 17.5rem wide (the next one peeks in), arrows 2.75rem | At least 37.5rem high; photos in the mobile places; buttons stacked (at most 17.5rem) |
| 641–1023px | Cards 18.75rem wide | At least 40rem high; photos in the desktop places; buttons side by side |
| >= 1024px | Cards 19.8125rem (317px) wide, arrows 3.125rem (50px) | As tablet |

Default takes the page gutter (`--page-gutter`; in a section that already has it, the block adds none) and the design's type levels: the year labels Heading 4 (`--heading-font-size-m`), the year Heading 2 semibold (`--heading-font-size-xl`), the title Heading 5 (`--heading-font-size-s`), the description Label (`--label-font-size`).

## For Developers

<!-- BEGIN GENERATED: files (npm run build:docs) -->

```text
blocks/time-line/
├── README.md
├── _time-line.json
├── time-line-milestones.js
├── time-line-people.js
├── time-line.css
└── time-line.js
```

| Decorator/Utility | Purpose | Execution or dependency point |
| ----------------- | ------- | ----------------------------- |
| [`scripts/scripts.js`](../../scripts/scripts.js) | Page decoration (moveInstrumentation and shared page helpers) | `time-line-milestones.js`: { moveInstrumentation } |
| [`decorators/content-decorator.js`](../../decorators/content-decorator.js) | `fromCell` (property content into an element, keeping editor instrumentation) | `time-line-milestones.js`: { fromCell } |
| [`decorators/editor-item-decorator.js`](../../decorators/editor-item-decorator.js) | `buildEditorItems`, `editorItemHint` (in Universal Editor, an item the block doesn't render yet, e.g. a CTA just added, as a dashed placeholder the author can select; styles in `styles/lazy-styles.css`; the hint loaded o | `time-line-milestones.js`: { buildEditorItems, editorItemHint } |
| [`decorators/heading-decorator.js`](../../decorators/heading-decorator.js) | `buildHeading` (Title + Title Type), `HEADINGS` | `time-line-milestones.js`: { buildHeading } |
| [`decorators/icon-button-decorator.js`](../../decorators/icon-button-decorator.js) | `createIconButton` | `time-line-milestones.js`: { createIconButton } |
| [`decorators/image-decorator.js`](../../decorators/image-decorator.js) | `pictureOf` (image with its alt text field) | `time-line-milestones.js`: { pictureOf } |
| [`decorators/scroller-decorator.js`](../../decorators/scroller-decorator.js) | `createScroller` (previous / next, scroll indicator, mouse drag, keyboard, loop and initial item for a CSS horizontal scroller; active only while it scrolls) | `time-line-milestones.js`: { createScroller } |
| [`utils/cells.js`](../../utils/cells.js) | `itemRows`, `KEY_VALUE_ITEM`, `FIELD_ROW_ITEM` (the item rows of a block: by model in the editor, by their cells on the page), `withoutTabCells` (drops the empty cell AEM renders for each dialog tab of an item model), `m | `time-line-milestones.js`: { itemRows, matchCells, withoutTabCells } |
| [`utils/ids.js`](../../utils/ids.js) | `nextInstance`, `uniqueId`, `createIdFactory` (unique ids per block instance), `availableId` (an authored id kept, suffixed -2, -3, ... only when taken) | `time-line-milestones.js`: { uniqueId } |
| [`utils/placeholders.js`](../../utils/placeholders.js) | `getPlaceholders`, `loadPlaceholders`, `fillPlaceholder` (UI text from the locale's placeholders, with English fallbacks) | `time-line-milestones.js`: { getPlaceholders } |
| [`utils/properties.js`](../../utils/properties.js) | `readProperties`, `textOf`, `isOn`, `isOnByDefault` (a toggle that defaults to on), `optionOf`, `normalizeKey`, `textSource` (key-value block properties) | `time-line-milestones.js`: { textOf } |
| [`scripts/scripts.js`](../../scripts/scripts.js) | Page decoration (moveInstrumentation and shared page helpers) | `time-line-people.js`: { moveInstrumentation } |
| [`decorators/button-decorator.js`](../../decorators/button-decorator.js) | `decorateButton` (option `newTabHint`: a link opening a new tab says so; option `leadingIcon`: a decorative 16px icon before the label, from `/icons/<name>-16.svg`; type `outline`: the pill outline CTA styled in `styles/ | `time-line-people.js`: { decorateButton } |
| [`decorators/content-decorator.js`](../../decorators/content-decorator.js) | `fromCell` (property content into an element, keeping editor instrumentation) | `time-line-people.js`: { fromCell } |
| [`decorators/editor-item-decorator.js`](../../decorators/editor-item-decorator.js) | `buildEditorItems`, `editorItemHint` (in Universal Editor, an item the block doesn't render yet, e.g. a CTA just added, as a dashed placeholder the author can select; styles in `styles/lazy-styles.css`; the hint loaded o | `time-line-people.js`: { buildEditorItems, editorItemHint } |
| [`decorators/heading-decorator.js`](../../decorators/heading-decorator.js) | `buildHeading` (Title + Title Type), `HEADINGS` | `time-line-people.js`: { buildHeading } |
| [`decorators/image-decorator.js`](../../decorators/image-decorator.js) | `pictureOf` (image with its alt text field) | `time-line-people.js`: { pictureOf } |
| [`utils/cells.js`](../../utils/cells.js) | `itemRows`, `KEY_VALUE_ITEM`, `FIELD_ROW_ITEM` (the item rows of a block: by model in the editor, by their cells on the page), `withoutTabCells` (drops the empty cell AEM renders for each dialog tab of an item model), `m | `time-line-people.js`: { itemRows, withoutTabCells } |
| [`utils/ids.js`](../../utils/ids.js) | `nextInstance`, `uniqueId`, `createIdFactory` (unique ids per block instance), `availableId` (an authored id kept, suffixed -2, -3, ... only when taken) | `time-line-people.js`: { uniqueId } |
| [`utils/links.js`](../../utils/links.js) | `NEW_WINDOW`, `linkOf`, `linkPathsOf` (the paths of a page property, one or many), `readLinkItems` (CTA lists with Link Type and the items' other select values), `readLinkRows` (the same from link item rows, e.g. Hero CT | `time-line-people.js`: { NEW_WINDOW, linkOf } |
| [`utils/placeholders.js`](../../utils/placeholders.js) | `getPlaceholders`, `loadPlaceholders`, `fillPlaceholder` (UI text from the locale's placeholders, with English fallbacks) | `time-line-people.js`: { getPlaceholders } |
| [`utils/properties.js`](../../utils/properties.js) | `readProperties`, `textOf`, `isOn`, `isOnByDefault` (a toggle that defaults to on), `optionOf`, `normalizeKey`, `textSource` (key-value block properties) | `time-line-people.js`: { textOf } |
| [`utils/properties.js`](../../utils/properties.js) | `readProperties`, `textOf`, `isOn`, `isOnByDefault` (a toggle that defaults to on), `optionOf`, `normalizeKey`, `textSource` (key-value block properties) | `time-line.js`: { readProperties } |

<!-- END GENERATED: files -->

- `time-line.js` reads the properties (`readProperties`) and hands the block to the renderer of its variation class: `time-line-people.js` for `people`, else `time-line-milestones.js`. Add a variation there (`VARIATIONS`), as an option of `classes_variation`, and as a section of `time-line.css` scoped to its class.
- `time-line-milestones.js`: Milestone rows (`itemRows`, 4+ cells; `withoutTabCells` / `matchCells` against `MILESTONE_LAYOUT`: tab, year, title, description, image), the year row (`.time-line-header`, its line the scroller's indicator), the strip (`.time-line-strip` > `.time-line-viewport` > `ol.time-line-list` + the arrows) and `createScroller` (`decorators/scroller-decorator.js`). The progress width is `(1 + offset × (count − 1)) / count` from `--scroller-thumb-offset` and `--time-line-count`.
- `time-line-people.js`: Photo rows (1 cell) and Button rows (3 cells), the collage (`.time-line-people-collage`, the first nine) and the content (`.time-line-people-content`); the buttons are the site's outline buttons (`decorateButton`, type `outline`) in the design's look.
- `time-line.css`: Default under `.time-line:not(.people)`, People under `.time-line.people`; neither variation's rules reach the other.
- Editor: rows without content render as placeholders (`buildEditorItems`); every rendered element keeps its instrumentation (`moveInstrumentation`, `fromCell`, `buildHeading`, `pictureOf`).
- Animation: registered in `decorators/motion-decorator.js` (`CONTENT_TARGETS`: the year row and the milestones one after another, or the People content).

## Extending the Block

- A new variation: see For Developers.
- More Default image heights: add `:nth-child()` ratios (and change the `6n` cycle) in `time-line.css`.
- A new Milestone field: add it to the `time-line-item` model, `MILESTONE_LAYOUT`, `MATCHERS` and `test/items/item-rows.test.mjs`, and raise `time-line-item` in `xwalk/max-cells` (`.eslintrc.js`).

## For Site Administrators

Placeholders used (add them to each locale's placeholders sheet to translate): `timeLine` (Timeline), `timeLinePrevious` (Previous milestones), `timeLineNext` (Next milestones), `opensInNewTab` ((opens in a new tab)), `itemEditorHint` (editor only). Images are delivered with the page; nothing else needs publishing.

## For Architects

A new block requested by the user (KB-D-110, Proposed): its Default variation overlaps History Timeline and its People variation Image Collage. It reuses the scroller, button, icon button, heading, image, content and editor item decorators and the cells, ids, links, placeholders and properties utils, and imports nothing from the other blocks. Content model: item children (decision log: item children instead of composite multifields).

## For QA and Support Teams

Check on `drafts/time-line.html` at 1855, 1440, 800 and 390px. Default: the card sizes and image heights, the progress line at the start (one milestone's share) and the end (full), the previous arrow hidden at the start and the next one at the end, the arrow keys, Home and End on the focused strip. People: the nine photos in their places, the centred column, the buttons side by side above 640px and stacked below, the second block's new-window hint. No horizontal page scroll on mobile.

## Troubleshooting

| Symptom | Cause | Resolution |
| --- | --- | --- |
| A milestone isn't shown | It has no year, title, description or image | Fill in at least one of them |
| The year row is missing | No Start / End label and fewer than two milestones with a Year | Fill in Start label and End label |
| Photos or buttons don't show in a Default block (or milestones in People) | Items of the other variation | Change the Variation, or use the items of this one |
| The arrows are missing | The strip doesn't scroll (all cards fit) | Expected |
| Time Line isn't in the editor's Add menu | Universal Editor reads the component definitions from the branch the site is configured with (`main`) | Merge the pull request into `main` |

## Performance Considerations

No dependencies and no layout reads while decorating: the scroller measures in a shared animation frame. Images are the authored, optimized `<picture>`s (People photos lazy and decoded asynchronously). The progress line is a CSS width from one custom property.

## Security and Privacy

No personal data, no external requests; links are the authored ones.

## Known Limitations

- Default: the image heights repeat every six milestones; they don't follow the images' own shapes. The approved screenshot is a desktop design: the tablet and mobile card widths (18.75rem, 17.5rem) are derived from it.
- People: the title uses the site's Heading 1 size (32 / 40 / 48px); the design's `clamp(2rem, 4vw, 3.25rem)` reaches 52px on wide screens. Inside a Dark, Dark green or Navy section the site's theme contract styles its outline buttons too (on hover their text turns black instead of blue).

## Related Documentation

- [blocks/README.md](../README.md)
- [History Timeline](../history-timeline/README.md)
- [Image Collage](../image-collage/README.md)
- [decorators/README.md](../../decorators/README.md) (scroller, button, icon button and editor item decorators)

<!-- BEGIN GENERATED: usage (npm run build:docs) -->

No block library or curated design page using this block was recorded in the library snapshot.

Project-wide standards: [knowledge base](../../docs/handover/knowledge-base/README.md) ([block governance](../../docs/handover/knowledge-base/blocks.md)).

<!-- END GENERATED: usage -->

## Change History

| Date | Change |
| --- | --- |
| 9 December 2026 | New block from the PeopleSection React component |
| 9 December 2026 | Variations Default (the approved timeline screenshot) and People (the PeopleSection design); the model, styles and script supplied as People drafts made to build, render and pass lint and tests |
