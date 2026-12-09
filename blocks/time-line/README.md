# Time Line

The Time Line block centres a title, a description and buttons on a blue background, framed by up to nine decorative photos under a dark gradient. It implements the PeopleSection React component ("Progress starts with people"). It is a key-value block with item children: each photo is a **Time Line Photo** item (`time-line-image`) and each button a **Time Line Button** item (`time-line-cta`), added to the block with Add.

| Attribute | Value |
| --------- | ----- |
| Technical name | `time-line` (model `time-line`, template name "Time Line"); items `time-line-image` (template name "Time Line Photo") and `time-line-cta` (template name "Time Line Button") |
| Display name | Time Line |
| Block type | Key-value block (`key-value: true`) with item children |
| Status | Active (new block; its overlap with Image Collage is decision KB-D-110, Proposed) |
| Parent / children | Parents: Section, Columns Container, Tabs Container (filters `section`, `columns-container`, `tabs`). Children: Time Line Photo (`time-line-image`), Time Line Button (`time-line-cta`) (filter `time-line`) |
| Owner / version / date | Not recorded / Not recorded / 9 December 2026 |

## Overview

- **Business purpose:** one message about people or culture (for example "Progress starts with people") with the actions that follow from it (meet our people, explore careers), set among photos of the team.
- **User experience:** a blue block at least 37.5rem high (40rem from 641px) with the title, the description and the buttons in a centred column (at most 37.5rem wide); the photos sit around and behind it, faded and darkened at the sides so the text stays readable. On mobile the buttons are stacked, at most 17.5rem wide.
- **Templates / page types:** any page, typically an About, People or Careers page. No template adds the block.
- **Data source:** authored fields and items only. Placeholders: `opensInNewTab` (buttons opening a new window) and `itemEditorHint` (items without content in Universal Editor).
- **Related blocks:** Image Collage (`blocks/image-collage`), the same kind of design with more options (eyebrow, background and texture images, image animation, black-and-white images; see KB-D-110); Hero (`blocks/hero`) for the opening banner of a page.
- **When to use:** one message with up to a few buttons, framed by photos that set the mood.
- **When not to use:** when the photos carry information (they are decorative and hidden from assistive technology; use Cards or a List); for a chronology (use History Timeline); for the page's opening banner (use a Hero).
- **Realistic use cases:** the people section of the About page; a careers teaser; a culture or community section.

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
A = Title
B = Title Type
C = Description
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

The design is the PeopleSection React component (`PeopleSection.jsx`, `PeopleSection.css`) provided on 9 December 2026: a desktop layout and a mobile layout below 641px.

## For Content Authors

Add a Time Line to a section and fill in its Title and Description. Then add the photos with Add (**Time Line Photo**, one photo each, up to nine) and the buttons (**Time Line Button**: the link, its label and whether it opens in a new window). The photos take nine fixed places around the text in the order they are added; a tenth photo and the ones after it aren't shown (in the editor they show as placeholders so they can be selected and removed). An item just added shows as a placeholder in the editor until it has a photo or a link.

## Authorable Fields

<!-- BEGIN GENERATED: fields (npm run build:docs) -->

### Time Line (`time-line`)

Model `time-line`; template name "Time Line" (the block class AEM renders); key-value block (one row per property); children: `time-line-image`, `time-line-cta`.

Stored on a new component (definition template): `titleType` = `"h2"`.

#### Content tab — Time Line

| Field label | Property | Type | Required | Default | Allowed values | Author guidance | Example |
| ----------- | -------- | ---- | -------- | ------- | -------------- | --------------- | ------- |
| Title | `title` | text | No | — | — | The heading in the centre of the block, e.g. Progress starts with people. | — |
| Title Type | `titleType` | select | No | `h2` | H1 (`h1`), H2 (`h2`), H3 (`h3`), H4 (`h4`), H5 (`h5`), H6 (`h6`) | The heading level of the title; choose the level after the heading above the block. Delivered with `title` (field collapse). | — |
| Description | `description` | richtext | No | "" | — | The text under the title. Add the photos and the buttons with Add. | — |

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

