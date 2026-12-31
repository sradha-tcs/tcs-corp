# Gen Carousel: QA Test Cases

Build under test: branch `feature/carousel` (`e390c6a`).

**Environments:**
- the feature preview of the branch
- Universal Editor on the author, in Edit and Preview modes

**Browsers:** Chrome, Edge, Firefox and Safari (latest); iOS Safari and Android Chrome.

**Widths:** 375, 768, 1024, 1440 and 1920px.

**Default test content:** a Gen Carousel with three slides (Hero, Teaser, Teaser) unless stated.

Result columns to fill in: Pass / Fail / Blocked, browser, notes.

## 1. Setup and structure

| ID | Title | Steps | Expected result |
|---|---|---|---|
| GC-01 | Add the carousel | In Universal Editor add **Gen Carousel** to Main | A Gen Carousel section appears; its settings show the Content and Additional tabs |
| GC-02 | Allowed slides | Click **Add** inside the carousel | Hero, Teaser, Video, Cards and Testimonial are offered, and nothing else |
| GC-03 | Three slides | Add three blocks, open Preview | One slide is visible at a time; controls are below the slides |
| GC-04 | One slide | Carousel with one Hero | Only the Hero, no arrows, dots, counter or pause button, no autoplay |
| GC-05 | Two carousels | Two carousels on one page | They work independently; ids `gen-carousel-1` and `gen-carousel-2` |
| GC-06 | Empty slide | Add a block with Hide block on | It still counts as a slide (an empty slide and a dot); this is a known limitation |

## 2. Header

| ID | Title | Steps | Expected result |
|---|---|---|---|
| GC-10 | No header | Leave Title, Description and CTA empty | No header above the slides |
| GC-11 | Title and level | Title "Feature card carousel", Heading type H3 | An H3 above the slides on the left |
| GC-12 | Default level | Title only | The title is an H2 |
| GC-13 | Description formatting | Description with bold, a link and a list | They are kept; no other styling |
| GC-14 | Description safety | Paste HTML with a script or a `javascript:` link into the description (source view) | The script isn't run and the unsafe link is plain text |
| GC-15 | CTA text link | CTA link a page, CTA text "View all", style Text link | Link on the right, on the title's line (from 900px), below at 375px |
| GC-16 | CTA buttons | CTA style Primary, then Secondary | Primary, then secondary button |
| GC-17 | CTA fallback | CTA link without CTA text | Label "View all" |
| GC-18 | CTA path | CTA link an AEM page, view on the published site | The link points to the published path (no `/content/…`, no `.html`) |

## 3. Navigation and autoplay

| ID | Title | Steps | Expected result |
|---|---|---|---|
| GC-20 | Manual | Navigation Manual | Arrows and dots; no pause button; swipe works; no autoplay |
| GC-21 | Auto | Navigation Auto, interval 5 | Pause button and dots only; slides change every 5 s; no swipe; the Arrow navigation style field is hidden |
| GC-22 | Manual and Auto | Interval 7 | All controls; changes every 7 s; clicking a control restarts the timer |
| GC-23 | Interval limits | Interval 2, 30; markup with 1 and none | 2 s, 30 s; 1 → 2 s; none → 5 s. The interval field is hidden for Manual |
| GC-24 | Pause / play | Click the pause button, then play | Rotation stops ("Play slides"), then resumes ("Pause slides") |
| GC-25 | Pause on hover | Mouse over the slides | Rotation stops; it resumes when the mouse leaves |
| GC-26 | Pause on keyboard focus | Tab into the carousel | Rotation stops while focus is inside (except on the pause button) |
| GC-27 | Off screen | Scroll the carousel out of view, then back | Rotation stops off screen and resumes |
| GC-28 | Hidden tab | Switch browser tab for 20 s | No rotation while hidden |
| GC-29 | Reduced motion | OS reduced motion on, Auto | Starts paused ("Play slides"); slide changes are instant |
| GC-30 | Wrap-around | Default style: Next on the last slide | Goes to the first slide |
| GC-31 | Media pause | A Video slide playing, then move to the next slide | The video pauses |

## 4. Arrow navigation styles (Navigation Manual)

