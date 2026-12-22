# Image Block

An image with the options of the AEM core Image component and more: the built-in Image's image and alt text, plus the decorative option, a caption, a link and the lazy-loading control of the core Image, and an aspect ratio, fit and corners. Shown as **Image Block** in Universal Editor; a proxy of the built-in Image (`core/franklin/components/image/v1/image`).

| Attribute | Value |
| --------- | ----- |
| Technical name | `image-block` (template name "Image Block", block class `image-block`) |
| Display name | Image Block |
| Block type | Independent block, key-value (one row per property); a proxy of the built-in Image component |
| Status | Active; offered instead of the built-in Image in the Section, Columns Container and Tabs Container (KB-D-116); the built-in Image authored before stays editable |
| Parent / children | Added to a Section, a Columns Container column or a Tabs Container tab (filters `section`, `columns-container`, `tabs`); no child items |
| Owner / version / date | Not recorded |

## Overview

**Business purpose.** Captioned, linked, cropped or rounded images and decorative images, authored without custom CSS.

**Why a proxy block.** In AEM Sites a proxy component inherits a core component (`sling:resourceSuperType`) and adds its own dialog fields. Edge Delivery Services can't extend the built-in Image that way: AEM renders it as default content and delivers only its fixed fields (its image and alt text), so a field added to it never reaches the page (AGENTS.md "AEM delivery rules"). A block delivers every field, so this proxy keeps the built-in's fields with the same names and types (Image `image` (reference) and Alt Text `imageAlt`), renders the same markup, and adds its own options, as the [Button](../button-block/README.md) does for the built-in Button (KB-D-031).

**Inherited from the built-in Image.** The Image and Alt Text fields (same names and types), rendered as the same optimized `picture` (WebP and fallback sources at the delivered widths) with the alt text on the `img`; as in AEM's key-value blocks, Alt Text is delivered as the image's alt (`pictureOf`).