### Time Line Photo (`time-line-image`)

Model `time-line-image`; template name "Time Line Photo" (the block class AEM renders).

#### Fields — Time Line Photo

| Field label | Property | Type | Required | Default | Allowed values | Author guidance | Example |
| ----------- | -------- | ---- | -------- | ------- | -------------- | --------------- | ------- |
| Photo | `image` | reference | No | — | — | A decorative photo around the text (hidden from screen readers). Up to nine photos have a place; the first nine are shown. | — |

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

- **Title Type** collapses into the Title (AEM delivery rules): the title is delivered as a heading of that level (H2 by default). Choose the level after the heading above the block so the page's heading hierarchy doesn't skip a level.
- **Button Label** collapses into the Button Link: it is delivered as the link's text. Left empty, the button shows the link.
- The photos have no alt text field: they are decorative (`aria-hidden`), as in the design.
- React property → field: `title` → Title (and Title Type), `description` → Description, `photos[]` → Time Line Photo items, `actions[]` (`label`, `href`) → Time Line Button items (Button Label, Button Link), `id` → Anchor ID (Additional tab, e.g. `anchor-our-people`).

## Screenshot-Based Authoring Steps

### Authoring Step 1: Add the Time Line

Not recorded: no Universal Editor screenshots were taken (Blocked: author access).

### Values to Enter

