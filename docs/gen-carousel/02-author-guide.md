# Gen Carousel: Author Guide

The Gen Carousel shows several full-width messages (campaigns, stories, offers) in one place. Visitors see one slide at a time and move between them with arrows, dots, swiping or automatic rotation.

## 1. What you can put in it

Each block you add to the carousel becomes one slide:

| Slide block | Typical use |
|---|---|
| Hero | Large image with a headline and button, often at the top of Home |
| Teaser | Image and text side by side, or a card or background layout |
| Video | A video with its text |
| Cards | A set of cards as one slide |
| Testimonial | A client quote with the author |

You need **at least two slides** to see the arrows, dots or counter. A carousel with one slide shows only that slide.

## 2. Add a carousel

1. In Universal Editor, select **Main** (or the place on the page) and click **Add**.
2. Choose **Gen Carousel**. A new section appears.
3. Select the carousel and click **Add** inside it. Choose Hero, Teaser, Video, Cards or Testimonial. Repeat for each slide.
4. Fill in each slide block as usual. Their fields are explained in their own guides.
5. Select the carousel itself (the breadcrumb shows **Gen Carousel**) to open its settings.

Tip: when you select a block inside the carousel, the carousel jumps to that slide so you can see what you are editing.

## 3. Carousel settings

### Content tab

| Field | What it does | Tips |
|---|---|---|
| **Title** | A heading above the slides | Optional. Leave it empty for no header |
| **Heading type** | Level of the title (H1–H6) | Default H2. Use H1 only if the page has no other H1 |
| **Description** | Text below the title | Bold, italic, links and lists are kept |
| **CTA link** | A link shown to the right of the title, e.g. "View all" | Pick a page or enter a URL |
| **CTA text** | The link's label | Without it, the label is "View all" |
| **CTA style** | Text link, Primary button or Secondary button | Default: Text link |
| **Style** | **Default**: the normal carousel. **Sticky Scroll Teaser**: on desktop the carousel stays pinned while the visitor scrolls through its slides | See section 5 |
| **Navigation** | **Manual**: arrows, dots and swipe. **Auto**: slides move on their own, with a pause button. **Manual and Auto**: both | Default: Manual |
| **Arrow navigation style** | How the arrows look and where they sit | Only with Manual or Manual and Auto. See section 4 |
| **Accessible name** | The carousel's name for screen reader users, e.g. "Customer stories" | Recommended. Without it, the title is used, otherwise "Carousel" |
| **Autoplay interval (seconds)** | How long each slide is shown in Auto modes | 2 to 30, default 5. Give visitors at least 5 seconds to read |
| **BG Color** | **Navy**: the carousel area is navy #011627, and its title, text and controls turn light. **Default**: no background | The slides keep their own colours |

### Additional tab

| Field | What it does |
|---|---|
| **Anchor ID** | Lets you link to the carousel, e.g. `anchor-stories` and a link to `#anchor-stories`. It must start with `anchor-` |
| **Hide block** | Hides the whole carousel on the page (shown faded in the editor) |
| **Animation Type** | How the carousel appears (fade, slide, scale) |
| **Motion Speed** | Fast, Medium or Slow (only with an animation) |
| **Animation Trigger** | On scroll, or on page load (only with an animation) |
| **Padding / Margin** | Extra space around the carousel |

## 4. Arrow navigation styles

| Option | What visitors see |
|---|---|
| **Default** | Small arrows on either side of the dots, below the slides |
| **‹ › Overlay Circle Chevrons** | Blue round arrows on the left and right edge of the slides; greyed out at the first and last slide |
| **‹ • • • › Inline with Dots** | The same as Default |
| **← → Top-Right Header Arrows** | Long arrows above the slides, on the right |
| **❮ ❯ Outside Edge Bold Chevrons** | Bold arrows outside the slides, left and right |
| **• • • None (Dots Only)** | No arrows, only dots |
| **◁ ▷ Minimal Outline Triangles** | Triangle arrows on the slide edges |
| **01 / 05 Counter with Arrows** | A bar along the bottom of the slides: "01 / 05" on the left, round arrows on the right, no dots. The arrows fade at the first and last slide |
| **‹ › White Circle Arrows (hide at ends)** | Large white round arrows on the slide edges, which turn blue and grow on hover, no dots. The first slide shows only "next" and the last only "previous" |
| **‹ › White Circle Arrows (on hover, hide at ends)** | As above, but the arrows appear only while the mouse is over the slides (always visible on touch screens) |

Things to know:
- With **Auto** navigation there are no arrows, only the pause button and dots.
- The Counter bar sits inside the slides. It turns dark over light Teasers and Testimonials and stays white over dark slides. Check that it is readable over your slides.
- Arrows on the slide edges can cover text that sits close to the edge. In that case use Outside Edge, Top-Right or Inline.

## 5. Sticky Scroll Teaser

With **Style: Sticky Scroll Teaser**, on screens 1024px wide or more:
- the carousel stays pinned below the header (or at the top of the window when the header scrolls away)
- scrolling down shows the slides one after another, and scrolling up goes back
- after the last slide the page scrolls on as normal
- arrows and dots scroll the page to the chosen slide

It is the normal carousel on tablet and mobile, for visitors who prefer reduced motion, and in the editor's **Edit** mode. Switch to **Preview** in the editor, or open the published page on a wide screen, to see it.

Keep each slide to one screen. If a slide is too tall for the window, the carousel switches to the normal carousel for that window size, so nothing is cut off.

## 6. Good practice

- Two to five slides, with one message and one main button each.
- Use images with the same proportions on all slides, so the height stays steady.
- Only one H1 on the page. Hero slides after the first should use H2.
- Give every image alt text.
- Set an Accessible name.
- Don't leave empty or hidden slides in the carousel: each one still gets a dot.

## 7. Before you publish

1. Check the carousel in **Preview** at desktop, tablet and mobile widths.
2. Click through every slide and check that every dot shows content.
3. If it autoplays, check that the pause button works.
4. Publish the page. Images travel with the page, but videos and animations (Lottie) must be published themselves.

## 8. Troubleshooting

| What you see | Why | What to do |
|---|---|---|
| No arrows, dots or counter | Only one slide | Add a second slide |
| The slides are stacked, not a carousel | The blocks are outside the Gen Carousel | Move them into the carousel section |
| Slides don't move by themselves | Navigation is Manual, the carousel is paused, or you are in Edit mode | Choose Auto or Manual and Auto, and check in Preview |
| The counter is hard to read | The slide behind it is light or busy | Use a slide with a plain background, or another arrow style |
| Sticky Scroll doesn't pin | Narrow window, Edit mode, reduced motion, or a slide that is too tall | Check in Preview at 1024px or wider, and shorten the slide |
| An empty dot | A slide is hidden or has no content | Remove that block |
