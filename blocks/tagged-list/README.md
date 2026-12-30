# Tagged List

The Tagged List is the [List](../list/README.md) block's **Tagged pages** source as a block of its own: the published pages below a **Search root** (or the current page) that have **any** or **all** of the chosen **Tags**, read from the query index and shown as the List's cards (image, half image, panel, report, statistic, an optional feature card), rows of links or link cards, in a grid, a horizontal scroller or a carousel chosen separately for desktop, tablet and mobile. It has no other source and no List Items: the dialog shows only what a tagged list uses. Its configuration, discovery, cards, styles and layout are the List's own code ([list-data.js](../list/list-data.js), [card-list-decorator.js](../../decorators/card-list-decorator.js), [card-list-config.js](../../utils/card-list-config.js), [card-list.css](../../styles/card-list.css)); the List block is unchanged and keeps its Tagged pages source.

| Attribute | Value |
| --------- | ----- |
| Technical name | `tagged-list` (model `tagged-list`, template name "Tagged List") |
| Display name | Tagged List |
| Block type | Key-value block (one row per property), no children |
| Status | Active (Approved, KB-D-123) |
| Parent / children | Parent: Section (filter `section`). Children: none |
| Owner / version / date | Not recorded / Not recorded / 29 December 2026 |

## Overview

