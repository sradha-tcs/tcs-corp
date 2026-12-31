# Conversation Canvas: CSS specification (for a pixel-identical rebuild)

Source of truth (repository `the site repository`, branch `Praneeth`, HEAD `f97039b`):

| File | Lines | What it styles |
|---|---|---|
| `blocks/conversation-canvas/conversation-canvas.css` | 2,146 | the whole block (reproduced **verbatim** in Part F) |
| `styles/canvas.css` | 907 | the Canvas answers page (`canvas.html`), Part H verbatim |
| `blocks/header/header.css` L187-285 | 99 | the header Canvas row (`.nav-canvas`), Part G.1 verbatim |
| `blocks/footer/footer.css` L1-431 | 431 | the footer Canvas, Part G.2 verbatim |
| `templates/home/home.css` | 86 | the hero room left for the header Canvas row, Part G.3 verbatim |
| `styles/styles.css` | (tokens) | no `.conversation-canvas` selector at all; only the tokens (Part A) and the global `.button` / `.icon-button` / `:focus-visible` rules the block's buttons sit on (Part I) |

Load order that the cascade relies on: `styles/styles.css` (tokens + global buttons) -> block CSS (`conversation-canvas.css`, then `header.css` / `footer.css` for those blocks) -> `templates/home/home.css` -> `styles/canvas.css` (answers page only). Several Canvas rules beat global button rules only by specificity, and some use `!important` (pills).

Fonts: everything is `inter, inter-fallback, inter-fallback-roboto, inter-fallback-dejavu, sans-serif` (`--body-font-family`; `--heading-font-family` is the same). Icon masks come from `/icons/menu.svg`, `close.svg`, `mic.svg`, `chevron-right.svg`, `chevron-down.svg`, `arrow-right.svg` (paths written `../../icons/...` from the block folder); home and back icons are inline SVG data URIs (verbatim in Part F section 9).

---

## Part A. Design tokens used, resolved (from `styles/styles.css`)

### A.1 Primitives

| Token | Value |
|---|---|
| `--white-1000` | `#fff` |
| `--white-400` | `#fff6` (white 40%) |
| `--black-1000` | `#0c0c0d` |
| `--black-400` | `#0c0c0d66` (40%) |
| `--grey-100` | `#f5f5f5` |
| `--grey-200` | `#e6e6e6` |
| `--grey-300` | `#d9d9d9` |
| `--grey-900` | `#1e1e1e` |
| `--slate-200` | `#e3e3e3` |
| `--slate-300` | `#cdcdcd` |
| `--slate-400` | `#b2b2b2` |
| `--slate-600` | `#767676` |
| `--slate-700` | `#5a5a5a` |
| `--slate-900` | `#303030` |
| `--brand-100` | `#edf3fa` |
| `--brand-200` | `#cedff4` |
| `--brand-300` | `#a7c8f1` |
| `--brand-400` | `#216ac3` |
| `--brand-500` | `#4673db` |
| `--brand-600` | `#011627` |
| `--warning-500` | `#e8b931` |
| `--error-500` | `#a32121` |
| `--error-200` | `#ff9a9a` |
| `--palette-neutral-100` | `#1e2222` |

### A.2 Semantic colour tokens (root value; the dark-section override in brackets)

Dark-section override applies inside `main :is(.section, .block.columns-container):is(.bg-dark, .bg-dark-green, .bg-navy-color)` and `main .block.columns-container.bg-navy` (and is reset inside `.teaser.bg-grey, .block.columns-container.bg-grey, .testimonial.bg-grey, .quote` there). The Canvas's own `--conversation-canvas-*` colours are built on primitives, so they do NOT change in dark sections; only the semantic ones below do.

| Token | Resolves to |
|---|---|
| `--color-bg-default` | `--white-1000` = `#fff` |
| `--color-bg-secondary` | `--grey-100` = `#f5f5f5` |
| `--color-bg-secondary-hover` | `--grey-200` = `#e6e6e6` |
| `--color-bg-opacity` | `--white-400` = `#fff6` |
| `--color-bg-brand` | `--brand-400` = `#216ac3` |
| `--color-bg-brand-hover` | `--brand-600` = `#011627` |
| `--color-bg-brand-subtle` | `--brand-100` = `#edf3fa` |
| `--color-bg-warning` | `--warning-500` = `#e8b931` |
| `--color-text-default` | `--black-1000` = `#0c0c0d` [dark: `#fff`] |
| `--color-text-secondary` | `--slate-700` = `#5a5a5a` [dark: `--slate-300` `#cdcdcd`] |
| `--color-text-brand` | `--brand-400` = `#216ac3` [dark: `#a7c8f1`] |
| `--color-text-on-brand` | `#fff` |
| `--color-text-neutral` | `--slate-900` = `#303030` |
| `--color-text-on-neutral` | `#fff` |
| `--color-text-error` | `--error-500` = `#a32121` [dark: `#ff9a9a`] |
| `--color-icon-default` | `--grey-900` = `#1e1e1e` |
| `--color-icon-brand` | `--brand-500` = `#4673db` |
| `--color-icon-brand-secondary` | `--brand-200` = `#cedff4` |
| `--color-icon-on-brand` | `#fff` |
| `--color-icon-on-disabled` | `--slate-400` = `#b2b2b2` |
| `--color-border-default` | `--grey-200` = `#e6e6e6` |
| `--color-border-brand` | `--brand-500` = `#4673db` [dark: `#a7c8f1`] |
| `--color-border-brand-secondary` | `--brand-400` = `#216ac3` |
| `--color-border-disabled` | `--slate-200` = `#e3e3e3` |
| `--color-border-error` | `--error-500` = `#a32121` [dark: `#ff9a9a`] |
| `--color-border-neutral-secondary` | `--slate-600` = `#767676` |
| `--color-border-neutral-tertiary` | `--slate-400` = `#b2b2b2` |
| `--color-focus` | `--brand-400` = `#216ac3` [dark: `#a7c8f1`] |
| `--link-color` | `--color-text-brand` = `#216ac3` [dark: `#a7c8f1`] |
| `--ds-brand-accessible` | `--brand-400` = `#216ac3` |
| `--ds-warning-default` | `--warning-500` = `#e8b931` |

### A.3 Space, size, radius, border, effects

| Token | Value |
|---|---|
| `--space-100` | `0.25rem` (4px) |
| `--space-200` | `0.5rem` (8px) |
| `--space-300` | `0.75rem` (12px) |
| `--space-400` | `1rem` (16px) |
| `--space-500` | `1.25rem` (20px) |
| `--space-600` | `1.5rem` (24px) |
| `--space-800` | `2rem` (32px) |
| `--space-1000` | `2.5rem` (40px) |
| `--space-1200` | `3rem` (48px) |
| `--space-1600` | `4rem` (64px) |
| `--space-2000` | `5rem` (80px) |
| `--space-3000` | `7.5rem` (120px) |
| `--space-4000` | `10rem` (160px) |
| `--border-width-100` | `0.0625rem` (1px) |
| `--border-width-200` | `0.125rem` (2px) |
| `--radius-full` | `624.9375rem` (9999px) |
| `--radius-image` | `clamp(0.5rem, 1.11vw, 1rem)` |
| `--icon-size-s` | `1.5rem` |
| `--icon-size-l` | `2.5rem` |
| `--blur-100` | `0.25rem` |
| `--shadow-400` | `0 0.25rem 0.25rem -0.25rem rgb(12 12 13 / 5%), 0 1rem 2rem -0.25rem rgb(12 12 13 / 10%)` |
| `--focus-ring-width` | `--border-width-200` = `0.125rem` |
| `--focus-ring-offset` | `0.1875rem` |

### A.4 Type

| Token | Value (< 641px) | `(width > 640px)` | `(width >= 1024px)` |
|---|---|---|---|
| `--font-weight-light / regular / medium / semibold` | `300 / 400 / 500 / 600` | | |
| `--display-font-size-1` | `3.25rem` (52px) | `5rem` (80px) | `6rem` (96px) |
| `--display-font-size-2` | `2.6875rem` | `3.5rem` | `4rem` |
| `--display-font-size-3` | `2.25rem` | `2.75rem` | `3rem` |
| `--display-1-size` | `var(--display-font-size-1)` | | |
| `--display-1-weight` | `var(--font-weight-regular)` = 400 | | |
| `--display-line-height` | `1.1` | | |
| `--display-letter-spacing-1` | `-0.04` (a factor) | | |
| `--display-1-spacing` | `calc(var(--display-letter-spacing-1) * var(--display-font-size-1))` = `-0.13rem` | `-0.2rem` | `-0.24rem` |
| `--heading-font-size-xl` | `1.75rem` | `2.25rem` | `2.5rem` |
| `--heading-font-size-l` | `1.5rem` | `1.75rem` | (1.75rem) |
| `--heading-font-size-m` | `1.25rem` | `1.375rem` | `1.5rem` |
| `--heading-font-size-s` | `1.125rem` | `1.25rem` | (1.25rem) |
| `--heading-line-height-xl / l / m / s` | `1.2 / 1.25 / 1.3 / 1.35` | | |
| `--heading-letter-spacing-l` | `-0.02` (factor) | | |
| `--body-font-size-s` = `--body-small-size` | `0.875rem` | | |
| `--body-small-weight` | 400 | | |
| `--body-small-line-height` | `1.4` | `1.6` | |
| `--body-small-spacing` | `calc(0.01 * 0.875rem)` | | |
| `--label-font-size` / `--label-line-height` | `0.75rem` / `1.4` | | |
| `--button-font-size` / `--button-height` | `0.875rem` / `3.125rem` | | |
| `--icon-button-size` | `2.75rem` | | |

### A.5 Layout tokens read by the Canvas files

| Token | Value |
|---|---|
| `--nav-height` | `5.625rem` (90px); `7.75rem` (124px) from 1024px; `0rem` under `html[data-hide-header]` |
| `--header-reserved` | `var(--nav-height)` |
| `--header-overlay-space` | `var(--header-height, var(--header-reserved))` on `body` when the header overlays the first block (`html[data-header-overlay='always'] body`, or a non-dark opening hero unless `data-header-overlay='never'`); unset otherwise |
| `--header-height` | set at runtime by `blocks/header` |
| `--header-fade-progress` | set at runtime by the TCS header (0..1) |
| `--page-gutter` | `0.875rem`; `var(--space-1600)` = 4rem from 641px; `6.25rem` from 1024px |
| z-index of the overlaying header | `20` (`html[data-header-overlay='always'] header`) |

IMPORTANT breakpoint mismatch: the global tokens step at **641px / 1024px**, the Canvas and the footer at **600px / 1200px**. E.g. at 600-640px the Canvas is "tablet" but `--display-font-size-1` is still 52px (the Canvas overrides `--display-1-size` there, see B.2); at 1024-1199px the Canvas is still "tablet" but the global display size is 96px (again overridden).

---

## Part B. Block custom properties

### B.1 Declared on `.conversation-canvas` (section 1 of the CSS)

| Property | Default | Overrides | Purpose |
|---|---|---|---|
| `--conversation-canvas-gutter` | `0.875rem` (14px) | `4rem` from 600px; `6.25rem` from 1200px | Canvas side padding; screen margin of the bars |
| `--conversation-canvas-text-size` | `1rem` | `1.125rem` from 1200px | own body size (font-size of block; letter-spacing `calc(-0.005 * size)`) |
| `--conversation-canvas-secondary` | `var(--slate-700)` = `#5a5a5a` | | mic colour, default arrow colour |
| `--conversation-canvas-control-surface` | `#e8e8e8` | `rgb(255 255 255 / 16%)` on dark row / primary bg-dark | submit button fill while empty |
| `--conversation-canvas-control-icon` | `var(--conversation-canvas-secondary)` = `#5a5a5a` | `#fff` on dark | submit arrow colour while empty |
| `--conversation-canvas-surface` | `rgb(255 255 255 / 60%)` | dark: `rgb(12 12 13 / 55%)`; answers page: `#fff` | the bar's glass (::after) |
| `--conversation-canvas-text` | `#0c0c0d` | dark: `#fff` | field text, placeholder, mic |
| `--conversation-canvas-border` | `rgb(12 12 13 / 80%)` | dark: `rgb(255 255 255 / 80%)` | non-primary bar border |
| `--conversation-canvas-outline` | `#494c4d` | primary bg-dark: `var(--grey-300)` = `#d9d9d9` | dark Primary dock border |
| `--conversation-canvas-active` | `#4e84ff` | | active / hover / open colour everywhere |
| `--conversation-canvas-action-surface` | `rgb(255 255 255 / 40%)` | | pill fill |
| `--conversation-canvas-action-border` | `var(--slate-600)` = `#767676` | | pill border |
| `--conversation-canvas-action-text` | `var(--slate-900)` = `#303030` | | pill text |
| `--conversation-canvas-float-offset` | `calc(var(--space-600) + env(safe-area-inset-bottom, 0rem))` = 1.5rem + safe area | `:not(.primary)`: `calc(1.25rem + env(...))`; from 1200px `:not(.primary)`: `calc(3.25rem + env(...))` | distance of the floating row / dock contents from the screen bottom |
| `--conversation-canvas-z-floating` | `100` | | layer of owner, floating row, dock |
| `--conversation-canvas-title-reveal-duration` | `1.8s` | | per word |
| `--conversation-canvas-title-reveal-stagger` | `0.12s` | | delay per word index |
| `--conversation-canvas-title-reveal-distance` | `1rem` | | translateX start |
| `--conversation-canvas-title-reveal-blur` | `0.25rem` | | blur start |
| `--conversation-canvas-glow-blue` | `rgb(0 118 223 / 30%)` | | comet head colour |
| `--conversation-canvas-glow-yellow` | `rgb(245 166 35 / 30%)` | | comet tail colour |
| `--conversation-canvas-glow-duration` | `4.5s` | per glow variant (B.3) | |
| `--conversation-canvas-glow-ease` | `cubic-bezier(0.4, 0, 0.2, 1)` | per variant | |
| `--conversation-canvas-glow-blur` | `0.875rem` | per variant | |
| `--conversation-canvas-glow-spread` | `0.625rem` | per variant | |
| `--conversation-canvas-glow-opacity` | `1` | wide halo `0.6` | |
| `--conversation-canvas-glow-comets` | conic stops: `transparent 0deg, yellow 60deg, blue 115deg, transparent 125deg, transparent 180deg, yellow 240deg, blue 295deg, transparent 305deg` | per variant | |
| `--conversation-canvas-glow-animation` | `conversation-canvas-glow-turn var(--conversation-canvas-glow-duration) var(--conversation-canvas-glow-ease) infinite` | four-lobes, slow-breathing | |

### B.2 Declared elsewhere / conditionally

