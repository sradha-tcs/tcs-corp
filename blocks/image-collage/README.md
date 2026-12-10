# Image Collage

The Image Collage block centres an eyebrow, a title, a description and up to two calls to action (CTAs) on a dark background, framed by up to nine decorative images, still or moving as its Image animation says. Each image is a Collage image item, shown in black and white or in colour. It is a key-value block: Universal Editor stores one row per property, the Collage image items follow as rows of their own, and `blocks/image-collage/image-collage.js` turns them into a media layer and a content column.

| Attribute | Value |
| --------- | ----- |
| Technical name | `image-collage` (model `image-collage`, template name "Image Collage") |
| Display name | Image Collage |
| Block type | Key-value block (`key-value: true`) with item children |
| Status | Active (new block; its overlap with the Teaser's Image collage layout is decision KB-D-063, Proposed) |
| Parent / children | Parents: Section, Columns Container, Tabs Container (filters `section`, `columns-container`, `tabs`). Children: Collage image item (`image-collage-item`, filter `image-collage`) |
| Owner / version / date | Not recorded / Not recorded / Not recorded |

## Overview

- **Business purpose:** a visual statement section, for example to introduce a portfolio, a story or a brand theme, where many small images set the mood around one message.
- **User experience:** a dark block (Dark or Navy) at least 64rem high (46.875rem on tablets), optionally with a Background image under a dark overlay and a Texture image at 6% opacity. The text column is centred and at most 37.5rem wide. The images are still by default; Image animation makes them float in a zig-zag (with a pause / play button), move at different speeds as the page scrolls (parallax), or both; nothing moves with reduced motion or in Universal Editor edit mode. The images are decorative (`aria-hidden`), so screen readers read only the text and the CTAs.
- **Templates / page types:** any page. No template adds the block.
- **Data source:** authored fields and the Collage image items only. Placeholders: `opensInNewTab` (CTAs opening a new tab), `pauseAnimation` / `playAnimation` (the pause / play button of the float) and `itemEditorHint` (empty items in Universal Editor).
- **Related blocks:** Teaser (`blocks/teaser`), whose Layout Image collage has the same purpose (see KB-D-063); Hero (`blocks/hero`) for the opening banner of a page.
- **When to use:** one message framed by a set of images, with at most two CTAs.
- **When not to use:** when the images carry information (they are decorative and hidden from assistive technology; use Cards or a List); for the page's opening banner (use a Hero).
- **Realistic use cases:** a "Our work" introduction above a case study list; a brand campaign section; an events or culture page section.

## Visual Reference

<!-- BEGIN GENERATED: screenshots (npm run build:docs) -->

No handover screenshot of this block was identified.

Universal Editor dialogs (no screenshot exists yet; to be captured on AEM author):

```text
[Screenshot Placeholder]

File name:
image-collage-dialog-content-desktop.png

Purpose:
The Content tab of the Image Collage properties in Universal Editor, with the fields of the table "Content tab — Image Collage" in Authorable Fields below.

Annotations:
A = Eyebrow
B = Title
C = Title Type
D = Hide Title
E = Description
F = Show Description
G = Primary CTA Title
H = Primary CTA Link
I = Primary CTA Link Type
J = Primary CTA Link Style
```

```text
[Screenshot Placeholder]

File name:
image-collage-dialog-style-desktop.png

Purpose:
The Style tab of the Image Collage properties in Universal Editor, with the fields of the table "Style tab — Image Collage" in Authorable Fields below.

Annotations:
A = Title weight
B = Description size
C = Background color
D = Background image
E = Background image alt text
F = Texture image
G = Image animation
H = Image colour
```

```text
[Screenshot Placeholder]

File name:
image-collage-dialog-additional-desktop.png

Purpose:
The Additional tab of the Image Collage properties in Universal Editor, with the fields of the table "Additional tab — Image Collage" in Authorable Fields below.

Annotations:
A = Anchor ID
B = Hide block
C = Animation Type
D = Motion Speed
E = Animation Trigger
F = Background animation
G = Padding left
H = Padding right
I = Padding top
J = Padding bottom
```

```text
[Screenshot Placeholder]

File name:
image-collage-item-dialog-collage-image-desktop.png

Purpose:
The Collage image tab of the Collage image item properties in Universal Editor, with the fields of the table "Collage image tab — Collage image item" in Authorable Fields below.

Annotations:
A = Image
B = Image alt text
C = Image treatment
```

<!-- END GENERATED: screenshots -->

## For Content Authors

1. Add an Image Collage to a Section, a Columns Container column or a Tab.
2. Fill in the Content tab: Title (with its heading level), Description and the CTAs.
3. Add up to nine Collage image items with Add, each with an image, its alt text and the Image treatment (Black and white by default, or Normal).
4. Adjust the Style tab (title weight, description size, background colour) and the Additional tab (anchor, hide, spacing, animation) if needed.
5. Preview and publish the page; the images in AEM Assets are published with it.

## Authorable Fields

<!-- BEGIN GENERATED: fields (npm run build:docs) -->

### Image Collage (`image-collage`)

Model `image-collage`; template name "Image Collage" (the block class AEM renders); key-value block (one row per property); children: `image-collage-item`.

Stored on a new component (definition template): `titleType` = `"h2"`, `showDescription` = `true`, `primaryCtaStyle` = `"primary"`, `secondaryCtaStyle` = `"secondary"`.

#### Content tab — Image Collage

| Field label | Property | Type | Required | Default | Allowed values | Author guidance | Example |
| ----------- | -------- | ---- | -------- | ------- | -------------- | --------------- | ------- |
| Eyebrow | `eyebrow` | text | No | — | — | Optional short label above the title. | — |
| Title | `title` | text | No | — | — | — | — |
| Title Type | `titleType` | select | No | `h2` | H1 (`h1`), H2 (`h2`), H3 (`h3`), H4 (`h4`), H5 (`h5`) | The heading level of the title, which also sets its size and weight (desktop / tablet / mobile), as the Teaser. Use one H1 per page. Delivered with `title` (field collapse). | — |
| Hide Title | `titleHidden` | boolean | No | `false` | on / off | The title stays available to screen readers. | — |
| Description | `description` | richtext | No | "" | — | — | — |
| Show Description | `showDescription` | boolean | No | `true` | on / off | — | — |
| Primary CTA Title | `primaryCtaText` | text | No | — | — | Delivered with `primaryCta` (field collapse). | — |
| Primary CTA Link | `primaryCta` | aem-content | No | — | — | — | — |
| Primary CTA Link Type | `primaryCtaTarget` | select | No | "" | Default (""), Open in New Window (`new-window`) | — | — |
| Primary CTA Link Style | `primaryCtaStyle` | select | No | `primary` | Primary Button (`primary`), Primary Button (no arrow) (`primary-no-arrow`), Secondary Button (`secondary`), Secondary Button (no arrow) (`secondary-no-arrow`) | — | — |
| Primary CTA Background | `primaryCtaBackground` | select | No | "" | Style default (""), White (`button-bg-white`), Blue (`button-bg-blue`), Translucent white (`button-bg-translucent`) | Sets the Primary CTA button background. Blue uses rgb(33 106 195). | — |
| Primary CTA Shape | `primaryCtaShape` | select | No | "" | Style default (""), Rectangle (`button-rectangle`) | Sets the Primary CTA shape. Rectangle uses the grey-200 border. | — |
| Secondary CTA Title | `secondaryCtaText` | text | No | — | — | Delivered with `secondaryCta` (field collapse). | — |
| Secondary CTA Link | `secondaryCta` | aem-content | No | — | — | — | — |
| Secondary CTA Link Type | `secondaryCtaTarget` | select | No | "" | Default (""), Open in New Window (`new-window`) | — | — |
| Secondary CTA Link Style | `secondaryCtaStyle` | select | No | `secondary` | Primary Button (`primary`), Primary Button (no arrow) (`primary-no-arrow`), Secondary Button (`secondary`), Secondary Button (no arrow) (`secondary-no-arrow`) | — | — |
| Secondary CTA Background | `secondaryCtaBackground` | select | No | "" | Style default (""), White (`button-bg-white`), Blue (`button-bg-blue`), Translucent white (`button-bg-translucent`) | Sets the Secondary CTA button background. Blue uses rgb(33 106 195). | — |
| Secondary CTA Shape | `secondaryCtaShape` | select | No | "" | Style default (""), Rectangle (`button-rectangle`) | Sets the Secondary CTA shape. Rectangle uses the grey-200 border. | — |

#### Style tab — Image Collage

| Field label | Property | Type | Required | Default | Allowed values | Author guidance | Example |
| ----------- | -------- | ---- | -------- | ------- | -------------- | --------------- | ------- |
| Title weight | `titleWeight` | select | No | "" | Layout default (""), Regular (`title-regular`), Semibold (`title-semibold`) | — | — |
| Description size | `descriptionSize` | select | No | "" | Default (""), Medium (`title-16`), Body Large (`title-18`) | The description text at every width: Default 14px (line height 19.6px, as the Teaser); Medium 16px (22.4px); Body Large 18px (25.2px). | — |
| Background color | `backgroundColor` | select | No | "" | Dark (""), Navy (`bg-navy`) | Sets the Image Collage background. Dark uses rgb(12 12 13). Navy uses rgb(1 22 39). | — |
| Background image | `backgroundImage` | reference | No | — | — | Optional. Fills the block behind the collage images, under a dark overlay that keeps the text readable; the background colour shows while it loads. It doesn't move. | — |
| Background image alt text | `backgroundImageAlt` | text | No | — | — | Describe the image for screen readers. Leave empty if the image is decorative. Delivered with `backgroundImage` (field collapse). | — |
| Texture image | `textureImage` | reference | No | — | — | Optional. A texture (e.g. a grain or pattern) over the background colour and Background image at 6% opacity, under the collage images. Decorative. | — |
| Image animation | `imageAnimation` | select | No | "" | Disable animation (""), Enable animation (`images-float`), Zig-zag animation + parallax movement (`images-zigzag-parallax`), Parallax movement (`images-parallax`) | How the collage images move. Disable: still. Enable: they float up and down in a zig-zag, with a pause / play button. Zig-zag + parallax: the float, and the images move at different speeds as the page scrolls. Parallax: only the scroll movement (not in Firefox). Nothing moves in the editor or when the visitor prefers reduced motion. | — |
| Image colour | `imageColour` | select | No | "" | Per image (each item's Image treatment) (""), All in colour (Normal) (`images-normal`), All black and white (`images-black-white`) | The colour of all collage images at once. Per image: each Collage image item's Image treatment decides. All in colour / All black and white: every image, whatever its own Image treatment. | — |

#### Additional tab — Image Collage

| Field label | Property | Type | Required | Default | Allowed values | Author guidance | Example |
| ----------- | -------- | ---- | -------- | ------- | -------------- | --------------- | ------- |
| Anchor ID | `classes_anchor` | text | No | — | regExp: ^anchor-[a-z0-9][a-z0-9-]*$; customErrorMsg: Start with anchor-, then lower-case letters, digits and hyphens. | A unique ID of the block on the page, starting with anchor-, e.g. anchor-our-services; link to it with #anchor-our-services. Delivered as a block class. | — |
| Hide block | `classes_hideblock` | boolean | No | `false` | on / off | Hides the whole block on the page until it is turned off (shown faded in the editor). Delivered as a block class. | — |
| Animation Type | `classes_animation` | select | No | "" | None (""), Fade in (`motion-fade-in`), Fade up (`motion-fade-up`), Fade down (`motion-fade-down`), Fade left (`motion-fade-left`), Fade right (`motion-fade-right`), Slide up (`motion-slide-up`), Slide down (`motion-slide-down`), Slide left (`motion-slide-left`), Slide right (`motion-slide-right`), Scale in (`motion-scale-in`) | How the block's content appears; repeated items (cards, list items, accordion items, columns) appear one after another. None: shown as is. Not played in the editor or when the visitor prefers reduced motion. Delivered as a block class. | — |
| Motion Speed | `classes_animationspeed` | select | No | "" | Medium (""), Fast (`motion-fast`), Slow (`motion-slow`) | How fast the block's animations run (Animation Type 0.3 / 0.6 / 0.9 s; the Background animation takes 1.5 times as long). Shown when (`classes_animation` is set and `classes_animation` is not empty) or (`classes_bganimation` is set and `classes_bganimation` is not empty). Delivered as a block class. | — |
| Animation Trigger | `classes_animationtrigger` | select | No | "" | On Scroll / Viewport Entry (""), On Page Load (`motion-on-load`) | When the block's animations run. On Scroll: when the block comes into view (at once if it is in view when the page opens). On Page Load: as soon as the block is ready, wherever it is on the page. Shown when (`classes_animation` is set and `classes_animation` is not empty) or (`classes_bganimation` is set and `classes_bganimation` is not empty). Delivered as a block class. | — |
| Background animation | `classes_bganimation` | select | No | "" | None (""), Fade in (`bg-motion-fade-in`), Reveal from the centre (`bg-motion-reveal`), Wipe left to right (`bg-motion-wipe-right`), Wipe right to left (`bg-motion-wipe-left`), Wipe bottom to top (`bg-motion-wipe-up`), Scale reveal (`bg-motion-scale`) | How the Collage image background appears. Motion Speed and Animation Trigger apply to it too. Not played in the editor or when the visitor prefers reduced motion. Delivered as a block class. | — |
| Padding left | `classes_paddingleft` | select | No | "" | Default (""), 0 (none) (`pl-0`), 0.25rem (space-100) (`pl-100`), 0.5rem (space-200) (`pl-200`), 0.75rem (space-300) (`pl-300`), 1rem (space-400) (`pl-400`), 1.25rem (space-500) (`pl-500`), 1.5rem (space-600) (`pl-600`), 2rem (space-800) (`pl-800`), 2.5rem (space-1000) (`pl-1000`), 3rem (space-1200) (`pl-1200`), 4rem (space-1600) (`pl-1600`), 5rem (space-2000) (`pl-2000`), 6rem (space-2400) (`pl-2400`), 7.5rem (space-3000) (`pl-3000`) | Delivered as a block class. | — |
| Padding right | `classes_paddingright` | select | No | "" | Default (""), 0 (none) (`pr-0`), 0.25rem (space-100) (`pr-100`), 0.5rem (space-200) (`pr-200`), 0.75rem (space-300) (`pr-300`), 1rem (space-400) (`pr-400`), 1.25rem (space-500) (`pr-500`), 1.5rem (space-600) (`pr-600`), 2rem (space-800) (`pr-800`), 2.5rem (space-1000) (`pr-1000`), 3rem (space-1200) (`pr-1200`), 4rem (space-1600) (`pr-1600`), 5rem (space-2000) (`pr-2000`), 6rem (space-2400) (`pr-2400`), 7.5rem (space-3000) (`pr-3000`) | Delivered as a block class. | — |
| Padding top | `classes_paddingtop` | select | No | "" | Default (""), 0 (none) (`pt-0`), 0.25rem (space-100) (`pt-100`), 0.5rem (space-200) (`pt-200`), 0.75rem (space-300) (`pt-300`), 1rem (space-400) (`pt-400`), 1.25rem (space-500) (`pt-500`), 1.5rem (space-600) (`pt-600`), 2rem (space-800) (`pt-800`), 2.5rem (space-1000) (`pt-1000`), 3rem (space-1200) (`pt-1200`), 4rem (space-1600) (`pt-1600`), 5rem (space-2000) (`pt-2000`), 6rem (space-2400) (`pt-2400`), 7.5rem (space-3000) (`pt-3000`) | Delivered as a block class. | — |
| Padding bottom | `classes_paddingbottom` | select | No | "" | Default (""), 0 (none) (`pb-0`), 0.25rem (space-100) (`pb-100`), 0.5rem (space-200) (`pb-200`), 0.75rem (space-300) (`pb-300`), 1rem (space-400) (`pb-400`), 1.25rem (space-500) (`pb-500`), 1.5rem (space-600) (`pb-600`), 2rem (space-800) (`pb-800`), 2.5rem (space-1000) (`pb-1000`), 3rem (space-1200) (`pb-1200`), 4rem (space-1600) (`pb-1600`), 5rem (space-2000) (`pb-2000`), 6rem (space-2400) (`pb-2400`), 7.5rem (space-3000) (`pb-3000`) | Delivered as a block class. | — |
| Margin left | `classes_marginleft` | select | No | "" | Default (""), 0 (none) (`ml-0`), 0.25rem (space-100) (`ml-100`), 0.5rem (space-200) (`ml-200`), 0.75rem (space-300) (`ml-300`), 1rem (space-400) (`ml-400`), 1.25rem (space-500) (`ml-500`), 1.5rem (space-600) (`ml-600`), 2rem (space-800) (`ml-800`), 2.5rem (space-1000) (`ml-1000`), 3rem (space-1200) (`ml-1200`), 4rem (space-1600) (`ml-1600`), 5rem (space-2000) (`ml-2000`), 6rem (space-2400) (`ml-2400`), 7.5rem (space-3000) (`ml-3000`) | Delivered as a block class. | — |
| Margin right | `classes_marginright` | select | No | "" | Default (""), 0 (none) (`mr-0`), 0.25rem (space-100) (`mr-100`), 0.5rem (space-200) (`mr-200`), 0.75rem (space-300) (`mr-300`), 1rem (space-400) (`mr-400`), 1.25rem (space-500) (`mr-500`), 1.5rem (space-600) (`mr-600`), 2rem (space-800) (`mr-800`), 2.5rem (space-1000) (`mr-1000`), 3rem (space-1200) (`mr-1200`), 4rem (space-1600) (`mr-1600`), 5rem (space-2000) (`mr-2000`), 6rem (space-2400) (`mr-2400`), 7.5rem (space-3000) (`mr-3000`) | Delivered as a block class. | — |
| Margin top | `classes_margintop` | select | No | "" | Default (""), 0 (none) (`mt-0`), 0.25rem (space-100) (`mt-100`), 0.5rem (space-200) (`mt-200`), 0.75rem (space-300) (`mt-300`), 1rem (space-400) (`mt-400`), 1.25rem (space-500) (`mt-500`), 1.5rem (space-600) (`mt-600`), 2rem (space-800) (`mt-800`), 2.5rem (space-1000) (`mt-1000`), 3rem (space-1200) (`mt-1200`), 4rem (space-1600) (`mt-1600`), 5rem (space-2000) (`mt-2000`), 6rem (space-2400) (`mt-2400`), 7.5rem (space-3000) (`mt-3000`) | Delivered as a block class. | — |
| Margin bottom | `classes_marginbottom` | select | No | "" | Default (""), 0 (none) (`mb-0`), 0.25rem (space-100) (`mb-100`), 0.5rem (space-200) (`mb-200`), 0.75rem (space-300) (`mb-300`), 1rem (space-400) (`mb-400`), 1.25rem (space-500) (`mb-500`), 1.5rem (space-600) (`mb-600`), 2rem (space-800) (`mb-800`), 2.5rem (space-1000) (`mb-1000`), 3rem (space-1200) (`mb-1200`), 4rem (space-1600) (`mb-1600`), 5rem (space-2000) (`mb-2000`), 6rem (space-2400) (`mb-2400`), 7.5rem (space-3000) (`mb-3000`) | Delivered as a block class. | — |

### Collage image item (`image-collage-item`)

Model `image-collage-item`; template name "Collage image item" (the block class AEM renders).

#### Collage image tab — Collage image item

| Field label | Property | Type | Required | Default | Allowed values | Author guidance | Example |
| ----------- | -------- | ---- | -------- | ------- | -------------- | --------------- | ------- |
| Image | `image` | reference | Yes | — | — | Add up to nine Collage image items. Authoring order determines the CSS-controlled image slot. | — |
| Image alt text | `imageAlt` | text | No | — | — | Leave empty when the collage image is decorative. Delivered with `image` (field collapse). | — |
| Image treatment | `imageTreatment` | select | No | `black-white` | Black and white (`black-white`), Normal (`normal`) | — | — |

<!-- END GENERATED: fields -->

Notes on the significant fields:

- **Title Type and the CTA labels** collapse into their base field (AEM field collapse): the title is delivered as a heading of the chosen level, and the labels as the link text. The block reads them from there, as the Teaser does.
- **Show Description** is on by default (definition template); turn it off to keep the text authored but hidden. The **Eyebrow** (optional) shows above the title; eyebrows authored before it was removed in b06b792 show again.
- **Title hidden** keeps the title for screen readers only (`hideVisually`).
- **CTA Link Style** Primary / Secondary (with or without the arrow); **CTA Background** (White, Blue, Translucent white) and **CTA Shape** (Rectangle) apply to Primary and Secondary buttons only. The buttons are the site's (`styles/styles.css`): 3.125rem high, its padding, type and arrow; Primary the brand fill with the navy hover, Secondary the site's dark theme (dark grey fill #1e1e1e, #767676 outline, white text), on hover and focus the white surface (`--color-surface`, #fff) with black text. An authored Background or Shape applies on top.
- **Collage image items:** only the first nine with an image are shown; the others stay in Universal Editor as placeholders below the text, so they can be selected and fixed.

## Screenshot-Based Authoring Steps

### Authoring Step 1: Add the block

In Universal Editor select a Section (or a Columns Container column, or a Tab) and choose Add > Image Collage. The block appears with an empty dark background.

### Values to Enter

| Field | Example |
| ----- | ------- |
| Title | Stories of transformation |
| Title Type | H2 |

### Authoring Step 2: Description and CTAs

Enter the Description and the Primary CTA (link, label, target and style); add a Secondary CTA if needed.

### Values to Enter

| Field | Example |
| ----- | ------- |
| Description | How enterprises around the world build on belief with TCS. |
| Primary CTA | /en/case-studies, label "Explore case studies" |
| Secondary CTA | /en/contact-us, label "Contact us" |

### Authoring Step 3: Collage images

Select the block and choose Add > Collage image item, up to nine times. Pick an image in each item, enter its alt text and choose the Image treatment.

### Values to Enter

| Field | Example |
| ----- | ------- |
| Image | An image from `/content/dam/tcs-corp/...` |
| Image Alt Text | Empty or a short description (the images are decorative on the page) |
| Image treatment | Black and white |

## Variations

### Default

Dark background, black and white images, regular title, regular description, Primary and Secondary CTAs side by side.

### Colour images

Image treatment Normal on some or all items shows them in colour.

### Style options

Title weight (Regular, Semibold), Description size and Background color (Dark, Navy) set block classes (`title-regular` / `title-semibold`, `title-18` / `title-16`, `bg-navy`).

The title takes the heading style of its Title Type at every width, the same as the Teaser (`styles/styles.css` tokens `--heading-font-size-*`, `--heading-line-height-*`, `--heading-letter-spacing-*` and the h1 to h5 weights; 7 December 2026). An authored Title weight (Regular, Semibold) still wins over the heading's weight:

| Title Type | Desktop (1024px+) | Tablet (641-1023px) | Mobile (up to 640px) | Weight |
| --- | --- | --- | --- | --- |
| H1 | 48px | 36px | 32px | 400 |
| H2 (default) | 40px | 36px | 28px | 400 |
| H3 | 28px | 28px | 24px | 500 |
| H4 | 24px | 22px | 20px | 400 |
| H5 | 20px | 20px | 18px | 600 |

H1 on tablet (36px) is the block's own, as the Teaser's (the site token gives 40px there); H2 follows the global Heading 2 token at every width. H6 is no longer offered; titles authored as H6 look like H5.

Description size applies at every width (the former Description size (Tablet) and (Mobile) fields are removed):

| Option | Class | The description |
| --- | --- | --- |
| Default | `""` | Body: 14px, weight 400, letter-spacing -0.07px, line height 19.6px, as the Teaser's description |
| Medium | `title-16` | 16px, weight 400, line height 22.4px (the former default) |
| Body Large | `title-18` | 18px, weight 400, letter-spacing normal, line height 25.2px (the global `--body-large-*`) |

The former Body Standard option (`title-14`) gives the default size and is read for blocks authored before.

The Body Large and Body values are the design's, kept on the block in rem (`image-collage.css`), not the site's `--body-*` tokens (`--body-line-height` is the site's body text line height). The title, description and text area size to their text at every width (no fixed heights since 7 December 2026), so longer or translated text is never cut off; the block keeps its height and the content stays centred. Blocks authored with the former Regular (`text-regular`, 18px) or Large (`text-large`, 24px) keep those sizes; they are no longer offered.

### Image animation

Image animation (Style tab, `imageAnimation`) sets how the collage images move, as a block class:

| Option | Value / class | The images |
| --- | --- | --- |
| Disable animation (default) | `""` | Stay at their positions (blocks authored before the option was added too) |
| Enable animation | `images-float` | Float up and down (the prototype's career-float): each image by ±(0.25rem + 0.5rem × depth), 4.8px to 11.2px, at its own duration and delay (see below), `alternate` (one duration each way), ease-in-out, for ever; with a pause / play button |
| Zig-zag animation + parallax movement | `images-zigzag-parallax` | The float, and the parallax; with a pause / play button |
| Parallax movement | `images-parallax` | Move with the scroll around depth 0.5: `translate: 0 calc(progress × 4rem × (1 − 2 × depth))`, so images shallower than 0.5 move one way, deeper ones the other way, depth 0.5 not at all (up to ±3.2rem for depth 0.1 / 0.9); at their positions when the block is centred in the viewport; no button |

**Image colour** (Style tab, `imageColour`, after Image animation) sets the colour of all collage images at once, in every Image animation and at every width:

| Option | Class | The images |
| --- | --- | --- |
| Per image (default) | `""` | Each Collage image item's Image treatment: Black and white (its default) or Normal |
| All in colour (Normal) | `images-normal` | Every image in colour, whatever its own Image treatment |
| All black and white | `images-black-white` | Every image in black and white, whatever its own Image treatment |

The block's option wins over the items because new Collage image items store Black and white as their Image treatment, so an option that only filled in items without one would change nothing.

The timing of each image follows the design's image inventory (`image-collage.css`, the `:nth-child(1)` to `(9)` rules: `--image-collage-depth`, `--image-collage-duration`, `--image-collage-delay`). The settings belong to the slot, not to the file: the first Collage image item gets slot 1's, whatever image it shows. The depth sets the float's distance, the parallax's direction and distance and the depth look. Author the Collage image items in this order to match the design:

| Slot | Image of the design | Parallax depth | Float duration | Delay |
| --- | --- | --- | --- | --- |
| 1 | people-04.png | 0.75 | 9.0s | 0s |
| 2 | career-02.png | 0.20 | 10.7s | -2.3s |
| 3 | career-03.png | 0.90 | 12.4s | -4.6s |
| 4 | career-04.png | 0.50 | 9.1s | -6.9s |
| 5 | career-05.png | 0.10 | 10.8s | -2.2s |
| 6 | career-02.png | 0.35 | 12.5s | -4.5s |
| 7 | career-03.png | 0.60 | 9.2s | -6.8s |
| 8 | career-08.png | 0.15 | 10.9s | -2.1s |
| 9 | career-09.png | 0.85 | 12.6s | 0s |

**The parallax (the prototype's).** `image-collage.js` writes the block's progress through the viewport as `--parallax-progress` on the block (`sectionProgress`, `utils/viewport.js`: -1 when it enters from the bottom, 0 when its centre and the viewport's align, 1 when it leaves through the top, 4 decimals); `image-collage.css` moves each image by `progress × --image-collage-parallax-range (4rem) × (1 − 2 × depth)`. The script listens to scroll and resize only while the block is on screen (`watchVisibility`), reads the block's box once per animation frame (never while decorating) and writes only a changed value; it doesn't run for reduced motion and stops while paused. It works in every browser. The effects use the individual transform properties so they add up: the float `transform`, the parallax `translate`, the depth look `scale`. Unknown values are ignored (still).

**Positions.** From 1024px every Image animation (Disabled, Enable, Zig-zag + parallax, Parallax) places the 9 photos at the design's "Background / independent photos" frame (1440 × 1024): left / right / top / bottom in % of the block, so the photos follow the block's width (at 1440px: photo 1 438 × 527px), photo 9 at its fixed size (197.82px wide, 233.97px from the right), each image filling its box (`object-fit: cover`), with the slot's Figma opacity (1, 0.7, 0.6, 1, 0.4, 0.5, 1, 1, 1) and 24px corners; the modes differ only in their movement. Below 1024px the other modes keep the slot positions of their 64rem composition, and Zig-zag animation + parallax movement places the 9 images at its own positions, in % of the whole block (the image layer covers the block), the float, the parallax and the depth look moving and scaling them from there:

| Slot | Left | Top | Width | Height |
| --- | --- | --- | --- | --- |
| 1 | 34% | -2% | 17% | 30% |
| 2 | 70% | 4% | 24% | 25% |
| 3 | 1% | 70% | 22% | 28% |
| 4 | 25% | 74% | 24% | 24% |
| 5 | 2% | 3% | 22% | 24% |
| 6 | 86% | 40% | 17% | 26% |
| 7 | -2% | 38% | 15% | 26% |
| 8 | 52% | 76% | 22% | 24% |
| 9 | 77% | 68% | 18% | 28% |

On phones (640px and below) the images take the design's mobile positions instead, clear of the text above and below it:

| Slot | Left | Top | Width | Height |
| --- | --- | --- | --- | --- |
| 1 | 35% | -1% | 24% | 17% |
| 2 | 66% | 3% | 32% | 14% |
| 3 | -4% | 80% | 34% | 18% |
| 4 | 28% | 84% | 32% | 15% |
| 5 | 2% | 1% | 30% | 14% |
| 6 | 94% | 38% | 20% | 17% |
| 7 | -14% | 36% | 20% | 17% |
| 8 | 62% | 80% | 34% | 18% |
| 9 | 92% | 60% | 20% | 14% |

Width and height are shares of the block, so an image's shape follows the block's. Measured against the text's element boxes (wider than the text lines): at 1440px no image reaches the text, at 641px to 1023px images 6, 7 and 9 reach behind its edges, at 390px only image 9, at 640px images 6, 7 and 9 (the text stays above them, layer 2).

**Depth look (Zig-zag animation + parallax movement, below 1024px only; from 1024px the photos have the design's look in every mode, 7 December 2026).** No blur (removed on 7 December 2026: the photos are sharp at every width). Each image's parallax depth d (the table above) also sets how near it looks, as the design's career photos: opacity `0.35 + 0.55·d` (0.405 for 0.10 to 0.845 for 0.90, instead of the slot's Figma opacity), size `scale: 0.9 + 0.1·d` (91% to 99%) and stacking (depth × 10, rounded: near images in front).

### Background image

Background image (Style tab, `backgroundImage`, with `backgroundImageAlt`, the names of the Section and Columns Container fields) fills the whole block behind the collage images (`.image-collage-background`, `object-fit: cover`); it doesn't move (the Additional tab's Background animation reveals it with the images). With one, the block gets `image-collage-has-background`: a dark overlay of the block colour (70% at the top to 85% at the bottom, `::before`) lies over the image and under the collage images, and the description turns light (85% white), so the text stays readable over any image. Without alt text the image is decorative (`aria-hidden`); with it, it is announced. When the block opens the page, the image loads first (`loading="eager"`, `fetchPriority="high"`, as the Hero's). Blocks without a background image are unchanged (no overlay).

### Texture image and layers

Texture image (Style tab, `textureImage`) is a decorative texture (a grain or pattern, e.g. career-texture.png) over the background colour and the Background image with its overlay, centred and covering the block at 6% opacity (`.image-collage-texture`, `aria-hidden`, `alt=""`); the Additional tab's Background animation fades it in with the other background layers, up to its 6%. Its row, like the Background image's, isn't taken for a Collage image item.

The layers, bottom to top, always in this order (the text and the buttons are above every image):

| Layer | Element | z-index |
| --- | --- | --- |
| Background colour (Dark `--color-bg-neutral`, Navy `--brand-600`) | the block | - |
| Background image | `.image-collage-background` | 0 |
| Dark overlay (only with a Background image) | `::before` | 1 |
| Texture image (6%) | `.image-collage-texture` | 1 |
| Collage images (their depth stacking stays inside this layer) | `.image-collage-media` | 1 |
| Eyebrow, title, description, CTAs | `.image-collage-content` | 2 |
| Pause / play button | `.image-collage-toggle` | 3 |

### Eyebrow

Eyebrow (Content tab, `eyebrow`) is a short label above the title (`p.image-collage-eyebrow`): regular, 0.875rem / 1.4rem (14px / 22.4px) at every width, letter-spacing 0.14px, the same as the Teaser's eyebrow, in the description's colour. With an eyebrow the text area grows with it instead of keeping the layout's fixed heights, so the text never runs into the buttons; the block keeps its height.

### CTA styles

Primary or Secondary, with or without the arrow (`image-collage-cta-no-arrow`), with a White, Blue or Translucent white background and a Rectangle shape (`button-bg-*`, `button-rectangle`).

## Complete Authoring Example

| Field | Value |
| ----- | ----- |
| Title / Title Type | Stories of transformation / H2 |
| Description | How enterprises around the world build on belief with TCS. |
| Primary CTA | /en/case-studies, "Explore case studies", Primary |
| Secondary CTA | /en/contact-us, "Contact us", Secondary |
| Collage image items | Nine images, Black and white |

Expected result: a dark block with the H2 and the description centred, the two CTAs in one row below them, and nine black and white images around the text (floating with Image animation Enable, and the pause / play button in the bottom right corner).

## Content and Asset Guidelines

- Use nine images of similar weight; the positions are fixed per slot (`image-collage-item-1` to `-9`).
- Keep the title short (one or two lines) and the description to two or three lines.
- Use short CTA labels; buttons keep their Figma width as a minimum and grow for longer labels.
- The images are decorative; don't put text or information in them.

## Accessibility

- The images are in an `aria-hidden` layer: only the text and the CTAs are announced.
- The title is a real heading of the authored level; Title hidden keeps it for screen readers.
- CTAs opening a new tab announce it (`opensInNewTab` placeholder, `announceNewTab` through `decorateButton`).
- CTAs show the same state on hover and on keyboard focus (`:is(:hover, :focus-visible)`), with the site focus outline (`--color-border-brand`). Primary and Secondary are the site's buttons on its dark backgrounds (`styles/styles.css` theme contract): Primary the brand fill (`--color-bg-brand`, white text 5.4:1), on hover navy (`--color-bg-brand-hover`, on the Navy background with its blue border kept); Secondary the dark grey fill (`--grey-900`) with a grey outline (`--color-border-neutral-secondary`) and white text (16.4:1), on hover `--slate-900` (12.6:1). The authored Backgrounds keep their colours: White light grey on hover, Blue a navy fill with its blue border, Translucent brighter (25% white). The colours fade with the site's button transition.
- Image animation Enable and Zig-zag + parallax float the images on their own for ever, so the block has a pause / play button (WCAG 2.2.2; `createAnimationToggle` of `decorators/animation-decorator.js`, the site's secondary icon button, 2.75rem, labels `pauseAnimation` / `playAnimation`) after the CTAs in the tab order, in the bottom right corner on the block's colour; it stops the float and the parallax where they are (the parallax catches up with the scroll when they play again). Parallax alone moves only while the visitor scrolls (no button).
- A Background image lies under a dark overlay with light description text: calculated over a white image, the worst case, the title is 8.5:1 and the description 7.0:1 or more (WCAG 1.4.3). It is decorative without alt text (`aria-hidden`, `alt=""`) and announced with it.
- The depth look (Zig-zag + parallax, below 1024px) dims only the decorative collage images, never the text; nothing is blurred.
- The Texture image is decorative (`aria-hidden`, `alt=""`) and at 6% opacity doesn't lower the text contrast noticeably. The eyebrow is a paragraph above the heading (not a heading itself), in the description's colour (7.4:1 on Dark, 6.9:1 on Navy).
- The text and the buttons are above every image layer at every width (checked at 390, 800 and 1440px).
- Nothing moves and the button isn't shown with `prefers-reduced-motion: reduce` (the motion is defined for `no-preference` only) or in Universal Editor edit mode.
- Check the contrast of the description (`#9e9fa3`-like grey on the dark background) and of any colour images behind the text.

## Data Layer and Analytics

The block is a component entry of the Adobe Client Data Layer like every block (`decorators/data-layer-decorator.js`); clicks on its CTAs are captured centrally. The block pushes nothing itself.

## Personalization

None. No Target, AJO or consent integration exists.

## Responsive Behavior

The block's breakpoints are the site's (KB-D-097, KB-D-088): mobile up to 640px, tablet 641px to 1023px, desktop from 1024px (`image-collage.css`: `width <= 640px`, `641px <= width < 1024px`, `width >= 1024px`). The rest of the page, the header included (1200px), keeps the site's breakpoints.

- **Text spacing (every width):** the content is centred in the block, its boxes as high as their text: 20px (`--space-500`) between the title and the description, 16px (`--space-400`) between the description and the CTAs.
- **Mobile (640px and below):** the block is 50rem high; the images keep their positions in a fixed 64rem wide composition, centred and cropped at the sides; title 2rem; CTAs 3rem high with 0.875rem (14px) text.
- **Tablet (641px to 1023px):** the block is 46.875rem high (50rem with Navy); the content column is 37.5rem wide; title 2.5rem; CTAs 3rem high with 0.875rem (14px) text; the photos at the tablet sizes.
- **Desktop (1024px and above):** the block is 64rem high; the photos at the design's frame in % of the block in every Image animation (see Image animation › Positions; photos 3 and 7 end before the text column at every desktop width); the title in the heading style of its Title Type (at every width, see Style options); CTAs 3rem high with 0.875rem (14px) text.

## For Developers

<!-- BEGIN GENERATED: files (npm run build:docs) -->

```text
blocks/image-collage/
├── README.md
├── _image-collage.json
├── image-collage-data.js
├── image-collage.css
└── image-collage.js
```

| Decorator/Utility | Purpose | Execution or dependency point |
| ----------------- | ------- | ----------------------------- |
| [`scripts/aem.js`](../../scripts/aem.js) | Edge Delivery core library (block loading, CSS, metadata, optimized pictures) | `image-collage.js`: { toClassName } |
| [`scripts/scripts.js`](../../scripts/scripts.js) | Page decoration (moveInstrumentation and shared page helpers) | `image-collage.js`: { moveInstrumentation } |
| [`decorators/a11y-decorator.js`](../../decorators/a11y-decorator.js) | `hideVisually`, `createHiddenText` (with `.visually-hidden` in `styles/styles.css`); `addSkipLink` (the "Skip to main content" link, WCAG 2.4.1) | `image-collage.js`: { hideVisually } |
| [`decorators/animation-decorator.js`](../../decorators/animation-decorator.js) | `createAnimation`, `playAnimation` (Lottie animations of the Lotto image type, loaded when near the viewport; a pause / play button as `element.animationToggle`, WCAG 2.2.2; paused for reduced motion), `createAnimationTo | `image-collage.js`: { createAnimationToggle } |
| [`decorators/button-decorator.js`](../../decorators/button-decorator.js) | `decorateButton` (option `newTabHint`: a link opening a new tab says so; option `leadingIcon`: a decorative 16px icon before the label, from `/icons/<name>-16.svg`; type `outline`: the pill outline CTA styled in `styles/ | `image-collage.js`: { decorateButton } |
| [`decorators/content-decorator.js`](../../decorators/content-decorator.js) | `fromCell` (property content into an element, keeping editor instrumentation) | `image-collage.js`: { fromCell } |
| [`decorators/editor-item-decorator.js`](../../decorators/editor-item-decorator.js) | `buildEditorItems`, `editorItemHint` (in Universal Editor, an item the block doesn't render yet, e.g. a CTA just added, as a dashed placeholder the author can select; styles in `styles/lazy-styles.css`; the hint loaded o | `image-collage.js`: { buildEditorItems, editorItemHint, } |
| [`decorators/heading-decorator.js`](../../decorators/heading-decorator.js) | `buildHeading` (Title + Title Type), `HEADINGS` | `image-collage.js`: { buildHeading } |
| [`decorators/image-decorator.js`](../../decorators/image-decorator.js) | `pictureOf` (image with its alt text field) | `image-collage.js`: { pictureOf } |
| [`utils/cells.js`](../../utils/cells.js) | `itemRows`, `KEY_VALUE_ITEM`, `FIELD_ROW_ITEM` (the item rows of a block: by model in the editor, by their cells on the page), `withoutTabCells` (drops the empty cell AEM renders for each dialog tab of an item model), `m | `image-collage.js`: { KEY_VALUE_ITEM, itemRows } |
| [`utils/links.js`](../../utils/links.js) | `NEW_WINDOW`, `linkOf`, `linkPathsOf` (the paths of a page property, one or many), `readLinkItems` (CTA lists with Link Type and the items' other select values), `readLinkRows` (the same from link item rows, e.g. Hero CT | `image-collage.js`: { NEW_WINDOW, linkOf } |
| [`utils/placeholders.js`](../../utils/placeholders.js) | `getPlaceholders`, `loadPlaceholders`, `fillPlaceholder` (UI text from the locale's placeholders, with English fallbacks) | `image-collage.js`: { getPlaceholders } |
| [`utils/properties.js`](../../utils/properties.js) | `readProperties`, `textOf`, `isOn`, `isOnByDefault` (a toggle that defaults to on), `optionOf`, `normalizeKey`, `textSource` (key-value block properties) | `image-collage.js`: { isOn, isOnByDefault, normalizeKey, optionOf as option, readProperties, textOf, } |
| [`utils/environment.js`](../../utils/environment.js) | `prefersReducedMotion`, `scrollBehavior`, `isEditing`, `isInEditor`, `isAuthor` (the page is rendered by AEM author, which has no query index) | `image-collage.js`: { prefersReducedMotion } |
| [`utils/viewport.js`](../../utils/viewport.js) | `onVisible` (once), `watchVisibility` (on / off screen), `currentBreakpoint` (mobile / tablet / desktop), `sectionProgress` (a section's progress through the viewport: -1 entering from the bottom, 0 centred, 1 leaving th | `image-collage.js`: { sectionProgress, watchVisibility } |

<!-- END GENERATED: files -->

- **JavaScript (`image-collage.js`):** an async `decorate(block)`. It reads the rows with `readProperties`, finds the Collage image items with `itemRows(block, ['image-collage-item'], KEY_VALUE_ITEM)` (by model in Universal Editor, by their cells on the page), loads the placeholders, then builds the media layer, the content and the editor placeholders and replaces the block's children.
- **CSS (`image-collage.css`):** the dark block and its overlay (`::before`), the content column, the nine image slots and their Image animation (float, parallax, paused state, edit mode, the pause / play button), the CTA styles, and the three breakpoints.
- **Input DOM:** key-value rows `<div><div>name</div><div>value</div></div>`, then one row per Collage image item with three cells (the dialog tab, the image with its alt text, the treatment).
- **Rendered DOM:**

```html
<div class="image-collage block title-semibold">
  <div class="image-collage-media" aria-hidden="true">
    <div class="image-collage-item image-collage-item-1 image-black-white"><picture>…</picture></div>
    …
  </div>
  <div class="image-collage-content">
    <div class="image-collage-intro">
      <div class="image-collage-heading-row"><h2 class="image-collage-title">…</h2></div>
      <div class="image-collage-description">…</div>
    </div>
    <div class="image-collage-links">
      <a class="button primary image-collage-cta">…</a>
      <a class="button secondary image-collage-cta">…</a>
    </div>
  </div>
</div>
```

- **Block classes set by the code:** the Style options (`title-regular`, `title-semibold`, `title-18`, `title-14`, `bg-navy`; `text-regular` and `text-large` for blocks authored before), removed first and re-added on each decoration.
- **Events and async behavior:** one `getPlaceholders()` request (cached per page).
- **Error handling:** no try / catch; missing cells give empty parts, items without an image aren't shown.
- **Editor:** `moveInstrumentation`, `fromCell` and `buildHeading` keep Universal Editor's instrumentation on the rendered elements; items not shown become placeholders (`buildEditorItems`).
- **Motion:** `decorators/motion-decorator.js` animates the content column (`'image-collage': { targets: ':scope > .image-collage-content' }`) and treats the media layer as the background (`BACKGROUNDS['image-collage']`).

## Extending the Block

1. Add a field in `_image-collage.json` (at most three short tabs, Additional last), then run `npm run build:json` and `npm run lint`.
2. Follow the AEM delivery rules (field collapse, no grouped fields, `classes_*` for classes, no sample content in the template).
3. Read it in `image-collage.js` and style it in `image-collage.css`, scoped to `.image-collage`, with rem sizes.
4. Run `npm run build:modules` after changing imports and `npm run build:docs` after changing the model.

## For Site Administrators

- **Availability:** offered in the `section`, `columns-container` and `tabs` filters.
- **Governance:** the model is in `blocks/image-collage/_image-collage.json`, aggregated into `component-*.json` by `npm run build:json`.
- **Allowed children:** Collage image item (`image-collage-item`).
- **Publishing dependencies:** the images in AEM Assets travel with the page; the `opensInNewTab` and `itemEditorHint` placeholders (English fallbacks in the code).

| Dependency | Purpose | Location | Impact if unavailable |
| ---------- | ------- | -------- | --------------------- |
| Collage images | The floating images | AEM Assets (`/content/dam/...`) | The text renders on the dark background alone |
| Placeholders | New-tab and editor hints | `/{locale}/placeholders.json` | The English fallbacks are used |
| Model and filters | Dialog and placement | `_image-collage.json`, `component-*.json` | The block can't be added or edited |

## For Architects

- **Role:** a presentational, authored-content block with item children; no data source.
- **Overlap:** the Teaser's Image collage layout covers the same design; decision KB-D-063 (Proposed) records whether both stay.
- **Dependencies:** `decorators/a11y-decorator.js`, `button-decorator.js`, `content-decorator.js`, `editor-item-decorator.js`, `heading-decorator.js`, `image-decorator.js`; `utils/cells.js`, `links.js`, `placeholders.js`, `properties.js`.
- **Performance:** one cached placeholders request; images are lazy unless the block is in the first section.

## For QA and Support Teams

| Test ID | Scenario | Configuration | Expected result |
| ------- | -------- | ------------- | --------------- |
| IC-QA-01 | Default | Title, Description, two CTAs, nine images | Text centred, CTAs in one row, nine black and white images |
| IC-QA-02 | Colour image | Image treatment Normal on one item | That image in colour |
| IC-QA-03 | More than nine | Ten items | Nine images on the page; the tenth only as an editor placeholder |
| IC-QA-04 | Empty item | An item without image | Not on the page; an editor placeholder in Universal Editor |
| IC-QA-05 | Hidden title | Title hidden on | Title not visible, still in the accessibility tree |
| IC-QA-06 | New tab | CTA target New window | `target="_blank"` and the hidden "(opens in a new tab)" text |
| IC-QA-07 | Long CTA label | A 30-character label | The button grows; the label isn't cut off |
| IC-QA-08 | Viewports | 375 / 768 / 1024 / 1440px | Layouts as in Responsive Behavior |
| IC-QA-09 | Reduced motion | `prefers-reduced-motion: reduce`, any Image animation | The images don't move; no pause / play button |
| IC-QA-10 | Image animation | Disable / Enable / Zig-zag + parallax / Parallax | Still / float with the button / float and parallax with the button / parallax only, the images at their positions when the block is centred; depth 0.5 (image 4) doesn't move with the scroll, images 5 (0.1) and 3 (0.9) move in opposite directions |
| IC-QA-11 | Pause / play | Enable, click the button or Tab to it and press Enter | The images stop where they are, the label becomes Play animation; again: they move, Pause animation |

Unit tests: `test/image-collage/image-collage-data.test.mjs` (run with `npm test`) covers `image-collage-data.js`, the block's decisions without the DOM: the nine-image limit, the Image treatment (Black and white unless Normal) and the item classes, what each Image animation does (floating needs the pause / play button, parallax follows the scroll), and the Background / Texture image property rows told from Collage image items. The scroll progress of the parallax is tested in `test/viewport/section-progress.test.mjs`.

## Troubleshooting

| Symptom | Likely cause | Diagnostic steps | Resolution | Verification |
| ------- | ------------ | ---------------- | ---------- | ------------ |
| No images on the page | Items without an image, or images not published | Inspect `.image-collage-media` | Select the images and publish them with the page | The media layer has items |
| An image is missing | More than nine items | Count the items | Remove the extra items | Nine images |

## Performance Considerations

- A Background image is one more large image: it loads first only when the block opens the page (it is then the LCP candidate), else lazily. The float and the parallax move the image layers without redrawing them (no blur to draw).
- Up to nine images per block: keep them small (they are shown at most a few hundred pixels wide) and use AEM Assets renditions.
- In the first section the block can hold the Largest Contentful Paint; prefer it below the fold.
- The float runs on `transform` and the parallax on `translate` (compositor-only properties); the parallax's progress comes from a small script (`sectionProgress`): passive scroll and resize listeners only while the block is on screen, one `getBoundingClientRect()` per animation frame, the custom property written only when it changes (measured: no reads while the block is off screen). `will-change` is set only while the images float. The pause / play button adds `decorators/animation-decorator.js` and `icon-button-decorator.js` to the block's modules (the Lottie player itself loads only for Lottie animations).

## Security and Privacy

Authored content only. No external HTML is injected, no personal data is read or pushed to the data layer.

## Known Limitations

- In Zig-zag animation + parallax movement some images reach behind the edges of the text on tablets and narrow phones (images 6, 7 and 9; the text stays above them, but where they meet its legibility depends on the images: the Background image overlay doesn't cover the collage images).
- The overlay applies only with a Background image (the photos of blocks without one aren't darkened, as before). Its strength is fixed (70% to 85% of the block colour): a very busy image can still make the collage images behind the text compete with it.
- The depth look applies only to Zig-zag animation + parallax movement below 1024px; its values come from the slot depths, not from authored fields.
- At most nine images; the slot positions are fixed by the design.
- The images are decorative only (`aria-hidden`); their alt text isn't announced.
- The Teaser's Layout Image collage offers the same design (KB-D-063, Proposed).
- The block's colours, spacing, button padding / border / radius and line heights use the global tokens (`--color-*`, `--slate-*`, `--space-*`, `--border-width-100`, `--radius-full`, `--radius-xl`, `--body-line-height`); constant tokens only, none that the dark Section theme changes, so the block keeps its own dark look in any section. Still block-specific: the description grey `#9e9fa3` (no global token), the title and description font sizes (the global type tokens switch at 900px, the block at 641 / 1024px), the 3rem CTA height (the global button is 3.125rem; the 14px CTA text is the global `--button-font-size`), the title line height 1.2, the rectangle CTA corner and the breakpoints (KB-D-097).
- The block's breakpoints (640 / 1024px, KB-D-097, Proposed) differ from the site's (600 / 900 / 1200px): from 1024px to 1199px the block is in its desktop layout while the header and other blocks are in their tablet layout. The desktop photo sizes are those of the 1440px frame: from 1024px to about 1175px slots 3 and 7 are moved further left than in Figma (more of them is cropped at the block's edge) so they don't reach behind the text.
- The pause / play button stops the parallax too (it stays where it was and catches up with the scroll when the images play again). The parallax range (4rem) isn't given by the prototype: it was chosen with the user.
- Since the Image animation option, Image Collages without a value (all those authored before) are still: authors choose Enable animation to keep the float they had.

## Related Documentation

- [Blocks documentation](../README.md)
- [Teaser](../teaser/README.md) (Layout Image collage)
- [Model: `_image-collage.json`](_image-collage.json)
- [Animation and skeletons](https://github.com/sradha-tcs/tcs-corp-delivery/blob/main/archive/docs-before-role-docs-2026-11-08/docs/animation/README.md)

<!-- BEGIN GENERATED: usage (npm run build:docs) -->

No block library or curated design page using this block was recorded in the library snapshot.

Project-wide standards: [knowledge base](../../docs/handover/knowledge-base/README.md) ([block governance](../../docs/handover/knowledge-base/blocks.md)).

<!-- END GENERATED: usage -->

## Change History

| Version | Change | Source | Date |
| ------- | ------ | ------ | ---- |
| — | Description size options named Default, Medium and Body Large (before Default (14px), 16px and Body Large (18px)); the sizes stay in the field's help text | User request (feature/image-collage) | 8 December 2026 |
| — | Title Type options labelled H1 to H5 only (the sizes are in the README's title table, not in the dialog) | User request (feature/image-collage) | 8 December 2026 |
| — | Title Type H2 on tablet 36px (before 32px): H2 follows the global Heading 2 token at every width (40 / 36 / 28px), as the Teaser | User request (feature/image-collage) | 8 December 2026 |
| — | Image colour (Style tab, `imageColour`): Per image (default), All in colour (`images-normal`) or All black and white (`images-black-white`), for every image whatever its own Image treatment; the depth look of Zig-zag + parallax below 1024px no longer blurs the photos (before 0.4–3.6px), its opacity and scale stay | User request (feature/image-collage) | 7 December 2026 |
| — | Desktop photos (1024px and above) at the design's "Background / independent photos" frame in every Image animation: positions and sizes in % of the block (before fixed rem sizes, and photos 3 and 7 moved left up to 1175px), photo 9 197.82px wide 233.97px from the right, Figma opacity, 24px corners, images filling their boxes; Zig-zag + parallax no longer uses its own positions and depth look (opacity, blur, scale) there, only its movement differs; tablet, mobile and the texture image unchanged | User request (feature/image-collage) | 7 December 2026 |
| — | Text spacing: 20px between title and description, 16px between description and CTAs at every width (before 30-63px and 62-188px of visible space); the fixed heights of the content, text area, title and description removed (they sized to the Figma frame and clipped two-line titles on tablet and desktop), so the boxes size to their text; the block's height is unchanged | User request (feature/image-collage) | 7 December 2026 |
| — | Aligned with the Teaser: title tablet H1 36px and H2 32px (the other sizes already matched), H6 removed from Title Type (H6 titles look like H5); eyebrow 14px / 22.4px regular (before 12px semibold); description default 14px / 19.6px (Body, before 16px), Description size options Default (14px), 16px (`title-16`) and Body Large (18px) (Body Standard 14px removed, as it is the default now) | User request (feature/image-collage) | 7 December 2026 |
| — | Unit tests: the options and the collage image decisions moved into `image-collage-data.js` (no DOM; `image-collage.js` imports it, behaviour unchanged) and tested in `test/image-collage/image-collage-data.test.mjs` (11 tests) | User request (feature/image-collage) | 6 December 2026 |
| — | Title in the site's h1 to h5 heading styles at every width (H1 48px on desktop; before: from 1024px only, H5 14px, and 40 / 32px semibold below 1024px whatever the level); Primary and Secondary CTAs as the site's buttons on dark backgrounds (Primary brand fill, navy on hover; Secondary dark grey #1e1e1e, #303030 on hover; before both a dark outline pill turning white) | User request (feature/image-collage) | 4 December 2026 |
| Not recorded | New block (model, code and README) | Repository | 29 October 2026 |
| Not recorded | Description 1rem (16px) instead of 1.125rem on mobile, tablet and desktop (`.image-collage .image-collage-description`); Description size Regular (`text-regular`) and the Navy background on desktop (`bg-navy`) still set 1.125rem, Large 1.5rem | fix/imagecollage-font-fix | 12 November 2026 |
| Not recorded | Block breakpoints mobile <= 640px, tablet 641-1023px, desktop >= 1024px instead of < 600 / 600-1199 / >= 1200px (KB-D-097, Proposed); CTA hover and keyboard focus states (default: white with dark text; Background White, Blue, Translucent: their own), which the CTA rules had overridden; from 1024px to about 1175px the desktop slots 3 and 7 end 1rem before the text column instead of reaching behind it (1440px unchanged) | feature/image-collage | 3 December 2026 |
| Not recorded | Image animation (Style tab): Disable animation (default; the images were always floating before), Enable animation (the zig-zag float), Zig-zag animation + parallax movement, Parallax movement (CSS scroll-driven, not in Firefox); a pause / play button for the float (WCAG 2.2.2, `createAnimationToggle` now exported by `decorators/animation-decorator.js`); nothing moves in Universal Editor edit mode; reduced motion now really stops the float (its rule was less specific than the float's) | feature/image-collage | 3 December 2026 |
| Not recorded | Image animation timing per image from the design's image inventory: parallax depth as a share of 4rem each way (0.10 to 0.90), float duration 9.0s to 12.6s and delay 0s to -6.9s per slot (were 7s / 8s and 1.5 to 4rem); the inventory's image order recorded for authors | feature/image-collage | 3 December 2026 |
| Not recorded | Background image (`backgroundImage`, `backgroundImageAlt`) behind the collage images, still, with the overlay (now defined; only with a background image) and light description text, loaded first when the block opens the page; its row is no longer taken for a Collage image item; Background animation reveals it with the images (`decorators/motion-decorator.js`). Depth look for Zig-zag animation + parallax movement (size, blur, brightness, stacking from each image's depth) | feature/image-collage | 3 December 2026 |
| Not recorded | Description size at every width: Default (16px), Body Large (18px, `title-18`: 25.2px line height) and Body Standard (14px, `title-14`: 19.6px, -0.07px letter-spacing), the design's values as block tokens in rem; the text box grows with these sizes; Description size (Tablet) and (Mobile) removed; Regular (18px) and Large (24px) no longer offered, still read for blocks authored before | feature/image-collage | 3 December 2026 |
| Not recorded | Background color Dark is rgb(12 12 13) again (`--color-bg-neutral`; since 5c5f993 of 23 November 2026 it was #011627, Navy's colour); Navy `--brand-600` (#011627, unchanged); the Background image overlay follows the chosen colour (`color-mix()`), no longer always navy | feature/image-collage | 3 December 2026 |
| Not recorded | Eyebrow (`eyebrow`, above the title; the text area grows with it) and Texture image (`textureImage`, 6% over the background and its overlay, under the collage images, decorative); layer order background / overlay / texture / images / text / button, the images always on layer 1; Background animation also fades the texture in | feature/image-collage | 3 December 2026 |
| Not recorded | Zig-zag animation + parallax movement places the 9 images at the design's positions (left, top, width, height in % of the whole block at every width; the image layer covers the block; images fill and crop their box); other modes unchanged; the depth look still only in this mode | feature/image-collage | 3 December 2026 |
| Not recorded | Zig-zag animation + parallax movement: the design's mobile positions of the 9 images on phones (640px and below), clear of the text; tablet and desktop keep the design's positions | feature/image-collage | 3 December 2026 |
| Not recorded | CTA text 14px (0.875rem) at every width (was 12px on mobile, 14px on tablet, 16px on desktop); eyebrow 12px (0.75rem) at every width (was 16px, 18px from 900px); letter-spacing from the new sizes | feature/image-collage | 3 December 2026 |
| Not recorded | Synced with the global styles, no visual change (375 computed values per width identical at 390, 641, 1024, 1280 and 1440px, 8 variations): colours, spacing, CTA padding / border / radius, photo radius and description line height from the global tokens; title and description letter-spacing in rem from their font size (was em) | feature/image-collage | 3 December 2026 |
| Not recorded | Depth look of Zig-zag animation + parallax movement as the design's career photos: opacity 0.35 + 0.55 x depth (instead of the slot's Figma opacity) and blur 4px x (1 - depth) (was blur 2px x (1 - depth) with a brightness filter); measured equal to the design's 9 values at 1440px | feature/image-collage | 4 December 2026 |
| Not recorded | Image animation as the prototype: the float (career-float) moves every image by ±(4px + 8px × depth), alternate (was ±0.5rem, odd and even images opposite, one cycle per duration); the parallax from the block's progress through the viewport (`sectionProgress` in `utils/viewport.js`, `--parallax-progress`) × 4rem × (1 − 2 × depth), opposing around depth 0.5, in every browser (was a CSS scroll-driven animation, depth × 4rem in one direction, not in Firefox); image 9: 282px high and delay 0s | feature/image-collage | 4 December 2026 |
| Not recorded | CTA text from the global `--label-font-size` (14px at every width, the token of the card lists' buttons) instead of a fixed 0.875rem; no visual change; the other font sizes stay block-level (no global token has them at every width: the global type tokens switch at 900px) | feature/image-collage | 4 December 2026 |
| Not recorded | Title from 1024px in the design's heading style of its Title Type (H1 48px / 400 / -1.44px / 55.2px, H2 40px / 400 / -1px / 48px, H3 28px / 500 / -0.56px / 35px, H4 24px / 400 / -0.36px / 31.2px, H5 and H6 14px / 400 / normal / 19.6px; block tokens); was 48px semibold for every Title Type; tablet and mobile unchanged; an authored Title weight still wins | feature/image-collage | 4 December 2026 |
| Not recorded | Merged main (PR #300, #307: the new style guide) except the Image Collage block, which keeps this branch's version; adapted to main's tokens: CTA text `--button-font-size` (14px; `--label-font-size` is now 12px), white CTA hover `--color-bg-secondary` (`--color-bg-default-hover` removed), photo corners 1.5rem (`--radius-xl` removed); the description line height follows main's `--body-line-height` (1.4, was 1.6) | feature/image-collage | 4 December 2026 |
| Not recorded | Global typography tokens where they match at every width: description Body Large `--body-large-*`, Body Standard `--body-*`, title H1 to H4 from 1024px `--heading-1-*` to `--heading-4-*`, eyebrow size and letter-spacing `--label-size` / `--label-spacing` (the block's copies removed); no visual change (152 values identical at 390, 640, 641, 1023, 1024 and 1280px); still block-level: the title below 1024px, H5 / H6 (14px), the 16px default description, the eyebrow's weight and line height | feature/image-collage | 4 December 2026 |
| Not recorded | CTAs follow the global button styles (`styles/styles.css`): the block's own height (3rem), line height (1), letter spacing and copied colours removed; Primary is the site's button (the blue outline kept on hover over Navy is gone: the site's navy hover), Secondary the site's dark theme; the CTA row is as high as the site's button. CTA Background and Shape still apply | Branch feature/image-collage | 10 December 2026 |
| Not recorded | Secondary CTA hover and focus: the white surface (`--color-surface`, #fff) with black text and the #767676 outline (was #303030 with white text) | Branch feature/image-collage | 10 December 2026 |
