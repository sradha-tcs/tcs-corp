# Header

A key-value block with the TCS and TATA logos, their alt texts and their links (Figma *New Screens from New DS*, "Nav Bar-NEW"). It is also the **site header**: `loadHeader` (`scripts/aem.js`) loads an empty Header block into `<header>` in the lazy phase, which loads the page's Navigation page and mounts it as `<header><div class="nav-wrapper"><nav id="nav">`. It is the only header block: the former TCS Header block (`blocks/tcs-header`) was merged into it (KB-D-117), and components authored as TCS Header are read as Header blocks. On the Navigation page the authored block supplies the logos and the tablet / mobile menu; placed anywhere else it renders the logo bar.

| Attribute | Value |
| --------- | ----- |
| Technical name | `header` (`blocks/header`) |
| Display name | Header |
| Block type | Structural key-value block (model `header`, template name "Header"); also the site header block loaded into `<header>` |
| Status | Active |
| Parent / children | Parent: any section (`models/_section.json` filter `section`); used on the Navigation page; the site header instance is built by `loadHeader` in `<header>`. No children |
| Owner / version / date | Owner: Not recorded; version: Not recorded; date: Not recorded |

## Overview

**Business purpose.** Lets authors maintain the corporate logos of the header (image, alt text, link) on the Navigation page, so every page inherits them and an area can override them with its own Navigation page.

**User experience.** In the site header: the TCS logo at the left and the TATA logo (desktop: at the right; tablet / mobile: next to it) of the logo bar. Standalone: the same logos together on mobile and tablet, TCS left and TATA right from 1024px.

**Templates / page types.** Navigation pages in the locale's `references/` (block library: `block-library/header/nav-default`, `block-library/header/nav-careers`); technically any page section.

**Data source.** Its own fields; UI text (fallback names) from the locale's placeholders.

**Header behavior.** The Display tab has independent Desktop, Tablet and Mobile behavior controls. Desktop defaults to Float (scrolls away with the page); tablet and mobile default to Sticky (stay at the viewport top). Breakpoints are 1024px and 641px (KB-D-088). Each device can instead select the other behavior, or Use shared behavior to inherit the retained Shared header behavior field. **Header background** (Display tab, every width, 21 December 2026; it replaced the Header over the first block field, removed from the dialog the same day and no longer read) sets the bar's background and the layout: Default (transparent over the first block, white once scrolled: the former Always, `data-header-overlay='always'`), Dark background (the site's Dark, `--color-bg-neutral`, white logos), White (static) or Colour gradient (white with a blue glow at the bottom left and a gold one at the bottom right: `radial-gradient(60% 70% at 15% 110%, rgb(70 115 219 / 22%), transparent 75%), radial-gradient(55% 65% at 85% 110%, rgb(232 185 49 / 22%), transparent 75%)`); the three are a solid bar, the same at the top and while scrolling, and the page starts below it (the former Never, `data-header-overlay='never'`); white while the menu is open. `header.js` sets `<html data-header-background>` (`header-theme.js` `headerBackgroundOf`) and the overlay mode from it (`headerOverlayOf`, both unit tested) when the nav loads; `header.css` draws the background. The Header and the legacy TCS Header models both have it. The nav fragment applies the settings; a standalone logo block changes neither. The shared value remains `header-position-v1`; validated device overrides are saved as `header-position-views-v1` and restored before the header loads. Missing device fields use the Figma defaults even on pages authored before these controls were added.

**Author controls.** Open the Navigation page's Header properties, then Display. Set Desktop behavior, Tablet behavior and Mobile behavior separately. The Figma arrangement is Float / Sticky / Sticky. Float means scrolling with the document, not pinning to the bottom. Resizing automatically applies the new device's selection. Content and Additional fields retain their values; moving the existing overlay and shared behavior controls to Display does not change key-value delivery.

**Floating overlay correction, 6 November 2026.** Float keeps an overlay bar fully transparent while scrolling away; logos retain their starting theme colour. The transparent-to-white background and logo fade apply only to Sticky. Never overlay remains solid. An open drawer still has a solid bar for contrast.

**Related blocks.** [Fragment](../fragment/README.md) (`loadFragment` loads the Navigation page), [Conversation Canvas](../conversation-canvas/README.md) (a header Canvas may share its section; it moves to `header .nav-canvas`).

**One Header block, 7 December 2026 (KB-D-117, Proposed; KB-D-115 before).** The Header is the only header block: the TCS Header block (`blocks/tcs-header`) was merged into it (folder, files, model and the `header-*` classes, formerly `tcs-header-*`); components authored as TCS Header (class `tcs-header`) are read as Header blocks (`scripts.js` `aliasLegacyBlocks`, also on Universal Editor updates) and keep their dialog (the `tcs-header` model in `_header.json`); new nav pages add **Header**. `aem.js` `loadHeader` builds an empty `header` block in `<header>` (`aem.js` is unchanged) in the **lazy phase**, after the LCP section, with the block's modules preloaded and the shared data (`prefetchData`) started then; the eager phase only keeps its space (`reserveHeaderSpace()`). Loading it in the eager phase (24 November 2026, reverted) delayed the LCP image by about 0.3 s. The empty block (`decorateSiteHeader`) loads the Navigation page (the page's inherited Navigation, else the locale's `references/nav`) with the placeholders, moves its Conversation Canvas sections to `header .nav-canvas` (`prepareMotion`), replaces itself with `header > .nav-wrapper > nav#nav` (the nav page's sections, the authored Header in its bar), and runs the scroll state (`--header-scroll-progress`, `.is-scrolled`), `--header-height` / `rememberHeaderSpace` and the logo theme. The header's layout rules (position, overlay, Canvas row) are in `header.css`. Below 1024px the logos sit on the left 1rem apart and the menu button on the right (`margin-left: auto`).

**Working-copy correction, 6 November 2026.** The circular hamburger and accordion drawer now serve mobile and tablet below 1024px; the drawer starts below `--nav-height`. The site header owns logo layout and overlay contrast after extracting these elements: Always is transparent over a dark Hero at the top, with white logos changing to black as the bar becomes white while scrolling. Light Heroes use black logos. This uses the authored theme rather than image-pixel sampling. The current PNG logos retain their transparency but are not converted into vectors; transparent SVG originals are recommended. Escape closes the drawer and restores focus, and entering desktop closes it automatically. Earlier menu descriptions below refer to the previous level-by-level implementation.

**Logo colour from the background, 19 November 2026.** The TCS and TATA logos follow the background behind the header bar instead of the scroll distance: white over a dark background, black over a light one. `setupDynamicLogoTheme` (`header.js`, started once when the block is in the header) finds the `main > .section` behind the bar's vertical middle on load, scroll, resize, `header:menu` and section changes (`MutationObserver`), measured in an animation frame, and sets `<html data-header-theme>` (`dark` / `light`, written only when it changes); `header-theme.js` decides (unit tested, `test/header/header-theme.test.mjs`). Light while the menu is open, with Header over the first block Never, or once the bar has turned white (`--header-scroll-progress` or its background alpha 0.6 and up); else the section's opening block, then the section: dark classes (`bg-dark`, `bg-dark-subtle`, `bg-dark-green`, `bg-black`, `dark`, `bg-charcoal-80`, `bg-navy-60`, `bg-charcoal-40`), light classes (`bg-light`, `bg-grey`, `bg-white`, `light`, `highlight`), else the background colour's luminance (alpha above 0.1, below 0.5 is dark); else dark for a section with a Hero without a light class, light otherwise. `header.css` applies it to the logos in the block and in the site header's nav (where the site header mounts the nav page), with a 0.2s filter transition (none for reduced motion). Before the script runs, the logos keep the colour `header.css` gives them.

**Three-level drawer, 11 November 2026 (Figma TCS Designs 2957-18746).** Below 1024px the drawer lists the L1 pages below **Menu root path** as accordions. Each L1 label is a link to its page (`l1Node.path`). The row or its chevron button (`aria-expanded`, `aria-controls`, one accordion open at a time) shows the L2 pages in `.header-accordion-submenu`. An open L1 has the `#f2f6fc` background (`--header-nav-open-bg`, no design token) and a brand-blue label. An L2 page with child pages is a drill-down button with a right chevron. It replaces the main view (accordions and AI search) with the L3 panel (`.header-l3-panel`): a **Back to {L1 title}** button (placeholder `backTo`, focused on open) above the L3 pages as links on `#f2f6fc`. Back returns to the main view with the accordion still open and focus on the L2 button. Closing the menu (button, Escape, desktop width) returns to the main view. An L2 page without children is a link. Rows are at least 3rem high, L1 labels 1.5rem / 120%, L2 and L3 1.125rem / 150%, in the body font. L2 pages with children are reached through their L3 pages only (Figma has no link to them). With Menu depth below 3 there are no L3 pages, so every L2 page is a link. L1 pages without children are links only (no chevron).

