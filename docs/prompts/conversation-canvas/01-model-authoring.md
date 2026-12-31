# Conversation Canvas: content model and authoring contract (rebuild specification, part 1)

Source of truth: repository `the site repository`, branch `Praneeth` (HEAD f97039b, working tree clean).
Files read: `blocks/conversation-canvas/_conversation-canvas.json` (1,330 lines, complete JSON in Appendix A), `blocks/conversation-canvas/README.md` (authoring sections), `models/_section.json`, `blocks/columns-container/_columns-container.json`, `blocks/footer/_footer.json`, `models/_page.json`, generated `component-definition.json`, `component-models.json`, `component-filters.json`. The reading code (`conversation-canvas.js` `readBlock`, `FIELDS`, `COLLAPSED`, placeholder calls) was checked so that section 4 states what the JS actually reads.

Verified: the two models in the generated `component-models.json` are identical (deep-equal) to the models in `_conversation-canvas.json`. In the generated `component-definition.json` the two definitions are in the group titled **"Blocks"** (ids `conversation-canvas`, `conversation-canvas-button`), identical to the source.

Naming rule (README): "the requirement and Figma say "Canvas" (sometimes "Canva" / "floating Canva"). The block keeps its technical name `conversation-canvas` (classes `conversation-canvas-*`, component "Conversation Canvas") so authored content and styles don't break."

README header table:

| Attribute | Value |
| --------- | ----- |
| Technical name | `conversation-canvas` |
| Display name | Conversation Canvas |
| Block type | Key-value block (one row per property) with item children |
| Status | Active |
| Parent / children | Added to a Section or a Columns Container column (also a section of the nav page or of the footer canvas page); children: Conversation Canvas Button (`conversation-canvas-button`) |
| Owner / version / date | Not recorded / Not recorded / Not recorded |

---

## 1. Component definitions (verbatim)

```json
"definitions": [
  {
    "title": "Conversation Canvas",
    "id": "conversation-canvas",
    "plugins": {
      "xwalk": {
        "page": {
          "resourceType": "core/franklin/components/block/v1/block",
          "template": {
            "name": "Conversation Canvas",
            "model": "conversation-canvas",
            "filter": "conversation-canvas",
            "key-value": true
          }
        }
      }
    }
  },
  {
    "title": "Conversation Canvas Button",
    "id": "conversation-canvas-button",
    "plugins": {
      "xwalk": {
        "page": {
          "resourceType": "core/franklin/components/block/v1/block/item",
          "template": {
            "name": "Conversation Canvas Button",
            "model": "conversation-canvas-button"
          }
        }
      }
    }
  }
]
```

| id | title | resourceType | template.name | template.model | template.filter | template.key-value |
| -- | ----- | ------------ | ------------- | -------------- | --------------- | ------------------ |
| `conversation-canvas` | Conversation Canvas | `core/franklin/components/block/v1/block` | Conversation Canvas | `conversation-canvas` | `conversation-canvas` | `true` |
| `conversation-canvas-button` | Conversation Canvas Button | `core/franklin/components/block/v1/block/item` | Conversation Canvas Button | `conversation-canvas-button` | — | — (absent) |

No sample content in the templates (README "Extending the Block": "No sample content in definition templates.").

---

## 2. Models (every field, in order)

The exact JSON is in Appendix A (copy it verbatim for a rebuild). Below, every field in file order with every attribute. "—" means the attribute is absent in the JSON. Descriptions are verbatim (including typographic quotes ’ “ ” where the JSON has them).

### 2.1 Model `conversation-canvas` (42 entries: 2 tabs, 2 containers with 2 + 7 sub-fields, 29 other fields)

#### Tab 1: Content

| # | component | name | label | valueType | value (default) | other attributes |
| - | --------- | ---- | ----- | --------- | --------------- | ---------------- |
| 1 | `tab` | `contentTab` | Content | — | — | — |
| 2 | `select` | `classes` | Canvas Style | `string` | `""` | options, description |
| 3 | `select` | `classes_journey` | Floating journey | `string` | `""` | options, description, condition |
| 4 | `select` | `classes_actions` | Quick actions | `string` | `""` | options, description, condition |
| 5 | `select` | `classes_glow` | Glow | `string` | `""` | options, description (no condition) |
| 6 | `select` | `classes_pillhover` | Pill hover | `string` | `""` | options, description, condition |
| 7 | `select` | `classes_searchstate` | Search bar state | `string` | `""` | options, description, condition |
| 8 | `select` | `bgStyle` | BG Style | `string` | `"default"` | options, condition (no description) |
| 9 | `reference` | `backgroundImage` | BG Background Image | `string` | — | `"multi": false` |
| 10 | `reference` | `icon` | Icon | `string` | — | `"multi": false` |
| 11 | `text` | `iconAlt` | Icon Alt Text | `string` | — | — |
| 12 | `text` | `eyebrow` | Eyebrow | `string` | — | `"placeholder": "Infrastructure to Intelligence"` |
| 13 | `text` | `title` | Title | `string` | — | `"placeholder": "Statistic"` |
| 14 | `select` | `titleSize` | Title Type | `string` | `""` | options |
| 15 | `richtext` | `text` | Text | `string` | `""` | — |
| 16 | `container` | `menu` | Menu | — | — | `"collapsible": true`, `fields` (16a, 16b) |
| 16a | `aem-content` | `menuRootPath` | Menu root path | `string` | — | — |
| 16b | `number` | `menuDepth` | Menu depth | `number` | `1` | `"min": 1`, `"max": 3` |
| 17 | `select` | `classes_navstyle` | Navigation style | `string` | `""` | options, description, condition |
| 18 | `container` | `searchBar` | Search bar | — | — | `"collapsible": true`, `fields` (18a–18g) |
| 18a | `text` | `searchPlaceholder` | Search bar water mark | `string` | — | `"placeholder": "Ask us a question"` |
| 18b | `reference` | `searchAudioIcon` | Search bar audio icon | `string` | — | `"multi": false` |
| 18c | `text` | `searchAudioIconAlt` | Search bar audio icon alt text | `string` | — | — |
| 18d | `select` | `searchButtonStyle` | Search bar button icon type | `string` | `"primary"` | options |
| 18e | `text` | `searchButtonLabel` | Search bar button icon type hover text | `string` | — | `"placeholder": "Submit"` |
| 18f | `aem-content` | `searchPage` | Search page | — (absent) | — | description |
| 18g | `reference` | `searchButtonIcon` | Search bar button icon | `string` | — | description, `"multi": false` |

#### Tab 2: Additional

| # | component | name | label | valueType | value (default) | other attributes |
| - | --------- | ---- | ----- | --------- | --------------- | ---------------- |
| 19 | `tab` | `additionalTab` | Additional | — | — | — |
| 20 | `text` | `classes_anchor` | Anchor ID | `string` | — | description, validation |
| 21 | `boolean` | `classes_hideblock` | Hide block | `boolean` | `false` | description |
| 22 | `select` | `classes_animation` | Animation Type | `string` | `""` | description, options |
| 23 | `select` | `classes_animationspeed` | Motion Speed | `string` | `""` | description, options, condition |
| 24 | `select` | `classes_animationtrigger` | Animation Trigger | `string` | `""` | description, options, condition |
| 25 | `select` | `classes_bganimation` | Background animation | `string` | `""` | description, options |
| 26 | `select` | `classes_paddingleft` | Padding left | `string` | `""` | options (prefix `pl-`) |
| 27 | `select` | `classes_paddingright` | Padding right | `string` | `""` | options (prefix `pr-`) |
| 28 | `select` | `classes_paddingtop` | Padding top | `string` | `""` | options (prefix `pt-`) |
| 29 | `select` | `classes_paddingbottom` | Padding bottom | `string` | `""` | options (prefix `pb-`) |
| 30 | `select` | `classes_marginleft` | Margin left | `string` | `""` | options (prefix `ml-`) |
| 31 | `select` | `classes_marginright` | Margin right | `string` | `""` | options (prefix `mr-`) |
| 32 | `select` | `classes_margintop` | Margin top | `string` | `""` | options (prefix `mt-`) |
| 33 | `select` | `classes_marginbottom` | Margin bottom | `string` | `""` | options (prefix `mb-`) |

Key order inside each JSON field object differs per field (e.g. `classes_journey` has `description` before `value`/`options`; `classes_animation` has `value` before `description`). Appendix A preserves it.

#### Field details (descriptions verbatim, options in order as `name` → `value`)

**2 `classes` — Canvas Style** (select, string, value `""`)
- Options: `Default` → `""`; `Primary (sticky)` → `"primary"`; `Secondary` → `"secondary"`.
- Description: "Default: the ask-us panel (title, text, search row, quick actions). Primary (sticky): only a search and site navigation dock, floating at the bottom of the window from the top of the page to the footer. Secondary: the topic exploration panel (Default with the glows reversed and suggestion filters a script can fill)."
- Condition: none.

**3 `classes_journey` — Floating journey** (select, string, value `""`)
- Description: "Default and Secondary. Floats and docks: the search row stays in place, floats once scrolled past and lands on the next Canvas, until the footer Canvas. Stays in place: the row never floats; a floating row lands on it while it is on screen. The footer Canvas never floats; Primary always floats."
- Options: `Floats and docks` → `""`; `Stays in place` → `"nofloat"`.
- Condition: `{ "!==": [ { "var": "classes" }, "primary" ] }`

**4 `classes_actions` — Quick actions** (select, string, value `""`)
- Description: "How the button items look. Auto: pills in page sections, buttons in the footer (Figma). Pills: filter-tag pills without arrows. Buttons: as each item is authored (view and type)."
- Options: `Auto` → `""`; `Pills` → `"action-pills"`; `Buttons` → `"action-buttons"`.
- Condition: `{ "!==": [ { "var": "classes" }, "primary" ] }`

**5 `classes_glow` — Glow** (select, string, value `""`)
- Description: "The glow animation of the search bar and the pills (#0076DF and #F5A623 at 30%): on hover on desktop, on click on tablet and mobile. Twin comets: 4.5s, even taper, long blue-to-yellow glow, standard ease. Long and soft: 6s, very long glow, wide halo, gentle ease. Short and Sharp: 4s, shorter glow, tight blur, strong ease. Four lobes: 5s, four glows, four eased quarter-turns. Fat head comet: 6s, fat front and a long thin tail. Wide halo: 5s, very soft and wide, low opacity. Slow breathing: 8s, longest and gentlest. Blue only: 4.5s, single blue glow."
- Options: `Twin comets` → `""`; `Long and soft` → `"glow-long-and-soft"`; `Short and Sharp` → `"glow-short-and-sharp"`; `Four lobes` → `"glow-four-lobes"`; `Fat head comet` → `"glow-fat-head-comet"`; `Wide halo` → `"glow-wide-halo"`; `Slow breathing` → `"glow-slow-breathing"`; `Blue only` → `"glow-blue-only"`.
- Condition: **none** (shown for Primary too).

**6 `classes_pillhover` — Pill hover** (select, string, value `""`)
- Description: "How the quick action pills react on hover and keyboard focus. Glow: the Glow animation turns round the pill (on tap on tablet and mobile). Grey: the pill turns grey (#B2B2B2) with black text, without the glow."
- Options: `Glow` → `""`; `Grey` → `"pill-hover-grey"`.
- Condition: `{ "!==": [ { "var": "classes" }, "primary" ] }`

