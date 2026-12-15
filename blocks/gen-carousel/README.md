# Gen Carousel

The Gen Carousel shows a sequence of slides one at a time, with previous / next buttons, dots, swipe and keyboard navigation and an optional autoplay with a pause / play button. It is a section container: authors add a **Gen Carousel** section at the page level and place Hero or Teaser blocks in it; `scripts/scripts.js` `buildCarouselSections` wraps the section's content in a synthetic `gen-carousel` block, and `blocks/gen-carousel/gen-carousel.js` turns every child of that block into a slide, whatever it contains. Each slide keeps its own block design and authoring. It follows the WAI-ARIA carousel pattern.

| Attribute | Value |
| --------- | ----- |
| Technical name | `gen-carousel` (template name "Gen Carousel", resource type `core/franklin/components/section/v1/section`, section style `gen-carousel-section`) |
| Display name | Gen Carousel |
| Block type | Container section (synthetic block built from the section; its children are slides) |
| Status | Active |
| Parent / children | Added at the page level (filter `main`); children: Hero, Teaser, Video and Cards blocks as slides, and Title, Text and Button Blocks before the first slide as the header (filter `gen-carousel`) |
| Owner / version / date | Owner: Not recorded; version: 1.0 (handover 6.24.8); date: Not recorded |

## Overview

**Business purpose.** Feature several campaigns, stories or offers of similar importance in one prominent space, typically the top of the home page, while each message stays a full-size [Hero](../hero/README.md) or Teaser with its own CTA.

**User experience.** One slide is visible at a time. With two or more slides, controls appear below the slides: a pause / play button (Auto modes), previous and next arrows (Manual modes) and one dot per slide (the current one a wide brand pill). Slides can be swiped or scrolled (except in Auto-only mode). Autoplay pauses while the pointer is over the slides, while keyboard focus is inside the carousel, when it is mostly off screen and when the browser tab is hidden.

**Header.** Optional **Title** (with its **Heading type**, H2 by default), **Description** (rich text) and a **CTA** (CTA link, CTA text, CTA style: Text link with an arrow, Primary or Secondary button) at the top of the Content tab render a header above the slides: the title and description on the left, the CTA on the right in line with the title (stacked below 900px). Nothing is shown when none of them is authored. The title also names the carousel region when no Accessible name is set.

**Authored header (for crawlers).** The header fields above arrive in the page's HTML only as attributes of the section, which crawlers that don't run JavaScript (AI crawlers) don't read as content. To give them the heading, text and link, add a **Title Block** (heading level H2), a **Text Block** and a **Button Block** as the first components of the carousel, before the first slide: they become the header (title and text on the left, the button on the right), their heading, text and link are in the delivered HTML, and the header fields are then ignored. Carousels without them keep the header from the fields (AI crawlability audit B.12).

**Arrows.** **Arrow navigation style** places the previous / next arrows (one dropdown: the former Navigation arrow style is merged into it): Default (arrows inline with the dots below the slides), Overlay Circle Chevrons (royal blue circles on the slide edges, faded at the first and last slide), Inline with Dots, Top-Right Header Arrows (long-tail arrows above the slides), Outside Edge Bold Chevrons (outside the slide edges), None (dots only), Minimal Outline Triangles (on white circles on the slide edges), 01 / 05 Counter with Arrows (counter and outline arrows inside the bottom of the slides), White Circle Arrows (hide at ends) (white circles on the slide edges, the end arrow hidden, no dots) and White Circle Arrows (on hover, hide at ends) (the same, shown while the pointer is over the slides). The bar with the pause / play button (Auto modes) and the dots is below the slides.

**Style Sticky Scroll Teaser.** An optional Style (`gen-carousel-sticky-scroll`). On desktop (1024px and wider) the carousel is pinned below the header (at the top of the window when the desktop header floats and scrolls away) while the page scrolls through it: each slide takes 60% of the viewport height of scrolling, scrolling up goes back through the slides, and after the last slide the page scrolls on to the next block. The dots and the Manual previous / next buttons stay in step with the scroll (they scroll the page to the slide). Each slide's block fills the pinned slide (a Teaser's own minimum height doesn't apply; a Teaser Image & Text image fills its column at the slide's height, cropped, instead of its Image ratio); when a slide's content can't fit (a long title on a short screen), the carousel is the standard carousel at that window size, so nothing is cut off. On tablet and mobile, for reduced motion, in Universal Editor (edit and preview) and when hidden it is the standard carousel. Style Default is unchanged: it never pins.

**Templates / page types.** Any page; typically the Home template and landing pages. `templates/home/home.css` makes the first section (usually a Hero or a Gen Carousel) meet the header.

**Data source.** The authored slides and the section's properties; UI text from the locale's placeholders. No metadata, tags, sheets or query index.

**Related blocks.** [Hero](../hero/README.md) and the Teaser (`blocks/teaser`) are the slides; [List](../list/README.md) and [Cards](../cards/README.md) offer horizontal-scroll card lists; the Tabs Container (`blocks/tabs`) switches content without rotation; [Columns Container](../columns-container/README.md) is the other section container built the same way.

**When to use.** Two or more messages of similar importance sharing one space, each a complete Hero or Teaser.

**When not to use.** One message only (a single slide shows no controls: use the Hero or Teaser directly); critical information every visitor must see (later slides are often not viewed); long lists of items (use List or Cards); content other than Hero, Teaser, Video and Cards (the filter allows only these four).

**Realistic use cases.**

- A home page rotation of three Heroes: brand campaign, latest results, a major event.
- Rotating case studies as Teasers on an industry landing page.
- Campaign highlights with autoplay every 7 seconds and manual navigation.

## Visual Reference

<!-- BEGIN GENERATED: screenshots (npm run build:docs) -->