**When to use.** In the first section of every Navigation page.

**When not to use.** As a content element on ordinary pages (the header already shows the logos); inside a Columns Container (not offered there).

**Realistic use cases.** The default nav page of a locale; an area nav page (`references/nav-careers`) with the same logos and its own menu; a landing page that shows the logo bar in a section (rare).

## Visual Reference

<!-- BEGIN GENERATED: screenshots (npm run build:docs) -->

Screenshots of the handover (6.1 Header Block), taken on the preview with sample content; they show the rendering at the time of the handover revision that added them (later changes are in the sections below and the handover's revision history):

**Desktop rendering** — The header at 1440 px in one 4rem row: TCS at the left, Services, Industries, Insights and About us, then Investors and the Contact us primary button at the right. Services is open: its chevron points up and a light grey 12.5rem panel with a pointer triangle lists Consulting, Cloud, Cybersecurity and AI and data.

![Desktop rendering: The header at 1440 px in one 4rem row: TCS at the left, Services, Industries, Insights and About us, then Investors and the Contact us primary button at the right. Services is open: its chevron points up and a light grey 12.5rem pa](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/header/screenshots/handover/header-desktop-view.jpg)

**Tablet rendering** — The header at 768 px with the menu closed, in one 4rem row: the three-bar menu button at the left, TCS next to it and Investors with the Contact us button at the right; the four sections are hidden.

![Tablet rendering: The header at 768 px with the menu closed, in one 4rem row: the three-bar menu button at the left, TCS next to it and Investors with the Contact us button at the right; the four sections are hidden.](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/header/screenshots/handover/header-tablet-view.jpg)

**Mobile rendering** — Two 390 px frames side by side. Menu closed: the menu button, TCS and the tools in one 4rem row. Menu open: the X icon and TCS, then Services with Consulting, Cloud, Cybersecurity and AI and data, Industries with Banking, Retail and Manufacturing, Insights and About us stacked, and Investors and Contact us at the bottom.

![Mobile rendering: Two 390 px frames side by side. Menu closed: the menu button, TCS and the tools in one 4rem row. Menu open: the X icon and TCS, then Services with Consulting, Cloud, Cybersecurity and AI and data, Industries with Banking, Retail and](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/header/screenshots/handover/header-mobile-view.jpg)

**Default navigation of the /en locale** — An /en content page at 1440 px with the header from /en/references/nav, all dropdowns closed: TCS, Services and Industries with chevrons, Insights, About us, Investors and the Contact us primary button, above the start of the page content.

![Default navigation of the /en locale: An /en content page at 1440 px with the header from /en/references/nav, all dropdowns closed: TCS, Services and Industries with chevrons, Insights, About us, Investors and the Contact us primary button, above the](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/header/screenshots/handover/header-default-locale-navigation.jpg)

**Area-specific navigation** — Two 1440 px headers one above the other (not side by side). Top, a page of /en: TCS, Services, Industries, Insights, About us, Investors, Contact us. Bottom, /en/careers/jobs inheriting nav-careers: TCS Careers, Find jobs with a chevron, Life at TCS, Locations, tcs.com and the Apply now primary button.

![Area-specific navigation: Two 1440 px headers one above the other not side by side. Top, a page of /en: TCS, Services, Industries, Insights, About us, Investors, Contact us. Bottom, /en/careers/jobs inheriting nav-careers: TCS Careers, Find jobs with](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/header/screenshots/handover/header-alternate-navigation.jpg)

**An open dropdown** — The header at 1440 px with Services open: its chevron points up, and the light grey 12.5rem panel with the pointer triangle lists Consulting, Cloud, Cybersecurity and AI and data in regular weight, with Cloud underlined under the mouse pointer.

![An open dropdown: The header at 1440 px with Services open: its chevron points up, and the light grey 12.5rem panel with the pointer triangle lists Consulting, Cloud, Cybersecurity and AI and data in regular weight, with Cloud underlined under the mo](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/header/screenshots/handover/header-desktop-dropdown.jpg)

**Open mobile menu** — The header at 390 px with the menu open over the full height: the X icon and TCS on top, then Services with Consulting, Cloud, Cybersecurity and AI and data, Industries with Banking, Retail and Manufacturing, Insights and About us stacked, and Investors and Contact us at the bottom.

![Open mobile menu: The header at 390 px with the menu open over the full height: the X icon and TCS on top, then Services with Consulting, Cloud, Cybersecurity and AI and data, Industries with Banking, Retail and Manufacturing, Insights and About us s](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/header/screenshots/handover/header-mobile-menu.jpg)

**Section label rendered as a button** — The header at 1440 px after Tab to Services and Enter: the Services button shows the keyboard focus ring and its chevron points up, and its dropdown lists Consulting, Cloud, Cybersecurity and AI and data.

![Section label rendered as a button: The header at 1440 px after Tab to Services and Enter: the Services button shows the keyboard focus ring and its chevron points up, and its dropdown lists Consulting, Cloud, Cybersecurity and AI and data.](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/header/screenshots/handover/header-unlinked-section-label.jpg)

**Linked label with dropdown toggle** — The header at 1440 px after Tab from the bold Industries link to its toggle and Enter: Industries stays a link with its chevron pointing up and the dropdown lists Banking, Retail and Manufacturing; no focus ring is visible because the toggle button is 0 × 0 (F-13).

![Linked label with dropdown toggle: The header at 1440 px after Tab from the bold Industries link to its toggle and Enter: Industries stays a link with its chevron pointing up and the dropdown lists Banking, Retail and Manufacturing; no focus ring is ](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/header/screenshots/handover/header-linked-section-label.jpg)

**Plain first-level link** — The header at 1440 px with the pointer on Insights: Insights is underlined and has no chevron, like About us, while Services and Industries carry closed chevrons; no dropdown is open.

![Plain first-level link: The header at 1440 px with the pointer on Insights: Insights is underlined and has no chevron, like About us, while Services and Industries carry closed chevrons; no dropdown is open.](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/header/screenshots/handover/header-simple-section-link.jpg)

**Tools on the right of the header** — Two frames one above the other. Top, 1440 px: the full row with Investors as a link and the Contact us primary button at the right end. Bottom, 390 px with the menu closed: the menu button, TCS and the same two tools at the right of the 4rem row.

![Tools on the right of the header: Two frames one above the other. Top, 1440 px: the full row with Investors as a link and the Contact us primary button at the right end. Bottom, 390 px with the menu closed: the menu button, TCS and the same two tools](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/header/screenshots/handover/header-tools-area.jpg)

**Universal Editor canvas of the nav page** — references/nav opened directly in editor mode at 1440 px, rendered as an ordinary page under its own header: A the section with the TCS link, B the bulleted list, C Services with its four indented links, D one second-level link, E the section with Investors and the Contact us button. (Annotated preview in editor mode with sample content; letters as in the annotations list, not a Universal Editor screenshot; file screenshots/header-authoring-view.jpg)

![Universal Editor canvas of the nav page: references/nav opened directly in editor mode at 1440 px, rendered as an ordinary page under its own header: A the section with the TCS link, B the bulleted list, C Services with its four indented links, D one](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/header/screenshots/handover/header-authoring-view.jpg)

**Properties used to choose the nav page** — Page Properties of a content page with the Navigation field (and Footer, 404 Page) highlighted; plus the properties panel of the Text component holding the list on the nav page. (Dialog reference generated from the component model, not a Universal Editor screenshot; file screenshots/header-properties-panel.jpg)

![Properties used to choose the nav page: Page Properties of a content page with the Navigation field and Footer, 404 Page highlighted; plus the properties panel of the Text component holding the list on the nav page. Dialog reference generated from th](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/header/screenshots/handover/header-properties-panel.jpg)

Universal Editor dialogs (no screenshot exists yet; to be captured on AEM author):

```text
[Screenshot Placeholder]

File name:
header-dialog-content-desktop.png

Purpose:
The Content tab of the Header properties in Universal Editor, with the fields of the table "Content tab — Header" in Authorable Fields below.

Annotations:
A = TCS Logo
B = TCS Logo Alt Text
C = TCS Logo Link
D = TATA Logo
E = TATA Logo Alt Text
F = TATA Logo Link
G = Menu
H = Menu › Menu root path
I = Menu › Menu depth
```

```text
[Screenshot Placeholder]

File name:
header-dialog-display-desktop.png

Purpose:
The Display tab of the Header properties in Universal Editor, with the fields of the table "Display tab — Header" in Authorable Fields below.

Annotations:
A = Header background
B = Desktop behavior
C = Tablet behavior
D = Mobile behavior
```

```text
[Screenshot Placeholder]

File name:
header-dialog-additional-desktop.png

Purpose:
The Additional tab of the Header properties in Universal Editor, with the fields of the table "Additional tab — Header" in Authorable Fields below.

Annotations:
A = Anchor ID
B = Hide block
```

<!-- END GENERATED: screenshots -->

The handover screenshots above are those of chapter 6.1 (the header) and predate the Header of handover 2.2. States without a screenshot:

```text
[Screenshot Placeholder]

File name:
header-in-header-desktop.png

Purpose:
The site header at 1440px with the logos supplied by the nav page's Header block.

Annotations:
A = a.header-brand (TCS logo, linked to Home)
B = a.header-group (TATA logo, linked to tata.com)
```

```text
[Screenshot Placeholder]

File name:
header-standalone-desktop.png

Purpose:
The Header block in a page section at 1440px: TCS logo left, TATA logo right.

Annotations:
A = TCS logo
B = TATA logo
```

```text
[Screenshot Placeholder]

File name:
header-standalone-mobile.png

Purpose:
The standalone Header block at 390px: both logos together at the left, 1rem gutter in a Full Width section.

Annotations:
A = TCS logo (1.2104rem high)
B = TATA logo (1.5rem high)
```

```text
[Screenshot Placeholder]

File name:
header-no-image-desktop.png

Purpose:
A Header with a link but no image: the logo's name as a text link.

Annotations:
A = Text link "Tata Consultancy Services"
```

```text
[Screenshot Placeholder]

File name:
header-authoring-desktop.png

Purpose:
Universal Editor on the Navigation page with the Header block selected in the first section.

Annotations:
A = Header block in the content tree
B = Properties panel, Content tab
```

## For Content Authors

1. **Open the Navigation page** (`references/nav` of the locale, or the area's nav page) in Universal Editor.
2. **Add the block** to the first section: section › Add › **Header** (offered in every section).
3. **Open its properties** (select the block, Properties panel).
4. **Content tab:** select the TCS Logo asset, enter TCS Logo Alt Text, choose the TCS Logo Link (the locale Home); select the TATA Logo, enter TATA Logo Alt Text, enter the TATA Logo Link (`https://www.tata.com`). Optional: Menu root path and Menu depth (tablet / mobile menu); **Header background** (Display tab, every width): Default (transparent over the first block, which starts at the top of the page; give a block other than a Hero a Padding top so its content clears the logos), Dark background, White (static) or Colour gradient (a solid bar; the page starts below it).
5. **Additional tab** (optional): Anchor ID, Hide block, padding and margin. On the Navigation page they have no effect in the site header.
6. **Preview** the nav page and a content page using it (desktop, tablet, mobile).
7. **Publish** the Navigation page and the logo assets.
8. **Validate** on the published site: both logos show, link to the right pages and are announced by their alt texts.
9. **Leave the header out of one page (optional):** Page Properties › **Hide Header** on that page (this page only, not its child pages; or the metadata sheet's `hide-header` column). The Navigation page isn't loaded on it, so the logo bar, the menu and the header Canvas are left out and the page starts at the top (KB-D-071). The Additional tab's Hide block still has no effect in the site header.

Minimum required: one logo image or one link. Recommended: both images (transparent SVG), both alt texts and both links. Optional: the Additional tab.

## Authorable Fields

<!-- BEGIN GENERATED: fields (npm run build:docs) -->

### Header (`header`)

Model `header`; template name "Header" (the block class AEM renders); key-value block (one row per property).

#### Content tab — Header

| Field label | Property | Type | Required | Default | Allowed values | Author guidance | Example |
| ----------- | -------- | ---- | -------- | ------- | -------------- | --------------- | ------- |
| TCS Logo | `tcsLogo` | reference | No | — | — | — | /content/dam/tcs-corp/block-library/header/tcs-logo.png |
| TCS Logo Alt Text | `tcsLogoAlt` | text | No | `Tata Consultancy Services` | — | Names the logo link for screen readers. Delivered with `tcsLogo` (field collapse). | Tata Consultancy Services |
| TCS Logo Link | `tcsLogoLink` | aem-content | No | — | — | Usually the locale Home page. | /design-block-master/en/curated-design-pages/home |
| TATA Logo | `tataLogo` | reference | No | — | — | — | /content/dam/tcs-corp/block-library/header/tata-logo.png |
| TATA Logo Alt Text | `tataLogoAlt` | text | No | `TATA Group` | — | Names the logo link for screen readers. Delivered with `tataLogo` (field collapse). | TATA Group |
| TATA Logo Link | `tataLogoLink` | aem-content | No | — | — | Usually https://www.tata.com/. | https://www.tata.com |
| Menu | `menu` | container | No | — | — | — | — |
| Menu › Menu root path | `menuRootPath` | aem-content | No | — | — | Select the parent folder of the navigation pages (e.g., /curated-design-pages) | — |
| Menu › Menu depth | `menuDepth` | number | No | `3` | — | — | — |

#### Display tab — Header

| Field label | Property | Type | Required | Default | Allowed values | Author guidance | Example |
| ----------- | -------- | ---- | -------- | ------- | -------------- | --------------- | ------- |
| Header background | `headerBackground` | select | No | "" | Default (transparent over the first block) (""), Dark background (`dark`), White (static) (`white`), Colour gradient (`gradient`) | At every width. Default: transparent over the first block, white once scrolled. Dark, White and Colour gradient: a solid bar, the page starts below it. | — |
| Desktop behavior | `headerDesktopPosition` | select | No | `float` | Float (scrolls with the page) (`float`), Sticky (stays at the top) (`sticky`) | From 1024px. Float scrolls away with the page; Sticky stays at the top. | — |
| Tablet behavior | `headerTabletPosition` | select | No | `sticky` | Sticky (stays at the top) (`sticky`), Float (scrolls with the page) (`float`) | From 641px to 1023px. Sticky stays at the top; Float scrolls away with the page. | — |
| Mobile behavior | `headerMobilePosition` | select | No | `sticky` | Sticky (stays at the top) (`sticky`), Float (scrolls with the page) (`float`) | Up to 640px. Sticky stays at the top; Float scrolls away with the page. | — |

#### Additional tab — Header

| Field label | Property | Type | Required | Default | Allowed values | Author guidance | Example |
| ----------- | -------- | ---- | -------- | ------- | -------------- | --------------- | ------- |
| Anchor ID | `classes_anchor` | text | No | — | regExp: ^anchor-[a-z0-9][a-z0-9-]*$; customErrorMsg: Start with anchor-, then lower-case letters, digits and hyphens. | A unique ID of the block on the page, starting with anchor- Delivered as a block class. | — |
| Hide block | `classes_hideblock` | boolean | No | `false` | on / off | Delivered as a block class. | — |

<!-- END GENERATED: fields -->

Notes on the significant fields:

- **TCS Logo / TATA Logo.** Rendered as the picture AEM delivers, inside `a.header-brand` / `a.header-group` (a `span` when the logo has no link). In the site header, the CSS sets the height per breakpoint (see [Content and Asset Guidelines](#content-and-asset-guidelines)).
- **TCS Logo Alt Text / TATA Logo Alt Text.** Fields ending in Alt collapse into their image (AEM delivery rule): the text arrives as the image's `alt`, not as a row of its own. It names the logo link for screen readers. When a linked logo has an empty alt, the code uses the placeholder `tcsLogo` ("Tata Consultancy Services") / `tataLogo` ("TATA Group").
- **TCS Logo Link / TATA Logo Link.** A link or text; a domain typed without a scheme (`www.tata.com`, `tata.com/…`) gets `https://` added, so it isn't a relative link. Without a link the logo isn't a link.
- **No image.** A logo with a link but no image renders its placeholder name as text in the link; without image and link it isn't rendered.
- **Data layer impact.** Logo clicks are `cmp:click` (see [Data Layer and Analytics](#data-layer-and-analytics)).
- **Legacy mapping.** None.
- **Additional tab.** As every block (AGENTS.md "Additional tab"), without animation fields; the styles apply only inside `main`, so on the Navigation page they don't reach the site header.

## Screenshot-Based Authoring Steps

### Authoring Step 1: Add the Header to the Navigation page

```text
[Screenshot Placeholder]

File name:
header-authoring-step-1.png

Purpose:
The first section of the Navigation page with the Add menu open and Header highlighted.

Annotations:
A = First section of the nav page
B = Add (+)
C = Header in the component list
```

### Values to Enter

| Callout | Field | Value | Reason | Expected result |
| ------- | ----- | ----- | ------ | --------------- |
| A | Section | The first section of `references/nav` | The header reads the logos from the block, whatever its section | The block's section becomes the header's brand and tools |
| C | Component | Header | Logo fields | An empty Header block |

Author action: Add › Header. Expected preview: an empty block until the fields are filled in. Business rule: one Header per nav page (the header uses the first one). Validation: the content tree shows the block in the first section. Common mistake: adding it to a content page instead of the nav page; resolution: open the page's Navigation page.

### Authoring Step 2: The TCS logo

```text
[Screenshot Placeholder]

File name:
header-authoring-step-2.png

Purpose:
The Content tab with the TCS Logo fields filled in.

Annotations:
A = TCS Logo
B = TCS Logo Alt Text
C = TCS Logo Link
```

### Values to Enter

| Callout | Field | Value | Reason | Expected result |
| ------- | ----- | ----- | ------ | --------------- |
| A | TCS Logo | `/content/dam/tcs-corp/block-library/header/tcs-logo.png` (production: `/content/dam/tcs-corp/header/tcs-logo.svg`) | One asset for all breakpoints | TCS logo shown |
| B | TCS Logo Alt Text | `Tata Consultancy Services` | Names the link | Announced name |
| C | TCS Logo Link | `/language-master/en/curated-design-pages/home` (the locale Home) | Brand links Home | The logo is a link |

Expected published result: every page using the nav page shows the logo. Validation: the logo link's accessible name is the alt text. Common mistake: a JPG with a white background (F-81); use the transparent SVG.

### Authoring Step 3: The TATA logo

```text
[Screenshot Placeholder]

File name:
header-authoring-step-3.png

Purpose:
The Content tab with the TATA Logo fields filled in.

Annotations:
A = TATA Logo
B = TATA Logo Alt Text
C = TATA Logo Link
```

### Values to Enter

| Callout | Field | Value | Reason | Expected result |
| ------- | ----- | ----- | ------ | --------------- |
| A | TATA Logo | `/content/dam/tcs-corp/block-library/header/tata-logo.png` (production: `/content/dam/tcs-corp/header/tata-logo.svg`) | Group logo | TATA logo shown |
| B | TATA Logo Alt Text | `TATA Group` | Names the link | Announced name |
| C | TATA Logo Link | `https://www.tata.com` | Group site | Opens tata.com |

Business rule: `www.tata.com` without `https://` is completed by the code. Validation: the published link is `https://www.tata.com`. Common mistake: a relative path; resolution: enter the full address.

### Authoring Step 4: Preview and publish

```text
[Screenshot Placeholder]

File name:
header-authoring-step-4.png

Purpose:
A content page in preview at 1440px and 390px showing the logos from the nav page.

Annotations:
A = TCS logo in the header
B = TATA logo in the header
C = Menu button (390px)
```

### Values to Enter

| Callout | Field | Value | Reason | Expected result |
| ------- | ----- | ----- | ------ | --------------- |
| A | Publish | The Navigation page and both assets | Pages load the published nav page | Logos on the live site |

Validation: check the logo heights per breakpoint and both links. Common mistake: publishing the page but not the DAM assets.

## Variations

### On the Navigation page (header logos)

- **Purpose:** the site header's brand and tools.
- **When to use / not:** always on nav pages; not needed on positional nav pages authored before (brand, sections, tools), which still work.
- **Fields:** the six logo fields, and **Menu root path** / **Menu depth** for the tablet and mobile menu.
- **Rendering:** the nav page's sections go into `header nav#nav` as they are: the block's section keeps `.tcs-header > .header-bar` (`a.header-brand`, `a.header-group`, the menu button) and its drawer, and takes the nav's full width. A Header in the same section as a Conversation Canvas is moved into a section of its own (only the Canvas goes to the header Canvas). Sizes and layout come from `header.css` (site header rules: `header nav …`).
- **Tablet and mobile menu (below 1024px):** a nav page without a menu list of its own gets one from this block: decorated in the nav fragment (before the header reads it), it adds `div.section.header-menu` after its section, the list of the pages below its **Menu root path** (else the Menu root path of the Conversation Canvas in its section) up to its **Menu depth** (else the Canvas's, else 1), from the query index (`utils/query-index.js` `getPageTree`; `scripts.js` `prefetchData` starts the index on every page when the lazy phase begins, so the header doesn't wait for it). The block makes it the menu: menu button, levels, Escape, focus, `header:menu`. No pages (or AEM author, which has no query index): no menu, no menu button. `header.css` styles the header below 1024px as Figma Mobile Nav 2325:55704 / 1124:25497 (24px gutters, TCS logo 30.7px, TATA logo 38px, the menu icon's 2px lines 26px wide and 8px apart in `--color-icon-default`). The open menu's title row ("Menu", or a level's Back arrow and title) starts at the gutter, left-aligned with the rows below, and a linked section's arrow (on its button) is at the right edge, in line with the other rows' arrows. While the menu is open the header Canvas is hidden (`blocks/conversation-canvas`); it shows again in its place when the menu closes. Below 1024px the Conversation Canvases don't show their own site menu button (`blocks/conversation-canvas`): the header's menu button is the site navigation there; on desktop the Canvas menu lists the same pages, one level at a time like this menu.
- **Menu root path fallback:** the menu takes the first of the block's own Menu root path and the Conversation Canvas's (in the same section) with pages in the site's query index. A Menu root path of another site (e.g. the language master, `/content/tcs-corp/language-master/en/...`, on an `/en` page) has none there, so the Canvas's is used; without pages in either, there's no menu and no menu button.
- **Header behavior** works at every width and with every Header over the first block mode. Sticky (default) keeps the logo bar at the top while scrolling (fixed, `z-index: 20`); Float scrolls away with the page (absolute). Over the first block it is transparent at the top and turns solid over the first bar-height of scrolling (a scroll-driven animation, with the existing `is-scrolled` fallback). In-page targets retain their header offset; the Anchor List keeps its own offset.
- **Header over the first block (every width):** set by Header background since 21 December 2026 (Default: Always; Dark, White, Colour gradient: Never; Auto isn't chosen any more). The modes: **Auto** keeps the behaviour before: the logo bar lies transparent over an opening light Hero (Home), else it's a bar above the page. **Always**: the bar is transparent over the page's first block, whatever it is, which starts at the top of the page; a Hero keeps its content below the logos, other blocks need their own top space (their Padding top, Additional tab, or `var(--header-overlay-space, 0rem)` in a block's CSS); the logos should be transparent images (a JPG keeps its white box over a coloured block) and dark logos aren't visible over a dark block. **Never**: the bar is above the page also over a light Hero (the page starts below the 64px / 124px bar). The block sets `<html data-header-overlay>` (`utils/header-space.js` `setHeaderOverlay`) when decorated in the nav fragment, not on the nav page itself; the layout is in `styles/styles.css` (it applies before the header loads), the transparent bar in `header.css`. The mode is remembered per browser and applied before the header loads on the next pages, so only a visitor's first page with Always or Never can move once when the header arrives (decision log KB-D-052, Proposed).
- **Desktop / tablet / mobile:** see [Responsive Behavior](#responsive-behavior): below 1024px the logos on the left (1rem apart) and the menu button on the right; from 1024px TCS left, TATA right.
- **Accessibility:** logo links named by their alt texts, inside the header's `nav`.
- **Data layer:** clicks report the block's component (`header-1`, `@type` `tcs-corp/components/header`), as on main; while the block was called TCS Header (KB-D-115, branch only) they reported `tcs-header-1` (`tcs-corp/components/tcs-header`).
- **Personalization / fallback:** none; an area nav page can use other logos.

```text
[Screenshot Placeholder]

File name:
header-in-header-desktop.png

Purpose:
The logos in the site header (see Visual Reference).

Annotations:
A = TCS logo
B = TATA logo
```

### Standalone logo bar

- **Purpose:** the logo bar inside a page section.
- **Rendering:** `div.header-bar` (flex, 1.7391rem gap between the logos; `justify-content: space-between` from 1024px). In a Full Width section (any section without `fixed-width`) the bar keeps the header's gutters (1rem / 1.5rem / 5rem); in a Fixed Width section the section gutter applies.
- **Accessibility / data layer:** the block is its own component (`header-1`); logo clicks `cmp:click`.

```text
[Screenshot Placeholder]

File name:
header-standalone-desktop.png

Purpose:
The standalone logo bar (see Visual Reference).

Annotations:
A = TCS logo
B = TATA logo
```

## Complete Authoring Example

Scenario: the default Navigation page of `/en` gets the corporate logos.

| Field | Example value | Guidance |
| ----- | ------------- | -------- |
| TCS Logo | `/content/dam/tcs-corp/header/tcs-logo.svg` | Transparent SVG exported from the Figma TCS Logo |
| TCS Logo Alt Text | `Tata Consultancy Services` | Translate per locale |
| TCS Logo Link | The `/en` Home page | |
| TATA Logo | `/content/dam/tcs-corp/header/tata-logo.svg` | Transparent SVG |
| TATA Logo Alt Text | `TATA Group` | |
| TATA Logo Link | `https://www.tata.com` | Full address |

Steps: open `/content/tcs-corp/us/en/references/nav`, add the Header to the first section, fill in the fields, publish the page and the two SVGs.

Expected output: the header logo bar on every `/en` page. Responsive: heights 1.2104 / 1.9165 / 2.175rem (TCS) and 1.5 / 2.375 / 2.75rem (TATA). Accessibility: two named logo links. Analytics: logo clicks on `component.header-1`. Personalization fallback: none.

Pre-publish checklist:

- [ ] Both images selected (SVG), both alt texts, both links.
- [ ] Block in the nav page's first section, menu list in the next one.
- [ ] Assets published.
- [ ] Checked at 390px, 1024px, 1440px.

## Content and Asset Guidelines

- **Logos.** One asset per logo for every breakpoint (Figma uses the same vector at every size); upload SVGs to `/content/dam/tcs-corp/header/` (`tcs-logo.svg`, `tata-logo.svg`, F-77). The width follows the aspect ratio, except the TCS logo has a fixed 9.125rem (146px) desktop width:

| Logo | Mobile | Tablet (> 640px) | Desktop (>= 1024px) |
| ---- | ------ | ----------------- | ------------------- |
| TCS logo | 1.2104rem (19.4px) | 1.9165rem (30.7px) | 2.1875rem (35px; design Brand bar 146 x 35px, KB-D-087) |
| TATA logo | 1.5rem (24px) | 2.375rem (38px) | 2.75rem (44px) |

- **Alt text.** The organisation's name ("Tata Consultancy Services", "TATA Group"), translated per locale.
- **Links.** The locale Home for TCS; the full `https://` address for external links.
- **Icons, tags, metadata.** None.
- **Min / max items.** Two logos (fixed by the model).
- **Loading.** The images AEM delivers (no `createOptimizedPicture` in the block); in the header they load with the nav page in the lazy phase.
- **Missing asset.** Linked logo without image: its placeholder name as text; neither: nothing.

## Accessibility

- **Semantics.** Two links (or `span`s without a link) with the logo images; no heading.
- **Accessible names.** The image alt text; an empty alt on a linked logo is replaced by the placeholder name, so no link is unnamed.
- **Keyboard.** Standard link focus; nothing else to operate.
- **Contrast.** Text fallback in `--color-text-default`, bold. In the tablet / mobile menu's AI search, the submit button takes the brand fill (`--color-bg-brand`, icon `--color-icon-on-brand`, 5.4:1) once there is a question, as the design's FloatingPromptBar submit (KB-D-087); disabled it is `--color-bg-secondary` with a `--color-icon-disabled` icon. The field's outline is `--color-border-neutral-secondary` (#767676) and its keyboard focus the site's ring on the form (`--color-focus`, `--focus-ring-width`, `--focus-ring-offset`).
- **Motion.** The logo colour change and the drawer's accordion background, label colour and chevron rotation have no transition for reduced motion (`prefers-reduced-motion: reduce`).
- **Reflow.** The bar is a flex row; logos keep their aspect ratio.

Author responsibilities: alt texts naming the organisations, translated per locale; transparent logo assets.

Developer responsibilities: keep the alt-text fallback and the scheme completion; keep the classes `header-brand` / `header-group` (the site header rules and the logo theme in `header.css` use them).

| Key | Expected behavior |
| --- | ----------------- |
| Tab / Shift+Tab | Moves to each logo link |
| Enter | Follows the focused logo link |

## Data Layer and Analytics

- **Standalone:** the block is a component (`header-{n}`, `@type` `tcs-corp/components/tcs-header`) added by `trackBlocks`; logo clicks push `cmp:click` (`interaction` "link", `xdm:linkURL`, `xdm:linkType` `other` or `exit`). `dc:title` is the link's `aria-label` or text content, so an image-only logo link has an empty `dc:title` (the image's alt isn't read); identify the logo by `xdm:linkURL`.
- **In the site header:** the authored block stays in `header nav`, so logo clicks report it (`component.header-1`, `tcs-corp/components/header`); the empty site header block replaces itself and has no entry.
- No `data-cmp-*` attributes and no own pushes.

| Trigger | Data-layer event | Required properties | Analytics behavior |
| ------- | ---------------- | ------------------- | ------------------ |
| Block tracked (standalone) | `component` entry | `@type`, `parentId` | Component inventory |
| Click on a logo | `cmp:click` | `eventInfo.path`, `interaction` "link", `xdm:linkURL`, `xdm:linkType`, `breakpoint` | Brand / group link click |

The intended flow is Adobe Client Data Layer → Adobe Data Collection (Tags) → AEP Web SDK → Edge Network → Analytics / CJA; Tags and the Web SDK aren't configured yet (blocked: measurement plan). No consent mechanism is implemented.

## Personalization

This block does not currently expose verified personalization behavior. There is no Adobe Target or Journey Optimizer integration in the repository; the authored logos are what renders.

## Responsive Behavior

| Viewport | Layout | Image behavior | Interaction behavior |
| -------- | ------ | -------------- | -------------------- |
| Mobile (<= 640px) | Logos side by side at the left; 1rem gutter in a Full Width section | TCS 1.2104rem, TATA 1.5rem high | Links |
| Tablet (641–1023px) | As mobile; 1.5rem gutter | TCS 1.9165rem, TATA 2.375rem | Links |
| Desktop (>= 1024px) | TCS left, TATA right; 5rem gutter | TCS 2.1875rem (146 x 35px, design Brand bar, KB-D-087), TATA 2.75rem | Links |

In the site header, below 1024px, the logos are TCS 7.0512rem × 1.6806rem and TATA 1.8469rem × 1.625rem (`object-fit: contain`), 1rem apart on the left, with the 3.6875rem menu button on the right; from 1024px as the table. From 1024px the desktop heights, the page gutter at the sides and the content at most 1728px wide, the background edge to edge (KB-D-087). The menu drawer's spacing and icon sizes use the `--space-*` and `--icon-size-s` tokens, its L2 / L3 rows `--body-font-size-l` (18px / 150%); the AI search row (72px, pill outline) is sized in rem. At every width, **Header over the first block** decides whether the bar lies transparent over the page's first block (Auto: an opening light Hero; Always: any first block, which starts at the top of the page; Never: the page starts below the bar).

## For Developers

<!-- BEGIN GENERATED: files (npm run build:docs) -->

```text
blocks/header/
├── README.md
├── _header.json
├── header-theme.js
├── header.css
└── header.js
```

| Decorator/Utility | Purpose | Execution or dependency point |
| ----------------- | ------- | ----------------------------- |
| [`blocks/fragment/fragment.js`](../../blocks/fragment/fragment.js) | — | `header.js`: { hasContent, loadFragment } |
| [`decorators/image-decorator.js`](../../decorators/image-decorator.js) | `pictureOf` (image with its alt text field) | `header.js`: { pictureOf } |
| [`decorators/motion-decorator.js`](../../decorators/motion-decorator.js) | `prepareMotion` (the Content animation and Background animation of the blocks of a section, before it is shown, or of a fragment, footer page or header Canvas once in the page: first frame paused, run by one Intersection | `header.js`: { prepareMotion } |
| [`utils/header-space.js`](../../utils/header-space.js) | `reserveHeaderSpace`, `rememberHeaderSpace` (the loaded header's height, the logo bar, remembered per breakpoint (`header-height-v3-*`; minimum reserved: 5.625rem below 1024px, 7.75rem from 1024px) and reserved on the ne | `header.js`: { rememberHeaderSpace, setHeaderOverlay, setHeaderPosition, settleHeaderOverlay, } |
| [`utils/inherited-metadata.js`](../../utils/inherited-metadata.js) | `getInheritedMetadata`, `INHERITED_METADATA` (nav, footer and error-page of the page, else of the nearest parent page up to Home; parent heads loaded in parallel, read only up to `</head>`, and cached per session (`sessi | `header.js`: { getInheritedMetadata } |
| [`utils/links.js`](../../utils/links.js) | `NEW_WINDOW`, `linkOf`, `linkPathsOf` (the paths of a page property, one or many), `readLinkItems` (CTA lists with Link Type and the items' other select values), `readLinkRows` (the same from link item rows, e.g. Hero CT | `header.js`: { linkOf } |
| [`utils/properties.js`](../../utils/properties.js) | `readProperties`, `textOf`, `isOn`, `isOnByDefault` (a toggle that defaults to on), `optionOf`, `normalizeKey`, `textSource` (key-value block properties) | `header.js`: { readProperties, textOf } |
| [`utils/placeholders.js`](../../utils/placeholders.js) | `getPlaceholders`, `loadPlaceholders`, `fillPlaceholder` (UI text from the locale's placeholders, with English fallbacks) | `header.js`: { getPlaceholders } |
| [`utils/urls.js`](../../utils/urls.js) | `toSitePath` (AEM content paths to published paths, e.g. `/content/tcs-corp/de/de-de/x.html` → `/de-de/x`); `safeDecode` (decodeURIComponent that never throws) | `header.js`: { toSitePath } |
| [`utils/site.js`](../../utils/site.js) | `LOCALES`, `DEFAULT_LOCALE`, `getLocale`, `indexRoot`, `REVIEW_ROOTS` and `REVIEW_SHEETS` (the three review roots, KB-D-068: /language-master/en for testing, /language-masters/en the language master, /design-block-master | `header.js`: { getLocale, resolvePagePath } |
| [`utils/query-index.js`](../../utils/query-index.js) | `getPages` (the current locale's pages from `/query-index.json`, or a review root's own pages from its own index, `{root}/query-index.json`, `indexUrlOf`; requests of 1,000 rows, in parallel after the first, `remainingOf | `header.js`: { getPages } |
| [`utils/menu-order.js`](../../utils/menu-order.js) | `MENU_L1_PAGES` (the design's first menu level at a site's root: page names, placeholder keys, labels), `menuRank`, `sortMenuChildren` (a menu level in the design's order, Figma Mobile navigation 2963-3302 / 5007-1364: f | `header.js`: { sortMenuChildren } |
| [`utils/ids.js`](../../utils/ids.js) | `nextInstance`, `uniqueId`, `createIdFactory` (unique ids per block instance), `availableId` (an authored id kept, suffixed -2, -3, ... only when taken) | `header.js`: { uniqueId } |

<!-- END GENERATED: files -->

**Input DOM.** A key-value block: one row per delivered property (`readProperties`: `tcslogo`, `tcslogolink`, `tatalogo`, `tatalogolink`, `menurootpath`, `menudepth`, `headeroverlay` (`always`, `never` or empty), plus the Additional tab classes). The alt fields aren't rows: they collapse into the images' `alt`.

**Decoration flow.** An empty block directly in `<header>` (the one `loadHeader` builds: one empty row and cell) is the site header: `decorateSiteHeader` (see Overview) and nothing else. Otherwise `readProperties(block)`; in the nav fragment (`!block.isConnected`, not on the nav page itself) `setHeaderOverlay(headeroverlay)` (`utils/header-space.js`: `<html data-header-overlay>`, remembered as `localStorage` `header-overlay-v1` and applied by `reserveHeaderSpace` in the eager phase of the next pages) and, without an authored menu, the menu section from `getPageTree`; `getPlaceholders()`, then `buildLogo` per logo: `pictureOf(imageCell)` (moves the editor instrumentation to the picture), the alt fallback, the href (link `href` or cell text, `https://` added to a bare domain), an `a` or `span`; `block.replaceChildren(bar)`.

**Rendered DOM contract.**

```html
<div class="tcs-header block">
  <div class="header-bar">
    <a class="header-brand" href="/en/"><picture>…<img alt="Tata Consultancy Services"></picture></a>
    <a class="header-group" href="https://www.tata.com"><picture>…<img alt="TATA Group"></picture></a>
  </div>
</div>
```

Site header contract: `<header><div class="nav-wrapper"><nav id="nav" aria-label="Main navigation">…</nav></div><div class="nav-canvas">…</div></header>`; other blocks rely on `header .nav-wrapper`, `#nav`, `--nav-height` and `--header-height` (Anchor List, Conversation Canvas, Hero, Home template).

**Header over the first block: CSS contract.** `<html data-header-overlay>` is `always`, `never` or absent (Auto). Before the header loads, `reserveHeaderSpace` (eager phase) sets the page's metadata `header-overlay`, else the mode remembered from the last header (`header-overlay-v1`: `always`, `never` or `auto`), else `FIRST_VISIT_OVERLAY` (`always`, `utils/header-space.js`), the mode every Navigation page uses: a visitor's first page no longer starts in Auto and jumps up when an Always header arrives (CLS 0.09-0.11 before, measured with Lighthouse on Who we are and Home). The nav's own mode is applied when the header loads, as before; the site header (`decorateSiteHeader`) then calls `settleHeaderOverlay`, so a nav without a Header goes back to Auto as before; a nav set to Auto or Never moves its visitor's first page once, until its mode is remembered (set the page metadata `header-overlay`, or change `FIRST_VISIT_OVERLAY` with the nav pages). `styles/styles.css` (loaded before the header) takes `<header>` out of the flow at every width for Auto over an opening light Hero and for Always, and sets `--header-overlay-space` on `body` (the header's height while it lies over the first block; unset otherwise, use `var(--header-overlay-space, 0rem)`); `blocks/hero` and `templates/home` keep a Hero's content below the logos; `header.css` makes `header .nav-wrapper` transparent (Always) or keeps its background over a light Hero (Never).

`header.css` also takes the loaded header out of the flow in overlay modes at every width. Over an opening light Hero (the default or `bg-light`), both logo images are black, including over light blue artwork. Over dark Heroes (`bg-dark`, `bg-dark-subtle`, `bg-black`) and other opening blocks in Always mode, they start white and fade to black over the same scroll range (`--nav-height`) as the white bar background; scrolling back restores the initial color. Contrast follows the authored Hero theme, not sampled image pixels. The existing `is-scrolled` fallback switches both colors together without scroll-timeline support. Non-overlay and standalone logos retain their authored colors. Use transparent logo assets: filtering also recolors any opaque image background.

**Events / async.** Awaits the placeholders and the menu tree (query index); the menu button, Escape, `focusin` and the 1024px media query listeners; dispatches `header:menu`. The site header awaits the Navigation page, then adds a scroll listener (one update per animation frame), two ResizeObservers (bar height, header height) and the logo theme listeners (scroll, resize, `header:menu`, a MutationObserver on `main`).

**Error handling.** Missing fields degrade (no image: text; nothing: logo left out).

**Exported functions.** Only the default `decorate(block)`.

## Extending the Block

- **A field or value.** Add it to `_header.json` (keep the Additional tab last), run `npm run build:json` and `npm run lint`. Key-value rules: no grouped fields (`prefix_name`); a name ending in Alt, Text, Title, Type or MimeType collapses into its base field.
- **Rendering.** Read it with `readProperties`; keep the two output classes for the header.
- **Responsive / accessibility.** Logo sizes are in `header.css` (the block's, and the site header's `header nav …` rules below 1024px): change both. Every link needs a name.
- **Data layer.** Captured centrally.
- **Tests.** No unit test exists for the block; add one for new pure logic.
- **Backward compatibility.** Existing nav pages keep their values; keep `header-brand` / `header-group`.
- **Docs.** Update this README (`npm run build:docs`) and the block library nav pages; `npm run build:modules` after changing imports (the block is in `CHROME_BLOCKS`, preloaded on every page).

## For Site Administrators

- **Availability.** Offered in the `section` filter (`models/_section.json`), so authors can add it to any page section; not in the Columns Container or Tabs filters.
- **Governance.** Model in `blocks/header/_header.json`; the audit suggests a nav-page-only filter if the platform allows (docs/audit/blocks/group-d-forms-media-chrome.md).
- **Publishing dependencies.** The Navigation page; the logo assets (images travel with the page; publish them anyway).
- **Localization.** Alt texts per locale; placeholders `tcsLogo`, `tataLogo`.

| Dependency | Purpose | Location | Impact if unavailable |
| ---------- | ------- | -------- | --------------------- |
| Logo assets | The two logos | `/content/dam/tcs-corp/header/` | Logo names as text links |
| Navigation page | Hosts the block | `/{locale}/references/nav` | The header has no logos from it |
| Placeholders `tcsLogo`, `tataLogo` | Fallback names | `/{locale}/placeholders.json` | English fallbacks |

## For Architects

- **Role.** The authoring model of the header's logos (not a duplicate of the header, audit decision "Retain").
- **Content model.** Key-value block, two image + link pairs.
- **Rendering.** Client-side decoration; the site header instance (lazy phase) loads the nav fragment, in which the authored instance is decorated, and mounts it.
- **Dependencies.** `decorators/image-decorator.js` (`pictureOf`), `utils/links.js` (`linkOf`), `utils/properties.js`, `utils/placeholders.js`, `utils/query-index.js` (`getPageTree`), `utils/urls.js`, `utils/header-space.js` (`setHeaderOverlay`).
- **Header over the first block.** A site-wide (per nav page) desktop layout mode set by the block once the header has loaded (lazy phase); the layout must apply before the header loads (KB-D-039), so the mode is remembered per browser and applied in the eager phase of the next pages; a visitor's first page with Always or Never can shift once when the header arrives (decision log KB-D-052, Proposed).
- **Data layer / Web SDK / Target.** Central click capture; no Target.
- **Consent, identity, caching.** None in the block; the nav page is CDN cached.
- **Performance.** No network request of its own beyond the placeholders (cached once per page).
- **Security.** Links as authored; only the scheme completion.

```mermaid
graph LR
  NAV[Navigation page] --> TH[blocks/header]
  TH --> IMG[decorators/image-decorator.js]
  TH --> LNK[utils/links.js]
  TH --> PROP[utils/properties.js]
  TH --> PH[utils/placeholders.js]
  TH --> HS[utils/header-space.js setHeaderOverlay]
  HS -- html data-header-overlay --> CSS[styles/styles.css, blocks/hero, templates/home]
  AEM[scripts/aem.js loadHeader] --> SH[tcs-header in header: decorateSiteHeader]
  SH --> FR[blocks/fragment loadFragment]
  FR --> NAV
  TH -. clicks .-> DL[data-layer-decorator.js]
```

## For QA and Support Teams

| Test ID | Scenario | Configuration | Expected result |
| ------- | -------- | ------------- | --------------- |
| TCS-HEADER-QA-01 | Default | All six fields, on the nav page | Header shows both logos linked |
| TCS-HEADER-QA-02 | Standalone | Block in a page section, 1440px | TCS left, TATA right |
| TCS-HEADER-QA-03 | Standalone mobile | 390px, Full Width section | Logos together, 1rem gutter |
| TCS-HEADER-QA-04 | Fixed Width section | Block in a Fixed Width section | Section gutter, no extra padding |
| TCS-HEADER-QA-05 | No image | Link only | Text link with the placeholder name |
| TCS-HEADER-QA-06 | Empty alt | Image and link, alt empty | `img alt` is the placeholder name |
| TCS-HEADER-QA-07 | Bare domain | TATA Logo Link `www.tata.com` | `href="https://www.tata.com"` |
| TCS-HEADER-QA-08 | No link | Image only | `span` with the picture, not a link |
| TCS-HEADER-QA-09 | Positional nav page | Nav page without the block | Header still shows brand, menu, tools |
| TCS-HEADER-QA-10 | Canvas in the same section | Header and a Conversation Canvas in one section | Logos in the bar, Canvas in the header Canvas |
| TCS-HEADER-QA-11 | Data layer | Click a logo (standalone) | `cmp:click` on `component.header-1` |
| TCS-HEADER-QA-12 | Header over the first block: Auto | Option empty, Home at 1440px | Bar transparent over the light Hero, as before; nothing moves when the header loads |
| TCS-HEADER-QA-13 | Always | Option Always, a page opening with a block other than a Hero, 1440px | Bar transparent; the block starts at the top of the page; `<html data-header-overlay="always">` |
| TCS-HEADER-QA-14 | Never | Option Never, Home at 1440px, second page view | Solid bar; the Hero starts below it; no shift on the second page (`localStorage` `header-overlay-v1`) |
| TCS-HEADER-QA-15 | Tablet / mobile | Each mode, 390px and 1024px; open the menu | As on desktop (64px bar); the open menu's bar is solid |
| TCS-HEADER-QA-16 | Menu root path of another site | Header Menu root path in the language master, Canvas Menu root path `/en/home`, 390px | Menu button shown; the menu lists the Canvas's pages |
| TCS-HEADER-QA-17 | Sticky bar | 390px, 1024px and 1440px, scroll down, each Header over the first block mode | The logo bar stays at the top, solid once scrolled by its height; the logos stay above the content |
| TCS-HEADER-QA-18 | L1 link and accordion | 390px, open the menu; tap an L1 label, then another L1's chevron and row | The label opens its page; the chevron and the row open the accordion (`aria-expanded="true"`, `#f2f6fc` background, blue label) and close the other one |
| TCS-HEADER-QA-19 | L2 drill-down | An L1 with an L2 page that has child pages; tap the L2 row | The main view (accordions, AI search) is replaced by Back to {L1 title} and the L3 pages; focus on Back |
| TCS-HEADER-QA-20 | Back | From QA-19, tap Back | Main view with the same accordion open; focus on the L2 button |
| TCS-HEADER-QA-21 | Close resets the view | From QA-19, close the menu (button or Escape) and open it again | The main view is shown, not the L3 panel |
| TCS-HEADER-QA-22 | Site header markup | Any page, 390 / 768 / 1440px | `header > .nav-wrapper > nav#nav` holding the nav page's Header; `header > .nav-canvas` when the nav page has a Canvas; no `blocks/header` request |
| TCS-HEADER-QA-23 | Bar layout below 1024px | 390px and 768px | TCS and TATA logos on the left 1rem apart, menu button at the right edge |
| TCS-HEADER-QA-24 | Lazy loading | Network panel, throttled | the nav page, `tcs-header.plain.html` and the query index requested after the LCP image; no layout shift from the header (its space is reserved) |

## Troubleshooting

| Symptom | Likely cause | Diagnostic steps | Resolution | Verification |
| ------- | ------------ | ---------------- | ---------- | ------------ |
| No logos in the header | Assets not uploaded / published (F-77), or block not on the nav page in use | Check the page's Navigation; image requests | Upload / publish the SVGs; edit the right nav page | Logos visible |
| Logo with a white box | JPG / PNG with background (F-81) | Inspect the asset | Use the transparent SVG | Clean logo |
| TATA link leads to a 404 on the site | Old content with a relative link | Inspect `href` | Enter `https://www.tata.com` | Correct target |
| Logo name shown as text | No image selected | Properties panel | Select the asset | Image shown |
| Spacing options have no effect in the header | Additional tab styles apply only inside `main` | — | Expected | — |
| No menu button on tablet / mobile | No Menu root path with pages in the site: e.g. a language master path on an `/en` nav page and no Conversation Canvas Menu root path | The nav page's Header and Canvas Menu root paths; `/{locale}/query-index.json` | Set the Header's Menu root path to a page of the site (`/en/...`) or clear it | Menu button shown |
| Header over the first block has no effect | Nav page not published, or the page uses another nav page | `<html data-header-overlay>` on the page; the page's Navigation | Publish the nav page | Attribute set, layout as chosen |
| The page moves once when the header loads (Always / Never) | The visitor's first page: the mode isn't known before the header loads | Second page view: no shift | Expected (KB-D-052, Proposed) | CLS 0 on the next page |
| Text of the first block under the logos (Always) | The block has no space for the header | Inspect the block's top padding | Padding top (Additional tab) or `--header-overlay-space` in the block's CSS | Text below the logos |

Evidence to collect: the nav page path, the rendered `a.header-*` markup, the asset paths, a screenshot per breakpoint.

## Performance Considerations

- Loaded in the lazy phase: the eager phase only reserves its space. The eager loading tried on 23 November 2026 (KB-D-115) was withdrawn: measured 24 November 2026 on `/language-master/en/` (aem.live, 412px, 4× CPU, 150 ms, 1.6 Mbps): LCP 1.61–1.67 s on main against 1.88–1.96 s with the eager header (the query index, redirects, taxonomy and the nav fragments loaded before the LCP image, +109 KB). The header's modules are preloaded and `prefetchData` starts at the start of the lazy phase.
- Images as delivered; no extra requests, observers or listeners. Small DOM (two links).
- **Menu on demand (28 November 2026).** The tablet / mobile drawer is an empty element (`aria-controls` target) until the menu button is first hovered, focused, touched or clicked; only then is the query index loaded and the menu built (`buildMobileDrawer`). Before, every page loaded and parsed the index and built a node per page during the lazy phase, also on desktop where the drawer is never shown: Lighthouse (mobile, `/language-master/en/` on aem.live) measured a 289ms long task in `header.js` and TBT 450ms. `scripts.js` `prefetchData` no longer starts the index for the header (only for Lists, Filter Lists and Conversation Canvases in `main`, as the knowledge base describes).
- Header over the first block: the layout applies in the eager phase from the remembered mode (no shift); a visitor's first page with Always or Never can shift once when the header loads (measured locally: CLS 0.086 for Never over a light Hero, 0 on the next page; KB-D-052). A page that declares the mode in its metadata (`header-overlay`: `always` / `never`, e.g. a `/<root>/**` row of the root's bulk metadata sheet, matching this option) is laid out for it from its first view: no shift (measured 24 November 2026 on Who We Are, desktop, first visit: CLS 0.092 without, 0 with `header-overlay` = `always`).

## Security and Privacy

- Links are as authored; a bare domain is completed with `https://`; no other URL validation or query strings; no personal data.
- `localStorage` key `header-overlay-v1` (`always` / `never`, removed for Auto): the nav page's layout mode, no personal data.

## Known Limitations

| Limitation | Impact | Workaround | Planned correction |
| ---------- | ------ | ---------- | ------------------ |
| The alt fields collapse into their images: without an image, the authored alt text isn't available | A linked logo without image shows the placeholder name, not the authored alt | Always select the image | Not planned (AEM delivery rule) |
| Offered in every section (`section` filter) | Authors may add it to content pages | Add it only to nav pages | Not recorded (audit suggestion: nav-page-only filter) |
| Logo assets not yet in DAM (F-77) | No logos until authored | Block library sample PNGs | Not recorded (content task) |
| Additional tab has no effect in the site header | Spacing / hide only on the nav page itself | — | Not planned |
| Header over the first block: first page shift | A visitor's first page with Always or Never moves once when the header loads (also every PageSpeed run, which is always a first visit: CLS 0.09 to 0.11) | Declare the mode in the pages' metadata: a `header-overlay` column (`always` / `never`, the same as this option) with a `/<root>/**` row in the root's bulk metadata sheet, the sheet listed in the site configuration's metadata source; else keep Auto where the first block is a light Hero | Mitigated by metadata (KB-D-052, Proposed) |
| Header over the first block: one mode per browser | A nav page without a Header keeps the mode remembered from another nav page | Add the Header to every nav page | Not recorded |
| Header over the first block: dark first blocks | Dark logos aren't visible over a dark first block (Always) | Keep Auto / Never for dark first blocks | Not recorded (a light-logo option) |
| Nav pages authored with the former TCS Header component (class `tcs-header`, model `tcs-header`) | Read as Header blocks by `scripts.js` `aliasLegacyBlocks` and edited with the kept `tcs-header` model; the dialog is the same | Re-author them with Header when convenient | Remove the alias and the `tcs-header` model once no nav page uses the old component (KB-D-117) |

## Related Documentation

- [Blocks documentation](../README.md)
- [Fragment](../fragment/README.md) (loads the Navigation page), [Conversation Canvas](../conversation-canvas/README.md)
- Model: [`_header.json`](./_header.json)
- [decorators README](../../decorators/README.md), [utils README](../../utils/README.md)
- Tests: [`test/motion/motion.test.mjs`](../../test/motion/motion.test.mjs) (no animation fields expected on the Header)
- Handover: [handover 6.1 Header Block (6.1.18 Header)](https://github.com/sradha-tcs/tcs-corp-delivery/blob/main/archive/docs-before-role-docs-2026-11-08/docs/handover/TCS-CORP-HANDOVER.md)

<!-- BEGIN GENERATED: usage (npm run build:docs) -->

Pages of the block library package 1.0.14 (design and block master, `/content/tcs-corp/design-block-master/en`, KB-D-068) that contain the block, 2 instance(s) in total:
- Block library: `block-library/header/nav-careers`, `block-library/header/nav-default`

Project-wide standards: [knowledge base](../../docs/handover/knowledge-base/README.md) ([block governance](../../docs/handover/knowledge-base/blocks.md)).

<!-- END GENERATED: usage -->

## Change History

| Version | Change | Source | Date |
| ------- | ------ | ------ | ---- |
| — | First-visit header overlay: before the header loads, a page without a remembered or declared mode starts in Always (`FIRST_VISIT_OVERLAY`, the mode of every Navigation page), and Auto is remembered as `auto`; removes the 0.09-0.11 layout shift on a visitor's first page. The nav's mode is applied as before | Lighthouse, KB-D-088 follow-up | 1 December 2026 |
| Not recorded | README generated from verified implementation and approved handover documentation | Repository review | Not recorded |
| Handover 2.2 | TCS Header (Figma *New Screens from New DS*) and the logo bar | docs/handover revision history | 16 October 2026 |
| Handover 2.4 | Logo sizes per breakpoint, one DAM asset per logo, authored in the TCS Header block (F-77) | docs/handover revision history | 16 October 2026 |
| Handover 2.27 | Block ecosystem audit: no-image fallback and unnamed TATA logo link corrected with placeholder names (D-D-25) | docs/handover revision history; docs/audit/BLOCK-ECOSYSTEM-AUDIT.md | 19 October 2026 |
| Handover 2.29 | Re-audit: logo links typed without `https://` completed (R-D-15) | docs/handover revision history; docs/audit/REAUDIT-2026-10-20.md | 20 October 2026 |
| Handover 2.31 | TATA logo link checked on the live pages (`https://www.tata.com`, "TATA Group") | docs/handover revision history | 20 October 2026 |
| PR #141 | Header over the first block (Auto / Always / Never; every width from the sticky bar fix) | KB-D-052 (Proposed) | 22 October 2026 |
| Branch `shraddha` | The header and `prefetchData` back in the lazy phase and `scripts/aem.js` unchanged (`loadHeader` in `scripts.js`): the eager header delayed the LCP image by about 0.3 s (review of #267) | KB-D-115 (eager loading withdrawn), KB-D-116 (withdrawn) | 24 November 2026 |
| Branch `harsha` | The TCS Header is the site header: loaded into `<header>` by `loadHeader`, loads and mounts the Navigation page itself; `blocks/header` removed; header layout rules moved into `tcs-header.css`; logos left / menu button right below 1200px (1024px since the merge of main, 7 December 2026); data layer component `header-1` becomes `tcs-header-1` | KB-D-115, KB-D-116 (Proposed) | 23 November 2026 |
| KB-D-071 (Approved), PR #228 | Page property Hide Header: `scripts.js` doesn't load the header on that page and keeps no header space (`utils/page-visibility.js`, `styles/styles.css`) | branch feature/header-footer-canvas-toggle | 16 November 2026 |
| — | The open tablet / mobile menu makes the page behind it inert and closes when focus leaves the header (WCAG 2.4.3, 2.4.11); the search field has a label and a focus outline, its texts come from placeholders (headerSearchPlaceholder, headerSearchLabel, searchByVoice, submitSearch), the voice button is aria-disabled until voice search exists | Quality review (KB-D-074, KB-D-075) | 22 November 2026 |
| — | Design system alignment: desktop TCS logo 146 x 35px; the menu's AI search in rem and semantic tokens (body font with the Inter fallback faces, brand submit button as the design's prompt bar, standard focus ring offset); drawer spacing and icons as tokens; no drawer transitions for reduced motion | KB-D-087 | 1 December 2026 |
| Branch `harsha` | One Header block: the TCS Header block merged into `blocks/header` (files, model `header`, component Header, classes `header-*`); `aem.js` `loadHeader` builds the site header; components authored as TCS Header read as Header (`aliasLegacyBlocks`) and editable with the kept `tcs-header` model; data layer `header-1` (`tcs-corp/components/header`) | KB-D-117 (Proposed) | 7 December 2026 |
| — | Reverted on main (3b4a2c0): the header Canvas row rests on the opening section again (the 8 December rule that kept it below the section's content and the `data-canvas-after-content` / `data-canvas-room` styles removed); merged into harsha | main, 3b4a2c0 | 9 December 2026 |
| Branch `harsha` | Tablet / mobile menu as Figma Mobile navigation (2963-3302, 5007-1364, 5007-1384): pages in the design's order (`utils/menu-order.js` `sortMenuChildren`, shared with the Conversation Canvas menu: What we do, Who we are, Insights, Careers, News & Events, Investors; Industries, Services, Products, Customers, Partnerships, Research & Innovation; the third level A to Z; before, every level Z to A); the L3 list 16px inside (was 8px top and bottom); the menu icon 16px (close icon 20px); the open menu reaches 8px up into the white bar, so no line shows below the bar on scaled displays (125%, 150%) | User request, Figma | 10 December 2026 |
| Branch `harsha` | The menu's AI search bar (below the L1 pages, tablet / mobile) in the Conversation Canvas search bar's design: a 72px pill with a 2px outline (`rgb(12 12 13 / 80%)`) and the Canvas's soft shade (`--shadow-400`), the field 8px in (16px, medium; light from 641px), 36px mic and submit buttons with 16px icons (`icons/mic.svg`, `icons/arrow-right.svg`), the submit grey (`#e8e8e8`) until something is typed, then the brand blue; the prompt "Ask us about transformational AI" (placeholder `headerSearchPlaceholder`). Its behaviour is unchanged (the header's own field, not the Canvas's) | User request | 10 December 2026 |
| — | The header Canvas row rests where it floats (the bottom of the first screen, its host pinned to the window: no jump down from the hero as the page scrolls; `data-canvas-at-window` on `<header>`), below the opening section's content where that reaches lower; never over the hero's content (KB-D-112) | Design request (main) | 9 December 2026 |
| — | The header Canvas row always rests at its floating place, whatever the opening section holds (it came after all of the section's content when that reached lower) (KB-D-112); merged into harsha | Design request (main) | 10 December 2026 |
| Branch `harsha` | Header background option (Display tab): Default, Dark background, White (static), Colour gradient (blue and gold glows on white); the logos follow it (white on Dark); `<html data-header-background>` | User request | 21 December 2026 |
| Branch `harsha` | Header over the first block removed from the dialog (and no longer read): Header background sets the layout too (Default lies over the first block as Always; Dark, White and Colour gradient are a solid bar the page starts below, as Never; `headerOverlayOf`); Header background added to the legacy TCS Header model | User request | 21 December 2026 |