**7 `classes_searchstate` — Search bar state** (select, string, value `""`)
- Description: "Default state: the field with the mic and the search button (an arrow, or the Search bar button icon); it glows on hover on desktop and on click on tablet and mobile (Glow). Focused state with glow animation: only the field, without icons; it glows while it has the focus (on click or tap) on every screen, Enter searches. Both show \"Type your question...\" while the visitor is in the field." (JSON-escaped quotes `\"` as in the file.)
- Options: `Default state` → `""`; `Focused state with glow animation` → `"search-focus-glow"`.
- Condition: `{ "!==": [ { "var": "classes" }, "primary" ] }`

**8 `bgStyle` — BG Style** (select, string, value `"default"`)
- Options: `Default` → `"default"`; `Dark (Primary)` → `"dark"`.
- Condition: `{ "===": [ { "var": "classes" }, "primary" ] }`
- No description.

**9 `backgroundImage` — BG Background Image** (reference, string, `"multi": false`). No description, no condition.

**10 `icon` — Icon** (reference, string, `"multi": false`).

**11 `iconAlt` — Icon Alt Text** (text, string). Collapses into `icon` (name ends with `Alt`).

**12 `eyebrow` — Eyebrow** (text, string, `"placeholder": "Infrastructure to Intelligence"`).

**13 `title` — Title** (text, string, `"placeholder": "Statistic"`).

**14 `titleSize` — Title Type** (select, string, value `""`)
- Options: `Default` → `""`; `Bigger Title` → `"bigger"`; `Medium Title` → `"medium"`.

**15 `text` — Text** (richtext, string, value `""`).

**16 `menu` — Menu** (container, `"collapsible": true`; no valueType)
- 16a `menuRootPath` — Menu root path (aem-content, string).
- 16b `menuDepth` — Menu depth (number, valueType `number`, value `1`, `"min": 1`, `"max": 3`).

**17 `classes_navstyle` — Navigation style** (select, string, value `""`)
- Description: "Primary (sticky): the site navigation as pills or as text links (Figma “No Pill”)."
- Options: `Pills` → `""`; `Text links` → `"text-links"`.
- Condition: `{ "===": [ { "var": "classes" }, "primary" ] }`

**18 `searchBar` — Search bar** (container, `"collapsible": true`)
- 18a `searchPlaceholder` — Search bar water mark (text, string, `"placeholder": "Ask us a question"`).
- 18b `searchAudioIcon` — Search bar audio icon (reference, string, `"multi": false`).
- 18c `searchAudioIconAlt` — Search bar audio icon alt text (text, string). Collapses into `searchAudioIcon`.
- 18d `searchButtonStyle` — Search bar button icon type (select, string, value `"primary"`); options `Primary` → `"primary"`; `Secondary` → `"secondary"`; `Tertiary` → `"tertiary"`.
- 18e `searchButtonLabel` — Search bar button icon type hover text (text, string, `"placeholder": "Submit"`).
- 18f `searchPage` — Search page (aem-content; **no valueType**). Description: "The page that shows search results (opened with ?q=the query). Without it, and without a search integration, visitors are told search isn’t available."
- 18g `searchButtonIcon` — Search bar button icon (reference, string, `"multi": false`). Description: "An image for the icon of the search button (a square SVG or PNG, shown on its own at 1.25rem, in its own colours). Empty: the arrow pointing right on its round grey button. The button's name for screen readers is the hover text."

**19 `additionalTab` — Additional** (tab).

**20 `classes_anchor` — Anchor ID** (text, string)
- Description: "A unique ID of the block on the page, starting with anchor-, e.g. anchor-our-services; link to it with #anchor-our-services."
- Validation: `{ "regExp": "^anchor-[a-z0-9][a-z0-9-]*$", "customErrorMsg": "Start with anchor-, then lower-case letters, digits and hyphens." }`

**21 `classes_hideblock` — Hide block** (boolean, valueType `boolean`, value `false`)
- Description: "Hides the whole block on the page until it is turned off (shown faded in the editor)."

**22 `classes_animation` — Animation Type** (select, string, value `""`)
- Description: "How the block's content appears; repeated items (cards, list items, accordion items, columns) appear one after another. None: shown as is. Not played in the editor or when the visitor prefers reduced motion."
- Options: `None` → `""`; `Fade in` → `"motion-fade-in"`; `Fade up` → `"motion-fade-up"`; `Fade down` → `"motion-fade-down"`; `Fade left` → `"motion-fade-left"`; `Fade right` → `"motion-fade-right"`; `Slide up` → `"motion-slide-up"`; `Slide down` → `"motion-slide-down"`; `Slide left` → `"motion-slide-left"`; `Slide right` → `"motion-slide-right"`; `Scale in` → `"motion-scale-in"`.

**23 `classes_animationspeed` — Motion Speed** (select, string, value `""`)
- Description: "How fast the block's animations run (Animation Type 0.3 / 0.6 / 0.9 s; the Background animation takes 1.5 times as long)."
- Options: `Medium` → `""`; `Fast` → `"motion-fast"`; `Slow` → `"motion-slow"`.
- Condition (verbatim):
```json
{ "or": [
  { "and": [ { "var": "classes_animation" }, { "!==": [ { "var": "classes_animation" }, "" ] } ] },
  { "and": [ { "var": "classes_bganimation" }, { "!==": [ { "var": "classes_bganimation" }, "" ] } ] }
] }
```

**24 `classes_animationtrigger` — Animation Trigger** (select, string, value `""`)
- Description: "When the block's animations run. On Scroll: when the block comes into view (at once if it is in view when the page opens). On Page Load: as soon as the block is ready, wherever it is on the page."
- Options: `On Scroll / Viewport Entry` → `""`; `On Page Load` → `"motion-on-load"`.
- Condition: identical to 23.

**25 `classes_bganimation` — Background animation** (select, string, value `""`)
- Description: "How the block's background (its colour, image or overlay as set in the block) appears. It doesn't animate the content: see Animation Type. Motion Speed and Animation Trigger apply to it too. Not played in the editor or when the visitor prefers reduced motion."
- Options: `None` → `""`; `Fade in` → `"bg-motion-fade-in"`; `Reveal from the centre` → `"bg-motion-reveal"`; `Wipe left to right` → `"bg-motion-wipe-right"`; `Wipe right to left` → `"bg-motion-wipe-left"`; `Wipe bottom to top` → `"bg-motion-wipe-up"`; `Scale reveal` → `"bg-motion-scale"`.

**26–33 spacing selects** (`classes_paddingleft|paddingright|paddingtop|paddingbottom|marginleft|marginright|margintop|marginbottom`; labels "Padding left", "Padding right", "Padding top", "Padding bottom", "Margin left", "Margin right", "Margin top", "Margin bottom"; select, string, value `""`; no description, no condition). Each has the same 15 options with its prefix `P` ∈ {`pl`, `pr`, `pt`, `pb`, `ml`, `mr`, `mt`, `mb`}, in this order:
`Default` → `""`; `0 (none)` → `P-0`; `0.25rem (space-100)` → `P-100`; `0.5rem (space-200)` → `P-200`; `0.75rem (space-300)` → `P-300`; `1rem (space-400)` → `P-400`; `1.25rem (space-500)` → `P-500`; `1.5rem (space-600)` → `P-600`; `2rem (space-800)` → `P-800`; `2.5rem (space-1000)` → `P-1000`; `3rem (space-1200)` → `P-1200`; `4rem (space-1600)` → `P-1600`; `5rem (space-2000)` → `P-2000`; `6rem (space-2400)` → `P-2400`; `7.5rem (space-3000)` → `P-3000`.

#### Dialog visibility summary (from the conditions)

| Field | Default (`""`) | Secondary | Primary (sticky) |
| ----- | -------------- | --------- | ---------------- |
| Floating journey, Quick actions, Pill hover, Search bar state | shown | shown | hidden |
| BG Style, Navigation style | hidden | hidden | shown |
| Glow and every other field (incl. intro, background, icon, Menu, Search bar, Additional tab) | shown | shown | shown |
| Motion Speed, Animation Trigger | only when Animation Type or Background animation is non-empty (any style) | | |

README: "the dialog shows only the fields of the chosen Canvas Style" and "Primary renders only the floating dock: intro, background and buttons aren't shown."

### 2.2 Model `conversation-canvas-button` (6 fields, no tabs)

| # | component | name | label | valueType | value | options | condition |
| - | --------- | ---- | ----- | --------- | ----- | ------- | --------- |
| 1 | `aem-content` | `link` | Link | — (absent) | — | — | — |
| 2 | `text` | `linkText` | Text | — (absent) | — | — | — (collapses into `link`) |
| 3 | `text` | `linkTitle` | Title | — (absent) | — | — | — (collapses into `link`) |
| 4 | `select` | `buttonView` | Views | `string` | `"button"` | `Button` → `button`; `Icon` → `icon`; `Link` → `link` | — |
| 5 | `select` | `buttonVariant` | Type | `string` | `"primary"` | `Primary` → `primary`; `Secondary` → `secondary`; `Tertiary` → `tertiary` | see below |
| 6 | `select` | `buttonIcon` | Icon | `string` | — (no default) | `Arrow right` → `arrow-right`; `Chevron right` → `chevron-right`; `Chevron down` → `chevron-down`; `Search` → `search` | `{ "===": [ { "var": "buttonView" }, "icon" ] }` |

`buttonVariant` condition (verbatim):
```json
{ "or": [
  { "!": { "var": "buttonView" } },
  { "===": [ { "var": "buttonView" }, "button" ] },
  { "===": [ { "var": "buttonView" }, "icon" ] }
] }
```
(Key order in the JSON: `buttonView` = component, name, label, value, options, valueType; `buttonVariant` = component, name, label, value, condition, options, valueType; `buttonIcon` = component, name, label, condition, options, valueType.) No descriptions on any button field.

---

## 3. Filters and containment

### 3.1 The block's own filter (verbatim)

```json
"filters": [
  {
    "id": "conversation-canvas",
    "components": [
      "conversation-canvas-button"
    ]
  }
]
```
Generated `component-filters.json` has the same entry. So a Conversation Canvas may contain only Conversation Canvas Button items; the button item has no filter (contains nothing).

### 3.2 Where the Canvas can be added

| Filter id (file) | Contains `conversation-canvas`? | Notes |
| ---------------- | ------------------------------- | ----- |
| `section` (`models/_section.json`, generated `component-filters.json`) | **Yes** — listed between `"filter-list"` and `"cards"` | Full list: text, text-block, image, image-block, button-block, title, title-block, page-header, hero, teaser, image-collage, history-timeline, time-line, quote, media-contacts, conf-med-cont, testimonial, anchor-list, accordion, tabs-block, table, table-list, report-list, list, separator, embed, video, audio-clip, modal, form-variations, filter-list, **conversation-canvas**, cards, fragment, footer, tcs-header |
| `columns-container` (`blocks/columns-container/_columns-container.json`) | **Yes** — between `"filter-list"` and `"cards"` | List: column-break, text, text-block, image, image-block, button-block, title, title-block, hero, teaser, image-collage, history-timeline, time-line, quote, media-contacts, conf-med-cont, testimonial, anchor-list, accordion, tabs-block, table, table-list, list, separator, embed, video, audio-clip, modal, form-variations, filter-list, **conversation-canvas**, cards, fragment |
| `tabs` | **No** (README: "not offered in the Tabs Container"; "Re-audit: Canvas in tabs corrected") | |
| `main` | No (main holds section, gen-carousel, tabs, columns-container) | |
| `gen-carousel`, `column`, others | No | |

README (Site Administrators): "**Availability:** Section and Columns Container filters; not in the Tabs Container filter. Child: `conversation-canvas-button` (filter `conversation-canvas`)."

### 3.3 Canvas-related fields in other models