| Field | Value |
| --- | --- |
| Component | Time Line (in the section's Add menu) |
| Title | Progress starts with people |
| Title Type | H2 |
| Description | Different perspectives make better possibilities. We bring together curious minds, deep expertise and a culture of continuous learning. |

### Authoring Step 2: Add the photos and the buttons

Not recorded: no Universal Editor screenshots were taken (Blocked: author access).

### Values to Enter

| Item | Field | Value |
| --- | --- | --- |
| Time Line Photo (×9) | Photo | Nine photos from the DAM |
| Time Line Button | Button Link / Button Label / Open in | /people, Meet our people, Same window |
| Time Line Button | Button Link / Button Label / Open in | /careers, Explore careers, Same window |

## Variations

### Default

The design: title, description, two buttons and nine photos.

### Fewer photos or buttons

Fewer photos leave their places empty (the blue background shows); without buttons the column ends with the description. A button opening a new window says so to screen reader users (placeholder `opensInNewTab`).

## Complete Authoring Example

The test page `drafts/time-line.html` holds the design's content (with placeholder photos) and a second block with a title, one photo and a button opening a new window. As delivered by AEM (a row per property; a row per Time Line Photo: the photo; a row per Time Line Button: the tab cell, the link with its label, Open in):

```html
<div class="time-line">
  <div><div>title</div><div><h2>Progress starts with people</h2></div></div>
  <div><div>description</div><div><p>Different perspectives make better possibilities. …</p></div></div>
  <div><div><picture><img src="…" alt=""></picture></div></div>
  <div><div></div><div><p><a href="/people">Meet our people</a></p></div><div></div></div>
  <div><div></div><div><p><a href="/careers">Explore careers</a></p></div><div>new-window</div></div>
</div>
```

## Content and Asset Guidelines

- Photos are cropped to fill their place (`object-fit: cover`), from about 17% to 48% of the block's width: keep the subject in the centre; at least 900px wide.
- The photos are shown at 40% to 66% opacity under a dark gradient: they set the mood and never need to be read.
- Keep the description to two or three lines (at most 35rem wide) and the button labels short.

## Accessibility

- The block is a region named by its title (`role="region"`, `aria-labelledby`, as the design's `<section aria-labelledby>`); the title is a heading of the authored level.
- The photos are decorative: the collage is `aria-hidden` and the images have an empty alt.
- The buttons are links (`a.button`), at least 3rem high; a button opening a new window says so (`announceNewTab` through `decorateButton`). Focus: a 3px white outline, 4px away from the button.
- Contrast: white on #064b83 is 8.9:1; the description (white at 84%) and the button border (white at 85%) stay above 4.5:1 and 3:1 on the blue. Over the photos it depends on the photos (they are faded and darkened): Not recorded.
- Nothing moves on its own; the button's colour transition is turned off for reduced motion.

## Data Layer and Analytics

The block is added to the Adobe Client Data Layer by `decorators/data-layer-decorator.js` like every block. The buttons carry `data-cmp-interaction="cta"`; clicks are captured centrally. The block pushes no events itself.

## Personalization

None. No personalization is implemented on the site (see the knowledge base page personalization.md).

## Responsive Behavior

Mobile first: the base styles are the design's mobile layout, `@media (width > 640px)` its desktop layout (the design's 640px breakpoint is the site's, KB-D-087).

| Width | Layout |
| --- | --- |
| <= 640px | At least 37.5rem high, 4rem above and below; photos 40% × 24% at 42% opacity (with the design's per-photo sizes), in the mobile places; buttons stacked, as wide as the column (at most 17.5rem) |
| > 640px | At least 40rem high, 5rem above and below; photos 30% × 40% at 66% opacity (with the design's per-photo sizes), in the desktop places; the column at most 37.5rem wide; buttons side by side |

The content takes the page gutter (`--page-gutter`); in a section that already has it the block adds none. The title is Heading 1 size (`--heading-font-size-xxl`: 32 / 40 / 48px), bold; the description 1rem with a 1.6 line height.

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
| [`decorators/button-decorator.js`](../../decorators/button-decorator.js) | `decorateButton` (option `newTabHint`: a link opening a new tab says so; option `leadingIcon`: a decorative 16px icon before the label, from `/icons/<name>-16.svg`; type `outline`: the pill outline CTA styled in `styles/ | `time-line.js`: { decorateButton } |
| [`decorators/content-decorator.js`](../../decorators/content-decorator.js) | `fromCell` (property content into an element, keeping editor instrumentation) | `time-line.js`: { fromCell } |
| [`decorators/editor-item-decorator.js`](../../decorators/editor-item-decorator.js) | `buildEditorItems`, `editorItemHint` (in Universal Editor, an item the block doesn't render yet, e.g. a CTA just added, as a dashed placeholder the author can select; styles in `styles/lazy-styles.css`; the hint loaded o | `time-line.js`: { buildEditorItems, editorItemHint } |
| [`decorators/heading-decorator.js`](../../decorators/heading-decorator.js) | `buildHeading` (Title + Title Type), `HEADINGS` | `time-line.js`: { buildHeading } |
| [`decorators/image-decorator.js`](../../decorators/image-decorator.js) | `pictureOf` (image with its alt text field) | `time-line.js`: { pictureOf } |
| [`utils/cells.js`](../../utils/cells.js) | `itemRows`, `KEY_VALUE_ITEM`, `FIELD_ROW_ITEM` (the item rows of a block: by model in the editor, by their cells on the page), `withoutTabCells` (drops the empty cell AEM renders for each dialog tab of an item model), `m | `time-line.js`: { KEY_VALUE_ITEM, itemRows, withoutTabCells } |
| [`utils/ids.js`](../../utils/ids.js) | `nextInstance`, `uniqueId`, `createIdFactory` (unique ids per block instance), `availableId` (an authored id kept, suffixed -2, -3, ... only when taken) | `time-line.js`: { uniqueId } |
| [`utils/links.js`](../../utils/links.js) | `NEW_WINDOW`, `linkOf`, `linkPathsOf` (the paths of a page property, one or many), `readLinkItems` (CTA lists with Link Type and the items' other select values), `readLinkRows` (the same from link item rows, e.g. Hero CT | `time-line.js`: { NEW_WINDOW, linkOf } |
| [`utils/placeholders.js`](../../utils/placeholders.js) | `getPlaceholders`, `loadPlaceholders`, `fillPlaceholder` (UI text from the locale's placeholders, with English fallbacks) | `time-line.js`: { getPlaceholders } |
| [`utils/properties.js`](../../utils/properties.js) | `readProperties`, `textOf`, `isOn`, `isOnByDefault` (a toggle that defaults to on), `optionOf`, `normalizeKey`, `textSource` (key-value block properties) | `time-line.js`: { readProperties, textOf } |

<!-- END GENERATED: files -->

- `time-line.js` reads the properties (`readProperties`), the Photo rows (`itemRows`, `KEY_VALUE_ITEM` rows without a link) and the Button rows (rows with a link; `withoutTabCells` against `CTA_LAYOUT`: tab, link, Open in), then builds `.time-line-collage` (`aria-hidden`, a `.time-line-photo` per photo, the first nine) and `.time-line-content` (`.time-line-title`, `.time-line-description`, `.time-line-actions`).
- The buttons are the site's outline buttons (`decorateButton`, type `outline`), restyled in `time-line.css` (white outline, `--radius-s` corners, white fill on hover).
- Editor: rows without content (and photos beyond the ninth) render as placeholders (`buildEditorItems`); photos keep their instrumentation and can be selected (`pointer-events: auto` on `[data-aue-resource]`).
- Animation: registered in `decorators/motion-decorator.js` (`CONTENT_TARGETS`: the content column; the photos stay).

## Extending the Block

- More photo places: add `:nth-child()` rules to both layouts of `time-line.css` and raise `PHOTO_SLOTS` in `time-line.js`.
- A new Button field: add it to the `time-line-cta` model, `CTA_LAYOUT` and `test/items/item-rows.test.mjs`.

## For Site Administrators

Placeholders used (add them to each locale's placeholders sheet to translate): `opensInNewTab` ((opens in a new tab)), `itemEditorHint` (editor only). Images are delivered with the page; nothing else needs publishing.

## For Architects

A new block requested next to Image Collage, which has the same purpose (KB-D-110, Proposed): it reuses the button, heading, image, content and editor item decorators and the cells, links, ids, placeholders and properties utils, and imports nothing from Image Collage. Content model: item children (decision log: item children instead of composite multifields).

## For QA and Support Teams

Check on `drafts/time-line.html` at 1440, 800 and 390px: the nine photos in their places, the gradient, the centred column; the buttons side by side above 640px and stacked below; hover and focus of the buttons; the second block's new-window hint; no horizontal page scroll on mobile.

## Troubleshooting

| Symptom | Cause | Resolution |
| --- | --- | --- |
| A photo isn't shown | It has no image, or it is the tenth or later | Add an image, or remove photos beyond the ninth |
| A button isn't shown | It has no link | Fill in Button Link |
| Time Line isn't in the editor's Add menu | Universal Editor reads the component definitions from the branch the site is configured with (`main`) | Merge the pull request into `main` |

## Performance Considerations

No dependencies and no layout reads while decorating. The photos are the authored, optimized `<picture>`s, lazy loaded and decoded asynchronously (decorative, never the LCP element).

## Security and Privacy

No personal data, no external requests; links are the authored ones.

## Known Limitations

- The title uses the site's Heading 1 size (32 / 40 / 48px); the design's `clamp(2rem, 4vw, 3.25rem)` reaches 52px on wide screens.
- Inside a Dark, Dark green or Navy section the site's theme contract styles the outline buttons too: on hover their text turns black instead of the block's blue.
- The photo places are fixed (nine per layout); they don't adapt to the photos' shapes.

## Related Documentation

- [blocks/README.md](../README.md)
- [Image Collage](../image-collage/README.md)
- [decorators/README.md](../../decorators/README.md) (button and editor item decorators)

<!-- BEGIN GENERATED: usage (npm run build:docs) -->

No block library or curated design page using this block was recorded in the library snapshot.

Project-wide standards: [knowledge base](../../docs/handover/knowledge-base/README.md) ([block governance](../../docs/handover/knowledge-base/blocks.md)).

<!-- END GENERATED: usage -->

## Change History

| Date | Change |
| --- | --- |
| 9 December 2026 | New block from the PeopleSection React component |