| ID | Style | Expected result |
|---|---|---|
| GC-40 | Default | Small chevrons on either side of the dots below the slides; wraps around |
| GC-41 | Inline with Dots | The same as Default |
| GC-42 | Overlay Circle Chevrons | Blue circles with white chevrons, centred on the left and right edges; Previous is light and inactive on slide 1, Next on the last; clicks there do nothing; dots stay |
| GC-43 | Top-Right Header Arrows | Long arrows above the slides on the right; dots below |
| GC-44 | Outside Edge Bold Chevrons | Bold chevrons outside the slides; the slides are narrower to make room; dots below |
| GC-45 | None (Dots Only) | No arrows; dots below; swipe works |
| GC-46 | Minimal Outline Triangles | Triangle arrows with a white backing on the slide edges; readable over a dark image |
| GC-47 | Counter with Arrows | A bar inside the bottom of the slides: "01 / 03" on the left, 44px round arrows on the right, no dots; the counter updates on each change; arrows at 35% opacity at the ends |
| GC-48 | Counter colour | Counter style over: a dark Background Teaser, a white Teaser, a Grey Teaser, a Default / Grey / Navy Testimonial | White on dark and Navy; dark on white and Grey |
| GC-49 | Counter and content | Counter style with a Teaser that has a CTA | The CTA sits above the bar, not under it |
| GC-50 | White Circle Arrows | 64px white circles on the edges, no dots; slide 1 shows only Next and the last slide only Previous; on hover or focus the circle turns blue with a white arrow and grows to 72px |
| GC-51 | White Circle end focus | Keyboard: focus Next, press Enter until the last slide | Focus moves to Previous when Next is hidden |
| GC-52 | White Circle on hover | With a mouse: arrows hidden until the pointer is over the slides or focus is inside; on a touch device they are always visible |
| GC-53 | Old arrow field | A carousel authored with the old "Navigation arrow style" (e.g. Outside) and Arrow navigation style Default | The old style is still used |
| GC-54 | Auto hides arrows | Choose a style, then switch Navigation to Auto | No arrows; pause button and dots |

## 5. Sticky Scroll Teaser (Style: Sticky Scroll Teaser, five Teasers)

| ID | Title | Steps | Expected result |
|---|---|---|---|
| GC-60 | Pinned scrolling | 1440 × 900, scroll down slowly | The carousel stays pinned below the header; slides 1 to 5 in order; after slide 5 the page scrolls on |
| GC-61 | Scroll back | Scroll up through it | Slides 5 to 1 |
| GC-62 | Controls | Click dot 4, Previous, Next twice quickly, ArrowLeft on the controls | The page scrolls to the slide each time; dots and slide match; two quick clicks move two slides; no wrap at the ends |
| GC-63 | No autoplay while pinned | Navigation Auto at 1440px | No autoplay, no pause button |
| GC-64 | Tablet and mobile | 900px and 375px | The normal swipe carousel; autoplay and the pause button return (Auto) |
| GC-65 | Resize | Resize from 1440 to 900 and back | Switches between pinned and normal without a reload |
| GC-66 | Reduced motion | OS reduced motion on, 1440px | The normal carousel |
| GC-67 | Universal Editor | Edit mode, then Preview | Edit: normal carousel, slides editable. Preview: pinned scrolling |
| GC-68 | Hidden | Hide block on | Not shown on the page |
| GC-69 | Floating header | Header position desktop Float, then Sticky; 1920 × 950 | Float: pinned at the top of the window; Sticky: pinned below the header, no gap |
| GC-70 | Fit check | One slide with a very long title at 1366 × 768, then resize to 1920 × 1080 | 1366: the normal carousel (nothing cut off); 1920: pinned again |
| GC-71 | Image & Text Teasers | Image left / right / top / bottom at 1920 × 950 and 1280 × 650 | Pinned at every size; the image fills its column (cropped); nothing cut off |
| GC-72 | Counter in Sticky Scroll | Counter with Arrows + Sticky Scroll | The bar is at the bottom of the pinned slides; no gap below |
| GC-73 | Default not pinned | A Default carousel on the same page | Never pinned; keeps autoplay and controls |

## 6. Background, slides and layout