- `models/_section.json`: **no** canvas-specific section field (section fields: name, style, sectionWidth, textWidthMobile/Tablet/Desktop, roundedEdge, backgroundImage, backgroundImageAlt, anchorName, …). The only reference is the filter entry above.
- `blocks/footer/_footer.json`, model `footer`:
  - `classes` "Variation" description (verbatim): "Default Footer: the Canvas above the copyright and links (no social links). Footer flyout: the Canvas, then a row with the two logos, a line, and the bar with the country or region selector (the site's locales), the copyright and links, and the social links (the Social Links sheet)." Options `Default Footer` → `""`, `Footer flyout` → `"flyout"`.
  - Field (verbatim):
    ```json
    {
      "component": "aem-content",
      "valueType": "string",
      "name": "conversationCanvas",
      "label": "Conversation Canvas Page",
      "description": "A page with the conversation-canvas block (e.g. references/conversation-canvas), shown above the copyright and links"
    }
    ```
    It is the second field of the footer model (first delivered row of the Footer block: `footer.js` reads `[canvasRow, copyrightRow, linksRow, ...brandRows]`, loads the page as a fragment into `div.footer-canvas`).
  - The footer filter (`footer`) contains only `footer-link`; the footer block is itself in the `section` filter.
- `models/_page.json` (page properties; not asked but canvas-related, kept for a rebuild):
  ```json
  {
    "component": "boolean",
    "valueType": "boolean",
    "name": "hide-canvas",
    "label": "Hide Conversation Canvas",
    "description": "Hides every Conversation Canvas on this page: the header's, the footer's and the page's own (faded in the editor, as with Hide block). This page only, not its child pages (metadata sheet column hide-canvas).",
    "value": false
  }
  ```
  Also `hide-header` ("Shows this page without the header (logo bar, menu and header Conversation Canvas); …") and `hide-footer` ("Shows this page without the footer (footer Conversation Canvas, copyright, links and social links). …"). The JS: `if (pageHides('canvas')) block.classList.add('hideblock');` at the start of `decorate`.
- Header: no model field. A section of the Navigation page containing a `.conversation-canvas` is moved by `blocks/header/header.js` into `div.nav-canvas` appended to the header block ("a TCS Header block in the same section stays the logo bar").

---

## 4. How authored fields arrive in the delivered HTML, and what the JS reads

### 4.1 Key-value rows (README "Input DOM", verbatim)

"A key-value block: one `key | value` row per set property (`readBlock` normalises the key and keeps the 17 known `FIELDS`); rows of the `conversation-canvas-button` model (Universal Editor, `data-aue-model`) and rows with a link and no known key are button items (each a row of cells: the link with its text and title, then the view, type and icon values); grouped fields (Menu, Search bar) arrive as plain keys. Canvas Style, Floating journey, Quick actions, Navigation style and the Additional tab arrive as block classes. Fallback without keys: single-cell rows in model order."

Delivered row shape: `<div><div>{fieldName}</div><div>{value}</div></div>`, the key being the model `name` (camelCase), e.g. from `drafts/canvas-journey.html`:
```html
<div class="conversation-canvas"><div><div>eyebrow</div><div>Infrastructure to Intelligence</div></div><div><div>title</div><div>We help brands turn AI ambition into competitive advantage</div></div><div><div>titleSize</div><div>bigger</div></div><div><div>searchPlaceholder</div><div>Ask us about transformational AI</div></div><div><div>bgStyle</div><div>default</div></div><div><div>menuRootPath</div><div><a href="/en/">/en/</a></div></div><div><div>menuDepth</div><div>2</div></div><div><div>searchButtonStyle</div><div>primary</div></div></div>
```
Rich text (`text`) arrives as `<p>` etc. inside the value cell; references (images) as `<picture>`/`<img>` or a link/URL text; `aem-content` as `<a href>` (or text).

Key normalisation: `normalizeKey = (text) => toClassName(text || '').replace(/-/g, '')` (lower-case, hyphens removed), so `titleSize` → `titlesize`, `menuRootPath` → `menurootpath`.

`FIELDS` (exact, in order; 18 entries in the array although the README says "17 known"):
```js
const FIELDS = [
  'classes', 'bgstyle', 'backgroundimage', 'icon', 'iconalt', 'eyebrow', 'title', 'titlesize',
  'text', 'menurootpath', 'menudepth', 'searchplaceholder', 'searchaudioicon',
  'searchaudioiconalt', 'searchbuttonstyle', 'searchbuttonlabel', 'searchpage', 'searchbuttonicon',
];
const COLLAPSED = ['classes', 'iconalt', 'searchaudioiconalt'];
const STYLES = ['primary', 'secondary'];
const TITLE_SIZES = ['bigger', 'medium'];
```

`readBlock` (exact logic):
```js
[...block.children].forEach((row) => {
  const cells = [...row.children];
  const key = cells.length === 2 ? normalize(cells[0].textContent) : '';
  if (row.dataset.aueModel === 'conversation-canvas-button') buttonRows.push(row);
  else if (FIELDS.includes(key)) [, config[key]] = cells;
  else if (row.querySelector('a[href]')) buttonRows.push(row);
  else if (cells.length === 1) unkeyed.push(cells[0]);
});
if (!Object.keys(config).length) {
  FIELDS.filter((field) => !COLLAPSED.includes(field))
    .forEach((field, i) => { if (unkeyed[i]) config[field] = unkeyed[i]; });
}
```
So the unkeyed fallback order is: bgstyle, backgroundimage, icon, eyebrow, title, titlesize, text, menurootpath, menudepth, searchplaceholder, searchaudioicon, searchbuttonstyle, searchbuttonlabel, searchpage, searchbuttonicon (README: "single-cell rows are read as properties in model order (Canvas Style and the collapsed alt texts excluded)").

### 4.2 Per field: delivery channel and use

| Model field | Delivered as | JS key / use |
| ----------- | ------------ | ------------ |
| `classes` (Canvas Style) | block class `primary` / `secondary` (none for Default) | also accepted as a `classes` row: `normalize(textOf(config.classes))`, added as class if in `STYLES` |
| `classes_journey` | block class `nofloat` | `floats = !nofloat && !decorative` (legacy class `decorative` = Stays in place) |
| `classes_actions` | block class `action-pills` / `action-buttons` | CSS |
| `classes_glow` | block class `glow-*` | CSS |
| `classes_pillhover` | block class `pill-hover-grey` | CSS |
| `classes_searchstate` | block class `search-focus-glow` | CSS |
| `classes_navstyle` | block class `text-links` | CSS (Primary only) |
| `bgStyle` | row `bgStyle` | class `conversation-canvas-bg-${toClassName(value) || 'default'}` (always added) |
| `backgroundImage` | row | `div.conversation-canvas-background` + class `conversation-canvas-has-background` (not for Primary) |
| `icon` + `iconAlt` | row `icon` (picture/img whose alt is the collapsed `iconAlt`); separate `iconAlt` row read if present | `div.conversation-canvas-icon`; alt = `textOf(config.iconalt)` if non-empty, else existing alt, else `""` |
| `eyebrow` | row | `p.conversation-canvas-eyebrow` (textContent) |
| `title` | row | `h2.conversation-canvas-title` (textContent) + word reveal |
| `titleSize` | row | class `conversation-canvas-title-bigger` / `-medium` |
| `text` | row (rich text) | `div.conversation-canvas-text` (child nodes moved) |
| `menuRootPath` | row (`<a href>` or text) | `toSitePath(href or text) || getLocale().root` |
| `menuDepth` | row | `Math.max(1, parseInt(value, 10) || 3)` — note: an absent/empty row gives **3**, not the model default 1 (the model default is written by UE on creation) |
| `searchPlaceholder` | row | in `FIELDS` but **not read anywhere in the current JS**: the input placeholder and its hidden label come from the rotating prompts `canvasPrompt1`…`canvasPrompt5` (first one is the label). The README still says the water mark "is the input's placeholder and its visually hidden label (fallback `searchPlaceholder`, "Ask us a question")". A rebuild with identical behaviour must ignore the authored water mark (README/code discrepancy). |
| `searchAudioIcon` + `searchAudioIconAlt` | row (img alt = collapsed alt) | audio button `aria-label` = `textOf(searchaudioiconalt)` or the img alt, else `searchByVoice`; the icon image itself gets `alt=""`; no image → class `conversation-canvas-audio-default` |
| `searchButtonStyle` | row | `normalize(value)`; if in `BUTTON_TYPES` (`primary`, `secondary`, `tertiary`, `outline`) it is the submit icon button type, else `primary` |
| `searchButtonLabel` | row | submit button label / name, else placeholder `submit` ("Submit") |
| `searchPage` | row (`<a href>` or text) | `linkOf(cell).href || textOf(cell)`; used only if `isSafeUrl`; opens with `?q=` |
| `searchButtonIcon` | row | image appended to the submit button + class `conversation-canvas-search-submit-image` |
| `classes_anchor` | block class `anchor-…` | `decorators/block-options-decorator.js`: the class matching `^anchor-[a-z0-9][a-z0-9-]*$` becomes the block `id` (unique, `-2`, `-3` suffix) |
| `classes_hideblock` | block class `hideblock` | CSS (main, header and footer); also added by `hide-canvas` page property |
| `classes_animation`, `classes_animationspeed`, `classes_animationtrigger`, `classes_bganimation` | block classes `motion-*`, `motion-fast`/`motion-slow`, `motion-on-load`, `bg-motion-*` | `decorators/motion-decorator.js` |
| spacing (`classes_padding*`, `classes_margin*`) | block classes `pl-*` … `mb-*` | `styles/styles.css` (only in `main`) |

README notes: "Icon Alt Text and Search bar audio icon alt text collapse into their images (field collapse); the block reads the image's alt (and a separate row when present)." Extending rule: "avoid names ending in Text, Title, Type, Alt or MimeType for values that must be read (field collapse); a block option is a `classes_*` select (arrives as a block class)."

### 4.3 Button items (`conversation-canvas-button`)

- Each item is a row after the key-value rows. In Universal Editor the row carries `data-aue-model="conversation-canvas-button"`; on publish it is recognised as a row containing `a[href]` whose first cell is not a known key.
- Cells: the link cell (`<a href title>linkText</a>`; `linkText` and `linkTitle` collapse into the link), then the `buttonView`, `buttonVariant`, `buttonIcon` value cells.
- `buildListButton` logic (exact):
```js
const a = row.querySelector('a[href]');
if (!a) return null;
const values = [...row.children].filter((cell) => !cell.contains(a)).map(textOf).filter(Boolean)
  .map((value) => value.toLowerCase());
const options = readButtonOptions(a);
const view = values.find((v) => BUTTON_VIEWS.includes(v)) || options.view || 'button';
const type = values.find((v) => BUTTON_TYPES.includes(v)) || options.type || 'primary';
const known = [...BUTTON_VIEWS, ...BUTTON_TYPES, ...BUTTON_ALIGNMENTS];
const icon = values.find((v) => !known.includes(v)) || options.icon;
// li (moveInstrumentation(row, li)) > createButton({ href: a.href, text: a.textContent.trim(),
//   title: a.title && a.title !== a.textContent.trim() ? a.title : '', view, type, icon })
```
  `BUTTON_VIEWS = ['button', 'icon', 'link']`, `BUTTON_TYPES = ['primary', 'secondary', 'tertiary', 'outline']`, `BUTTON_ALIGNMENTS = ['left', 'center', 'right']`. `readButtonOptions(a)` falls back to classes/data on the `a` or its `p` (`view-*`, `align-*`, type names) and link formatting: `strong`+`em` → tertiary, `strong` → primary, `em` → secondary; icon from a lone `span.icon-*` or `data-button-icon`.