| Property | Where | Value | Purpose |
|---|---|---|---|
| `--conversation-canvas-title-room` | `.conversation-canvas` at `(600px <= width < 1200px)`; `footer .footer-canvas .conversation-canvas` (any width) | `calc(100vw - 2 * var(--conversation-canvas-gutter))` (= 100vw - 8rem); footer: `calc(100vw - 2 * var(--footer-gutter))` (= 100vw - 3rem on tablet) | room for the tablet title |
| `--display-1-size` (override) | `.conversation-canvas` at `(600px <= width < 1200px)` | `min(5rem, calc(var(--conversation-canvas-title-room) / 7.4))` | tablet title size: 80px at viewport >= 720px (footer: >= 640px); e.g. 63.8px at 600px |
| `--display-1-spacing` (override) | same | `calc(var(--display-letter-spacing-1) * var(--display-1-size))` (= -0.04 x size) | |
| `--conversation-canvas-title-size` | `.conversation-canvas-title-bigger .conversation-canvas-title` | `calc(1.2 * var(--display-1-size))` | Bigger title (62.4px mobile, up to 96px tablet, 115.2px desktop) |
| `--conversation-canvas-glow-room` | `.conversation-canvas-search-form::before` | `calc(2 * var(--conversation-canvas-glow-blur))` | transparent border width round the bar glow |
| `--conversation-canvas-placeholder-opacity` | unset (fallback `0.8`); `1` on `.conversation-canvas:not(.primary) .conversation-canvas-search[data-background='dark']` | | placeholder opacity incl. inside keyframes |
| `--conversation-canvas-glass-blur` | never set (fallback `1rem`) | | glass blur |
| `--conversation-canvas-pill-border / -pill-padding / -pill-text` | `.conversation-canvas-menu-levels` | root view: `var(--color-border-neutral-secondary)` (#767676) / `var(--space-800)` (2rem) / `var(--color-text-neutral)` (#303030); non-root view: `var(--color-border-default)` (#e6e6e6) / `var(--space-600)` / `var(--color-text-default)`; dark menu tone: `rgb(255 255 255 / 40%)` / - / `#fff` | menu level pills |
| `--conversation-canvas-pill-surface` | unset (fallback `var(--color-bg-default)`); `transparent` in dark menu tone | | |
| `--conversation-canvas-menu-rows` | inline style by JS (`Math.ceil(children / 2)`); fallback `4` | | rows of 2-column menu grid |

### B.3 Set at runtime by JavaScript (inline style or on `<html>` / header)

| Property | Set by | Used for |
|---|---|---|
| `--conversation-canvas-lift` | `canvas-controller.js` on the row (`${lift}px` when floating, else `0px`) | `translate: 0 calc(-1 * lift)` of floating row / dock |
| `--conversation-canvas-menu-lift` | `conversation-canvas.js` (px) | extra lift while menu open |
| `--conversation-canvas-menu-x`, `--conversation-canvas-menu-y` | `conversation-canvas.js` (negative row offset px) | positions the full-window frosted backdrop at the window's 0,0 |
| `--conversation-canvas-word` | per title word span (index) | reveal delay |
| `--conversation-canvas-word-progress` | per word (`index / (words - 1)`) | scroll-driven animation range |
| `--conversation-canvas-obscured` | on `<html>` (px) | `scroll-padding-bottom` |
| `--conversation-canvas-first-section-bottom` | on `header` (or `<html>`) | height of `header .nav-canvas` (fallback `100dvh`) |

### B.4 Glow variants (block classes; values verbatim in Part F section 8)

| Class | Duration | Ease | Blur | Spread | Opacity | Comets (conic stops) | Animation |
|---|---|---|---|---|---|---|---|
| (default, Twin comets) | 4.5s | `cubic-bezier(0.4, 0, 0.2, 1)` | 0.875rem | 0.625rem | 1 | two comets (B.1) | turn |
| `.glow-long-and-soft` | 6s | `cubic-bezier(0.45, 0, 0.55, 1)` | 1.5rem | 1rem | 1 | `transparent 0, yellow 110, blue 200, transparent 215` | turn |
| `.glow-short-and-sharp` | 4s | `cubic-bezier(0.83, 0, 0.17, 1)` | 0.375rem | 0.25rem | 1 | `transparent 0, yellow 30, blue 60, transparent 64` | turn |
| `.glow-four-lobes` | 5s | `cubic-bezier(0.65, 0, 0.35, 1)` | 0.875rem | 0.625rem | 1 | 4 lobes blue/yellow every 90deg | `conversation-canvas-glow-quarters` |
| `.glow-fat-head-comet` | 6s | default | 1rem | 0.75rem | 1 | `transparent 0, rgb(245 166 35 / 10%) 140, yellow 215, blue 235, blue 255, transparent 268` | turn |
| `.glow-wide-halo` | 5s | default | 2.25rem | 1.5rem | 0.6 | `transparent 0, yellow 90, blue 170, transparent 200, transparent 360` | turn |
| `.glow-slow-breathing` | 8s | `cubic-bezier(0.37, 0, 0.63, 1)` | 1.25rem | 0.875rem | 1 | `transparent 0, yellow 160, blue 290, transparent 310` | turn + `conversation-canvas-glow-breathe` (4s ease-in-out) |
| `.glow-blue-only` | 4.5s | default | 0.875rem | 0.625rem | 1 | `transparent 0, blue 120, transparent 128` | turn |

`@property --conversation-canvas-glow-angle { syntax: '<angle>'; inherits: false; initial-value: 0deg; }` is required for the turning animation (and `@property --canvas-glow-angle` likewise on the answers page).

---

## Part C. Keyframes (all)

| Name | File | Frames | Used with |
|---|---|---|---|
| `conversation-canvas-title-reveal` | block | 0%: `opacity:0; transform: translateX(1rem); filter: blur(0.25rem)` -> 100%: `opacity:1; translateX(0); blur(0)` | `1.8s cubic-bezier(0.22, 0.61, 0.36, 1) backwards`, delay `word * 0.12s`; or scroll-driven `1s linear both` |
| `placeholder-slide-up` | block | 0% `translateY(100%)`, opacity 0; 15%,85% `translateY(0)`, opacity `var(--conversation-canvas-placeholder-opacity, 0.8)`; 100% `translateY(-100%)`, opacity 0 | `3s cubic-bezier(0.22, 1, 0.36, 1) infinite` |
| `placeholder-slide-in` | block | from `translateY(100%)`/0 -> to `translateY(0)`/placeholder opacity | `0.45s cubic-bezier(0.22, 1, 0.36, 1) both` (on `:focus`) |
| `conversation-canvas-float-in` | block | from `opacity:0; transform: translateY(var(--space-400))` -> to `opacity:1; transform:none` | `0.3s ease-out` on `.conversation-canvas-floating` |
| `conversation-canvas-glow-turn` | block | to `--conversation-canvas-glow-angle: 360deg` | glow |
| `conversation-canvas-glow-quarters` | block | 25% 90deg, 50% 180deg, 75% 270deg, 100% 360deg | four lobes |
| `conversation-canvas-glow-breathe` | block | 0%,100% `opacity: calc(0.45 * glow-opacity)`; 50% `opacity: glow-opacity` | slow breathing |
| `canvas-glow-cycle` | canvas.css | to `--canvas-glow-angle: 360deg` | page glow 12s linear; pill glow 4.5s `cubic-bezier(0.4, 0, 0.2, 1)` |
| `canvas-status-twinkle` | canvas.css | 0%,100% opacity .55 `rotate(-8deg) scale(0.88)`; 50% opacity 1 `rotate(8deg) scale(1)` | 1.2s ease-in-out infinite |
| `canvas-word-reveal` | canvas.css | opacity 0 -> 1 | 0.26s ease-out both |

Transitions in the block: search row `transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.2s ease`; menu toggle `background-color 0.2s, border-color 0.2s, color 0.2s`; form `border-color 0.2s` (non-primary: `width 0.38s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.2s ease`); glass ::after `background-color 0.2s ease`; text/mic `color 0.2s ease`; submit `background-color 0.2s ease, color 0.2s ease`; pills `border-color 0.2s, background-color 0.2s, color 0.2s`; glow `opacity 0.3s ease`; dock `opacity 0.3s, transform 0.3s, visibility 0s 0.3s` (shown: `opacity 0.3s, transform 0.3s`); nav items `0.2s`; chevrons `transform 0.2s`.

---

## Part D. Responsive rules (every media / supports query)

### D.1 `conversation-canvas.css`

| Query (line) | Changes |
|---|---|
| `(width >= 600px)` L103 | `--conversation-canvas-gutter: 4rem` |
| `(600px <= width < 1200px)` L116 | `--conversation-canvas-title-room`, `--display-1-size: min(5rem, room / 7.4)`, `--display-1-spacing` recomputed |
| `(width >= 1200px)` L124 | text size `1.125rem`, gutter `6.25rem`, padding `var(--space-3000) gutter var(--space-2000)` (7.5rem 6.25rem 5rem); `:not(.primary)` float offset `3.25rem + safe area`; `main .conversation-canvas:not(.primary), .conversation-canvas.secondary` padding `var(--space-4000) gutter` (10rem 6.25rem) |
| `@supports (animation-timeline: view()) and (animation-range: cover 0% cover 30%)` L324 | title words animate on a view timeline, range `cover (p*18%)` to `cover (12% + p*18%)` |
| `(width >= 1200px) and (hover: hover)` L1243 | glow shows on `:hover` of the bar (unless `.search-focus-glow`) and of pills |
| `(width < 1200px)` L1253 | glow shows on bar `:focus-within` and on `.conversation-canvas-glow-tapped` pills |
| `(width < 600px)` L1834 | mobile frame: content `22.125rem` wide x `46.875rem` high; intro min `min(22.125rem,100%)` x `6.625rem`; default title `22.125rem`; search row gap `0.75rem`, width `min(22.125rem, 100vw - 2*gutter)`; floating row `display:flex; z-index:9999`, same width, forced visible; menu toggle hidden (dock still shows it by specificity); form `width:100%; max-width:18.6875rem`; input flex `1 1 auto`, max `10.4375rem`, ellipsis; buttons `max-width:22.125rem; min-height:18.625rem; align-content:center`; pills may wrap (`white-space:normal; max-width:100%`) |
| `(width >= 600px)` L1912 | slot `42.1875rem` x `4.5rem`; row gap `1.0625rem`, width/max `42.1875rem`; form `width:auto; max-width:37.4375rem; height:auto; min-height:4.5rem`; input `flex: 0 0 28.9375rem`, max `28.9375rem`, weight 300; non-primary: form `flex: 0 1 auto; width: min(37.5rem, 100vw - 2*gutter); max-width:none`, input `flex:1 1 auto; width:auto; min-width:0; max-width:none` |
| `(600px <= width < 1200px)` L1960 | menu toggle `display:none !important`; intro `61rem` wide, min-height `9.625rem`; default title `width:100%; max-width:36.25rem; margin:0 auto`; buttons `max-width:61rem; min-height:6.5rem`; pills font-size `0.875rem` |
| `(768px <= width < 1200px)` L1993 | 5th quick action `flex-basis:100%; justify-content:center` (own centred line) |
| `(width < 1200px)` L2001 | dock `gap:1rem; padding: 0.75rem 0.75rem float-offset`; nav list `nowrap`, `overflow-x:auto`, `max-width:100vw`, `padding: 0 1rem`, scrollbar hidden |
| `(width >= 1200px)` L2022 | dock `gap:2.3125rem; padding: 5rem 1.5rem float-offset`; nav list `wrap`, gap `0.75rem`, `min-width:58rem; max-width:80rem; min-height:3.125rem`; dark primary dock gradient `linear-gradient(0deg, var(--black-1000) 55%, transparent 100%)`; dark primary toggle `3rem`, transparent, colour `#4e84ff` |
| `(width >= 1200px)` L2050 | content gap `5rem`; intro `80rem` x min `14.375rem`, gap `5rem`; eyebrow `1rem / 1.625rem`; default title `max-width:61.5rem; min-height:14.375rem`; medium title `2.5rem`, ls `-0.0625rem`; toggle icon `1rem`; floating non-primary form `min(33.75rem, 100vw - 2*gutter)`, on `:focus-within` `min(37.5rem, ...)`; buttons `max-width:56.25rem; min-height:7rem`; pills `height/min/max 3.3125rem; line-height:1.8125rem`; pill spans inline |
| `(prefers-reduced-motion: reduce)` L2119 | title words: no animation, opacity 1, no transform / filter; no float-in, no placeholder animations; dock / non-primary form / input / mic: `transition:none`; glow: `animation:none !important` (the glow still shows, static) |

### D.2 Other files

| File | Query | Changes |
|---|---|---|
| header.css | `(width > 640px)` | `header .nav-canvas .conversation-canvas-search { width: auto; max-width: 100%; }` |
| footer.css | `(width >= 600px)` / `(width >= 1200px)` | `--footer-gutter` 1rem -> 1.5rem -> 5rem; footer text 1rem -> 1.125rem from 1200px |
| footer.css | `(width < 600px)` | footer canvas min-height `56.875rem`, glow x 6% / 130%, padding `3.5rem gutter 1.5rem`, canvas height `50.625rem`, title max `22.125rem` min-h `6.625rem`, buttons column |
| footer.css | `(width >= 600px)` | footer search row `42.1875rem`; form gap `1rem` |
| footer.css | `(600px <= width < 1200px)` | min-height `50rem`; padding `5rem gutter 2.5rem`; canvas `justify-content:flex-start; padding-top:1rem`; title max `36.25rem`; row gap `1rem`; buttons gap `0.75rem 0.5rem`; secondary buttons `0.5rem 1rem`, `0.875rem/1.25rem` |
| footer.css | `(width >= 1200px)` | min-height `62.5rem`; padding `7.5rem gutter 2.5rem`; content gap `5rem`; title max `61.5rem` min-h `14.375rem`; secondary button lh `1.125rem` |
| home.css | base / `(width > 640px)` / `(width >= 1024px)` | `--home-hero-canvas-space`: `calc(5.25rem + safe)` / `calc(8.375rem + safe)` / `calc(7.75rem + safe)` |
| home.css | `(height < 640px)` | smaller hero display size and gaps |
| canvas.css | `(width >= 900px)` | `--canvas-body-size: 1.125rem` |
| canvas.css | `(hover: none)`, `(width > 640px)`, `(width >= 1024px)`, `(width <= 640px)`, reduced motion | answers page (Part H) |

---

## Part E. States (attributes / classes) and exact effects

### E.1 On `<html>` / `header`

| Selector | Effect |
|---|---|
| `html:not([data-canvas-journey-state]) header .nav-canvas` | `visibility: hidden` (until the controller runs). Values written by `canvas-controller.js` (`STATES` in `canvas-journey.js`): `initial`, `floating`, `section-docked`, `floating-after-section`, `footer-docked`, `hidden`. **No CSS selects a specific value**; the visuals of each state come from the classes in E.3 plus `--conversation-canvas-lift`. |
| `html:has(.conversation-canvas-owner)` | `scroll-padding-bottom: var(--conversation-canvas-obscured, 0)` |
| `header:has(.nav-canvas)` | `height: var(--nav-height)` |
| `header[data-canvas-at-window] .nav-canvas` | `position: fixed` (else `absolute`) |
| `header[data-canvas-opener-pending] .nav-canvas` | `visibility: hidden` |
| `header:has(.tcs-header-menu-toggle[aria-expanded='true']) .nav-canvas`, `header:has(.nav-hamburger button[aria-expanded='true']) .nav-canvas` | `visibility: hidden` |
| `header .nav-hamburger, header .header-hamburger, header .nav-toggle` | `display: none` (from the block CSS) |
| `html:not(.adobe-ue-edit) :is(header, footer) .conversation-canvas.hideblock` | `display: none` (Hide block: hidden on the live page, visible in Universal Editor edit mode). This is the only editor-mode rule in the block CSS; home.css additionally drops the hero `min-height` when `main:has([data-aue-resource])`. |
| `html[data-header-overlay]`, `html[data-hide-header]` | change `--header-overlay-space`, `--nav-height` (A.5) and the home hero padding (Part G.3) |

### E.2 Block classes (on `.conversation-canvas`)

| Class | Effect |
|---|---|
| (none) | boxed Canvas: radius `1.25rem`, padding `4rem gutter` (desktop `7.5rem gutter 5rem`; inside `main` desktop `10rem gutter`), white bg, `::before` two radial gradients (blue bottom-left, yellow bottom-right, 22%) |
| `.primary` | no box (radius 0, padding 0, bg none, no ::before), wrapper `display: contents`; search bar + nav in a fixed bottom `.conversation-canvas-dock` |
| `.secondary` | gradients swapped (yellow left 90%, blue right 95%, 25%); intro gap `2.5rem`; desktop padding `10rem gutter` |
| `.conversation-canvas-has-background` | hides ::before; authored image in `.conversation-canvas-background` (cover) |
| `.conversation-canvas-title-bigger` / `.conversation-canvas-title-medium` | title 1.2x Display 1 / `1.75rem` (desktop `2.5rem`) lh 1.4 |
| `.action-pills` / `.action-buttons` | quick actions as pills (default inside `main`) / as regular buttons |
| `.pill-hover-grey` | pill hover `#b2b2b2` border+fill, black text, no glow |
| `.search-focus-glow` | mic and submit hidden; bar glows only on `:focus-within` (all widths), not on hover |
| `.glow-*` | glow variant (B.4) |
| `.conversation-canvas-bg-dark` (with `.primary`) | dark dock: form and toggle `border #d9d9d9`, bg `#0c0c0d66`; text white; nav items transparent with `#e6e6e6` border; control surface `rgb(255 255 255 / 16%)`, white arrow; desktop dock gradient from `#0c0c0d` |
| `.text-links` (with `.primary`) | dock nav as text: min-height `2.5rem`, padding `0.5rem 1rem`, transparent; hover `#4e84ff` + 2px underline offset `0.375rem`; current/open: filled `#4e84ff`, white |
| `.hideblock` | see E.1 |
| `.conversation-canvas-owner` | `z-index: 100` (the Canvas whose row currently floats) |

### E.3 Element states

| Selector | Effect |
|---|---|
| `.conversation-canvas-search.conversation-canvas-minimized` | `transform: scale(0.94); opacity: 0.85` |
| `.conversation-canvas-search.conversation-canvas-floating` | `position: fixed; left/right 0; bottom: float-offset; width: fit-content; max-width: calc(100vw - 2*gutter); margin-inline: auto; z-index: 100` (mobile 9999); `translate: 0 calc(-1 * lift)`; `animation: conversation-canvas-float-in 0.3s ease-out`; form bg `rgb(255 255 255 / 90%)`, `backdrop-filter: blur(0.25rem)` (non-primary bars then use the glass instead: transparent + ::after) |
| `.conversation-canvas-floating.conversation-canvas-handoff` / `.conversation-canvas-glide` | `animation: none` (JS animates transform) |
| `.conversation-canvas-search-slot.conversation-canvas-approaching > .conversation-canvas-search:not(:focus-within)` | `opacity: 0; transition: none` (mobile: forced `opacity: 1` for the floating one) |
| `.conversation-canvas-dock.conversation-canvas-floating` | dock shown: `opacity 1; transform none; visibility visible; translate 0 -lift` (hidden default: `opacity 0; transform translateY(1.5rem); visibility hidden; pointer-events none`) |
| `.conversation-canvas-dock.conversation-canvas-panel-open .conversation-canvas-search` | `display: none` |
| `.conversation-canvas-search[data-background='dark']` (non-primary) | dark glass: surface `rgb(12 12 13 / 55%)`, text `#fff`, border `rgb(255 255 255 / 80%)`, placeholder opacity 1, control `rgb(255 255 255 / 16%)` + white arrow, authored mic img `filter: brightness(0) invert(1)`, secondary/tertiary submit white with `rgb(255 255 255 / 40%)` outline. `light` (or absent) = defaults |
| `.conversation-canvas-search[data-menu-tone='dark']` | backdrop `rgb(29 29 29 / 70%)` instead of `rgb(255 255 255 / 70%)`; menu pills transparent, `rgb(255 255 255 / 40%)` border, white text; home/back same |
| `.conversation-canvas-search:has(> .conversation-canvas-menu:not([hidden]))` | row `translate: 0 calc(-1 * (lift + menu-lift))`; `::before` full-window frosted backdrop (`100vw x 100vh`, `blur(0.75rem)`); sibling `.conversation-canvas-buttons` `visibility: hidden` |
| `... .conversation-canvas-menu-panel:not([hidden])` open | everything in the row except the menu `visibility: hidden` |
| `.conversation-canvas-search-form:focus-within` | border `var(--color-border-brand)` (#4673db) for primary; non-primary keeps `--conversation-canvas-border` |
| `.conversation-canvas-search-form.has-value` | submit `background #216ac3; color #e6e6e6`; secondary/tertiary: transparent, `#4673db` icon (hover `#cedff4`), secondary border `#4673db` (hover `#216ac3`) |
| `input:focus::placeholder` / `input:not(:placeholder-shown)::placeholder` | slide-in once / static |
| `.conversation-canvas-search-message:empty` | `display: none` |
| `.conversation-canvas-menu-toggle[aria-expanded="true"]` / `:hover` | `background-color: var(--color-bg-default)` (base; note the icon stays white); non-primary: closed `#216ac3`, open `#4e84ff` + close icon |
| `.conversation-canvas-audio[aria-pressed="true"]` | colour `#216ac3`, `outline: 2px solid currentcolor`; `[hidden]` none |
| `.conversation-canvas-nav-toggle[aria-expanded="true"]` | filled `#4e84ff`, white text, chevron `rotate(180deg)` |
| `.conversation-canvas-nav-current`, `.conversation-canvas-nav-open`, `[aria-current]` | `#4e84ff` border / colour; non-root open group filled `#4e84ff` with white text |
| `.conversation-canvas-nav[data-view='root']` / `.conversation-canvas-menu-levels[data-view='root']` | root view pills (padding `0.75rem 2rem`, weight 500); other views transparent items |
| `.conversation-canvas-glow-tapped` | pill glows one cycle below 1200px |
| `.conversation-canvas-title-revealed`, `-title-scroll-reveal`, `-title-scroll-tracked` | word reveal (see C) |
| `.conversation-canvas-buttons > :nth-child(n+6)` | `display: none` (max 5 quick actions) |

### E.4 Layering (z-index) summary

`::before` gradients / `.conversation-canvas-background`: `-1` (block has `isolation: isolate`). Owner Canvas, floating row, dock: `100` (floating row on mobile: `9999`). Site menu: `101`. Menu backdrop (`::before` of the row): `-1`. Search hint message: `1`. Bar glow `::before`: `-1` (non-primary non-dock: `-2`), glass `::after`: `-1`. Header Canvas (non-owner): `2`. Overlaying header: `20`. Answers page: fade `main::after` `10`, generating glow `4`, carousel buttons `1`.

---

## Part F. `blocks/conversation-canvas/conversation-canvas.css` verbatim (all 2,146 lines, in its own 13 sections)

Concatenating the code blocks of F.1 to F.13 in order reproduces the file byte-for-byte (except the final newline).

### F.1 Header comment, tokens and block container (lines 1-140)

Resolved: padding `4rem 0.875rem` mobile, `4rem 4rem` tablet, `7.5rem 6.25rem 5rem` desktop (`10rem 6.25rem` for non-primary in main and .secondary); radius 1.25rem (20px); bg #fff; text #0c0c0d; font-size 16px / 18px desktop; line-height 1.6; letter-spacing -0.08px / -0.09px.

```css
/* ==========================================================================
   Conversation Canvas (see README.md)

   Contents
    1. Tokens and block container
    2. Background layers
    3. Intro: icon, eyebrow, title, text, title word reveal
    4. Search bar: row, menu toggle, form, field, mic, submit button
    5. Quick actions: filters, buttons and pills
    6. Site menu (popover and panels)
    7. Floating row (the journey through the page)
    8. Glow (Glow field)
    9. Primary Canvas: the bottom dock, its navigation and menu levels
   10. Bar glass and tone (light / dark background)
   11. Page integration (header, sections, Universal Editor)
   12. Devices (the design system's width ranges): mobile below 600px, tablet 600px to 1199px, desktop from 1200px
   13. Reduced motion

   The Canvas keeps its own look on the design system stylesheet (KB-D-093): its text size, the
   Figma sizes of the bar and pills and the colours below, read from the global primitives (they
   don't change inside dark sections, the semantic tokens do).
   ========================================================================== */

/* ==========================================================================
   1. Tokens and block container
   ========================================================================== */

.conversation-canvas {
  /* the page gutter (Figma "Page gutter by breakpoint", KB-D-077): 14px below 600px, 64px from
     600px, 100px from 1200px; the Canvas's side padding and the search bars' screen margin */
  --conversation-canvas-gutter: 0.875rem;

  /* the Canvas's own text size (16px, 18px from 1200px): it doesn't follow the global body text of
     the design system stylesheet (14px, styles/styles.css) */
  --conversation-canvas-text-size: 1rem;

  /* the search bar's controls (floating prompt bar, light background; the dark ones: section 10):
     the submit button's surface and arrow while nothing is typed */
  --conversation-canvas-secondary: var(--slate-700);
  --conversation-canvas-control-surface: #e8e8e8;
  --conversation-canvas-control-icon: var(--conversation-canvas-secondary);

  /* the search bar's light glass (the dark one: section 10) */
  --conversation-canvas-surface: rgb(255 255 255 / 60%);
  --conversation-canvas-text: #0c0c0d;
  --conversation-canvas-border: rgb(12 12 13 / 80%);
  --conversation-canvas-outline: #494c4d;
  --conversation-canvas-active: #4e84ff;

  /* the quick action pills */
  --conversation-canvas-action-surface: rgb(255 255 255 / 40%);
  --conversation-canvas-action-border: var(--slate-600);
  --conversation-canvas-action-text: var(--slate-900);

  /* the floating row: its distance from the bottom of the screen and its layer */
  --conversation-canvas-float-offset: calc(var(--space-600) + env(safe-area-inset-bottom, 0rem));
  --conversation-canvas-z-floating: 100;

  /* the title's word reveal: each word's duration, the delay between words, how far it slides in
     and how blurred it starts */
  --conversation-canvas-title-reveal-duration: 1.8s;
  --conversation-canvas-title-reveal-stagger: 0.12s;
  --conversation-canvas-title-reveal-distance: 1rem;
  --conversation-canvas-title-reveal-blur: 0.25rem;

  /* Glow, Twin comets (default): 4.5s, even taper, long blue-to-yellow glow, standard ease; the
     other variants: section 8 */
  --conversation-canvas-glow-blue: rgb(0 118 223 / 30%);
  --conversation-canvas-glow-yellow: rgb(245 166 35 / 30%);
  --conversation-canvas-glow-duration: 4.5s;
  --conversation-canvas-glow-ease: cubic-bezier(0.4, 0, 0.2, 1);
  --conversation-canvas-glow-blur: 0.875rem;
  --conversation-canvas-glow-spread: 0.625rem;
  --conversation-canvas-glow-opacity: 1;
  --conversation-canvas-glow-comets:
    transparent 0deg,
    var(--conversation-canvas-glow-yellow) 60deg,
    var(--conversation-canvas-glow-blue) 115deg,
    transparent 125deg,
    transparent 180deg,
    var(--conversation-canvas-glow-yellow) 240deg,
    var(--conversation-canvas-glow-blue) 295deg,
    transparent 305deg;
  --conversation-canvas-glow-animation: conversation-canvas-glow-turn var(--conversation-canvas-glow-duration) var(--conversation-canvas-glow-ease) infinite;

  position: relative;
  isolation: isolate;
  box-sizing: border-box;
  border-radius: 1.25rem;
  padding: var(--space-1600) var(--conversation-canvas-gutter);
  background-color: var(--color-bg-default);
  color: var(--color-text-default);
  font-size: var(--conversation-canvas-text-size);
  line-height: 1.6;
  letter-spacing: calc(-0.005 * var(--conversation-canvas-text-size));
  text-align: center;
}

.conversation-canvas:not(.primary) {
  --conversation-canvas-float-offset: calc(1.25rem + env(safe-area-inset-bottom, 0rem));
}

@media (width >= 600px) {
  .conversation-canvas {
    --conversation-canvas-gutter: 4rem;
  }
}

/*
 * the title on tablet (600 to 1199px): the design's tablet Display 1 (80px) across the whole range
 * (the global token is 52px up to 640px and 96px from 1024px, on the site's other breakpoints),
 * smaller only where a line of the two-line title ("future together", 7.1 times the size wide)
 * wouldn't fit the room between the gutters (--conversation-canvas-title-room; the footer's
 * gutter in the footer, footer.css)
 */
@media (600px <= width < 1200px) {
  .conversation-canvas {
    --conversation-canvas-title-room: calc(100vw - 2 * var(--conversation-canvas-gutter));
    --display-1-size: min(5rem, calc(var(--conversation-canvas-title-room) / 7.4));
    --display-1-spacing: calc(var(--display-letter-spacing-1) * var(--display-1-size));
  }
}

@media (width >= 1200px) {
  .conversation-canvas {
    --conversation-canvas-text-size: 1.125rem;
    --conversation-canvas-gutter: 6.25rem;

    padding: var(--space-3000) var(--conversation-canvas-gutter) var(--space-2000);
  }

  .conversation-canvas:not(.primary) {
    --conversation-canvas-float-offset: calc(3.25rem + env(safe-area-inset-bottom, 0rem));
  }

  main .conversation-canvas:not(.primary),
  .conversation-canvas.secondary {
    padding: var(--space-4000) var(--conversation-canvas-gutter);
  }
}
```

### F.2 Background layers (lines 141-181)

```css

/* ==========================================================================
   2. Background layers: the soft gradients, or an authored background image
   ========================================================================== */

.conversation-canvas::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  background:
    radial-gradient(60% 70% at 15% 110%, rgb(70 115 219 / 22%), transparent 75%),
    radial-gradient(55% 65% at 85% 110%, rgb(232 185 49 / 22%), transparent 75%);
}

.conversation-canvas.secondary::before {
  background:
    radial-gradient(55% 65% at 15% 90%, rgb(232 185 49 / 25%), transparent 75%),
    radial-gradient(60% 70% at 80% 95%, rgb(70 115 219 / 25%), transparent 75%);
}

.conversation-canvas.conversation-canvas-has-background::before {
  display: none;
}

.conversation-canvas .conversation-canvas-background {
  position: absolute;
  inset: 0;
  z-index: -1;
  overflow: hidden;
  border-radius: inherit;
}

.conversation-canvas .conversation-canvas-background picture,
.conversation-canvas .conversation-canvas-background img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
```

### F.3 Intro: icon, eyebrow, title, text, title word reveal (lines 182-338)

Resolved: content gap 2.5rem (desktop 5rem), max 80rem; intro gap 4rem (secondary 2.5rem, desktop 5rem); icon 2.5rem; eyebrow 0.75rem/1.1875rem 600 #216ac3 (desktop 1rem/1.625rem); default title colour #1e2222, 400, line-height 1.1, size 52px (<600) / min(80px, (100vw-128px)/7.4) (600-1199) / 96px (>=1200), letter-spacing -0.04em-equivalent of that size; text max 50.75rem 1rem/1.625rem 500.

```css

/* ==========================================================================
   3. Intro: icon, eyebrow, title, text, title word reveal
   ========================================================================== */

.conversation-canvas .conversation-canvas-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1000);
  width: 100%;
  max-width: 80rem;
  margin: 0 auto;
}

.conversation-canvas .conversation-canvas-intro {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4rem;
  width: 100%;
  max-width: 100%;
}

.conversation-canvas.secondary .conversation-canvas-intro {
  gap: var(--space-1000);
}

.conversation-canvas .conversation-canvas-icon img {
  display: block;
  width: var(--icon-size-l);
  height: var(--icon-size-l);
  object-fit: contain;
}

.conversation-canvas .conversation-canvas-eyebrow {
  margin: 0;
  color: var(--color-text-brand);
  font-size: 0.75rem;
  font-weight: var(--font-weight-semibold);
  line-height: 1.1875rem;
}

/* the Bigger and Medium title sizes (Title size field); the default size: below */
.conversation-canvas .conversation-canvas-title {
  margin: 0;
  color: var(--color-text-default);
  font-size: 2.25rem;
  font-weight: var(--font-weight-medium);
  line-height: 1.2;
  letter-spacing: -0.05rem;
}

.conversation-canvas .conversation-canvas-icon + .conversation-canvas-title,
.conversation-canvas .conversation-canvas-eyebrow + .conversation-canvas-title {
  margin-top: var(--space-600);
}

/* Bigger: 1.2 times the default (the global Display 1, below): 62.4px, 96px from 641px, 115.2px
   from 1024px, with Display 1's line height and letter spacing for that size */
.conversation-canvas.conversation-canvas-title-bigger .conversation-canvas-title {
  --conversation-canvas-title-size: calc(1.2 * var(--display-1-size));

  font-family: var(--heading-font-family);
  font-size: var(--conversation-canvas-title-size);
  font-weight: var(--display-1-weight);
  line-height: var(--display-line-height);
  letter-spacing: calc(var(--display-letter-spacing-1) * var(--conversation-canvas-title-size));
}

.conversation-canvas.conversation-canvas-title-medium .conversation-canvas-title {
  font-size: 1.75rem;
  line-height: 1.4;
  letter-spacing: -0.0438rem;
}

/* the default title: the global Display 1 style (styles/styles.css: 52px, 80px from 641px, 96px
   from 1024px, regular, line height 1.1), on two balanced lines ("Let's build the" / "future
   together"): its width per device in section 12 is wide enough for the second line and too
   narrow for "Let's build the future" (mobile 354px, tablet 580px, desktop 984px) */
.conversation-canvas:not(.conversation-canvas-title-bigger, .conversation-canvas-title-medium) h2.conversation-canvas-title {
  box-sizing: border-box;
  color: var(--palette-neutral-100);
  font-family: var(--heading-font-family);
  font-size: var(--display-1-size);
  font-weight: var(--display-1-weight);
  line-height: var(--display-line-height);
  letter-spacing: var(--display-1-spacing);
  text-align: center;
  text-wrap: balance;
}

.conversation-canvas .conversation-canvas-text {
  max-width: 50.75rem;
  font-size: 1rem;
  font-weight: var(--font-weight-medium);
  line-height: 1.625rem;
  letter-spacing: calc(-0.005 * 1rem);
}

.conversation-canvas .conversation-canvas-text > * {
  margin: 0;
}

.conversation-canvas .conversation-canvas-title + .conversation-canvas-text {
  margin-top: var(--space-600);
}

/* the title's word reveal (conversation-canvas.js revealTitleWords): the words slide in from the
   right out of a blur, one after another */
.conversation-canvas .conversation-canvas-title-word,
.conversation-canvas .conversation-canvas-title-word-text {
  display: inline-block;
}

/* played when the title comes into view (each time it comes back); no fill after the end */
.conversation-canvas .conversation-canvas-title-revealed .conversation-canvas-title-word-text {
  animation: conversation-canvas-title-reveal var(--conversation-canvas-title-reveal-duration) cubic-bezier(0.22, 0.61, 0.36, 1) backwards;
  animation-delay: calc(var(--conversation-canvas-word, 0) * var(--conversation-canvas-title-reveal-stagger));
}

/* waiting to come into view */
.conversation-canvas .conversation-canvas-title-scroll-reveal:not(.conversation-canvas-title-revealed) .conversation-canvas-title-word-text {
  opacity: 0;
}

@keyframes conversation-canvas-title-reveal {
  0% {
    opacity: 0;
    transform: translateX(var(--conversation-canvas-title-reveal-distance));
    filter: blur(var(--conversation-canvas-title-reveal-blur));
  }

  100% {
    opacity: 1;
    transform: translateX(0);
    filter: blur(0);
  }
}

/* where the browser has scroll-driven animations the words follow the scroll as the title comes
   into view, one after another */
@supports (animation-timeline: view()) and (animation-range: cover 0% cover 30%) {
  .conversation-canvas .conversation-canvas-title-scroll-tracked {
    view-timeline-name: --conversation-canvas-title;
    view-timeline-axis: block;
    view-timeline-inset: 0;
  }

  .conversation-canvas .conversation-canvas-title-scroll-tracked .conversation-canvas-title-word {
    animation: conversation-canvas-title-reveal 1s linear both;
    animation-timeline: --conversation-canvas-title;
    animation-range:
      cover calc(var(--conversation-canvas-word-progress) * 18%)
      cover calc(12% + var(--conversation-canvas-word-progress) * 18%);
  }
}
```

### F.4 Search bar: row, menu toggle, form, field, hint, mic, submit, stop (lines 339-688)

Resolved: row height 4.5rem (72px); toggle 3.6875rem (59px) #216ac3 with white 1.25rem menu icon (desktop 1rem), blur 0.8563rem; form 4.5rem high, 2px #303030 border, radius 3.625rem (58px), padding 0.75rem, gap 0.625rem, bg #fff, blur 2.5rem, shadow --shadow-400; focus border #4673db; input 1.875rem high, 16px/140% 500 (300 from 600px), #0c0c0d, placeholder opacity 0.8; mic 2.25rem, padding 0.5rem, icon 1rem #5a5a5a; submit 2.25rem round #e8e8e8 with #5a5a5a 1rem arrow, typed: #216ac3 / #e6e6e6; hint: 1px #a32121 border, radius 1rem, 0.25rem 1rem padding, 0.75rem/1.4, 0.5rem above the bar.

```css

/* ==========================================================================
   4. Search bar: the row (menu toggle and form), the field, the mic and the submit button; the
      sizes per device in section 12
   ========================================================================== */

.conversation-canvas .conversation-canvas-search-slot {
  display: flex;
  justify-content: center;
  width: 100%;
  scroll-margin-bottom: var(--conversation-canvas-float-offset);
}

.conversation-canvas .conversation-canvas-search {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  max-width: 100%;
  height: 4.5rem;
  transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.2s ease;
}

.conversation-canvas .conversation-canvas-search.conversation-canvas-minimized {
  transform: scale(0.94);
  opacity: 0.85;
}

/* the menu toggle: a blue circle with the menu icon (hidden on tablet, and on mobile except in
   the Primary dock) */
.conversation-canvas .conversation-canvas-menu-toggle {
  display: grid;
  flex: none;
  place-items: center;
  width: 3.6875rem;
  height: 3.6875rem;
  min-width: 3.6875rem;
  min-height: 3.6875rem;
  margin: 0;
  border: none;
  border-radius: 1.8438rem;
  padding: 0;
  background-color: var(--brand-400);
  color: var(--white-1000);
  backdrop-filter: blur(0.8563rem);
  cursor: pointer;
  transition: background-color 0.2s, border-color 0.2s, color 0.2s;
}

.conversation-canvas .conversation-canvas-menu-toggle::before {
  content: '';
  width: 1.25rem;
  height: 1.25rem;
  background-color: var(--white-1000);
  mask: url('../../icons/menu.svg') center / contain no-repeat;
}

.conversation-canvas .conversation-canvas-menu-toggle:hover,
.conversation-canvas .conversation-canvas-menu-toggle[aria-expanded="true"] {
  background-color: var(--color-bg-default);
}

.conversation-canvas:not(.primary) .conversation-canvas-search > .conversation-canvas-menu-toggle {
  border-color: var(--color-bg-brand);
  background-color: var(--color-bg-brand);
  color: var(--color-icon-on-brand);
}

/* open: the close icon */
.conversation-canvas:not(.primary) .conversation-canvas-search > .conversation-canvas-menu-toggle[aria-expanded='true'] {
  border-color: var(--conversation-canvas-active);
  background-color: var(--conversation-canvas-active);
  color: var(--color-text-on-brand);
}

.conversation-canvas:not(.primary) .conversation-canvas-search > .conversation-canvas-menu-toggle[aria-expanded='true']::before {
  mask-image: url('../../icons/close.svg');
}

/* the form: the pill holding the field, the mic and the submit button, with a soft shade below it
   (in place and floating, not in the Primary dock) */
.conversation-canvas .conversation-canvas-search-form {
  position: relative;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 0.625rem;
  height: 4.5rem;
  border: 0.125rem solid var(--slate-900);
  border-radius: 3.625rem;
  padding: 0.75rem;
  background-color: var(--white-1000);
  backdrop-filter: blur(2.5rem);
  box-shadow: var(--shadow-400);
  transition: border-color 0.2s;
}

.conversation-canvas .conversation-canvas-search-form:focus-within {
  border-color: var(--color-border-brand);
}

.conversation-canvas .conversation-canvas-search-form input {
  box-sizing: border-box;
  height: 1.875rem;
  margin: 0;
  border: 0;
  padding: 0 0 0 0.5rem;
  background: none;
  color: var(--black-1000);
  font-family: var(--body-font-family);
  font-size: 1rem;
  font-weight: var(--font-weight-medium);
  line-height: 140%;
  letter-spacing: -0.5%;
  outline: none;
}

/* the prompts rotate in the placeholder (conversation-canvas.js, every 3s: the animation's length) */
.conversation-canvas .conversation-canvas-search-form input::placeholder {
  display: inline-block;
  color: var(--black-1000);
  font-size: 1rem;
  font-weight: var(--font-weight-medium);
  opacity: var(--conversation-canvas-placeholder-opacity, 0.8);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  animation: placeholder-slide-up 3s cubic-bezier(0.22, 1, 0.36, 1) infinite;
}

/* in the field its own prompt (Type your question...) slides up into place once, as each rotating
   prompt does (placeholder-slide-up's 0-15%: 0.45s, the same easing), and stays: on entering the
   field and on clearing what was typed; still while the visitor has typed */
.conversation-canvas .conversation-canvas-search-form input:focus::placeholder {
  animation: placeholder-slide-in 0.45s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.conversation-canvas .conversation-canvas-search-form input:not(:placeholder-shown)::placeholder {
  animation: none;
  transform: translateY(0);
  opacity: var(--conversation-canvas-placeholder-opacity, 0.8);
}

@keyframes placeholder-slide-up {
  0% {
    transform: translateY(100%);
    opacity: 0;
  }

  15%, 85% {
    transform: translateY(0);
    opacity: var(--conversation-canvas-placeholder-opacity, 0.8);
  }

  100% {
    transform: translateY(-100%);
    opacity: 0;
  }
}

@keyframes placeholder-slide-in {
  from {
    transform: translateY(100%);
    opacity: 0;
  }

  to {
    transform: translateY(0);
    opacity: var(--conversation-canvas-placeholder-opacity, 0.8);
  }
}

/* the hint for a question that means nothing (conversation-canvas.js): just above the bar, so
   nothing moves; empty (not shown) until needed */
.conversation-canvas .conversation-canvas-search-message {
  position: absolute;
  bottom: calc(100% + var(--space-200));
  left: 50%;
  z-index: 1;
  box-sizing: border-box;
  width: max-content;
  max-width: 100%;
  margin: 0;
  border: var(--border-width-100) solid var(--color-border-error);
  border-radius: 1rem;
  padding: var(--space-100) var(--space-400);
  background-color: var(--color-bg-default);
  color: var(--color-text-error);
  font-size: var(--label-font-size);
  line-height: var(--label-line-height);
  text-align: center;
  translate: -50% 0;
  pointer-events: none;
}

.conversation-canvas .conversation-canvas-search-message:empty {
  display: none;
}

/* the mic: the default icon or an authored image (Search bar audio icon) */
.conversation-canvas .conversation-canvas-audio {
  display: grid;
  flex: none;
  place-items: center;
  box-sizing: border-box;
  width: 2.25rem;
  height: 2.25rem;
  margin: 0;
  border: 0;
  border-radius: var(--radius-full);
  padding: var(--space-200);
  background: none;
  color: var(--conversation-canvas-secondary);
  cursor: pointer;
}

.conversation-canvas .conversation-canvas-audio[aria-pressed="true"] {
  color: var(--color-text-brand);
  outline: var(--border-width-200) solid currentcolor;
}

.conversation-canvas .conversation-canvas-audio[hidden] {
  display: none;
}

.conversation-canvas .conversation-canvas-audio img,
.conversation-canvas .conversation-canvas-audio-default::before {
  width: 1rem;
  height: 1rem;
  background-color: var(--conversation-canvas-secondary);
}

.conversation-canvas .conversation-canvas-audio img {
  display: block;
}

.conversation-canvas .conversation-canvas-audio-default::before {
  content: '';
  mask: url('../../icons/mic.svg') center / contain no-repeat;
}

/* the submit button: the arrow (--conversation-canvas-control-icon) on the control surface, both
   following the bar's tone (section 10), blue once something is typed; its text settings as the global buttons before the design system stylesheet
   (14px, weight 500 on a 22.4px line there), so the icon's box stays the same */
.conversation-canvas .conversation-canvas-search-form button[type='submit'],
.conversation-canvas .conversation-canvas-search-submit {
  display: grid;
  flex: 0 0 2.25rem;
  place-items: center;
  width: 2.25rem;
  height: 2.25rem;
  min-width: 2.25rem;
  min-height: 2.25rem;
  border: 0;
  border-radius: var(--radius-full);
  padding: 0.5rem;
  background-color: var(--conversation-canvas-control-surface);
  color: var(--conversation-canvas-control-icon);
  font-size: 1rem;
  font-weight: var(--font-weight-regular);
  line-height: 1rem;
  letter-spacing: 0.01rem;
  opacity: 1;
  cursor: pointer;
  transition: background-color 0.2s ease, color 0.2s ease;
}

/* Stop: on the answers page only, while an answer is pending it takes the submit button's place
   in the bar (conversation-canvas.js swaps them), a white square on the blue control */
.conversation-canvas .conversation-canvas-search-form .conversation-canvas-search-stop.button.icon-button {
  flex: 0 0 2.25rem;
  width: 2.25rem;
  height: 2.25rem;
  min-height: 0;
  border: 0;
  padding: 0.5rem;
  background-color: var(--brand-400);
  color: var(--white-1000);
}

.conversation-canvas .conversation-canvas-search-form .conversation-canvas-search-stop.button.icon-button::after {
  width: 1rem;
  height: 1rem;
}

/* the arrow (the global icon button's ::after) */
.conversation-canvas .conversation-canvas-search-form button[type='submit']::after {
  width: 1rem;
  height: 1rem;
}

.conversation-canvas .conversation-canvas-search-form.has-value button[type='submit'],
.conversation-canvas .conversation-canvas-search-form.has-value .conversation-canvas-search-submit {
  background-color: var(--brand-400);
  color: var(--grey-200);
}

/* the Secondary and Tertiary submit button types */
.conversation-canvas .conversation-canvas-search-form .conversation-canvas-search-submit:is(.secondary, .tertiary) {
  border: var(--border-width-100) solid transparent;
  background-color: transparent;
  color: var(--color-icon-on-disabled);
}

.conversation-canvas .conversation-canvas-search-form .conversation-canvas-search-submit.secondary {
  border-color: var(--color-border-disabled);
}

.conversation-canvas .conversation-canvas-search-form .conversation-canvas-search-submit.tertiary {
  border: 0;
}

.conversation-canvas .conversation-canvas-search-form.has-value .conversation-canvas-search-submit:is(.secondary, .tertiary) {
  background-color: transparent;
  color: var(--color-icon-brand);
}

.conversation-canvas .conversation-canvas-search-form.has-value .conversation-canvas-search-submit.secondary {
  border-color: var(--color-border-brand);
}

.conversation-canvas .conversation-canvas-search-form.has-value .conversation-canvas-search-submit:is(.secondary, .tertiary):is(:hover, :focus-visible) {
  color: var(--color-icon-brand-secondary);
}

.conversation-canvas .conversation-canvas-search-form.has-value .conversation-canvas-search-submit.secondary:is(:hover, :focus-visible) {
  border-color: var(--color-border-brand-secondary);
}

/* an authored icon image (Search bar button icon) instead of the arrow: the icon on its own, in
   its own colours, as large as the mic (no round control surface, also not the blue one while
   typing); a wide image keeps its shape. Keyboard focus keeps its outline */
.conversation-canvas .conversation-canvas-search-form button.conversation-canvas-search-submit.conversation-canvas-search-submit-image,
.conversation-canvas .conversation-canvas-search-form.has-value button.conversation-canvas-search-submit.conversation-canvas-search-submit-image {
  border-color: transparent;
  padding: 0;
  background-color: transparent;
  box-shadow: none;
}

.conversation-canvas .conversation-canvas-search-form .conversation-canvas-search-submit.conversation-canvas-search-submit-image::after {
  display: none;
}

.conversation-canvas .conversation-canvas-search-submit-image :is(picture, img) {
  display: block;
  width: 1.25rem;
  height: 1.25rem;
  object-fit: contain;
}
```

### F.5 Quick actions: filters, buttons, pills (lines 689-834)

Resolved pill: 3.125rem (50px; desktop 3.3125rem / 53px) high, 1px #767676 border, radius 9999px, padding 0.75rem 2rem, bg rgb(255 255 255 / 40%), text #303030 16px/1.625rem 500 (tablet 14px; desktop line-height 1.8125rem), letter-spacing -0.005em, gap 0.75rem; hover #fff / #000 (+ glow); pill-hover-grey #b2b2b2.

```css

/* ==========================================================================
   5. Quick actions: the filters and the buttons below the bar; in main (not Action buttons) and
      with Action pills they are pills (their sizes per device in section 12)
   ========================================================================== */

.conversation-canvas .conversation-canvas-filters {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--space-300);
  max-width: 56.25rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.conversation-canvas .conversation-canvas-filters:empty {
  display: none;
}

.conversation-canvas .conversation-canvas-buttons {
  box-sizing: border-box;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  width: 100%;
  margin: 0 auto;
  padding: 0;
  list-style: none;
}

.conversation-canvas .conversation-canvas-buttons > li {
  display: inline-flex;
  margin: 0;
  padding: 0;
  list-style: none;
}

/* five quick actions at most */
.conversation-canvas .conversation-canvas-buttons > :nth-child(n+6) {
  display: none;
}

/* shown as buttons (not pills): the text of the former global buttons (16px on a 1rem line), not
   the design system stylesheet's 14px */
.conversation-canvas .conversation-canvas-buttons :is(.button, .link-button) {
  font-size: 1rem;
  line-height: 1rem;
}

.conversation-canvas .conversation-canvas-buttons .button {
  letter-spacing: 0.01rem;
}

.conversation-canvas .conversation-canvas-buttons .link-button {
  letter-spacing: 0.0125rem;
}

/* the Link view with its trailing chevron everywhere, also outside main (the footer's and the
   header's Canvas), as the global link buttons in main (styles/styles.css); pills hide it */
.conversation-canvas .conversation-canvas-buttons a.link-button:any-link {
  display: inline-flex;
  align-items: center;
  gap: var(--space-100);
}

.conversation-canvas .conversation-canvas-buttons a.link-button:any-link::after {
  content: '';
  flex-shrink: 0;
  width: var(--space-400);
  height: var(--space-400);
  background-color: currentcolor;
  mask: url('../../icons/chevron-right.svg') center / contain no-repeat;
}

.conversation-canvas .conversation-canvas-buttons :is(.button, .link-button):is(:hover, :focus-visible) {
  border-color: var(--color-border-default);
  background-color: #fff;
  color: #000;
}

/* the pills: their text, no arrow; the glow paints around them (overflow visible) */
:is(main .conversation-canvas:not(.action-buttons), .conversation-canvas.action-pills) .conversation-canvas-buttons :is(.button, .link-button) {
  position: relative;
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: auto;
  min-width: fit-content;
  height: 3.125rem;
  min-height: 3.125rem;
  overflow: visible;
  border: var(--border-width-100) solid var(--conversation-canvas-action-border) !important;
  border-radius: var(--radius-full);
  padding: 0.75rem 2rem;
  background: var(--conversation-canvas-action-surface) !important;
  color: var(--conversation-canvas-action-text) !important;
  font-family: var(--body-font-family);
  font-size: 1rem;
  font-weight: var(--font-weight-medium);
  line-height: 1.625rem;
  letter-spacing: -0.005em;
  text-decoration: none;
  white-space: nowrap;
  transition: border-color 0.2s, background-color 0.2s, color 0.2s;
}

/* the pills' gap (this selector also outweighs the footer's own gap, footer.css) */
:is(main .conversation-canvas:not(.action-buttons), .conversation-canvas.action-pills) .conversation-canvas-buttons {
  gap: var(--space-300);
}

:is(main .conversation-canvas:not(.action-buttons), .conversation-canvas.action-pills) .conversation-canvas-buttons :is(.button, .link-button)::after {
  content: none;
  display: none;
}

:is(main .conversation-canvas:not(.action-buttons), .conversation-canvas.action-pills) .conversation-canvas-buttons .icon-button > span {
  display: inline;
}

/* hover: white (#fff), not grey */
:is(main .conversation-canvas:not(.action-buttons), .conversation-canvas.action-pills) .conversation-canvas-buttons :is(.button, .link-button):is(:hover, :focus-visible) {
  background-color: var(--white-1000) !important;
  color: #000 !important;
}

/* Pill hover Grey (classes_pillhover pill-hover-grey): the former hover, the pill turns grey
   (border and surface #B2B2B2, black text) on hover and keyboard focus, without the glow (also not
   the tap glow on touch screens); the default (Glow) above is unchanged */
:is(main .conversation-canvas:not(.action-buttons), .conversation-canvas.action-pills).pill-hover-grey .conversation-canvas-buttons :is(.button, .link-button):is(:hover, :focus-visible) {
  border-color: var(--slate-400) !important;
  background-color: var(--slate-400) !important;
  color: var(--black-1000) !important;
}

/* the site menu opens below the bar, where a docked Canvas (the footer's, a section's) has its
   quick actions: they give way while the menu is open (their place is kept, nothing moves), so the
   menu's pills don't lie over them; the floating bar has nothing below it */
.conversation-canvas:has(.conversation-canvas-search > .conversation-canvas-menu:not([hidden])) .conversation-canvas-buttons {
  visibility: hidden;
}
```

### F.6 Site menu (popover and panels) (lines 835-996)

Resolved: menu 2.3125rem (37px) below the row, z 101; backdrop rgb(255 255 255 / 70%) (dark rgb(29 29 29 / 70%)) blur 0.75rem; panel 2.3125rem above the menu, width min(25.5938rem, 100vw - 3rem) (columns: 51.1875rem), max-height 60vh, 2px #e6e6e6 border, radius 1.25rem, padding 1.25rem, bg rgb(255 255 255 / 85%), blur 1.25rem; items gap 1rem 2.5rem, divider 1px rgb(12 12 13 / 20%), padding-bottom 0.75rem; links 0.875rem/1.25rem #0c0c0d, hover #4e84ff; arrow 1.5rem.

```css

/* ==========================================================================
   6. Site menu: the popover the menu toggle opens, its panels (conversation-canvas.js openPanel)
   ========================================================================== */

.conversation-canvas .conversation-canvas-search:has(> .conversation-canvas-menu:not([hidden])) {
  translate: 0 calc(-1 * (var(--conversation-canvas-lift, 0rem) + var(--conversation-canvas-menu-lift, 0rem)));
}

.conversation-canvas .conversation-canvas-menu {
  display: block;
  position: absolute;
  top: calc(100% + 2.3125rem);
  left: 50%;
  z-index: 101;
  box-sizing: border-box;
  width: max-content;
  max-width: calc(100vw - 2 * var(--space-600));
  height: auto;
  margin: 0;
  padding: 0;
  text-align: start;
  transform: translateX(-50%);
}

.conversation-canvas .conversation-canvas-menu[hidden],
.conversation-canvas .conversation-canvas-menu-panel[hidden] {
  display: none;
}

.conversation-canvas .conversation-canvas-menu ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

.conversation-canvas .conversation-canvas-menu-empty {
  color: var(--color-text-secondary);
}

/* while a panel is open only the menu shows in the row */
.conversation-canvas .conversation-canvas-search:has(> .conversation-canvas-menu:not([hidden]) .conversation-canvas-menu-panel:not([hidden])) > :not(.conversation-canvas-menu) {
  visibility: hidden;
}

/* the backdrop behind the open menu: frosted glass over the whole window, the page showing through
   blurred under a veil in the tone of the page behind the bar (data-menu-tone, set as the menu
   opens: canvas-controller.js toneBehind): Figma #FFFFFF 70% on a light page, #1D1D1D 70% on a
   dark one, Background blur 24 (Figma's blur is twice the CSS radius: its CSS is blur(12px)) */
.conversation-canvas .conversation-canvas-search:has(> .conversation-canvas-menu:not([hidden]))::before {
  content: '';
  position: absolute;
  top: var(--conversation-canvas-menu-y, 0);
  left: var(--conversation-canvas-menu-x, 0);
  z-index: -1;
  width: 100vw;
  height: 100vh;
  background-color: rgb(255 255 255 / 70%);
  backdrop-filter: blur(0.75rem);
  pointer-events: none;
}

.conversation-canvas .conversation-canvas-search[data-menu-tone='dark']:has(> .conversation-canvas-menu:not([hidden]))::before {
  background-color: rgb(29 29 29 / 70%);
}

.conversation-canvas .conversation-canvas-menu-panel {
  position: absolute;
  bottom: calc(100% + 2.3125rem);
  left: 50%;
  box-sizing: border-box;
  width: min(25.5938rem, calc(100vw - 2 * var(--space-600)));
  max-height: 60vh;
  overflow: auto;
  border: var(--border-width-200) solid var(--color-border-default);
  border-radius: 1.25rem;
  padding: var(--space-500);
  background-color: rgb(255 255 255 / 85%);
  backdrop-filter: blur(1.25rem);
  transform: translateX(-50%);
}

.conversation-canvas .conversation-canvas-menu-panel:has(.conversation-canvas-menu-columns) {
  width: min(51.1875rem, calc(100vw - 2 * var(--space-600)));
}

/* the panel holds one flat list: a descendant selector, safe in the DA quick edit */
.conversation-canvas .conversation-canvas-menu-panel ul {
  display: grid;
  align-items: start;
  gap: var(--space-400) var(--space-1000);
}

.conversation-canvas .conversation-canvas-menu-panel .conversation-canvas-menu-columns {
  grid-template-rows: repeat(var(--conversation-canvas-menu-rows, 4), auto);
  grid-template-columns: repeat(2, minmax(0, 1fr));
  grid-auto-flow: column;
}

.conversation-canvas .conversation-canvas-menu-panel li {
  display: flex;
  align-items: center;
  gap: var(--space-200);
  border-bottom: var(--border-width-100) solid rgb(12 12 13 / 20%);
  padding-bottom: var(--space-300);
}

.conversation-canvas .conversation-canvas-menu-panel li:last-child {
  border-bottom: 0;
  padding-bottom: 0;
}

.conversation-canvas .conversation-canvas-menu-panel a {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-200);
  min-width: 0;
  color: var(--color-text-default);
  font-size: 0.875rem;
  line-height: 1.25rem;
  letter-spacing: calc(-0.005 * 0.875rem);
  text-decoration: none;
}

.conversation-canvas .conversation-canvas-menu-next {
  display: grid;
  flex: none;
  place-items: center;
  width: var(--icon-size-s);
  height: var(--icon-size-s);
  margin: -0.125rem 0;
  border: 0;
  border-radius: var(--radius-full);
  padding: 0;
  background: none;
  color: var(--color-icon-default);
  cursor: pointer;
}

/* a link without children gets the arrow; a link with children gets the next button */
.conversation-canvas .conversation-canvas-menu-panel a:only-child::after,
.conversation-canvas .conversation-canvas-menu-next::before {
  content: '';
  width: var(--icon-size-s);
  height: var(--icon-size-s);
  background-color: currentcolor;
  mask: url('../../icons/arrow-right.svg') center / contain no-repeat;
}

.conversation-canvas .conversation-canvas-menu-panel a:only-child::after {
  flex: none;
  margin-block: -0.125rem;
}

.conversation-canvas .conversation-canvas-menu-panel a:hover,
.conversation-canvas .conversation-canvas-menu-panel a:focus-visible,
.conversation-canvas .conversation-canvas-menu-panel a[aria-current],
.conversation-canvas .conversation-canvas-menu-next:hover {
  color: var(--conversation-canvas-active);
}
```

### F.7 Floating row (lines 997-1054)

```css

/* ==========================================================================
   7. Floating row: the search row floats at the bottom of the screen between the places it is
      docked (canvas-journey.js decides, canvas-controller.js applies)
   ========================================================================== */

.conversation-canvas.conversation-canvas-owner {
  z-index: var(--conversation-canvas-z-floating);
}

html:has(.conversation-canvas-owner) {
  scroll-padding-bottom: var(--conversation-canvas-obscured, 0);
}

/* centred with its margins, not a transform: the hand-over glide and the fade-in animate the
   transform (canvas-controller.js handOver), so a row that starts or stops floating while one runs
   can't be pushed sideways by half its width (a flash from the side) */
.conversation-canvas .conversation-canvas-search.conversation-canvas-floating {
  position: fixed;
  right: 0;
  bottom: var(--conversation-canvas-float-offset);
  left: 0;
  z-index: var(--conversation-canvas-z-floating);
  width: fit-content;
  max-width: calc(100vw - 2 * var(--conversation-canvas-gutter));
  margin-inline: auto;
  translate: 0 calc(-1 * var(--conversation-canvas-lift, 0rem));
  animation: conversation-canvas-float-in 0.3s ease-out;
}

.conversation-canvas .conversation-canvas-search.conversation-canvas-floating.conversation-canvas-handoff,
.conversation-canvas .conversation-canvas-search.conversation-canvas-floating.conversation-canvas-glide {
  animation: none;
}

.conversation-canvas .conversation-canvas-search.conversation-canvas-floating .conversation-canvas-search-form {
  background-color: rgb(255 255 255 / 90%);
  backdrop-filter: blur(var(--blur-100));
}

/* the row the floating row comes up to: hidden at once (a fade would show two rows), shown again
   at once by the hand-over when the floating row lands on it (canvas-controller.js handOver) */
.conversation-canvas .conversation-canvas-search-slot.conversation-canvas-approaching > .conversation-canvas-search:not(:focus-within) {
  opacity: 0;
  transition: none;
}

@keyframes conversation-canvas-float-in {
  from {
    opacity: 0;
    transform: translateY(var(--space-400));
  }

  to {
    opacity: 1;
    transform: none;
  }
}
```

### F.8 Glow (lines 1055-1272)

Geometry of the bar glow (default): the ::before extends spread + 2*blur = 0.625 + 1.75 = 2.375rem beyond the bar; its 1.75rem transparent border carries the blur's edge; padding 0.5rem (spread - 2px); the content box (= the bar's outline) is masked out (mask-composite: exclude), so the glow never shows through the glass.

```css

/* ==========================================================================
   8. Glow (Glow field, classes_glow): comets travelling round the search bar and the pills,
      #0076DF and #F5A623 at 30%. Desktop: on hover only; tablet and mobile: on click / tap
      (the bar while it has focus, a pill for one cycle: conversation-canvas.js glowOnTap).
      Each variant sets the duration, easing, comets (a conic gradient: transparent, the tail,
      the head), blur, spread and opacity; Twin comets is the default (section 1)
   ========================================================================== */

@property --conversation-canvas-glow-angle {
  syntax: '<angle>';
  inherits: false;
  initial-value: 0deg;
}

/* Long and soft: 6s, very long glow, wide halo, gentle ease */
.conversation-canvas.glow-long-and-soft {
  --conversation-canvas-glow-duration: 6s;
  --conversation-canvas-glow-ease: cubic-bezier(0.45, 0, 0.55, 1);
  --conversation-canvas-glow-blur: 1.5rem;
  --conversation-canvas-glow-spread: 1rem;
  --conversation-canvas-glow-comets:
    transparent 0deg,
    var(--conversation-canvas-glow-yellow) 110deg,
    var(--conversation-canvas-glow-blue) 200deg,
    transparent 215deg;
}

/* Short and Sharp: 4s, shorter glow, tight blur, strong ease */
.conversation-canvas.glow-short-and-sharp {
  --conversation-canvas-glow-duration: 4s;
  --conversation-canvas-glow-ease: cubic-bezier(0.83, 0, 0.17, 1);
  --conversation-canvas-glow-blur: 0.375rem;
  --conversation-canvas-glow-spread: 0.25rem;
  --conversation-canvas-glow-comets:
    transparent 0deg,
    var(--conversation-canvas-glow-yellow) 30deg,
    var(--conversation-canvas-glow-blue) 60deg,
    transparent 64deg;
}

/* Four lobes: 5s, four glows, four eased quarter-turns (conversation-canvas-glow-quarters) */
.conversation-canvas.glow-four-lobes {
  --conversation-canvas-glow-duration: 5s;
  --conversation-canvas-glow-ease: cubic-bezier(0.65, 0, 0.35, 1);
  --conversation-canvas-glow-animation: conversation-canvas-glow-quarters var(--conversation-canvas-glow-duration) var(--conversation-canvas-glow-ease) infinite;
  --conversation-canvas-glow-comets:
    var(--conversation-canvas-glow-blue) 0deg,
    transparent 40deg,
    transparent 50deg,
    var(--conversation-canvas-glow-yellow) 90deg,
    transparent 130deg,
    transparent 140deg,
    var(--conversation-canvas-glow-blue) 180deg,
    transparent 220deg,
    transparent 230deg,
    var(--conversation-canvas-glow-yellow) 270deg,
    transparent 310deg,
    transparent 320deg,
    var(--conversation-canvas-glow-blue) 360deg;
}

/* Fat head comet: 6s, fat front and a long thin tail */
.conversation-canvas.glow-fat-head-comet {
  --conversation-canvas-glow-duration: 6s;
  --conversation-canvas-glow-blur: 1rem;
  --conversation-canvas-glow-spread: 0.75rem;
  --conversation-canvas-glow-comets:
    transparent 0deg,
    rgb(245 166 35 / 10%) 140deg,
    var(--conversation-canvas-glow-yellow) 215deg,
    var(--conversation-canvas-glow-blue) 235deg,
    var(--conversation-canvas-glow-blue) 255deg,
    transparent 268deg;
}

/* Wide halo: 5s, very soft and wide, low opacity */
.conversation-canvas.glow-wide-halo {
  --conversation-canvas-glow-duration: 5s;
  --conversation-canvas-glow-blur: 2.25rem;
  --conversation-canvas-glow-spread: 1.5rem;
  --conversation-canvas-glow-opacity: 0.6;
  --conversation-canvas-glow-comets:
    transparent 0deg,
    var(--conversation-canvas-glow-yellow) 90deg,
    var(--conversation-canvas-glow-blue) 170deg,
    transparent 200deg,
    transparent 360deg;
}

/* Slow breathing: 8s, longest and gentlest (the glow breathes as it turns) */
.conversation-canvas.glow-slow-breathing {
  --conversation-canvas-glow-duration: 8s;
  --conversation-canvas-glow-ease: cubic-bezier(0.37, 0, 0.63, 1);
  --conversation-canvas-glow-animation:
    conversation-canvas-glow-turn var(--conversation-canvas-glow-duration) var(--conversation-canvas-glow-ease) infinite,
    conversation-canvas-glow-breathe calc(var(--conversation-canvas-glow-duration) / 2) ease-in-out infinite;
  --conversation-canvas-glow-blur: 1.25rem;
  --conversation-canvas-glow-spread: 0.875rem;
  --conversation-canvas-glow-comets:
    transparent 0deg,
    var(--conversation-canvas-glow-yellow) 160deg,
    var(--conversation-canvas-glow-blue) 290deg,
    transparent 310deg;
}

/* Blue only: 4.5s, single blue glow */
.conversation-canvas.glow-blue-only {
  --conversation-canvas-glow-comets:
    transparent 0deg,
    var(--conversation-canvas-glow-blue) 120deg,
    transparent 128deg;
}

/* the glow layer, behind the bar's and the pills' own background */
.conversation-canvas .conversation-canvas-search-form::before,
:is(main .conversation-canvas:not(.action-buttons), .conversation-canvas.action-pills) .conversation-canvas-buttons :is(.button, .link-button)::before {
  position: absolute;
  inset: calc(-1 * var(--conversation-canvas-glow-spread));
  z-index: -1;
  border-radius: inherit;
  background: conic-gradient(from var(--conversation-canvas-glow-angle), var(--conversation-canvas-glow-comets));
  filter: blur(var(--conversation-canvas-glow-blur));
  opacity: 0;
  pointer-events: none;
  content: '';
}

/* Pill hover Grey: no glow round the pills */
:is(main .conversation-canvas:not(.action-buttons), .conversation-canvas.action-pills).pill-hover-grey .conversation-canvas-buttons :is(.button, .link-button)::before {
  display: none;
}

/* the search bar's glow only round the bar, never through its glass: the glow layer's middle,
   exactly the bar's outline (its content box: the bar and its 2px border), is masked out.
   It paints where it did (its padding box: the bar and the spread); a transparent border as
   wide as twice the blur leaves room for the blur's soft outer edge */
.conversation-canvas .conversation-canvas-search-form::before {
  --conversation-canvas-glow-room: calc(2 * var(--conversation-canvas-glow-blur));

  inset: calc(-1 * (var(--conversation-canvas-glow-spread) + var(--conversation-canvas-glow-room)));
  border: var(--conversation-canvas-glow-room) solid transparent;
  border-radius: var(--radius-full);
  padding: max(0rem, var(--conversation-canvas-glow-spread) - 0.125rem);
  background-clip: padding-box;
  mask-image: linear-gradient(#000 0 0), linear-gradient(#000 0 0);
  mask-clip: content-box, border-box;
  mask-composite: exclude;
}

@keyframes conversation-canvas-glow-turn {
  to {
    --conversation-canvas-glow-angle: 360deg;
  }
}

/* Four lobes: four quarter-turns, each eased */
@keyframes conversation-canvas-glow-quarters {
  25% {
    --conversation-canvas-glow-angle: 90deg;
  }

  50% {
    --conversation-canvas-glow-angle: 180deg;
  }

  75% {
    --conversation-canvas-glow-angle: 270deg;
  }

  100% {
    --conversation-canvas-glow-angle: 360deg;
  }
}

/* Slow breathing: the glow fades in and out as it turns */
@keyframes conversation-canvas-glow-breathe {
  0%,
  100% {
    opacity: calc(0.45 * var(--conversation-canvas-glow-opacity));
  }

  50% {
    opacity: var(--conversation-canvas-glow-opacity);
  }
}

/* desktop: on hover only (Search bar state Default; the Focused state glows on focus, below) */
@media (width >= 1200px) and (hover: hover) {
  .conversation-canvas:not(.search-focus-glow) .conversation-canvas-search-form:hover::before,
  :is(main .conversation-canvas:not(.action-buttons), .conversation-canvas.action-pills) .conversation-canvas-buttons :is(.button, .link-button):hover::before {
    opacity: var(--conversation-canvas-glow-opacity);
    transition: opacity 0.3s ease;
    animation: var(--conversation-canvas-glow-animation);
  }
}

/* tablet and mobile: on click (the bar while it has focus) or tap (a pill, one cycle) */
@media (width < 1200px) {
  .conversation-canvas .conversation-canvas-search-form:focus-within::before,
  :is(main .conversation-canvas:not(.action-buttons), .conversation-canvas.action-pills) .conversation-canvas-buttons .conversation-canvas-glow-tapped::before {
    opacity: var(--conversation-canvas-glow-opacity);
    transition: opacity 0.3s ease;
    animation: var(--conversation-canvas-glow-animation);
  }
}

/* Search bar state "Focused state with glow animation": only the field (no mic, no search icon;
   Enter searches), glowing while it has the focus (a click or tap) on every screen */
.conversation-canvas.search-focus-glow .conversation-canvas-search-form :is(.conversation-canvas-audio, .conversation-canvas-search-submit) {
  display: none;
}

.conversation-canvas.search-focus-glow .conversation-canvas-search-form:focus-within::before {
  opacity: var(--conversation-canvas-glow-opacity);
  transition: opacity 0.3s ease;
  animation: var(--conversation-canvas-glow-animation);
}
```

### F.9 Primary Canvas: dock, navigation, menu levels, dark background, text links (lines 1273-1715)

Resolved dock: fixed bottom, z 100, padding 1rem 1.5rem float-offset (below 1200: 0.75rem 0.75rem float-offset, gap 1rem; from 1200: 5rem 1.5rem float-offset, gap 2.3125rem), bg linear-gradient(0deg, #fff 55%, rgb(255 255 255 / 0%) 100%); dock form border #e6e6e6, padding 0.5rem 0.75rem 0.5rem 1.25rem, bg #fff6, blur 0.25rem, no shadow; toggle 3rem. Nav item: min-h 3rem, 1px #e6e6e6, radius 9999px, padding 0.5rem 1.5rem (root 0.75rem 2rem, 500), 1.125rem/1.8125rem 400, ls -0.0056rem. Home/back 3rem round, icon 1.125rem. Nav panel min(100%, 26.25rem) (wide 51rem), 2px #e6e6e6, radius 1.25rem, padding 0.75rem 2rem, bg rgb(255 255 255 / 40%), blur 1.25rem.

```css

/* ==========================================================================
   9. Primary Canvas: no box of its own, the search bar and the navigation in a dock at the bottom
       of the screen (conversation-canvas.js)
   ========================================================================== */

.conversation-canvas.primary {
  border-radius: 0;
  padding: 0;
  background: none;
}

.conversation-canvas.primary::before {
  display: none;
}

.conversation-canvas-wrapper:has(> .conversation-canvas.primary) {
  display: contents;
}

main > .section:has(> .conversation-canvas-wrapper:only-child > .conversation-canvas.primary) {
  margin: 0;
  padding: 0;
}

.conversation-canvas .conversation-canvas-dock {
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: var(--conversation-canvas-z-floating);
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: var(--space-400) var(--space-600) var(--conversation-canvas-float-offset);
  background: linear-gradient(0deg, var(--color-bg-default) 55%, rgb(255 255 255 / 0%) 100%);
  opacity: 0;
  pointer-events: none;
  transform: translateY(var(--space-600));
  visibility: hidden;
  transition: opacity 0.3s, transform 0.3s, visibility 0s 0.3s;
}

.conversation-canvas .conversation-canvas-dock.conversation-canvas-floating {
  opacity: 1;
  transform: none;
  translate: 0 calc(-1 * var(--conversation-canvas-lift, 0rem));
  visibility: visible;
  transition: opacity 0.3s, transform 0.3s;
}

.conversation-canvas .conversation-canvas-dock > * {
  pointer-events: auto;
}

.conversation-canvas.primary .conversation-canvas-dock .conversation-canvas-search-form {
  border-color: var(--color-border-default);
  padding: var(--space-200) var(--space-300) var(--space-200) var(--space-500);
  background-color: var(--color-bg-opacity, rgb(255 255 255 / 90%));
  backdrop-filter: blur(var(--blur-100));
  box-shadow: none;
}

.conversation-canvas.primary .conversation-canvas-dock .conversation-canvas-search-form input {
  font-weight: var(--font-weight-light);
}

.conversation-canvas.primary .conversation-canvas-dock .conversation-canvas-search-form input::placeholder {
  color: var(--color-text-default);
}

.conversation-canvas.primary .conversation-canvas-dock .conversation-canvas-menu-toggle {
  display: grid;
  width: 3rem;
  height: 3rem;
}

.conversation-canvas.primary .conversation-canvas-dock .conversation-canvas-nav {
  display: block;
}

.conversation-canvas.primary .conversation-canvas-dock .conversation-canvas-nav[hidden],
.conversation-canvas.primary .conversation-canvas-dock.conversation-canvas-panel-open .conversation-canvas-search {
  display: none;
}

/* the dock's navigation: home and back, the suggestions and the items */
.conversation-canvas .conversation-canvas-nav-home,
.conversation-canvas .conversation-canvas-nav-back {
  box-sizing: border-box;
  display: inline-grid;
  place-items: center;
  width: 3rem;
  height: 3rem;
  margin: 0;
  border: var(--border-width-100) solid var(--color-border-default);
  border-radius: var(--radius-full);
  padding: 0;
  background-color: var(--color-bg-default);
  color: var(--color-text-default);
  cursor: pointer;
  transition: border-color 0.2s, background-color 0.2s, color 0.2s;
}

.conversation-canvas .conversation-canvas-nav-home::before,
.conversation-canvas .conversation-canvas-nav-back::before {
  content: '';
  display: block;
  width: 1.125rem;
  height: 1.125rem;
  background-color: currentcolor;
  mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'/%3E%3Cpolyline points='9 22 9 12 15 12 15 22'/%3E%3C/svg%3E") center / contain no-repeat;
}

.conversation-canvas .conversation-canvas-nav-back::before {
  mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cline x1='19' y1='12' x2='5' y2='12'/%3E%3Cpolyline points='12 19 5 12 12 5'/%3E%3C/svg%3E");
}

.conversation-canvas .conversation-canvas-nav-home:hover,
.conversation-canvas .conversation-canvas-nav-home:focus-visible,
.conversation-canvas .conversation-canvas-nav-back:hover,
.conversation-canvas .conversation-canvas-nav-back:focus-visible {
  border-color: var(--conversation-canvas-active);
  color: var(--conversation-canvas-active);
}

.conversation-canvas .conversation-canvas-nav-suggestion {
  border: var(--border-width-100) dashed var(--color-border-neutral-secondary);
  background-color: var(--color-bg-default);
  color: var(--color-text-default);
  cursor: pointer;
}

.conversation-canvas .conversation-canvas-nav-suggestion:hover {
  border-color: var(--conversation-canvas-active);
  border-style: solid;
  color: var(--conversation-canvas-active);
}

.conversation-canvas .conversation-canvas-nav-list {
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0;
  padding: 0;
  list-style: none;
}

.conversation-canvas .conversation-canvas-nav-item {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  gap: var(--space-200);
  min-height: 3rem;
  margin: 0;
  border: var(--border-width-100) solid var(--color-border-default);
  border-radius: var(--radius-full);
  padding: var(--space-200) var(--space-600);
  background-color: var(--color-bg-default);
  color: var(--color-text-default);
  font-family: var(--body-font-family);
  font-size: 1.125rem;
  font-weight: var(--font-weight-regular);
  line-height: 1.8125rem;
  letter-spacing: -0.0056rem;
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 0.2s, border-color 0.2s, color 0.2s;
}

.conversation-canvas :where(.conversation-canvas-nav[data-view='root']) .conversation-canvas-nav-item {
  padding: var(--space-300) var(--space-800);
  font-weight: var(--font-weight-medium);
}

.conversation-canvas :where(.conversation-canvas-nav:not([data-view='root'])) .conversation-canvas-nav-item {
  border-color: transparent;
  background-color: transparent;
}

.conversation-canvas .conversation-canvas-nav-item:hover,
.conversation-canvas .conversation-canvas-nav-item:focus-visible,
.conversation-canvas .conversation-canvas-nav-current {
  border-color: var(--conversation-canvas-active);
  color: var(--color-text-default);
  text-decoration: none;
}

.conversation-canvas .conversation-canvas-nav-toggle::after {
  content: '';
  width: var(--icon-size-s);
  height: var(--icon-size-s);
  background-color: currentcolor;
  mask: url('../../icons/chevron-down.svg') center / contain no-repeat;
  transition: transform 0.2s;
}

.conversation-canvas .conversation-canvas-nav-toggle[aria-expanded="true"] {
  border-color: var(--conversation-canvas-active);
  background-color: var(--conversation-canvas-active);
  color: var(--color-text-on-brand);
}

.conversation-canvas .conversation-canvas-nav-toggle[aria-expanded="true"]::after {
  transform: rotate(180deg);
}

/* the panel an item opens, above the bar */
.conversation-canvas .conversation-canvas-nav-panel {
  box-sizing: border-box;
  width: min(100%, 26.25rem);
  border: var(--border-width-200) solid var(--color-border-default);
  border-radius: 1.25rem;
  padding: var(--space-300) var(--space-800);
  background-color: rgb(255 255 255 / 40%);
  backdrop-filter: blur(1.25rem);
}

.conversation-canvas .conversation-canvas-dock > .conversation-canvas-nav-panel {
  order: -1;
}

.conversation-canvas.primary .conversation-canvas-dock .conversation-canvas-nav-panel:not([hidden]) {
  display: block;
}

.conversation-canvas .conversation-canvas-nav-panel.conversation-canvas-nav-panel-wide {
  width: min(100%, 51rem);
}

.conversation-canvas .conversation-canvas-nav-panel-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.conversation-canvas .conversation-canvas-nav-panel-wide .conversation-canvas-nav-panel-list {
  column-gap: var(--space-1000);
  columns: 2;
}

.conversation-canvas .conversation-canvas-nav-panel-item {
  break-inside: avoid;
}

.conversation-canvas .conversation-canvas-nav-panel-link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-400);
  border-bottom: var(--border-width-100) solid var(--color-border-neutral-tertiary);
  padding: var(--space-300) 0;
  color: var(--color-text-default);
  font-size: 1rem;
  line-height: 1.375rem;
  text-decoration: none;
}

.conversation-canvas .conversation-canvas-nav-panel-link::after {
  content: '';
  flex: none;
  width: var(--space-400);
  height: var(--space-400);
  background-color: currentcolor;
  mask: url('../../icons/arrow-right.svg') center / contain no-repeat;
}

.conversation-canvas .conversation-canvas-nav-panel-link:hover,
.conversation-canvas .conversation-canvas-nav-panel-link:focus-visible,
.conversation-canvas .conversation-canvas-nav-panel-link[aria-current] {
  color: var(--conversation-canvas-active);
  text-decoration: none;
}

.conversation-canvas .conversation-canvas-nav-panel-column-end .conversation-canvas-nav-panel-link,
.conversation-canvas .conversation-canvas-nav-panel-item:last-child .conversation-canvas-nav-panel-link {
  border-bottom: 0;
}

/* the menu levels: pills, a group with its chevron for an item with children */
.conversation-canvas .conversation-canvas-nav-group {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  min-height: 3rem;
  border-radius: var(--radius-full);
  transition: background-color 0.2s, border-color 0.2s;
}

.conversation-canvas .conversation-canvas-menu-levels {
  --conversation-canvas-pill-border: var(--color-border-neutral-secondary);
  --conversation-canvas-pill-padding: var(--space-800);
  --conversation-canvas-pill-text: var(--color-text-neutral);
}

.conversation-canvas .conversation-canvas-menu-levels:not([data-view='root']) {
  --conversation-canvas-pill-border: var(--color-border-default);
  --conversation-canvas-pill-padding: var(--space-600);
  --conversation-canvas-pill-text: var(--color-text-default);
}

.conversation-canvas .conversation-canvas-menu-levels .conversation-canvas-nav-item,
.conversation-canvas .conversation-canvas-menu-levels .conversation-canvas-nav-group {
  border: var(--border-width-100) solid var(--conversation-canvas-pill-border);
  background-color: var(--conversation-canvas-pill-surface, var(--color-bg-default));
  color: var(--conversation-canvas-pill-text);
}

.conversation-canvas .conversation-canvas-menu-levels :is(li:not(.conversation-canvas-nav-group) > .conversation-canvas-nav-item, .conversation-canvas-nav-group):is(:hover, :focus-within),
.conversation-canvas .conversation-canvas-menu-levels .conversation-canvas-nav-open {
  border-color: var(--conversation-canvas-active);
}

.conversation-canvas .conversation-canvas-menu-levels :where(.conversation-canvas-nav-group) > .conversation-canvas-nav-item {
  min-height: 0;
  border: 0;
  padding-inline-end: var(--space-200);
  background-color: transparent;
}

.conversation-canvas .conversation-canvas-nav-chevron {
  display: inline-grid;
  flex: none;
  place-items: center;
  width: var(--icon-size-s);
  height: var(--icon-size-s);
  margin: 0 var(--conversation-canvas-pill-padding, var(--space-600)) 0 0;
  border: 0;
  border-radius: var(--radius-full);
  padding: 0;
  background: none;
  color: var(--color-icon-default);
  cursor: pointer;
}

.conversation-canvas .conversation-canvas-nav-chevron::before {
  content: '';
  width: 1.25rem;
  height: 1.25rem;
  background-color: currentcolor;
  mask: url('../../icons/chevron-down.svg') center / contain no-repeat;
  transition: transform 0.2s;
}

.conversation-canvas .conversation-canvas-nav-open > .conversation-canvas-nav-chevron::before {
  transform: rotate(180deg);
}

.conversation-canvas .conversation-canvas-menu-levels:not([data-view='root']) .conversation-canvas-nav-open {
  background-color: var(--conversation-canvas-active);
}

.conversation-canvas .conversation-canvas-menu-levels:not([data-view='root']) .conversation-canvas-nav-open > :is(.conversation-canvas-nav-item, .conversation-canvas-nav-chevron) {
  color: var(--color-text-on-brand);
}

/* the menu on a dark page (data-menu-tone dark): the pills and the home / back buttons transparent
   with a translucent white outline, white text and chevrons; hover, focus and the open item as on
   a light page */
.conversation-canvas .conversation-canvas-search[data-menu-tone='dark'] .conversation-canvas-menu-levels {
  --conversation-canvas-pill-border: rgb(255 255 255 / 40%);
  --conversation-canvas-pill-surface: transparent;
  --conversation-canvas-pill-text: var(--white-1000);
}

.conversation-canvas .conversation-canvas-search[data-menu-tone='dark'] .conversation-canvas-menu :is(.conversation-canvas-nav-chevron, .conversation-canvas-menu-empty) {
  color: var(--white-1000);
}

.conversation-canvas .conversation-canvas-search[data-menu-tone='dark'] .conversation-canvas-menu :is(.conversation-canvas-nav-home, .conversation-canvas-nav-back) {
  border-color: rgb(255 255 255 / 40%);
  background-color: transparent;
  color: var(--white-1000);
}

/* a Primary Canvas on a dark background (Background: dark) */
.conversation-canvas.primary.conversation-canvas-bg-dark {
  --conversation-canvas-outline: var(--grey-300);
}

.conversation-canvas.primary.conversation-canvas-bg-dark .conversation-canvas-dock .conversation-canvas-search-form,
.conversation-canvas.primary.conversation-canvas-bg-dark .conversation-canvas-dock .conversation-canvas-menu-toggle {
  border-color: var(--conversation-canvas-outline);
  background-color: var(--black-400);
}

.conversation-canvas.primary.conversation-canvas-bg-dark .conversation-canvas-dock .conversation-canvas-search-form input,
.conversation-canvas.primary.conversation-canvas-bg-dark .conversation-canvas-dock .conversation-canvas-search-form input::placeholder,
.conversation-canvas.primary.conversation-canvas-bg-dark .conversation-canvas-dock .conversation-canvas-audio {
  color: var(--color-text-on-neutral);
}

.conversation-canvas.primary.conversation-canvas-bg-dark .conversation-canvas-nav-item,
.conversation-canvas.primary.conversation-canvas-bg-dark .conversation-canvas-nav-back {
  border-color: var(--grey-200);
  background-color: transparent;
}

.conversation-canvas.primary.conversation-canvas-bg-dark .conversation-canvas-nav-item,
.conversation-canvas.primary.conversation-canvas-bg-dark .conversation-canvas-nav-item:hover,
.conversation-canvas.primary.conversation-canvas-bg-dark .conversation-canvas-nav-item:focus-visible,
.conversation-canvas.primary.conversation-canvas-bg-dark .conversation-canvas-nav-current {
  color: var(--color-text-on-neutral);
}

.conversation-canvas.primary.conversation-canvas-bg-dark .conversation-canvas-nav-item:hover,
.conversation-canvas.primary.conversation-canvas-bg-dark .conversation-canvas-nav-item:focus-visible,
.conversation-canvas.primary.conversation-canvas-bg-dark .conversation-canvas-nav-current {
  border-color: var(--conversation-canvas-active);
}

/* Navigation style Text links (Figma "No Pill", Full menu - No Pill 1734:31279, classes_navstyle
   text-links): the Primary dock's navigation as text items (no border, no surface), the active
   colour and an underline on hover and keyboard focus; the current and the open item stay a
   filled pill in the active colour. On both background styles */
.conversation-canvas.primary.text-links .conversation-canvas-nav .conversation-canvas-nav-item,
.conversation-canvas.primary.text-links .conversation-canvas-nav .conversation-canvas-nav-back {
  min-height: 2.5rem;
  border-color: transparent;
  padding: var(--space-200) var(--space-400);
  background-color: transparent;
}

.conversation-canvas.primary.text-links .conversation-canvas-nav .conversation-canvas-nav-item:not(.conversation-canvas-nav-current, [aria-expanded='true']):is(:hover, :focus-visible) {
  border-color: transparent;
  color: var(--conversation-canvas-active);
  text-decoration: underline;
  text-decoration-thickness: var(--border-width-200);
  text-underline-offset: 0.375rem;
}

.conversation-canvas.primary.text-links .conversation-canvas-nav .conversation-canvas-nav-current,
.conversation-canvas.primary.text-links .conversation-canvas-nav .conversation-canvas-nav-toggle[aria-expanded='true'] {
  border-color: var(--conversation-canvas-active);
  background-color: var(--conversation-canvas-active);
  color: var(--color-text-on-brand);
  text-decoration: none;
}

.conversation-canvas.primary.text-links.conversation-canvas-bg-dark .conversation-canvas-nav .conversation-canvas-nav-item:not(.conversation-canvas-nav-current, [aria-expanded='true']):is(:hover, :focus-visible) {
  color: var(--color-text-on-neutral);
}
```

### F.10 Bar glass and tone (data-background) (lines 1716-1800)

Resolved light glass: border rgb(12 12 13 / 80%), ::after inset -2px, bg rgb(255 255 255 / 60%), blur 1rem. Dark glass: border rgb(255 255 255 / 80%), bg rgb(12 12 13 / 55%), text #fff. Stacking inside the form: glass ::after z -1 in front of glow ::before z -2; the form itself has no stacking context.

```css

/* ==========================================================================
   10. Bar glass and tone: every search bar (not the Primary dock) is frosted glass, a translucent
      surface blurring what is behind it, everywhere (header, floating, section, footer) and at all
      times (also while it glows, on hover and while the visitor types). The glass is its own layer
      (::after) in front of the glow (::before), so the bar has no stacking context of its own and
      the glow stays behind it. Light glass by default; the floating row and the header Canvas row
      on the opening section take the tone of what is behind them (canvas-controller.js
      applyTones, canvas-tone.js: data-background light or dark on the row), dark glass on a dark
      background. The submit button follows the tone while nothing is typed (a light grey control
      with a grey arrow on light, a translucent white control with a white arrow on dark, as a
      Primary Canvas on a dark background), brand blue once something is typed on both
   ========================================================================== */

.conversation-canvas:not(.primary) .conversation-canvas-search[data-background='dark'],
.conversation-canvas.primary.conversation-canvas-bg-dark {
  --conversation-canvas-control-surface: rgb(255 255 255 / 16%);
  --conversation-canvas-control-icon: var(--white-1000);
}

/* the Secondary and Tertiary types (no surface) on a dark background: a white arrow, the Secondary
   outline translucent white */
:is(.conversation-canvas:not(.primary) .conversation-canvas-search[data-background='dark'], .conversation-canvas.primary.conversation-canvas-bg-dark) .conversation-canvas-search-form:not(.has-value) .conversation-canvas-search-submit:is(.secondary, .tertiary) {
  border-color: rgb(255 255 255 / 40%);
  color: var(--white-1000);
}

:is(.conversation-canvas:not(.primary) .conversation-canvas-search[data-background='dark'], .conversation-canvas.primary.conversation-canvas-bg-dark) .conversation-canvas-search-form:not(.has-value) .conversation-canvas-search-submit.tertiary {
  border-color: transparent;
}

.conversation-canvas:not(.primary) .conversation-canvas-search[data-background='dark'] {
  --conversation-canvas-surface: rgb(12 12 13 / 55%);
  --conversation-canvas-text: #fff;
  --conversation-canvas-border: rgb(255 255 255 / 80%);

  /* the water mark in full white (the placeholder rules and their animation read it) */
  --conversation-canvas-placeholder-opacity: 1;
}

.conversation-canvas:not(.primary) .conversation-canvas-search:not(.conversation-canvas-dock) .conversation-canvas-search-form {
  border-color: var(--conversation-canvas-border);
  background-color: transparent;
  backdrop-filter: none;
  transition: width 0.38s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.2s ease;
}

/* the glass: the tone's surface, blurring the page behind it (over the border too) */
.conversation-canvas:not(.primary) .conversation-canvas-search:not(.conversation-canvas-dock) .conversation-canvas-search-form::after {
  position: absolute;
  inset: -0.125rem;
  z-index: -1;
  border-radius: inherit;
  background-color: var(--conversation-canvas-surface);
  backdrop-filter: blur(var(--conversation-canvas-glass-blur, 1rem));
  pointer-events: none;
  content: '';
  transition: background-color 0.2s ease;
}

/* the glow behind the glass */
.conversation-canvas:not(.primary) .conversation-canvas-search:not(.conversation-canvas-dock) .conversation-canvas-search-form::before {
  z-index: -2;
}

/* the border keeps its tone while the visitor is in the field (the glow and the caret show it) */
.conversation-canvas:not(.primary) .conversation-canvas-search:not(.conversation-canvas-dock) .conversation-canvas-search-form:focus-within {
  border-color: var(--conversation-canvas-border);
}

.conversation-canvas:not(.primary) .conversation-canvas-search:not(.conversation-canvas-dock) .conversation-canvas-search-form input,
.conversation-canvas:not(.primary) .conversation-canvas-search:not(.conversation-canvas-dock) .conversation-canvas-search-form input::placeholder,
.conversation-canvas:not(.primary) .conversation-canvas-search:not(.conversation-canvas-dock) .conversation-canvas-audio {
  color: var(--conversation-canvas-text);
  transition: color 0.2s ease;
}

.conversation-canvas:not(.primary) .conversation-canvas-search:not(.conversation-canvas-dock) .conversation-canvas-audio-default::before {
  background-color: var(--conversation-canvas-text);
}

/* an authored mic icon turns white on a dark background */
.conversation-canvas:not(.primary) .conversation-canvas-search[data-background='dark'] .conversation-canvas-audio img {
  filter: brightness(0) invert(1);
}
```

### F.11 Page integration (lines 1801-1823)

```css

/* ==========================================================================
   11. Page integration: the header (no hamburger; its Canvas gives way to the open menu), the
       Hide block option in the header and footer, full-width sections
   ========================================================================== */

header .nav-hamburger,
header .header-hamburger,
header .nav-toggle {
  display: none;
}

header:has(.nav-hamburger button[aria-expanded='true']) .nav-canvas {
  visibility: hidden;
}

html:not(.adobe-ue-edit) :is(header, footer) .conversation-canvas.hideblock {
  display: none;
}

main > .section:not(.fixed-width) .conversation-canvas:not(.primary) {
  border-radius: 0;
}
```

### F.12 Devices (lines 1824-2113)

```css

/* ==========================================================================
   12. Devices (the design system's width ranges): mobile below 600px, tablet 600px to 1199px, desktop from 1200px; the
       Figma sizes of the intro, the search bar and the quick actions
       The ranges meet without a gap (`width < 600px`, `width >= 600px`, `600px <= width < 1200px`,
       `width >= 1200px`): every width, also a fractional one (display scaling, browser zoom), gets
       one device's rules
   ========================================================================== */

/* mobile: the Figma frame (22.125rem, 399px; narrower on smaller phones) */
@media (width < 600px) {
  .conversation-canvas .conversation-canvas-content {
    width: 22.125rem;
    max-width: 100%;
    height: 46.875rem;
  }

  .conversation-canvas .conversation-canvas-intro {
    min-width: min(22.125rem, 100%);
    min-height: 6.625rem;
  }

  .conversation-canvas:not(.conversation-canvas-title-bigger, .conversation-canvas-title-medium) h2.conversation-canvas-title {
    width: 22.125rem;
    max-width: 100%;
    margin: 0;
  }

  .conversation-canvas .conversation-canvas-search {
    gap: 0.75rem;
    width: min(22.125rem, calc(100vw - 2 * var(--conversation-canvas-gutter)));
    min-width: 0;
    max-width: 22.125rem;
    margin: 0 auto;
  }

  .conversation-canvas .conversation-canvas-search.conversation-canvas-floating {
    display: flex;
    z-index: 9999;
    width: min(22.125rem, calc(100vw - 2 * var(--conversation-canvas-gutter)));
    opacity: 1;
    visibility: visible;
  }

  .conversation-canvas .conversation-canvas-search-slot.conversation-canvas-approaching > .conversation-canvas-search.conversation-canvas-floating {
    opacity: 1;
  }

  /* the menu toggle shows only in the Primary dock (section 9) */
  .conversation-canvas .conversation-canvas-menu-toggle {
    display: none;
  }

  .conversation-canvas .conversation-canvas-search-form {
    width: 100%;
    max-width: 18.6875rem;
  }

  /* the field shrinks with the bar; a long prompt ends with an ellipsis */
  .conversation-canvas .conversation-canvas-search-form input {
    flex: 1 1 auto;
    width: 100%;
    min-width: 0;
    max-width: 10.4375rem;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .conversation-canvas .conversation-canvas-buttons {
    align-content: center;
    max-width: 22.125rem;
    min-height: 18.625rem;
  }

  .conversation-canvas .conversation-canvas-buttons > li {
    max-width: 100%;
  }

  /* the pills may wrap their text */
  :is(main .conversation-canvas:not(.action-buttons), .conversation-canvas.action-pills) .conversation-canvas-buttons :is(.button, .link-button) {
    max-width: 100%;
    text-align: center;
    white-space: normal;
  }
}

/* tablet and desktop: the search row of the Figma frame (42.1875rem x 4.5rem) */
@media (width >= 600px) {
  .conversation-canvas .conversation-canvas-search-slot {
    width: 42.1875rem;
    max-width: 100%;
    height: 4.5rem;
  }

  .conversation-canvas .conversation-canvas-search {
    gap: 1.0625rem;
    width: 42.1875rem;
    max-width: 42.1875rem;
  }

  /* the bar on tablet and desktop (Figma 1440): 37.5rem x 4.5rem (at most the gutters' room), the
     field 28.9375rem in the light weight; the mic, the submit button and their icons at their
     base sizes (2.25rem, the icons 1rem) */
  .conversation-canvas .conversation-canvas-search-form {
    width: auto;
    max-width: 37.4375rem;
    height: auto;
    min-height: 4.5rem;
  }

  .conversation-canvas .conversation-canvas-search-form input {
    flex: 0 0 28.9375rem;
    width: 100%;
    max-width: 28.9375rem;
    font-weight: var(--font-weight-light);
  }

  /* the bar's width through the journey (not the Primary dock): the field takes the room the
     icons leave */
  .conversation-canvas:not(.primary) .conversation-canvas-search .conversation-canvas-search-form {
    flex: 0 1 auto;
    width: min(37.5rem, calc(100vw - 2 * var(--conversation-canvas-gutter)));
    max-width: none;
  }

  .conversation-canvas:not(.primary) .conversation-canvas-search .conversation-canvas-search-form input {
    flex: 1 1 auto;
    width: auto;
    min-width: 0;
    max-width: none;
  }
}

/* tablet: no menu toggle; the bar is as wide docked as floating (no shrinking); the bar itself as
   on desktop (tablet and desktop, above) */
@media (600px <= width < 1200px) {
  .conversation-canvas .conversation-canvas-menu-toggle {
    display: none !important;
  }

  .conversation-canvas .conversation-canvas-intro {
    width: 61rem;
    min-height: 9.625rem;
  }

  /* two lines: "Let's build the" / "future together" */
  .conversation-canvas:not(.conversation-canvas-title-bigger, .conversation-canvas-title-medium) h2.conversation-canvas-title {
    width: 100%;
    max-width: 36.25rem;
    margin: 0 auto;
  }

  .conversation-canvas .conversation-canvas-buttons {
    max-width: 61rem;
    min-height: 6.5rem;
  }

  :is(main .conversation-canvas:not(.action-buttons), .conversation-canvas.action-pills) .conversation-canvas-buttons :is(.button, .link-button) {
    font-size: 0.875rem;
  }
}

/*
 * the fifth quick action on a line of its own, centred (the design's four, then one), where four
 * fit on the first line: from 768px (also where all five would fit on one). On narrower tablets
 * the pills wrap by themselves (three and two), so no line is left with a single pill in the
 * middle
 */
@media (768px <= width < 1200px) {
  .conversation-canvas .conversation-canvas-buttons > li:nth-child(5) {
    flex-basis: 100%;
    justify-content: center;
  }
}

/* the Primary dock below 1200px: its navigation scrolls sideways */
@media (width < 1200px) {
  .conversation-canvas .conversation-canvas-dock {
    gap: 1rem;
    padding: var(--space-300) var(--space-300) var(--conversation-canvas-float-offset);
  }

  .conversation-canvas .conversation-canvas-nav-list {
    flex-wrap: nowrap;
    overflow-x: auto;
    max-width: 100vw;
    padding: 0 var(--space-400);
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
  }

  .conversation-canvas .conversation-canvas-nav-list::-webkit-scrollbar {
    display: none;
  }
}

/* the Primary dock from 1200px: its navigation wraps */
@media (width >= 1200px) {
  .conversation-canvas .conversation-canvas-dock {
    gap: 2.3125rem;
    padding: var(--space-2000) var(--space-600) var(--conversation-canvas-float-offset);
  }

  .conversation-canvas .conversation-canvas-nav-list {
    flex-wrap: wrap;
    gap: 0.75rem;
    min-width: 58rem;
    max-width: 80rem;
    min-height: 3.125rem;
  }

  .conversation-canvas.primary.conversation-canvas-bg-dark .conversation-canvas-dock {
    background: linear-gradient(0deg, var(--black-1000) 55%, transparent 100%);
  }

  .conversation-canvas.primary.conversation-canvas-bg-dark .conversation-canvas-dock .conversation-canvas-menu-toggle {
    width: 3rem;
    height: 3rem;
    background-color: transparent;
    color: var(--conversation-canvas-active);
  }
}

/* desktop: the bar a bit narrower while it floats, full width again while the visitor is in it
   (tablet and desktop share its docked size, above); the width eases with the hand-over */
@media (width >= 1200px) {
  .conversation-canvas .conversation-canvas-content {
    gap: 5rem;
  }

  .conversation-canvas .conversation-canvas-intro {
    width: 80rem;
    min-height: 14.375rem;
    gap: 5rem;
  }

  .conversation-canvas .conversation-canvas-eyebrow {
    font-size: 1rem;
    line-height: 1.625rem;
  }

  /* two lines: "Let's build the" / "future together" */
  .conversation-canvas:not(.conversation-canvas-title-bigger, .conversation-canvas-title-medium) h2.conversation-canvas-title {
    width: 100%;
    max-width: 61.5rem;
    min-height: 14.375rem;
    margin: 0 auto;
  }

  .conversation-canvas.conversation-canvas-title-medium .conversation-canvas-title {
    font-size: 2.5rem;
    letter-spacing: -0.0625rem;
  }

  .conversation-canvas .conversation-canvas-menu-toggle::before {
    width: 1rem;
    height: 1rem;
  }

  .conversation-canvas:not(.primary) .conversation-canvas-search.conversation-canvas-floating .conversation-canvas-search-form {
    width: min(33.75rem, calc(100vw - 2 * var(--conversation-canvas-gutter)));
  }

  .conversation-canvas:not(.primary) .conversation-canvas-search.conversation-canvas-floating .conversation-canvas-search-form:focus-within {
    width: min(37.5rem, calc(100vw - 2 * var(--conversation-canvas-gutter)));
  }

  .conversation-canvas .conversation-canvas-buttons {
    align-content: center;
    max-width: 56.25rem;
    min-height: 7rem;
  }

  :is(main .conversation-canvas:not(.action-buttons), .conversation-canvas.action-pills) .conversation-canvas-buttons :is(.button, .link-button) {
    max-width: 100%;
    height: 3.3125rem;
    min-height: 3.3125rem;
    max-height: 3.3125rem;
    line-height: 1.8125rem;
  }

  :is(main .conversation-canvas:not(.action-buttons), .conversation-canvas.action-pills) .conversation-canvas-buttons :is(.button, .link-button) span {
    display: inline;
    width: auto;
    max-width: 100%;
    height: auto;
    line-height: inherit;
  }
}
```

### F.13 Reduced motion (lines 2114-2146)

```css

/* ==========================================================================
   13. Reduced motion: nothing moves; the glow shows, still
   ========================================================================== */

@media (prefers-reduced-motion: reduce) {
  .conversation-canvas .conversation-canvas-title-scroll-tracked .conversation-canvas-title-word,
  .conversation-canvas .conversation-canvas-title-scroll-tracked .conversation-canvas-title-word-text {
    opacity: 1;
    transform: none;
    filter: none;
    animation: none;
  }

  .conversation-canvas .conversation-canvas-search.conversation-canvas-floating,
  .conversation-canvas .conversation-canvas-search-form input::placeholder,
  .conversation-canvas .conversation-canvas-search-form input:focus::placeholder {
    animation: none;
  }

  .conversation-canvas .conversation-canvas-dock,
  .conversation-canvas .conversation-canvas-dock.conversation-canvas-floating,
  .conversation-canvas:not(.primary) .conversation-canvas-search:not(.conversation-canvas-dock) .conversation-canvas-search-form,
  .conversation-canvas:not(.primary) .conversation-canvas-search:not(.conversation-canvas-dock) .conversation-canvas-search-form input,
  .conversation-canvas:not(.primary) .conversation-canvas-search:not(.conversation-canvas-dock) .conversation-canvas-audio {
    transition: none;
  }

  .conversation-canvas .conversation-canvas-search-form::before,
  .conversation-canvas .conversation-canvas-buttons :is(.button, .link-button)::before {
    animation: none !important;
  }
}
```

---

## Part G. Integration CSS in other blocks (verbatim)

### G.1 `blocks/header/header.css` lines 187-285 (Header Canvas)

Resolved: `header .nav-canvas` is absolutely positioned (fixed under `[data-canvas-at-window]`) over the top of the page, height = first section bottom (fallback 100dvh), content pushed to the bottom (`justify-content:flex-end`), `pointer-events:none` except the search row; inner Canvas padding `0 gutter float-offset` (non-primary float offset: 1.25rem / 3.25rem desktop + safe area), transparent, no gradient.

```css
/* ==========================================================================
   Header Canvas (Conversation Canvas layout support)
   ========================================================================== */

header:has(.nav-canvas) {
  height: var(--nav-height);
}

header .nav-canvas {
  position: absolute;
  inset: 0 0 auto;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  box-sizing: border-box;

  /* the header Canvas row rests where it floats, at the bottom of the first screen, so it floats as
     the page scrolls without moving; below the opening section's content when that reaches lower
     (it comes into view after it): canvas-controller.js restOf, never over the hero's content */
  height: var(--conversation-canvas-first-section-bottom, 100dvh);
  pointer-events: none;
}

/* resting at the bottom of the window (canvas-controller.js restOf): pinned to the window while it
   is the row in use (at the top of the page or floating), as the floating row, so it doesn't move
   with the page before it floats; back at its place at the top of the page once another row
   takes over (the footer, a section) */
header[data-canvas-at-window] .nav-canvas {
  position: fixed;
}

header[data-canvas-opener-pending] .nav-canvas {
  /* not shown until its place is known: the page's opening section (the first one that shows
     something, canvas-controller.js) has loaded */
  visibility: hidden;
}

html:not([data-canvas-journey-state]) header .nav-canvas {
  visibility: hidden;
}

header:has(.tcs-header-menu-toggle[aria-expanded='true']) .nav-canvas {
  visibility: hidden;
}

/* the Canvas's page gutter (--conversation-canvas-gutter, conversation-canvas.css) as its side
   padding, as a Canvas in the page and the footer's */
header .nav-canvas .conversation-canvas {
  border-radius: 0;
  padding: 0 var(--conversation-canvas-gutter) var(--conversation-canvas-float-offset);
  background-color: transparent;
}

header .nav-canvas .conversation-canvas-content {
  box-sizing: border-box;
  width: 100% !important;
  max-width: 100% !important;
  height: auto !important;
  padding: 0;
}

header .nav-canvas .conversation-canvas-search {
  pointer-events: auto;
}

header .nav-canvas .conversation-canvas:not(.conversation-canvas-owner) {
  z-index: 2;
}

header .nav-canvas .conversation-canvas::before {
  display: none;
}

/* the header Canvas row is as wide as its bar (the docked and floating widths: conversation-canvas.css;
   tablet and desktop from 641px, the site's breakpoints, KB-D-088) */
@media (width > 640px) {
  header .nav-canvas .conversation-canvas-search {
    width: auto;
    max-width: 100%;
  }
}

:where(html[data-header-overlay='always']) header .nav-wrapper,
:where(html:not([data-header-overlay='never']) body:has(main > .section:first-child .hero:not(.bg-light, .bg-white, .light, .variation-article-case-study))) header .nav-wrapper {
  --header-logo-invert: calc(1 - var(--header-fade-progress));

  /* rgb(), not a token: tcs-header.js reads the bar's computed rgba() alpha (header-theme.js) */
  background-color: rgb(255 255 255 / var(--header-fade-progress));
}

:where(body:has(main > .section:first-child .hero:is(.bg-light, .bg-white, .light))) header .nav-wrapper {
  --header-logo-invert: 0;
}

header .nav-wrapper:has(.tcs-header-menu-toggle[aria-expanded='true']) {
  --header-logo-invert: 0;

  background-color: var(--color-bg-default);
}
```

### G.2 `blocks/footer/footer.css` lines 1-431 (footer and footer Canvas; the flyout variation after line 431 is unrelated to the Canvas)

Resolved: footer bg #fff with two radial glows (`color-mix(in srgb, #216ac3 30%, transparent)` ellipse 45rem x 31.25rem at 25% / 100%+13.75rem; `color-mix(in srgb, #e8b931 30%, transparent)` 42.5rem x 28.75rem at 88% / 100%+9.8125rem; mobile 6% / 130%); `--footer-gutter` 1rem / 1.5rem / 5rem; footer Canvas has no box; footer title = Display 1 #1e2222; footer search row width min(100%, 38.0625rem), from 600px 42.1875rem; footer quick-action buttons (`a.button.secondary`): 2px #494c4e border, pill, padding calc(0.75rem - 1px) 1.5rem, #fff, #0c0c0d, 1rem 500.

```css
/* ==========================================================================
   Footer (see README.md): the footer Canvas (a Conversation Canvas page) above the bottom bar
   (copyright, Privacy & Terms, social links), on the blue and yellow glow of the Figma frames

   Contents
   1. Base: the footer, its page gutter and its layout
   2. The footer Canvas (on top of the Conversation Canvas stylesheet)
   3. The bottom bar
   4. Devices (the design system's width ranges, as the Conversation Canvas): mobile below 600px
      (Figma 399 x 800), tablet 600px to 1199px (1024 x 800), desktop from 1200px (1440 x 1000)
   5. Footer flyout (Variation, block class flyout): the logos, a line, the bar with the country
      or region selector, the copyright and links, the social links

   The footer keeps its own look on the design system stylesheet (KB-D-093): its text size and
   the Figma sizes below.
   ========================================================================== */

/* ==========================================================================
   1. Base: the footer, its page gutter and its layout
   ========================================================================== */

footer *,
footer *::before,
footer *::after {
  box-sizing: border-box;
}

footer {
  /* the footer's own text size (16px, 18px from 1200px): it doesn't follow the global body text of
     the design system stylesheet (14px, styles/styles.css) */
  --footer-text-size: 1rem;
  --footer-text-color: var(--black-1000);

  /* the glow: where the blue and the yellow sit (per device below) */
  --footer-glow-blue-x: 25%;
  --footer-glow-yellow-x: 88%;

  width: 100%;
  background-color: var(--color-bg-default);
  background-image:
    radial-gradient(ellipse 45rem 31.25rem at var(--footer-glow-blue-x) calc(100% + 13.75rem), color-mix(in srgb, var(--color-bg-brand) 30%, transparent), transparent),
    radial-gradient(ellipse 42.5rem 28.75rem at var(--footer-glow-yellow-x) calc(100% + 9.8125rem), color-mix(in srgb, var(--color-bg-warning) 30%, transparent), transparent);
  background-repeat: no-repeat;
  color: var(--footer-text-color);
  font-size: var(--footer-text-size);
  line-height: 1.6;
  letter-spacing: calc(-0.005 * var(--footer-text-size));

  /* no horizontal scrollbar from the glow */
  overflow-x: clip;
}

/* the side padding of the footer's content (and of its Canvas), the design system's LR Padding:
   16px (Space/400) below 600px, 24px (Space/600) from 600px, 80px (Space/2000) from 1200px */
footer > .footer {
  --footer-gutter: var(--space-400);
}

@media (width >= 600px) {
  footer > .footer {
    --footer-gutter: var(--space-600);
  }
}

@media (width >= 1200px) {
  footer {
    --footer-text-size: 1.125rem;
  }

  footer > .footer {
    --footer-gutter: var(--space-2000);
  }
}

/* the content and the bottom bar, the bar pinned to the bottom */
footer > .footer > div {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  width: 100%;
  margin-inline: auto;
}

footer .section > div {
  max-width: none;
  margin: 0;
  padding: 0;
}

footer .footer p {
  margin: 0;
}

/* the wrappers around the footer Canvas grow, so the Canvas fills the footer's height */
footer > .footer > div:has(.footer-canvas) {
  min-height: var(--footer-canvas-min-height);
}

footer > .footer > div > .footer-container:has(.footer-canvas),
footer .footer-container > .footer-wrapper:has(.footer-canvas),
footer .footer-wrapper > .footer:has(.footer-canvas) {
  display: flex;
  flex: 1;
  flex-direction: column;
  width: 100%;
}

footer .footer-wrapper > .footer:has(.footer-canvas) {
  justify-content: space-between;
  height: 54.375rem;
}

/* ==========================================================================
   2. The footer Canvas: no box of its own, centred in the footer (the Conversation Canvas
      stylesheet styles the rest)
   ========================================================================== */

footer .footer-canvas {
  display: flex;
  flex: 1;
  flex-direction: column;
}

footer .footer-canvas .conversation-canvas {
  /* the room for the tablet title (conversation-canvas.css): between the footer's gutters */
  --conversation-canvas-title-room: calc(100vw - 2 * var(--footer-gutter));

  display: flex;
  flex: 1;
  flex-direction: column;
  justify-content: center;
  border-radius: 0;
  padding: 0;
  background: none;
}

footer .footer-canvas .conversation-canvas::before {
  content: none;
}

footer .footer-canvas .conversation-canvas .conversation-canvas-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1600);
}

/* the footer Canvas title: the global Display 1 style, as every Canvas title (styles/styles.css) */
footer .footer-canvas .conversation-canvas .conversation-canvas-title {
  margin-inline: auto;
  color: var(--palette-neutral-100);
  font-size: var(--display-1-size);
  font-weight: var(--display-1-weight);
  line-height: var(--display-line-height);
  letter-spacing: var(--display-1-spacing);
  text-wrap: balance;
  text-align: center;
}

footer .footer-canvas .conversation-canvas .conversation-canvas-search {
  gap: 1.0625rem;
  width: min(100%, 38.0625rem);
  margin-inline: auto;
}

footer .footer-canvas .conversation-canvas .conversation-canvas-search-form {
  flex: 1;
}

/* the quick actions as buttons (pills keep the Canvas's own border, surface and text colour) */
footer .footer-canvas .conversation-canvas a.button.secondary {
  border: 0.125rem solid #494c4e;
  border-radius: var(--radius-full);
  padding: calc(var(--space-300) - 0.0625rem) var(--space-600);
  background-color: var(--color-bg-default);
  color: var(--footer-text-color);
  font-size: 1rem;
  font-weight: var(--font-weight-medium);
  text-decoration: none;
}

/* ==========================================================================
   3. The bottom bar: the copyright at the left, Privacy & Terms and the social links at the right
   ========================================================================== */

footer .footer-bar {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  margin-top: auto;
  color: var(--footer-text-color);
}

/* the copyright and Privacy & Terms: the global Body small style (styles/styles.css: 14px, line
   height 1.4, 1.6 from 641px: the global token); the link keeps the footer's text colour */
footer .footer-copyright {
  flex: none;
  min-height: 1.25rem;
  font-size: var(--body-small-size);
  font-weight: var(--body-small-weight);
  line-height: var(--body-small-line-height);
  letter-spacing: var(--body-small-spacing);
}

footer .footer-links ul {
  display: flex;
  align-items: center;
  margin: 0;
  padding: 0;
  list-style: none;
}

footer .footer-links a:any-link {
  display: block;
  min-width: 6.75rem;
  min-height: 1.25rem;
  color: var(--footer-text-color);
  font-size: var(--body-small-size);
  font-weight: var(--body-small-weight);
  line-height: var(--body-small-line-height);
  letter-spacing: var(--body-small-spacing);
  text-decoration: none;
  white-space: nowrap;
}

footer .footer-links a:hover,
footer .footer-links a:focus-visible {
  text-decoration: underline;
}

footer .footer .footer-social {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-400);
  margin: 0;
  padding: 0;
  list-style: none;
}

footer .footer .footer-social a {
  display: inline-flex;
  align-items: center;
  gap: var(--space-200);
  color: inherit;
}

footer .footer .footer-social .icon,
footer .footer .footer-social img {
  width: 1.5rem;
  height: 1.5rem;
}

/* ==========================================================================
   4. Devices (the design system's width ranges): mobile below 600px, tablet 600px to 1199px, desktop from 1200px
       The ranges meet without a gap (`width < 600px`, `width >= 600px`, `600px <= width < 1200px`,
       `width >= 1200px`): every width, also a fractional one (display scaling, browser zoom), gets
       one device's rules
   ========================================================================== */

/* mobile (Figma 399 x 800), fluid on every phone: the Canvas content keeps its 22.125rem at most,
   centred; the bar spans the footer inside the page gutter, the copyright at the left and
   Privacy & Terms at the right, on a line of their own only where both don't fit */
@media (width < 600px) {
  footer {
    --footer-canvas-min-height: 56.875rem;
    --footer-glow-blue-x: 6%;
    --footer-glow-yellow-x: 130%;
  }

  footer > .footer > div {
    gap: var(--space-1600);
    padding: 3.5rem var(--footer-gutter) var(--space-600);
  }

  footer .footer-canvas {
    width: 100%;
    height: 50.625rem;
  }

  footer .footer-canvas .conversation-canvas .conversation-canvas-title {
    width: 100%;
    max-width: 22.125rem;
    height: auto;
    min-height: 6.625rem;
  }

  footer .footer-canvas .conversation-canvas .conversation-canvas-buttons {
    flex-direction: column;
    max-width: 22.125rem;
  }

  footer .footer-canvas .conversation-canvas a.button.secondary {
    line-height: 160%;
    letter-spacing: -0.5%;
  }

  footer .footer-bar {
    flex-wrap: wrap;
    gap: 0.75rem;
    width: 100%;
  }

  footer .footer-copyright {
    min-width: 0;
  }

  footer .footer-links ul {
    flex-wrap: wrap;
    gap: 1rem;
    min-width: 6.75rem;
    min-height: 1.25rem;
  }
}

/* tablet and desktop: the Canvas row and the bar of the Figma frames */
@media (width >= 600px) {
  footer > .footer > div {
    gap: var(--space-2000);
  }

  footer .footer-canvas .conversation-canvas .conversation-canvas-search {
    width: 42.1875rem;
  }

  /* the bar's parts 1rem apart on tablet and desktop */
  footer .footer-canvas .conversation-canvas .conversation-canvas-search-form {
    gap: 1rem;
  }

  footer .footer-bar {
    max-width: 100%;
    margin: 0 auto;
  }
}

/* tablet (Figma 1024 x 800): four quick actions on the first row, the fifth centred below */
@media (600px <= width < 1200px) {
  footer {
    --footer-canvas-min-height: 50rem;
  }

  footer > .footer > div {
    padding: 5rem var(--footer-gutter) 2.5rem;
  }

  footer .footer-canvas .conversation-canvas {
    justify-content: flex-start;
    padding-top: 1rem;
  }

  /* two lines at Display 1 (80px): wide enough for "future together" (520px), too narrow for
     "Let's build the future" (712px), as the page Canvas title on tablet */
  footer .footer-canvas .conversation-canvas .conversation-canvas-title {
    max-width: 36.25rem;
  }

  footer .footer-canvas .conversation-canvas .conversation-canvas-search {
    gap: 1rem;
  }

  footer .footer-canvas .conversation-canvas .conversation-canvas-buttons {
    gap: 0.75rem 0.5rem;
  }

  footer .footer-canvas .conversation-canvas a.button.secondary {
    padding: 0.5rem 1rem;
    font-size: 0.875rem;
    line-height: 1.25rem;
  }

  /* the bar: the footer's width inside its gutter (61rem at the Figma frame's 1024px) x 1.25rem;
     the copyright 14.625rem, Privacy & Terms 6.75rem wide */
  footer .footer-bar {
    width: 100%;
    height: 1.25rem;
  }

  footer .footer-copyright {
    min-width: 14.625rem;
  }

  footer .footer-links ul {
    height: 1.25rem;
    gap: 1.5rem;
  }

  footer .footer-links a:any-link {
    width: 6.75rem;
  }
}

/* desktop (Figma 1440 x 1000) */
@media (width >= 1200px) {
  footer {
    --footer-canvas-min-height: 62.5rem;
  }

  footer > .footer > div {
    padding: 7.5rem var(--footer-gutter) 2.5rem;
  }

  footer .footer-canvas .conversation-canvas .conversation-canvas-content {
    gap: var(--space-2000);
  }

  footer .footer-canvas .conversation-canvas .conversation-canvas-title {
    width: 100%;
    max-width: 61.5rem;
    min-height: 14.375rem;
  }

  footer .footer-canvas .conversation-canvas a.button.secondary {
    line-height: 1.125rem;
  }

  /* the bar: 80rem wide, 2.5rem between its parts */
  footer .footer-bar {
    gap: 2.5rem;
    width: 80rem;
    min-height: 1.25rem;
  }

  footer .footer-copyright {
    min-width: 14.625rem;
  }

  footer .footer-links ul {
    gap: 2.5rem;
  }
}
```

### G.3 `templates/home/home.css` (all)

The hero keeps room at its bottom for the header Canvas row: `--home-hero-canvas-space` = 5.25rem (20px offset + 64px row) below 641px, 8.375rem (62px + 72px) from 641px, 7.75rem (52px + 72px) from 1024px, each + safe-area inset, plus the 1.5rem gap. Note the hero breakpoints are 641/1024 while the Canvas offsets switch at 1200.

```css
/* Home template: the first section (usually the hero or a gen carousel) meets the header */
body.home main > .section:first-of-type {
  margin-block-start: 0;
}

body.home main > .section:first-of-type > div {
  padding-block-start: 0;
}

/*
 * The opening hero fills the first screen (Figma home-desktop 229:15426: the 1000px hero is the
 * screen; home-tablet 671:52732: 850px; home-page-mobile 1124:27368: beyond the screen), so the
 * header Conversation Canvas lies on the hero's bottom, which is the bottom of the window, at
 * every width (blocks/header). svh: the screen with the browser bars shown, so the hero doesn't
 * resize when they hide while scrolling. Taller content still grows the hero.
 */
body.home main > .section:first-of-type .hero:not(.variation-article-case-study) {
  /*
   * the space the Canvas row takes at the bottom of the hero: its offset from the bottom of the
   * window and its height (blocks/conversation-canvas: 20px + safe area and 64px mobile, 62px and
   * 72px tablet, 52px and 72px desktop)
   */
  --home-hero-canvas-space: calc(5.25rem + env(safe-area-inset-bottom, 0rem));
  --home-hero-gap: var(--space-600);

  /* the content is centred between the logo bar and the Canvas row, so it never runs under it */
  padding-top: var(--home-hero-gap);
  padding-bottom: calc(var(--home-hero-canvas-space) + var(--home-hero-gap));
}

/*
 * Not in Universal Editor (author markup, edit and preview mode: [data-aue-resource]): its frame
 * can be as high as the page, so a hero as high as the screen would grow with the frame on every
 * resize and its content drift down the page. There the hero keeps its own height (blocks/hero).
 */
body.home main:not(:has([data-aue-resource])) > .section:first-of-type .hero:not(.variation-article-case-study) {
  min-height: calc(100svh - var(--nav-height));
}

/*
 * the logo bar lies over the hero at every width (styles/styles.css: a light one, unless the
 * TCS Header says never; any one when it says always): the hero is the whole screen and its
 * content starts below the logos (Figma: the text centred in the screen)
 */
html[data-header-overlay='always'] body.home main > .section:first-of-type .hero:not(.variation-article-case-study) {
  padding-top: calc(var(--header-height, var(--header-reserved)) + var(--home-hero-gap));
}

html:not([data-header-overlay='never']) body.home main > .section:first-of-type .hero:not(.variation-article-case-study, .bg-dark, .bg-dark-subtle, .bg-black, .bg-charcoal-80, .bg-navy-60, .bg-charcoal-40) {
  padding-top: calc(var(--header-height, var(--header-reserved)) + var(--home-hero-gap));
}

html[data-header-overlay='always'] body.home main:not(:has([data-aue-resource])) > .section:first-of-type .hero:not(.variation-article-case-study) {
  min-height: 100svh;
}

html:not([data-header-overlay='never']) body.home main:not(:has([data-aue-resource])) > .section:first-of-type .hero:not(.variation-article-case-study, .bg-dark, .bg-dark-subtle, .bg-black, .bg-charcoal-80, .bg-navy-60, .bg-charcoal-40) {
  min-height: 100svh;
}

@media (width > 640px) {
  body.home main > .section:first-of-type .hero:not(.variation-article-case-study) {
    --home-hero-canvas-space: calc(8.375rem + env(safe-area-inset-bottom, 0rem));
  }
}

@media (width >= 1024px) {
  body.home main > .section:first-of-type .hero:not(.variation-article-case-study) {
    --home-hero-canvas-space: calc(7.75rem + env(safe-area-inset-bottom, 0rem));
  }
}

/*
 * Short screens (e.g. 320x568, 1280x600): the title one display size smaller (its letter-spacing
 * follows) and tighter gaps, so the content fits above the Canvas row on the first screen
 */
@media (height < 640px) {
  body.home main > .section:first-of-type .hero:not(.variation-article-case-study) {
    --display-font-size-2: var(--display-font-size-3);
    --home-hero-gap: var(--space-400);
    --hero-gap-icon: var(--space-200);
    --hero-gap-eyebrow: var(--space-400);
    --hero-gap-content: var(--space-400);
    --hero-gap-ctas: var(--space-600);
  }
}
```

---

## Part H. `styles/canvas.css` verbatim (the Canvas answers page, `.canvas-page`)

Relation to the block: `.canvas-page .conversation-canvas { --conversation-canvas-surface: var(--white-1000); }` makes the bar opaque white; the placeholder rotation is switched off; `.conversation-canvas-search-note` sits 0.75rem above the bar; the Stop button (block F.4) replaces submit while pending. Generating glow colours resolve to `color-mix(in srgb, #216ac3 82%, transparent)` and `color-mix(in srgb, #e8b931 82%, transparent)`.

```css
/* ==========================================================================
   The Canvas answers page (canvas.html, scripts/canvas/canvas-page.js), after the Canvas
   reference stylesheet, on the site tokens (styles/README.md translates the design names:
   Heading 2 = --heading-font-size-xl, Heading 3 = -l, Heading 4 = -m, Heading 5 = -s, Body small
   = --body-font-size-s, Label = --label-font-size)

   Contents
    1. Page, column and the generating glow
    2. New conversation (in the header) and the note above the bar
    3. A turn: the question, the answer status, the answer (prose)
    4. The actions: related items, thumbs up / down, copy, regenerate
    5. Related website content (sources): the arrow turns diagonal on hover and focus
    6. More from TCS (the support rail of cards)
    7. Where next? (refinements), the starters, error and stopped
    8. Phones (up to 640px)
    9. Reduced motion
   ========================================================================== */

@property --canvas-glow-angle {
  syntax: '<angle>';
  inherits: false;
  initial-value: 0deg;
}

/* ==========================================================================
   1. Page, column and the generating glow
   ========================================================================== */

.canvas-page {
  /* the answer's Body: the Conversation Canvas's own text size (16px, 18px from 900px; the
     design system's Body is 14px), as the bar the visitor types in */
  --canvas-body-size: 1rem;

  min-height: 100dvh;
  background: var(--color-bg-default);
  color: var(--color-text-default);
}

@media (width >= 900px) {
  .canvas-page {
    --canvas-body-size: 1.125rem;
  }
}

/* while an answer is generating: a blue and yellow glow turning round the window's edges */
.canvas-page.canvas-page-generating::after {
  --canvas-glow-blue: color-mix(in srgb, var(--ds-brand-accessible) 82%, transparent);
  --canvas-glow-yellow: color-mix(in srgb, var(--ds-warning-default) 82%, transparent);

  content: '';
  position: fixed;
  inset: 0;
  z-index: 4;
  padding: 2.5rem;
  background: conic-gradient(from var(--canvas-glow-angle, 0deg), var(--canvas-glow-yellow), transparent 78deg, var(--canvas-glow-blue) 180deg, transparent 270deg, var(--canvas-glow-yellow));
  filter: blur(1.5rem);
  opacity: 0.5;
  pointer-events: none;
  mask: linear-gradient(#fff 0 0) content-box exclude, linear-gradient(#fff 0 0);
  animation: canvas-glow-cycle 12s linear infinite;
}

@keyframes canvas-glow-cycle {
  to {
    --canvas-glow-angle: 360deg;
  }
}

/* the conversation section: at least the window's height, so the header Canvas row (which
   rests at the bottom of the opening section, canvas-controller.js) rests at the bottom of the
   window and the footer stays below the answer; clear of the header when it lies over the first
   block (--header-overlay-space), room at the end for the bar */
.canvas-page main > .section {
  box-sizing: border-box;
  min-height: 100dvh;
  padding-block: calc(var(--header-overlay-space, 0rem) + 2.25rem) 12.5rem;
}

/* the column: 700px at most inside the page gutter */
.canvas-conversation {
  box-sizing: border-box;
  width: min(100% - 2 * var(--page-gutter), 43.75rem);
  margin: 0 auto;
}

/* the answer fades out behind the bar: white from the bar down, the text above it softly
   faded (below the header, 20, and its Canvas row) */
.canvas-page main::after {
  content: '';
  position: fixed;
  inset: auto 0 0;
  z-index: 10;
  height: 14rem;
  background: linear-gradient(0deg, var(--color-bg-default) 30%, rgb(255 255 255 / 85%) 55%, rgb(255 255 255 / 0%));
  pointer-events: none;
}

/* the bar is opaque white here (its glass would show the answer through it) */
.canvas-page .conversation-canvas {
  --conversation-canvas-surface: var(--white-1000);
}

/* the icons: a mask in the text colour (canvas-page.js icon) */
.canvas-page .canvas-icon {
  display: inline-block;
  flex: none;
  width: 1.25rem;
  height: 1.25rem;
  background-color: currentcolor;
  mask: var(--canvas-icon) center / contain no-repeat;
}

/* ==========================================================================
   2. New conversation (in the header between the logos) and the note above the bar
   ========================================================================== */

.canvas-page .canvas-new {
  display: inline-flex;
  align-items: center;
  gap: var(--space-200);
  min-height: 2.75rem;
  margin: 0;
  border: 0;
  padding: var(--space-200) var(--space-300);
  background: transparent;
  color: var(--color-text-default);
  font: inherit;
  font-size: var(--body-font-size-s);
  cursor: pointer;
}

.canvas-page header nav .canvas-new {
  position: absolute;
  top: 50%;
  left: 50%;
  z-index: 1;
  translate: -50% -50%;
}

.canvas-page .canvas-new:hover {
  background: var(--color-bg-secondary);
  color: var(--color-text-default);
}

/* the note above the bar (conversation-canvas.js on the answers page) */
.canvas-page .conversation-canvas-search-note {
  position: absolute;
  bottom: calc(100% + var(--space-300));
  left: 50%;
  margin: 0;
  color: var(--color-text-default);
  font-size: var(--body-font-size-s);
  line-height: var(--body-small-line-height);
  white-space: nowrap;
  translate: -50% 0;
  pointer-events: none;
}

/* the bar's one prompt (Ask a follow-up) stays: no rotation animation, and none on entering the
   field (the prompt stays the same) */
.canvas-page .conversation-canvas .conversation-canvas-search-form input::placeholder,
.canvas-page .conversation-canvas .conversation-canvas-search-form input:focus::placeholder {
  animation: none;
}

/* ==========================================================================
   3. A turn: the question, the answer status, the answer (prose)
   ========================================================================== */

.canvas-conversation .canvas-turn {
  margin: 0 0 7rem;
  scroll-margin-top: calc(var(--nav-height, 0rem) + 2.5rem);
}

/* the visitor's question, in quotes, at the right */
.canvas-conversation .canvas-question {
  margin: 0 0 2.5rem;
  font-family: var(--body-font-family);
  font-size: var(--heading-font-size-xl);
  font-style: italic;
  font-weight: var(--font-weight-semibold);
  line-height: var(--heading-line-height-xl);
  letter-spacing: normal;
  text-align: right;
  overflow-wrap: anywhere;
}

.canvas-conversation .canvas-question::before {
  content: '\201C';
}

.canvas-conversation .canvas-question::after {
  content: '\201D';
}

/* the source (Local preview); its icon twinkles while the answer is generating */
.canvas-conversation .canvas-answer-status {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  min-height: 1.25rem;
  margin: 0 0 var(--space-300);
  font-size: var(--label-font-size);
  line-height: var(--label-line-height);
}

.canvas-conversation .canvas-answer-status .canvas-icon {
  width: 1rem;
  height: 1rem;
}

.canvas-conversation .canvas-answer-status-activity {
  transform-origin: center;
  animation: canvas-status-twinkle 1.2s ease-in-out infinite;
}

@keyframes canvas-status-twinkle {
  0%, 100% {
    opacity: 0.55;
    transform: rotate(-8deg) scale(0.88);
  }

  50% {
    opacity: 1;
    transform: rotate(8deg) scale(1);
  }
}

.canvas-conversation .canvas-prose {
  min-width: 0;
  font-family: var(--body-font-family);
  font-size: var(--canvas-body-size);
  font-weight: var(--font-weight-regular);
  line-height: 1.5;
  overflow-wrap: anywhere;
}

/* streaming in: each word fades in once it is reached */
.canvas-conversation .canvas-prose-typing .canvas-word {
  opacity: 0;
}

.canvas-conversation .canvas-prose-typing .canvas-word.canvas-word-shown {
  animation: canvas-word-reveal 0.26s ease-out both;
}

/* a list item's bullet (or number) shows with its first word (canvas-page.js reveal), so the
   list builds up in step with the text, not ahead of it */
.canvas-conversation .canvas-prose-typing li:not(.canvas-item-shown)::marker {
  color: transparent;
}

@keyframes canvas-word-reveal {
  from {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
}

.canvas-conversation .canvas-prose p {
  margin: 0 0 1.25rem;
}

.canvas-conversation .canvas-prose :is(h1, h2, h3, h4) {
  margin: var(--space-600) 0 var(--space-300);
  font-weight: var(--font-weight-medium);
}

.canvas-conversation .canvas-prose h1 {
  font-size: var(--heading-font-size-xl);
  line-height: var(--heading-line-height-xl);
}

.canvas-conversation .canvas-prose h2 {
  font-size: var(--heading-font-size-l);
  line-height: var(--heading-line-height-l);
}

.canvas-conversation .canvas-prose h3 {
  font-size: var(--heading-font-size-m);
  line-height: var(--heading-line-height-m);
}

.canvas-conversation .canvas-prose h4 {
  font-size: var(--heading-font-size-s);
  line-height: var(--heading-line-height-s);
}

.canvas-conversation .canvas-prose strong {
  font-weight: var(--font-weight-semibold);
}

.canvas-conversation .canvas-prose :is(ul, ol) {
  margin: 0 0 1.25rem;
  padding-left: var(--space-600);
}

.canvas-conversation .canvas-prose ul {
  list-style-type: square;
}

.canvas-conversation .canvas-prose li {
  margin-bottom: 0.875rem;
  padding-left: 0.125rem;
}

.canvas-conversation .canvas-prose a {
  color: var(--link-color);
  text-decoration: underline;
  text-underline-offset: 0.1875rem;
}

.canvas-conversation .canvas-prose code {
  font-size: var(--body-font-size-s);
}

/* ==========================================================================
   4. The actions: related items, thumbs up / down (one pill), copy, regenerate
   ========================================================================== */

.canvas-conversation .canvas-answer-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-300);
  margin-top: var(--space-600);
}

.canvas-conversation .canvas-related-toggle,
.canvas-conversation .canvas-feedback,
.canvas-conversation .canvas-icon-button.button.icon-button {
  min-height: 2.5rem;
  margin: 0;
  border: 0;
  border-radius: 1.25rem;
  background: var(--color-bg-secondary);
  color: var(--color-text-default);
}

.canvas-conversation .canvas-related-toggle {
  display: inline-flex;
  align-items: center;
  gap: var(--space-200);
  padding: 0 var(--space-400);
  font: inherit;
  font-size: var(--label-font-size);
  line-height: var(--label-line-height);
  cursor: pointer;
}

.canvas-conversation .canvas-feedback {
  display: inline-flex;
  align-items: center;
  padding: 0;
}

/* the icon buttons (the global icon button): 40px, their icon 20px */
.canvas-conversation :is(.canvas-icon-button, .canvas-feedback-button).button.icon-button {
  display: grid;
  place-items: center;
  width: 2.5rem;
  height: 2.5rem;
  min-height: 0;
  padding: 0;
  cursor: pointer;
}

.canvas-conversation .canvas-feedback-button.button.icon-button {
  border: 0;
  border-radius: 1.25rem;
  background: transparent;
  color: inherit;
}

.canvas-conversation :is(.canvas-icon-button, .canvas-feedback-button).button.icon-button::after {
  width: 1.25rem;
  height: 1.25rem;
}

.canvas-conversation .canvas-icon-button.button.icon-button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.canvas-conversation .canvas-feedback-button[aria-pressed='true'] {
  color: var(--link-color);
}

.canvas-conversation .canvas-icon-button.button.icon-button:hover:not(:disabled),
.canvas-conversation .canvas-related-toggle:hover,
.canvas-conversation .canvas-related-toggle[aria-expanded='true'],
.canvas-conversation .canvas-feedback-button.button.icon-button:hover,
.canvas-conversation .canvas-copy.is-done {
  background: var(--color-bg-secondary-hover);
}

.canvas-conversation .canvas-feedback-button.button.icon-button[aria-pressed='true']:hover {
  color: var(--link-color);
}

/* ==========================================================================
   5. Related website content (sources): links between two lines, each with an arrow in a
      circle; on hover and keyboard focus the row turns grey and its arrow turns diagonal
   ========================================================================== */

.canvas-conversation .canvas-sources {
  margin-top: var(--space-600);
  border-block: var(--border-width-100) solid var(--color-border-default);
  padding: var(--space-800) 0 var(--space-1000);
  font-size: var(--canvas-body-size);
  line-height: 1.5;
}

.canvas-conversation .canvas-sources-title {
  margin: 0 0 var(--space-300);
  font-size: var(--canvas-body-size);
  font-weight: var(--font-weight-medium);
  line-height: 1.5;
}

.canvas-conversation .canvas-sources-list {
  margin: 0;
  padding-left: 1.25rem;
}

.canvas-conversation .canvas-sources-row {
  border-bottom: var(--border-width-100) solid var(--color-border-default);
}

.canvas-conversation .canvas-sources-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-400);
  min-height: 3.75rem;
  padding: var(--space-300) var(--space-400) var(--space-300) var(--space-200);
  color: var(--color-text-default);
  font-size: var(--canvas-body-size);
  font-weight: var(--font-weight-regular);
  line-height: 1.5;
  text-decoration: none;
  transition: background-color 0.2s;
}

.canvas-conversation .canvas-sources-item .canvas-icon {
  box-sizing: border-box;
  width: 2rem;
  height: 2rem;
  border: 0.0938rem solid currentcolor;
  border-radius: var(--radius-full);
  background-color: transparent;
  color: var(--color-text-secondary);
  mask: none;
  transition: color 0.2s, rotate 0.2s;
}

.canvas-conversation .canvas-sources-item .canvas-icon::before {
  content: '';
  display: block;
  width: 100%;
  height: 100%;
  background-color: currentcolor;
  mask: var(--canvas-icon) center / 1rem no-repeat;
}

.canvas-conversation .canvas-sources-item:is(:hover, :focus-visible) {
  background-color: var(--color-bg-secondary);
}

.canvas-conversation .canvas-sources-item:is(:hover, :focus-visible) .canvas-icon {
  border-width: var(--border-width-200);
  color: var(--color-text-default);
  rotate: -45deg;
}

/* ==========================================================================
   6. More from TCS: the support rail of cards (image cards and text cards), rising in when it
      comes into view
   ========================================================================== */

.canvas-conversation .canvas-support {
  margin: 5rem 0 3rem;
}

.canvas-conversation .canvas-section-label,
.canvas-conversation .canvas-empty-title {
  margin: 0 0 var(--space-600);
  color: inherit;
  font-family: var(--body-font-family);
  font-size: var(--heading-font-size-l);
  font-weight: var(--font-weight-medium);
  line-height: var(--heading-line-height-l);
  letter-spacing: calc(var(--heading-letter-spacing-l) * var(--heading-font-size-l));
  text-align: left;
}

/* the carousel: a row of cards scrolling sideways (snapping to the cards), four in view from
   1024px (wider than the column); Previous and Next on the row, on hover and focus */
.canvas-conversation .canvas-carousel {
  position: relative;
}

.canvas-conversation .canvas-support-rail {
  display: grid;
  grid-auto-columns: minmax(15rem, 78%);
  grid-auto-flow: column;
  gap: var(--space-800);
  margin: 0;
  padding: 0 0 var(--space-400);
  overflow-x: auto;
  list-style: none;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
  opacity: 0;
  transform: translateY(1rem);
  transition: opacity 0.6s ease, transform 0.6s ease;
}

.canvas-conversation :is(.canvas-support-visible, .canvas-support:focus-within) .canvas-support-rail {
  opacity: 1;
  transform: translateY(0);
}

.canvas-conversation .canvas-card {
  scroll-snap-align: start;
}

.canvas-conversation .canvas-card-link {
  display: flex;
  flex-direction: column;
  gap: var(--space-300);
  height: 100%;
  color: var(--color-text-default);
  text-decoration: none;
}

.canvas-conversation .canvas-card-media {
  position: relative;
  display: block;
  aspect-ratio: 16 / 9;
  margin-bottom: var(--space-300);
  overflow: hidden;
  border-radius: var(--radius-image, 1rem);
}

.canvas-conversation .canvas-card-media :is(picture, img) {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.canvas-conversation .canvas-card-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  font-size: var(--body-font-size-s);
  line-height: var(--body-small-line-height);
}

.canvas-conversation .canvas-card-meta-part + .canvas-card-meta-part {
  margin-left: var(--space-300);
  border-left: var(--border-width-100) solid currentcolor;
  padding-left: var(--space-300);
}

.canvas-conversation .canvas-card-title {
  display: -webkit-box;
  overflow: hidden;
  font-size: var(--heading-font-size-m);
  font-weight: var(--font-weight-medium);
  line-height: var(--heading-line-height-m);
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
}

.canvas-conversation .canvas-card-description {
  display: -webkit-box;
  overflow: hidden;
  color: var(--color-text-secondary);
  font-size: var(--body-font-size-s);
  line-height: var(--body-small-line-height);
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
}

/* a page without an image of its own: its meta and title on a soft blue panel */
.canvas-conversation .canvas-card-text .canvas-card-link {
  box-sizing: border-box;
  min-height: 16rem;
  border-radius: var(--radius-image, 1rem);
  padding: var(--space-800);
  background: linear-gradient(160deg, #f1f3f6 30%, #dce8fb 100%);
}

.canvas-conversation .canvas-card-text .canvas-card-title {
  font-size: var(--heading-font-size-l);
  font-weight: var(--font-weight-regular);
  line-height: var(--heading-line-height-l);
  -webkit-line-clamp: 4;
}

.canvas-conversation .canvas-card-link:is(:hover, :focus-visible) .canvas-card-title {
  color: var(--link-color);
  text-decoration: underline;
  text-underline-offset: 0.2em;
}

.canvas-conversation .canvas-support-rail::-webkit-scrollbar {
  display: none;
}

/* Previous and Next: round 3.5rem white buttons over the row, the one last clicked blue; shown
   while the mouse is over the carousel or an arrow has keyboard focus, hidden when it leaves
   (always shown on touch screens, which have no hover); each hidden where there is nothing more
   to see */
.canvas-conversation .canvas-carousel-button.button.icon-button {
  position: absolute;
  top: 50%;
  z-index: 1;
  width: 3.5rem;
  height: 3.5rem;
  min-height: 0;
  border: 0;
  padding: 0;
  box-shadow: var(--shadow-400);
  opacity: 0;
  translate: 0 -50%;
  transition: opacity 0.2s, background-color 0.2s;
}

.canvas-conversation .canvas-carousel-button.button.icon-button::after {
  width: 1.5rem;
  height: 1.5rem;
}

.canvas-conversation .canvas-carousel-previous.button.icon-button {
  left: var(--space-400);
  background-color: var(--white-1000);
  color: var(--black-1000);
}

.canvas-conversation .canvas-carousel-next.button.icon-button {
  right: var(--space-400);
  background-color: var(--white-1000);
  color: var(--black-1000);
}

.canvas-conversation .canvas-carousel-button.button.icon-button.is-active {
  background-color: var(--brand-400);
  color: var(--white-1000);
}

.canvas-conversation .canvas-carousel-button[hidden] {
  display: none;
}

.canvas-conversation .canvas-carousel:is(:hover, :has(:focus-visible)) .canvas-carousel-button {
  opacity: 1;
}

@media (hover: none) {
  .canvas-conversation .canvas-carousel-button.button.icon-button {
    opacity: 1;
  }
}

@media (width > 640px) {
  .canvas-conversation .canvas-support-rail {
    grid-auto-columns: minmax(15rem, 42%);
  }
}

@media (width >= 1024px) {
  .canvas-conversation .canvas-carousel {
    width: min(100vw - 2 * var(--page-gutter), 98rem);
    margin-inline: calc(50% - min(50vw - var(--page-gutter), 49rem));
  }

  .canvas-conversation .canvas-support-rail {
    grid-auto-columns: calc((100% - 3 * var(--space-800)) / 4);
  }
}

/* ==========================================================================
   7. Where next? (refinements, at the right), the starters, error and stopped: the design's
      Pill (.tag.tag-filter, styles/styles.css)
   ========================================================================== */

.canvas-conversation .canvas-refinements {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: var(--space-300);
  min-width: 0;
  margin: 0;
  padding: 0;
  list-style: none;
}

.canvas-conversation .canvas-starters {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-300);
  margin: 0;
  padding: 0;
  list-style: none;
}

/* the pill's own surface is a layer (::after) above its glow (::before), both inside the pill
   (isolation), so the glow shows round it and not through it */
.canvas-conversation .canvas-pill.tag-filter {
  position: relative;
  isolation: isolate;
  min-width: 0;
  max-width: 100%;
  background: transparent;
  white-space: normal;
  text-align: left;
  cursor: pointer;
}

.canvas-conversation .canvas-pill.tag-filter::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  background-color: var(--white-1000);
}

/* hover and keyboard focus: the Canvas glow, blue and yellow comets turning round the pill */
.canvas-conversation .canvas-pill.tag-filter::before {
  content: '';
  position: absolute;
  inset: -1rem;
  z-index: -2;
  border-radius: inherit;
  background: conic-gradient(from var(--canvas-glow-angle), transparent 0deg, rgb(245 166 35 / 35%) 60deg, rgb(0 118 223 / 35%) 115deg, transparent 125deg, transparent 180deg, rgb(245 166 35 / 35%) 240deg, rgb(0 118 223 / 35%) 295deg, transparent 305deg);
  filter: blur(1.25rem);
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.3s ease;
}

.canvas-conversation .canvas-pill.tag-filter:is(:hover, :focus-visible):not(:disabled)::before {
  opacity: 1;
  animation: canvas-glow-cycle 4.5s cubic-bezier(0.4, 0, 0.2, 1) infinite;
}

.canvas-conversation .canvas-pill-label {
  overflow-wrap: anywhere;
}

.canvas-conversation .canvas-pill.tag-filter:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.canvas-conversation .canvas-error {
  margin: var(--space-400) 0;
  color: var(--color-text-error);
  font-size: var(--body-font-size-s);
  line-height: var(--body-small-line-height);
}

.canvas-conversation .canvas-stopped {
  margin: var(--space-400) 0;
  font-size: var(--label-font-size);
  line-height: var(--label-line-height);
}

.canvas-conversation .canvas-empty {
  padding-top: 4.375rem;
}

.canvas-conversation .canvas-empty-title {
  margin-bottom: var(--space-800);
  font-size: var(--heading-font-size-xl);
  line-height: var(--heading-line-height-xl);
  letter-spacing: normal;
}

/* keyboard focus on every control of the page */
.canvas-page :is(.canvas-conversation button, .canvas-conversation a, .canvas-new):focus-visible {
  outline: var(--focus-ring-width) solid var(--color-focus);
  outline-offset: var(--focus-ring-offset);
}

/* ==========================================================================
   8. Phones (up to 640px): smaller headings, the New conversation icon only, pills full width
   ========================================================================== */

@media (width <= 640px) {
  .canvas-page main > .section {
    padding-top: calc(var(--header-overlay-space, 0rem) + var(--space-600));
  }

  .canvas-page .canvas-new {
    justify-content: center;
    width: 2.75rem;
    padding: 0;
  }

  .canvas-page .canvas-new-label {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  .canvas-conversation :is(.canvas-question, .canvas-section-label) {
    font-size: var(--heading-font-size-l);
    line-height: var(--heading-line-height-l);
  }

  .canvas-conversation .canvas-question {
    margin-bottom: var(--space-800);
  }

  .canvas-conversation .canvas-prose h1 {
    font-size: var(--heading-font-size-l);
    line-height: var(--heading-line-height-l);
  }

  .canvas-conversation .canvas-prose h2 {
    font-size: var(--heading-font-size-m);
    line-height: var(--heading-line-height-m);
  }

  .canvas-conversation .canvas-prose h3 {
    font-size: var(--heading-font-size-s);
    line-height: var(--heading-line-height-s);
  }

  .canvas-conversation .canvas-prose h4 {
    font-size: var(--canvas-body-size);
    line-height: 1.5;
  }

  .canvas-conversation .canvas-turn {
    margin-bottom: 4.5rem;
    scroll-margin-top: calc(var(--nav-height, 0rem) + var(--space-600));
  }

  .canvas-conversation .canvas-support {
    margin: var(--space-1200) 0 2.25rem;
  }

  .canvas-conversation .canvas-answer-actions {
    gap: var(--space-200);
  }

  .canvas-conversation .canvas-refinements {
    align-items: stretch;
  }

  .canvas-conversation .canvas-refinements .canvas-pill.tag-filter {
    justify-content: flex-start;
  }

  .canvas-conversation .canvas-empty {
    padding-top: var(--space-800);
  }

  .canvas-conversation .canvas-empty-title {
    font-size: var(--heading-font-size-l);
  }
}

/* ==========================================================================
   9. Reduced motion: no glow turning, no twinkle, no word fades, the rail shown at once
   ========================================================================== */

@media (prefers-reduced-motion: reduce) {
  .canvas-conversation .canvas-support-rail {
    opacity: 1;
    transform: none;
    transition: none;
  }

  .canvas-conversation .canvas-answer-status-activity,
  .canvas-conversation .canvas-prose-typing .canvas-word.canvas-word-shown {
    animation: none;
    opacity: 1;
  }

  .canvas-page.canvas-page-generating::after {
    opacity: 0.42;
    animation: none;
  }

  .canvas-conversation .canvas-sources-item .canvas-icon,
  .canvas-conversation .canvas-carousel-button,
  .canvas-conversation .canvas-pill.tag-filter::before {
    transition: none;
  }

  .canvas-conversation .canvas-pill.tag-filter:is(:hover, :focus-visible)::before {
    animation: none;
  }
}
```

---

## Part I. Global rules from `styles/styles.css` the Canvas controls sit on (verbatim)

The search submit (`button.button.icon-button`, arrow via `::after` with `--icon-url`), the Stop button, and the quick actions (`.button`, `.link-button`) inherit these before the Canvas overrides apply. Note `--button-line-height: 1.6`; the global icon-button ::after is `var(--space-500)` (1.25rem), which the Canvas resets to 1rem.

```css
a:focus-visible,
button:focus-visible {
  outline: var(--focus-ring-width) solid var(--color-focus);
  outline-offset: var(--focus-ring-offset);
}

/*
 * buttons (the design's Button: KB-D-086): pill, 3.125rem high, medium 0.875rem / 1.6. Primary is
 * the brand fill (white on #216ac3, 5.4:1; hover #011627), Secondary a light grey fill with a
 * #767676 outline, Tertiary text and arrow. Disabled buttons keep their colours at 48% opacity.
 */
a.button:any-link,
button.button {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-200);
  max-width: 100%;
  min-height: var(--button-height);
  margin: 0;
  border: var(--border-width-100) solid transparent;
  border-radius: var(--radius-full);
  padding: var(--space-300) var(--space-400) var(--space-300) var(--space-600);
  background-color: transparent;
  font-family: var(--body-font-family);
  font-size: var(--button-font-size);
  font-weight: var(--font-weight-medium);
  line-height: var(--button-line-height);
  letter-spacing: 0;
  text-decoration: none;
  cursor: pointer;
  overflow: hidden;
  white-space: nowrap;
  transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease, gap 0.2s ease;
}

/* trailing arrow icon, tinted with the current text color */
a.button:any-link::after,
button.button::after {
  content: '';
  flex-shrink: 0;
  width: var(--icon-size-s);
  height: var(--icon-size-s);
  background-color: currentcolor;
  mask: url('../icons/arrow-right.svg') center / contain no-repeat;
}

a.button[aria-disabled="true"],
button.button[aria-disabled="true"],
button.button:disabled {
  opacity: 0.48;
  cursor: not-allowed;
  pointer-events: none;
}

/* primary: the brand fill */
a.button.primary,
button.button.primary {
  border-color: var(--color-bg-brand);
  background-color: var(--color-bg-brand);
  color: var(--color-text-on-brand);
}

a.button.primary:hover,
a.button.primary:focus-visible,
button.button.primary:hover,
button.button.primary:focus-visible {
  border-color: var(--color-bg-brand-hover);
  background-color: var(--color-bg-brand-hover);
  color: var(--color-text-on-brand);
}

/* secondary: light grey fill, grey outline */
a.button.secondary,
button.button.secondary {
  border-color: var(--color-border-neutral-secondary);
  background-color: var(--color-bg-secondary);
  color: var(--black-1000);
}

a.button.secondary:hover,
a.button.secondary:focus-visible,
button.button.secondary:hover,
button.button.secondary:focus-visible {
  border-color: var(--color-border-neutral-secondary);
  background-color: var(--color-bg-secondary-hover);
  color: var(--black-1000);
}

/* tertiary: text + arrow, no container; the arrow moves in on hover (not for reduced motion) */
a.button.tertiary,
button.button.tertiary {
  border: 0;
  border-radius: 0;
  padding: 0;
  background-color: transparent;
  color: var(--color-text-default);
}

a.button.tertiary:hover,


/*
 * icon buttons: icon-only, the icon a mask that follows the text colour. Secondary is the design's
 * carousel arrow: a white circle with a brand outline and icon (fixed brand 400, so it reads the
 * same inside the dark backgrounds), the subtle brand tint on hover; disabled at 35% opacity.
 */
:is(a:any-link, button).button.icon-button {
  width: var(--icon-button-size);
  height: var(--icon-button-size);
  min-height: 0;
  border-radius: var(--radius-full);
  padding: var(--space-300);
  gap: 0;
}

:is(a, button).button.icon-button > span {
  display: none;
}

:is(a:any-link, button).button.icon-button::after {
  display: block;
  width: var(--space-500);
  height: var(--space-500);
  mask-image: var(--icon-url);
}

:is(a, button).button.icon-button.primary {
  border-color: transparent;
  background-color: var(--color-bg-brand);
  color: var(--color-icon-on-brand);
}

:is(a, button).button.icon-button.primary:hover,
:is(a, button).button.icon-button.primary:focus-visible {
  background-color: var(--color-bg-brand-hover);
  color: var(--color-icon-on-brand);
}

:is(a, button).button.icon-button.secondary {
  border-color: var(--brand-400);
  background-color: var(--white-1000);
  color: var(--brand-400);
}

:is(a, button).button.icon-button.secondary:hover,
:is(a, button).button.icon-button.secondary:focus-visible {
  border-color: var(--brand-400);
  background-color: var(--color-bg-brand-subtle);
  color: var(--brand-400);
}

:is(a, button).button.icon-button.tertiary {
  background-color: transparent;
  color: var(--color-icon-brand);
}

:is(a, button).button.icon-button.tertiary:hover,
:is(a, button).button.icon-button.tertiary:focus-visible {
  color: var(--color-text-brand);
}

/* blue: the brand fill, hover the design's brand hover (Page Header CTA Background Blue) */
.button.blue {
  background-color: var(--color-bg-brand);
  color: var(--color-text-on-brand);
  border-color: var(--color-bg-brand);
}

.button.blue:hover,
.button.blue:focus-visible {
  background-color: var(--color-bg-brand-hover);
  border-color: var(--color-bg-brand-hover);
  color: var(--color-text-on-brand);
}

:is(a, button).button.icon-button[aria-disabled="true"],
button.button.icon-button:disabled {
  opacity: 0.35;


/* link button: standalone text link with trailing chevron */
main a.link-button:any-link {
  display: inline-flex;
  align-items: center;
  gap: var(--space-100);
  font-size: var(--button-font-size);
  font-weight: var(--font-weight-semibold);
  line-height: 1;
  letter-spacing: calc(0.0125 * var(--button-font-size));
  color: var(--color-text-default);
  text-decoration: underline;
  transition: color 0.2s;
}

main a.link-button:any-link::after {
  content: '';
  flex-shrink: 0;
  width: var(--space-400);
  height: var(--space-400);
  background-color: currentcolor;
  mask: url('../icons/chevron-right.svg') center / contain no-repeat;
}

main a.link-button:hover,
main a.link-button:focus-visible {
  color: var(--color-text-brand);
}
```

---

## Part J. Quick reference: computed key sizes per device (non-primary Canvas)

| Item | Mobile (< 600px) | Tablet (600-1199px) | Desktop (>= 1200px) |
|---|---|---|---|
| Gutter | 14px | 64px | 100px |
| Block text | 16px | 16px | 18px |
| Block padding (in `main`) | 64px 14px | 64px 64px | 160px 100px |
| Default title | 52px, ls -2.08px, w 354px | min(80px, (100vw-128px)/7.4), max-w 580px | 96px, ls -3.84px, max-w 984px, min-h 230px |
| Search row | min(354px, 100vw-28px), gap 12px, 72px high | 675px (42.1875rem), gap 17px | 675px, gap 17px |
| Menu toggle | hidden (Primary dock: 48px) | hidden (`!important`) | 59px circle #216ac3 (closed) / #4e84ff (open) |
| Bar (form) | 100% up to 299px, 72px high | min(600px, 100vw-128px), min-h 72px | docked min(600px, 100vw-200px); floating min(540px, ...); floating focused 600px |
| Field | flex, max 167px, ellipsis, 500 | flex, 300 weight | flex, 300 weight |
| Pills | 50px high, may wrap, area min-h 298px, max-w 354px | 50px, 14px text, area max 976px min-h 104px; from 768px the 5th on its own line | 53px high, line-height 29px, area max 900px min-h 112px |
| Float offset (bottom) | 20px + safe area | 20px + safe area | 52px + safe area |
| Floating z-index | 9999 | 100 | 100 |
| Glow trigger | focus / tap | focus / tap | hover (hover-capable devices) |

Primary Canvas float offset is always 24px + safe area; its dock padding is 12px 12px offset below 1200px and 80px 24px offset from 1200px.