- **Business purpose:** related-content rails that maintain themselves. When a page is published with a tag, every Tagged List that selects the tag shows it, with the title, text and image the page defines in its metadata.
- **User experience:** an optional header (title, description, a CTA on the right), then the cards or rows, exactly as a List with the source Tagged pages. While the query index loads (more than 150ms), a skeleton in the list's layout keeps the section visible.
- **Templates / page types:** any page; typical on article, blog, case study and insight pages ("Related to Agentic AI") and on topic or industry hubs.
- **Data source:** the published query index of the page's site root (`/query-index.json`, or the review root's own), or, where it is switched on, the Tagged List edge function (`/api/tagged-list`, the index's tagged rows only, KB-D-124, Approved), the redirects sheet (`/{locale}/redirects.json`), the taxonomy (tag labels), the Authors sheet (feature card only) and the placeholders (UI text).
- **Related blocks:** [List](../list/README.md) (the same, plus Child pages and Fixed list sources and List Items), [Filter List](../filter-list/README.md) (tagged listings visitors filter themselves), [Cards](../cards/README.md) (manually authored cards).
- **When to use:** the cards are published, indexed pages of the same site that share a tag; the list should update itself.
- **When not to use:** a curated selection or links outside the site (List, Fixed list); child pages (List, Child pages); filters or search for visitors (Filter List); content that isn't a page (Cards).
- **Realistic use cases:** "More on Agentic AI" below an article; the case studies of an industry (`industry/banking` and `content-type/case-study`, Match all); the latest news of a service ordered by Last modified, descending, Maximum items 4.

## Visual Reference

The Tagged List renders the List's presentation: see the [List's Visual Reference](../list/README.md#visual-reference) and its Variations (image cards, half image cards, panel, report and statistic cards, the feature card, rows and link cards). No screenshots of the block itself have been taken yet (Not recorded).

<!-- BEGIN GENERATED: screenshots (npm run build:docs) -->

No handover screenshot of this block was identified.

Universal Editor dialogs (no screenshot exists yet; to be captured on AEM author):

```text
[Screenshot Placeholder]

File name:
tagged-list-dialog-content-desktop.png

Purpose:
The Content tab of the Tagged List properties in Universal Editor, with the fields of the table "Content tab — Tagged List" in Authorable Fields below.

Annotations:
A = Title
B = Heading type
C = Description
D = CTA link
E = CTA text
F = CTA style
G = Accessible list label
H = Search root
I = Use the current page when empty
J = Tags
```

```text
[Screenshot Placeholder]

File name:
tagged-list-dialog-display-desktop.png

Purpose:
The Display tab of the Tagged List properties in Universal Editor, with the fields of the table "Display tab — Tagged List" in Authorable Fields below.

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
tagged-list-dialog-additional-desktop.png

Purpose:
The Additional tab of the Tagged List properties in Universal Editor, with the fields of the table "Additional tab — Tagged List" in Authorable Fields below.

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

## For Content Authors

1. **Add the block.** In Universal Editor, select a Section, choose Add (+) and pick **Tagged List**.
2. **Open its properties.** It has three tabs: Content, Display and Additional.
3. **Header (Content tab).** Title, Heading type, Description, CTA link, CTA text and CTA style, Accessible list label, all optional.
4. **Choose the pages (Content tab).** Pick the **Tags**, then **Match** (Any of the tags, or All of the tags). A tag also lists the pages of its child tags (`topic/ai` lists `topic/ai/genai`). **Search root**: the page whose descendant pages are searched; empty with **Use the current page when empty** on (the default), the current page. **Include descendant pages** off searches only the root's children; **Maximum search depth** limits the levels (0: no limit). The current page is never listed, nor pages with `hide-in-nav`.
5. **Order and number.** **Order by** Manual (path order), Title or Last modified, **Sort order** and **Maximum items** (0: all).
6. **Display tab.** The List's display: Display as teaser (cards, else rows or link cards with **Links layout**), Card style, Card colour, Image ratio, Panel height, Card hover effect, First card as feature (and Show author on feature card), the Show toggles (image, eyebrow, tags, description, date, content type), Date format, Image loading, the layout per breakpoint, the scroll options, **When there are no items** (Hide the list, or Show a message with the Empty message), Analytics and Style options.
7. **Preview.** In Universal Editor (AEM author has no query index) the block says its pages show on the published page; preview and check the published page.
8. **Publish** the page. The listed pages appear once they are published and indexed.

Minimum content: one tag. Recommended: a Title, a Search root (for a list across the site), a Maximum items.

## Authorable Fields

<!-- BEGIN GENERATED: fields (npm run build:docs) -->

### Tagged List (`tagged-list`)

Model `tagged-list`; template name "Tagged List" (the block class AEM renders); key-value block (one row per property).

Stored on a new component (definition template): `titleType` = `"h2"`, `orderBy` = `"manual"`, `sortOrder` = `"ascending"`, `maxItems` = `0`, `displayAsTeaser` = `true`, `cardStyle` = `"image"`, `imageRatio` = `"16-9"`, `panelHeight` = `"portrait"`, `linkItems` = `true`, `showImage` = `true`, `showEyebrow` = `true`, `showTags` = `true`, `showDescription` = `true`, `showDate` = `true`, `dateFormat` = `"dd-mmm-yy"`, `imageLoading` = `"lazy"`, `desktopMode` = `"grid"`, `desktopColumns` = `4`, `tabletMode` = `"grid"`, `tabletColumns` = `4`, `mobileMode` = `"grid"`, `mobileColumns` = `1`, `scrollSnap` = `true`, `emptyBehavior` = `"message"`, `analyticsEnabled` = `true`.

#### Content tab — Tagged List

| Field label | Property | Type | Required | Default | Allowed values | Author guidance | Example |
| ----------- | -------- | ---- | -------- | ------- | -------------- | --------------- | ------- |
| Title | `title` | text | No | — | — | The heading of the cards, e.g. Related to Agentic AI. | — |
| Heading type | `titleType` | select | No | `h2` | H2 (`h2`), H3 (`h3`), H4 (`h4`), H5 (`h5`), H6 (`h6`) | Delivered with `title` (field collapse). | — |
| Description | `description` | richtext | No | — | — | — | — |
| CTA link | `link` | aem-content | No | — | — | — | — |
| CTA text | `linkText` | text | No | — | — | Delivered with `link` (field collapse). | — |
| CTA style | `linkType` | select | No | "" | Text link (""), Primary button (`primary`), Secondary button (`secondary`) | Delivered with `link` (field collapse). | — |
| Accessible list label | `listLabel` | text | No | — | — | Names the cards for screen readers when there is no title. | — |
| Search root | `rootPath` | aem-content | No | — | — | The pages below this page are searched. Empty: the current page (with Use the current page when empty). | — |
| Use the current page when empty | `tagsUseCurrentPage` | boolean | No | `true` | on / off | — | — |
| Tags | `tags` | aem-tag (multiple) | No | — | — | Pages with any or all of these tags (a tag also matches its child tags). | — |
| Match | `tagMatch` | select | No | `any` | Any of the tags (`any`), All of the tags (`all`) | — | — |
| Include descendant pages | `includeDescendants` | boolean | No | `true` | on / off | Off: only the children of the search root. | — |
| Maximum search depth | `maxDepth` | number | No | `0` | — | 0: no limit. Shown when `includeDescendants` is `true`. | — |
| Order by | `orderBy` | select | No | `manual` | Manual (path order) (`manual`), Title (`title`), Last modified (`lastModified`) | — | — |
| Sort order | `sortOrder` | select | No | `ascending` | Ascending (`ascending`), Descending (`descending`) | Shown when `orderBy` is not `manual`. | — |
| Maximum items | `maxItems` | number | No | `0` | — | 0: all of them. | — |

#### Display tab — Tagged List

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

#### Additional tab — Tagged List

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

## Screenshot-Based Authoring Steps

No screenshots of the Tagged List dialog have been taken yet (Not recorded). The steps are those of [For Content Authors](#for-content-authors); the List's [Authoring Step 2](../list/README.md#authoring-step-2-choose-the-list-source) shows the same tag fields (List source Tagged pages).

## Variations

| Variation | Configuration | Result |
| --------- | ------------- | ------ |
| Any of the tags (default) | Tags A, B; Match Any | Pages with A or B (or a child tag of either) |
| All of the tags | Tags A, B; Match All | Pages with A and B |
| Site-wide | Search root the site root | Pages anywhere below the root, not only below the current page |
| Children of the root only | Include descendant pages off | Only the root's direct children |
| Image cards (default), Half image, Panel, Report, Statistic, Mixed | Card style | The List's card styles ([List Variations](../list/README.md#variations)) |
| Feature card | First card as feature | The first page as a large feature card, with its author |
| Rows / link cards | Display as teaser off; Links layout Rows or Cards | Rows of links, or link cards |
| Grid, horizontal scroll or carousel per breakpoint | Desktop / Tablet / Mobile display | As the List |
| Style options | Style options (Statistic compact, Dividers, Header centred, Impact cards, Elevated cards, Elevated grey) | As the List |

## Complete Authoring Example

"Related to Agentic AI" at the end of an insight page, across the site:

| Field | Value |
| ----- | ----- |
| Title / Heading type | Related to Agentic AI / H2 |
| Search root | the locale root (e.g. `/content/tcs-corp/us/en`) |
| Tags / Match | `tcs-corp:topic/agentic-ai` / Any of the tags |
| Order by / Sort order / Maximum items | Last modified / Descending / 4 |
| Display tab | Display as teaser on, Card style Image card, Desktop display Grid, Desktop columns 4 |

Result: the four most recently modified pages tagged Agentic AI (not the page itself), as image cards.

## Content and Asset Guidelines

- The cards come from each listed page's metadata: card-title, card-description, card-image, card-image-alt, eyebrow / category, tags, content-type, dates (the List's [page mapping](../list/README.md#content-and-asset-guidelines)); page owners keep them current.
- Tags are shown with their taxonomy labels (at most three per card); an eyebrow takes their place on image and feature cards.
- Choose specific tags: a broad tag with Match Any lists many pages; use Maximum items.

## Accessibility

As the List: the list is a `<ul>` of cards with headings one level below the block's title, links with their page titles (or the call to action), `announceNewTab` for Open links in a new tab, the scroller's previous / next buttons with their labels and the scroll indicator, focus rings on the card links, decorative images with an empty alt, the Accessible list label as the region's name. Authors: a meaningful Title and Heading type; pages need card image alt text.

## Data Layer and Analytics

- **Component:** `trackCardList` adds the block as `tcs-corp/components/tagged-list` (id: the Anchor ID or Component ID, else `tagged-list-{n}`), with `xdm:listSource` `tags` and `xdm:variant` (the Card style, `links` or `links-cards`), and its cards as items.
- **Interactions:** card and link clicks are captured centrally (`cmp:click`, with the card's position); the block pushes no events itself. Analytics off: `data-analytics="off"`.

| Trigger | Data-layer event | Required properties | Analytics behavior |
| ------- | ---------------- | ------------------- | ------------------ |
| Block rendered | component state (`component.{id}`) | `@type`, `parentId`, `dc:title`, `xdm:listSource`, `xdm:variant` | The list and its cards in the page's component inventory |
| Click on a card or link | `cmp:click` | `interaction`, `dc:title`, `xdm:linkURL`, `position` | The click attributed to the Tagged List and the card |

## Personalization

This block does not currently expose verified personalization behavior. No Adobe Target or AJO integration exists; every visitor sees the same tagged pages.

## Responsive Behavior

As the List ([Responsive Behavior](../list/README.md#responsive-behavior)): per breakpoint (mobile up to 640px, tablet 641–1023px, desktop 1024px and wider) a grid with its columns, a horizontal scroller (items visible, card width, buttons, indicator) or a carousel; the gaps per breakpoint.

## For Developers

- **JavaScript (`tagged-list.js`):** `readTaggedListConfig` reads the key-value rows into the List's raw configuration (Search root as a published path, Tags and Style options as lists, Style options also from the block classes, `withStyleClasses`) with the source fixed to `tags`; a saved `fallback` empty behaviour reads as the default (Show a message). `decorate` then runs the List's pipeline: `normalizeConfig`, `validateConfig`, `buildCards` (`blocks/list/list-data.js`: discovery below the root, tag matching, cards, deduplication, sorting, limit) on the pages of `getTaggedPages(config.tags, config.tagMatch)` (`utils/query-index.js`: the edge function's tagged rows where it is configured, else the whole query index, `getPages`; `buildCards` filters both the same way), redirects (`loadRedirects`) and the Authors sheet (feature card), tag labels (`resolveTags`), and renders with the card list decorator (`buildCardListHeader`, `applyCardListLayout`, `buildCardListSkeleton` in `renderWhenLoaded`, `renderCardList`, `renderCardListEmpty`, `trackCardList`).
- **CSS (`tagged-list.css`):** imports `styles/card-list.css` (all card, row, header and layout styles, keyed on `.card-list`) and the List's header CTA rule for image card lists, scoped to `.tagged-list`.
- **Input DOM:** key-value rows for `title` (with its level: `titleType` collapses into it), `description`, `link` (with `linkText`), `linkType`, `listLabel`, `rootPath`, `tagsUseCurrentPage`, `tags`, `tagMatch`, `includeDescendants`, `maxDepth`, `orderBy`, `sortOrder`, `maxItems` and the shared Display fields (`models/_card-list.json`); the Additional tab arrives as block classes.
- **Rendered DOM:** the List's (`.list-header`, `ul.list-items` of `li.list-item` with `article.list-card`, or `.list-feature`, `.list-row`, `.list-empty`); block classes `card-list`, the layout classes and `source-tags`.
- **Edge function (KB-D-124, Approved):** `GET /api/tagged-list?root=&tags=&match=` (an AEM Edge Function the CDN routes to, in its own project, not in this repository) answers with the root's index rows that have any / all of the tags (child tags match; `tags` and `cqTags` merged; Hide in navigation left out) in the index's shape `{ total, offset, limit, data }`. `taggedPagesEndpoint` (pure) uses it only with the page metadata `tagged-list-api` = `on` on the production domain (never on `*.aem.page`, `*.aem.live` or AEM author); on localhost `?tagged-list-api=local` (port 7676) or `?tagged-list-api=<port>` calls a function served on the same computer. A failed, late (3s; 15s for a function served on `127.0.0.1`, which has no fetch cache), cut (`total` above the rows) or malformed answer falls back to the query index (`pagesOfTaggedAnswer`, `test/tagged-list/edge-function.test.mjs`).
- **Edge rendering for crawlers (KB-D-125, Approved):** an edge function that serves the site's pages may render each Tagged List's cards into the page HTML (heading, card titles as links, descriptions: the pages the block lists) and keep the block's own rows in the attribute `data-block-rows` (`[[name, value HTML], ...]`), so crawlers that don't run JavaScript read the cards, not the settings. `decorate` first calls `restoreServerRows` (`utils/cells.js`): the rows are put back in place of the rendered content and the block decorates as always; a block without the attribute is unchanged. The response header `X-Tagged-List-SSR` (the number of blocks rendered) shows it ran; `test/tagged-list/server-rows.test.mjs`.
- **Shared code:** `scripts/scripts.js` `prefetchData` starts the query index, taxonomy and redirects for `.tagged-list` as for `.list` (the query index only when the edge function isn't used or another listing block is on the page); `decorators/motion-decorator.js` animates its header and cards (`CONTENT_TARGETS['tagged-list']`).

<!-- BEGIN GENERATED: files (npm run build:docs) -->

```text
blocks/tagged-list/
├── README.md
├── _tagged-list.json
├── tagged-list.css
└── tagged-list.js
```

| Decorator/Utility | Purpose | Execution or dependency point |
| ----------------- | ------- | ----------------------------- |
| [`decorators/card-list-decorator.js`](../../decorators/card-list-decorator.js) | `buildCardListHeader`, `renderCardList`, `renderCard`, `renderRow`, `renderFeature`, `applyCardListLayout`, `buildCardListSkeleton` (the List's skeleton in its own layout), `renderCardListEmpty`, `cardListId`, `cardHeadi | `tagged-list.js`: { applyCardListLayout, buildCardListHeader, buildCardListSkeleton, cardListId, renderCardList, renderCardListEmpty, trackCardList, } |
| [`decorators/skeleton-decorator.js`](../../decorators/skeleton-decorator.js) | `renderWhenLoaded` (a block from data that may take time: directly within 150ms, else after a skeleton so its section is shown; removed on success and failure), `skeletonWhile` (a skeleton in a part that fills in by itse | `tagged-list.js`: { renderWhenLoaded } |
| [`utils/card-list-config.js`](../../utils/card-list-config.js) | `normalizePresentation` (the card list settings of List and Cards, with defaults and validation), `PRESENTATION_PROPERTIES`, `kindOf` and `themeOf` (the card's Card style and Card colour: item, list, page metadata, autom | `tagged-list.js`: { contentTypeLabel, withStyleClasses } |
| [`utils/cells.js`](../../utils/cells.js) | `itemRows`, `KEY_VALUE_ITEM`, `FIELD_ROW_ITEM` (the item rows of a block: by model in the editor, by their cells on the page), `withoutTabCells` (drops the empty cell AEM renders for each dialog tab of an item model), `p | `tagged-list.js`: { restoreServerRows } |
| [`utils/data.js`](../../utils/data.js) | `loadDataSheet`, `getAuthor`, `getAuthors`, `getLocations`, `getPartners`, `getSocialLinks`, `getMediaContacts`, `getConfMedCont` (the three `data/conf-med-cont/` sheets: contacts, regions, media-contacts-config), `inReg | `tagged-list.js`: { getAuthors } |
| [`utils/environment.js`](../../utils/environment.js) | `prefersReducedMotion`, `scrollBehavior`, `isEditing`, `isInEditor`, `isAuthor` (the page is rendered by AEM author, which has no query index) | `tagged-list.js`: { isAuthor, isEditing } |
| [`utils/placeholders.js`](../../utils/placeholders.js) | `getPlaceholders`, `loadPlaceholders`, `fillPlaceholder` (UI text from the locale's placeholders, with English fallbacks) | `tagged-list.js`: { getPlaceholders } |
| [`utils/properties.js`](../../utils/properties.js) | `readProperties`, `textOf`, `isOn`, `isOnByDefault` (a toggle that defaults to on), `optionOf`, `normalizeKey`, `textSource` (key-value block properties) | `tagged-list.js`: { normalizeKey, textOf } |
| [`utils/query-index.js`](../../utils/query-index.js) | `getPages` (the current locale's pages from `/query-index.json`, or a review root's own pages from its own index, `{root}/query-index.json`, `indexUrlOf`; requests of 1,000 rows, in parallel after the first, `remainingOf | `tagged-list.js`: { getTaggedPages } |
| [`utils/redirects.js`](../../utils/redirects.js) | `loadRedirects`, `resolveRedirect`, `normalizeRedirectPath` (redirect targets from the locale's redirects sheet, loaded once) | `tagged-list.js`: { loadRedirects, resolveRedirect } |
| [`utils/site.js`](../../utils/site.js) | `LOCALES`, `DEFAULT_LOCALE`, `getLocale`, `indexRoot`, `REVIEW_ROOTS` and `REVIEW_SHEETS` (the three review roots, KB-D-068: /language-master/en for testing, /language-masters/en the language master, /design-block-master | `tagged-list.js`: { pageLink, toPublishedPath } |
| [`utils/tags.js`](../../utils/tags.js) | `readTagValues`, `parseTag`, `readTags` (tag IDs; ID-derived labels as the taxonomy fallback) | `tagged-list.js`: { readTagValues } |
| [`utils/taxonomy.js`](../../utils/taxonomy.js) | `loadTaxonomy`, `resolveTags` (tag labels from the locale's taxonomy) | `tagged-list.js`: { resolveTags } |
| [`blocks/list/list-data.js`](../../blocks/list/list-data.js) | — | `tagged-list.js`: { buildCards, normalizeConfig, normalizePath, showsFeatureAuthor, validateConfig, } |

<!-- END GENERATED: files -->

## Extending the Block

1. A new tag option: add the field to `_tagged-list.json` and, if it changes discovery, to `blocks/list/list-data.js` (shared with the List: keep the List's behaviour); `npm run build:json`, `npm run lint`, unit tests in `test/list/`.
2. A display option belongs in `models/_card-list.json` / `utils/card-list-config.js` / the card list decorator so List, Cards and Tagged List get it together.
3. Follow the AEM delivery rules (no Text / Title / Type / Alt / MimeType suffixes for values that must be read, no sample content in the template); `npm run build:docs`, `npm run build:modules` after import changes.

## For Site Administrators

- Pages are listed only once published and indexed: the query index (`helix-query.yaml`) must index `tags`, `cqTags` and the card columns; reindex after changing it.
- Tag labels come from the locale's taxonomy (`/{locale}/taxonomy.json`); missing labels show the tag ID.
- Redirects sheets change the cards' links (the List's behaviour).
- **Edge function (optional, KB-D-124):** off until configured. Deploy the function (AEM Edge Functions), route `/api/tagged-list` to it on the production domain (CDN configuration; query strings kept), then set the bulk metadata column `tagged-list-api` = `on` for the pages. No IDs or tokens in this repository. Its answers are cached for 5 minutes, so a newly published or tagged page can take up to 5 minutes to appear there.

## For Architects

- **Role:** a presentational listing of indexed pages, client-side, no repository queries.
- **Reuse:** no copy of the List's logic: it imports `blocks/list/list-data.js` and the shared card list modules; a change there changes List and Tagged List together. The overlap with the List's Tagged pages source is recorded in [decision-log.md](../../docs/handover/knowledge-base/decision-log.md) (KB-D-123, Approved).
- **Dependencies:** `blocks/list/list-data.js`, `decorators/card-list-decorator.js`, `decorators/skeleton-decorator.js`, `utils/card-list-config.js`, `utils/query-index.js`, `utils/redirects.js`, `utils/taxonomy.js`, `utils/data.js`, `utils/site.js`, `utils/tags.js`, `utils/placeholders.js`, `utils/properties.js`, `utils/environment.js`.
- **Caching:** the query index, taxonomy and redirects load once per page and are shared with the other listing blocks; an edge function answer is requested once per page and tag set, and cached by the CDN for 5 minutes.
- **Integration:** the edge function (KB-D-124, Approved) is optional; the block works the same without it.
- **Crawlability (KB-D-125, Approved):** the cards are built in the browser, so crawlers that don't run JavaScript (most AI crawlers) read only the block's settings unless the edge renders the block into the HTML (For Developers). The rendering is the same for every visitor (no user-agent checks) and lists the pages the block lists.

## For QA and Support Teams

| Test ID | Scenario | Configuration | Expected result |
| ------- | -------- | ------------- | --------------- |
| TAGGED-LIST-QA-01 | Any of the tags | Search root the site root, Tags `service/ai`, Maximum items 4 | Four image cards of pages tagged AI |
| TAGGED-LIST-QA-02 | All of the tags | Tags `service/ai`, `industry/banking`, Match All | Only pages with both tags |
| TAGGED-LIST-QA-03 | No match | A tag no page has | "There are no items to show." (or the Empty message) |
| TAGGED-LIST-QA-04 | Hide when empty | When there are no items Hide the list | The block and its section hidden on the published page |
| TAGGED-LIST-QA-05 | Current page | The page itself has the tag | It isn't listed |
| TAGGED-LIST-QA-06 | Parity with the List | The same settings in a List with source Tagged pages | The same cards, markup and layout |
| TAGGED-LIST-QA-07 | Display | Panel cards, feature card, rows, link cards, carousel | As the List |
| TAGGED-LIST-QA-08 | Editor | Universal Editor | The hint that the pages show on the published page; with no tags, the set-up hint |
| TAGGED-LIST-QA-09 | Data layer | Load the page | `component.{id}` with `@type` `tcs-corp/components/tagged-list`, `xdm:listSource` `tags` |
| TAGGED-LIST-QA-10 | List unchanged | A List on the same page | It renders as before |
| TAGGED-LIST-QA-11 | Edge function | Locally with the function served on port 7676, the page opened with `?tagged-list-api=local` | One `/api/tagged-list` request per list; the same cards as without the parameter |
| TAGGED-LIST-QA-12 | Edge function down | As QA-11 with the function stopped | The same cards, from the query index |
| TAGGED-LIST-QA-13 | Crawlable HTML | The page served by the edge function, its HTML without JavaScript | Header `X-Tagged-List-SSR: 1`; the block's heading, card titles linking to the listed pages and descriptions; none of the settings (`tabletMode`, `rootPath`, ...) as text |
| TAGGED-LIST-QA-14 | Rendered page | The same page in the browser | The block's cards as without the edge rendering; no `data-block-rows` left on the block |

## Troubleshooting

| Symptom | Likely cause | Diagnostic steps | Resolution | Verification |
| ------- | ------------ | ---------------- | ---------- | ------------ |
| No cards | No published page below the root has the tags | Open the site root's `query-index.json`; look for the tag in `tags` / `cqTags` | Set the Search root, check the tags, publish the pages | The cards appear |
| Only pages below the current page | Search root empty, Use the current page when empty on | Check the Search root | Set the Search root | Pages from the whole root |
| Tag IDs instead of labels | No taxonomy label | Open `/{locale}/taxonomy.json` | Add the tag to the taxonomy and publish it | Labels shown |
| Cards in the editor missing | AEM author has no query index | — | Check the published page | Cards on the published page |
| The edge function isn't called | Not switched on, or a host it is never used on | Check the page's `tagged-list-api` metadata and the host (not `*.aem.page` / `*.aem.live`); locally add `?tagged-list-api=local` | Set the metadata on the production pages | A `/api/tagged-list` request in the browser's network panel |
| The edge function is called but the index loads too | Its answer failed, took more than 3s (15s for a function on `127.0.0.1`), or was cut (`total` above its rows); or another listing block is on the page | Open the `/api/tagged-list` request: status, `total`, `data` | Fix the function or its route (CORS for local testing) | Only the `/api/tagged-list` request |

## Performance Considerations

- The query index is loaded once per page (shared with List, Filter List and Canvas), started at the beginning of the lazy phase (`prefetchData`); with the edge function, a page whose only listing blocks are Tagged Lists loads just their tagged rows (a few KB instead of the whole index); data later than 150ms shows a skeleton (no section held back).
- Images lazy by default (Image loading Eager only for a list in the first section).

## Security and Privacy

Links come from the query index (or the edge function's copy of its rows) and the redirects sheets (`isSafeUrl` in the card code); the edge function address is a fixed path on the site's own domain (locally only `127.0.0.1` with a port), never a URL from the page; no personal data is collected; the data layer records the list and its cards' titles and URLs.

## Known Limitations

| Limitation | Impact | Workaround | Planned correction |
| ---------- | ------ | ---------- | ------------------ |
| Pages come from the query index | Unpublished or not indexed pages aren't listed | Publish and reindex | Not planned |
| Cards built in the browser | Crawlers that don't run JavaScript see the settings, not the cards | Serve the pages through the edge rendering (KB-D-125) | KB-D-125 (Approved) |
| No query index in Universal Editor | The editor shows a hint, not the cards | Check the published page | Not planned |
| Offered in Sections only | Not in the Columns Container or Tabs Container filters | Use a List with source Tagged pages there | Not recorded (adding it changes those blocks' filters) |
| No List Items / overrides | A card can't be changed in the block | Change the page's metadata, or use a List (Fixed list) | Not planned |

## Related Documentation

- [Blocks documentation](../README.md), [List](../list/README.md), [Filter List](../filter-list/README.md), [Cards](../cards/README.md)
- Model: [_tagged-list.json](./_tagged-list.json), shared [_card-list.json](../../models/_card-list.json)
- Code: [list-data.js](../list/list-data.js), [card-list-decorator.js](../../decorators/card-list-decorator.js), [card-list-config.js](../../utils/card-list-config.js), [card-list.css](../../styles/card-list.css), [query-index.js](../../utils/query-index.js)
- Tests: [list-data.test.mjs](../../test/list/list-data.test.mjs), [query-index-tags.test.mjs](../../test/list/query-index-tags.test.mjs), [tagged-list.test.mjs](../../test/tagged-list/tagged-list.test.mjs), [edge-function.test.mjs](../../test/tagged-list/edge-function.test.mjs), [server-rows.test.mjs](../../test/tagged-list/server-rows.test.mjs)

<!-- BEGIN GENERATED: usage (npm run build:docs) -->

No block library or curated design page using this block was recorded in the library snapshot.

Project-wide standards: [knowledge base](../../docs/handover/knowledge-base/README.md) ([block governance](../../docs/handover/knowledge-base/blocks.md)).

<!-- END GENERATED: usage -->

## Change History

| Version | Change | Source | Date |
| ------- | ------ | ------ | ---- |
| — | Edge rendering for crawlers: the block restores its rows from `data-block-rows` (`restoreServerRows`, `utils/cells.js`) when an edge function rendered its cards into the HTML | Requested by the user, branch list-tags; KB-D-125 (Approved) | 30 December 2026 |
| — | Optional Tagged List edge function (`/api/tagged-list`, AEM Edge Functions): the tagged rows instead of the whole index where it is switched on (metadata `tagged-list-api` = `on`; locally `?tagged-list-api=local`), the query index as the fallback | Requested by the user, branch list-tags; KB-D-124 (Approved) | 29 December 2026 |
| — | The Tagged List block: the List's Tagged pages source as a block of its own (Content: header, Search root, Tags, Match, depth, order, maximum; Display: the List's; Additional), reusing the List's data code and the shared card list code and styles; the List unchanged | Requested by the user, branch list-tags; KB-D-123 (Approved) | 29 December 2026 |
