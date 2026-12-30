# Child Pages List

The child pages of a page as cards, for pages an Edge Function renders. A separate block next to the [List](../list/README.md): its authoring is the List's **Child pages** source, its cards are the List's cards (shared card list code and `styles/card-list.css`), and markup an Edge Function rendered (`data-edge-rendered="child-pages-list"`) is kept as delivered, so browsers and AI crawlers get the cards in the HTML.

| Attribute | Value |
| --- | --- |
| Block | `child-pages-list` (template name "Child Pages List") |
| Type | Independent (no child items) |
| Category | Listing |
| Status | Active (Proposed, KB-D-123) |
| Parent | Section, Columns Container column, Tabs Container tab (filters `section`, `columns-container`, `tabs`) |
| Related | [List](../list/README.md) (Child pages source), [Cards](../cards/README.md) |

## Overview

- **Purpose:** list the child pages of a page (or of the current page) as cards, with the List's card styles, layouts and options, and keep cards an Edge Function rendered into the page HTML.
- **When to use:** a hub page whose child pages should be listed, on a site where an Edge Function renders the cards for crawlers; also without an Edge Function (the cards are then rendered in the browser, as the List does).
- **When not to use:** a hand-picked set of pages or links (List with Fixed list, or Cards), pages by tag (List with Tagged pages).
- **Edge rendering:** with `data-edge-rendered="child-pages-list"` on the block the block's code fetches nothing (no query index, placeholders, redirects or taxonomy), shows no skeleton and replaces no element; it starts only the scroller (previous / next, indicator, drag, arrow keys) and the data layer state. Without it, the block renders in the browser with the List's Child pages logic.

## Visual Reference

<!-- BEGIN GENERATED: screenshots (npm run build:docs) -->

No handover screenshot of this block was identified.

Universal Editor dialogs (no screenshot exists yet; to be captured on AEM author):

```text
[Screenshot Placeholder]

File name:
child-pages-list-dialog-content-desktop.png

Purpose:
The Content tab of the Child Pages List properties in Universal Editor, with the fields of the table "Content tab — Child Pages List" in Authorable Fields below.

Annotations:
A = Title
B = Heading type
C = Description
D = CTA link
E = CTA text
F = CTA style
G = Accessible list label
H = Parent page
I = Use the current page when empty
J = Direct children only
```

```text
[Screenshot Placeholder]

File name:
child-pages-list-dialog-display-desktop.png

Purpose:
The Display tab of the Child Pages List properties in Universal Editor, with the fields of the table "Display tab — Child Pages List" in Authorable Fields below.

Annotations:
A = Display as teaser
B = Card style
C = Card colour
D = Image ratio
E = Panel height
F = Card hover effect
G = First card as feature
H = Show author on feature card
I = Links layout
J = Link items
```