Screenshots of the handover (6.24 Gen Carousel Block), taken on the preview with sample content; they show the rendering at the time of the handover revision that added them (later changes are in the sections below and the handover's revision history):

**Desktop rendering** — At 1200 px: slide 1 of a three-Hero carousel at full content width (navy overlay, eyebrow Enterprise AI, H1 Building on belief, the description and the primary button Explore AI services, centred), and 2rem below it the pause button, previous arrow, three dots (the first a wide brand pill) and next arrow.

![Desktop rendering: At 1200 px: slide 1 of a three-Hero carousel at full content width navy overlay, eyebrow Enterprise AI, H1 Building on belief, the description and the primary button Explore AI services, centred, and 2rem below it the pause button,](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/gen-carousel/screenshots/handover/gen-carousel-desktop-view.jpg)

**Tablet rendering** — At 768 px: slide 1 of a three-Teaser carousel, the photo-4 image above the eyebrow Case study, the H2 A digital core for a European bank, the description and the primary button Read the story, and 1.5rem below it the previous arrow, three dots and next arrow.

![Tablet rendering: At 768 px: slide 1 of a three-Teaser carousel, the photo-4 image above the eyebrow Case study, the H2 A digital core for a European bank, the description and the primary button Read the story, and 1.5rem below it the previous arrow,](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/gen-carousel/screenshots/handover/gen-carousel-tablet-view.jpg)

**Mobile rendering** — At 375 px: slide 1 of a three-Hero carousel in the Hero mobile layout (35rem high, navy overlay, eyebrow Enterprise AI, H1 Building on belief, description and the button Explore AI services, centred), and below it the previous arrow, three dots and next arrow on one line.

![Mobile rendering: At 375 px: slide 1 of a three-Hero carousel in the Hero mobile layout 35rem high, navy overlay, eyebrow Enterprise AI, H1 Building on belief, description and the button Explore AI services, centred, and below it the previous arrow, ](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/gen-carousel/screenshots/handover/gen-carousel-mobile-view.jpg)

**Manual navigation** — At 1440 px: slide 1 of the three-Hero carousel (navy overlay, Enterprise AI, H1 Building on belief, description, Explore AI services) and centred 2rem below it the previous arrow, three dots and next arrow, with no pause button.

![Manual navigation: At 1440 px: slide 1 of the three-Hero carousel navy overlay, Enterprise AI, H1 Building on belief, description, Explore AI services and centred 2rem below it the previous arrow, three dots and next arrow, with no pause button.](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/gen-carousel/screenshots/handover/gen-carousel-manual.jpg)

**Auto navigation** — At 1440 px: slide 1 of the three-Hero carousel (Enterprise AI, H1 Building on belief, Explore AI services over the navy overlay) and below it only the pause button and three dots, without previous or next arrows.

![Auto navigation: At 1440 px: slide 1 of the three-Hero carousel Enterprise AI, H1 Building on belief, Explore AI services over the navy overlay and below it only the pause button and three dots, without previous or next arrows.](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/gen-carousel/screenshots/handover/gen-carousel-auto.jpg)

**Manual and Auto navigation** — At 1440 px: slide 1 of the three-Hero carousel (Enterprise AI, H1 Building on belief, Explore AI services over the navy overlay) and centred below it the pause button, previous arrow, three dots and next arrow.

![Manual and Auto navigation: At 1440 px: slide 1 of the three-Hero carousel Enterprise AI, H1 Building on belief, Explore AI services over the navy overlay and centred below it the pause button, previous arrow, three dots and next arrow.](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/gen-carousel/screenshots/handover/gen-carousel-manual-auto.jpg)

**Single slide** — At 1440 px: a Gen Carousel with a single Hero (navy overlay, eyebrow Enterprise AI, H1 Building on belief, description and Explore AI services, centred) and no controls below it.

![Single slide: At 1440 px: a Gen Carousel with a single Hero navy overlay, eyebrow Enterprise AI, H1 Building on belief, description and Explore AI services, centred and no controls below it.](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/gen-carousel/screenshots/handover/gen-carousel-single-slide.jpg)

**Hero slides** — At 1440 px: slide 1 of three Hero slides, a full-width photograph under the navy overlay with the eyebrow Enterprise AI, the H1 Building on belief, the description and the primary button Explore AI services, and below it previous, three dots and next.

![Hero slides: At 1440 px: slide 1 of three Hero slides, a full-width photograph under the navy overlay with the eyebrow Enterprise AI, the H1 Building on belief, the description and the primary button Explore AI services, and below it previous, three ](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/gen-carousel/screenshots/handover/gen-carousel-hero-slides.jpg)

**Teaser slides** — At 1440 px: slide 1 of three Teaser slides, the rounded photo-4 image on the left and on the right the eyebrow Case study, the H2 A digital core for a European bank, the description and the primary button Read the story, with previous, three dots and next below.

![Teaser slides: At 1440 px: slide 1 of three Teaser slides, the rounded photo-4 image on the left and on the right the eyebrow Case study, the H2 A digital core for a European bank, the description and the primary button Read the story, with previous,](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/gen-carousel/screenshots/handover/gen-carousel-teaser-slides.jpg)

**Universal Editor canvas** — Universal Editor edit mode at 1440 px: a Gen Carousel of Hero, Teaser, Hero showing slide 2, the Teaser A digital core for a European bank, because it is selected; letters A (carousel), B (current slide), C (next button), D (dots) and E (pause button). (Annotated preview in editor mode with sample content; letters as in the annotations list, not a Universal Editor screenshot; file screenshots/gen-carousel-authoring-view.jpg)

![Universal Editor canvas: Universal Editor edit mode at 1440 px: a Gen Carousel of Hero, Teaser, Hero showing slide 2, the Teaser A digital core for a European bank, because it is selected; letters A carousel, B current slide, C next button, D dots an](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/gen-carousel/screenshots/handover/gen-carousel-authoring-view.jpg)

**Properties panel** — The Gen Carousel properties panel with the Content tab (Style, Navigation, Autoplay interval) and the Additional tab. (Dialog reference generated from the component model, not a Universal Editor screenshot; file screenshots/gen-carousel-properties-panel.jpg)

![Properties panel: The Gen Carousel properties panel with the Content tab Style, Navigation, Autoplay interval and the Additional tab. Dialog reference generated from the component model, not a Universal Editor screenshot; file screenshots/gen-carouse](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/gen-carousel/screenshots/handover/gen-carousel-properties-panel.jpg)

Universal Editor dialogs (no screenshot exists yet; to be captured on AEM author):

```text
[Screenshot Placeholder]

File name:
gen-carousel-dialog-content-desktop.png

Purpose:
The Content tab of the Gen Carousel properties in Universal Editor, with the fields of the table "Content tab — Gen Carousel" in Authorable Fields below.

Annotations:
A = Title
B = Heading type
C = Description
D = CTA link
E = CTA text
F = CTA style
G = Style
H = Navigation
I = Arrow navigation style
J = Accessible name
```

```text
[Screenshot Placeholder]

File name:
gen-carousel-dialog-additional-desktop.png

Purpose:
The Additional tab of the Gen Carousel properties in Universal Editor, with the fields of the table "Additional tab — Gen Carousel" in Authorable Fields below.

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

States without a screenshot:

```text
[Screenshot Placeholder]

File name:
gen-carousel-added-editor-desktop.png

Purpose:
A new Gen Carousel section added to the page in Universal Editor, before slides are added (Add offers Hero and Teaser).

Annotations:
A = Gen Carousel in the content tree
B = Add (+) with Hero and Teaser
C = Properties panel with the Content and Additional tabs
```

```text
[Screenshot Placeholder]

File name:
gen-carousel-controls-focus-desktop.png

Purpose:
Keyboard focus on the dots after ArrowRight: the current dot focused and highlighted; autoplay paused while focus is inside.

Annotations:
A = Focused current dot
B = Previous / next buttons
C = Pause / play button
```

```text
[Screenshot Placeholder]

File name:
gen-carousel-paused-desktop.png

Purpose:
A Manual and Auto carousel after the visitor selected pause: the button shows the play icon and the label "Play slides".

Annotations:
A = Play button
B = Dots
```

```text
[Screenshot Placeholder]

File name:
gen-carousel-swipe-mobile.png

Purpose:
A Manual carousel at 375px during a swipe between two Hero slides (scroll snap).

Annotations:
A = Slide 1 leaving
B = Slide 2 entering
C = Dots
```

```text
[Screenshot Placeholder]

File name:
gen-carousel-editor-selection-desktop.png

Purpose:
Universal Editor edit mode: selecting the Teaser of slide 2 in the content tree scrolls the carousel to slide 2; autoplay doesn't run in edit mode.

Annotations:
A = Selected component in the content tree
B = Slide 2 shown
```

## For Content Authors

1. **Add the section.** In Universal Editor select the page (main) in the content tree, choose **Add (+)** and pick **Gen Carousel**. It is offered only at the page level, like a Section. A new carousel stores Style Default, Navigation Manual and Autoplay interval 5.
2. **Open its properties.** Select the Gen Carousel; the panel shows **Content** and **Additional**. Optionally fill in the header at the top of the Content tab: **Title**, **Heading type**, **Description**, **CTA link**, **CTA text** and **CTA style**; or, so crawlers read it too, add a **Title Block**, **Text Block** and **Button Block** as the first components of the carousel (they become the header, and the header fields are ignored).
3. **Choose the navigation (Content tab).** **Navigation**: Manual (arrows, dots, swipe), Auto (autoplay with a pause button and dots) or Manual and Auto (both). Below it, **Arrow navigation style** (shown unless Navigation is Auto). With Auto or Manual and Auto, set **Autoplay interval (seconds)** (2 to 30). Enter an **Accessible name** that describes the slides, e.g. "Customer stories" (default "Carousel").
4. **Add slides.** Select the Gen Carousel, choose **Add (+)** and pick **Hero** or **Teaser**; author each one as usual (see their documentation). Every block becomes one slide, in content tree order; drag to reorder.
5. **Style (Content tab).** Default is the standard carousel. **Sticky Scroll Teaser** pins the carousel on desktop while scrolling moves through the slides (see Variations); it doesn't play in the editor, so check it on aem.page at desktop width.
6. **Additional tab.** Anchor ID, Hide block (hides the whole section), Animation Type, Motion Speed, Animation Trigger and spacing of the carousel.
7. **Preview.** In edit mode autoplay doesn't run and selecting a component shows its slide; switch to Preview (or open aem.page) to check autoplay, swipe and the controls at desktop and mobile widths.
8. **Publish** the page with its assets.
9. **Validate the published output.** The controls appear from two slides, every dot shows content, autoplay pauses and plays, and only one H1 is on the page (Hero slides after the first should use Title heading level H2).

**Minimum required content:** two slides (one slide renders without controls). **Recommended:** two to five slides with one primary CTA each, an Accessible name, Manual or Manual and Auto. **Optional:** autoplay, Additional tab options.

## Authorable Fields

<!-- BEGIN GENERATED: fields (npm run build:docs) -->

### Gen Carousel (`gen-carousel`)

Model `gen-carousel`; template name "Gen Carousel" (the block class AEM renders); children: `title-block`, `text-block`, `button-block`, `hero`, `teaser`, `video`, `cards`.

Stored on a new component (definition template): `style` = `"gen-carousel-section"`, `carouselNavigation` = `"manual"`, `arrowNavigationStyle` = `"default"`, `carouselInterval` = `5`.

#### Content tab — Gen Carousel

| Field label | Property | Type | Required | Default | Allowed values | Author guidance | Example |
| ----------- | -------- | ---- | -------- | ------- | -------------- | --------------- | ------- |
| Title | `title` | text | No | — | — | The heading of the carousel, e.g. Feature card carousel. | — |
| Heading type | `headingLevel` | select | No | `h2` | H1 (`h1`), H2 (`h2`), H3 (`h3`), H4 (`h4`), H5 (`h5`), H6 (`h6`) | — | — |
| Description | `description` | richtext | No | — | — | Shown below the title. | — |
| CTA link | `ctaLink` | aem-content | No | — | — | The page or URL the call to action opens. | — |
| CTA text | `ctaLabel` | text | No | — | — | The label of the call to action, e.g. View all. | — |
| CTA style | `ctaStyle` | select | No | `text-link` | Text link (`text-link`), Primary button (`primary`), Secondary button (`secondary`) | — | — |
| Style | `style` | select | No | `gen-carousel-section` | Default (`gen-carousel-section`), Sticky Scroll Teaser (`gen-carousel-sticky-scroll`) | Default: the standard carousel. Sticky Scroll Teaser: on desktop the carousel stays pinned below the header while scrolling moves through its slides (back when scrolling up), then the page scrolls on; on tablet and mobile, in the editor and for reduced motion it is the standard carousel. | gen-carousel-section |
| Navigation | `carouselNavigation` | select | No | `manual` | Manual (`manual`), Auto (`auto`), Manual and Auto (`manual-auto`) | Manual: previous / next buttons, dots and swipe. Auto: slides advance on their own, with a pause button. Manual and Auto: both. | manual-auto |
| Arrow navigation style | `arrowNavigationStyle` | select | No | `default` | Default (`default`), ‹ › Overlay Circle Chevrons (`arrows-overlay-circle`), ‹ • • • › Inline with Dots (`arrows-inline-dots`), ← → Top-Right Header Arrows (`arrows-top-right`), ❮ ❯ Outside Edge Bold Chevrons (`arrows-outside`), • • • None (Dots Only) (`arrows-none`), ◁ ▷ Minimal Outline Triangles (`arrows-triangle`), 01 / 05 Counter with Arrows (`arrows-counter`), ‹ › White Circle Arrows (hide at ends) (`arrows-white-circle`), ‹ › White Circle Arrows (on hover, hide at ends) (`arrows-white-circle-hover`) | How the previous / next arrows look and where they sit (Manual and Manual and Auto). Default: the arrows inline with the dots below the slides; the dots and the pause button stay unless the style says otherwise. Shown when `carouselNavigation` is not `auto`. | — |
| Accessible name | `carouselAriaLabel` | text | No | — | — | Names the carousel for screen reader users, e.g. Customer stories (default: Carousel). | — |
| Autoplay interval (seconds) | `carouselInterval` | number | No | `5` | — | Time each slide is shown before the next one appears. Shown when `carouselNavigation` is not `manual`. | 7 |
| BG Color | `containerBgColor` | select | No | "" | Default (""), Navy (#011627) (`bg-navy`) | Navy: the carousel sits on navy #011627 (its header, padding and controls, which turn light); the slides keep their own look. Default: no background, as before. | — |

#### Additional tab — Gen Carousel

| Field label | Property | Type | Required | Default | Allowed values | Author guidance | Example |
| ----------- | -------- | ---- | -------- | ------- | -------------- | --------------- | ------- |
| Anchor ID | `containerAnchor` | text | No | — | regExp: ^anchor-[a-z0-9][a-z0-9-]*$; customErrorMsg: Start with anchor-, then lower-case letters, digits and hyphens. | A unique ID of the block on the page, starting with anchor-, e.g. anchor-our-services; link to it with #anchor-our-services. | — |
| Hide block | `containerHide` | boolean | No | `false` | on / off | Hides the whole block on the page until it is turned off (shown faded in the editor). | — |
| Animation Type | `containerAnimation` | select | No | "" | None (""), Fade in (`motion-fade-in`), Fade up (`motion-fade-up`), Fade down (`motion-fade-down`), Fade left (`motion-fade-left`), Fade right (`motion-fade-right`), Slide up (`motion-slide-up`), Slide down (`motion-slide-down`), Slide left (`motion-slide-left`), Slide right (`motion-slide-right`), Scale in (`motion-scale-in`) | How the block's content appears; repeated items (cards, list items, accordion items, columns) appear one after another. None: shown as is. Not played in the editor or when the visitor prefers reduced motion. | — |
| Motion Speed | `containerAnimationSpeed` | select | No | "" | Medium (""), Fast (`motion-fast`), Slow (`motion-slow`) | How fast the animation runs: 0.3, 0.6 or 0.9 seconds. Shown when `containerAnimation` is set and `containerAnimation` is not empty. | — |
| Animation Trigger | `containerAnimationTrigger` | select | No | "" | On Scroll / Viewport Entry (""), On Page Load (`motion-on-load`) | When the block's animations run. On Scroll: when the block comes into view (at once if it is in view when the page opens). On Page Load: as soon as the block is ready, wherever it is on the page. Shown when `containerAnimation` is set and `containerAnimation` is not empty. | — |
| Padding left | `containerPaddingLeft` | select | No | "" | Default (""), 0 (none) (`pl-0`), 0.25rem (space-100) (`pl-100`), 0.5rem (space-200) (`pl-200`), 0.75rem (space-300) (`pl-300`), 1rem (space-400) (`pl-400`), 1.25rem (space-500) (`pl-500`), 1.5rem (space-600) (`pl-600`), 2rem (space-800) (`pl-800`), 2.5rem (space-1000) (`pl-1000`), 3rem (space-1200) (`pl-1200`), 4rem (space-1600) (`pl-1600`), 5rem (space-2000) (`pl-2000`), 6rem (space-2400) (`pl-2400`), 7.5rem (space-3000) (`pl-3000`) | — | — |
| Padding right | `containerPaddingRight` | select | No | "" | Default (""), 0 (none) (`pr-0`), 0.25rem (space-100) (`pr-100`), 0.5rem (space-200) (`pr-200`), 0.75rem (space-300) (`pr-300`), 1rem (space-400) (`pr-400`), 1.25rem (space-500) (`pr-500`), 1.5rem (space-600) (`pr-600`), 2rem (space-800) (`pr-800`), 2.5rem (space-1000) (`pr-1000`), 3rem (space-1200) (`pr-1200`), 4rem (space-1600) (`pr-1600`), 5rem (space-2000) (`pr-2000`), 6rem (space-2400) (`pr-2400`), 7.5rem (space-3000) (`pr-3000`) | — | — |
| Padding top | `containerPaddingTop` | select | No | "" | Default (""), 0 (none) (`pt-0`), 0.25rem (space-100) (`pt-100`), 0.5rem (space-200) (`pt-200`), 0.75rem (space-300) (`pt-300`), 1rem (space-400) (`pt-400`), 1.25rem (space-500) (`pt-500`), 1.5rem (space-600) (`pt-600`), 2rem (space-800) (`pt-800`), 2.5rem (space-1000) (`pt-1000`), 3rem (space-1200) (`pt-1200`), 4rem (space-1600) (`pt-1600`), 5rem (space-2000) (`pt-2000`), 6rem (space-2400) (`pt-2400`), 7.5rem (space-3000) (`pt-3000`) | — | — |
| Padding bottom | `containerPaddingBottom` | select | No | "" | Default (""), 0 (none) (`pb-0`), 0.25rem (space-100) (`pb-100`), 0.5rem (space-200) (`pb-200`), 0.75rem (space-300) (`pb-300`), 1rem (space-400) (`pb-400`), 1.25rem (space-500) (`pb-500`), 1.5rem (space-600) (`pb-600`), 2rem (space-800) (`pb-800`), 2.5rem (space-1000) (`pb-1000`), 3rem (space-1200) (`pb-1200`), 4rem (space-1600) (`pb-1600`), 5rem (space-2000) (`pb-2000`), 6rem (space-2400) (`pb-2400`), 7.5rem (space-3000) (`pb-3000`) | — | — |
| Margin left | `containerMarginLeft` | select | No | "" | Default (""), 0 (none) (`ml-0`), 0.25rem (space-100) (`ml-100`), 0.5rem (space-200) (`ml-200`), 0.75rem (space-300) (`ml-300`), 1rem (space-400) (`ml-400`), 1.25rem (space-500) (`ml-500`), 1.5rem (space-600) (`ml-600`), 2rem (space-800) (`ml-800`), 2.5rem (space-1000) (`ml-1000`), 3rem (space-1200) (`ml-1200`), 4rem (space-1600) (`ml-1600`), 5rem (space-2000) (`ml-2000`), 6rem (space-2400) (`ml-2400`), 7.5rem (space-3000) (`ml-3000`) | — | — |
| Margin right | `containerMarginRight` | select | No | "" | Default (""), 0 (none) (`mr-0`), 0.25rem (space-100) (`mr-100`), 0.5rem (space-200) (`mr-200`), 0.75rem (space-300) (`mr-300`), 1rem (space-400) (`mr-400`), 1.25rem (space-500) (`mr-500`), 1.5rem (space-600) (`mr-600`), 2rem (space-800) (`mr-800`), 2.5rem (space-1000) (`mr-1000`), 3rem (space-1200) (`mr-1200`), 4rem (space-1600) (`mr-1600`), 5rem (space-2000) (`mr-2000`), 6rem (space-2400) (`mr-2400`), 7.5rem (space-3000) (`mr-3000`) | — | — |
| Margin top | `containerMarginTop` | select | No | "" | Default (""), 0 (none) (`mt-0`), 0.25rem (space-100) (`mt-100`), 0.5rem (space-200) (`mt-200`), 0.75rem (space-300) (`mt-300`), 1rem (space-400) (`mt-400`), 1.25rem (space-500) (`mt-500`), 1.5rem (space-600) (`mt-600`), 2rem (space-800) (`mt-800`), 2.5rem (space-1000) (`mt-1000`), 3rem (space-1200) (`mt-1200`), 4rem (space-1600) (`mt-1600`), 5rem (space-2000) (`mt-2000`), 6rem (space-2400) (`mt-2400`), 7.5rem (space-3000) (`mt-3000`) | — | — |
| Margin bottom | `containerMarginBottom` | select | No | "" | Default (""), 0 (none) (`mb-0`), 0.25rem (space-100) (`mb-100`), 0.5rem (space-200) (`mb-200`), 0.75rem (space-300) (`mb-300`), 1rem (space-400) (`mb-400`), 1.25rem (space-500) (`mb-500`), 1.5rem (space-600) (`mb-600`), 2rem (space-800) (`mb-800`), 2.5rem (space-1000) (`mb-1000`), 3rem (space-1200) (`mb-1200`), 4rem (space-1600) (`mb-1600`), 5rem (space-2000) (`mb-2000`), 6rem (space-2400) (`mb-2400`), 7.5rem (space-3000) (`mb-3000`) | — | — |

<!-- END GENERATED: fields -->

Notes on the significant fields:

- **Style.** The section class: Default (`gen-carousel-section`) or Sticky Scroll Teaser (`gen-carousel-sticky-scroll`); `buildCarouselSections` turns only sections with one of these classes into a carousel and gives a Sticky Scroll Teaser carousel the block class `sticky-scroll`. A single select (not a multiselect): each option alone makes the section a carousel.
- **Navigation.** Delivered as the section's `data-carouselnavigation` and put on the carousel block as a class (`manual`, `auto`, `manual-auto`); anything else is read as Manual. Accessibility: Manual modes add the arrows and the ArrowLeft / ArrowRight keys; Auto modes add the pause / play button (WCAG 2.2.2). Data layer: the controls carry `data-cmp-interaction`.
- **Navigation arrow style (merged).** The former field `arrowStyle` is no longer in the dialog: its options are in Arrow navigation style. A value authored in it is still delivered (`data-arrowstyle`) and read by `buildCarouselSections` when Arrow navigation style is empty or Default; none of its values is a wired option yet, so carousels authored with it look as before.
- **Arrow navigation style.** Delivered as `data-arrownavigationstyle`; `buildCarouselSections` gives the block the class of every option but Default (`arrows-overlay-circle`, `arrows-inline-dots`, `arrows-top-right`, `arrows-outside`, `arrows-none`, `arrows-triangle`, `arrows-counter`, `arrows-white-circle`; `arrows-white-circle` + `arrows-on-hover` for the on-hover option); Default and unknown values keep the arrows inline with the dots. A new carousel stores Default. `test/gen-carousel/gen-carousel-arrow-wiring.test.mjs` checks that every option is wired and its icons exist.
- **Header fields.** Title (`title`), Heading type (`headingLevel`), Description (`description`, rich text), CTA link (`ctaLink`), CTA text (`ctaLabel`) and CTA style (`ctaStyle`) are delivered as the section's `data-title`, `data-headinglevel`, `data-description`, `data-ctalink`, `data-ctalabel`, `data-ctastyle`; `buildCarouselSections` copies them to the block and `gen-carousel.js` builds `.gen-carousel-intro` from them (`readIntro`, `gen-carousel-intro.js`) and removes the attributes. Heading type and CTA text use `headingLevel` and `ctaLabel` because names ending in Type / Text fold into another field (AEM delivery rules, lint rule `xwalk/no-orphan-collapsible-fields`; KB-D-094). Heading type: H1 to H6, H2 when missing or unknown. The Description's HTML is parsed in an inert document and rebuilt with the formatting tags only (paragraphs, lists, bold, italic, underline, sub / superscript, line breaks, links with a safe href); script and style content is dropped. CTA link: a safe URL; an AEM path becomes its published path outside AEM author; the CTA needs a link, and without CTA text it reads "View all" (placeholder `viewAll`). CTA style: Text link (`link-button`, chevron), Primary or Secondary button (`createButton`); Text link when missing or unknown. The region is labelled by the title (`aria-labelledby`) when no Accessible name is authored; an authored Accessible name still wins.
- **Authored header.** The leading contents whose block is a Title, Text or Button Block (`HEADER_BLOCKS`, `headerCount` in `gen-carousel-intro.js`, pure, unit tested) are moved into `.gen-carousel-intro.gen-carousel-intro-authored` by `buildAuthoredIntro` (Title and Text Blocks in `.gen-carousel-intro-text`, Button Blocks in `.gen-carousel-intro-cta`; the first Title Block wrapper names the region) and aren't slides; the header data attributes are then removed unread. They're decorated as blocks where they are (the section loads its blocks after the carousel), keeping their editor instrumentation; the Text Block takes the description's secondary colour.
- **Accessible name.** Delivered as `data-carouselarialabel`; becomes the region's `aria-label` (else the placeholder `carousel`, "Carousel").
- **Autoplay interval (seconds).** The model limits it to 2–30; the code reads `data-interval`, uses 5 when missing or invalid and at least 2 seconds.
- **Legacy mapping.** None for the carousel fields.
- **Additional tab.** AEM doesn't deliver a section's `classes_*` fields, so the carousel's Additional tab fields are `container*` (`containerAnchor`, `containerHide`, `containerAnimation`, `containerAnimationSpeed`, `containerAnimationTrigger`, `containerPadding*`, `containerMargin*`); `scripts.js` `applySectionBlockOptions` turns them into the synthetic block's classes (AGENTS.md "Additional tab" and "AEM delivery rules"). Hide block hides the whole section on the page (`styles/styles.css`). The content animation moves the carousel block as a whole. Slides keep their own Additional tabs.

## Screenshot-Based Authoring Steps

### Authoring Step 1: Add the Gen Carousel

```text
[Screenshot Placeholder]

File name:
gen-carousel-authoring-step-1.png

Purpose:
The page's Add (+) menu at the main level with Gen Carousel, and the new carousel in the content tree.

Annotations:
A = Page (main) selected
B = Add (+) › Gen Carousel
C = New Gen Carousel
```

### Values to Enter

| Callout | Field | Value | Reason | Expected result |
| ------- | ----- | ----- | ------ | --------------- |
| A | (content tree) | The page (main) | Gen Carousel is a page-level section | Page selected |
| B | Add (+) | Gen Carousel | Adds the section | A Gen Carousel section |
| C | (properties) | — | Template values | Style Default, Navigation Manual, interval 5 |

Author action: select the page, Add (+) › Gen Carousel; move it to the top if it is the opening banner. Expected preview: an empty section. Business rule: only the `main` filter offers it. Validation: it appears at the top level of the content tree. Common mistake: looking for it inside a Section (it isn't offered there).

### Authoring Step 2: Navigation and name

```text
[Screenshot Placeholder]

File name:
gen-carousel-authoring-step-2.png

Purpose:
The Content tab with Navigation Manual and Auto, an Accessible name and an interval of 7 seconds.

Annotations:
A = Navigation
B = Accessible name
C = Autoplay interval (seconds)
```

### Values to Enter

| Callout | Field | Value | Reason | Expected result |
| ------- | ----- | ----- | ------ | --------------- |
| A | Navigation | Manual and Auto | Rotation with manual control | Pause button, arrows and dots |
| B | Accessible name | Customer stories | Names the region for screen readers | `aria-label="Customer stories"` |
| C | Autoplay interval (seconds) | 7 | Time to read each slide | A slide change every 7 seconds |

Author action: open the Content tab, enter the values. Expected preview: the interval field appears only when Navigation isn't Manual. Business rule: 2 to 30 seconds. Validation: `data-interval="7"` on the carousel block. Common mistake: a very short interval; resolution: at least 5 seconds.

### Authoring Step 3: Add the slides

```text
[Screenshot Placeholder]

File name:
gen-carousel-authoring-step-3.png

Purpose:
Three Heroes added to the Gen Carousel, the second one selected and shown as slide 2.

Annotations:
A = Hero slides in the content tree
B = Slide shown for the selected Hero
C = Dots
```

### Values to Enter

| Callout | Field | Value | Reason | Expected result |
| ------- | ----- | ----- | ------ | --------------- |
| A | Add (+) | Hero (three times) | One message per slide | Three slides, three dots |
| B | Hero › Title / Title heading level | Building on belief, H1 (slide 1); H2 on the others | One H1 per page | Headings in order |
| C | Hero › CTA | Explore AI services, Primary | One action per slide | One button per slide |

Author action: select the carousel, Add (+) › Hero; author each Hero. Expected preview: selecting a Hero shows its slide. Business rule: every block is one slide. Validation: the number of dots equals the number of blocks. Common mistake: hiding a slide with Hide block (it still counts as a slide and shows empty); resolution: delete or move it.

### Authoring Step 4: Preview, publish and verify

```text
[Screenshot Placeholder]

File name:
gen-carousel-authoring-step-4.png

Purpose:
The carousel in Preview with autoplay running and the published page at mobile width.

Annotations:
A = Pause / play button
B = Current dot
C = Next button
```

### Values to Enter

| Callout | Field | Value | Reason | Expected result |
| ------- | ----- | ----- | ------ | --------------- |
| A | Preview | On | Autoplay doesn't run in edit mode | Slides advance every 7 seconds |
| B | Publish | Page with assets | Live page | The carousel on aem.live |

Author action: switch to Preview, check autoplay and the controls, publish. Validation: pause stops the rotation; keyboard arrows on the controls change slides. Common mistake: judging autoplay in edit mode; resolution: test in Preview.

## Variations

Navigation values are defined in `blocks/gen-carousel/_gen-carousel.json` and read by `readNavigation` in `gen-carousel.js`.

### Manual (`manual`, default)

Purpose: visitor-controlled slides. Rendering: previous button, dots, next button; swipe / scroll with scroll snap; ArrowLeft / ArrowRight when focus is on the controls (focus then moves to the current dot). Previous / next wrap around. No autoplay. Accessibility: slide changes are announced politely (`aria-live="polite"`). Data layer: `cmp:click` `previous` / `next` / `button` (dots) and `cmp:show` per slide change.

```text
[Screenshot Placeholder]

File name:
gen-carousel-manual-mobile.png

Purpose:
A Manual carousel at 375px: previous, dots and next on one line below the slide.

Annotations:
A = Previous
B = Dots
C = Next
```

### Auto (`auto`)

Purpose: rotation without arrows. Rendering: pause / play button and dots only; the slides can't be swiped (`overflow-x: hidden`). Autoplay every interval; starts paused for reduced motion. Accessibility: the live region is off while playing. Data layer: `cmp:click` `pause` / `play`, `cmp:show` for every automatic change.

```text
[Screenshot Placeholder]

File name:
gen-carousel-auto-tablet.png

Purpose:
An Auto carousel at 768px: only the pause button and the dots below the slide.

Annotations:
A = Pause button
B = Dots
```

### Manual and Auto (`manual-auto`)

Purpose: rotation with full manual control. Rendering: pause / play, previous, dots, next; swipe enabled. A click on a control or dot restarts the interval.

### Sticky Scroll Teaser (Style `gen-carousel-sticky-scroll`, block class `sticky-scroll`)

Purpose: a scroll-told sequence of Teasers (or any allowed slides: Hero, Teaser, Video, Cards) that the visitor moves through by scrolling the page. Rendering on desktop (>= 1024px): the block holds a runway (`gen-carousel-runway`) as tall as the stage plus one step per slide (`--gen-carousel-step`, 60vh); the stage (slides and controls) is `position: sticky` below the header (`--nav-height`) at the viewport height less the header, or at the top of the viewport (`--gen-carousel-top: 0`) when the desktop header floats (`<html data-header-position-desktop="float">`, else `data-header-position="float"`; `utils/header-space.js`); the slide's block fills the slide (`flex: 1 1 auto; min-height: 0`: no Teaser Card 650px / Background 780px minimum); a Teaser Image & Text (`teaser-has-media`, not Background / Card) gets one `minmax(0, 1fr)` row for its image (with an `auto` row for the text with Image top / bottom) and its image `height: 100%; aspect-ratio: auto` (`object-fit: cover`), so its Image ratio (10:9 by default; Fixed height too) doesn't make it taller than the slide; invisible step markers (`gen-carousel-step`) are observed with an IntersectionObserver on the middle of the viewport, and the step crossing it is the current slide, forwards and backwards; after the last step the runway ends and the page scrolls on. Each slide keeps its block's layout (a one-column Cards block, a Video block with its text) and fills the stage. Navigation: the Navigation option still applies; the dots, previous / next and the arrow keys scroll the page to the middle of the slide's step (no wrap-around), so the scroll position, the dots and the slide never disagree; autoplay doesn't run while the scroll drives the slides (its pause / play button is hidden) and returns with the standard carousel. Fit check: while pinned, a `ResizeObserver` on the slides and their blocks (after layout: fonts, images, window, header space; never on scroll) compares each slide's `scrollHeight` with its `clientHeight` (`slidesFit`); a slide that would be cut off makes it the standard carousel until the window changes size, then it is pinned and measured again. Fallback: below 1024px, for `prefers-reduced-motion: reduce`, when a slide doesn't fit, in Universal Editor (the instrumented section or edit mode) and with Hide block it is the standard swipe carousel; resizing across 1024px or changing the motion setting switches live. Data layer: `cmp:show` for every slide reached by scrolling.

```text
[Screenshot Placeholder]

File name:
gen-carousel-sticky-scroll-desktop.png

Purpose:
A Sticky Scroll Teaser carousel at 1440px, pinned below the header on slide 3 of 5.

Annotations:
A = Pinned stage
B = Current dot (slide 3)
C = Previous / next
```

### Arrow navigation styles (`arrowNavigationStyle`)

Rendering per style (`ARROW_STYLES` in `gen-carousel-controls.js`; Manual modes only):

| Style | Class | Placement | Icons and look |
| ----- | ----- | --------- | -------------- |
| ‹ › Default (Overlay Circle Chevrons) | `arrows-default` | On the left and right edges of the slides, centred vertically (`gen-carousel-frame` > `gen-carousel-arrows-overlay`) | `chevron-left` / `chevron-right`, secondary icon buttons on a white circle |
| ‹ › Overlay Circle Chevrons (Arrow navigation style) | `arrows-overlay-circle` | On the left and right edges of the slides, `top: 50%` / `translateY(-50%)`; previous / next stop at the first and last slide | `chevron-left` / `chevron-right`, primary: royal blue circle, white chevron; at the ends `aria-disabled`: 75% white circle, dark chevron |
| • • • None (Dots Only) | `arrows-none` | No arrows; the dots (and the arrow keys on them) navigate | — |
| ‹ • • • › Inline with Dots | `arrows-inline-dots` (also no value) | In the bar: pause / play, previous, dots, next | `chevron-left` / `chevron-right`, secondary |
| ← → Top-Right Header Arrows | `arrows-top-right` | Above the slides, right aligned (`gen-carousel-header`) | `arrow-left` / `arrow-right`, tertiary |
| ❮ ❯ Outside Edge Bold Chevrons | `arrows-outside` | In gutters outside the slide track (the frame is padded by the button size) | `chevron-bold-left` / `chevron-bold-right`, tertiary, larger icon |
| ◁ ▷ Minimal Outline Triangles | `arrows-triangle` | On the slide edges, like Default | `triangle-left` / `triangle-right`, tertiary on a white backing |
| 01 / 05 Counter with Arrows (Arrow navigation style) | `arrows-counter` | A see-through bar inside the bottom of the slides: the counter on the left, the arrows on the right, no dots; the slide's block keeps room for the bar at its bottom; previous / next stop at the first and last slide | `arrow-left` / `arrow-right` (24px) in 44px outline circles; white over a dark slide (Teaser Background, Card, Dark / Dark green / Navy, other blocks), the text colour (`--color-text-default`, light in the dark Section styles) over a light Teaser and `--color-text-neutral` over a Grey Teaser, from the current slide (`--gen-carousel-counter-color`); hover a 10% tint of that colour |
| ‹ › White Circle Arrows (hide at ends) | `arrows-white-circle` | On the left and right edges of the slides; no dots; the end arrow (`aria-disabled`) is hidden | `arrow-left` / `arrow-right` (24px) in 64px white circles; hover and keyboard focus: brand blue circle, white arrow, grows to 72px (scale 1.125; no transition with reduced motion) |
| ‹ › White Circle Arrows (on hover, hide at ends) | `arrows-white-circle` + `arrows-on-hover` | As White Circle Arrows; with a mouse shown only while the pointer is over the slides or focus is inside them | As White Circle Arrows (same hover) |

Every option reaches pages: `scripts.js` `buildCarouselSections` gives the block its class (Default: none, the arrows inline with the dots). The icons `chevron-bold-*` and `triangle-*` are in `icons/`.

Every style keeps the `gen-carousel-prev` / `gen-carousel-next` buttons, their labels, `aria-controls`, `data-cmp-interaction` and the ArrowLeft / ArrowRight keys (focus moves to the current dot when the focused control is in the bar). With Sticky Scroll Teaser the arrows scroll the page to the slide, as the dots do.

### Single slide

With fewer than two slides there are no controls and no autoplay; the slide is marked active.

### Hero slides / Teaser slides

Each slide renders with its block's own design; slides fill the full width (`flex: 0 0 100%`) and their content stretches to the slide height so slides of different blocks line up. A Hero in the carousel's first section keeps its eager, high-priority image.

## Complete Authoring Example

Scenario: the home page opening rotation with three Heroes.

| Field | Example value | Guidance |
| ----- | ------------- | -------- |
| Navigation | Manual and Auto | Rotation with control |
| Accessible name | Highlights | Describes the slides |
| Autoplay interval (seconds) | 7 | At least 5 for reading |
| Slide 1 | Hero "Building on belief", H1, BG Color Dark blue, CTA "Explore AI services" | The most important message first (LCP) |
| Slide 2 | Hero, H2, CTA | One message |
| Slide 3 | Hero, H2, CTA | One message |
| Additional | — | Defaults |

Steps: add the Gen Carousel at the top of the page (Authoring Step 1), set the navigation (Step 2), add the three Heroes (Step 3), preview and publish (Step 4).

Expected output: slide 1 visible with pause, previous, three dots and next below it; slides advance every 7 seconds until the visitor hovers, focuses or pauses.

Responsive: slides are always one at a time and full width; the controls sit `--space-400` (1rem) below the slides at every width, 0.5rem apart (the design's CarouselNavigation, KB-D-087).

Accessibility: region named "Highlights", slides "1 of 3", pause control, keyboard on the controls, hidden slides inert.

Analytics / data layer: `gen-carousel-1` in the data layer with the Heroes as children; `cmp:show` for each slide change; `cmp:click` for the controls.

Personalization fallback: none; the slides render in authored order.

Pre-publish checklist:

- [ ] At least two slides; no slide hidden with Hide block.
- [ ] Only slide 1 has an H1 (the others H2), or the page has another single H1.
- [ ] Accessible name entered.
- [ ] Interval at least 5 seconds for Auto modes.
- [ ] Each slide has alt text and one clear CTA.
- [ ] Checked in Preview at desktop and mobile widths.

## Content and Asset Guidelines

- **Titles, descriptions, eyebrows, CTAs.** Follow the Hero / Teaser rules; one message and one primary CTA per slide; distinct CTAs across slides.
- **Images and alt text.** Per slide block; use the same aspect ratio on all slides so heights stay consistent; the first slide's image is the LCP candidate when the carousel opens the page.
- **Icons.** Controls use `icons/chevron-left.svg`, `chevron-right.svg`, `pause.svg`, `play.svg`.
- **Tags and metadata.** None.
- **Min / max items.** Controls need at least two slides; no verified technical maximum was identified.
- **Asset source.** The slides' own DAM assets.
- **Loading.** All slides are decorated with the section; their images follow the slide blocks' loading rules.
- **Missing-asset fallback.** A slide without content still counts as a slide (an empty slide and dot).

## Accessibility

- **Semantic HTML and roles.** The block is `role="region"` with `aria-roledescription` (placeholder `carouselRole`, "carousel") and an `aria-label` (Accessible name, else `carousel`); slides are `role="group"` with `aria-roledescription` (`slideRole`, "slide") and `aria-label` "{n} of {total}" (`slideOf`).
- **Headings.** From the slides; one H1 per page.
- **Keyboard.** The slide track is focusable (`tabindex="0"`) so arrow keys scroll it; on the controls ArrowLeft / ArrowRight change slides and move focus to the current dot; non-current slides are `inert` outside edit mode, so focus never lands in a hidden slide.
- **Focus.** Keyboard focus inside the carousel (`:focus-visible`, except on the pause / play button) pauses autoplay.
- **Accessible names.** Dots "Show slide {n} of {total}" (`showSlide`) with `aria-controls` and `aria-current`; previous / next (`previousSlide`, `nextSlide`); pause / play (`pauseSlides`, `playSlides`) with `aria-controls` on the track.
- **Announcements.** The track is `aria-live="polite"` when not playing and `off` while playing.
- **Reduced motion.** Autoplay starts paused, slide scrolling is instant, the dot transition is off. Scroll-driven cycling disables for `prefers-reduced-motion: reduce`.
- **Contrast.** Dots use `--color-border-neutral-tertiary` and the brand fill for the current one.
- **Hit area.** Dots are at least 1.5rem (`--space-600`).
- **Contrast.** Inactive dots are `--color-border-neutral-secondary` (#767676, 4.5:1 on white; was #b2b2b2, 2.1:1, below the 3:1 of WCAG 1.4.11), the current dot `--color-bg-brand` (KB-D-087).
- **Empty state.** A single slide has no controls.

Author responsibilities: Accessible name, at least 5 seconds for autoplay, alt texts and one H1 across slides, no hidden slides.

Developer responsibilities: keep the region / group roles, the pause control for Auto modes, `inert` on hidden slides, the controls-only arrow keys (widgets inside slides keep their keys) and the reduced-motion behavior.

| Key | Expected behavior |
| --- | ----------------- |
| Tab / Shift+Tab | Moves to the slide track, the current slide's links and the controls (hidden slides are skipped) |
| ArrowLeft / ArrowRight (focus on the controls, Manual modes) | Previous / next slide; focus moves to the current dot |
| ArrowLeft / ArrowRight (focus on the track) | Scroll the track; the slide mostly in view becomes current |
| Enter / Space | Activates the focused pause / play, previous, next or dot button |

## Data Layer and Analytics

- **Component.** The synthetic block is in the data layer as `tcs-corp/components/gen-carousel`, id = Anchor ID else `gen-carousel-{n}`; the slide blocks get the carousel as `parentId`.
- **Item positions.** Slides carry `data-cmp-id` (`gen-carousel-{n}-slide-{i}`); `cmp:show` carries the 1-based `position`.
- **Impression / slide view.** `gen-carousel.js` pushes `cmp:show` (`pushComponentEvent`) at every change of slide (buttons, dots, keys, swipe, autoplay, editor selection), not for the first slide on load.
- **Interactions.** Captured centrally: `data-cmp-interaction` `previous`, `next`, and `pause` / `play` (the action the click takes); dots have none (`button`).

| Trigger | Data-layer event | Required properties | Analytics behavior |
| ------- | ---------------- | ------------------- | ------------------ |
| Block decorated | component entry | `@type`, `parentId`, `dc:title` | State |
| Slide change | `cmp:show` | `path: component.gen-carousel-{n}-slide-{i}`, `position` | Slide view (also automatic changes) |
| Previous / next click | `cmp:click` | `interaction: previous` / `next`, `dc:title` (button label), `breakpoint` | Navigation use |
| Pause / play click | `cmp:click` | `interaction: pause` / `play`, `dc:title` | Autoplay control |
| Dot click | `cmp:click` | `interaction: button`, `dc:title` "Show slide {n} of {total}" | Navigation use |
| CTA click in a slide | `cmp:click` | as the slide block (Hero / Teaser) | Attributed to the slide block |

The intended path is Adobe Client Data Layer → Adobe Data Collection (Tags) → AEP Web SDK → Edge Network → Analytics / CJA, but Tags and the Web SDK aren't configured yet (blocked: measurement plan). No consent mechanism is implemented.

## Personalization

This block does not currently expose verified personalization behavior. There is no Adobe Target or Adobe Journey Optimizer integration in the repository; the slides render in authored order for every visitor.

## Responsive Behavior

| Viewport | Layout | Image behavior | Interaction behavior |
| -------- | ------ | -------------- | -------------------- |
| All widths | One full-width slide at a time; controls centred, wrapping, 0.5rem apart, `--space-400` (1rem) below the slides (design CarouselNavigation, KB-D-087) | As the slide block (e.g. Hero mobile crop) | Swipe with scroll snap (not in Auto); controls and dots |
| All widths, arrow styles | Default, Overlay Circle Chevrons and Triangles on the slide edges (`--space-300` inset, `--space-600` from 641px); Outside gutters of the button size (plus `--space-400` from 641px); Top-Right arrows above the slides | As the slide block | Arrows, dots and swipe as the Navigation mode allows |
| >= 1024px, Sticky Scroll Teaser | The stage pinned below the header at the viewport height less the header; slides fill it above the controls | As the slide block | Page scroll moves through the slides (60vh each), forwards and backwards, then releases; controls scroll the page to the slide |

## For Developers

<!-- BEGIN GENERATED: files (npm run build:docs) -->

```text
blocks/gen-carousel/
├── README.md
├── _gen-carousel.json
├── gen-carousel-controls.js
├── gen-carousel-intro.js
├── gen-carousel-scroll.js
├── gen-carousel.css
└── gen-carousel.js
```

| Decorator/Utility | Purpose | Execution or dependency point |
| ----------------- | ------- | ----------------------------- |
| [`utils/links.js`](../../utils/links.js) | `NEW_WINDOW`, `linkOf`, `linkPathsOf` (the paths of a page property, one or many), `readLinkItems` (CTA lists with Link Type and the items' other select values), `readLinkRows` (the same from link item rows, e.g. Hero CT | `gen-carousel-intro.js`: { isSafeUrl } |
| [`utils/site.js`](../../utils/site.js) | `LOCALES`, `DEFAULT_LOCALE`, `getLocale`, `indexRoot`, `REVIEW_ROOTS` and `REVIEW_SHEETS` (the three review roots, KB-D-068: /language-master/en for testing, /language-masters/en the language master, /design-block-master | `gen-carousel-intro.js`: { toPublishedPath } |
| [`decorators/button-decorator.js`](../../decorators/button-decorator.js) | `decorateButton` (option `newTabHint`: a link opening a new tab says so; option `leadingIcon`: a decorative 16px icon before the label, from `/icons/<name>-16.svg`; type `outline`: the pill outline CTA styled in `styles/ | `gen-carousel.js`: { createButton, decorateButton } |
| [`decorators/icon-button-decorator.js`](../../decorators/icon-button-decorator.js) | `createIconButton` | `gen-carousel.js`: { createIconButton } |
| [`utils/analytics.js`](../../utils/analytics.js) | `pushToDataLayer`, `pushComponents`, `pushComponentEvent` (Adobe Client Data Layer, Core Components schema; never throws); since KB-D-074 `pushDataLayerEvent`, `createDataLayerEvent`, `generateEventId`, `sanitizeDataLaye | `gen-carousel.js`: { pushComponentEvent } |
| [`utils/environment.js`](../../utils/environment.js) | `prefersReducedMotion`, `scrollBehavior`, `isEditing`, `isInEditor`, `isAuthor` (the page is rendered by AEM author, which has no query index) | `gen-carousel.js`: { isAuthor, isEditing, prefersReducedMotion, scrollBehavior, } |
| [`utils/links.js`](../../utils/links.js) | `NEW_WINDOW`, `linkOf`, `linkPathsOf` (the paths of a page property, one or many), `readLinkItems` (CTA lists with Link Type and the items' other select values), `readLinkRows` (the same from link item rows, e.g. Hero CT | `gen-carousel.js`: { isSafeUrl } |
| [`utils/media.js`](../../utils/media.js) | `isYoutube`, `isVimeo`, `isAnimation`, `isVideoFile` (a video file URL: .mp4, .webm, .ogv, .mov, .m4v), `youtubeEmbedUrl`, `vimeoEmbedUrl`, `videoType`, `deliveryAsset` (reads a Dynamic Media with OpenAPI delivery URL of | `gen-carousel.js`: { pauseMedia } |
| [`utils/viewport.js`](../../utils/viewport.js) | `onVisible` (once), `watchVisibility` (on / off screen), `currentBreakpoint` (mobile / tablet / desktop), `sectionProgress` (a section's progress through the viewport: -1 entering from the bottom, 0 centred, 1 leaving th | `gen-carousel.js`: { watchVisibility } |
| [`utils/ids.js`](../../utils/ids.js) | `nextInstance`, `uniqueId`, `createIdFactory` (unique ids per block instance), `availableId` (an authored id kept, suffixed -2, -3, ... only when taken) | `gen-carousel.js`: { uniqueId } |
| [`utils/placeholders.js`](../../utils/placeholders.js) | `getPlaceholders`, `loadPlaceholders`, `fillPlaceholder` (UI text from the locale's placeholders, with English fallbacks) | `gen-carousel.js`: { getPlaceholders } |

<!-- END GENERATED: files -->

**Responsibilities.** `scripts/scripts.js` `buildCarouselSections` (during `decorateMain`): for each `.section.gen-carousel-section` without a `.gen-carousel-wrapper`, create `div.gen-carousel`, add the Navigation class, `data-interval` and `aria-label` from the section's data attributes, apply the Additional tab (`applySectionBlockOptions`) and `wrapSectionContent` (decorate the empty block, then decorate and append the section's wrappers, except `.section-background`). `gen-carousel.js` builds the slides and controls; `gen-carousel.css` the scroll-snap track, slide sizing, controls and dots.

**Input DOM.** The section, with `data-carouselnavigation`, `data-carouselinterval`, `data-carouselarialabel` and `data-container*`, holding block wrappers (Hero, Teaser) and default-content wrappers; each wrapper becomes one child of the synthetic block, and so one slide.

**Rendered DOM.**

```html
<div class="gen-carousel manual-auto block" data-interval="7" role="region" aria-roledescription="carousel" aria-label="Highlights">
  <div class="gen-carousel-slides" id="gen-carousel-1-slides" tabindex="0" aria-live="off">
    <div class="gen-carousel-slide gen-carousel-slide-active" id="gen-carousel-1-slide-1" data-cmp-id="gen-carousel-1-slide-1" role="group" aria-roledescription="slide" aria-label="1 of 3"><div class="hero-wrapper">…</div></div>
    <div class="gen-carousel-slide" id="gen-carousel-1-slide-2" inert>…</div>
  </div>
  <div class="gen-carousel-controls">
    <button class="gen-carousel-toggle …" data-cmp-interaction="pause" aria-controls="gen-carousel-1-slides"></button>
    <button class="gen-carousel-prev …" data-cmp-interaction="previous"></button>
    <ul class="gen-carousel-dots"><li><button class="gen-carousel-dot" aria-controls="gen-carousel-1-slide-1" aria-current="true"></button></li></ul>
    <button class="gen-carousel-next …" data-cmp-interaction="next"></button>
  </div>
</div>
```

**Decoration flow.** Await placeholders → set the region roles and label → wrap each child in a slide → if fewer than two slides, mark the first active and stop → build the controls for the navigation mode → `IntersectionObserver` on the slides (root the track, threshold 0.6) sets the current slide on swipe / scroll → `watchVisibility` (threshold 0.25) pauses off screen → pointer, focus, `visibilitychange` listeners → Sticky Scroll Teaser only (`sticky-scroll`): wrap the stage and one step per slide in the runway, observe the steps (`rootMargin: -50% 0px -50% 0px`) and switch the scroll-driven mode on or off with `scrollDrivenAllowed` (`gen-carousel-scroll.js`) on load, on `(width >= 1024px)` and reduced-motion changes and on `<html>` class changes (the editor's edit mode) → `aue:ui-select` listener → `setCurrent(0)` and `schedule()`.

**Events and async behavior.** Autoplay uses one `setTimeout` per interval; it doesn't run in edit mode (`isEditing()`), off screen, in a hidden browser tab, while hovered or keyboard-focused, or once the block is disconnected. A Sticky Scroll Teaser carousel is never measured while the page scrolls: the step observer reports the step under the middle of the viewport; only a control click reads the runway's position to scroll the page to the slide (`slideScrollTop`); quick repeated clicks count from the slide being scrolled to. A navigation suppresses the `cmp:show` of slides passed on the way for 1 second. `aue:ui-select` (Universal Editor) scrolls to the slide holding the selected component.

**CSS classes and states.** Navigation modes add their class: `manual`, `auto`, or `manual-auto`. The active slide gets `gen-carousel-slide-active`; inactive slides are `inert` outside edit mode. The Style Sticky Scroll Teaser adds `sticky-scroll` (from `scripts.js`) and, while the scroll drives the slides, `gen-carousel-scroll-driven` (all its CSS is inside `@media (width >= 1024px)`); its DOM adds `gen-carousel-runway` around `gen-carousel-stage` and the `gen-carousel-step` markers (`aria-hidden`, `--gen-carousel-step-index`). Every carousel has the `gen-carousel-stage` wrapper around the slides and controls.

**Error handling.** No console output of its own; missing placeholders fall back to English.

**Exported functions.** Only the default `decorate`; `gen-carousel-controls.js` exports the pure arrow and bar rules (`ARROW_STYLES`, `LEGACY_ARROW_STYLE`, `readArrowStyle`, `controlsLayout`), unit tested in `test/gen-carousel/gen-carousel-controls.test.mjs`; `gen-carousel-scroll.js` exports the pure Sticky Scroll Teaser rules (`STICKY_SCROLL_SECTION`, `STICKY_SCROLL`, `STICKY_SCROLL_MEDIA`, `scrollDrivenAllowed`, `slidesFit`, `stepIndex`, `slideScrollTop`), unit tested in `test/gen-carousel/gen-carousel-scroll.test.mjs`. Inactive slides' media is paused with `pauseMedia` (`utils/media.js`, shared with Tabs).

**Parent / child contracts.** Slides are any wrapper of the section; the carousel never reads slide markup. Section-level CSS hides the whole section when the carousel has `hideblock`. Keep the `gen-carousel-section` and `gen-carousel-sticky-scroll` style values and the `gen-carousel-wrapper` check (re-rendered sections aren't wrapped twice).

**Data-layer hooks.** `data-cmp-id` on slides, `data-cmp-interaction` on the controls, `pushComponentEvent('cmp:show', …)`.

## Extending the Block

1. **Add a section field** in `_gen-carousel.json` (it arrives as a section data attribute, not as a class: sections don't get `classes_*` delivered), read it in `buildCarouselSections` and pass it to the block (class or data attribute); run `npm run build:json` and `npm run lint`.
2. **Add a navigation mode** to the Navigation options and `NAVIGATION_MODES`, with its controls in `decorate` and its CSS under `.gen-carousel.<mode>`.
3. **Allow another slide block** by adding it to the `gen-carousel` filter in `_gen-carousel.json` (the carousel accepts any wrapper; check the block's layout at full slide width).
4. **Responsive and accessibility.** Keep one slide per view, the pause control for any autoplay, `inert` hidden slides and the controls-only arrow keys.
5. **Data layer.** Describe new controls with `data-cmp-interaction`; keep `cmp:show` limited to real slide changes.
6. **Tests.** `test/motion/motion.test.mjs` checks that the container sections have no `classes_*` fields and that their animation fields are `container*`. Run `npm test`.
7. **Block library and docs.** Update the Gen Carousel library pages and this README, run `npm run build:docs`; `npm run build:modules` after changing imports.

## For Site Administrators

- **Availability.** Offered in the `main` filter (with Section, Tabs Container and Columns Container); allowed children Title Block, Text Block, Button Block (the header, before the first slide), Hero, Teaser, Video and Cards (`gen-carousel` filter).
- **Model governance.** `blocks/gen-carousel/_gen-carousel.json` (definition with the section resource type and template values, model, filter), aggregated by `npm run build:json`.
- **Publishing dependencies.** The slides' DAM assets (non-image assets such as Lottie JSON must be published themselves); the locale's placeholders.
- **Localization.** Slides authored per locale; control labels and role descriptions from the placeholders (keep the `{n}` and `{total}` variables).

| Dependency | Purpose | Location | Impact if unavailable |
| ---------- | ------- | -------- | --------------------- |
| `scripts/scripts.js` `buildCarouselSections` | Builds the synthetic block | `scripts/scripts.js` | Slides stacked, no carousel |
| Placeholders `carouselRole`, `carousel`, `slideRole`, `slideOf`, `showSlide`, `pauseSlides`, `playSlides`, `previousSlide`, `nextSlide` | Roles and labels | `/{locale}/placeholders.json` | English fallbacks |
| Hero / Teaser blocks | Slides | `blocks/hero`, `blocks/teaser` | Empty slides |
| Icons | Control icons | `icons/chevron-left.svg`, `chevron-right.svg`, `pause.svg`, `play.svg` | Icons missing |

## For Architects

- **Role.** A section container that turns its blocks into slides; often the opening section of Home.
- **Content model.** Section resource type with a model (Content, Additional) and a filter of Hero / Teaser; options delivered as section data attributes.
- **Rendering and data source.** Synthetic block built client-side in `decorateMain`; authored content only.
- **Container / child model.** Child of `main`; parent of Hero and Teaser blocks, which decorate themselves.
- **Dependencies.** Button and icon-button decorators; analytics, environment, viewport, ids and placeholders utils; `scripts/scripts.js` section helpers.
- **Data layer / Web SDK / Target.** `cmp:show` per slide and `cmp:click` per control; no Web SDK or Target.
- **Consent and identity.** None handled.
- **Caching.** Page HTML on the Edge Delivery CDN; placeholders loaded once per page.
- **Performance.** No requests besides placeholders; timers stop when not needed; observers per carousel.
- **Security.** No external content; no URL handling of its own.
- **Scalability.** Several carousels per page get unique ids (`uniqueId`).

```mermaid
graph LR
  Section[Gen Carousel section HTML] --> Build[scripts/scripts.js buildCarouselSections]
  Build --> Opts[applySectionBlockOptions]
  Build --> Wrap[wrapSectionContent]
  Wrap --> GC[blocks/gen-carousel/gen-carousel.js]
  Wrap --> Slides[Hero and Teaser blocks]
  GC --> Icon[decorators/icon-button-decorator.js]
  GC --> Btn[decorators/button-decorator.js]
  GC --> Utils[utils: analytics, environment, viewport, ids, placeholders]
  Utils --> Placeholders[placeholders.json]
  Utils --> ACDL[window.adobeDataLayer]
```

## For QA and Support Teams

| Test ID | Scenario | Configuration | Expected result |
| ------- | -------- | ------------- | --------------- |
| GEN-CAROUSEL-QA-01 | Manual | Three Heroes, Navigation Manual | Previous, three dots, next; no pause button; swipe works |
| GEN-CAROUSEL-QA-02 | Auto | Navigation Auto, interval 5 | Pause button and dots only; slides advance every 5 s; no swipe |
| GEN-CAROUSEL-QA-03 | Manual and Auto | Interval 7 | All controls; advance every 7 s; control click restarts the interval |
| GEN-CAROUSEL-QA-04 | Single slide | One Hero | No controls, no autoplay |
| GEN-CAROUSEL-QA-05 | Teaser slides | Three Teasers | Teasers at full slide width, same height |
| GEN-CAROUSEL-QA-06 | Interval limits | `data-interval` 1 / missing | 2 s / 5 s |
| GEN-CAROUSEL-QA-07 | Autoplay pauses | Hover, keyboard focus, scroll away, hidden browser tab | Rotation stops; resumes after |
| GEN-CAROUSEL-QA-08 | Reduced motion | OS reduced motion on, Auto | Starts paused ("Play slides"); instant scrolling |
| GEN-CAROUSEL-QA-09 | Keyboard | Tab to the controls, ArrowLeft / ArrowRight | Slide changes; focus on the current dot; hidden slides not focusable |
| GEN-CAROUSEL-QA-10 | Screen reader | Accessible name "Highlights" | Region named "Highlights" with role description "carousel"; slides named "1 of 3" with role description "slide" |
| GEN-CAROUSEL-QA-11 | Editor | Universal Editor edit mode, select slide 2's block | Slide 2 shown; no autoplay; all slides editable |
| GEN-CAROUSEL-QA-12 | Data layer | Next, dot, pause; let autoplay run | `cmp:click` `next` / `button` / `pause`; `cmp:show` with position per change, none on load |
| GEN-CAROUSEL-QA-13 | Additional tab | containerHide on; containerAnimation Fade up | Whole section hidden on the page; the carousel fades up once |
| GEN-CAROUSEL-QA-14 | Multiple instances | Two carousels on a page | Ids `gen-carousel-1`, `gen-carousel-2`; independent controls |
| GEN-CAROUSEL-QA-15 | Viewports | 375, 768, 1440px | One slide per view, controls wrap, no horizontal page overflow |
| GEN-CAROUSEL-QA-16 | Existing content | Carousel authored before the Accessible name field | Region named "Carousel" |
| GEN-CAROUSEL-QA-17 | Sticky Scroll Teaser, desktop | Style Sticky Scroll Teaser, five Teasers, 1440px | Pinned below the header; scrolling down shows slides 1 to 5 in order, then the page scrolls on; scrolling up goes back 5 to 1 |
| GEN-CAROUSEL-QA-18 | Sticky Scroll Teaser, controls | As QA-17, Manual; dot 4, previous, next twice quickly, ArrowLeft on the controls | The page scrolls to the slide each time; dots and slide match; two quick clicks move two slides; no wrap at the ends |
| GEN-CAROUSEL-QA-19 | Sticky Scroll Teaser, fallbacks | 900px and 375px; reduced motion; Universal Editor; Hide block | Standard swipe carousel, not pinned; switches live when resized across 1200px |
| GEN-CAROUSEL-QA-20 | Sticky Scroll Teaser, Auto | Navigation Auto at 1440px, then 900px | No autoplay and no pause button while pinned; autoplay and the button at 900px |
| GEN-CAROUSEL-QA-22 | Arrow styles | Manual, each Arrow navigation style | Arrows where the style says; previous / next change the slide and wrap; None shows dots only |
| GEN-CAROUSEL-QA-27 | Arrow navigation style | Navigation arrow style Outside; Arrow navigation style Default, then Overlay Circle Chevrons | Default: outside chevrons; Overlay Circle Chevrons: blue circles on the edges, previous greyed out on slide 1, next on the last slide; clicks there do nothing; dots and pause stay |
| GEN-CAROUSEL-QA-28 | Header | Title "Feature card carousel" (H2), Description, CTA link + CTA text "View all", CTA style Text link; then Primary, Secondary | Title and description on the left, CTA on the right in line with the title; stacked at 375px; the region is named by the title |
| GEN-CAROUSEL-QA-29 | No header | None of the header fields | No header; the carousel renders as before |
| GEN-CAROUSEL-QA-23 | Removed bar position | A carousel authored with Pagination & pause bar position Top | Bar below the slides (the value is ignored) |
| GEN-CAROUSEL-QA-25 | Existing carousels | A carousel authored before the two fields | Arrows inline with the dots, bar below: unchanged |
| GEN-CAROUSEL-QA-26 | Arrows on images | Default and Triangles over a dark image | Arrows readable (white backing) |
| GEN-CAROUSEL-QA-21 | Default unchanged | Style Default next to a Sticky Scroll Teaser | The Default carousel is never pinned and keeps its autoplay and controls |
| GEN-CAROUSEL-QA-30 | Sticky Scroll Teaser, header | Header position desktop Float, then Sticky; 1920 × 950 | Float: the slides are pinned at the top of the window (no white strip above them); Sticky: pinned below the header, nothing under it |
| GEN-CAROUSEL-QA-31 | Sticky Scroll Teaser, fit | Background / Card Teasers at 1920 × 950, 1366 × 768 and 1280 × 650; then one slide with a very long title at 1366 × 768, resized to 1920 × 1080 | Each Teaser fills the pinned slide, its CTA and corners visible; with the long title at 1366 × 768 the standard carousel (not pinned, nothing cut off); pinned again at 1920 × 1080 |
| GEN-CAROUSEL-QA-33 | Sticky Scroll Teaser, Image & Text | Teasers Image & Text: image left, right, top, bottom; Image ratio Portrait with Padding top / bottom Space 3000; Fixed height; 1920 × 950, 1913 × 840, 1536 × 730, 1280 × 650; mouse wheel through the carousel | Pinned at every size; scrolling shows every slide in order; each image fills its column at the slide's height (cropped), nothing cut off |
| GEN-CAROUSEL-QA-32 | Counter with Arrows, light Teaser | Arrow navigation style Counter with Arrows; a dark Background Teaser and a white Teaser | "01 / 05" and the arrows white over the dark slide, dark over the white one; the CTA above the bar |

## Troubleshooting

| Symptom | Likely cause | Diagnostic steps | Resolution | Verification |
| ------- | ------------ | ---------------- | ---------- | ------------ |
| Slides stacked, no carousel | Section isn't a Gen Carousel (no `gen-carousel-section`) or a script error | Look for `div.gen-carousel-wrapper`; console | Use the Gen Carousel component and move the blocks into it | One slide with controls |
| No controls | Only one slide | Count the blocks | Add slides or use the Hero alone | Controls from two slides |
| Autoplay doesn't run | Navigation Manual; paused; reduced motion; hovered; focus inside; off screen; edit mode | Block class and pause / play label; OS setting; test in Preview | Set Auto or Manual and Auto; select Play | Slides advance |
| Interval differs | Missing / invalid value (5 s) or below 2 (2 s); interaction restarts it | `data-interval` on the block | Enter 2–30 and publish | Interval matches |
| Swipe doesn't work | Navigation Auto (by design) | `auto` class | Use Manual and Auto | Swipe changes slide |
| Empty slide / dot | A slide with Hide block or no content | Check each slide's Additional tab | Delete or move the block | Every dot shows content |
| Many `cmp:show` events | Autoplay changes count as slide views | Inspect `window.adobeDataLayer` | Define the slide view in the measurement plan | Reports match the definition |

Evidence to collect (no secrets): URL, viewport, the section's data attributes, the block's classes and `data-interval`, console errors, the data-layer events.

## Performance Considerations

- **Initialization.** Built with its section; when it opens the page, the first slide's image is the LCP candidate. `decorate` awaits the placeholders.
- **Requests.** None besides placeholders and icons.
- **DOM size.** One wrapper per slide plus the controls (one dot per slide).
- **Listeners / observers.** One IntersectionObserver for the slides, one for the block's visibility, pointer / focus / keydown listeners on the block, a `visibilitychange` listener on the document; one autoplay timeout at a time.
- **Layout shift.** All slides are in the DOM from the start; the controls are added below the track during decoration.
- **High-cost configurations.** Many heavy slides (each slide's block is decorated with the section).

## Security and Privacy

- No external content, URLs or query strings are read by the carousel; slide content is the authored blocks.
- The data layer receives slide ids, positions and control labels only.

## Known Limitations

| Limitation | Impact | Workaround | Planned correction |
| ---------- | ------ | ---------- | ------------------ |
| Autoplay pushes `cmp:show` at every automatic change | Slide views inflated in analytics | Filter in the measurement plan | Not recorded (analytics owner to be confirmed) |
| A hidden or empty slide still counts as a slide | Empty slide and dot | Delete or move the block | Not planned |
| Auto-only carousels can't be swiped | No touch navigation besides the dots | Use Manual and Auto | Not planned (by design) |
| Sticky Scroll Teaser: a slide taller than the viewport less the header doesn't pin | On short desktop screens a carousel with a long slide is the standard carousel (nothing is cut off) | Keep each slide to one screen (one message, one CTA) | Not planned (by design: the fit check) |
| Arrows on the slides (Default, Triangles) cover part of the slide's content at the edges | Text near the left / right edge of a slide may sit under an arrow | Use Outside Edge Bold Chevrons, Top-Right or Inline with Dots for slides with content at the edges | Not planned |
| Carousels authored before the arrow field show Default in the dialog | The dialog doesn't match the inline arrows until a style is chosen | Choose a style explicitly | Not planned |
| Sticky Scroll Teaser doesn't play in Universal Editor (also in Preview) | Authors can't see the effect in the editor | Check it on aem.page at 1024px or wider | Not planned (by design: slides stay editable) |

| Counter with Arrows over a slide whose top and bottom differ (a light Teaser with a dark image at the bottom) | The counter colour follows the Teaser's layout, not the image under the bar | Use a Background or Card Teaser for photo slides | Not planned |

## Related Documentation

- [Blocks documentation](../README.md)
- [Hero](../hero/README.md), [Teaser](../teaser/README.md), [Tabs](../tabs/README.md), [Columns Container](../columns-container/README.md), [List](../list/README.md), [Cards](../cards/README.md)
- Model: [`_gen-carousel.json`](./_gen-carousel.json)
- Section builder: [`scripts/scripts.js`](../../scripts/scripts.js)
- Tests: [`test/motion/motion.test.mjs`](../../test/motion/motion.test.mjs), [`test/gen-carousel/gen-carousel-scroll.test.mjs`](../../test/gen-carousel/gen-carousel-scroll.test.mjs), [`test/gen-carousel/gen-carousel-controls.test.mjs`](../../test/gen-carousel/gen-carousel-controls.test.mjs)
- [Handover 6.24 Gen Carousel Block](https://github.com/sradha-tcs/tcs-corp-delivery/blob/main/archive/docs-before-role-docs-2026-11-08/docs/handover/TCS-CORP-HANDOVER.md)

<!-- BEGIN GENERATED: usage (npm run build:docs) -->

Pages of the block library package 1.0.14 (design and block master, `/content/tcs-corp/design-block-master/en`, KB-D-068) that contain the block, 5 instance(s) in total:
- Block library: `block-library/gen-carousel/auto`, `block-library/gen-carousel/hero-slides`, `block-library/gen-carousel/manual-and-auto`, `block-library/gen-carousel/single-slide`, `block-library/gen-carousel/teaser-slides`

Project-wide standards: [knowledge base](../../docs/handover/knowledge-base/README.md) ([block governance](../../docs/handover/knowledge-base/blocks.md)).

<!-- END GENERATED: usage -->

## Change History

| Version | Change | Source | Date |
| ------- | ------ | ------ | ---- |
| — | Authored header: Title, Text and Button Blocks before the first slide are the header (heading, text and link in the delivered HTML for crawlers); the header fields stay the fallback (AI crawlability audit B.12) | Requested change | 15 December 2026 |
| Not recorded | README generated from verified implementation and approved handover documentation | Repository review | Not recorded |
| Handover 2.30 | The Additional tab fields are `container*` (AEM doesn't deliver a section's `classes_*`), applied to the carousel block | docs/handover revision history | 20 October 2026 |
| Handover 2.31 | Container sections' Additional tab verified on aem.live (`data-containeranimation`, `data-containeranimationspeed`) | docs/handover revision history | 20 October 2026 |
| — | Controls 1rem below the slides at every width and 0.5rem apart (design CarouselNavigation); inactive dots #767676 for 3:1 non-text contrast | KB-D-087 | 1 December 2026 |
| Not recorded | White Circle Arrows (both options): 64px circles, 72px on hover / focus (scale 1.125); arrows 24px | Branch feature/carousel | 10 December 2026 |
| Not recorded | White Circle Arrows (both options): 72px circles with 24px arrows, hover / focus brand blue with a white arrow and 110% scale; 01 / 05 Counter with Arrows: 44px circles with 24px arrows (bar height follows) | Branch feature/carousel | 10 December 2026 |
| Not recorded | Every Arrow navigation style option wired (Overlay Circle Chevrons, Inline with Dots, Top-Right Header Arrows, Outside Edge Bold Chevrons, None, Minimal Outline Triangles); icons chevron-bold-* and triangle-* added | Branch feature/carousel | 10 December 2026 |
| Not recorded | Navigation arrow style (`arrowStyle`) merged into Arrow navigation style: the field is out of the dialog, its None and Minimal Outline Triangles options are in Arrow navigation style, an old value is read as a fallback | Branch feature/carousel | 10 December 2026 |
| Not recorded | Navigation arrow style (`arrowStyle`, six styles) and Pagination & pause bar position (`controlsPosition`, four positions) below Navigation; carousels authored before keep inline arrows and the bar below | sradha-tcs PR #305 | 3 December 2026 |
| Not recorded | Pagination & pause bar position removed (the bar is below the slides again); Arrow navigation style (`arrowNavigationStyle`: Default, Overlay Circle Chevrons, Inline with Dots, Top-Right Header Arrows, Outside Edge Bold Chevrons) below Navigation arrow style | sradha-tcs PR #305 | 3 December 2026 |
| Not recorded | Style Sticky Scroll Teaser (`gen-carousel-sticky-scroll`): desktop scroll-driven slides in a pinned stage, opt-in; the scroll lock of 3 December 2026 (every carousel) now applies only to this Style; Default unchanged | sradha-tcs PR #305 | 3 December 2026 |
| Not recorded | Ported from sradha-tcs PR #305 onto the design system: the arrow styles from 641px and the Sticky Scroll Teaser from 1024px (were 600 / 1200px); the controls stay 1rem below the slides | feature/block-changes | 4 December 2026 |
| Not recorded | Navigation arrow style (`arrowStyle`, six styles) and Pagination & pause bar position (`controlsPosition`, four positions) below Navigation; carousels authored before keep inline arrows and the bar below | Branch Priya | 3 December 2026 |
| Not recorded | Header above the slides: Title, Heading type (`headingLevel`), Description, CTA link, CTA text (`ctaLabel`), CTA style at the top of the Content tab (KB-D-094) | Branch Priya | 4 December 2026 |
| Not recorded | Pagination & pause bar position removed (the bar is below the slides again); Arrow navigation style (`arrowNavigationStyle`: Default, Overlay Circle Chevrons, Inline with Dots, Top-Right Header Arrows, Outside Edge Bold Chevrons) below Navigation arrow style | Branch Priya | 3 December 2026 |
| Not recorded | Style Sticky Scroll Teaser (`gen-carousel-sticky-scroll`): desktop scroll-driven slides in a pinned stage, opt-in; the scroll lock of 3 December 2026 (every carousel) now applies only to this Style; Default unchanged | Branch Priya (local, not committed) | 3 December 2026 |
| Not recorded | Fix: Style Sticky Scroll Teaser had no effect: `scripts.js` `buildCarouselSections` turned only `gen-carousel-section` sections into carousels and never gave the block `sticky-scroll`. It now accepts both Style classes and adds `sticky-scroll` for Sticky Scroll Teaser; Default unchanged. Unit tests for the scroll rules and the Style wiring (`test/gen-carousel/gen-carousel-scroll.test.mjs`) | Branch feature/sravan | 4 December 2026 |
| Not recorded | Fix: Sticky Scroll Teaser pinned at the top of the window when the desktop header floats (was 124px below it: an empty strip); the slide's block fills the pinned slide (Teaser Card / Background minimum heights cut their bottom and CTA off on laptop screens); fit check (`slidesFit`): a slide that can't fit makes it the standard carousel at that window size. Counter with Arrows: the counter and arrows in the text colour over light Teasers (were white on white). Unit tests for the arrow rules (`gen-carousel-controls.test.mjs`) and the fit check | Branch feature/carousel | 9 December 2026 |
| Not recorded | Fix: Sticky Scroll Teaser didn't scroll with Teaser Image & Text slides: the image's ratio (10:9) made the Teaser taller than the pinned slide on most desktop screens, so the fit check made it the standard carousel. While pinned, the image fills its column at the slide's height (cropped) | Branch feature/carousel | 9 December 2026 |