| ID | Title | Steps | Expected result |
|---|---|---|---|
| GC-80 | BG Navy | BG Color Navy with a header and dots | Navy area; title, description and CTA light; dots light grey, current one white; slides keep their colours |
| GC-81 | BG Navy and arrows | Navy with Top-Right, Outside and White Circle styles | Top-Right and Outside arrows light; white circles unchanged |
| GC-82 | Testimonial slides | Testimonials with BG Color Grey, Navy and Default | Grey and Navy fill the whole slide; Default white; quote marks and author shown |
| GC-83 | Mixed slides | Hero, Teaser, Video, Cards and Testimonial in one carousel | Each keeps its own layout at full slide width |
| GC-84 | Widths | 375, 768, 1440px | One slide per view; controls wrap; no horizontal page scroll |
| GC-85 | Swipe | Touch device, swipe left and right | The next / previous slide snaps in; dots follow |

## 7. Additional tab

| ID | Title | Steps | Expected result |
|---|---|---|---|
| GC-90 | Anchor | Anchor ID `anchor-stories`; open `#anchor-stories` | The page scrolls to the carousel; id is `anchor-stories` |
| GC-91 | Anchor validation | Enter `stories` | The dialog rejects it ("Start with anchor-…") |
| GC-92 | Hide block | Hide block on | The whole section is hidden on the page; faded in Edit mode |
| GC-93 | Animation | Animation Type Fade up, Speed Slow, Trigger On Page Load | The carousel fades up once, slowly, on load; not in Edit mode; not with reduced motion |
| GC-94 | Spacing | Padding top 3rem, Margin bottom 2rem | Space applied around the carousel |

## 8. Accessibility (WCAG 2.2 AA)

| ID | Title | Steps | Expected result |
|---|---|---|---|
| GC-100 | Region name | Accessible name "Customer stories" | Screen reader: "Customer stories, carousel, region" |
| GC-101 | Name from title | No accessible name, Title set | The region is named by the title |
| GC-102 | Default name | Neither | Region "Carousel" |
| GC-103 | Slide names | Move through the slides with a screen reader | "1 of 3, slide", and so on |
| GC-104 | Keyboard order | Tab through the page | Track, the current slide's links, then the controls; hidden slides are skipped |
| GC-105 | Arrow keys | Focus a dot, press ArrowRight / ArrowLeft | Slide changes; focus moves to the new current dot |
| GC-106 | Arrow keys in slides | Focus a link inside a slide, press ArrowRight | The carousel doesn't move |
| GC-107 | Control names | Inspect arrows, dots, pause | "Previous slide", "Next slide", "Show slide 2 of 3" (`aria-current` on the current one), "Pause slides" / "Play slides" |
| GC-108 | Disabled state | Overlay Circle or Counter at slide 1 | Previous has `aria-disabled="true"` and keeps focus |
| GC-109 | Announcements | Manual: change slides with a screen reader; Auto playing | Announced on user changes; not announced while autoplaying |
| GC-110 | Contrast | Measure inactive dots, arrows, counter | Inactive dots at least 3:1; text at least 4.5:1 on its background |
| GC-111 | Zoom | 200% and 400% zoom | No content lost; controls usable |
| GC-112 | Focus visible | Tab through all controls | A visible focus ring on every control |

## 9. Data layer (`window.adobeDataLayer`)

| ID | Title | Steps | Expected result |
|---|---|---|---|
| GC-120 | Component entry | Load the page | The carousel and its slides are listed (slides with the carousel as parent) |
| GC-121 | Slide view | Click Next, a dot, swipe, let autoplay run | `cmp:show` with `position` for each change; none for the first slide on load |
| GC-122 | Clicks | Click Next, Previous, Pause, Play, a dot | `cmp:click` with `previous` / `next` / `pause` / `play` / `button` |
| GC-123 | Privacy | Inspect all events | No personal data, only ids, positions and labels |

## 10. Regression

| ID | Title | Steps | Expected result |
|---|---|---|---|
| GC-130 | Old carousels | Open pages with carousels authored before (e.g. the block library pages) | Render as before |
| GC-131 | Unit tests | `npm test` | All pass |
| GC-132 | Lint | `npm run lint` | 0 errors |
| GC-133 | Performance | PageSpeed Insights on a page with the carousel | Target 100; no layout shift when the controls appear |