```text
[Screenshot Placeholder]

File name:
child-pages-list-dialog-additional-desktop.png

Purpose:
The Additional tab of the Child Pages List properties in Universal Editor, with the fields of the table "Additional tab — Child Pages List" in Authorable Fields below.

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

The cards look as the List's Child pages cards (see the [List README](../list/README.md), Visual Reference).

## For Content Authors

Add **Child Pages List** to a section, a Columns Container column or a Tabs Container tab. On the **Content** tab choose the **Parent page** (or leave it empty with **Use the current page when empty** on), whether to list **Direct children only** or down to a **Child depth**, the order and the maximum. On the **Display** tab choose the card style, what each card shows and the layout per breakpoint (Grid, Horizontal scroll, Carousel). The cards show on the preview and published page: AEM author has no query index, so the editor shows a message instead.

## Authorable Fields

<!-- BEGIN GENERATED: fields (npm run build:docs) -->

### Child Pages List (`child-pages-list`)

Model `child-pages-list`; template name "Child Pages List" (the block class AEM renders); key-value block (one row per property).

Stored on a new component (definition template): `titleType` = `"h2"`, `orderBy` = `"manual"`, `sortOrder` = `"ascending"`, `maxItems` = `0`, `displayAsTeaser` = `true`, `cardStyle` = `"image"`, `imageRatio` = `"16-9"`, `panelHeight` = `"portrait"`, `linkItems` = `true`, `showImage` = `true`, `showEyebrow` = `true`, `showTags` = `true`, `showDescription` = `true`, `showDate` = `true`, `dateFormat` = `"dd-mmm-yy"`, `imageLoading` = `"lazy"`, `desktopMode` = `"grid"`, `desktopColumns` = `4`, `tabletMode` = `"grid"`, `tabletColumns` = `4`, `mobileMode` = `"grid"`, `mobileColumns` = `1`, `scrollSnap` = `true`, `emptyBehavior` = `"message"`, `analyticsEnabled` = `true`.

#### Content tab — Child Pages List

| Field label | Property | Type | Required | Default | Allowed values | Author guidance | Example |
| ----------- | -------- | ---- | -------- | ------- | -------------- | --------------- | ------- |
| Title | `title` | text | No | — | — | The heading of the cards, e.g. Related to Agentic AI. | — |
| Heading type | `titleType` | select | No | `h2` | H2 (`h2`), H3 (`h3`), H4 (`h4`), H5 (`h5`), H6 (`h6`) | Delivered with `title` (field collapse). | — |
| Description | `description` | richtext | No | — | — | — | — |
| CTA link | `link` | aem-content | No | — | — | — | — |
| CTA text | `linkText` | text | No | — | — | Delivered with `link` (field collapse). | — |
| CTA style | `linkType` | select | No | "" | Text link (""), Primary button (`primary`), Secondary button (`secondary`) | Delivered with `link` (field collapse). | — |
| Accessible list label | `listLabel` | text | No | — | — | Names the cards for screen readers when there is no title. | — |
| Parent page | `parentPath` | aem-content | No | — | — | — | — |
| Use the current page when empty | `parentUseCurrentPage` | boolean | No | `true` | on / off | — | — |
| Direct children only | `directChildrenOnly` | boolean | No | `true` | on / off | Off: pages down to the Child depth. | — |
| Child depth | `childDepth` | number | No | `2` | — | Levels below the parent page (1: its children). Shown when `directChildrenOnly` is `false`. | — |
| Order by | `orderBy` | select | No | `manual` | Manual (as authored; path order for pages) (`manual`), Title (`title`), Last modified (`lastModified`) | — | — |
| Sort order | `sortOrder` | select | No | `ascending` | Ascending (`ascending`), Descending (`descending`) | Shown when `orderBy` is not `manual`. | — |
| Maximum items | `maxItems` | number | No | `0` | — | 0: all of them. | — |

#### Display tab — Child Pages List

| Field label | Property | Type | Required | Default | Allowed values | Author guidance | Example |
| ----------- | -------- | ---- | -------- | ------- | -------------- | --------------- | ------- |
| Display as teaser | `displayAsTeaser` | boolean | No | `true` | on / off | Cards; off: a list of links (title rows). | — |
| Card style | `cardStyle` | select | No | `image` | Image card (`image`), Half image (`half-image`), Panel (`panel`), Report (`report`), Statistic (`stat`), Mixed (`mixed`) | A style here applies to every card (an item's own Card style still wins). Mixed: each card's own style, else (List) the page's card-style metadata, else Report content as report cards, cards without an image as panels, the others as image cards. Shown when `displayAsTeaser` is `true`. | — |
| Card colour | `cardTheme` | select | No | "" | Default for the style (""), Dark (`dark`), Navy (`navy`), Brand blue (`brand`), Light blue (`brand-light`), Light grey (`grey`), Mid grey (`mid-grey`), Grey gradient (`gradient`), Image background (`image`) | Panel, report and statistic cards (image cards keep their image). A colour here applies to every card (an item's own Card colour still wins). Default for the style: the card's own colour, else (List) the page's card-theme metadata, else the style's colour. Shown when `displayAsTeaser` is `true`. | — |
| Image ratio | `imageRatio` | select | No | `16-9` | 16:9 (`16-9`), 1:1 (`1-1`), 4:3 (`4-3`), 3:2 (`3-2`) | Shown when `displayAsTeaser` is `true`. | — |
| Panel height | `panelHeight` | select | No | `portrait` | Portrait (2:3) (`portrait`), Compact (`compact`), Content (`auto`) | Panel, report and statistic cards. Shown when `displayAsTeaser` is `true`. | — |
| Card hover effect | `hoverEffect` | select | No | `none` | None (`none`), Reveal on hover (`reveal`) | Panel cards only. Reveal on hover: the call to action (and on an Image background Card colour the description) appears when a visitor points at or tabs to the card; on touch screens and in the editor everything stays visible. A List Item can set its own. Shown when `displayAsTeaser` is `true`. | — |
| First card as feature | `featureFirst` | boolean | No | `false` | on / off | The first card as a large spotlight above the others. Shown when `displayAsTeaser` is `true`. | — |
| Show author on feature card | `featureShowAuthor` | boolean | No | `true` | on / off | The author of the feature card's page (photo, name and designation from the Authors sheet). Off: the feature card without its author; the other cards don't change. Shown when `displayAsTeaser` is `true` and `featureFirst` is `true`. | — |
| Links layout | `linksLayout` | select | No | "" | Rows (""), Cards (`cards`) | Rows (default): one link per line, as before. Cards: link cards (eyebrow, tag and date at the top, the title below, the arrow at the bottom right) in the List's columns per breakpoint. Shown when `displayAsTeaser` is `false`. | — |
| Link items | `linkItems` | boolean | No | `true` | on / off | — | — |
| Open links in a new tab | `openInNewTab` | boolean | No | `false` | on / off | The default for the items. | — |
| Show image | `showImage` | boolean | No | `true` | on / off | — | — |
| Show eyebrow | `showEyebrow` | boolean | No | `true` | on / off | — | — |
| Show tags | `showTags` | boolean | No | `true` | on / off | — | — |
| Show description | `showDescription` | boolean | No | `true` | on / off | On image cards and link rows; panel, report and statistic cards always show theirs. | — |
| Show date | `showDate` | boolean | No | `true` | on / off | — | — |
| Date format | `dateFormat` | select | No | `dd-mmm-yy` | 04 Sep 26 (`dd-mmm-yy`), 04-09-2026 (`dd-mm-yyyy`), 09-04-2026 (`mm-dd-yyyy`), Sep 4, 2026 (`mmm-d-yyyy`), 04/09/26 (`dd/mm/yy`), 4th September 2026 (`do-mmmm-yyyy`) | Shown when `showDate` is `true`. | — |
| Show content type | `showContentLabel` | boolean | No | `true` | on / off | Image cards: the content type of the card's page (e.g. Case Study): its content type tag below the image and its content-type label next to the date. Off: image cards without either (the other tags and the date stay); the page metadata and the other card styles don't change. Shown when `displayAsTeaser` is `true` and `cardStyle` is `image` or `cardStyle` is `mixed`. | — |
| Show call to action | `showCta` | boolean | No | `true` | on / off | Child pages with Card style Panel: the Explore call to action on every card. Not shown for other sources or card styles (their cards keep their call to action; Fixed list: each List Item's Show Action Label). Shown when `displayAsTeaser` is `true` and `cardStyle` is `panel`. | — |
| Image loading | `imageLoading` | select | No | `lazy` | Lazy (`lazy`), Eager (first screen) (`eager`) | — | — |
| Desktop display | `desktopMode` | select | No | `grid` | Grid (`grid`), Horizontal scroll (`horizontal-scroll`), Carousel (buttons on the cards) (`carousel`) | Grid, horizontal scroll or carousel on desktop (1024px and wider), independently of the other breakpoints. Carousel: Columns whole cards per view, with previous / next on the cards (on the image of image cards), grey at the first and last card. | — |
| Desktop columns | `desktopColumns` | number | No | `4` | — | Shown when `desktopMode` is `grid` or `desktopMode` is `carousel`. | — |
| Desktop gap (px) | `desktopGap` | number | No | `24` | — | Space between the cards. | — |
| Desktop items visible | `desktopVisible` | number | No | `4.2` | — | Cards in view, e.g. 4.2 shows 4 and a part of the next one. Shown when `desktopMode` is `horizontal-scroll`. | — |
| Desktop card width (px) | `desktopCardWidth` | number | No | `0` | — | A fixed card width (120 or more); 0 uses Items visible. Shown when `desktopMode` is `horizontal-scroll`. | — |
| Previous / next buttons on desktop | `desktopControls` | boolean | No | `false` | on / off | Shown when `desktopMode` is `horizontal-scroll`. | — |
| Scroll indicator on desktop | `desktopIndicator` | boolean | No | `false` | on / off | Shown when `desktopMode` is `horizontal-scroll`. | — |
| Tablet display | `tabletMode` | select | No | `grid` | Grid (`grid`), Horizontal scroll (`horizontal-scroll`), Carousel (buttons on the cards) (`carousel`) | Grid, horizontal scroll or carousel on tablet (641 to 1023px), independently of the other breakpoints. Carousel: Columns whole cards per view, with previous / next on the cards (on the image of image cards), grey at the first and last card. | — |
| Tablet columns | `tabletColumns` | number | No | `4` | — | Shown when `tabletMode` is `grid` or `tabletMode` is `carousel`. | — |
| Tablet gap (px) | `tabletGap` | number | No | `24` | — | Space between the cards. | — |
| Tablet items visible | `tabletVisible` | number | No | `3.3` | — | Cards in view, e.g. 4.2 shows 4 and a part of the next one. Shown when `tabletMode` is `horizontal-scroll`. | — |
| Tablet card width (px) | `tabletCardWidth` | number | No | `0` | — | A fixed card width (120 or more); 0 uses Items visible. Shown when `tabletMode` is `horizontal-scroll`. | — |
| Previous / next buttons on tablet | `tabletControls` | boolean | No | `false` | on / off | Shown when `tabletMode` is `horizontal-scroll`. | — |
| Scroll indicator on tablet | `tabletIndicator` | boolean | No | `false` | on / off | Shown when `tabletMode` is `horizontal-scroll`. | — |
| Mobile display | `mobileMode` | select | No | `grid` | Grid (`grid`), Horizontal scroll (`horizontal-scroll`), Carousel (buttons on the cards) (`carousel`) | Grid, horizontal scroll or carousel on mobile (up to 640px), independently of the other breakpoints. Carousel: Columns whole cards per view, with previous / next on the cards (on the image of image cards), grey at the first and last card. | — |
| Mobile columns | `mobileColumns` | number | No | `1` | — | Shown when `mobileMode` is `grid` or `mobileMode` is `carousel`. | — |
| Mobile gap (px) | `mobileGap` | number | No | `16` | — | Space between the cards. | — |
| Mobile items visible | `mobileVisible` | number | No | `1.2` | — | Cards in view, e.g. 4.2 shows 4 and a part of the next one. Shown when `mobileMode` is `horizontal-scroll`. | — |
| Mobile card width (px) | `mobileCardWidth` | number | No | `0` | — | A fixed card width (120 or more); 0 uses Items visible. Shown when `mobileMode` is `horizontal-scroll`. | — |
| Previous / next buttons on mobile | `mobileControls` | boolean | No | `false` | on / off | Shown when `mobileMode` is `horizontal-scroll`. | — |
| Scroll indicator on mobile | `mobileIndicator` | boolean | No | `true` | on / off | Shown when `mobileMode` is `horizontal-scroll`. | — |
| Equal card height | `equalHeight` | boolean | No | `false` | on / off | All rows as tall as the tallest card. | — |
| Stretch cards to row height | `stretchCards` | boolean | No | `true` | on / off | — | — |
| Scroll snap | `scrollSnap` | boolean | No | `true` | on / off | Shown when `desktopMode` is `horizontal-scroll` or `tabletMode` is `horizontal-scroll` or `mobileMode` is `horizontal-scroll` or `desktopMode` is `carousel` or `tabletMode` is `carousel` or `mobileMode` is `carousel`. | — |
| Snap alignment | `snapAlign` | select | No | `start` | Start (`start`), Center (`center`) | Shown when `scrollSnap` is `true` and `desktopMode` is `horizontal-scroll` or `tabletMode` is `horizontal-scroll` or `mobileMode` is `horizontal-scroll` or `desktopMode` is `carousel` or `tabletMode` is `carousel` or `mobileMode` is `carousel`. | — |
| Hide native scrollbar | `hideScrollbar` | boolean | No | `true` | on / off | Shown when `desktopMode` is `horizontal-scroll` or `tabletMode` is `horizontal-scroll` or `mobileMode` is `horizontal-scroll` or `desktopMode` is `carousel` or `tabletMode` is `carousel` or `mobileMode` is `carousel`. | — |
| Allow mouse drag | `mouseDrag` | boolean | No | `true` | on / off | Shown when `desktopMode` is `horizontal-scroll` or `tabletMode` is `horizontal-scroll` or `mobileMode` is `horizontal-scroll` or `desktopMode` is `carousel` or `tabletMode` is `carousel` or `mobileMode` is `carousel`. | — |
| Keyboard scrolling | `keyboardScrolling` | boolean | No | `true` | on / off | Arrow keys, Home and End when the list has focus. Shown when `desktopMode` is `horizontal-scroll` or `tabletMode` is `horizontal-scroll` or `mobileMode` is `horizontal-scroll` or `desktopMode` is `carousel` or `tabletMode` is `carousel` or `mobileMode` is `carousel`. | — |
| Scroll step | `scrollStep` | select | No | `one-card` | One card (`one-card`), Viewport (`viewport`) | Shown when `desktopMode` is `horizontal-scroll` or `tabletMode` is `horizontal-scroll` or `mobileMode` is `horizontal-scroll` or `desktopMode` is `carousel` or `tabletMode` is `carousel` or `mobileMode` is `carousel`. | — |
| Loop | `loop` | boolean | No | `false` | on / off | Next at the end goes back to the start. Shown when `desktopMode` is `horizontal-scroll` or `tabletMode` is `horizontal-scroll` or `mobileMode` is `horizontal-scroll` or `desktopMode` is `carousel` or `tabletMode` is `carousel` or `mobileMode` is `carousel`. | — |
| Initial item index | `initialIndex` | number | No | `0` | — | The card shown first (0: the first). Shown when `desktopMode` is `horizontal-scroll` or `tabletMode` is `horizontal-scroll` or `mobileMode` is `horizontal-scroll` or `desktopMode` is `carousel` or `tabletMode` is `carousel` or `mobileMode` is `carousel`. | — |
| Edge | `edgePadding` | select | No | `bleed` | Cards run to the edge (`bleed`), Inside the content width (`none`) | Fixed-width sections only: the cards run into the section gutter. In full-width sections both look the same. Shown when `desktopMode` is `horizontal-scroll` or `tabletMode` is `horizontal-scroll` or `mobileMode` is `horizontal-scroll`. | — |
| When there are no items | `emptyBehavior` | select | No | `message` | Hide the list (`hide`), Show a message (`message`) | Hide the block, or show the empty message (Message), when the parent page has no child pages. | — |
| Empty message | `emptyMessage` | text | No | — | — | Shown when `emptyBehavior` is `message`. | — |
| Analytics | `analyticsEnabled` | boolean | No | `true` | on / off | Card clicks and scrolling in the Adobe Data Layer. | — |
| Style options | `classes` | multiselect | No | — | Compact statistic title (`stat-compact`), Dividers between rows (`dividers`), Header centred (`header-center`), Impact cards (proven impact and outcomes) (`impact-cards`), Elevated cards (white card, shadow, left-aligned) (`elevated-cards`), Elevated cards, grey (logos, awards) (`elevated-grey`) | — | — |

#### Additional tab — Child Pages List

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

The fields are the List's (same names and values): a value means the same in both blocks. The List's List source, Fixed list and Tagged pages fields and the List Items aren't part of this block; When there are no items offers Hide and Message (Fallback, the List Items, doesn't apply; a Fallback value is read as Message).

## Screenshot-Based Authoring Steps

### Authoring Step 1: Add the block and choose the parent page

1. In Universal Editor select a section (or a Columns Container column, a Tabs Container tab) and add **Child Pages List**.
2. On the **Content** tab set **Parent page**, or leave it empty with **Use the current page when empty** on.

### Values to Enter

| Field | Example |
| --- | --- |
| Title | Our industries |
| Parent page | /design-block-master/en/dummy-pages/insights |
| Direct children only | on |

### Authoring Step 2: Choose the presentation

1. On the **Display** tab choose **Card style** and the **Show** options.
2. Choose Desktop, Tablet and Mobile display (Grid, Horizontal scroll, Carousel) and their columns.

### Values to Enter

| Field | Example |
| --- | --- |
| Card style | Image card |
| Desktop display | Carousel (buttons on the cards) |
| Desktop columns | 3 |

### Authoring Step 3: Check the page

1. Switch Universal Editor to Preview, or open the page preview: the child pages show as cards.
2. In edit mode the block shows "The pages show on the published page (from the query index)." (`listEditorPages`).

### Values to Enter

| Field | Example |
| --- | --- |
| Maximum items | 6 |
| When there are no items | Message |

## Variations

- **Card styles, show options, layouts:** the List's Display tab (Image, Half image, Panel, Report, Statistic, Mixed; Grid, Horizontal scroll, Carousel per breakpoint); see the List README, Variations.
- **Edge-rendered / browser-rendered:** the same markup and look; only where it is built differs (see For Developers).

## Complete Authoring Example

A services hub listing its child pages as a carousel of panels: Title "What we do", Parent page empty with Use the current page when empty on, Direct children only on, Order by Title, Maximum items 0, Card style Panel, Show call to action on, Desktop display Carousel (buttons on the cards) with Desktop columns 4, Tablet display Horizontal scroll, Mobile display Grid with Mobile columns 1.

## Content and Asset Guidelines

- The cards come from the child pages' metadata, as the List's: `card-title` or `title`, `card-description` or `description`, `card-image` / `image` / `thumbnail-image` / `featured-image`, `card-image-alt` / `image-alt`, `eyebrow` / `category`, `tags`, the dates, `content-type`, `reading-time`, `card-style`, `card-theme`.
- Only published and indexed pages are listed; pages with `hide-in-nav` = yes are left out.

## Accessibility

As the List: a labelled region for the cards (the title, else the List label), real links and buttons, previous / next as buttons with `aria-controls` and `aria-disabled`, keyboard scrolling, focus kept visible. Edge-rendered markup must be the same markup (see Edge Function HTML requirements under For Developers).

## Data Layer and Analytics

The block and its cards are in the Adobe Client Data Layer as `tcs-corp/components/child-pages-list` (`trackCardList`, `xdm:listSource` `parent`, `xdm:variant` the card style or links), clicks captured centrally from the `data-cmp-*` attributes. With Edge-rendered markup the cards are read from the markup (`data-cmp-id`, `data-cmp-position`, the title, link and date). Analytics off (`data-analytics="off"`) leaves them out.

## Personalization

None: no personalization runtime (Adobe Target, AJO) is implemented; the block renders the child pages for every visitor.

## Responsive Behavior

The List's: mobile first, Grid, Horizontal scroll or Carousel per breakpoint (`{bp}-grid`, `{bp}-scroll`, `{bp}-carousel` classes), the carousel arrows shown on hover or keyboard focus with a mouse (styles/card-list.css).

## For Developers

<!-- BEGIN GENERATED: files (npm run build:docs) -->

```text
blocks/child-pages-list/
├── README.md
├── _child-pages-list.json
├── child-pages-list-config.js
├── child-pages-list.css
└── child-pages-list.js
```

| Decorator/Utility | Purpose | Execution or dependency point |
| ----------------- | ------- | ----------------------------- |
| [`decorators/card-list-decorator.js`](../../decorators/card-list-decorator.js) | `buildCardListHeader`, `renderCardList`, `renderCard`, `renderRow`, `renderFeature`, `applyCardListLayout`, `buildCardListSkeleton` (the List's skeleton in its own layout), `renderCardListEmpty`, `cardListId`, `cardHeadi | `child-pages-list.js`: { applyCardListLayout, buildCardListHeader, buildCardListSkeleton, cardListId, renderCardList, renderCardListEmpty, trackCardList, } |
| [`decorators/scroller-decorator.js`](../../decorators/scroller-decorator.js) | `createScroller` (previous / next, scroll indicator, mouse drag, keyboard, loop and initial item for a CSS horizontal scroller; active only while it scrolls) | `child-pages-list.js`: { createScroller } |
| [`decorators/skeleton-decorator.js`](../../decorators/skeleton-decorator.js) | `renderWhenLoaded` (a block from data that may take time: directly within 150ms, else after a skeleton so its section is shown; removed on success and failure), `skeletonWhile` (a skeleton in a part that fills in by itse | `child-pages-list.js`: { renderWhenLoaded } |
| [`utils/card-list-config.js`](../../utils/card-list-config.js) | `normalizePresentation` (the card list settings of List and Cards, with defaults and validation), `PRESENTATION_PROPERTIES`, `kindOf` and `themeOf` (the card's Card style and Card colour: item, list, page metadata, autom | `child-pages-list.js`: { contentTypeLabel, withStyleClasses } |
| [`utils/data.js`](../../utils/data.js) | `loadDataSheet`, `getAuthor`, `getAuthors`, `getLocations`, `getPartners`, `getSocialLinks`, `getMediaContacts`, `getConfMedCont` (the three `data/conf-med-cont/` sheets: contacts, regions, media-contacts-config), `inReg | `child-pages-list.js`: { getAuthors } |
| [`utils/environment.js`](../../utils/environment.js) | `prefersReducedMotion`, `scrollBehavior`, `isEditing`, `isInEditor`, `isAuthor` (the page is rendered by AEM author, which has no query index) | `child-pages-list.js`: { isAuthor, isEditing } |
| [`utils/placeholders.js`](../../utils/placeholders.js) | `getPlaceholders`, `loadPlaceholders`, `fillPlaceholder` (UI text from the locale's placeholders, with English fallbacks) | `child-pages-list.js`: { getPlaceholders } |
| [`utils/properties.js`](../../utils/properties.js) | `readProperties`, `textOf`, `isOn`, `isOnByDefault` (a toggle that defaults to on), `optionOf`, `normalizeKey`, `textSource` (key-value block properties) | `child-pages-list.js`: { readProperties, textOf } |
| [`utils/query-index.js`](../../utils/query-index.js) | `getPages` (the current locale's pages from `/query-index.json`, or a review root's own pages from its own index, `{root}/query-index.json`, `indexUrlOf`; requests of 1,000 rows, in parallel after the first, `remainingOf | `child-pages-list.js`: { getPages } |
| [`utils/redirects.js`](../../utils/redirects.js) | `loadRedirects`, `resolveRedirect`, `normalizeRedirectPath` (redirect targets from the locale's redirects sheet, loaded once) | `child-pages-list.js`: { loadRedirects, resolveRedirect } |
| [`utils/site.js`](../../utils/site.js) | `LOCALES`, `DEFAULT_LOCALE`, `getLocale`, `indexRoot`, `REVIEW_ROOTS` and `REVIEW_SHEETS` (the three review roots, KB-D-068: /language-master/en for testing, /language-masters/en the language master, /design-block-master | `child-pages-list.js`: { pageLink, toPublishedPath } |
| [`utils/taxonomy.js`](../../utils/taxonomy.js) | `loadTaxonomy`, `resolveTags` (tag labels from the locale's taxonomy) | `child-pages-list.js`: { resolveTags } |
| [`blocks/list/list-data.js`](../../blocks/list/list-data.js) | — | `child-pages-list.js`: { buildCards, normalizeConfig, normalizePath, showsFeatureAuthor, validateConfig, } |

<!-- END GENERATED: files -->

**Rendering flow.**

1. `scripts.js` `decorateMain`: `markEdgeRenderedBlocks` gives a block with `data-edge-rendered` equal to its block name decorateBlock's attributes and classes (`block`, `data-block-name`, `data-block-status="initialized"`, the wrapper and section classes), so `decorateBlock` (aem.js) skips it and doesn't wrap its markup; `decorateButtons` leaves links inside `[data-edge-rendered]` alone; `prefetchData` starts the query index only for Child Pages Lists without it.
2. `child-pages-list.js` `decorate`: with `data-edge-rendered="child-pages-list"` (`isEdgeRendered`) it calls `createScroller` on `.list-scroller` with the options of its `data-scroll-*` attributes (`scrollOptionsOf`) and pushes the data layer state from the cards' `data-cmp-*` attributes (`cardsFromItems`); nothing is fetched or replaced.
3. Otherwise: `readProperties` and `normalizeConfig` (`blocks/list/list-data.js`) with the source Child pages (`childPagesRaw`), the header (`buildCardListHeader`), the layout classes (`applyCardListLayout`), the query index (`getPages`) behind a skeleton (`renderWhenLoaded`), `buildCards`, tag labels, then `renderCardList` (or `renderCardListEmpty`), the scroller options written on `.list-scroller` (`scrollDataset`) and `trackCardList`.

**Edge Function HTML requirements.** The Edge Function replaces the block's authored rows with what the browser rendering produces for the same properties, on the block element:

- the block element keeps its authored classes (block name first, Additional tab classes) and gets `data-edge-rendered="child-pages-list"`, the layout classes of `applyCardListLayout` (`card-list`, `{bp}-grid` / `{bp}-scroll` / `{bp}-carousel`, `{bp}-controls`, `style-*`, `display-teaser`, …) and an `id` (the cards' region is `{id}-items`);
- its children: `div.list-header` (title, description, call to action, as `buildCardListHeader`), then the cards as `renderCardList` builds them (`div.list-stage` with `div.list-scroller` > `ul.list-items` > `li.list-item[data-cmp-id][data-cmp-position]` and `div.list-nav` with the indicator and the previous / next buttons), or `renderCardListEmpty`'s empty state;
- `div.list-scroller` carries `data-scroll-step` (`one-card` / `viewport`), `data-scroll-loop`, `data-scroll-drag`, `data-scroll-keyboard` (`true` / `false`) and `data-scroll-initial-index`;
- links in the markup are final (buttons decorated, `button-wrapper` paragraphs as rendered); images as `<picture>` elements (Edge Delivery's media bus URLs);
- the content equals what the browser rendering shows (no cloaking): the same child pages, order and metadata (`blocks/list/list-data.js` rules).

## Extending the Block

- Card behaviour and markup changes go to the shared card list code (`decorators/card-list-decorator.js`, `styles/card-list.css`) so List, Cards and this block stay the same; an Edge Function that renders the cards must follow them.
- New Child pages options go to the List's model and data first (`blocks/list/_list.json`, `list-data.js`), then this model.

## For Site Administrators

- The block needs the query index of the page's site root (as the List) when there is no Edge Function.
- An Edge Function in front of Edge Delivery must keep the requirements above and be invalidated when child pages are published (else it lists stale pages).

## For Architects

A separate block (KB-D-123) so the Edge Function contract applies only to it and the List stays unchanged; it reuses the List's pure data module and the shared card list presentation (no copy of the card logic). Edge-rendered and browser-rendered markup are the same markup, so the CSS, accessibility and data layer behave the same.

## For QA and Support Teams

- Without `data-edge-rendered`: the cards appear after the query index loads (a skeleton after 150ms), as on a List with Child pages.
- With `data-edge-rendered="child-pages-list"`: no request to `query-index.json`, `placeholders.json`, `redirects.json` or `taxonomy.json` from the block, no skeleton, the markup unchanged; previous / next scroll the cards.

## Troubleshooting

| Symptom | Cause | Resolution |
| --- | --- | --- |
| No cards, "The pages show on the published page" | AEM author (no query index) | Check the preview or published page |
| No cards on the published page | The parent page has no published, indexed child pages; Use the current page when empty off without a Parent page (`parent-missing`) | Publish the child pages; set the Parent page |
| Edge-rendered carousel doesn't scroll | `.list-scroller`, `.list-items` or the buttons missing or renamed in the Edge HTML | Render the markup of `renderCardList` |
| Cards rendered twice | The Edge HTML lacks `data-edge-rendered="child-pages-list"` while it already holds cards | Set the attribute on the block element |

## Performance Considerations

Edge-rendered: no data requests and no layout work beyond the scroller; the cards are in the first HTML (no skeleton, no layout shift). Browser-rendered: the List's (the shared query index loaded once, a skeleton after 150ms).

## Security and Privacy

No personal data; the cards show published page metadata. Edge-rendered markup is trusted as delivered by the site's own Edge Function: it must come only from the site's CDN, never from user input.

## Known Limitations

- The Edge Function isn't part of this repository; until it renders the block, the block renders in the browser.
- No Fixed list, Tagged pages or List Items (use the List).

## Related Documentation

- [List](../list/README.md), [Cards](../cards/README.md), [blocks/README.md](../README.md)
- Decision log KB-D-123 (Child Pages List block for Edge-rendered markup)

<!-- BEGIN GENERATED: usage (npm run build:docs) -->

No block library or curated design page using this block was recorded in the library snapshot.

Project-wide standards: [knowledge base](../../docs/handover/knowledge-base/README.md) ([block governance](../../docs/handover/knowledge-base/blocks.md)).

<!-- END GENERATED: usage -->

## Change History

| Version | Change | Source | Date |
| --- | --- | --- | --- |
| Not recorded | New block: the List's Child pages source as its own block, Edge-rendered markup (`data-edge-rendered="child-pages-list"`) kept as delivered, browser rendering otherwise | Branch feature/bala | 30 December 2026 |
