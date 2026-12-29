# Fixed List

The Fixed List is the [List](../list/README.md) block with only its **Fixed list** source: a curated list of **List Items** (pages of the site, paths or external `https://` URLs) in the order the author puts them, shown as cards (image, half image, panel, report, statistic, an optional feature card) or as rows or cards of links, in a grid, a horizontal scroller or a carousel chosen separately for desktop, tablet and mobile. A List Item that links to a page takes the page's metadata (title, description, image, tags, date) and can override each value. Everything a List with List source Fixed list does, the Fixed List does in the same way: it uses the List's code and the card list presentation shared with the List and the [Cards](../cards/README.md) block. The List itself is unchanged and keeps its three sources.

| Attribute | Value |
| --------- | ----- |
| Technical name | `fixed-list` (model `fixed-list`, template name "Fixed List"); item `list-item` (the List's List Item, model `list-item`) |
| Display name | Fixed List; item List Item |
| Block type | Key-value block (one row per property) with item children |
| Status | Active |
| Parent / children | Parents: Section (filter `section`). Children: List Item (`list-item`), filter `fixed-list` |
| Owner / version / date | Not recorded / Not recorded / 29 December 2026 |

## Overview

- **Business purpose:** a hand-picked set of pages and links (editor's picks, related services, partner links, statistic rows) without the List's source choice and its Child pages and Tagged pages fields, so authors see only what a curated list needs. The cards still reuse the pages' own metadata, so page owners maintain the card content once, on the page.
- **User experience:** an optional header (title, description, a CTA on the right), then the cards or rows in the authored order (or by title or last modified). Each breakpoint is a grid, a horizontal scroller with optional previous / next buttons and a scroll indicator, or a carousel. While page data loads (more than 150ms), a skeleton in the list's layout keeps the section visible.
- **Templates / page types:** any page; no template adds or removes it.
- **Data source:** the List Items; for items that link to pages of the site, the locale's published query index (`/query-index.json`); the redirects sheet (`/{locale}/redirects.json`), the Authors sheet (feature card only, unless Show author on feature card is off), the taxonomy (tag labels) and the placeholders (UI text).
- **Related blocks:** [List](../list/README.md) (the same block with Child pages and Tagged pages too), [Cards](../cards/README.md) (cards typed in the block, rich text descriptions), [Filter List](../filter-list/README.md) (filterable lists from the query index).

- **When to use:** a curated, ordered selection of pages and links whose cards should reuse the pages' metadata.
- **When not to use:** lists that should update themselves (a page's children, pages with tags): use the [List](../list/README.md); content that isn't a page or needs rich text: use [Cards](../cards/README.md); visitors must filter: use [Filter List](../filter-list/README.md).
- **Realistic use cases:** editor's picks with per-item title overrides; a "Related services" rail; statistic rows (the number as Title); external partner links mixed with site pages; a featured spotlight (First card as feature).

## Visual Reference

<!-- BEGIN GENERATED: screenshots (npm run build:docs) -->

No handover screenshot of this block was identified.

Universal Editor dialogs (no screenshot exists yet; to be captured on AEM author):

```text
[Screenshot Placeholder]

File name:
fixed-list-dialog-content-desktop.png

Purpose:
The Content tab of the Fixed List properties in Universal Editor, with the fields of the table "Content tab — Fixed List" in Authorable Fields below.

Annotations:
A = Title
B = Heading type
C = Description
D = CTA link
E = CTA text
F = CTA style
G = Accessible list label
H = Order by
I = Sort order
J = Maximum items
```

```text
[Screenshot Placeholder]

File name:
fixed-list-dialog-display-desktop.png

Purpose:
The Display tab of the Fixed List properties in Universal Editor, with the fields of the table "Display tab — Fixed List" in Authorable Fields below.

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
fixed-list-dialog-additional-desktop.png

Purpose:
The Additional tab of the Fixed List properties in Universal Editor, with the fields of the table "Additional tab — Fixed List" in Authorable Fields below.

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

The cards look exactly like those of a List with List source Fixed list: see the [List's Visual Reference](../list/README.md#visual-reference).

## For Content Authors

1. **Add the block:** in Universal Editor select a Section, choose **Add** and pick **Fixed List**.
2. **Open its properties:** the properties panel shows the tabs **Content**, **Display** and **Additional**.
3. **Write the header (Content):** Title and Heading type (card titles are one level below), Description, CTA link with CTA text and CTA style. Without a Title, fill **Accessible list label**.
4. **Add the items:** with **Add** on the selected Fixed List (or in the content tree) add **List Items** and drag them to reorder. In each List Item's **Link** tab pick a page, a path or an external `https://` URL.
5. **Order and limit (Content):** **Order by** (Manual: as authored, Title, Last modified), **Sort order**, **Maximum items** (0: all).
6. **Choose the presentation and the layout per breakpoint (Display):** as in the List (Display as teaser, Card style, Card colour, Image ratio, Panel height, Card hover effect, First card as feature, the Show options, Date format, Image loading, Desktop / Tablet / Mobile display, scroll options, **When there are no items**: Hide the list or Show a message).
7. **Change one card (List Item):** fill only the fields to override (Title, Description, Image, Eyebrow, Tags, Label, Call to action label) and, in its Display tab, Card style, Card colour, the Display toggles, Title size, Title colour, Description colour and Card hover effect; in its Link tab Open in a new tab and CTA style.
8. **Preview, publish, validate:** pages the items link to must be published (and indexed) to show their metadata; check the cards, their order, their links and each breakpoint on the published page.

- **Minimum required:** at least one List Item with a link.
- **Recommended:** Title (or Accessible list label); card metadata on the linked pages (`card-title`, `card-description`, `card-image`, `card-image-alt`).
- **Optional:** Description, CTA, feature card, item overrides and Display toggles, scroller options, empty behaviour, Style options, Additional tab.

## Authorable Fields

<!-- BEGIN GENERATED: fields (npm run build:docs) -->

### Fixed List (`fixed-list`)

Model `fixed-list`; template name "Fixed List" (the block class AEM renders); key-value block (one row per property); children: `list-item`.

Stored on a new component (definition template): `titleType` = `"h2"`, `orderBy` = `"manual"`, `sortOrder` = `"ascending"`, `maxItems` = `0`, `displayAsTeaser` = `true`, `cardStyle` = `"image"`, `imageRatio` = `"16-9"`, `panelHeight` = `"portrait"`, `linkItems` = `true`, `showImage` = `true`, `showEyebrow` = `true`, `showTags` = `true`, `showDescription` = `true`, `showDate` = `true`, `dateFormat` = `"dd-mmm-yy"`, `imageLoading` = `"lazy"`, `desktopMode` = `"grid"`, `desktopColumns` = `4`, `tabletMode` = `"grid"`, `tabletColumns` = `4`, `mobileMode` = `"grid"`, `mobileColumns` = `1`, `scrollSnap` = `true`, `emptyBehavior` = `"message"`, `analyticsEnabled` = `true`.

#### Content tab — Fixed List

| Field label | Property | Type | Required | Default | Allowed values | Author guidance | Example |
| ----------- | -------- | ---- | -------- | ------- | -------------- | --------------- | ------- |
| Title | `title` | text | No | — | — | The heading of the cards, e.g. Related to Agentic AI. | — |
| Heading type | `titleType` | select | No | `h2` | H2 (`h2`), H3 (`h3`), H4 (`h4`), H5 (`h5`), H6 (`h6`) | Delivered with `title` (field collapse). | — |
| Description | `description` | richtext | No | — | — | — | — |
| CTA link | `link` | aem-content | No | — | — | — | — |
| CTA text | `linkText` | text | No | — | — | Delivered with `link` (field collapse). | — |
| CTA style | `linkType` | select | No | "" | Text link (""), Primary button (`primary`), Secondary button (`secondary`) | Delivered with `link` (field collapse). | — |
| Accessible list label | `listLabel` | text | No | — | — | Names the cards for screen readers when there is no title. | — |
| Order by | `orderBy` | select | No | `manual` | Manual (as authored) (`manual`), Title (`title`), Last modified (`lastModified`) | — | — |
| Sort order | `sortOrder` | select | No | `ascending` | Ascending (`ascending`), Descending (`descending`) | Shown when `orderBy` is not `manual`. | — |
| Maximum items | `maxItems` | number | No | `0` | — | 0: all of them. | — |

#### Display tab — Fixed List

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
| When there are no items | `emptyBehavior` | select | No | `message` | Hide the list (`hide`), Show a message (`message`) | — | — |
| Empty message | `emptyMessage` | text | No | — | — | Shown when `emptyBehavior` is `message`. | — |
| Analytics | `analyticsEnabled` | boolean | No | `true` | on / off | Card clicks and scrolling in the Adobe Data Layer. | — |
| Style options | `classes` | multiselect | No | — | Compact statistic title (`stat-compact`), Dividers between rows (`dividers`), Header centred (`header-center`), Impact cards (proven impact and outcomes) (`impact-cards`), Elevated cards (white card, shadow, left-aligned) (`elevated-cards`), Elevated cards, grey (logos, awards) (`elevated-grey`) | — | — |

#### Additional tab — Fixed List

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

Notes on what the table above doesn't show:

- **Only the Fixed list source:** the Fixed List has no List source, Child pages or Tagged pages fields, no "Pages (authored before List Items)" and no Show call to action (that List option applies to Child pages only); each List Item's **Show Action Label** decides its own call to action. **When there are no items** has no fallback items (they would be the same List Items). A `source` row in markup made by hand isn't read: the source is always Fixed list (`normalizeFixedConfig`).
- **List Items:** the List's own List Item (`list-item`), with all its fields: see the List's [List Item fields](../list/README.md#list-item-list-item) and its notes on precedence, Display toggles and the call to action. A List Item behaves the same in a List and in a Fixed List.
- **Precedence:** List Item override, then the linked page's metadata, then defaults, field by field (`applyOverrides`); Card style and Card colour: the List Item's, else the Fixed List's (unless Mixed / Default for the style), else the page's `card-style` / `card-theme`, else automatic.
- **Additional tab:** Anchor ID, Hide block, Animation Type / Motion Speed / Animation Trigger, Padding and Margin, as described in AGENTS.md "Additional tab"; the content animation moves the header, the feature card and each card or row in one after another.

## Screenshot-Based Authoring Steps

### Authoring Step 1: Add the Fixed List and write the header

Select a Section, choose Add, pick Fixed List; in its Content tab fill Title, Heading type and optionally Description and the CTA.

### Values to Enter

| Field | Value |
|---|---|
| Title | Editor's picks |
| Heading type | H2 |
| CTA link / CTA text | /design-block-master/en/dummy-pages/insights / View all |

### Authoring Step 2: Add and fill List Items

With the Fixed List selected choose Add, List Item; in the item's Link tab pick the page; repeat and drag the items into order.

### Values to Enter

| Field | Value |
|---|---|
| Page or link (item 1) | /design-block-master/en/dummy-pages/insights/ai-driven-transformation |
| Page or link (item 2) | /design-block-master/en/dummy-pages/insights/cloud-modernization-strategy |
| Title (item 2, optional) | Cloud modernisation, step by step |

### Authoring Step 3: Presentation and layout

In the Display tab choose the Card style and the layout per breakpoint, then preview and publish.

### Values to Enter

| Field | Value |
|---|---|
| Card style | Image card |
| Desktop display / columns | Grid / 3 |
| Mobile display | Horizontal scroll |

## Variations

All the presentation variations of the List apply to the Fixed List: image, half image, panel, report and statistic cards, Mixed, Card hover effect, First card as feature, rows of links and link cards, grid / horizontal scroll / carousel per breakpoint and the Style options (Compact statistic title, Dividers between rows, Header centred, Impact cards, Elevated cards, Elevated cards grey). See the [List's Variations](../list/README.md#variations); the Child pages and Tagged pages sources and the fallback items are the List's only.

## Complete Authoring Example

A Fixed List "Editor's picks" with H2, CTA View all; three List Items (two pages of the site, one external partner URL with its own Title and Image); Card style Image card; Desktop Grid with 3 columns, Tablet Grid with 2, Mobile Horizontal scroll with 1.2 items visible and the scroll indicator; When there are no items: Hide the list. The result: three image cards in the authored order, the pages' metadata on the first two, the authored values on the third (it opens in a new tab if its Open in a new tab is Yes).

## Content and Asset Guidelines

As for the List: card titles of up to about 60 characters, descriptions of up to three lines on image cards, images of at least 1200px wide in the card's ratio with alt text (empty alt only for decorative images), card metadata on the linked pages rather than overrides on every item, external links with `https://`.

## Accessibility

The same as the List (WCAG 2.2 AA, KB-D-075): the cards are a `<ul>` in a labelled region (the Title, else Accessible list label, else the `list` placeholder), one link per card, card titles one heading level below the block title, Hide Title keeps the title for screen readers, links that open a new tab say so (`opensInNewTab`), the scroller's previous / next are buttons with `aria-disabled` at the ends and the keys Arrow, Home and End, moving content honours reduced motion. See the [List's Accessibility](../list/README.md#accessibility).

## Data Layer and Analytics

With Analytics on, the block and its cards are added to the Adobe Client Data Layer as `tcs-corp/components/fixed-list` and `tcs-corp/components/fixed-list/item` (`dc:title`, `xdm:linkURL`, `xdm:position`, `repo:modifyDate`), with `xdm:listSource` `fixed` and `xdm:variant` (the Card style, `links` or `links-cards`); clicks on cards, the CTA and previous / next are captured centrally from the `data-cmp-*` attributes (`decorators/data-layer-decorator.js`). Analytics off: `data-analytics="off"`, nothing pushed. No personal data.

## Personalization

None: the items are the same for every visitor. Target and AJO aren't configured.

## Responsive Behavior

As the List: Desktop (1024px and wider), Tablet (641 to 1023px) and Mobile (up to 640px) each have their own display (Grid, Horizontal scroll, Carousel), columns or items visible, gap and controls; the type follows the design tokens per breakpoint.

## For Developers

<!-- BEGIN GENERATED: files (npm run build:docs) -->

```text
blocks/fixed-list/
├── README.md
├── _fixed-list.json
├── fixed-list-data.js
├── fixed-list.css
└── fixed-list.js
```

| Decorator/Utility | Purpose | Execution or dependency point |
| ----------------- | ------- | ----------------------------- |
| [`blocks/list/list-data.js`](../../blocks/list/list-data.js) | — | `fixed-list-data.js`: { normalizeConfig } |
| [`decorators/card-list-decorator.js`](../../decorators/card-list-decorator.js) | `buildCardListHeader`, `renderCardList`, `renderCard`, `renderRow`, `renderFeature`, `applyCardListLayout`, `buildCardListSkeleton` (the List's skeleton in its own layout), `renderCardListEmpty`, `cardListId`, `cardHeadi | `fixed-list.js`: { applyCardListLayout, buildCardListHeader, buildCardListSkeleton, cardListId, renderCardList, renderCardListEmpty, renderEditorItems, trackCardList, } |
| [`decorators/skeleton-decorator.js`](../../decorators/skeleton-decorator.js) | `renderWhenLoaded` (a block from data that may take time: directly within 150ms, else after a skeleton so its section is shown; removed on success and failure), `skeletonWhile` (a skeleton in a part that fills in by itse | `fixed-list.js`: { renderWhenLoaded } |
| [`utils/card-list-config.js`](../../utils/card-list-config.js) | `normalizePresentation` (the card list settings of List and Cards, with defaults and validation), `PRESENTATION_PROPERTIES`, `kindOf` and `themeOf` (the card's Card style and Card colour: item, list, page metadata, autom | `fixed-list.js`: { contentTypeLabel } |
| [`utils/data.js`](../../utils/data.js) | `loadDataSheet`, `getAuthor`, `getAuthors`, `getLocations`, `getPartners`, `getSocialLinks`, `getMediaContacts`, `getConfMedCont` (the three `data/conf-med-cont/` sheets: contacts, regions, media-contacts-config), `inReg | `fixed-list.js`: { getAuthors } |
| [`utils/environment.js`](../../utils/environment.js) | `prefersReducedMotion`, `scrollBehavior`, `isEditing`, `isInEditor`, `isAuthor` (the page is rendered by AEM author, which has no query index) | `fixed-list.js`: { isAuthor, isEditing } |
| [`utils/placeholders.js`](../../utils/placeholders.js) | `getPlaceholders`, `loadPlaceholders`, `fillPlaceholder` (UI text from the locale's placeholders, with English fallbacks) | `fixed-list.js`: { getPlaceholders } |
| [`utils/query-index.js`](../../utils/query-index.js) | `getPages` (the current locale's pages from `/query-index.json`, or a review root's own pages from its own index, `{root}/query-index.json`, `indexUrlOf`; requests of 1,000 rows, in parallel after the first, `remainingOf | `fixed-list.js`: { getPages, getPagesAt } |
| [`utils/redirects.js`](../../utils/redirects.js) | `loadRedirects`, `resolveRedirect`, `normalizeRedirectPath` (redirect targets from the locale's redirects sheet, loaded once) | `fixed-list.js`: { loadRedirects, resolveRedirect } |
| [`utils/site.js`](../../utils/site.js) | `LOCALES`, `DEFAULT_LOCALE`, `getLocale`, `indexRoot`, `REVIEW_ROOTS` and `REVIEW_SHEETS` (the three review roots, KB-D-068: /language-master/en for testing, /language-masters/en the language master, /design-block-master | `fixed-list.js`: { pageLink, toPublishedPath } |
| [`utils/taxonomy.js`](../../utils/taxonomy.js) | `loadTaxonomy`, `resolveTags` (tag labels from the locale's taxonomy) | `fixed-list.js`: { resolveTags } |
| [`blocks/list/list.js`](../../blocks/list/list.js) | — | `fixed-list.js`: { readBlockConfig } |
| [`blocks/list/list-data.js`](../../blocks/list/list-data.js) | — | `fixed-list.js`: { buildCards, normalizePath, showsFeatureAuthor, validateConfig, } |

<!-- END GENERATED: files -->

**Responsibilities.** `fixed-list.js` decorates the block: it reads it with the List's `readBlockConfig` (`blocks/list/list.js`), normalizes the configuration with `normalizeFixedConfig` (`fixed-list-data.js`: the List's `normalizeConfig` with `source` always `fixed` and no fallback empty behaviour), builds the cards with the List's `buildCards` (`blocks/list/list-data.js`: `mergeFixedItems`, `resolveFixedItems`, `applyOverrides`, deduplicate, sort, limit, ids) and renders them with the card list decorator (`decorators/card-list-decorator.js`). `fixed-list.css` imports `styles/card-list.css` and repeats the List's two header CTA rules (`blocks/list/list.css`) for `.fixed-list`. Nothing in `blocks/list` is changed: a fix to the List's Fixed list code applies to the Fixed List too.

**Input DOM.** As the List: a key-value block (key | value rows), then one row per List Item (`data-aue-model="list-item"` in the editor, else a row whose first cell isn't a property key), read field by field with the List's `ITEM_LAYOUT` / `itemLayoutFor`.

**Rendered DOM contract.** The List's (see its README), with the block class `fixed-list` instead of `list`: `card-list`, `source-fixed`, the layout classes and custom properties, `id` = the component id (Anchor ID, else `fixed-list-1`, `fixed-list-2`, ...), `data-list-decorated`, `data-analytics`.

**Decoration flow.**

```text
decorate(block)
  readBlockConfig()        blocks/list/list.js: property rows and List Item rows
  normalizeFixedConfig()   the List's normalizeConfig with source fixed; cardListId(): Anchor ID or fixed-list-N
  Promise.all(getPages() if an item links to a path, loadRedirects(), getAuthors() for the feature card)
  applyCardListLayout()    classes and custom properties before the data
  renderWhenLoaded()       skeleton after 150ms, then render:
    getPagesAt()           List Item pages the index doesn't have (AEM author)
    buildCards()           blocks/list/list-data.js, Fixed list
    resolveTags()          tag labels, contentTypeLabel()
    renderCardList() or renderCardListEmpty(); renderEditorItems() in the editor
    trackCardList()        tcs-corp/components/fixed-list (Analytics on)
```

**Shared registrations.** `scripts.js` `prefetchData` starts the index, taxonomy and redirects at the lazy phase on pages with a Fixed List; `decorators/motion-decorator.js` `CONTENT_TARGETS['fixed-list']` animates the header, feature card and cards as the List's.

**Errors and debugging.** Invalid items are skipped; a missing index titles pages from their path; `?debug=fixed-list` logs the configuration, warnings and cards.

**Exports.** `fixed-list.js`: `default decorate`. `fixed-list-data.js`: `FIXED_LIST_TYPE`, `normalizeFixedConfig`, `needsIndex`.

## Extending the Block

- **Fixed list behaviour or List Item fields:** change them in the List (`blocks/list`), so both blocks get them; follow the List's "Extending the Block".
- **A dialog field of the Fixed List only:** add it to `_fixed-list.json` (shared fields to `models/_card-list.json`), run `npm run build:json`, `npm run build:docs` and `npm run lint`.
- **Offer it in Columns Container or Tabs Container:** add `fixed-list` to their filters (`blocks/columns-container/_columns-container.json`, `blocks/tabs/_tabs.json`) and run `npm run build:json`.
- **Tests:** `test/fixed-list` (configuration, model); the List's data code is tested in `test/list`.

## For Site Administrators

- **Availability:** offered in Sections (filter `section`); allows List Item children (filter `fixed-list`). Not in Columns Container or Tabs Container yet.
- **Dependencies:** as the List's Fixed list: the query index (pages' metadata), the redirects sheet, the Authors sheet (feature card), the taxonomy and the placeholders (`listPrevious`, `listNext`, `opensInNewTab`, `explore`, `download`, `listEmpty`, `listEditorHint`, `listItemEditorHint`, `minutesShort`, `list`). Linked pages must be published and indexed.
- **Governance:** the model lives in `blocks/fixed-list/_fixed-list.json` (and the List's `list-item` model in `blocks/list/_list.json`); aggregated files are regenerated with `npm run build:json`.

## For Architects

A client-side rendered listing like the List: the page delivers the block's settings and items; cards are assembled in the browser from the CDN-cached query index and sheets. The Fixed List adds no logic of its own beyond fixing the source: it imports the List's reader and data code and the shared card list decorator, so the two blocks can't drift apart. Data layer: Adobe Client Data Layer state; Web SDK and Target aren't configured.

## For QA and Support Teams

| Test ID | Scenario | Configuration | Expected result |
|---|---|---|---|
| FLIST-QA-01 | Default | New Fixed List, two List Items | Two image cards in a 4 / 4 / 1 grid, in the authored order |
| FLIST-QA-02 | Dialog | Open the Fixed List's Content tab | No List source, Parent page, Search root, Tags or Pages fields |
| FLIST-QA-03 | Item overrides | List Item Title and Image set | Authored values win, the rest from the page |
| FLIST-QA-04 | Order and limit | Order by Title, Descending, Maximum items 1 | One card, the last title alphabetically |
| FLIST-QA-05 | External links | A List Item with an external URL and a Title | A card with the title; with Open in a new tab Yes, the new tab text |
| FLIST-QA-06 | Empty | No List Items; Hide the list, then Show a message | Hidden on the published page; the message (editor: the setup hint) |
| FLIST-QA-07 | Layout and styles | Each Card style, grid / scroll / carousel | As in the List |
| FLIST-QA-08 | Data layer | Analytics on / off | `tcs-corp/components/fixed-list` state / nothing |
| FLIST-QA-09 | List unchanged | A List on the same page | The List renders as before |

## Troubleshooting

| Symptom | Likely cause | Diagnostic steps | Resolution | Verification |
|---|---|---|---|---|
| A card is missing | No link, an unsafe link, an external link without Title and link text, or the same page twice | `?debug=fixed-list` | Fill the item's link or Title; remove the duplicate | Card shown |
| A page's card shows only its path as title | The page isn't published or indexed | Check `/query-index.json` | Publish the page; reindex | Card title from metadata |
| Editor hint "Set up the list" | No List Items | Read the hint | Add a List Item with a link | Cards render |

## Performance Considerations

As the List's Fixed list: the index loads only when an item links to a path, prefetched at the lazy phase; skeleton after 150ms; images lazy by default (Eager for a list on the first screen).

## Security and Privacy

As the List: links checked with `isSafeUrl` (other schemes skipped), all text set with `textContent`, only public published data read, no personal data in the data layer.

## Known Limitations

| Limitation | Impact | Workaround | Planned correction |
|---|---|---|---|
| Only in Sections | Not offered in Columns Container or Tabs Container | A List with List source Fixed list there | Not recorded |
| No query index in Universal Editor | Linked pages are read from their HTML in the editor | Check the published page | Not planned |
| Only the current locale's pages have metadata | Other locales' pages titled from their path | Item overrides | Not recorded |

## Related Documentation

- [Blocks documentation](../README.md)
- [List](../list/README.md) (the source of its code, fields and List Items), [Cards](../cards/README.md), [Filter List](../filter-list/README.md)
- Model: [_fixed-list.json](./_fixed-list.json), shared [_card-list.json](../../models/_card-list.json), List Item in [_list.json](../list/_list.json)
- Code: [fixed-list.js](./fixed-list.js), [fixed-list-data.js](./fixed-list-data.js), [list-data.js](../list/list-data.js), [card-list-decorator.js](../../decorators/card-list-decorator.js), [card-list.css](../../styles/card-list.css)
- Tests: [fixed-list.test.mjs](../../test/fixed-list/fixed-list.test.mjs)

<!-- BEGIN GENERATED: usage (npm run build:docs) -->

No block library or curated design page using this block was recorded in the library snapshot.

Project-wide standards: [knowledge base](../../docs/handover/knowledge-base/README.md) ([block governance](../../docs/handover/knowledge-base/blocks.md)).

<!-- END GENERATED: usage -->

## Change History

| Version | Change | Source | Date |
|---|---|---|---|
| Not recorded | Fixed List block: the List with only its Fixed list source (List Items, overrides, order, limit, every presentation of the List), reusing the List's reader, data code and List Item; offered in Sections; the List unchanged | Branch feature/fixed-list | 29 December 2026 |