**Added (custom features).** **Decorative image** (empty alt, not linked: the core Image's decorative option); **Caption** (a `figcaption`); **Link** and **Open in a new tab** (the core Image's link); **Load first** (eager loading with high priority: the core Image's lazy loading turned off); **Aspect ratio** (16:9, 4:3, 3:2, 1:1), **Fit** (cover, contain) and **Corners** (square, rounded with `--radius-l`); the Additional tab.

**Templates / page types.** Any page type.

**Data source.** The block's own properties.

**Related blocks.** The built-in Image (default content, no longer offered since KB-D-116; the ones authored before stay editable); [Title Block](../title-block/README.md), [Text Block](../text-block/README.md), [Video](../video/README.md), [Embed](../embed/README.md).

**When to use.** An image that needs a caption, a link, a crop, rounded corners, decorative treatment or early loading.

**When not to use.** Background images (Section background, Hero, Teaser); image galleries (Image Collage, List / Cards).

## Visual Reference

<!-- BEGIN GENERATED: screenshots (npm run build:docs) -->

No handover screenshot of this block was identified.

Universal Editor dialogs (no screenshot exists yet; to be captured on AEM author):

```text
[Screenshot Placeholder]

File name:
image-block-dialog-content-desktop.png

Purpose:
The Content tab of the Image Block properties in Universal Editor, with the fields of the table "Content tab — Image Block" in Authorable Fields below.

Annotations:
A = Image
B = Alt Text
C = Decorative image
D = Caption
E = Link
F = Open in a new tab
```

```text
[Screenshot Placeholder]

File name:
image-block-dialog-style-desktop.png

Purpose:
The Style tab of the Image Block properties in Universal Editor, with the fields of the table "Style tab — Image Block" in Authorable Fields below.

Annotations:
A = Aspect ratio
B = Fit
C = Corners
D = Load first
```

```text
[Screenshot Placeholder]

File name:
image-block-dialog-additional-desktop.png

Purpose:
The Additional tab of the Image Block properties in Universal Editor, with the fields of the table "Additional tab — Image Block" in Authorable Fields below.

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

Test page: `drafts/proxy-blocks.html` (local preview), each variation next to the built-in Image it proxies. Screenshots: Not recorded.

## For Content Authors

Add **Image Block** from the component list of a Section, a Columns Container column or a Tabs Container tab (Add, then Image Block). The built-in **Image** is still offered next to it: use the built-in for plain images, the Image Block when you need one of its options. Pick the image from AEM Assets and describe it in Alt Text, or switch on Decorative image when it adds nothing to the text around it.

## Authorable Fields

<!-- BEGIN GENERATED: fields (npm run build:docs) -->

### Image Block (`image-block`)

Model `image-block`; template name "Image Block" (the block class AEM renders); key-value block (one row per property).

#### Content tab — Image Block

| Field label | Property | Type | Required | Default | Allowed values | Author guidance | Example |
| ----------- | -------- | ---- | -------- | ------- | -------------- | --------------- | ------- |
| Image | `image` | reference | No | — | — | — | — |
| Alt Text | `imageAlt` | text | No | — | — | Describe the image; leave empty only for decorative images. Delivered with `image` (field collapse). | — |
| Decorative image | `decorative` | boolean | No | `false` | on / off | The image adds nothing to the text around it: screen readers skip it (empty alt text) and it isn't linked, as the core Image component's decorative option. | — |
| Caption | `caption` | text | No | — | — | Shown below the image and tied to it for screen readers (optional). | — |
| Link | `link` | aem-content | No | — | — | Makes the image a link, as the core Image component's Link (optional; not with a decorative image). | — |
| Open in a new tab | `openInNewTab` | boolean | No | `false` | on / off | Opens the link in a new tab; screen readers are told so. | — |

#### Style tab — Image Block

| Field label | Property | Type | Required | Default | Allowed values | Author guidance | Example |
| ----------- | -------- | ---- | -------- | ------- | -------------- | --------------- | ------- |
| Aspect ratio | `classes_imageratio` | select | No | "" | Original (""), 16:9 (`ratio-16-9`), 4:3 (`ratio-4-3`), 3:2 (`ratio-3-2`), 1:1 (`ratio-1-1`) | Crops the image to a ratio; Original keeps the image's own. Delivered as a block class. | — |
| Fit | `classes_imagefit` | select | No | "" | Cover (crop) (""), Contain (whole image) (`fit-contain`) | With an aspect ratio: crop to fill it, or show the whole image inside it. Delivered as a block class. | — |
| Corners | `classes_imagecorners` | select | No | "" | Square (""), Rounded (`corners-rounded`) | Rounded uses the site's image radius. Delivered as a block class. | — |
| Load first | `loadFirst` | boolean | No | `false` | on / off | For an image on the first screen that isn't the first image of the page: loaded at once with high priority (the core Image component's lazy loading, turned off). Leave off for other images. | — |

#### Additional tab — Image Block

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

### Authoring Step 1: Add the Image Block

In Universal Editor select a Section (or a Columns Container column, a Tabs Container tab), Add, choose **Image Block**. Screenshot: Not recorded.

### Values to Enter

| Field | Value |
| --- | --- |
| Image | an image from AEM Assets |
| Alt Text | TCS team at the Mumbai office |
| Caption | Our Mumbai campus (optional) |
| Link | /en/careers (optional) |

### Authoring Step 2: Set its options

Open the **Style** tab of the dialog. Screenshot: Not recorded.

### Values to Enter

| Field | Value |
| --- | --- |
| Aspect ratio | 16:9 |
| Fit | Cover (crop) |
| Corners | Rounded |
| Load first | Off (on only for an image on the first screen) |

## Variations

- **Default:** the built-in Image's look: the picture at the full width.
- **Aspect ratio:** 16:9 / 4:3 / 3:2 / 1:1 (`ratio-16-9`, `ratio-4-3`, `ratio-3-2`, `ratio-1-1`), cropped (Cover) or the whole image inside (Contain, `fit-contain`).
- **Corners:** Rounded (`corners-rounded`).
- **Caption:** a `figcaption` below the image (small secondary text).
- **Link:** the picture links (`a.image-block-link`); with Open in a new tab, it says so to screen readers.
- **Decorative image:** `alt=""`, never linked.
- **Load first:** `loading="eager"`, `fetchpriority="high"`.

## Complete Authoring Example

A 16:9 rounded photo with the alt text "TCS team at the Mumbai office", the caption "Our Mumbai campus" and a link to the careers page.

## Content and Asset Guidelines

Use images from AEM Assets (optimized on delivery); write alt text that describes the image's purpose; keep captions short; Load first only for one image on the first screen (the first image of the page loads first anyway).

## Accessibility

- Alt text from the Alt Text field (WCAG 1.1.1); Decorative image gives `alt=""` and no link, so screen readers skip it; in the editor an image without alt text that isn't decorative shows a reminder (placeholder `imageBlockAltHint`).
- A caption is a `figcaption` of the `figure`, tied to the image.
- A linked image is named by its alt text (else its caption); a new tab is announced (`announceNewTab`).
- The link's focus ring is the site's.

## Data Layer and Analytics

The block is a component entry of the Adobe Client Data Layer like every block (`decorators/data-layer-decorator.js`); a click on a linked image is captured centrally as a link click. The block pushes nothing itself.

## Personalization

None. No Target, AJO or consent integration exists.

## Responsive Behavior

The image fills the width of its section or column at every width; the delivered sources choose the image width (750px below 600px, 2000px from 600px); the aspect ratio and corners are the same at every width.

## For Developers

<!-- BEGIN GENERATED: files (npm run build:docs) -->

```text
blocks/image-block/
├── README.md
├── _image-block.json
├── image-block.css
└── image-block.js
```

| Decorator/Utility | Purpose | Execution or dependency point |
| ----------------- | ------- | ----------------------------- |
| [`decorators/content-decorator.js`](../../decorators/content-decorator.js) | `fromCell` (property content into an element, keeping editor instrumentation) | `image-block.js`: { fromCell } |
| [`decorators/image-decorator.js`](../../decorators/image-decorator.js) | `pictureOf` (image with its alt text field) | `image-block.js`: { pictureOf } |
| [`decorators/link-decorator.js`](../../decorators/link-decorator.js) | `setLinkTarget` (open in a new window), `announceNewTab` (tells screen reader users a link opens in a new tab: hidden text, or added to its aria-label) | `image-block.js`: { announceNewTab, setLinkTarget } |
| [`utils/environment.js`](../../utils/environment.js) | `prefersReducedMotion`, `scrollBehavior`, `isEditing`, `isInEditor`, `isAuthor` (the page is rendered by AEM author, which has no query index) | `image-block.js`: { isEditing } |
| [`utils/links.js`](../../utils/links.js) | `NEW_WINDOW`, `linkOf`, `linkPathsOf` (the paths of a page property, one or many), `readLinkItems` (CTA lists with Link Type and the items' other select values), `readLinkRows` (the same from link item rows, e.g. Hero CT | `image-block.js`: { linkOf } |
| [`utils/placeholders.js`](../../utils/placeholders.js) | `getPlaceholders`, `loadPlaceholders`, `fillPlaceholder` (UI text from the locale's placeholders, with English fallbacks) | `image-block.js`: { getPlaceholders } |
| [`utils/properties.js`](../../utils/properties.js) | `readProperties`, `textOf`, `isOn`, `isOnByDefault` (a toggle that defaults to on), `optionOf`, `normalizeKey`, `textSource` (key-value block properties) | `image-block.js`: { isOn, readProperties, textOf } |

<!-- END GENERATED: files -->

- **JavaScript (`image-block.js`):** `readImageBlock` reads the key-value rows (`readProperties`, `textOf`, `isOn`, `linkOf`); `pictureOf` takes the picture with its alt text and instrumentation; Decorative and Load first set the `img`; a link of its own wraps the picture (`setLinkTarget`, `announceNewTab`); `fromCell` builds the `figcaption`. Without an image: an empty block, and in the editor a hint (placeholder `imageBlockEmpty`).
- **CSS (`image-block.css`):** The figure, the link box, Aspect ratio with Fit (`aspect-ratio`, `object-fit`), Corners (`--radius-l`), the caption and the editor hints.
- **Input DOM (what AEM delivers):** `<div class="image-block ratio-16-9 corners-rounded"><div><div>image</div><div><picture>…<img alt="…"></picture></div></div><div><div>caption</div><div>…</div></div><div><div>link</div><div><a href="…">…</a></div></div><div><div>openInNewTab</div><div>true</div></div></div>` (Alt Text delivered as the img alt).
- **Rendered DOM:** `<div class="image-block …"><figure class="image-block-figure"><a class="image-block-link" href="…"><picture>…</picture></a><figcaption class="image-block-caption">…</figcaption></figure></div>`.
- **Model (`_image-block.json`):** Content: the built-in Image's `image`, `imageAlt`, then `decorative`, `caption`, `link`, `openInNewTab`; Style: `classes_imageratio`, `classes_imagefit`, `classes_imagecorners`, `loadFirst`; Additional (shared).
- **Tests:** `test/models/proxy-blocks.test.mjs` checks the proxy contract: a key-value block named by its template, every field of the built-in Image with the same name and type, at most three tabs with the shared Additional tab last, no collapsing field names other than the built-in's own (`imageAlt`), and offered instead of the built-in in the `section`, `columns-container` and `tabs` filters, with the built-in still defined so the ones authored before stay editable (KB-D-116).

## Extending the Block

Add a field to `_image-block.json` (Style options as `classes_*` selects, read as block classes in the CSS; content as plain key-value fields read with `readProperties`), keep the built-in's fields as they are (the proxy contract test), avoid names ending in Text / Title / Type / Alt / MimeType for values the code must read, run `npm run build:json` and `npm run build:docs`, and add the variation to `drafts/proxy-blocks.html`.

## For Site Administrators

No configuration. UI texts from the locale's placeholders, with English fallbacks: `opensInNewTab`, `imageBlockEmpty`, `imageBlockAltHint` (editor only).

## For Architects

A proxy in the Edge Delivery sense (KB-D-084): a block that reuses a built-in component's fields and markup and adds its own, because built-in components deliver only their fixed fields. It reuses the shared modules instead of its own code: `decorators/image-decorator.js` (`pictureOf`), `decorators/content-decorator.js` (`fromCell`), `decorators/link-decorator.js` (`setLinkTarget`, `announceNewTab`), `utils/properties.js`, `utils/links.js`, `utils/placeholders.js`, `utils/environment.js`. The built-in Image stays offered and unchanged; content authored with it is not migrated.

## For QA and Support Teams

| ID | Scenario | Steps | Expected |
| --- | --- | --- | --- |
| IB-QA-01 | Inherited | Image and Alt Text | The same picture and alt as a built-in Image |
| IB-QA-02 | Ratio, corners | 16:9, Rounded | Cropped to 16:9 with rounded corners |
| IB-QA-03 | Caption, link | Caption and Link, new tab | A figcaption; the image links; "(opens in a new tab)" for screen readers |
| IB-QA-04 | Decorative | Decorative on, Link set | `alt=""`, no link |
| IB-QA-05 | Load first | Load first on | `loading="eager"`, `fetchpriority="high"` |
| IB-QA-06 | Alt reminder | No Alt Text, not decorative, edit mode | The reminder "Add Alt Text, or mark the image as decorative." |

## Troubleshooting

- **The link doesn't work:** a decorative image is never linked.
- **The image is cut off:** an aspect ratio crops it (Cover); choose Contain to show the whole image.

## Performance Considerations

The delivered responsive picture (no new requests); lazy by default; Load first only for an image on the first screen, so it doesn't compete with the LCP image.

## Security and Privacy

Authored content only; links are authored paths or URLs (no script URLs are created). No personal data is read or pushed to the data layer.

## Known Limitations

- The caption is plain text.
- Alt text and caption aren't read from the asset's metadata (the core Image's "from DAM" options): enter them in the dialog.
- Content authored with the built-in Image isn't converted.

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
| 22 December 2026 | No longer offered next to the built-in Image: the Section, Columns Container and Tabs Container offer only the Image Block | KB-D-116 |
| — | Design system V4 alignment on merge (KB-D-087, KB-D-088): in a Full Width section the block takes the page gutter (`--page-gutter`, 14 / 64 / 100px), as the built-in Image in the default content | feature/design-system-v4 | 1 December 2026 |
| 30 November 2026 | Created as a proxy of the built-in Image | KB-D-084 |