- Rows without a link (an item just added in UE) become editor placeholders (`buildEditorItems(pending, await editorItemHint(pending), 'li')`; QA: "A placeholder ("Not shown yet…") appears in the buttons, selectable; with a link it becomes the button").
- Rendered into `ul.conversation-canvas-buttons` (not for Primary).
- README: "**Quick actions** (Conversation Canvas Button items): Views and Type come from the item (`buttonView`, `buttonVariant`), else from the link formatting, defaults Button / Primary; Title is dropped when equal to the text."
- README legacy: "button items authored with the former shared `button` model are read from their link and option cells (any cell value that is a known view or type; an unknown value is the icon). If no row has a known key, single-cell rows are read as properties in model order (Canvas Style and the collapsed alt texts excluded)."
- README "Action view Link (quick action items, or Buttons): the text link with a trailing chevron (`icons/chevron-right.svg`) everywhere, also in the footer's and the header's Canvas (outside `main`, where the global link button styles don't apply); Button has the trailing arrow, Icon only the icon with the text as its accessible name; the pills hide the arrow and chevron."

---

## 5. Variations, floating journey behaviours, placements

### 5.1 README "Notes the tables can't show" (verbatim)

| Field | Values | Effect |
| ----- | ------ | ------ |
| Canvas Style | Default / Primary (sticky) / Secondary | The variation (block class `primary` / `secondary`) |
| Floating journey (`classes_journey`, Default and Secondary only) | Floats and docks (default) / Stays in place (`nofloat`) | Stays in place: a stop of the journey whose own row never floats; a floating row lands on it while it's on screen (the previous row floats on after it). `decorative` (no longer offered) is read as Stays in place. Primary always floats |
| Quick actions (`classes_actions`) | Auto (default) / Pills (`action-pills`) / Buttons (`action-buttons`) | How the button items look. Auto: pills in page sections (`main`), buttons elsewhere (footer, header). Pills: filter-tag pills without arrows. Buttons: as each item is authored (view and type) |
| Glow (`classes_glow`) | Twin comets (default) / Long and soft (`glow-long-and-soft`) / Short and Sharp (`glow-short-and-sharp`) / Four lobes (`glow-four-lobes`) / Fat head comet (`glow-fat-head-comet`) / Wide halo (`glow-wide-halo`) / Slow breathing (`glow-slow-breathing`) / Blue only (`glow-blue-only`) | The focused state of the search bar and the quick action pills: a glow of `#0076DF` and `#F5A623` at 30% turning around them. Desktop (from 1200px, with a pointer that hovers): on hover only. Tablet and mobile: the bar while it has the focus (tapped), a pill for one turn after a tap. Twin comets 4.5s, even taper, long blue to yellow glow, standard ease; Long and soft 6s, very long glow, wide halo, gentle ease; Short and Sharp 4s, shorter glow, tight blur, strong ease; Four lobes 5s, four glows, four eased quarter turns; Fat head comet 6s, fat front, long thin tail; Wide halo 5s, very soft and wide, low opacity; Slow breathing 8s, the longest and gentlest (it also breathes); Blue only 4.5s, a single blue glow. Reduced motion: the glow shows without turning |
| Search bar state (`classes_searchstate`) | Default state (default) / Focused state with glow animation (`search-focus-glow`) | Default state: the field with the mic and the search button (an arrow, or the Search bar button icon); it glows as Glow says (hover on desktop, click on tablet and mobile). Focused state with glow animation: only the field (no mic, no search icon; Enter searches); it glows while it has the focus (a click or tap) on every screen, not on hover. Both: the Glow variant, the bar tone and the widths apply |
| BG Style | Default / Dark (Primary) | Adds `conversation-canvas-bg-{value}`; only the Primary dock has Dark styles |
| Pill hover (`classes_pillhover`, Default and Secondary only) | Glow (default) / Grey (`pill-hover-grey`) | How the quick action pills react on hover and keyboard focus. Glow: the Glow animation turns round the pill (one turn after a tap on tablet and mobile), the pill white. Grey: the former hover, the pill turns grey (border and surface `--slate-400`, #B2B2B2) with black text (`--black-1000`), without the glow, also not on tap. Only the pills (Quick actions Pills, or Auto in page sections); buttons keep their own hover |
| Navigation style (`classes_navstyle`) | Pills / Text links (`text-links`) | Primary dock navigation only. Text links: text items without border or surface (0.5rem 1rem), the active colour and a 2px underline on hover and keyboard focus; the current page and the open item a filled pill in the active colour; on both BG Styles |
| Search bar button icon type (`searchButtonStyle`) | Primary (default) / Secondary / Tertiary | The submit button's type (`button primary|secondary|tertiary icon-button`): Primary a filled round control (light grey, blue once something is typed), Secondary outlined and transparent (grey outline, blue once typed), Tertiary the arrow alone (no surface, no border). An authored Search bar button icon image replaces the arrow in all three |

Other README field rules (verbatim excerpts):
- "**Title** always renders as an H2 (`h2.conversation-canvas-title`); Title Type only changes its size. Default: the global Display 1 (52px, 80px from 641px, 96px from 1024px). Bigger: 1.2 times Display 1 (62.4px / 96px / 115.2px), with Display 1's weight, line height (1.1) and letter spacing (-0.04 of the size). Medium: 1.75rem, 2.5rem from 1024px."
- "**Search bar button icon type hover text** is the submit button's accessible name and tooltip (fallback `submit`, "Submit")."
- "**Search page**: a search opens it with `?q=` and the query, unless a page integration handles the `conversation-canvas:search` event; without either, the question opens the **answers page** (`/canvas.html?prompt=…&from=…`, scripts/canvas/README.md) …"
- "**Menu root path** is converted to the published path; empty gives the locale root (e.g. `/de-de`). **Menu depth** 1 to 3 levels below the root."
- "**The menu's first level at a site's root:** when the Menu root path is a site's root (a locale's Home or a review root, e.g. `/content/tcs-corp/language-master/en`), the first level is the design's six pages only, by page name and in this order: `what-we-do` (What we do), `who-we-are` (Who We are), `insights` (Insights), `careers` (Careers), `news-and-events` (News & Events), `investor` (Investors) (`L1_PAGES`…); every other page at that level … is left out … Any other root (e.g. `…/curated-design-pages`) lists all its pages."
- "**Default state of the search bar:** the menu button, the field, the voice (mic) icon and the submit button, which shows an arrow pointing right (`icons/arrow-right.svg`), or the image set in **Search bar button icon** (`searchButtonIcon`: SVG or PNG, decorative, the hover text names the button): the icon on its own, in its own colours, 1.25rem (as the mic), without the round grey or blue background, also while typing; a wide image keeps its shape (`object-fit: contain`), so use a square icon …"
- "**A question that means nothing isn't asked:** a single letter ("A"), only digits or punctuation ("123", "?") or one character repeated ("aaaa") … Submitting one shows *Please ask a question in a few words, e.g. "How can AI help my business?"* (placeholder `canvasPromptUnclear`) just above the bar (`.conversation-canvas-search-message`, nothing moves) …"
- "**Additional tab:** … Hide block hides the Canvas in `main`, the header and the footer …; spacing applies only in `main`. The page property **Hide Conversation Canvas** (`hide-canvas`, `utils/page-visibility.js`, KB-D-071) gives every Canvas of that page Hide block: hidden on the page and in the header and footer, faded in edit mode, out of the floating journey. The content animation moves `.conversation-canvas-content` (intro, search row, buttons); the Background animation reveals the base colour, the brand glows (`::before`: Default blue left / yellow right, Secondary the reverse) or the BG Background Image …"

### 5.2 Variations table (README, verbatim)

"Verified from the repository, the published content and Figma *New Screens from New DS*. Only these are implemented."

| Variation | Figma | Context | Configuration | Floating / docked |
| --------- | ----- | ------- | ------------- | ----------------- |
| Default | Hero (4082:120388), Intelligent Personalisation Block (251:41883), Footer (2496:91965) | Page body, header, footer | Canvas Style Default | Search row docks in place, floats once passed |
| Secondary | — (repository) | Page body | Canvas Style Secondary | As Default; filter tags by script |
| Section Canvas | Intelligent Personalisation Block (251:41883), tablet 2313:52736 | Page body (Default / Secondary) | — | From 600px at least 50rem (800px) high, content centred, 1.5rem gutters; from 1200px 10rem / 5rem (160px / 80px) padding; edge to edge in a Full Width section (no rounded corners); search bar 37.5rem desktop, 42.1875rem tablet |
| Quick actions | Filter tag (state-5-pills, 251:41883); Footer CTA buttons (2496:91965) | Page body / footer | Quick actions (`classes_actions`) | Auto: pills in page sections (0.75rem 2rem padding, 1px `--color-border-default`, 1.125rem medium, no arrow, 0.75rem apart, at most 56.25rem wide), buttons in the footer |
| Floating search row | Floating menu (4308:42483): 59px menu button, 2px `#494c4d` outline, 60% white pill; 607×72 desktop, 463×72 tablet | Any Default / Secondary | — | The floating presentation of the owner row: the search bar 33.75rem wide from 1200px (37.5rem in place), 42.1875rem on tablet (as in place, no shrinking), never wider than the window minus 1.5rem gutters |
| Primary — Pills | Full menu (1124:26210, 1124:26244) | Page body | Canvas Style Primary (sticky), Navigation style Pills | Whole dock floats; docks give way to Canvases in place. From 900px: the 33.125rem (530px) search pill alone (40% white, light outline, light placeholder); first level as pills (0.75rem 2rem, medium), the levels below as text items with the open one filled, their row starting with the menu button (back to the first level; a back arrow deeper down) |
| Primary — Text links | Full menu – No Pill (1734:31279) | As Primary | Navigation style Text links | Text items (no border, no surface), underlined in the active colour on hover; current / open item as filled pill |
| Pill hover Grey | — (the former pill hover) | Default / Secondary with pills | Pill hover Grey | The pills turn grey (#B2B2B2, black text) on hover and focus, no glow; the default Glow is unchanged |
| Primary — Dark | L1 Media & Investors (1734:38272) | As Primary | BG Style Dark (Primary) + Text links | Black fade, `--black-400` pill with `--grey-300` outline, light items |
| Title Bigger / Medium, background image, icon, eyebrow, buttons | Hero, Intelligent Personalisation Block | Default / Secondary | Title Type, BG Background Image, Icon, Eyebrow, Button items | Title Bigger 1.2 × Display 1 (115.2px from 1024px), Medium 2.5rem from 1024px |

**Default** (README): "Purpose: the standard ask-us panel. Use for heroes and sections; don't use for data capture. Required: nothing; recommended: Title, Search bar fields. Dialog: Canvas Style Default. Rendering: white panel (`--color-bg-default`), 1.25rem corners, blue glow left / yellow right, centred content, search row, quick actions." The site menu (Default and Secondary): the menu button opens the pages below the Menu root path as a row below the search row; "The menu button and its menu show from 1200px only (on tablet and mobile the site navigation is the header's menu button, `blocks/tcs-header`)." Escape closes the panel, then the menu; click outside / focus leaving the search row / scroll closes it and resets to the first level. Data layer: `cmp:click`, `cmp:search`. Personalization: none.

**Secondary** (README, verbatim): "Purpose: a topic exploration panel. Dialog: Canvas Style Secondary. Rendering: as Default with the glows reversed (yellow left, blue right), a 2.5rem gap in the intro, and an empty, hidden filter list (`ul.conversation-canvas-filters`, `aria-label` "Suggestions") that a script fills with `setConversationCanvasFilters(block, tags)`. Without a script no filters show. Personalization fallback: no filter tags."

**Primary (sticky)** (README, verbatim): "Purpose: a persistent search and section navigation dock. Use at most one per page, on long pages. Dialog: Canvas Style Primary (sticky); options Navigation style (Pills / Text links), BG Style (Default / Dark), Menu root path and depth. Rendering: only `.conversation-canvas-dock`, fixed at the bottom; hidden (`inert`, transparent) while another Canvas is docked or the header menu is open; below 900px only the 17.5rem search pill; from 900px the menu button, navigation and sub-page panel over a white (or black, Dark) fade. Navigation views: the root's sections on the menu root (or when the page isn't in the tree); a page's sub-pages when it has some (pills with their own sub-pages open a panel; six or more items in two balanced columns); on a page without sub-pages its suggestions (the page's tag labels, or `setConversationCanvasSuggestions(block, suggestions)`), else its parent's sub-pages. Clicking a suggestion fills the field (surrounding quotes removed) and submits. Titles drop the text after "|". Personalization fallback: tag labels or the parent's sub-pages." (JS: Primary always registers with `floats: true`, `slot: null`; the block content is replaced by the dock only.)

### 5.3 Floating journey: the three behaviours (README, verbatim)

"The Canvas options give three behaviours, each with its own use: **Primary (sticky)** (Canvas Style): the dock floats at the bottom of the window from the top of the page to the footer (site search and navigation on long pages). **Floats and docks** (Floating journey, the default for Default and Secondary): the row stays in place, floats once scrolled past and lands on the next Canvas, until the footer Canvas. **Stays in place** (`nofloat`): the row never floats; a floating row lands on it while it's on screen, so there's never a second row over it. The former Docks only is Stays in place; the former Decorative (a Canvas outside the journey, which the floating row passed over, showing two rows) is read as Stays in place too; Floating journey isn't offered for Primary, which always floats (Docks only on a Primary used to hide the dock for good). **Hidden Canvases aren't active.** A Canvas with Hide block, or one that isn't shown (a hidden tab or section), never floats and nothing docks on it, wherever it is: in the page, in the header (nav page) or the footer (the footer's Canvas page), and a Primary dock; one that was active lets go (no floating row, `data-canvas-role` or reserved space left) and the journey runs on the active Canvases only. Hide block hides the Canvas in the header and footer too (`styles/styles.css` hides blocks in `main` only); in Universal Editor edit mode it stays visible, faded, and isn't active either. Examples: a hidden section Canvas: the header row floats on past it; a hidden header Canvas: nothing floats until the next Canvas, which floats from there; a hidden footer Canvas: the floating row floats to the end of the page, lifted above the footer."

"**One row in use.** While a row floats it is the only Canvas row in use: its menu button, search field, voice and submit work, and every other Canvas row is a placeholder (`inert`: it can't be clicked, focused or read out), e.g. the next Canvas's row, hidden while the floating row comes up to it (`.conversation-canvas-approaching`), which a click used to show again next to the floating row. With no row floating (the header Canvas docked on the first screen, a section or the footer Canvas docked) every Canvas row is in use on its own. A row in use (focus in it, e.g. while typing in a docked row) stays docked while it's on screen (`focused` in `canvas-journey.js`), so it doesn't turn into a placeholder under the user's hands. An open site menu closes when its row starts or stops floating. In Universal Editor edit mode no row is made inert (authors select them). The Canvas content around a row (title, text, Quick actions) is page content and always stays in use."

Journey states (`<html data-canvas-journey-state>`): `initial`, `floating`, `section-docked`, `floating-after-section`, `footer-docked`, `hidden` (sequence `INITIAL → FLOATING → SECTION_DOCKED → FLOATING_AFTER_SECTION → … → FOOTER_DOCKED   (HIDDEN: suppressed)`). Meanings (README table): `initial` "The header Canvas (or the hero) is in place, or no Canvas floats yet"; `floating` "The owner floats; no section Canvas crossed yet"; `section-docked` "A section Canvas is in place"; `floating-after-section` "Floating after at least one section Canvas"; `footer-docked` "The footer Canvas is in place: the final stop"; `hidden` "Suppressed: the header menu is open, or only Canvases that don't float were passed". "**No footer Canvas**: the floating row is lifted to stay above the footer's top edge; it never covers footer navigation or legal links."

Authoring rule (Step 4): "**Business rule:** authors never set offsets, z-index or thresholds; roles come from placement. **Validation:** `document.documentElement.dataset.canvasJourneyState` shows the state. **Common mistake:** every Canvas set to Docks only: nothing floats (state `hidden`)."

### 5.4 Placement: header, section and footer Canvas (README, verbatim core)

"Roles come from placement (`data-canvas-role` on the block): a Canvas in `<header>` (a nav page section, hosted in `header .nav-canvas`), or the first Canvas when it is in the page's opening section, is **header**; the last Canvas in `<footer>` is **footer** (the final stop; other Canvases in the footer are sections); the rest are **section**; Primary has no role (`dock`). The header Canvas sits on the bottom of the first screen and floats as soon as scrolling would carry it up. **Opening section:** the first section of the page that shows something, whatever its blocks are (Hero, Teaser, Image Collage, text …); sections that show nothing (only hidden blocks, e.g. a hidden Page Header, or empty) are skipped (`openingSection` in `canvas-controller.js`; in Universal Editor edit mode hidden blocks count, as they show). The header row rests where it floats, at the bottom of the first screen, the floating offset above the window's end, whatever the opening section holds … (KB-D-112 …)."

How to author each placement (For Content Authors step 1): "In Universal Editor select a Section (or a Columns Container column) and choose Add > Conversation Canvas. For the header Canvas add it to a section of the Navigation page; for the footer Canvas add it to the page referenced by the Footer's Conversation Canvas Page (e.g. `references/footer-conversation-canvas`)."

Step 5 values: Footer "Conversation Canvas Page (Footer) | references/footer-conversation-canvas | Final stop of the journey | The footer Canvas; nothing floats below it"; "A section of the Navigation page | A Conversation Canvas | Header Canvas | Row on the bottom of the first screen, fixed at the bottom of the window as soon as the page scrolls; …". "**Author action:** set the footer reference; add a section with a Canvas to the Navigation page (a TCS Header block in the same section stays the logo bar); publish both pages. **Expected published result:** the journey starts at the header Canvas and ends at the footer Canvas. **Validation:** scroll to the bottom: state `footer-docked`. **Common mistake:** the footer canvas page not published: the floating row stops above the footer instead."

Ownership: "The header (`blocks/header`) and footer (`blocks/footer`) only *host* Canvases: a nav page section with a Canvas becomes `header .nav-canvas`; the footer loads its Conversation Canvas Page as a fragment. Neither contains Canvas logic. `conversation-canvas` is one of the `CHROME_BLOCKS` of `scripts.js`, so its modules are preloaded on every page." (`CHROME_BLOCKS = ['header', 'footer', 'fragment', 'tcs-header', 'conversation-canvas']`.)

---

## 6. Placeholder keys (UI text) and English fallbacks

All UI text is from the locale's placeholders (`/{locale}/placeholders.json`) via `t(key, fallback)` (`getPlaceholders()` awaited at the start of `decorate`). Keys used in the JS, with exact fallbacks:

| Key | English fallback (exact) | Use |
| --- | ------------------------ | --- |
| `canvasPrompt1` | Ask us about transformational AI | rotating prompt 1 (also the field's hidden label) |
| `canvasPrompt2` | Ask us about our services | rotating prompt 2 |
| `canvasPrompt3` | Ask for a session with our experts | rotating prompt 3 |
| `canvasPrompt4` | Ask us how we can help your business | rotating prompt 4 |
| `canvasPrompt5` | Ask us a question | rotating prompt 5 |
| `canvasFocusPrompt` | Type your question... | placeholder while the field has focus |
| `canvasFollowUp` | Ask a follow-up | the only prompt on the answers page |
| `canvasPromptUnclear` | Please ask a question in a few words, e.g. "How can AI help my business?" | hint for a meaningless question |
| `canvasDisclaimer` | AI responses may be incomplete. | note on the answers page |
| `canvasStop` | Stop response | Stop button (answers page only) |
| `searchByVoice` | Search by voice | voice button name (when no audio alt) |
| `submit` | Submit | submit button name (when no hover text) |
| `menu` | Menu | menu toggle button default label (`buildMenuToggle`) and site menu `nav` `aria-label` |
| `home` | Home | `aria-label` of the home button (site menu and Primary dock) |
| `back` | Back | `aria-label` of the back button (site menu and Primary dock) |
| `noPagesFound` | No pages found | empty menu |
| `siteNavigation` | Site | Primary `nav` label |
| `suggestions` | Suggestions | Secondary filter list `aria-label` (only use in the JS) |
| `showSubmenu` | Show {label} menu | `aria-label` of a sub-menu toggle / chevron (`{label}` = the page title) |
| `canvasMenuWhatWeDo` | What we do | first-level label (`what-we-do`) |
| `canvasMenuWhoWeAre` | Who We are | first-level label (`who-we-are`) |
| `canvasMenuInsights` | Insights | first-level label (`insights`) |
| `canvasMenuCareers` | Careers | first-level label (`careers`) |
| `canvasMenuNewsAndEvents` | News & Events | first-level label (`news-and-events`) |
| `canvasMenuInvestors` | Investors | first-level label (`investor`) |

README's administrator list of placeholders: "`menu`, `back`, `noPagesFound`, `siteNavigation`, `suggestions`, `searchPlaceholder`, `searchByVoice`, `submit`, `searchUnavailable` | `/{locale}/placeholders.json` | English fallbacks". Of these, `searchPlaceholder` ("Ask us a question") and `searchUnavailable` ("Search isn’t available yet.", the README's visually hidden `role="status"` text) are **not referenced by the current JS**: the status element `p.conversation-canvas-search-status.visually-hidden[role=status]` is created but never filled; when no Search page and no integration exist the question opens the answers page (`/canvas.html?prompt=…&from=…`). A behaviour-identical rebuild follows the code; the README text is stale on these two points.

---

## 7. Rules and limitations a rebuild must keep

From For Content Authors / authoring steps:
- "**Minimum required:** none technically; recommended: Title, Search bar water mark, Search bar button icon type hover text ("Submit"), Search page and a Menu root path in the same locale. **Optional:** icon, eyebrow, text, background image, quick actions, the Additional tab."
- Step 1 common mistake: "Canvas Style Primary when an in-page panel is wanted: Primary renders only the dock." Business rule: "the page H1 stays elsewhere (Page Header)."
- Step 2: "on aem.page the menu button opens the list of pages; in Universal Editor it shows "No pages found"." Business rule: "Menu root path in the same locale as the page." Common mistake: "a test word in the hover text (it becomes the button's name): enter "Submit"."
- Step 3: "in a page section with Quick actions Auto they render as pills; set Quick actions to Buttons to keep the authored button styles. **Business rule:** one to three actions." "Reorder them by dragging in the content tree."
- When to use: "at most one Primary (sticky) Canvas per page." When not to use: "To collect personal data (use Form Variations); as the only route to content while no Search page or search integration is connected; as a replacement for the header navigation (on mobile the Primary dock shows only the search pill); several Canvases with the same question on one page."
- Pre-publish checklist (Complete Authoring Example): "menu root in the same locale; hover text not a test value; Search page set; one Primary at most; the footer canvas page published; tested on aem.page by scrolling the whole page."

Complete Authoring Example (library page `block-library/conversation-canvas/conversation-canvas`):

| Field | Example value | Guidance |
| ----- | ------------- | -------- |
| Canvas Style | Default | In-page panel |
| BG Style | Default | Glows |
| Icon | /content/dam/tcs-corp/block-library/icons/chat-icon.svg | Decorative: no alt text |
| Eyebrow | Ask TCS | Short |
| Title | How can we help you today? | One question |
| Text | Ask about our services, industries and insights, or browse the site from the menu. | One sentence |
| Menu root path | /content/tcs-corp/language-masters/en/dummy-pages | Same locale |
| Menu depth | 2 | 1 to 3 |
| Search bar water mark | Ask us a question | Also the field's label |
| Search bar button icon type | Primary | Filled arrow |
| Search bar button icon type hover text | Submit | Button name |
| Search page | The search results page | Without it search isn't available |
| Button 1 | Contact us, Button, Primary | Main action |
| Button 2 | Explore services, Button, Secondary | Second action |

Expected output: "the centred panel with icon, eyebrow, H2, text, the search row and two quick actions (pills in a page section with Quick actions Auto). Responsive: the title shrinks to 3.125rem below 1200px and 2.5rem below 600px; the row floats once scrolled past."

Content and Asset Guidelines (verbatim):
- "**Titles, eyebrows, text:** one question as the H2; eyebrow a short context label; one or two sentences of text."
- "**Search bar texts:** an inviting water mark (it is also the label); a meaningful hover text (it is the submit button's name)."
- "**Quick actions:** clear verbs ("Contact us", "Explore services"); one primary action."
- "**Links:** quick action links and the Search page are authored; menu and dock links come from the query index (concise page titles; text after "|" is dropped in the dock only)."
- "**Images and alt text:** the background image is decorative (`alt=""`, `object-fit: cover`, no fixed aspect ratio; keep the subject centred); the icon renders at 2.5rem (`--icon-size-l`), the audio icon at 1.5rem (`--icon-size-s`); SVG preferred. Leave Icon Alt Text empty for decorative icons."
- "**Tags and metadata:** Primary suggestions come from the page's tags, labelled from the locale's taxonomy (labels derived from tag IDs when untranslated)."
- "**Min / max items:** Menu depth 1 to 3 (dialog). No other verified technical limit was identified."
- "**Asset source and loading:** DAM references; a picture delivered by AEM is used as delivered, an image built from a URL is an optimized picture (site media) or a lazy `<img>`. Missing image: the glows show instead of a background; no icon renders without an icon."

Personalization (verbatim): "This block does not currently expose verified personalization behavior. There is no Adobe Target or AJO integration in the repository; the authored Canvas is what renders. The block offers two script hooks for a future service, `setConversationCanvasSuggestions` (Primary suggestion pills) and `setConversationCanvasFilters` (Secondary filter tags); no script in the repository calls them, so the defaults apply (the page's tag labels; no filter tags)."

Data source (Overview): "Authored properties; the site menu and the Primary navigation come from the locale's query index (`path`, `title`); Primary suggestions from the page's tags labelled from the taxonomy; UI texts from placeholders." Templates: "Any page (Section and Columns Container filters; not offered in the Tabs Container). Typical places: the Home hero, a full-width section of a landing page, the header Canvas (a nav page section) and the footer Canvas (`references/footer-conversation-canvas`)."

Extending rules (keep for model compatibility): "**A dialog field or value:** edit `_conversation-canvas.json`, run `npm run build:json` and `npm run lint`. Add a new property's normalised name to `FIELDS` (and to `COLLAPSED` if it collapses into another field); avoid names ending in Text, Title, Type, Alt or MimeType for values that must be read (field collapse); a block option is a `classes_*` select (arrives as a block class). No sample content in definition templates." "**A variation:** a Canvas Style value adds a class (`STYLES` in the JS) …; decide whether it has a search slot (journey target) or not." "Don't add Canvas logic to `header.js` or `footer.js`." "The header and the Canvas don't import each other: the event is the only contract" (`header:menu`, `detail.open`).

Known Limitations (README, verbatim):

| Limitation | Impact | Workaround | Planned correction |
| ---------- | ------ | ---------- | ------------------ |
| No search or conversational service in the repository | A query only opens the Search page or reaches an integration | Set the Search page | Not recorded |
| Without Search page and integration the "Search isn’t available yet." status is visually hidden | Sighted visitors get no feedback | Set the Search page | Not recorded |
| Filters and suggestions need a script; filter buttons have no behaviour | Secondary shows no filters | Implement the supplying script | Not recorded |
| The menu ignores `hide-in-nav` and `robots` (F-33) and lists pages in path order, not the Figma order (F-78) | Unexpected or misordered entries | Exclude pages from the index | Not recorded |
| The query index isn't available in Universal Editor | "No pages found" while authoring | Check on aem.page | Not planned |
| BG Style Dark and Navigation style apply only to Primary (CSS) | No visible change on Default / Secondary | Use a background image or a Section style | Not recorded |
| Hide block and spacing apply only in `main` | No effect on header / footer Canvases | Edit the nav or footer canvas page | Not recorded |
| The site menu keeps the title suffix after a vertical bar (only the dock removes it) | Long menu labels | Shorter page titles | Not recorded |
| The dock panel has an `aria-label` without a landmark role | The label may not be announced | — | Not recorded |
| Unkeyed (single-cell) rows: a row with a link is read as a button item | Only hand-made markup affected | Use keyed rows | Not planned |
| Footer canvas sample with a test hover text (F-33) | Odd button name and tooltip | Correct the field | Not recorded |
| The prototype's threshold, offsets and motion (Figma Sites) can't be verified | Values come from the design file | — | Not planned |

Note on internal contradictions in the README (a rebuild should follow the code): the Known Limitations row "Hide block and spacing apply only in `main`" contradicts the Additional-tab note ("Hide block hides the Canvas in `main`, the header and the footer … this README said before that it applied only in `main`, which the code doesn't do; spacing applies only in `main`") — Hide block works everywhere, spacing only in `main`. The "Search isn’t available yet." status and the water mark as placeholder are not implemented in the current JS (section 4.2 / 6). The sorting code (`sortChildren`) orders level 1 by `L1_ORDER` and level 2 by `L2_ORDER` = Industries, Services, Products & Platforms, Customers, Partnerships, Research & Innovation, others alphabetically — the "path order" limitation text predates it.

Search submit contract (README "Events and async behavior"): "empty queries (and questions over 2,000 characters) do nothing; otherwise a bubbling, cancelable `conversation-canvas:search` event (`detail: { query }`) is dispatched on the block. An integration that handles it … calls `preventDefault()` and the field empties; else the authored Search page opens with `?q=`; else the answers page opens with `?prompt=` and `?from=` …" Search input: `input type="search" name="q" id="{id}-q" autocomplete="off"`; ids per instance `conversation-canvas-{n}-q`, `-menu`, `-nav`, `-panel` (and `-message`).

---

## Appendix A — `blocks/conversation-canvas/_conversation-canvas.json` (complete, verbatim)

```json
{
  "definitions": [
    {
      "title": "Conversation Canvas",
      "id": "conversation-canvas",
      "plugins": {
        "xwalk": {
          "page": {
            "resourceType": "core/franklin/components/block/v1/block",
            "template": {
              "name": "Conversation Canvas",
              "model": "conversation-canvas",
              "filter": "conversation-canvas",
              "key-value": true
            }
          }
        }
      }
    },
    {
      "title": "Conversation Canvas Button",
      "id": "conversation-canvas-button",
      "plugins": {
        "xwalk": {
          "page": {
            "resourceType": "core/franklin/components/block/v1/block/item",
            "template": {
              "name": "Conversation Canvas Button",
              "model": "conversation-canvas-button"
            }
          }
        }
      }
    }
  ],
  "models": [
    {
      "id": "conversation-canvas",
      "fields": [
        {
          "component": "tab",
          "name": "contentTab",
          "label": "Content"
        },
        {
          "component": "select",
          "valueType": "string",
          "name": "classes",
          "label": "Canvas Style",
          "value": "",
          "options": [
            {
              "name": "Default",
              "value": ""
            },
            {
              "name": "Primary (sticky)",
              "value": "primary"
            },
            {
              "name": "Secondary",
              "value": "secondary"
            }
          ],
          "description": "Default: the ask-us panel (title, text, search row, quick actions). Primary (sticky): only a search and site navigation dock, floating at the bottom of the window from the top of the page to the footer. Secondary: the topic exploration panel (Default with the glows reversed and suggestion filters a script can fill)."
        },
        {
          "component": "select",
          "valueType": "string",
          "name": "classes_journey",
          "label": "Floating journey",
          "description": "Default and Secondary. Floats and docks: the search row stays in place, floats once scrolled past and lands on the next Canvas, until the footer Canvas. Stays in place: the row never floats; a floating row lands on it while it is on screen. The footer Canvas never floats; Primary always floats.",
          "value": "",
          "options": [
            {
              "name": "Floats and docks",
              "value": ""
            },
            {
              "name": "Stays in place",
              "value": "nofloat"
            }
          ],
          "condition": {
            "!==": [
              {
                "var": "classes"
              },
              "primary"
            ]
          }
        },
        {
          "component": "select",
          "valueType": "string",
          "name": "classes_actions",
          "label": "Quick actions",
          "description": "How the button items look. Auto: pills in page sections, buttons in the footer (Figma). Pills: filter-tag pills without arrows. Buttons: as each item is authored (view and type).",
          "value": "",
          "options": [
            {
              "name": "Auto",
              "value": ""
            },
            {
              "name": "Pills",
              "value": "action-pills"
            },
            {
              "name": "Buttons",
              "value": "action-buttons"
            }
          ],
          "condition": {
            "!==": [
              {
                "var": "classes"
              },
              "primary"
            ]
          }
        },
        {
          "component": "select",
          "valueType": "string",
          "name": "classes_glow",
          "label": "Glow",
          "description": "The glow animation of the search bar and the pills (#0076DF and #F5A623 at 30%): on hover on desktop, on click on tablet and mobile. Twin comets: 4.5s, even taper, long blue-to-yellow glow, standard ease. Long and soft: 6s, very long glow, wide halo, gentle ease. Short and Sharp: 4s, shorter glow, tight blur, strong ease. Four lobes: 5s, four glows, four eased quarter-turns. Fat head comet: 6s, fat front and a long thin tail. Wide halo: 5s, very soft and wide, low opacity. Slow breathing: 8s, longest and gentlest. Blue only: 4.5s, single blue glow.",
          "value": "",
          "options": [
            {
              "name": "Twin comets",
              "value": ""
            },
            {
              "name": "Long and soft",
              "value": "glow-long-and-soft"
            },
            {
              "name": "Short and Sharp",
              "value": "glow-short-and-sharp"
            },
            {
              "name": "Four lobes",
              "value": "glow-four-lobes"
            },
            {
              "name": "Fat head comet",
              "value": "glow-fat-head-comet"
            },
            {
              "name": "Wide halo",
              "value": "glow-wide-halo"
            },
            {
              "name": "Slow breathing",
              "value": "glow-slow-breathing"
            },
            {
              "name": "Blue only",
              "value": "glow-blue-only"
            }
          ]
        },
        {
          "component": "select",
          "valueType": "string",
          "name": "classes_pillhover",
          "label": "Pill hover",
          "description": "How the quick action pills react on hover and keyboard focus. Glow: the Glow animation turns round the pill (on tap on tablet and mobile). Grey: the pill turns grey (#B2B2B2) with black text, without the glow.",
          "value": "",
          "options": [
            {
              "name": "Glow",
              "value": ""
            },
            {
              "name": "Grey",
              "value": "pill-hover-grey"
            }
          ],
          "condition": {
            "!==": [
              {
                "var": "classes"
              },
              "primary"
            ]
          }
        },
        {
          "component": "select",
          "valueType": "string",
          "name": "classes_searchstate",
          "label": "Search bar state",
          "description": "Default state: the field with the mic and the search button (an arrow, or the Search bar button icon); it glows on hover on desktop and on click on tablet and mobile (Glow). Focused state with glow animation: only the field, without icons; it glows while it has the focus (on click or tap) on every screen, Enter searches. Both show \"Type your question...\" while the visitor is in the field.",
          "value": "",
          "options": [
            {
              "name": "Default state",
              "value": ""
            },
            {
              "name": "Focused state with glow animation",
              "value": "search-focus-glow"
            }
          ],
          "condition": {
            "!==": [
              {
                "var": "classes"
              },
              "primary"
            ]
          }
        },
        {
          "component": "select",
          "valueType": "string",
          "name": "bgStyle",
          "label": "BG Style",
          "value": "default",
          "options": [
            {
              "name": "Default",
              "value": "default"
            },
            {
              "name": "Dark (Primary)",
              "value": "dark"
            }
          ],
          "condition": {
            "===": [
              {
                "var": "classes"
              },
              "primary"
            ]
          }
        },
        {
          "component": "reference",
          "valueType": "string",
          "name": "backgroundImage",
          "label": "BG Background Image",
          "multi": false
        },
        {
          "component": "reference",
          "valueType": "string",
          "name": "icon",
          "label": "Icon",
          "multi": false
        },
        {
          "component": "text",
          "valueType": "string",
          "name": "iconAlt",
          "label": "Icon Alt Text"
        },
        {
          "component": "text",
          "valueType": "string",
          "name": "eyebrow",
          "label": "Eyebrow",
          "placeholder": "Infrastructure to Intelligence"
        },
        {
          "component": "text",
          "valueType": "string",
          "name": "title",
          "label": "Title",
          "placeholder": "Statistic"
        },
        {
          "component": "select",
          "valueType": "string",
          "name": "titleSize",
          "label": "Title Type",
          "value": "",
          "options": [
            {
              "name": "Default",
              "value": ""
            },
            {
              "name": "Bigger Title",
              "value": "bigger"
            },
            {
              "name": "Medium Title",
              "value": "medium"
            }
          ]
        },
        {
          "component": "richtext",
          "valueType": "string",
          "name": "text",
          "label": "Text",
          "value": ""
        },
        {
          "component": "container",
          "name": "menu",
          "label": "Menu",
          "collapsible": true,
          "fields": [
            {
              "component": "aem-content",
              "valueType": "string",
              "name": "menuRootPath",
              "label": "Menu root path"
            },
            {
              "component": "number",
              "valueType": "number",
              "name": "menuDepth",
              "label": "Menu depth",
              "value": 1,
              "min": 1,
              "max": 3
            }
          ]
        },
        {
          "component": "select",
          "valueType": "string",
          "name": "classes_navstyle",
          "label": "Navigation style",
          "description": "Primary (sticky): the site navigation as pills or as text links (Figma “No Pill”).",
          "value": "",
          "options": [
            {
              "name": "Pills",
              "value": ""
            },
            {
              "name": "Text links",
              "value": "text-links"
            }
          ],
          "condition": {
            "===": [
              {
                "var": "classes"
              },
              "primary"
            ]
          }
        },
        {
          "component": "container",
          "name": "searchBar",
          "label": "Search bar",
          "collapsible": true,
          "fields": [
            {
              "component": "text",
              "valueType": "string",
              "name": "searchPlaceholder",
              "label": "Search bar water mark",
              "placeholder": "Ask us a question"
            },
            {
              "component": "reference",
              "valueType": "string",
              "name": "searchAudioIcon",
              "label": "Search bar audio icon",
              "multi": false
            },
            {
              "component": "text",
              "valueType": "string",
              "name": "searchAudioIconAlt",
              "label": "Search bar audio icon alt text"
            },
            {
              "component": "select",
              "valueType": "string",
              "name": "searchButtonStyle",
              "label": "Search bar button icon type",
              "value": "primary",
              "options": [
                {
                  "name": "Primary",
                  "value": "primary"
                },
                {
                  "name": "Secondary",
                  "value": "secondary"
                },
                {
                  "name": "Tertiary",
                  "value": "tertiary"
                }
              ]
            },
            {
              "component": "text",
              "valueType": "string",
              "name": "searchButtonLabel",
              "label": "Search bar button icon type hover text",
              "placeholder": "Submit"
            },
            {
              "component": "aem-content",
              "name": "searchPage",
              "label": "Search page",
              "description": "The page that shows search results (opened with ?q=the query). Without it, and without a search integration, visitors are told search isn’t available."
            },
            {
              "component": "reference",
              "valueType": "string",
              "name": "searchButtonIcon",
              "label": "Search bar button icon",
              "description": "An image for the icon of the search button (a square SVG or PNG, shown on its own at 1.25rem, in its own colours). Empty: the arrow pointing right on its round grey button. The button's name for screen readers is the hover text.",
              "multi": false
            }
          ]
        },
        {
          "component": "tab",
          "name": "additionalTab",
          "label": "Additional"
        },
        {
          "component": "text",
          "valueType": "string",
          "name": "classes_anchor",
          "label": "Anchor ID",
          "description": "A unique ID of the block on the page, starting with anchor-, e.g. anchor-our-services; link to it with #anchor-our-services.",
          "validation": {
            "regExp": "^anchor-[a-z0-9][a-z0-9-]*$",
            "customErrorMsg": "Start with anchor-, then lower-case letters, digits and hyphens."
          }
        },
        {
          "component": "boolean",
          "valueType": "boolean",
          "name": "classes_hideblock",
          "label": "Hide block",
          "description": "Hides the whole block on the page until it is turned off (shown faded in the editor).",
          "value": false
        },
        {
          "component": "select",
          "valueType": "string",
          "name": "classes_animation",
          "label": "Animation Type",
          "value": "",
          "description": "How the block's content appears; repeated items (cards, list items, accordion items, columns) appear one after another. None: shown as is. Not played in the editor or when the visitor prefers reduced motion.",
          "options": [
            {
              "name": "None",
              "value": ""
            },
            {
              "name": "Fade in",
              "value": "motion-fade-in"
            },
            {
              "name": "Fade up",
              "value": "motion-fade-up"
            },
            {
              "name": "Fade down",
              "value": "motion-fade-down"
            },
            {
              "name": "Fade left",
              "value": "motion-fade-left"
            },
            {
              "name": "Fade right",
              "value": "motion-fade-right"
            },
            {
              "name": "Slide up",
              "value": "motion-slide-up"
            },
            {
              "name": "Slide down",
              "value": "motion-slide-down"
            },
            {
              "name": "Slide left",
              "value": "motion-slide-left"
            },
            {
              "name": "Slide right",
              "value": "motion-slide-right"
            },
            {
              "name": "Scale in",
              "value": "motion-scale-in"
            }
          ]
        },
        {
          "component": "select",
          "valueType": "string",
          "name": "classes_animationspeed",
          "label": "Motion Speed",
          "value": "",
          "description": "How fast the block's animations run (Animation Type 0.3 / 0.6 / 0.9 s; the Background animation takes 1.5 times as long).",
          "options": [
            {
              "name": "Medium",
              "value": ""
            },
            {
              "name": "Fast",
              "value": "motion-fast"
            },
            {
              "name": "Slow",
              "value": "motion-slow"
            }
          ],
          "condition": {
            "or": [
              {
                "and": [
                  {
                    "var": "classes_animation"
                  },
                  {
                    "!==": [
                      {
                        "var": "classes_animation"
                      },
                      ""
                    ]
                  }
                ]
              },
              {
                "and": [
                  {
                    "var": "classes_bganimation"
                  },
                  {
                    "!==": [
                      {
                        "var": "classes_bganimation"
                      },
                      ""
                    ]
                  }
                ]
              }
            ]
          }
        },
        {
          "component": "select",
          "valueType": "string",
          "name": "classes_animationtrigger",
          "label": "Animation Trigger",
          "value": "",
          "description": "When the block's animations run. On Scroll: when the block comes into view (at once if it is in view when the page opens). On Page Load: as soon as the block is ready, wherever it is on the page.",
          "options": [
            {
              "name": "On Scroll / Viewport Entry",
              "value": ""
            },
            {
              "name": "On Page Load",
              "value": "motion-on-load"
            }
          ],
          "condition": {
            "or": [
              {
                "and": [
                  {
                    "var": "classes_animation"
                  },
                  {
                    "!==": [
                      {
                        "var": "classes_animation"
                      },
                      ""
                    ]
                  }
                ]
              },
              {
                "and": [
                  {
                    "var": "classes_bganimation"
                  },
                  {
                    "!==": [
                      {
                        "var": "classes_bganimation"
                      },
                      ""
                    ]
                  }
                ]
              }
            ]
          }
        },
        {
          "component": "select",
          "valueType": "string",
          "name": "classes_bganimation",
          "label": "Background animation",
          "value": "",
          "description": "How the block's background (its colour, image or overlay as set in the block) appears. It doesn't animate the content: see Animation Type. Motion Speed and Animation Trigger apply to it too. Not played in the editor or when the visitor prefers reduced motion.",
          "options": [
            {
              "name": "None",
              "value": ""
            },
            {
              "name": "Fade in",
              "value": "bg-motion-fade-in"
            },
            {
              "name": "Reveal from the centre",
              "value": "bg-motion-reveal"
            },
            {
              "name": "Wipe left to right",
              "value": "bg-motion-wipe-right"
            },
            {
              "name": "Wipe right to left",
              "value": "bg-motion-wipe-left"
            },
            {
              "name": "Wipe bottom to top",
              "value": "bg-motion-wipe-up"
            },
            {
              "name": "Scale reveal",
              "value": "bg-motion-scale"
            }
          ]
        },
        {
          "component": "select",
          "valueType": "string",
          "name": "classes_paddingleft",
          "label": "Padding left",
          "value": "",
          "options": [
            {
              "name": "Default",
              "value": ""
            },
            {
              "name": "0 (none)",
              "value": "pl-0"
            },
            {
              "name": "0.25rem (space-100)",
              "value": "pl-100"
            },
            {
              "name": "0.5rem (space-200)",
              "value": "pl-200"
            },
            {
              "name": "0.75rem (space-300)",
              "value": "pl-300"
            },
            {
              "name": "1rem (space-400)",
              "value": "pl-400"
            },
            {
              "name": "1.25rem (space-500)",
              "value": "pl-500"
            },
            {
              "name": "1.5rem (space-600)",
              "value": "pl-600"
            },
            {
              "name": "2rem (space-800)",
              "value": "pl-800"
            },
            {
              "name": "2.5rem (space-1000)",
              "value": "pl-1000"
            },
            {
              "name": "3rem (space-1200)",
              "value": "pl-1200"
            },
            {
              "name": "4rem (space-1600)",
              "value": "pl-1600"
            },
            {
              "name": "5rem (space-2000)",
              "value": "pl-2000"
            },
            {
              "name": "6rem (space-2400)",
              "value": "pl-2400"
            },
            {
              "name": "7.5rem (space-3000)",
              "value": "pl-3000"
            }
          ]
        },
        {
          "component": "select",
          "valueType": "string",
          "name": "classes_paddingright",
          "label": "Padding right",
          "value": "",
          "options": [
            {
              "name": "Default",
              "value": ""
            },
            {
              "name": "0 (none)",
              "value": "pr-0"
            },
            {
              "name": "0.25rem (space-100)",
              "value": "pr-100"
            },
            {
              "name": "0.5rem (space-200)",
              "value": "pr-200"
            },
            {
              "name": "0.75rem (space-300)",
              "value": "pr-300"
            },
            {
              "name": "1rem (space-400)",
              "value": "pr-400"
            },
            {
              "name": "1.25rem (space-500)",
              "value": "pr-500"
            },
            {
              "name": "1.5rem (space-600)",
              "value": "pr-600"
            },
            {
              "name": "2rem (space-800)",
              "value": "pr-800"
            },
            {
              "name": "2.5rem (space-1000)",
              "value": "pr-1000"
            },
            {
              "name": "3rem (space-1200)",
              "value": "pr-1200"
            },
            {
              "name": "4rem (space-1600)",
              "value": "pr-1600"
            },
            {
              "name": "5rem (space-2000)",
              "value": "pr-2000"
            },
            {
              "name": "6rem (space-2400)",
              "value": "pr-2400"
            },
            {
              "name": "7.5rem (space-3000)",
              "value": "pr-3000"
            }
          ]
        },
        {
          "component": "select",
          "valueType": "string",
          "name": "classes_paddingtop",
          "label": "Padding top",
          "value": "",
          "options": [
            {
              "name": "Default",
              "value": ""
            },
            {
              "name": "0 (none)",
              "value": "pt-0"
            },
            {
              "name": "0.25rem (space-100)",
              "value": "pt-100"
            },
            {
              "name": "0.5rem (space-200)",
              "value": "pt-200"
            },
            {
              "name": "0.75rem (space-300)",
              "value": "pt-300"
            },
            {
              "name": "1rem (space-400)",
              "value": "pt-400"
            },
            {
              "name": "1.25rem (space-500)",
              "value": "pt-500"
            },
            {
              "name": "1.5rem (space-600)",
              "value": "pt-600"
            },
            {
              "name": "2rem (space-800)",
              "value": "pt-800"
            },
            {
              "name": "2.5rem (space-1000)",
              "value": "pt-1000"
            },
            {
              "name": "3rem (space-1200)",
              "value": "pt-1200"
            },
            {
              "name": "4rem (space-1600)",
              "value": "pt-1600"
            },
            {
              "name": "5rem (space-2000)",
              "value": "pt-2000"
            },
            {
              "name": "6rem (space-2400)",
              "value": "pt-2400"
            },
            {
              "name": "7.5rem (space-3000)",
              "value": "pt-3000"
            }
          ]
        },
        {
          "component": "select",
          "valueType": "string",
          "name": "classes_paddingbottom",
          "label": "Padding bottom",
          "value": "",
          "options": [
            {
              "name": "Default",
              "value": ""
            },
            {
              "name": "0 (none)",
              "value": "pb-0"
            },
            {
              "name": "0.25rem (space-100)",
              "value": "pb-100"
            },
            {
              "name": "0.5rem (space-200)",
              "value": "pb-200"
            },
            {
              "name": "0.75rem (space-300)",
              "value": "pb-300"
            },
            {
              "name": "1rem (space-400)",
              "value": "pb-400"
            },
            {
              "name": "1.25rem (space-500)",
              "value": "pb-500"
            },
            {
              "name": "1.5rem (space-600)",
              "value": "pb-600"
            },
            {
              "name": "2rem (space-800)",
              "value": "pb-800"
            },
            {
              "name": "2.5rem (space-1000)",
              "value": "pb-1000"
            },
            {
              "name": "3rem (space-1200)",
              "value": "pb-1200"
            },
            {
              "name": "4rem (space-1600)",
              "value": "pb-1600"
            },
            {
              "name": "5rem (space-2000)",
              "value": "pb-2000"
            },
            {
              "name": "6rem (space-2400)",
              "value": "pb-2400"
            },
            {
              "name": "7.5rem (space-3000)",
              "value": "pb-3000"
            }
          ]
        },
        {
          "component": "select",
          "valueType": "string",
          "name": "classes_marginleft",
          "label": "Margin left",
          "value": "",
          "options": [
            {
              "name": "Default",
              "value": ""
            },
            {
              "name": "0 (none)",
              "value": "ml-0"
            },
            {
              "name": "0.25rem (space-100)",
              "value": "ml-100"
            },
            {
              "name": "0.5rem (space-200)",
              "value": "ml-200"
            },
            {
              "name": "0.75rem (space-300)",
              "value": "ml-300"
            },
            {
              "name": "1rem (space-400)",
              "value": "ml-400"
            },
            {
              "name": "1.25rem (space-500)",
              "value": "ml-500"
            },
            {
              "name": "1.5rem (space-600)",
              "value": "ml-600"
            },
            {
              "name": "2rem (space-800)",
              "value": "ml-800"
            },
            {
              "name": "2.5rem (space-1000)",
              "value": "ml-1000"
            },
            {
              "name": "3rem (space-1200)",
              "value": "ml-1200"
            },
            {
              "name": "4rem (space-1600)",
              "value": "ml-1600"
            },
            {
              "name": "5rem (space-2000)",
              "value": "ml-2000"
            },
            {
              "name": "6rem (space-2400)",
              "value": "ml-2400"
            },
            {
              "name": "7.5rem (space-3000)",
              "value": "ml-3000"
            }
          ]
        },
        {
          "component": "select",
          "valueType": "string",
          "name": "classes_marginright",
          "label": "Margin right",
          "value": "",
          "options": [
            {
              "name": "Default",
              "value": ""
            },
            {
              "name": "0 (none)",
              "value": "mr-0"
            },
            {
              "name": "0.25rem (space-100)",
              "value": "mr-100"
            },
            {
              "name": "0.5rem (space-200)",
              "value": "mr-200"
            },
            {
              "name": "0.75rem (space-300)",
              "value": "mr-300"
            },
            {
              "name": "1rem (space-400)",
              "value": "mr-400"
            },
            {
              "name": "1.25rem (space-500)",
              "value": "mr-500"
            },
            {
              "name": "1.5rem (space-600)",
              "value": "mr-600"
            },
            {
              "name": "2rem (space-800)",
              "value": "mr-800"
            },
            {
              "name": "2.5rem (space-1000)",
              "value": "mr-1000"
            },
            {
              "name": "3rem (space-1200)",
              "value": "mr-1200"
            },
            {
              "name": "4rem (space-1600)",
              "value": "mr-1600"
            },
            {
              "name": "5rem (space-2000)",
              "value": "mr-2000"
            },
            {
              "name": "6rem (space-2400)",
              "value": "mr-2400"
            },
            {
              "name": "7.5rem (space-3000)",
              "value": "mr-3000"
            }
          ]
        },
        {
          "component": "select",
          "valueType": "string",
          "name": "classes_margintop",
          "label": "Margin top",
          "value": "",
          "options": [
            {
              "name": "Default",
              "value": ""
            },
            {
              "name": "0 (none)",
              "value": "mt-0"
            },
            {
              "name": "0.25rem (space-100)",
              "value": "mt-100"
            },
            {
              "name": "0.5rem (space-200)",
              "value": "mt-200"
            },
            {
              "name": "0.75rem (space-300)",
              "value": "mt-300"
            },
            {
              "name": "1rem (space-400)",
              "value": "mt-400"
            },
            {
              "name": "1.25rem (space-500)",
              "value": "mt-500"
            },
            {
              "name": "1.5rem (space-600)",
              "value": "mt-600"
            },
            {
              "name": "2rem (space-800)",
              "value": "mt-800"
            },
            {
              "name": "2.5rem (space-1000)",
              "value": "mt-1000"
            },
            {
              "name": "3rem (space-1200)",
              "value": "mt-1200"
            },
            {
              "name": "4rem (space-1600)",
              "value": "mt-1600"
            },
            {
              "name": "5rem (space-2000)",
              "value": "mt-2000"
            },
            {
              "name": "6rem (space-2400)",
              "value": "mt-2400"
            },
            {
              "name": "7.5rem (space-3000)",
              "value": "mt-3000"
            }
          ]
        },
        {
          "component": "select",
          "valueType": "string",
          "name": "classes_marginbottom",
          "label": "Margin bottom",
          "value": "",
          "options": [
            {
              "name": "Default",
              "value": ""
            },
            {
              "name": "0 (none)",
              "value": "mb-0"
            },
            {
              "name": "0.25rem (space-100)",
              "value": "mb-100"
            },
            {
              "name": "0.5rem (space-200)",
              "value": "mb-200"
            },
            {
              "name": "0.75rem (space-300)",
              "value": "mb-300"
            },
            {
              "name": "1rem (space-400)",
              "value": "mb-400"
            },
            {
              "name": "1.25rem (space-500)",
              "value": "mb-500"
            },
            {
              "name": "1.5rem (space-600)",
              "value": "mb-600"
            },
            {
              "name": "2rem (space-800)",
              "value": "mb-800"
            },
            {
              "name": "2.5rem (space-1000)",
              "value": "mb-1000"
            },
            {
              "name": "3rem (space-1200)",
              "value": "mb-1200"
            },
            {
              "name": "4rem (space-1600)",
              "value": "mb-1600"
            },
            {
              "name": "5rem (space-2000)",
              "value": "mb-2000"
            },
            {
              "name": "6rem (space-2400)",
              "value": "mb-2400"
            },
            {
              "name": "7.5rem (space-3000)",
              "value": "mb-3000"
            }
          ]
        }
      ]
    },
    {
      "id": "conversation-canvas-button",
      "fields": [
        {
          "component": "aem-content",
          "name": "link",
          "label": "Link"
        },
        {
          "component": "text",
          "name": "linkText",
          "label": "Text"
        },
        {
          "component": "text",
          "name": "linkTitle",
          "label": "Title"
        },
        {
          "component": "select",
          "name": "buttonView",
          "label": "Views",
          "value": "button",
          "options": [
            {
              "name": "Button",
              "value": "button"
            },
            {
              "name": "Icon",
              "value": "icon"
            },
            {
              "name": "Link",
              "value": "link"
            }
          ],
          "valueType": "string"
        },
        {
          "component": "select",
          "name": "buttonVariant",
          "label": "Type",
          "value": "primary",
          "condition": {
            "or": [
              {
                "!": {
                  "var": "buttonView"
                }
              },
              {
                "===": [
                  {
                    "var": "buttonView"
                  },
                  "button"
                ]
              },
              {
                "===": [
                  {
                    "var": "buttonView"
                  },
                  "icon"
                ]
              }
            ]
          },
          "options": [
            {
              "name": "Primary",
              "value": "primary"
            },
            {
              "name": "Secondary",
              "value": "secondary"
            },
            {
              "name": "Tertiary",
              "value": "tertiary"
            }
          ],
          "valueType": "string"
        },
        {
          "component": "select",
          "name": "buttonIcon",
          "label": "Icon",
          "condition": {
            "===": [
              {
                "var": "buttonView"
              },
              "icon"
            ]
          },
          "options": [
            {
              "name": "Arrow right",
              "value": "arrow-right"
            },
            {
              "name": "Chevron right",
              "value": "chevron-right"
            },
            {
              "name": "Chevron down",
              "value": "chevron-down"
            },
            {
              "name": "Search",
              "value": "search"
            }
          ],
          "valueType": "string"
        }
      ]
    }
  ],
  "filters": [
    {
      "id": "conversation-canvas",
      "components": [
        "conversation-canvas-button"
      ]
    }
  ]
}
```
