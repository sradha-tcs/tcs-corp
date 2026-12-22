# Design System

This page summarises how the TCS.com Design System (Figma) is implemented in the TCS Corporate Website: the design tokens in `styles/styles.css`, typography and fonts, colours, the shared backgrounds and their theme contract, spacing, layout, breakpoints, icons, images, borders, radii, shadows, motion, focus states, the shared component variations and how a Figma component or variation becomes a block and a dialog value. It states only what the code implements and links to the block READMEs and the handover for detail.

| Attribute | Value |
| --- | --- |
| Audience | Designers, front-end developers, content architects, QA, AI agents |
| Source of truth | [`styles/styles.css`](../../../styles/styles.css) (tokens, global styles, theme contract), [`styles/fonts.css`](../../../styles/fonts.css), [`styles/motion.css`](../../../styles/motion.css), [`styles/card-list.css`](../../../styles/card-list.css), the block CSS and READMEs ([`blocks/README.md`](../../../blocks/README.md)), [`AGENTS.md`](../../../AGENTS.md) "CSS" and "Blocks" |
| Last reviewed | Written from main at commit 2d06316 on 21 October 2026; aligned with the design system's Figma export (sradha-tcs/tcs-corp-design V4) and checked against the Word style guide on 1 December 2026 (KB-D-086) |
| Status | Current; Figma compliance per variation: Requires validation (blocked, see [Known gaps](#known-gaps-and-open-items)) |

## Summary

- The tokens in `styles/styles.css` are, by the file's own comment, "extracted from the TCS.com Design System (Figma)". Mobile values are declared first; the type tokens, the page gutter and the spacing step up at D2's 600px and 1200px (KB-D-125, `styles/styles.css` section 1), the section spacing at 641px and 1024px.
- Three token layers: a **primitive palette** (`--brand-*`, `--grey-*`, `--slate-*`, `--black-*`, `--white-*`, `--warning-500`), **semantic tokens** (`--color-bg-*`, `--color-text-*`, `--color-icon-*`, `--color-border-*`, type, spacing, size, effects) and a few **legacy aliases** used by boilerplate code (`--link-color`, `--text-color`, ...).
- Blocks use the semantic tokens, so dark backgrounds can re-theme everything inside them by overriding a handful of tokens (the [theme contract](#theme-contract-of-the-dark-backgrounds)).
- All sizes are in `rem` (1rem = 16px); only media query breakpoints are in px (600 / 900 / 1200). CSS is mobile first with `min-width` (range syntax `width >= …`) queries.
- One typeface: **Inter** (self-hosted variable font, weights 300–700) with three metric-matched fallback faces to prevent layout shift.
- A Figma component maps to a block, and a Figma variation to a dialog value (usually a block class); one block often covers several Figma frames (the Teaser covers six).

## Figma relationship

The design source is the TCS.com Design System in Figma. The code and the block READMEs cite Figma **frame and component names** in comments; this knowledge base lists only those names (no file keys or node ids; the block READMEs and code comments keep the references they need).

| Figma frame / component (as cited) | Implemented by | Cited in |
| --- | --- | --- |
| "L1 Header" variations | [Hero](../../../blocks/hero/README.md) | `blocks/hero/hero.js`, `hero.css` |
| "Text & Image", "2 Slot Section", "Text Section - 2 Columns", "Secondary Page Header", "Careers", "Media Coverage", "Media Kit", "L3 Header" | [Teaser](../../../blocks/teaser/README.md) (one block, several layouts) | `blocks/teaser/teaser.js`, `teaser.css` |
| "Secondary Page Header" / "L3 Header" | [Page Header](../../../blocks/page-header/README.md); the Hero variation Article and case study (its own L3 Header, KB-D-109) | `blocks/page-header/page-header.css`; `blocks/hero/hero.css` (`.hero-article`) |
| "Text & Image Overlap" | [Quote](../../../blocks/quote/README.md) | `blocks/quote/quote.css`, `quote.js` |
| "Testimonial Block" | [Testimonial](../../../blocks/testimonial/README.md) | `blocks/testimonial/testimonial.css`, `testimonial.js` |
| "List" variations | [List](../../../blocks/list/README.md), [Cards](../../../blocks/cards/README.md), [Table List](../../../blocks/table-list/README.md) | `blocks/list/list.js`, `cards.js`, `table-list.js`; 14 Figma screenshots `list-figma-01` … `list-figma-14` in [`../screenshots/`](https://github.com/sradha-tcs/tcs-corp-delivery/tree/main/archive/docs-before-role-docs-2026-11-08/docs/handover/screenshots) |
| "Chapter Nav" | [Anchor List](../../../blocks/anchor-list/README.md) | `blocks/anchor-list/anchor-list.css` |
| "New Screens from New DS": Navigation, "Nav Bar-NEW", "Mobile Nav", home desktop / tablet | [Header](../../../blocks/header/README.md), [TCS Header](../../../blocks/tcs-header/README.md) | `blocks/header/header.css`, `blocks/tcs-header/tcs-header.css` |
| "New Screens from New DS": Hero, Intelligent Personalisation Block, Footer, Floating menu, Full menu, "Full menu - No Pill", "L1 Media & Investors", Mobile Ask TCS | [Conversation Canvas](../../../blocks/conversation-canvas/README.md) ("Variations" table) | `blocks/conversation-canvas/conversation-canvas.css` |
| 402 / 1024 / 1440 frames (per breakpoint) | [Separator](../../../blocks/separator/README.md) | `blocks/separator/separator.css` |
| "Dark green" (Section Style, Teaser and Columns Container BG Color) | `--color-bg-dark-green: #003b39` | `styles/styles.css` |

How the relationship is used:

- **Tokens** come from the Figma variables; values that Figma uses but the token set doesn't have are local custom properties in the block, labelled as such (for example `--teaser-divider: #b2b2b2` "Figma value with no site token: list dividers"; `--hero-navy: #01121f` "Figma: Color/01121F"; `--list-dark: #20293c` in `styles/card-list.css`).
- **Deliberate deviations for accessibility** are recorded: the secondary-text and brand-text tokens were changed to darker palette colours that pass WCAG 1.4.3 ([Colours](#colours)); the header's menu arrows use `--color-icon-default` because the Figma light grey fails 3:1 (handover Part 16, F-75).
- **Prototype behaviour** Figma doesn't show (scrolling, docking, the footer stop of the floating Canvas) was supplemented in code; the Conversation Canvas README records this under "Figma gaps and decisions".
- **Per-variation pixel comparison** against Figma is **Blocked**: it needs the Figma file per component ([block ecosystem audit](https://github.com/sradha-tcs/tcs-corp-delivery/blob/main/archive/docs-before-role-docs-2026-11-08/docs/audit/BLOCK-ECOSYSTEM-AUDIT.md), section 9).

## Design system sources (KB-D-086)

| Source | Role |
| --- | --- |
| Figma file (TCS Designs - Prototypes), exported to [sradha-tcs/tcs-corp-design](https://github.com/sradha-tcs/tcs-corp-design) (V4, 1 December 2026: `src/tokens.css`, `src/styles.css`, `src/data/designTokens.js`, the style guide page) | The values: wins where the sources differ |
| Word style guide "Design System Color Tokens & CSS Utility Classes" | The token list, typography and spacing per breakpoint; 15 conflicts with the Figma export (breakpoints, Heading 5, Display 2 line height, mobile body, image radius, focus offset, dark mode, utility classes): the Figma values apply |
| This site's `styles/styles.css` | The implementation: the design's names map to the site's tokens (e.g. `--color-surface-secondary` = `--color-bg-secondary`, `--color-border-strong` = `--color-border-neutral-secondary`, `--color-inverse-surface` = `--color-bg-neutral`) |

## Design tokens

All tokens are custom properties on `:root` in [`styles/styles.css`](../../../styles/styles.css). Values below are copied from the file.

### Primitive palette

| Group | Tokens and values |
| --- | --- |
| Brand | `--brand-100: #edf3fa`, `--brand-200: #cedff4`, `--brand-300: #a7c8f1`, `--brand-400: #216ac3`, `--brand-500: #4673db`, `--brand-600: #011627` (400 is the accessible brand blue, 500 the brand default, KB-D-086) |
| Warning and error | `--warning-500: #e8b931`, `--error-500: #a32121`, `--error-200: #ff9a9a` |
| Grey | `--grey-100: #f5f5f5`, `--grey-200: #e6e6e6`, `--grey-300: #d9d9d9`, `--grey-400: #999`, `--grey-800: #2c2c2c`, `--grey-900: #1e1e1e` (only the steps in use, KB-D-088) |
| Slate | `--slate-100: #f3f3f3`, `--slate-200: #e3e3e3`, `--slate-300: #cdcdcd`, `--slate-400: #b2b2b2`, `--slate-500: #949494`, `--slate-600: #767676`, `--slate-700: #5a5a5a`, `--slate-800: #434343`, `--slate-900: #303030` |
| Black alpha (base `#0c0c0d`) | `--black-400: #0c0c0d66`, `--black-500: #0c0c0db2`, `--black-600: #0c0c0dcc`, `--black-800: #0c0c0de5`, `--black-1000: #0c0c0d` |
| White alpha | `--white-100: #ffffff0d`, `--white-200: #ffffff1a`, `--white-300: #fff3`, `--white-400: #fff6`, `--white-500: #ffffffb2`, `--white-600: #fffc`, `--white-800: #ffffffe5`, `--white-900: #fffffff2`, `--white-1000: #fff` |
| Design palette | `--palette-black: #000`, `--palette-blue-muted: #20293c`, `--palette-blue-deep: #001747`, `--palette-teal-deep: #00303e`, `--palette-hero: #202126`, `--palette-image-placeholder: #1a2841`, `--neutral-100: #1e2222` (for dark fills of cards, heroes and image placeholders; not used by a block yet) |

### Semantic colour tokens (representative)

| Group | Representative tokens (value) |
| --- | --- |
| Background | `--color-bg-default` (`--white-1000`), `--color-bg-secondary` (`--grey-100`), `--color-bg-secondary-hover` (`--grey-200`), `--color-bg-tertiary` (`--grey-200`), `--color-bg-hover-subtle` (`#f7f7f7`), `--color-bg-opacity` (`--white-400`), `--color-bg-brand` (`--brand-400`), `--color-bg-brand-hover` (`--brand-600`), `--color-bg-brand-secondary` (`--brand-300`), `--color-bg-brand-secondary-hover` (`--brand-200`), `--color-bg-brand-subtle` (`--brand-100`), `--color-bg-neutral` (`--black-1000`), `--color-bg-neutral-hover` (`--black-800`), `--color-bg-neutral-tertiary-hover` (`--black-400`), `--color-bg-dark-green` (`#003b39`), `--color-bg-warning` (`--warning-500`), `--color-bg-error` (`--error-500`) |
| Text | `--color-text-default` (`--black-1000`), `--color-text-secondary` (`--slate-700`), `--color-text-disabled` (`--slate-400`), `--color-text-brand` (`--brand-400`), `--color-text-on-brand` (`--white-1000`), `--color-text-neutral` (`--slate-900`), `--color-text-neutral-secondary` (`--slate-700`), `--color-text-neutral-tertiary` (`--slate-600`), `--color-text-on-neutral` (`--white-1000`), `--color-text-light-overlay` (`--white-600`), `--color-text-error` (`--error-500`), `--color-text-inverse-secondary` (`--slate-300`) |
| Icon | `--color-icon-default` (`--grey-900`), `--color-icon-disabled` (`--slate-500`), `--color-icon-brand` (`--brand-500`), `--color-icon-brand-secondary` (`--brand-200`), `--color-icon-on-brand` (`--white-1000`), `--color-icon-on-disabled` (`--slate-400`) |
| Border | `--color-border-default` (`--grey-200`), `--color-border-secondary` (`--grey-400`), `--color-border-disabled` (`--slate-200`), `--color-border-brand` (`--brand-500`), `--color-border-brand-secondary` (`--brand-400`), `--color-border-brand-tertiary` (`--brand-300`), `--color-border-neutral` (`--slate-900`), `--color-border-neutral-secondary` (`--slate-600`), `--color-border-neutral-tertiary` (`--slate-400`), `--color-border-on-neutral` (`--slate-100`), `--color-border-error` (`--error-500`) |
| Focus and overlays | `--color-focus` (`--brand-400`), `--focus-ring-width` (`--border-width-200`), `--focus-ring-offset` (`0.1875rem`); `--overlay-image-strong: rgb(0 0 0 / 60%)`, `--overlay-image-medium: rgb(0 0 0 / 50%)`, `--overlay-image-subtle: rgb(12 12 13 / 10%)`, `--overlay-hero: rgb(25 26 31 / 76%)`, `--overlay-hero-brand: rgb(1 18 31 / 60%)`, `--overlay-button: rgb(15 17 22 / 45%)` |
| Link colours | `--link-color` (`--color-text-brand`), `--link-hover-color` (`--brand-600`): the boilerplate names, used by blocks and the theme contract. `--background-color`, `--light-color`, `--dark-color`, `--text-color`: the Edge Delivery boilerplate's global colour names, kept as aliases of `--color-bg-default`, `--color-bg-secondary`, `--color-text-neutral`, `--color-text-default` for Block Collection and boilerplate blocks (new site code uses the semantic tokens) |

The lists are complete (KB-D-088 removed 47 tokens no file used, none of them in the design sources or the boilerplate: unused grey, slate, black and white steps, `-tertiary` / `-disabled` / `-default-hover` variants, the `--spacing-*` aliases, `--space-6000`, `--radius-xl`, `--border-width-500` and the 12 `--shadow-*` tokens). The design tokens no block uses yet (palette, `--overlay-hero`, `--overlay-image-medium` / `-subtle`, `--color-bg-error`, `--color-bg-hover-subtle`) are kept for blocks to use.

### Other token groups

| Group | Tokens |
| --- | --- |
| Typography | families, weights, display / heading / body / label sizes, button sizes ([Typography](#typography)) |
| Spacing | `--space-0` … `--space-5000`; the page tokens `--page-gutter`, `--page-block-padding`, `--collection-section-block-padding`, `--section-header-content-gap`, `--collection-section-item-gap`, `--footer-title-top-padding` ([Spacing](#spacing)) |
| Layout | `--page-max-width: 108rem` (1728px), `--content-max-width: 90rem`, `--section-padding-inline` ([Layout and grid](#layout-and-grid)) |
| Size | `--radius-*`, `--border-width-*`, `--icon-size-*` ([Borders, radius and shadows](#borders-radius-and-shadows)) |
| Effects | `--blur-100: 0.25rem` (the design has no shadow tokens; the former `--shadow-*` were unused and removed, KB-D-088) |
| Header | `--nav-height` (5.625rem below 1024px; 7.75rem from 1024px, "Figma: 124px"), `--header-reserved` (the space kept until the header loads) |
| Motion | `--motion-*` in `styles/motion.css` ([Motion](#motion)) |

## Typography

| Token | Mobile (below 600px) | Tablet (600 to 1199px) | Desktop (from 1200px) |
| --- | --- | --- | --- |
| `--body-font-family` | `inter, inter-fallback, inter-fallback-roboto, inter-fallback-dejavu, sans-serif` | — | — |
| `--heading-font-family` | `var(--body-font-family)` | — | — |
| `--code-font-family` | `'Roboto Mono', ui-monospace, menlo, consolas, monospace` | — | — |
| `--font-weight-light` / `-regular` / `-medium` / `-semibold` / `-bold` | 300 / 400 / 500 / 600 / 700 | — | — |
| `--font-family-primary` (D2) | `var(--body-font-family)` | — | — |
| `--display-font-size-1` / `-2` / `-3` | 2.75 / 2.5 / 1.5rem | 4 / 3.125 / 2.25rem | 6 / 4 / 3rem |
| `--display-line-height` / `--display-line-height-3`; `--display-letter-spacing-*` | 1.2 / 1.2; 0 | — | — |
| `--heading-font-size-xxl` / `-xl` / `-l` | 2 / 1.75 / 1.5rem | 2.5 / 2 / 1.75rem | 3 / 2.5 / 2rem |
| `--heading-font-size-m` / `-s` / `-xs` | 1.25 / 1.125 / 0.875rem | 1.5 / 1.25 / 1rem | 1.75 / 1.5 / 1rem |
| `--heading-line-height-xxl` … `-xs` | 1.2 / 1.4 / 1.4 / 1.4 / 1.4 / 1.4 | — | — |
| `--heading-1-weight` … `--heading-5-weight` | 600 (semibold) | — | — |
| `--body-font-size-l` / `-m` / `-s` / `-xs` (body large / body / body small / label size) | 1.125 / 0.875 / 0.875 / 0.75rem | — | — |
| `--body-line-height` / `--body-small-line-height` | 1.4 / 1.6 | — | — |
| `--body-1-size` / `--body-2-size` / `--body-3-size` / `--label-1-size` (D2) | `var(--body-font-size-l)` / 1rem / `var(--body-font-size-s)` / 1rem | — | — |
| `--label-font-size` / `--label-line-height` | 0.75rem / 1.4 | — | — |
| `--statistic-font-size` / `--statistic-line-height` (600 / 1200px) | 2.75rem / 1.1 | 4rem | 6rem |
| `--button-font-size` / `--button-line-height` / `--button-height` / `--icon-button-size` | 0.875rem / 1.6 / 3.125rem / 2.75rem | — | — |

The values are the design system's Figma export (sradha-tcs/tcs-corp-design V4, KB-D-086), at the site's three breakpoints (KB-D-088, KB-D-104): its mobile values up to 640px, its 768-1023px values for the whole tablet range from 641px (its 641-767px step was dropped, KB-D-104), its desktop values from 1024px. Where the Word style guide differs (Heading 5 14px on desktop, 18px mobile body, three breakpoints, `normal` Display 2 line height) the Figma values apply.

D2 (KB-D-125, Proposed): the Display and Heading sizes, line heights, tracking and weights are D2's and step at D2's 600 / 1200px; the running text stays 14px (`--body-font-size-m`) and the Label 12px (`--label-font-size`); D2 Body 2 (16px) and Label 1 (16px, medium) are the classes `.body-2` and `.label-1`. The D2 classes `.display-1` … `-3`, `.heading-1` … `-5`, `.body-1` … `-3` and `.label-1` apply a style to any element.

Element defaults (`styles/styles.css`): `h1` … `h6` use `--heading-font-size-xxl` … `-xs` in order with the line height of their level (`--heading-line-height-*`), semibold (`--heading-1-weight` … `-5-weight`, D2; `h6` semibold), margins derived from the font size (`0.8 ×` above, `0.25 ×` below) and a negative letter-spacing derived from the size (`h1` `-0.03 ×`, `h2` `-0.025 ×`, `h3` `-0.02 ×`, `h4` `-0.015 ×`, `h5` `-0.01 ×`). The body is `--body-font-size-m` at regular weight with `letter-spacing: calc(-0.005 * var(--body-font-size-m))`; `strong` / `b` are semibold. AGENTS.md requires letter-spacing to be derived from the rule's font size and re-set wherever a rule resizes a heading, button or tag.

Blocks with an authored heading level render the element of that level and size it accordingly (for example the Teaser's Title Type H1–H6, labelled 64 / 48 / 40 / 28 / 24 / 20px in the dialog; the Hero's Title heading level H1 / H2).

### Fonts

| Item | Implementation |
| --- | --- |
| Typeface | Inter, self-hosted variable font [`fonts/inter-variable.woff2`](../../../fonts/inter-variable.woff2) (48,256 bytes), weights `300 700`, `font-display: swap` ([`styles/fonts.css`](../../../styles/fonts.css), "TCS.com Design System primary typeface") |
| Coverage | `unicode-range` limited to Latin (`U+0000-00FF` and selected punctuation / symbols); Chinese, Japanese and Korean text falls back to the system sans-serif (handover F-38, open, owner Design) |
| Loading | `fonts.css` loads in the eager phase only when `window.innerWidth >= 900` or the session flag `fonts-loaded` is set, otherwise at the end of the lazy phase (`loadFonts` in [`scripts/scripts.js`](../../../scripts/scripts.js)); see [performance.md](./performance.md#fonts) |
| Fallback faces | `@font-face` rules in `styles/styles.css`, "a system font scaled to Inter's width and line metrics, so text doesn't reflow … when Inter arrives" |

| Fallback face | `src` | `size-adjust` | `ascent-override` | `descent-override` |
| --- | --- | --- | --- | --- |
| `inter-fallback` | `local('Arial')`, `local('ArialMT')`, `local('Liberation Sans')`, `local('LiberationSans')` | 107.06% | 90.49% | 22.56% |
| `inter-fallback-roboto` | `local('Roboto')`, `local('Roboto-Regular')` | 107.21% | 90.36% | 22.53% |
| `inter-fallback-dejavu` | `local('DejaVu Sans')`, `local('DejaVuSans')` | 93.97% | 103.09% | 25.70% |

All three have `line-gap-override: 0%`. A face whose font isn't installed is skipped for the next. AGENTS.md ("Three-Phase Page Loading", module preloading paragraph): keep the faces when changing the font.

## Colours

- Use the **semantic** tokens in blocks, not primitives, so dark backgrounds can re-theme them (AGENTS.md "Backgrounds and theme").
- Two semantic tokens deviate from the original values for contrast, with the measured ratio in a code comment: `--color-text-secondary: var(--slate-700)` "6.9:1 on white (WCAG 1.4.3; `--grey-400`: 2.84:1)"; `--color-text-brand` and `--color-bg-brand: var(--brand-400)` "5.4:1 … (`--brand-500`: 4.43:1)". The audit records that this change "needs design sign-off" ([audit](https://github.com/sradha-tcs/tcs-corp-delivery/blob/main/archive/docs-before-role-docs-2026-11-08/docs/audit/BLOCK-ECOSYSTEM-AUDIT.md), sections 1 and 13).
- Block-local colours without a token exist (for example `--hero-navy`, `--teaser-divider`, `--list-dark`, `--list-gradient`, the Canvas outline `#494c4d`); they are listed in the block READMEs.

## Backgrounds and theme

### Shared background options

Teaser BG Color, Columns Container BG Color and Section Style share the classes and tokens and set **only the colour** (no padding; a Section's own spacing moves inside its colour).

| Dialog value | Section Style (`models/_section.json`) | Columns Container BG Color (`containerBgColor`) | Teaser BG Color (`bgColor`) | Token |
| --- | --- | --- | --- | --- |
| Default | `''` | `''` | `''` | none (page background) |
| Grey | `bg-grey` | `bg-grey` | `grey` → class `bg-grey` | `--color-bg-secondary` |
| Dark | `bg-dark` | `bg-dark` | `dark` → `bg-dark` | `--color-bg-neutral` |
| Dark green | `bg-dark-green` (label "Dark Green") | `bg-dark-green` | `dark-green` → `bg-dark-green` | `--color-bg-dark-green` |

Other blocks have their own sets: Quote and Testimonial BG Color offer Default / Grey; the Hero's BG Color offers Default, "Light, no overlay" (`bg-light`), "Dark blue" (`bg-dark`), "Dark blue (subtle)" (`bg-dark-subtle`) and Black (`bg-black`), styled in `blocks/hero/hero.css`. The legacy section classes `light` / `highlight`, `dark` and `brand` are still styled in `styles/styles.css` for content authored before.

### Theme contract of the dark backgrounds

`main :is(.section, .block.columns-container):is(.bg-dark, .bg-dark-green)` overrides the tokens for everything inside:

| Token | Inside Dark / Dark green | Reset inside a Grey Teaser or Grey Columns Container |
| --- | --- | --- |
| `--color-text-default` | `var(--color-text-on-neutral)` (white) | `var(--black-1000)` |
| `--color-text-secondary` | `var(--color-text-inverse-secondary)` (`#cdcdcd`) | `var(--slate-700)` |
| `--color-text-brand` | `var(--brand-300)` | `var(--brand-400)` |
| `--color-border-brand` | `var(--brand-300)` | `var(--brand-500)` |
| `--color-focus` (the focus ring) | `var(--brand-300)` | `var(--brand-400)` |
| `--color-text-error` | `var(--error-200)` | `var(--error-500)` |
| `--link-color` / `--link-hover-color` | `var(--brand-300)` / `var(--color-text-on-neutral)` | `var(--brand-400)` / `var(--brand-600)` |

Also: links in running text (`p a:not(.button)`) are underlined on the dark colours; Tertiary buttons turn light; Secondary buttons take a dark grey fill (`--grey-900`, `#767676` outline, white text; hover `--slate-900`) unless they carry an authored background or text colour option; Primary buttons keep the brand fill (white on #216ac3, 5.4:1; before KB-D-086 they were inverted to white); `styles/card-list.css` turns List / Cards image cards light. Blocks with their own dark theme (Teaser Dark, cards with a Card colour) keep their own colours. Measured on the combination page "Sections: colours with blocks" ([dialog options report](https://github.com/sradha-tcs/tcs-corp-delivery/blob/main/archive/docs-before-role-docs-2026-11-08/docs/audit/DIALOG-OPTIONS-2026-10-20.md), section 10): axe 43 violations before the contract, 0 after; focus ring brand 300 11.34:1 on Dark and 7.23:1 on Dark Green (brand 500 was 2.81:1 on Dark Green); Grey islands brand 500 4.07:1; inverted Primary 19.6:1. Decision: handover revision 2.34, F-105.

### Nested themes

| Nesting | Result |
| --- | --- |
| Block inside a Dark / Dark green Section or Columns Container | Light tokens apply (contract above) |
| Grey Teaser or Grey Columns Container inside a dark one | Tokens reset to the light values for its content |
| Teaser with its own BG Color Dark / Dark green | The Teaser's own CSS switches text, eyebrow and stat values to light / brand 300; its Primary buttons aren't adapted ([Teaser README](../../../blocks/teaser/README.md), "Known Limitations") |
| Hero dark variants | The Hero's own CSS (not the contract) |
| Skeletons | Shapes take `currentcolor` at 10%, so they suit light and dark blocks |

## Spacing

| Token | Value | Token | Value |
| --- | --- | --- | --- |
| `--space-0` | 0 | `--space-1200` | 3rem |
| `--space-100` | 0.25rem | `--space-1600` | 4rem |
| `--space-200` | 0.5rem | `--space-2000` | 5rem |
| `--space-300` | 0.75rem | `--space-2400` | 6rem |
| `--space-400` | 1rem | `--space-3000` | 7.5rem |
| `--space-500` | 1.25rem | `--space-4000` | 10rem |
| `--space-600` | 1.5rem | `--space-5000` | 12.5rem |
| `--space-800` | 2rem | | |
| `--space-1000` | 2.5rem | | |

The `--spacing-xs` … `--spacing-xl` aliases and `--space-6000` were unused and removed (KB-D-088); use the `--space-*` steps or the page tokens.

D2 spacing (KB-D-125, Proposed), mobile / from 600px / from 1200px: `--padding-lr` (= `--page-inline-padding`) 16 / 24 / 80px, `--padding-tb` (= `--page-block-padding`) 40 / 80 / 120px, `--spacing-xlarge` 80 / 160 / 200px, `--spacing-large` 40 / 80 / 80px, `--spacing-medium` 24 / 40 / 40px, `--spacing-small` 16 / 16 / 24px, `--spacing-xsmall` 12px; classes `.padding-lr`, `.padding-tb`, `.padding-section` (side padding `--padding-lr`, D2's LR Padding, in every section), `.gap-*`, `.margin-bottom-*` (a block's own rule wins: the Columns Container's Gap classes keep its gaps).

The Additional tab's Padding / Margin fields (`classes_padding*` / `classes_margin*`) offer Default and `0`, `100` … `3000` as classes `pl-*`, `pr-*`, `pt-*`, `pb-*`, `ml-*`, `mr-*`, `mt-*`, `mb-*`, each mapped to the `--space-*` token of the same number (for example `pt-400` = `var(--space-400)`). The handover recommends leaving them on Default (handover Part 5, 5.6).

## Layout and grid

| Token / rule | Value |
| --- | --- |
| `--page-max-width` | 108rem (1728px, the widest page, KB-D-087): the header and footer centre their content at it; in Full Width sections the gutter grows above it |
| `--content-max-width` | 90rem (Fixed Width sections) |
| `--section-padding-inline` (gutter of Fixed Width sections) | `var(--page-gutter)` = `var(--padding-lr)`, D2 LR Padding: 1rem (16px); 1.5rem (24px) from 600px; 5rem (80px) from 1200px; `0rem` in Full Width sections (KB-D-125) |
| `--page-gutter` in Full Width sections | From 1200px `max(var(--padding-lr), (100vw - 108rem) / 2 + var(--padding-lr))`: the text lines up with a centred 1728px page while backgrounds and media stay edge to edge (KB-D-087, KB-D-125) |
| `--page-block-padding` (between sections; the former alias `--section-spacing` was removed, KB-D-089) | 2.5rem; 5rem from 641px; 7.5rem from 1024px |
| `--collection-section-block-padding` / `--section-header-content-gap` / `--collection-section-item-gap` / `--footer-title-top-padding` | 4 / 1.25 / 1 / 3.5rem; 5 / 2.5 / 1.5 / 5rem from 641px; 7.5 / 2.5 / 1.5 / 7.5rem from 1024px (the design's tokens, for blocks to use) |
| Section Width Type | Full Width (default, edge to edge: the default content and the text and collection blocks placed directly in the section take `--page-gutter`, media blocks bleed) or Fixed Width (`fixed-width`, centred at `--content-max-width`, inside the gutter) |
| Section Text width | Per device (mobile up to 640px, tablet 641 to 1023px, desktop from 1024px): Full (default), 75%, 66.6667%, 50% or 33.3333% of the row for the section's default content, left-aligned (`text-width-{device}-{value}`, `--section-text-width-{device}` in `styles/styles.css`); blocks keep their own width |
| Rounded edge | `rounded`: `--radius-l` corners |

There is no global column grid token. Grids are per block:

- **Columns Container** ([README](../../../blocks/columns-container/README.md)): CSS grid of equal columns (`repeat(var(--columns-container-count, 2), minmax(0, 1fr))`), stacked below the "Side by side from" breakpoint (Tablet 641px, Large tablet 768px by default, Desktop 1024px); Gap None (0), Small (`--space-400`), Medium (default `--space-800`), Large (`--space-1600`); Vertical alignment top / middle / bottom / stretch.
- **Card lists** (List, Cards, Filter List, `styles/card-list.css`): columns, gap, visible cards and card width per breakpoint as custom properties (`--list-columns`, `--list-gap`, `--list-visible`, `--list-card-width`), with container query units (`cqi`) for scrollers.

## Breakpoints

| Breakpoint | Query | Used for |
| --- | --- | --- |
| Mobile | default (up to 640px) | Base styles (design: `max-width: 640px`; Word guide: Mobile <= 640px) |
| Tablet | `@media (width > 640px)` | The block layouts' tablet step (side-by-side layouts); the type, gutter and spacing step at D2's 600px (below) |
| Desktop | `@media (width >= 1024px)` | The block layouts' desktop step and the desktop header (logo bar, `--nav-height: 7.75rem`); the type, gutter and spacing step at D2's 1200px (below) |

The breakpoints are the design system's (KB-D-088, before 600 / 900 / 1200px): CSS `@media (width > 640px)`, `(width >= 768px)`, `(width >= 1024px)` and the ranges `(width <= 640px)`, `(640px < width < 1024px)`, `(width < 768px)`, `(width < 1024px)`; JS and `<picture>` sources `(min-width: 641px)`, `(min-width: 768px)`, `(min-width: 1024px)`. Component exceptions of the design are kept in their block: the List / Cards panel cards of a grid with four or more columns are two per row from 1024px to 1151px (the design's theme grid).

`utils/viewport.js` `currentBreakpoint()` reports mobile (<= 640px), tablet (641–1023px) and desktop (>= 1024px); the header switches to its desktop logo bar at 1024px (`matchMedia('(min-width: 1024px)')` in `blocks/header/header.js`). A few block rules use ranges (`width <= 640px`, `640px < width < 1024px`).

D2 (KB-D-125, Proposed): Mobile below 600px (min. 0), Tablet 600-1199px (min. 600px), Desktop from 1200px (min. 1200px), the inclusive minimum width as the threshold. Every media query of `styles/styles.css` is on them (`@media (width >= 600px)`, `(width >= 1200px)`): the type, spacing and layout tokens (gutter, statistic, collection sections, footer, text and image overlap), the tag filter, the Full Width gutter above 1728px and the Section's Text width (its dialog help texts say 600 / 1200px), except `--nav-height`, which switches at 1024px with the header's script (KB-D-077). The block stylesheets, `styles/card-list.css` and the scripts (`utils/viewport.js`, `scripts.js` background images, `blocks/tcs-header`) keep 641 / 1024px until they move too: from 600 to 640px mobile block layouts get the tablet tokens, from 1024 to 1199px desktop block layouts the tablet tokens.

Exception: the [Image Collage](../../../blocks/image-collage/README.md) block switches at its own breakpoints, mobile up to 640px, tablet 641px to 1023px, desktop from 1024px (`width <= 640px`, `641px <= width < 1024px`, `width >= 1024px` in `blocks/image-collage/image-collage.css`; KB-D-097, Proposed); from 1024px to 1199px it shows its desktop layout next to blocks in their tablet layout.

## Responsive strategy

- **Mobile first**: base rules are the mobile design; `min-width` range queries (`width >= 600px` / `width >= 768px` / `width >= 1200px`, the D2 width ranges, KB-D-125, Proposed; the header keeps 641 / 1024px, KB-D-077) add tablet and desktop rules (AGENTS.md "CSS").
- **rem everywhere** (at most four decimals); px only in breakpoints. Pixel values from Figma are kept in comments next to the rem value (for example `--nav-height: 7.75rem` "Figma: 124px").
- **Tokens carry most responsive change**: type sizes, the page gutter and the spacing step up at 600px and 1200px (D2, KB-D-125), so blocks using the tokens follow without their own queries.
- **Per-breakpoint dialog values** exist where a design differs by device: Teaser Image position (mobile), Columns Container "Side by side from", List / Cards layout per breakpoint (columns, grid or scroll), Separator widths per breakpoint.
- Each block README has a "Responsive Behavior" section with the verified widths.

## Icons

| Item | Implementation |
| --- | --- |
| Files | 22 SVGs in [`icons/`](../../../icons/): `arrow-down`, `arrow-left`, `arrow-right`, `arrow-up-right`, `chevron-down`, `chevron-left`, `chevron-right`, `close`, `download`, `facebook`, `filter`, `headphones`, `instagram`, `linkedin`, `menu`, `mic`, `pause`, `play`, `search`, `share`, `x`, `youtube` |
| Authored icons | `span.icon.icon-<name>` becomes an `<img src="/icons/<name>.svg" loading="lazy" width="16" height="16">` (`decorateIcons` in `scripts/aem.js`); `.icon` is sized `--icon-size-s` |
| Button icons | Drawn as a CSS `mask` tinted with `currentcolor`: the trailing arrow of `.button` (`icons/arrow-right.svg`), the chevron of `.link-button`, and icon buttons through `--icon-url` set by `decorators/button-decorator.js` |
| Button Block Icon values | Arrow right, Chevron right, Chevron down, Search ([Button README](../../../blocks/button-block/README.md)) |
| Sizes | `--icon-size-s: 1.5rem`, `--icon-size-m: 2rem`, `--icon-size-l: 2.5rem`; icon button `--icon-button-size: 2.75rem` with a `--space-500` glyph |

## Images

- Authored images are delivered as optimised `/media_…` resources; `createOptimizedPicture` (`scripts/aem.js`) builds a `<picture>` with WebP and fallback sources, default widths 2000 (`min-width: 641px`) and 750.
- `buildImage` ([`decorators/responsive-image-decorator.js`](../../../decorators/responsive-image-decorator.js)) optimises same-origin `/media_` URLs and uses other URLs as plain lazy `<img>`; section background images use 2000px (> 640px) and 750px (`BACKGROUND_BREAKPOINTS` in `scripts/scripts.js`), `object-fit: cover`.
- `main img` is `max-width: 100%; height: auto`. Ratios, corners and positions are block options (for example Teaser Image ratio and Image corners; Hero Contained image; card image ratios in `styles/card-list.css`).
- Avatars (`.avatar`, sizes 2.5rem / 2rem / 1.5rem, circle or square) and avatar groups are global classes in `styles/styles.css`.
- Alt text rules are in [accessibility.md](./accessibility.md#images-alt-text-and-decorative-images); loading rules in [performance.md](./performance.md#images).

## Borders, radius and shadows

| Group | Tokens |
| --- | --- |
| Radius | `--radius-s: 0.25rem`, `--radius-m: 0.5rem`, `--radius-l: 1rem`, `--radius-full: 624.9375rem` (pills), `--radius-image: clamp(0.5rem, 1.11vw, 1rem)` (images and cards: 8px on small screens, 16px from 1440px) |
| Border width | `--border-width-100: 0.0625rem`, `--border-width-200: 0.125rem`, `--border-width-300: 0.1875rem` |
| Shadow | None: the design has no shadow tokens; blocks set their own where the design has one |
| Blur | `--blur-100: 0.25rem` |

## Motion

[`styles/motion.css`](../../../styles/motion.css) is loaded only on pages with an animated block (`prepareMotion` in [`decorators/motion-decorator.js`](../../../decorators/motion-decorator.js)).

| Token | Value |
| --- | --- |
| `--motion-duration` / `--motion-duration-background` / `--motion-stagger` | Medium (default) 560ms / 840ms / 120ms; Fast (`motion-fast`) 280ms / 420ms / 60ms; Slow (`motion-slow`) 1120ms / 1680ms / 240ms (the design's reveal, KB-D-086; before 1000 / 500 / 2000ms) |
| `--motion-ease` | `cubic-bezier(0.22, 0.72, 0.2, 1)` (the design's reveal easing) |
| `--motion-distance` / `--motion-distance-slide` | `var(--space-300)` (12px) / `var(--space-600)` |
| `--motion-scale` | 0.9 |

Interaction motion of the Conversation Canvas search (the design's FloatingPromptBar and GlowOutline, KB-D-087): the glow outline runs around the bar on hover and focus (5s a turn, 0.35s fade, 40% opacity, blurred 22px, outside the bar only); the prompts rotate every 3s, each sliding up into view and out again (`placeholder-slide-up`), the text changing at the end of a cycle while it is faded out; the submit button eases into brand blue in 0.2s; none of it moves with reduced motion (see the [Canvas README](../../../blocks/conversation-canvas/README.md#accessibility)).

Content effects (Animation Type): Fade in / up / down / left / right, Slide up / down / left / right, Scale in. Background effects (Background animation, on Hero, Teaser, Quote, Testimonial, Form Variations, Conversation Canvas): Fade in, Reveal from the centre, Wipe left to right / right to left / bottom to top, Scale reveal. Only `opacity`, `transform` and `clip-path` animate. Animations apply only with `prefers-reduced-motion: no-preference`, on screen, and never in Universal Editor edit mode. Transitions of interactive states (buttons, tags) are 0.2s. Details: [animation report](https://github.com/sradha-tcs/tcs-corp-delivery/blob/main/archive/docs-before-role-docs-2026-11-08/docs/animation/README.md), AGENTS.md "Animation and skeletons".

## Focus states

- Global: `a:focus-visible, button:focus-visible { outline: var(--focus-ring-width) solid var(--color-focus); outline-offset: var(--focus-ring-offset); }`: 2px, 3px offset, brand 400 (#216ac3, 5.4:1 on white; before #4673db, 4.4:1, with a 2px offset), brand 300 inside the dark theme contract. The blocks' own rings use `--color-focus` too.
- Hover and focus share the same visual state for buttons, link buttons and tags (`:hover, :focus-visible`).
- Where the focused element is visually hidden or covered, the ring moves to a visible shape: the Filter List card link draws it on its `::before` overlay; the Conversation Canvas search input shows it on the form (`:focus-within`).
- Editor-only outlines (`hideblock` blocks, Columns Container columns in edit mode) are dashed `--color-border-secondary` and appear only in Universal Editor edit mode.

## Component variations

| Component | Variations | Where |
| --- | --- | --- |
| Button (`.button`) | Views button / icon / link; types Primary (brand fill #216ac3, white text; hover #011627), Secondary (`--color-bg-secondary` fill, #767676 outline; hover `--color-bg-secondary-hover`), Tertiary (text and arrow); disabled via `aria-disabled` or `:disabled` at 48% opacity; pill radius, `--button-height` 3.125rem, medium 0.875rem / 1.6 (the design's Button, KB-D-086) | `styles/styles.css`, [`decorators/button-decorator.js`](../../../decorators/button-decorator.js), [Button README](../../../blocks/button-block/README.md) |
| Icon button | Primary (brand fill), Secondary (the design's carousel arrow: white, brand 400 outline and icon, `--color-bg-brand-subtle` on hover), Tertiary (brand icon); disabled at 35% opacity | `styles/styles.css` |
| Link button (`.link-button`) | Semibold underlined text with a chevron; light on dark sections | `styles/styles.css` |
| Button alignment | `button-align-left` / `-center` / `-right` | `setButtonAlignment` |
| Tag (`.tag`) | Default (boxed), `tag-filter` (the design's filter pill: 2.75rem / 3.125rem from 641px, #767676 outline on a translucent surface, medium 0.875rem; hover the grey surface; active, `aria-current` or `aria-pressed='true'`: brand 400 on `--color-bg-brand-subtle`, 4.8:1; the Filter List pills reuse it), `tag-card` (small uppercase, secondary text), `tag-industry` (with a leading bar) | `styles/styles.css`, `decorators/tag-decorator.js` |
| Avatar | Large / medium / small, circle / square, image or initial, groups (spaced or overlap, `+N`) | `styles/styles.css` |
| Card (List, Cards, Filter List) | Card style Image card / Panel / Report / Statistic / Mixed; Card colour Default for the style, Dark, Navy, Brand blue, Light blue, Light grey, Mid grey, Grey gradient, Image background | [`models/_card-list.json`](../../../models/_card-list.json), `styles/card-list.css` |
| Skeleton | Bones line / title / media / pill, pulsing 1.6s (still for reduced motion) | `styles/styles.css`, [`decorators/skeleton-decorator.js`](../../../decorators/skeleton-decorator.js) |

## Mapping Figma components and variations to blocks and dialog values

The rule the code follows: **one Figma component → one block; a Figma variation → a dialog value on that block** (most select values arrive as block classes, for example Teaser Layout Card → `card`). A new block is created only when no existing block can express the design by options; the Teaser is the documented example of covering many frames with options "rather than separate blocks" ([Teaser README](../../../blocks/teaser/README.md), "For Architects"; handover 6.11).

| Figma (as cited) | Block | Dialog values (field → value) |
| --- | --- | --- |
| "Text & Image" | Teaser | Layout Image & Text; Image position Left / Right / Top / Bottom; Image ratio; Image corners |
| "Careers" | Teaser | Layout Image & Text with no image (or Hide Image): centred text |
| "Text Section - 2 Columns" (with stats) | Teaser | Layout Text split (`no-image`); Stat items (`teaser-stat`) |
| "L3 Header" | Teaser / Page Header | Teaser: Show Date, Reading time, Listen link, Download, Share, Display Tags, author fields; Page Header: Layout by page type |
| "Media Kit" | Teaser | Layout Card (`card`) |
| "L1 Header" variations | Hero | Hero Image type Default / Lotto (`lottie`); Hero View Contained image (`media-contained`); BG Color (`bg-light`, `bg-dark`, `bg-dark-subtle`, `bg-black`); Vertical / Horizontal / Text Alignment |
| "Text & Image Overlap" | Quote | Image Position (Desktop) Right / Left; Image Position (Mobile) Top / Bottom; BG Color Default / Grey |
| "Testimonial Block" | Testimonial | BG Color, show / hide options, Stat items |
| "List" variations 1–14 (screenshots `list-figma-*`) | List / Cards / Table List | Card style, Card colour, layout per breakpoint (grid or horizontal scroll), feature card ([List README](../../../blocks/list/README.md), "Visual Reference") |
| "Chapter Nav" | Anchor List | Sticky on / off; Anchor Link items |
| Full menu, "Full menu - No Pill", "L1 Media & Investors" | Conversation Canvas | Canvas Style Primary (sticky) (`primary`); Navigation style Pills (`''`) / Text links (`text-links`); BG Style Dark (Primary) (`dark`) |
| Filter tag (pills) / Footer CTA buttons | Conversation Canvas | Quick actions Auto / Pills (`action-pills`) / Buttons (`action-buttons`) |
| Button views and types | Button (`button-block`) | View Button / Icon / Link (`buttonView`); Type Primary / Secondary / Tertiary (`buttonVariant`); Icon; Alignment |
| "Dark green" band | Section / Columns Container / Teaser | Style / BG Color Dark green (`bg-dark-green`) |

Mapping checklist for a new Figma variation (practice from AGENTS.md "Blocks" and "AEM delivery rules"):

1. Find the block whose README "Variations" already covers the frame; prefer a new option value on it over a new block.
2. Express the variation as a `select` value delivered as a class, within the model's three tabs (the last one Additional), and with a field name that doesn't collapse (no `…Type`, `…Title`, `…Text`, `…Alt` suffix for values the code must read).
3. Use the semantic tokens; add a block-local custom property (commented "Figma value with no site token") only when no token fits.
4. Add the variation to the block library, check contrast inside the dark theme contract, update the block README and run `npm run build:json`, `npm run build:docs`, `npm run lint` and `npm test`.

## Known gaps and open items

| Item | Status | Source |
| --- | --- | --- |
| Per-variation Figma comparison | Blocked: needs the Figma file per component | [audit](https://github.com/sradha-tcs/tcs-corp-delivery/blob/main/archive/docs-before-role-docs-2026-11-08/docs/audit/BLOCK-ECOSYSTEM-AUDIT.md) section 9 |
| Secondary-text and brand token change for contrast | Requires validation: design sign-off | audit sections 1 and 13 |
| CJK typography (Inter covers Latin only) | Open (F-38, owner Design) | handover Part 16 |
| Header menu arrow colour and row gutters differ from Figma for accessibility | Open (F-75, design review) | handover Part 16 |
| Teaser Primary buttons on the Teaser's own Dark / Dark green | Open (F-49) | Teaser README "Known Limitations" |
| Separator presentation uses site tokens "until the Figma designs are applied" | Not recorded | [Separator README](../../../blocks/separator/README.md) |
| Design token governance (who approves token changes, versioning) | Not recorded | — |
| The Word style guide's global utility classes (`.text-*`, `.bg-*`, `.border-*`, `.display-1`, `.heading-1`, `.button-primary`, `.page-gutter`) | Not adopted (KB-D-086): authors can't add classes in Universal Editor, and `.bg-black`, `.bg-brand`, `.button-primary` collide with block options and the button decorator; visual sizes belong in block options | Word style guide |
| The design's light / dark site theme (repository `[data-theme='dark']`, Word guide `prefers-color-scheme`) | Not adopted (KB-D-086); the Word guide's dark mode fails contrast as written (link / focus 3.64:1, error 2.6:1 on #0c0c0d) | design repository, Word style guide |
| Full Width sections and the page gutter | Done (KB-D-087): edge to edge, the gutter where the design has it, 1728px page | `styles/styles.css` |
| Block-level Figma values | Done for every block and template (KB-D-087); kept on purpose: authored size and colour options, Image Collage photo geometry, Canvas floating offsets, Hero heights, Filter List columns (see the block READMEs) | the block CSS |
| Image Collage float animation has no pause button (WCAG 2.2.2) | Open: the pause button was removed at the user's request; it stops for reduced motion | Image Collage README |
| Conversation Canvas Title Type Bigger now renders as Default (both Display 1) | Open: design review | Canvas README |

## Change log

| Date | Decision | Change | Impacted files |
| --- | --- | --- | --- |
| 1 December 2026 | KB-D-086 | Global tokens on the Figma export V4: type scale with line heights per level, 14px body, spacing tokens, `--radius-image`, focus, error, palette and overlay tokens, buttons, filter pill, icon buttons, motion 560ms | `styles/styles.css`, `styles/motion.css`, `styles/card-list.css`, `utils/motion.js`; hero, teaser, table-list, list, filter-list CSS; 13 block focus rings |
| 1 December 2026 | KB-D-087 | 1728px page; Full Width gutter; every block and template on the tokens per breakpoint (below) | below |
| 1 December 2026 | KB-D-087 | Conversation Canvas active search motion from the design repository (glow outline, prompt rise-in every 2.8s, submit transition) | `blocks/conversation-canvas/conversation-canvas.css`, `conversation-canvas.js`, its README |
| 22 December 2026 | KB-D-125 (Proposed) | `styles/styles.css` restructured: section 1 holds every D2 value (text styles; mobile, tablet and desktop sizes and spacing, px in comments), section 2 the site tokens; the page gutter is D2 LR Padding (16 / 24 / 80px, was 14 / 64 / 100px), also in the footer, the Conversation Canvas and the Hero; Body 1 / Body 2 / Label 1 line height, tracking and weight tokens | `styles/styles.css`, `blocks/footer`, `blocks/conversation-canvas`, `blocks/hero`, `blocks/history-timeline` (CSS and READMEs), `styles/README.md`, this page, the decision log |
| 22 December 2026 | KB-D-125 (Proposed) | Every `styles/styles.css` media query on D2's 600 / 1200px (layout tokens, tag filter, Full Width gutter, Section Text width) except `--nav-height` (1024px, the header); Section Text width help texts | `styles/styles.css`, `models/_section.json`, `component-models.json`, this page, `styles/README.md`, the decision log |
| 22 December 2026 | KB-D-125 (Proposed) | The blocks on the D2 tables, `styles.css` unchanged: 72 block media queries (21 stylesheets incl. `card-list.css` and the Article template) on 600 / 1200px (768px rules kept; header, TCS Header and Home template at 641 / 1024px); `utils/viewport.js` on 600 / 1200px, `utils/header-space.js` with the header's own widths; D2 spacing and type tokens reused where the values already matched (Hero, History Timeline, Text Block, Media Contacts, Configurable Media Contacts, Image Collage); the block titles on heading sizes on the global heading weights (600: Image Collage, Impact / Elevated, feature, panel and report cards, Filter List, Media Contacts, Page Header, Quote, Testimonial, Time Line, History Timeline); the Image Collage tablet H1 36px rule and the card-list panel rule at 1024-1151px removed; help texts on the new widths | 21 block stylesheets, `styles/card-list.css`, `templates/article/article.css`, `utils/viewport.js`, `utils/header-space.js`, 6 models, 22 block READMEs |
| 21 December 2026 | KB-D-125 (Proposed) | D2 typography and spacing on the site tokens at 600 / 1200px, h1-h5 semibold, D2 alias tokens and classes | `styles/styles.css`, this page, `styles/README.md`, the decision log |
| 1 December 2026 | KB-D-088 | The design's breakpoints 641 / 768 / 1024px instead of 600 / 900 / 1200px; 51 unused tokens and the legacy aliases `--background-color`, `--text-color`, `--light-color`, `--dark-color` removed; panel cards two per row at 1024-1151px; open items in [styles/README.md](../../../styles/README.md#action-required) | `styles/styles.css`, `styles/card-list.css`, every block and template stylesheet with a media query (35 files), `scripts/scripts.js`, `utils/viewport.js`, `utils/header-space.js`, `decorators/card-list-decorator.js`, `decorators/responsive-image-decorator.js`, `blocks/tcs-header/tcs-header.js`, `blocks/page-header/page-header.js`, `blocks/filter-list/filter-list.js`, `blocks/conf-med-cont/conf-med-cont.js`, 11 model files (dialog help texts, Columns Container "Side by side from" labels), AGENTS.md, the knowledge base and 70 READMEs |
| 1 December 2026 | KB-D-088 (follow-up) | The boilerplate's global colour names `--background-color`, `--light-color`, `--dark-color`, `--text-color` restored (the Edge Delivery boilerplate's contract); the first-visit header overlay starts in Always (layout shift 0.09-0.11 to about 0) | `styles/styles.css`, `utils/header-space.js`, `test/tcs-header/header-overlay.test.mjs`, `styles/README.md`, the header READMEs |
| 2 December 2026 | KB-D-087 (type follow-up) | Letter-spacing tokens per style (`--display-letter-spacing-*`, `--heading-letter-spacing-*`, `--body-letter-spacing`, `--body-small-letter-spacing`, `--label-letter-spacing`) used by the element defaults and 50 block rules; the text and image overlap tokens (Quote); `font-synthesis: style`; rendered type audited against the design at 390 / 768 / 1440px and aligned: section titles, labels and kickers, Teaser eyebrows and the Canvas / Title Block eyebrows regular; image card titles Heading 5 semibold; list rows Display 3 medium (Heading 3 up to 640px); featured title Heading 1 regular; statistic values the statistic size without tracking, labels medium; Teaser titles the weight of their level; Image Collage title regular; Quote text Heading 3 (28px, was 32px), title and author regular; Testimonial attribution regular; display titles of Page Header, Filter List and Title Block with the display tracking; History Timeline year and title without tracking | `styles/styles.css`, `styles/card-list.css`, the CSS of teaser, image-collage, quote, testimonial, anchor-list, conversation-canvas, title-block, page-header, filter-list, conf-med-cont, media-contacts, history-timeline, form-variations; `styles/README.md` |
| 3 December 2026 | KB-D-086 (token names) | The Word style guide's token names (12 `--ds-*` primitives, 3 palette colours, 25 semantic colours, the type tokens `--{display-1..statistic}-size / -weight / -spacing / -line-height`) and the design repository's tokens with no site equivalent (`--page-inline-padding`, `--color-on-brand-secondary`, `--color-outline-on-brand`, `--color-shadow`, `--color-surface-glass / -translucent`, `--color-prompt-glass`, `--color-text-muted-on-light / -dark`, `--statistic-small-size`) added as aliases of the site tokens; measured equal to the Word guide's px values at 390 / 800 / 1440px (the repository's where they differ); the text and image overlap tokens take the repository's mobile values (0 / 0 / 12 / 16 / 16px); Hero, Teaser, Canvas, Tabs, footer and filter pill use the new colour tokens; compact statistic cards the small statistic size; `--neutral-100` renamed `--ds-neutral-100` | `styles/styles.css`, `styles/card-list.css`, `styles/README.md` (name mapping), hero, teaser, conversation-canvas, tabs, footer, quote CSS |
| 3 December 2026 | KB-D-087 (revalidation) | All block pages revalidated on the feature preview (25 pages and drafts covering 36 of the 37 blocks; Interactive Dashboard is hidden on the page) at 360, 390, 640, 641, 768, 1023, 1024, 1440 and 1920px: every block loaded, no script errors, no undefined or invalid CSS values, axe WCAG 2.2 AA only the KB-D-098 exception; fixed: blocks with `width: 100%` and an authored Margin Left / Right ran past the page edge (Table library page, 4px at every width), the margin classes now publish `--block-margin-left / -right` and those blocks subtract them | `styles/styles.css`, filter-list, form-variations, image-collage, table, testimonial CSS, `styles/README.md` |
| 3 December 2026 | KB-D-089 | One naming standard, the site's (EDS boilerplate) names: the 92 aliases added for the Word style guide and design repository names (12 `--ds-*`, 3 `--palette-*` copies, 22 semantic colour names, 51 type tokens, the 2 muted-text names, `--color-text-muted`… none used) and `--section-spacing` (5 uses moved to `--page-block-padding`) removed; the design colours blocks use renamed to the site convention (`--color-text-on-brand-secondary`, `--color-border-on-brand`, `--color-bg-glass`, `--color-bg-prompt-glass`, `--color-bg-translucent`, `--statistic-font-size-small`, `--palette-neutral-100`); `styles/README.md` translates the design names | `styles/styles.css`, `styles/card-list.css`, hero, teaser, conversation-canvas, tabs, footer CSS, `styles/README.md` |
| 4 December 2026 | KB-D-090 | Table List: one shared typography for all six variations (PR #23): heading `--heading-font-size-m` / `-l` (20 / 22 / 28px) regular, eyebrow 12px secondary, titles `--heading-font-size-s` / `-m` (18 / 22 / 24px) medium, descriptions Body large 18px secondary; rows linked by their arrow turn the arrow 45 degrees and move the text 8px on hover and focus; the per-variation Figma sizes removed; Heading Type kept | `blocks/table-list/table-list.css`, `blocks/table-list/README.md` |
| 4 December 2026 | KB-D-091, KB-D-081 (sradha-tcs PRs #305, #306, #303, #300 on feature/block-changes) | Gen Carousel arrow styles and Sticky Scroll Teaser, Hero Image strip and title blur-in, Teaser Theme Dark and 14px description, Conversation Canvas glass bar, Glow variants and tone (replacing the glow outline), List / Cards Half image, Card hover effect, image and row hover, Filter List date line, Clear filters and pagination, taken onto the design system: the PRs' 600 / 900 / 1200px queries on 641 / 768 / 1024px (KB-D-088), their own gutters on `--page-gutter` (KB-D-087), literal colours on tokens, the shared filter pill kept, `--shadow-400` restored for the Canvas bar's shade; the PRs' breakpoint and gutter exceptions (their KB-D-077 and KB-D-080) not added | gen-carousel, hero, teaser, conversation-canvas, header, list, cards, filter-list, tabs; `styles/card-list.css`, `styles/styles.css`, `utils/media.js`, `utils/dates.js`, `utils/card-list-config.js`, `decorators/card-list-decorator.js` |
| 3 December 2026 | KB-D-089 (block level) | Block properties that only renamed a global size or spacing token and never changed removed, their reads on the global token: `--hero-padding-inline`, `--hero-title-size`, `--history-timeline-gutter`, `--filter-list-gap`, `--quote-text-size`, `--quote-author-size`, `--table-list-item-padding`, `--list-panel-title-size`, `--list-panel-text-size`, `--list-stat-number-size`, `--list-kicker-size`, `--list-meta-size`, `--list-feature-title-size`; renamed to their owner's prefix: `--tcs-nav-open-bg` to `--tcs-header-nav-open-bg`, `--bg-motion-name` to `--motion-bg-name`; computed styles of every element of the affected blocks identical before and after (390 / 1440px); unused tokens kept | hero, history-timeline, filter-list, quote, table-list, tcs-header CSS, `styles/card-list.css`, `styles/motion.css`, `styles/README.md`, tcs-header README |
| 3 December 2026 | KB-D-089 (aliases restored) | At the user's request the Word style guide and design repository names are back in `styles.css` (the three sections of 3 December: 13 `--ds-*` and 3 `--palette-*` names with the two on-brand colours, the 47 type tokens and `--statistic-small-size`, the 25 semantic colour names declared where the theme changes), each reading its site token (`--ds-neutral-100`, `--color-on-brand-secondary`, `--color-outline-on-brand`, `--statistic-small-size` and the glass / translucent surfaces read the renamed site tokens, so no value is defined twice); all 95 names resolve at 390 / 800 / 1440px and follow the dark theme; computed styles of 3,394 elements identical with and without them; block-level cleanup and `--section-spacing` stay removed | `styles/styles.css`, `styles/README.md` |
| 4 December 2026 | KB-D-104 | Type tokens at the site's three breakpoints: the 768px step removed, its 768-1023px sizes apply from 641px (Display 1 / 2 / 3 5 / 3.5 / 2.75rem, Heading XXL / XL 2.5 / 2.25rem, Heading XS 1rem on tablet) | `styles/styles.css` (every block using the display and heading size tokens) |

Impacted files of KB-D-087 (CSS unless noted; each block README's Responsive Behavior and Change History updated):

| Area | Files | Main changes |
| --- | --- | --- |
| Global | `styles/styles.css` | `--page-max-width` 108rem; Full Width default content gutter and growing gutter from 1024px; light islands (Quote, Testimonial Grey); Columns Container Navy theme tokens; dark `--color-border-error` |
| Shared cards | `styles/card-list.css` | Gutter in Full Width sections, item gap, header-to-content gap, `--radius-image`, label / body tokens, statistic tokens, feature card and row sizes from the design |
| Text and media | `blocks/teaser`, `quote`, `testimonial`, `video`, `embed`, `modal` | Type tokens per heading level, statistic tokens, gutters, `--radius-image`, Image Collage teaser buttons and focus, testimonial on page block padding, the design's video play button |
| Canvas and collections | `blocks/conversation-canvas`, `image-collage`, `gen-carousel`, `columns-container`, `columns`, `cards` | Canvas titles Display 1 / Heading 2, the design's prompt bar and pills; Image Collage heights 750 / 800 / 1024px, Display 3 title, stacked CTAs on mobile, Dark #0c0c0d; carousel controls and dot contrast; Columns Container gutter, Columns item gap |
| Lists and tables | `blocks/list`, `filter-list`, `table-list`, `table`, `media-contacts`, `conf-med-cont`, `accordion`, `anchor-list`, `tabs` | Gutters, gaps and type on tokens, fixed max-widths removed, the design's accordion row, Tabs pills with the `.tag-filter` look |
| Page furniture | `blocks/hero`, `page-header`, `history-timeline`, `separator`, `form-variations` (and its model text), `header`, `tcs-header`, `footer`; `templates/article` | Hero rewritten mobile first (Display 2 regular, the design's gaps), Page Header display / heading tokens, timeline tokens and italic closing, separator gutter and dark auto theme, form error and focus tokens, Dark form surface, header and footer at 1728px with the gutter, footer pills as the design pill |
| Models | `blocks/columns-container/_columns-container.json` (Configurable Media Contacts kept in its filter: the source had drifted from the generated file), `component-models.json` (generated) | — |

## Related

- [accessibility.md](./accessibility.md): contrast, focus, motion and the theme contract from the accessibility side
- [performance.md](./performance.md): fonts, images and CSS loading
- Other knowledge base pages: [blocks.md](./blocks.md), [authoring.md](./authoring.md), [development-standards.md](./development-standards.md), [architecture.md](./architecture.md), [testing-and-quality.md](./testing-and-quality.md)
- [`styles/styles.css`](../../../styles/styles.css), [`styles/fonts.css`](../../../styles/fonts.css), [`styles/motion.css`](../../../styles/motion.css), [`styles/card-list.css`](../../../styles/card-list.css)
- [`blocks/README.md`](../../../blocks/README.md) and each block's README ("Variations", "Responsive Behavior")
- [AGENTS.md](../../../AGENTS.md#css) ("CSS"; "Backgrounds and theme" and "Animation and skeletons" in [Blocks](../../../AGENTS.md#blocks))
- [Dialog options report](https://github.com/sradha-tcs/tcs-corp-delivery/blob/main/archive/docs-before-role-docs-2026-11-08/docs/audit/DIALOG-OPTIONS-2026-10-20.md), [animation report](https://github.com/sradha-tcs/tcs-corp-delivery/blob/main/archive/docs-before-role-docs-2026-11-08/docs/animation/README.md)
- [Handover](https://github.com/sradha-tcs/tcs-corp-delivery/blob/main/archive/docs-before-role-docs-2026-11-08/docs/handover/TCS-CORP-HANDOVER.md): Part 1 — 1.7.6 Responsiveness, Part 6 — Component Library, Part 16 — Findings
