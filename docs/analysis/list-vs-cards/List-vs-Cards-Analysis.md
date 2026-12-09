# List Block vs Cards Block: Capability Analysis

**Project:** TCS Corporate website (AEM Edge Delivery Services, Universal Editor)
**Scope:** the List block (`blocks/list`) and the Cards block (`blocks/cards`), compared against the 15 reference designs of the documents "Card Components: Page Mapping and Implementation Notes" and "Figma / React Audit and Carousel Specification"
**Basis:** the current code on branch `feature/tarun` (commit 8c2c4b3, including the Elevated cards options of PR #351)
**Date:** 9 December 2026

## 1. Summary

- The List and Cards blocks share **one renderer, one stylesheet and one set of presentation settings**: every card style, card colour, hover effect, layout (grid, horizontal scroll, carousel per breakpoint) and Style option is available in both.
- They differ in **where the content comes from**. A List Item is a **link to a page** whose metadata fills the card. A Card holds **all of its content itself**.
- Seven capabilities exist only in Cards (C1 to C7, section 3). The most important: **cards without a link** (C1) and **extra buttons per card** (C2).
- Of the 15 reference designs, **only one (image 02) truly requires the Cards block**. Three more (01, 05, 06) need Cards only if their cards are not links. All others can already be built with the List block.
- Bringing the Cards-only capabilities to List is mainly **model and data work**: the shared renderer already draws them.

## 2. The two blocks

| | List | Cards |
|---|---|---|
| Purpose | Lists pages: child pages, tagged pages, or a fixed list of pages and links | Shows manually authored cards, not tied to pages |
| Item | List Item: a link to a page; the page's metadata (title, description, image, eyebrow, tags, dates, reading time, author) fills the card; the item's own fields override it field by field | Card: image, eyebrow, title, rich text, label, tags, date, content label, reading time, link, call to action and up to two buttons, all typed in the card |
| Shared | Card styles (Image, Half image, Panel, Report, Statistic, Mixed), Card colour, Image ratio, Panel height, Card hover effect, First card as feature, Show options, Layout per breakpoint, Scroll settings, Style options (Compact statistic title, Dividers, Header centred, Impact cards, Elevated cards, Elevated cards grey), rows of links | Same |
| Code | `blocks/list/list.js`, `blocks/list/list-data.js` | `blocks/cards/cards.js`, `blocks/cards/cards-data.js` |
| Shared code | `decorators/card-list-decorator.js`, `styles/card-list.css`, `utils/card-list-config.js`, `models/_card-list.json` | Same |

## 3. Capabilities available in Cards but not in List

| # | Capability (Cards) | List today | Reference images |
|---|---|---|---|
| C1 | Cards without a link (an image, a title and a text only) | Not possible: every List Item needs a link; an item without one is not shown (the Link field is required; `resolveFixedItems` leaves it out) | 01, 02, 05, 06 (statistic, value and award cards are usually not links) |
| C2 | Two extra buttons per card (CTA 1, CTA 2): each with its own link, text, style and new-window target | One call to action only, which is the card's own link (Call to action label and CTA style) | 02 ("Our Research" and "Our Partners") |
| C3 | Label at the bottom of Panel cards (together with the buttons) | Shown on Statistic cards only; on Panel cards it needs the CTA buttons, so it is Cards only | 02 (if built as Panel cards) |
| C4 | More button styles: Secondary or Primary with or without the arrow, Text link | CTA style: Text link, Primary, Secondary (with the arrow only) | 02, 07 (if buttons without arrows are wanted) |
| C5 | Rich text description (bold, links, lists) | Plain text: the item's Description or the page description | None of the 15 |
| C6 | Typed date, content label and reading time | From the linked page's metadata only (publish or modified date, content-type, reading-time) | 10, 11, 14 (only for external links or pages without that metadata) |
| C7 | Title size 96px and 48px (besides H1 to H6) | H1 to H6 only | 01 (if the large figures are typed as 96 / 48px titles) |

## 4. Capabilities available in List but not in Cards

| Capability (List) | Cards today |
|---|---|
| Sources: child pages and tagged pages, sort order, maximum items, redirects, "when there are no items" | Not available |
| Feature card author (Authors sheet), Show author on feature card | Not available (no author) |
| Links layout Cards (link cards with Display as teaser off) | Not available (rows only) |
| Card colour Blue (#4673DB) | Not offered on the Card |
| Per-item Show toggles, Hide Title, Title and Description colour, per-item Card hover effect | Not available |
| CTA style for the card's own call to action (e.g. an outlined "Read more") | Only through CTA 1 |
| Show content type (image cards) | Not available |

## 5. The 15 reference designs

| # | Design | List | Cards | Cards-only need |
|---|---|---|---|---|
| 01 | Global scale, shared ambition (statistic cards) | Only if every card is a link (C1) | Yes | C1. A card with two figures and the "Previous 1 2 3 Next" pagination are possible in neither block |
| 02 | Grey cards with buttons | No (two buttons, cards without links) | Yes | C1, C2 (C3, C4) |
| 03 | Blue panel carousel | Yes (Card colour Blue) | Blue missing | Reverse gap (Blue) |
| 04 | ESG + (Elevated cards) | Yes | Yes | None |
| 05 | Industry Recognition (Elevated cards, grey) | Only with links (C1) | Yes | C1 |
| 06 | The solution brings together (Impact cards) | Only with links (C1) | Yes | C1 |
| 07 | Recent studies (outlined "Read more") | Yes (CTA style Secondary) | Yes (through CTA 1) | None |
| 08 | Lists: text and arrow (rows) | Yes | Yes | None |
| 09 | Four-column theme cards (panels) | Yes | Yes | None |
| 10 | Article cards row | Yes (date from the page) | Yes (typed date) | None |
| 11 | Article card | Yes | Yes | None |
| 12 | Case study card | Yes | Yes | None |
| 13 | Featured card with author | Yes | No author | Reverse gap (author) |
| 14 | News and events row | Yes | Yes | None |
| 15 | Three-column article list (link cards) | Yes (Links layout Cards) | No | Reverse gap (Links layout) |

## 6. What it would take to offer the Cards-only experiences in List

| # | Change in the List block | Work | Effort | Risk |
|---|---|---|---|---|
| C1 | Make the List Item's link optional (Fixed list); show items without a link as non-linked cards | Model: Link no longer required. Data (`list-data.js`): build a card from the item's own fields when there is no link. Universal Editor: change the placeholder rule for items without a link | Medium | Changes a core rule of the List ("a list of pages"); Child pages and Tagged pages are not affected |
| C2, C3 | Add CTA 1 and CTA 2 (link, text, style, target) to the List Item | Model: eight fields in the Link tab (no new tab). Data: map them with the existing `ctasOf`. The renderer already draws the buttons and the Panel Label | Medium | Every List Item gets eight more cells; `ITEM_LAYOUT` and `itemLayoutFor` must keep reading items authored before (positional cells; existing tests cover the pattern) |
| C4 | Add the "no arrow" button styles to the List Item's CTA style | Model options; the CSS exists | Small | Low |
| C5 | Rich text description on the List Item | A rich text field, or Description changed to rich text (existing values stay readable); data: pass it as the card body | Small to medium | Universal Editor field change |
| C6 | Typed date, content label and reading time on the List Item | Three fields; the item's value wins over the page's | Small | More `ITEM_LAYOUT` cells |
| C7 | Title size 96 and 48px on the List Item | Two options; the CSS exists | Small | Low |

Every change follows the project's AEM delivery rules (for example no `Text`, `Title`, `Type`, `Alt` or `MimeType` field names for values that must be read on their own), stays within the List Item's three dialog tabs, and needs `ITEM_LAYOUT` updates, unit tests and README updates. C1 changes what a List is and needs a decision-log entry. No renderer or style work is needed for C2, C3, C4, C5 or C7.

## 7. Reverse gaps (List capabilities missing in Cards)

- Card colour **Blue** on the Card (needed by image 03 if built with Cards): one option, small.
- A **CTA style** for the Card's own call to action (image 07 without CTA 1): one field, small.
- Feature card **author** in Cards: would need an author field or the Authors sheet; medium.

## 8. Recommendation

1. **Keep the roles clear.** List for page-driven content (news, insights, articles, child pages); Cards for hand-authored content (statistics, values, awards, cards with buttons). With this split, image 02 and the non-linked 01, 05 and 06 use Cards without any development.
2. **If one block must cover everything,** add to the List in this order: C1 (cards without a link; the largest gap), then C2 and C3 (buttons and Label, for image 02), then the small items C4, C6 and C7, and C5 only when a design needs rich text.
3. **Close the small reverse gaps in Cards:** Card colour Blue and a CTA style for the Card's own call to action.

## Appendix: reference images

The 15 reference images are embedded in the PDF version of this document (`List-vs-Cards-Analysis.pdf`, same folder).
