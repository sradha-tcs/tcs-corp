# Gen Carousel: Analysis Report

| | |
|---|---|
| Block | Gen Carousel (`blocks/gen-carousel`) |
| Version analysed | Branch `feature/carousel`, commit `e390c6a` (includes the Testimonial slides; `main` doesn't have them yet) |
| Date | 31 December 2026 |
| Method | Code reading of the block, its model, `scripts/scripts.js`, the shared modules, the styles, the tests and the README. The behaviour was checked earlier in the local preview (standard carousel, Counter with Arrows, Testimonial slides) |

## 1. Summary

The Gen Carousel is a **section container**. Authors add a "Gen Carousel" section and place Hero, Teaser, Video, Cards or Testimonial blocks in it, and each block becomes one slide. It offers:
- three navigation modes (Manual, Auto, Manual and Auto)
- ten arrow navigation styles
- an optional header (title, description and CTA)
- a navy background option
- a desktop "Sticky Scroll Teaser" style, where the page scroll moves through the slides
- the standard Additional tab (anchor, hide, animation, spacing)

The code is well structured:
- **Pure rules** (arrow layout, header reading, scroll maths) are separate modules with unit tests.
- **The DOM code** reads only classes and data attributes, so it never depends on the markup of its slides.
- **Accessibility** follows the WAI-ARIA carousel pattern: region and group roles, a pause control, `inert` hidden slides, and arrow keys only on the controls.

Main risks:
- **Counter colour over light slides:** the counter bar is invisible over light Cards and Video slides (white on white).
- **Unreachable arrow style:** the "Default" overlay style can never be switched on.
- **README out of date:** several statements no longer match the code (section 9).

## 2. Architecture and data flow

```mermaid
graph LR
  A[AEM section<br/>class gen-carousel-section / gen-carousel-sticky-scroll<br/>+ data-* fields] --> B[scripts.js decorateMain<br/>buildCarouselSections]
  B --> C[synthetic div.gen-carousel<br/>classes + data-* + aria-label]
  C --> D[applySectionBlockOptions<br/>container* -> classes]
  C --> E[wrapSectionContent<br/>slide blocks moved inside, decorated]
  E --> F[gen-carousel.js decorate]
  F --> G[gen-carousel-intro.js<br/>header]
  F --> H[gen-carousel-controls.js<br/>arrow layout]
  F --> I[gen-carousel-scroll.js<br/>Sticky Scroll rules]
```

| Step | Where | What happens |
|---|---|---|
| 1 | AEM | The section is delivered with its Style as classes and every other field as `data-*` attributes. AEM never delivers a section's `classes_*`, so the Additional tab uses `container*` names |
| 2 | `scripts.js` `buildCarouselSections` | Finds `.section.gen-carousel-section` / `.section.gen-carousel-sticky-scroll` and creates `div.gen-carousel`. It adds `sticky-scroll`, the navigation class and the arrow style classes (`wiredArrows`), and copies the header fields, the interval and the accessible name |
| 3 | `applySectionBlockOptions` | Every `data-container*` value becomes a class on the carousel (`bg-navy`, `anchor-…`, `motion-…`, `pt-…`); `containerhide=true` becomes `hideblock` |
| 4 | `wrapSectionContent` | Decorates the empty carousel, then moves each block wrapper of the section into it and decorates the block |
| 5 | `gen-carousel.js` | Builds the header, slides, stage, controls and the Sticky Scroll runway, and wires up behaviour |

Files:

| File | Lines | Role |
|---|---|---|
| `gen-carousel.js` | 564 | Decoration and behaviour |
| `gen-carousel-controls.js` | 90 | Arrow styles and layout rules (pure) |
| `gen-carousel-intro.js` | 65 | Header rules (pure) |
| `gen-carousel-scroll.js` | 71 | Sticky Scroll rules (pure) |
| `gen-carousel.css` | 681 | Styles |
| `_gen-carousel.json` | 944 | Definition, model, filter |
| `README.md` | 830 | Documentation (partly generated) |
| `test/gen-carousel/*.test.mjs` | 266 | 4 unit-test files |

## 3. Authoring model

Definition: title "Gen Carousel", resource type `core/franklin/components/section/v1/section`. The template stores `style: gen-carousel-section`, `carouselNavigation: manual`, `arrowNavigationStyle: default` and `carouselInterval: 5`. It is offered in the `main` filter. Allowed children: `hero`, `teaser`, `video`, `cards`, `testimonial`.

| Tab | Field | Property | Type | Default | Options / rule |
|---|---|---|---|---|---|
| Content | Title | `title` | text | | Header heading |
| Content | Heading type | `headingLevel` | select | h2 | H1–H6 |
| Content | Description | `description` | richtext | | Rebuilt with formatting tags only |
| Content | CTA link | `ctaLink` | aem-content | | Safe URLs only |
| Content | CTA text | `ctaLabel` | text | | Fallback "View all" |
| Content | CTA style | `ctaStyle` | select | text-link | Text link, Primary button, Secondary button |
| Content | Style | `style` | select | gen-carousel-section | Default, Sticky Scroll Teaser (`gen-carousel-sticky-scroll`) |
| Content | Navigation | `carouselNavigation` | select | manual | Manual, Auto, Manual and Auto |
| Content | Arrow navigation style | `arrowNavigationStyle` | select | default | 10 options (section 4); hidden when Navigation is Auto |
| Content | Accessible name | `carouselAriaLabel` | text | | Region name (default "Carousel") |
| Content | Autoplay interval (seconds) | `carouselInterval` | number | 5 | 2–30; hidden when Navigation is Manual |
| Content | BG Color | `containerBgColor` | select | "" | Default, Navy (`bg-navy`) |
| Additional | Anchor ID, Hide block, Animation Type, Motion Speed, Animation Trigger, Padding ×4, Margin ×4 | `container*` | | | Standard set |

The names `headingLevel` and `ctaLabel` are used because names ending in Type or Text collapse into another field (AEM delivery rule, KB-D-094).

## 4. Arrow navigation styles

| Dialog option | Block class(es) | Arrows sit | Icons | Ends | Dots |
|---|---|---|---|---|---|
| Default | none → legacy `arrows-inline-dots` | beside the dots | chevron | wrap | yes |
| ‹ › Overlay Circle Chevrons | `arrows-overlay-circle` | on the slide edges, blue circles | chevron | disabled | yes |
| ‹ • • • › Inline with Dots | `arrows-inline-dots` | beside the dots | chevron | wrap | yes |
| ← → Top-Right Header Arrows | `arrows-top-right` | above the slides, right | long arrow | wrap | yes |
| ❮ ❯ Outside Edge Bold Chevrons | `arrows-outside` | in gutters outside the slides | bold chevron | wrap | yes |
| • • • None (Dots Only) | `arrows-none` | none | | | yes |
| ◁ ▷ Minimal Outline Triangles | `arrows-triangle` | on the slide edges, white backing | triangle | wrap | yes |
| 01 / 05 Counter with Arrows | `arrows-counter` | bar along the bottom inside the slides, with a counter | long arrow, 44px circles | disabled (35% opacity) | no |
| ‹ › White Circle Arrows (hide at ends) | `arrows-white-circle` | on the slide edges, 64px white circles (72px and blue on hover) | long arrow | hidden | no |
| ‹ › White Circle Arrows (on hover, hide at ends) | `arrows-white-circle` + `arrows-on-hover` | as above, shown only on hover or focus (mouse devices) | long arrow | hidden | no |

With Navigation **Auto**, no arrows are built (`controlsLayout` returns `none`), whatever the style.

## 5. Behaviour

| Area | Behaviour |
|---|---|
| Slides | Each child of the block is wrapped in `div.gen-carousel-slide` (`role="group"`, "n of total"); one slide is shown at a time with scroll snap |
| One slide | Marked active, then decoration stops: no controls, no autoplay, no observers |
| Navigation | `manual`: arrows, dots, swipe. `auto`: pause button and dots, no swipe. `manual-auto`: everything |
| Autoplay | Interval `max(2, value or 5)` s. Paused while hovered, while keyboard focus is inside, when off screen (under 25% visible), in a hidden browser tab, in Universal Editor edit mode and in Sticky Scroll mode. Starts paused for reduced motion |
| Keyboard | ArrowLeft / ArrowRight only when focus is on the controls, arrows or header arrows; focus then moves to the current dot. Hidden slides are `inert` |
| Swipe sync | An IntersectionObserver (60% visible) makes the visible slide current |
| Ends | Loop styles wrap around. Overlay Circle, Counter and White Circle stop at the ends: `aria-disabled`, and hidden for White Circle, where focus moves to the other arrow |
| Media | Videos and embeds in slides that are no longer shown are paused (`pauseMedia`) |
| Universal Editor | Selecting a component shows its slide; no autoplay in edit mode; slides stay editable |
| Header | Title (H1–H6), description and CTA above the slides; the region is named by the title when no accessible name is set |
| Sticky Scroll (≥ 1024px) | A runway one viewport (less the header) high plus 60vh per slide. The stage is pinned below the header (or at the top when the header floats), and the step under the middle of the viewport is the current slide. Controls scroll the page to a slide. It falls back to the standard carousel below 1024px, for reduced motion, in edit mode, when hidden, and when a slide doesn't fit (rechecked after a resize) |
| BG Color Navy | The carousel block is navy, and the header and controls get light tokens |
| Testimonial slides | Grey / Navy fill the slide; the counter is dark over Default / Grey and white over Navy |

## 6. Styles

- Scoped to `.gen-carousel`; tokens and rem only.
- Breakpoints: 640px (`width > 640px`), 900px (header layout), 1024px (Sticky Scroll).
- Hover and disabled states of the counter and white-circle buttons are wrapped in `:where()`, so one specificity applies and the disabled state wins.
- The Counter colour (`--gen-carousel-counter-color`) is white by default and is switched by `:has()` selectors on the active slide's block (Teaser, Testimonial).

## 7. Accessibility, analytics, performance

| Area | Status |
|---|---|
| WCAG 2.2 AA | Region / group roles and role descriptions from placeholders; accessible names on every control; `aria-current` on dots; pause control for autoplay; `aria-live` polite (off while playing); `inert` hidden slides; reduced motion respected; 24px dot hit area; inactive dots #767676 (3:1) |
| Data layer | `cmp:show` per slide change (not on load) with `position`; clicks captured centrally through `data-cmp-interaction` (`previous`, `next`, `pause`, `play`); slides carry `data-cmp-id` |
| Performance | No requests besides placeholders and icons; measuring happens only on clicks and in ResizeObserver callbacks (never on scroll); one timer at a time |
| Security | The description HTML is parsed in an inert document and rebuilt (no attributes, safe links only); CTA links pass `isSafeUrl` |

## 8. Tests

| File | Covers |
|---|---|
| `gen-carousel-arrow-wiring.test.mjs` | Every dialog option is wired in `scripts.js`; every wired class is known and has icons |
| `gen-carousel-controls.test.mjs` | `readArrowStyle`, `ARROW_STYLES`, `controlsLayout` |
| `gen-carousel-intro.test.mjs` | Header fields in the model, and `readIntro` / `ctaHref` |
| `gen-carousel-scroll.test.mjs` | `scrollDrivenAllowed`, `slidesFit`, `stepIndex`, `slideScrollTop`, and the Style wiring |
| `test/motion/motion.test.mjs` | Container sections use `container*` Additional fields |

Last run on this branch: lint 0 errors (1 existing warning in `tcs-header`), `npm test` 720 / 720 passed.

Gaps:
- No test covers the DOM behaviour (`gen-carousel.js`: autoplay, keyboard, `aria-disabled`, the counter text).
- `controlsExtras` (no dots, hide ends) has no unit test.

## 9. Findings

| # | Severity | Finding | Evidence | Recommendation |
|---|---|---|---|---|
| F1 | Medium | The Counter with Arrows bar is white by default and turns dark only over light Teaser and Testimonial slides. Over Cards or Video slides on a white background it is invisible | `gen-carousel.css` `--gen-carousel-counter-color` rules list only `.teaser` and `.testimonial` | Add rules for the light Cards / Video slides, or base the colour on the slide's background token |
| F2 | Low | The arrow style `arrows-default` (overlay chevrons) can never be switched on. The dialog's Default maps to Inline with Dots | `wiredArrows` in `scripts.js` has no `default` / `arrows-default` entry; `ARROW_STYLES['arrows-default']` and its CSS are unused | Remove it or map an option to it; document that Default = Inline with Dots |
| F3 | Low | A single slide shows no controls whatever the arrow style; authors read this as "the style doesn't work" | `if (slides.length < 2) … return` | Show an editor hint for a one-slide carousel |
| F4 | Low | The `visibilitychange` and window `resize` listeners are never removed; when Universal Editor re-renders the section, the old listeners stay | `document.addEventListener('visibilitychange', schedule)`, `window.addEventListener('resize', …)` | Remove them once the block is disconnected (the handlers already check `isConnected` for autoplay) |
| F5 | Low | Motion Speed timings disagree in three places: the dialog says 0.3 / 0.6 / 0.9 s, `styles/motion.css` uses 0.28 / 0.56 / 1.12 s, and AGENTS.md says 0.5 / 1 / 2 s | `_gen-carousel.json`, `styles/motion.css`, AGENTS.md | Align the description and AGENTS.md with the CSS (shared with all container blocks) |
| F6 | Low | Mixed breakpoints: the header uses 900px, the rest the design system's 641 / 1024px | `gen-carousel.css` | Move the header to 1024px or record the exception |
| F7 | Info | The track is `tabindex="0"` but has no visible focus style of its own; in Auto it can't scroll (overflow hidden) yet stays focusable | `track.tabIndex = 0`; `.auto .gen-carousel-slides { overflow-x: hidden }` | Add a focus style; consider no tabindex in Auto |
| F8 | Info | `list-style: none` on the track is a leftover (the slides aren't a list) | `gen-carousel.css` | Harmless; can be removed |
| F9 | Docs | README: Sticky Scroll "switches live when resized across 1200px" (QA-19). The code uses 1024px | `STICKY_SCROLL_MEDIA = '(width >= 1024px)'` | Correct the README |
| F10 | Docs | README Known Limitations: "Sticky Scroll Teaser doesn't play in Universal Editor (also in Preview)". The code plays it in Preview; only edit mode turns it off | `editor: isEditing()` (`adobe-ue-edit` class) | Correct the README |
| F11 | Docs | README Accessibility lists two contrasting dot colours (`--color-border-neutral-tertiary` and `-secondary`); the code uses `-secondary` | `gen-carousel.css` dot `::before` | Remove the outdated line |
| F12 | Docs | README Architects / Content sections still say Hero and Teaser only, and list 4 of the 10 icons | README "For Architects", "Content and Asset Guidelines" | Update the lists |
| F13 | Docs | README Accessibility: "aria-label (Accessible name, else carousel)" leaves out the title (`aria-labelledby`) | `gen-carousel.js` region naming | Add the title rule |

## 10. Open items

- The requirements sheet for a new dialog (Style colours, Width Type, Scroll Behavior, Scroll Type, three arrow options) exists as a prompt prepared separately (not in the repository). It is not implemented.
- The arrow fields in this report describe the current dialog, not the sheet.
