# Hero

The Hero is the large, full-width opening banner of a page: an image or a Lottie animation fills the banner (or sits whole inside it), an overlay keeps the text readable, and a content block with an optional icon, eyebrow, title, description and calls to action (CTAs) is placed at one of nine positions. It implements the TCS.com Design System Figma "L1 Header" variations (`blocks/hero/hero.css`).

| Attribute | Value |
| --------- | ----- |
| Technical name | `hero` (template name "Hero", resource type `core/franklin/components/block/v1/block`) |
| Display name | Hero |
| Block type | Container block (not key-value): one row per authored field group, plus CTA item rows |
| Status | Active |
| Parent / children | Added to a Section, Columns Container, Gen Carousel or Tabs Container (filters `section`, `columns-container`, `gen-carousel`, `tabs`); children: CTA items (`hero-cta`, filter `hero`) |
| Owner / version / date | Owner: Not recorded; version: 1.0 (handover 6.10.8); date: Not recorded |

## Overview

**Business purpose.** Give key landing pages a brand-consistent first impression: one headline, supporting imagery or motion, and one or more CTAs that route visitors to the next step. As the first block of a page the Hero image is usually the Largest Contentful Paint (LCP) element, so `hero.js` loads it first.

**User experience.** Visitors see a banner 46.875rem (750px) high, 56.25rem (900px) from 1200px (KB-D-087), with the media behind an overlay and the content block on top. A Lottie animation loops behind the content with a pause / play button in the bottom-right corner. CTAs are pill buttons (Primary, Secondary) or text links with an arrow (Default). With Hero Variation **Image strip** the banner is 17.5rem (280px) high on mobile and 22.5rem (360px) from 600px, with the media and the title only; **Minimal text** is the same banner without media (only its BG Color), with the content type above the title.

**Templates / page types.** Any page. On Page Type `home` the Home template (`templates/home/home.css`) makes the opening Hero fill the first screen and keeps its content clear of the header Conversation Canvas row. On `article`, `blog` and `press-release` pages the template adds a [Page Header](../page-header/README.md), which holds the page's H1.

**Data source.** Authored fields only. The Hero reads no page metadata, tags, taxonomy, data sheet or query index; it reads the placeholders sheet only for the new-tab hint (when a CTA opens a new tab), the Lottie pause / play labels and, in Universal Editor, the empty-item hint.

**Related blocks.** [Page Header](../page-header/README.md) (metadata-driven title area of templated pages), the Teaser block (`blocks/teaser`, a smaller promotion in the page flow sharing the Lotto image type), [Gen Carousel](../gen-carousel/README.md) (rotates Heroes or Teasers as slides), [Button Block](../button-block/README.md) (same button decorator and styles).

**When to use.** At the top of a landing, home or campaign page that needs a visual banner with a single strong headline and a few prominent CTAs; as a slide of a Gen Carousel.

**When not to use.** On article, blog and press-release pages (use the Page Header); for a smaller promotion inside the page flow (use the Teaser); for lists of pages or cards (List, Cards, Filter List); for a background video (not implemented in the Hero; use the Video or Embed block); for several banners in a row (use a Gen Carousel section).

**Realistic use cases.**

- The opening banner of a locale home page (`/en`, `/de-de`, ...).
- A service or industry landing page with a photograph, an H1 and two CTAs.
- A campaign page with a Lottie animation as the background (Hero Image type Lotto).
- A brand or campaign page with a short, silent video as the background (Hero Image type Video).
- An annual report banner whose chart illustration must be shown whole (Hero View Contained image).
- A brand statement on a navy or black overlay with white text.
- A "Discover our story" banner whose CTA scrolls to a section of the same page (down arrow).
- A slim page-title banner: an image strip (Hero Variation Image strip) with the title only.
- A text-only page-title banner: the content type and the title on a BG Color (Hero Variation Minimal text), e.g. a Careers page.

## Visual Reference

<!-- BEGIN GENERATED: screenshots (npm run build:docs) -->

Screenshots of the handover (6.10 Hero Block), taken on the preview with sample content; they show the rendering at the time of the handover revision that added them (later changes are in the sections below and the handover's revision history):

**Desktop rendering** — The Hero at 1440 px: photo-1.svg full width under the 80 % white overlay; centred, the 3rem square-3 icon, the brand-blue eyebrow 'Enterprise AI', the 4rem H1 'Building on belief', the grey description 'Our AI-led services help enterprises grow, transform and compete with confidence.' and the buttons 'Talk to our experts' (Primary, filled) and 'Explore our services' (Secondary, outline) side by side.

![Desktop rendering: The Hero at 1440 px: photo-1.svg full width under the 80 % white overlay; centred, the 3rem square-3 icon, the brand-blue eyebrow 'Enterprise AI', the 4rem H1 'Building on belief', the grey description 'Our AI-led services help ent](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/hero/screenshots/handover/hero-desktop-view.jpg)

**Tablet rendering** — The same Hero at 768 px: a banner at least 40rem high, photo-1.svg cropped to its centre, the 2.5rem icon, the eyebrow 'Enterprise AI', the 2.5rem H1 'Building on belief', the 1rem description and the two CTAs, all centred; the CTAs wrap only when they do not fit in one row.

![Tablet rendering: The same Hero at 768 px: a banner at least 40rem high, photo-1.svg cropped to its centre, the 2.5rem icon, the eyebrow 'Enterprise AI', the 2.5rem H1 'Building on belief', the 1rem description and the two CTAs, all centred; the CTAs](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/hero/screenshots/handover/hero-tablet-view.jpg)

**Mobile rendering** — The Hero at 375 px: a banner at least 35rem high with photo-1.svg cropped to its centre; the icon, the eyebrow 'Enterprise AI', the 2.5rem H1 'Building on belief' and the 1rem description stacked and centred, the CTAs 'Talk to our experts' and 'Explore our services' wrapping one per line when they do not fit side by side.

![Mobile rendering: The Hero at 375 px: a banner at least 35rem high with photo-1.svg cropped to its centre; the icon, the eyebrow 'Enterprise AI', the 2.5rem H1 'Building on belief' and the 1rem description stacked and centred, the CTAs 'Talk to our e](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/hero/screenshots/handover/hero-mobile-view.jpg)

**Default image hero** — The Hero at 1440 px: photo-2.svg (alt 'Consultants reviewing a transformation roadmap') full width under the 80 % white overlay, with the brand-blue eyebrow 'Consulting', the H1 'Transform with confidence', the grey description and the buttons 'Talk to our experts' (Primary, filled) and 'Explore our services' (Secondary, outline) side by side, centred.

![Default image hero: The Hero at 1440 px: photo-2.svg alt 'Consultants reviewing a transformation roadmap' full width under the 80 % white overlay, with the brand-blue eyebrow 'Consulting', the H1 'Transform with confidence', the grey description and ](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/hero/screenshots/handover/hero-default-image.jpg)

**Lottie animation hero** — The Hero at 1440 px with Hero Image type Lotto: the pulsing-circle animation.json playing behind the content with no overlay (Light, no overlay); centred, the eyebrow 'AI and automation', the H1 'Intelligence in motion', the description and the buttons 'Talk to our experts' (Primary, filled) and 'Explore our services' (Secondary, outline) side by side; the round pause button 1rem from the bottom-right corner.

![Lottie animation hero: The Hero at 1440 px with Hero Image type Lotto: the pulsing-circle animation.json playing behind the content with no overlay Light, no overlay; centred, the eyebrow 'AI and automation', the H1 'Intelligence in motion', the desc](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/hero/screenshots/handover/hero-lotto-animation.jpg)

**Contained image hero** — The Hero at 1440 px: the bar chart chart.svg shown whole and centred with no overlay (Contained image, Light, no overlay); at the top, centred, the eyebrow 'Annual report 2026', the H1 'Growth you can measure', the description and one Primary button 'Read the report'.

![Contained image hero: The Hero at 1440 px: the bar chart chart.svg shown whole and centred with no overlay Contained image, Light, no overlay; at the top, centred, the eyebrow 'Annual report 2026', the H1 'Growth you can measure', the description and](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/hero/screenshots/handover/hero-contained-image.jpg)

**Hero without media** — The Hero at 1440 px without an image: a plain white banner with no overlay; centred, the brand-blue eyebrow 'About us', the H1 'Technology that moves business forward', the grey description and the buttons 'Talk to our experts' (Primary, filled) and 'Explore our services' (Secondary, outline) side by side.

![Hero without media: The Hero at 1440 px without an image: a plain white banner with no overlay; centred, the brand-blue eyebrow 'About us', the H1 'Technology that moves business forward', the grey description and the buttons 'Talk to our experts' Pr](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/hero/screenshots/handover/hero-text-only.jpg)

**Default light overlay** — The Hero at 1440 px with BG Color Default: photo-3.svg under an 80 % white overlay, the brand-blue eyebrow 'Enterprise AI', the dark H1 'Building on belief', the grey description and the buttons 'Talk to our experts' (Primary, filled) and 'Explore our services' (Secondary, outline) side by side, centred.

![Default light overlay: The Hero at 1440 px with BG Color Default: photo-3.svg under an 80 % white overlay, the brand-blue eyebrow 'Enterprise AI', the dark H1 'Building on belief', the grey description and the buttons 'Talk to our experts' Primary, f](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/hero/screenshots/handover/hero-bg-default.jpg)

**Light background without overlay** — The Hero at 1440 px with BG Color Light, no overlay: the light gradient light.svg at full strength, with the brand-blue eyebrow 'Enterprise AI', the dark H1 'Building on belief', the grey description and the buttons 'Talk to our experts' (Primary, filled) and 'Explore our services' (Secondary, outline) side by side, centred.

![Light background without overlay: The Hero at 1440 px with BG Color Light, no overlay: the light gradient light.svg at full strength, with the brand-blue eyebrow 'Enterprise AI', the dark H1 'Building on belief', the grey description and the buttons ](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/hero/screenshots/handover/hero-bg-light.jpg)

**Dark blue overlay** — The Hero at 1440 px with BG Color Dark blue: photo-4.svg under an 80 % navy overlay, the eyebrow 'Enterprise AI' still brand blue, the white H1 'Building on belief', the 50 % white description, an outline 'Talk to our experts' button and a text link 'Explore our services' with an arrow, both white, centred.

![Dark blue overlay: The Hero at 1440 px with BG Color Dark blue: photo-4.svg under an 80 % navy overlay, the eyebrow 'Enterprise AI' still brand blue, the white H1 'Building on belief', the 50 % white description, an outline 'Talk to our experts' butt](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/hero/screenshots/handover/hero-bg-dark.jpg)

**Subtle dark blue overlay** — The Hero at 1440 px with BG Color Dark blue (subtle): photo-5.svg under a 60 % navy overlay, more visible than with Dark blue; the brand-blue eyebrow 'Enterprise AI', the white H1 'Building on belief', the 50 % white description, an outline 'Talk to our experts' button and a text link 'Explore our services' with an arrow, both white, centred.

![Subtle dark blue overlay: The Hero at 1440 px with BG Color Dark blue subtle: photo-5.svg under a 60 % navy overlay, more visible than with Dark blue; the brand-blue eyebrow 'Enterprise AI', the white H1 'Building on belief', the 50 % white descripti](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/hero/screenshots/handover/hero-bg-dark-subtle.jpg)

**Black overlay** — The Hero at 1440 px with BG Color Black: photo-6.svg under an 80 % black overlay; the brand-blue eyebrow 'Enterprise AI', the white H1 'Building on belief', the 50 % white description, an outline 'Talk to our experts' button and a text link 'Explore our services' with an arrow, both white, centred.

![Black overlay: The Hero at 1440 px with BG Color Black: photo-6.svg under an 80 % black overlay; the brand-blue eyebrow 'Enterprise AI', the white H1 'Building on belief', the 50 % white description, an outline 'Talk to our experts' button and a text](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/hero/screenshots/handover/hero-bg-black.jpg)

**Content at the top** — The Hero at 1440 px: photo-7.svg under the 80 % white overlay with the brand-blue eyebrow 'Manufacturing', the H1 'Reimagine your operations', the grey description and the buttons 'Talk to our experts' (Primary, filled) and 'Explore our services' (Secondary, outline) side by side; with Vertical Alignment Top the centred content starts right below the 7.5rem top padding, leaving the lower part of the image free.

![Content at the top: The Hero at 1440 px: photo-7.svg under the 80 % white overlay with the brand-blue eyebrow 'Manufacturing', the H1 'Reimagine your operations', the grey description and the buttons 'Talk to our experts' Primary, filled and 'Explore](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/hero/screenshots/handover/hero-align-top.jpg)

**Content in the middle** — The Hero at 1440 px: photo-7.svg under the 80 % white overlay with the brand-blue eyebrow 'Manufacturing', the H1 'Reimagine your operations', the grey description and the buttons 'Talk to our experts' (Primary, filled) and 'Explore our services' (Secondary, outline) side by side; with the default Middle the content is centred vertically and horizontally.

![Content in the middle: The Hero at 1440 px: photo-7.svg under the 80 % white overlay with the brand-blue eyebrow 'Manufacturing', the H1 'Reimagine your operations', the grey description and the buttons 'Talk to our experts' Primary, filled and 'Expl](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/hero/screenshots/handover/hero-align-middle.jpg)

**Content at the bottom** — The Hero at 1440 px: photo-7.svg under the 80 % white overlay with the brand-blue eyebrow 'Manufacturing', the H1 'Reimagine your operations', the grey description and the buttons 'Talk to our experts' (Primary, filled) and 'Explore our services' (Secondary, outline) side by side; with Vertical Alignment Bottom the centred content rests above the 7.5rem bottom padding, leaving the upper part of the image free.

![Content at the bottom: The Hero at 1440 px: photo-7.svg under the 80 % white overlay with the brand-blue eyebrow 'Manufacturing', the H1 'Reimagine your operations', the grey description and the buttons 'Talk to our experts' Primary, filled and 'Expl](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/hero/screenshots/handover/hero-align-bottom.jpg)

**Content on the left** — The Hero at 1440 px: wide.svg under the 80 % white overlay with the brand-blue eyebrow 'Manufacturing', the H1 'Reimagine your operations', the grey description and the buttons 'Talk to our experts' (Primary, filled) and 'Explore our services' (Secondary, outline) side by side; with Horizontal Alignment Left and Left align the 47.5rem content block sits on the left, its text and CTAs left aligned.

![Content on the left: The Hero at 1440 px: wide.svg under the 80 % white overlay with the brand-blue eyebrow 'Manufacturing', the H1 'Reimagine your operations', the grey description and the buttons 'Talk to our experts' Primary, filled and 'Explore o](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/hero/screenshots/handover/hero-align-left.jpg)

**Content in the centre** — The Hero at 1440 px: wide.svg under the 80 % white overlay with the brand-blue eyebrow 'Manufacturing', the H1 'Reimagine your operations', the grey description and the buttons 'Talk to our experts' (Primary, filled) and 'Explore our services' (Secondary, outline) side by side; with the default Center and Center align the content block and its text are centred.

![Content in the centre: The Hero at 1440 px: wide.svg under the 80 % white overlay with the brand-blue eyebrow 'Manufacturing', the H1 'Reimagine your operations', the grey description and the buttons 'Talk to our experts' Primary, filled and 'Explore](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/hero/screenshots/handover/hero-align-center.jpg)

**Content on the right** — The Hero at 1440 px: wide.svg under the 80 % white overlay with the brand-blue eyebrow 'Manufacturing', the H1 'Reimagine your operations', the grey description and the buttons 'Talk to our experts' (Primary, filled) and 'Explore our services' (Secondary, outline) side by side; with Horizontal Alignment Right and Right align the 47.5rem content block sits on the right, its text and CTAs right aligned.

![Content on the right: The Hero at 1440 px: wide.svg under the 80 % white overlay with the brand-blue eyebrow 'Manufacturing', the H1 'Reimagine your operations', the grey description and the buttons 'Talk to our experts' Primary, filled and 'Explore ](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/hero/screenshots/handover/hero-align-right.jpg)

**Left-aligned text** — The Hero at 1440 px: photo-2.svg under the white overlay; inside the centred content block the square-3 icon, the eyebrow 'Manufacturing', the H1 'Reimagine your operations', the description and the Primary and Secondary CTAs all start at its left edge (Text Alignment Left align).

![Left-aligned text: The Hero at 1440 px: photo-2.svg under the white overlay; inside the centred content block the square-3 icon, the eyebrow 'Manufacturing', the H1 'Reimagine your operations', the description and the Primary and Secondary CTAs all s](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/hero/screenshots/handover/hero-text-left.jpg)

**Centred text** — The Hero at 1440 px: photo-2.svg under the white overlay; the square-3 icon, the eyebrow 'Manufacturing', the H1 'Reimagine your operations', the description and the Primary and Secondary CTAs all centred in the content block (default Center align).

![Centred text: The Hero at 1440 px: photo-2.svg under the white overlay; the square-3 icon, the eyebrow 'Manufacturing', the H1 'Reimagine your operations', the description and the Primary and Secondary CTAs all centred in the content block default Ce](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/hero/screenshots/handover/hero-text-center.jpg)

**Right-aligned text** — The Hero at 1440 px: photo-2.svg under the white overlay; inside the centred content block the square-3 icon, the eyebrow 'Manufacturing', the H1 'Reimagine your operations', the description and the Primary and Secondary CTAs all aligned to its right edge (Text Alignment Right align).

![Right-aligned text: The Hero at 1440 px: photo-2.svg under the white overlay; inside the centred content block the square-3 icon, the eyebrow 'Manufacturing', the H1 'Reimagine your operations', the description and the Primary and Secondary CTAs all ](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/hero/screenshots/handover/hero-text-right.jpg)

**No motion** — The Hero at 1440 px: photo-4.svg under the 80 % navy overlay with the brand-blue eyebrow 'Cloud', the white H1 'Accelerate your growth', the 50 % white description and an outline 'Talk to our experts' button and a text link 'Explore our services' with an arrow, both white, centred and fully visible with no entrance animation (Motion Type None).

![No motion: The Hero at 1440 px: photo-4.svg under the 80 % navy overlay with the brand-blue eyebrow 'Cloud', the white H1 'Accelerate your growth', the 50 % white description and an outline 'Talk to our experts' button and a text link 'Explore our se](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/hero/screenshots/handover/hero-motion-none.jpg)

**Fade-in motion** — The Hero at 1440 px: photo-4.svg under the 80 % navy overlay with the brand-blue eyebrow 'Cloud', the white H1 'Accelerate your growth', the 50 % white description and an outline 'Talk to our experts' button and a text link 'Explore our services' with an arrow, both white; a frame about 250 ms into the 800 ms Fade in, the whole content block half transparent while the image is static.

![Fade-in motion: The Hero at 1440 px: photo-4.svg under the 80 % navy overlay with the brand-blue eyebrow 'Cloud', the white H1 'Accelerate your growth', the 50 % white description and an outline 'Talk to our experts' button and a text link 'Explore o](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/hero/screenshots/handover/hero-motion-fade.jpg)

**Slide-up motion** — The Hero at 1440 px: photo-4.svg under the 80 % navy overlay with the brand-blue eyebrow 'Cloud', the white H1 'Accelerate your growth', the 50 % white description and an outline 'Talk to our experts' button and a text link 'Explore our services' with an arrow, both white; a frame about 300 ms into the 800 ms Slide up, the content block slightly below its final place and partly transparent.

![Slide-up motion: The Hero at 1440 px: photo-4.svg under the 80 % navy overlay with the brand-blue eyebrow 'Cloud', the white H1 'Accelerate your growth', the 50 % white description and an outline 'Talk to our experts' button and a text link 'Explore ](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/hero/screenshots/handover/hero-motion-slide.jpg)

**Zoom motion** — The Hero at 1440 px: photo-4.svg under the 80 % navy overlay with the brand-blue eyebrow 'Cloud', the white H1 'Accelerate your growth', the 50 % white description and an outline 'Talk to our experts' button and a text link 'Explore our services' with an arrow, both white; a frame about 300 ms into the 1600 ms Zoom (image), the photograph slightly enlarged while the text is fully visible.

![Zoom motion: The Hero at 1440 px: photo-4.svg under the 80 % navy overlay with the brand-blue eyebrow 'Cloud', the white H1 'Accelerate your growth', the 50 % white description and an outline 'Talk to our experts' button and a text link 'Explore our ](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/hero/screenshots/handover/hero-motion-zoom.jpg)

**Default CTA view** — A crop of the CTA row of a Hero at 1440 px (title 'Building on belief' over photo-3.svg): the CTA 'Explore our services' (CTA view Default) as dark text with a trailing right arrow, no border or fill.

![Default CTA view: A crop of the CTA row of a Hero at 1440 px title 'Building on belief' over photo-3.svg: the CTA 'Explore our services' CTA view Default as dark text with a trailing right arrow, no border or fill.](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/hero/screenshots/handover/hero-cta-default.jpg)

**Primary CTA** — A crop of the CTA row of a Hero at 1440 px (title 'Building on belief' over photo-3.svg): the Primary CTA 'Talk to our experts' as a pill-shaped filled black button with white text and a right arrow.

![Primary CTA: A crop of the CTA row of a Hero at 1440 px title 'Building on belief' over photo-3.svg: the Primary CTA 'Talk to our experts' as a pill-shaped filled black button with white text and a right arrow.](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/hero/screenshots/handover/hero-cta-primary.jpg)

**Secondary CTA** — A crop of the CTA row of a Dark blue Hero at 1440 px (title 'Building on belief' over photo-3.svg under the navy overlay): the Secondary CTA 'Explore our services' as a pill-shaped outline button with white border, white text and a right arrow.

![Secondary CTA: A crop of the CTA row of a Dark blue Hero at 1440 px title 'Building on belief' over photo-3.svg under the navy overlay: the Secondary CTA 'Explore our services' as a pill-shaped outline button with white border, white text and a right](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/hero/screenshots/handover/hero-cta-secondary.jpg)

**Right arrow CTA** — A crop of the CTA row of a Hero at 1440 px (title 'Building on belief' over photo-3.svg): the text CTA 'Explore our services' (CTA view Default, CTA Arrow Right) with a right-pointing arrow after the text.

![Right arrow CTA: A crop of the CTA row of a Hero at 1440 px title 'Building on belief' over photo-3.svg: the text CTA 'Explore our services' CTA view Default, CTA Arrow Right with a right-pointing arrow after the text.](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/hero/screenshots/handover/hero-cta-arrow-right.jpg)

**Down arrow CTA** — A crop of the CTA row of a Hero at 1440 px (title 'Building on belief' over photo-3.svg): the text CTA 'Discover our story' (link #anchor-our-story, CTA Arrow Down) with a down-pointing arrow after the text.

![Down arrow CTA: A crop of the CTA row of a Hero at 1440 px title 'Building on belief' over photo-3.svg: the text CTA 'Discover our story' link #anchor-our-story, CTA Arrow Down with a down-pointing arrow after the text.](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/hero/screenshots/handover/hero-cta-arrow-down.jpg)

**New-window CTA** — A crop of the CTA row of a Hero at 1440 px (title 'Building on belief' over photo-3.svg): the Primary button 'Read the full report' in its hover state; it links to https://www.example.com/reports/ai-outlook-2026.pdf and opens in a new tab, with no visible new-tab hint.

![New-window CTA: A crop of the CTA row of a Hero at 1440 px title 'Building on belief' over photo-3.svg: the Primary button 'Read the full report' in its hover state; it links to https://www.example.com/reports/ai-outlook-2026.pdf and opens in a new t](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/hero/screenshots/handover/hero-cta-new-window.jpg)

**Hero with an H2 title** — The Hero at 1440 px: photo-8.svg under the 80 % white overlay with the eyebrow 'Industries', the title 'Industries we serve', the description and one Primary button 'Explore industries', centred; it looks the same as an H1 Hero, but the title is an h2 element.

![Hero with an H2 title: The Hero at 1440 px: photo-8.svg under the 80 % white overlay with the eyebrow 'Industries', the title 'Industries we serve', the description and one Primary button 'Explore industries', centred; it looks the same as an H1 Hero](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/hero/screenshots/handover/hero-title-h2.jpg)

**Universal Editor canvas** — The Hero at 1440 px in Universal Editor Edit mode (annotated preview, not a Universal Editor screenshot): the Enterprise AI banner selected, with A on the block, B on photo-1.svg, C on the square-3 icon, D on 'Enterprise AI', E on 'Building on belief', F on the description and G on the two CTAs. (Annotated preview in editor mode with sample content; letters as in the annotations list, not a Universal Editor screenshot; file screenshots/hero-authoring-view.jpg)

![Universal Editor canvas: The Hero at 1440 px in Universal Editor Edit mode annotated preview, not a Universal Editor screenshot: the Enterprise AI banner selected, with A on the block, B on photo-1.svg, C on the square-3 icon, D on 'Enterprise AI', E](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/hero/screenshots/handover/hero-authoring-view.jpg)

**Properties panel** — The Hero properties panel with its five tabs (Image, Content, Links, Style, Additional), the Image tab open showing Icon, Icon Image Alt Text, Hero Image type, Hero Image Path, Hero Image alt text and Hero View. (Dialog reference generated from the component model, not a Universal Editor screenshot; file screenshots/hero-properties-panel.jpg)

![Properties panel: The Hero properties panel with its five tabs Image, Content, Links, Style, Additional, the Image tab open showing Icon, Icon Image Alt Text, Hero Image type, Hero Image Path, Hero Image alt text and Hero View. Dialog reference gener](https://raw.githubusercontent.com/sradha-tcs/tcs-corp-delivery/main/docs/handover/02-development/blocks/hero/screenshots/handover/hero-properties-panel.jpg)

Universal Editor dialogs (no screenshot exists yet; to be captured on AEM author):

```text
[Screenshot Placeholder]

File name:
hero-dialog-content-desktop.png

Purpose:
The Content tab of the Hero properties in Universal Editor, with the fields of the table "Content tab — Hero" in Authorable Fields below.

Annotations:
A = Icon
B = Icon Image Alt Text
C = Enable icon animation
D = Hero Image type
E = Hero Media Path
F = Hero Image alt text
G = Avatar image
H = Avatar image alt text
I = Hero View
J = Eyebrow
```

```text
[Screenshot Placeholder]

File name:
hero-dialog-style-desktop.png

Purpose:
The Style tab of the Hero properties in Universal Editor, with the fields of the table "Style tab — Hero" in Authorable Fields below.

Annotations:
A = Hero Variation
B = Vertical Alignment
C = Horizontal Alignment
D = Text Alignment
E = BG Color
F = Icon color
G = Eyebrow color
H = Title color
I = Description color
```

```text
[Screenshot Placeholder]

File name:
hero-dialog-additional-desktop.png

Purpose:
The Additional tab of the Hero properties in Universal Editor, with the fields of the table "Additional tab — Hero" in Authorable Fields below.

Annotations:
A = Anchor ID
B = Hide block
C = Animation Type
D = Motion Speed
E = Animation Trigger
F = Background animation
G = Padding left
H = Padding right
I = Padding top
J = Padding bottom
```

```text
[Screenshot Placeholder]

File name:
hero-cta-dialog-fields-desktop.png

Purpose:
The dialog of the CTA properties in Universal Editor, with the fields of the table "Fields — CTA" in Authorable Fields below.

Annotations:
A = CTA Link
B = CTA Title
C = CTA Link Type
D = CTA view
E = CTA Arrow
```

<!-- END GENERATED: screenshots -->

States without a screenshot:

```text
[Screenshot Placeholder]

File name:
hero-added-editor-desktop.png

Purpose:
The Hero just added to a Section in Universal Editor, with the template defaults (Middle, Center, Center align, H1) and no content yet.

Annotations:
A = Hero in the content tree
B = Add (+) of the Hero (offers CTA)
C = Properties panel with the Content, Style and Additional tabs
```

```text
[Screenshot Placeholder]

File name:
hero-cta-editor-placeholder-desktop.png

Purpose:
A CTA item just added with Add, before its CTA Link is filled: the dashed editor placeholder with the itemEditorHint text in the CTA row (Universal Editor only).

Annotations:
A = Dashed CTA placeholder
B = Placeholder text "Not shown yet: fill in this item's properties."
C = CTA item selected in the content tree
```

```text
[Screenshot Placeholder]

File name:
hero-lottie-focus-desktop.png

Purpose:
A Lotto Hero with keyboard focus on the pause / play button, and the same button after activation (label switched from "Pause animation" to "Play animation").

Annotations:
A = Animation pause / play button with focus ring
B = Lottie animation behind the overlay
```

```text
[Screenshot Placeholder]

File name:
hero-cta-focus-desktop.png

Purpose:
Keyboard focus on a Primary and a Default (text with arrow) CTA, on the Default overlay and on BG Color Dark blue.

Annotations:
A = Focused Primary CTA
B = Focused Default CTA (tertiary) with arrow
```

```text
[Screenshot Placeholder]

File name:
hero-lottie-failed-desktop.png

Purpose:
A Lotto Hero whose animation file could not be loaded (e.g. the JSON asset is not published): the animation and its pause / play button are hidden, the overlay and the content remain.

Annotations:
A = Hero without animation
B = Content block still rendered
```

```text
[Screenshot Placeholder]

File name:
hero-empty-editor-desktop.png

Purpose:
A Hero without any content in Universal Editor (an empty banner of the minimum height) and the same Hero on the page.

Annotations:
A = Empty Hero banner
```

```text
[Screenshot Placeholder]

File name:
hero-align-left-mobile.png

Purpose:
Horizontal Alignment Left on a narrow screen: the content block takes the full width inside the page gutter (it is at most 62.5rem wide).

Annotations:
A = Content block at full width
B = Left-aligned text and CTAs
```

## For Content Authors

1. **Add the block.** In Universal Editor select a Section, a Columns Container column, a Gen Carousel or a Tabs Container in the content tree, choose **Add (+)** and pick **Hero**. A new Hero stores Vertical Alignment Middle, Horizontal Alignment Center, Text Alignment Center align and Title heading level H1 (the title is an h1; its size is Display 2 until a Title size is chosen).
2. **Open its properties.** Select the Hero in the content tree; the properties panel shows the **Content**, **Style** and **Additional** tabs.
3. **Enter content (Content tab).** Choose a **Hero Media Path** and enter its **Hero Image alt text** (leave the alt empty only for a decorative image). Enter the **Eyebrow**, **Title** and **Description**; choose a **Title size** (Display 1 to 3, H1 to H5 from the site's type scale; Display 2 when none is chosen). Display 1 to 3 and H1 make the title the page's main heading (an h1, a level 2 heading when the page already has one above it), H2 to H5 a heading of that level. (Article and case study keeps **Title heading level**, H1 or H2, and its own Title Font fields.) Add an **Icon** (with **Icon Image Alt Text**) only if the design needs it; turn on **Enable icon animation** to make it spin slowly and continuously (the prototype's emblem spin); with the toggle on and no Icon, the Hero shows the default wireframe cube.
4. **Select variations.** For an animation set **Hero Image type** to Lotto and choose a Lottie `.json` file as the Hero Media Path. For a background video set **Hero Image type** to Video and choose an MP4 or WebM file from the DAM as the Hero Media Path (publish the video with the page). For an illustration that must be shown whole set **Hero View** to Contained image. On the **Style** tab choose **Vertical Alignment**, **Horizontal Alignment**, **Text Alignment** and **BG Color**. For a shorter banner with the image and the title only, set **Hero Variation** (Style tab) to Image strip: the Icon, Eyebrow, Description and CTA List fields and the Icon, Eyebrow and Description colors are then hidden, and the banner is 360px high (280px on mobile). For the same banner without an image, set it to **Minimal text**: only **Content type** (used when the page's metadata has none), **Title** and **Title size** stay on the Content tab, and the BG Color gives the background.
5. **Add CTAs.** Select the Hero, choose **Add (+)** and pick **CTA**. Fill **CTA Link** (required) and **CTA Title**; choose **CTA view** (Default text link, Primary, Secondary), **CTA Arrow** (Auto, Right, Down) and **CTA Link Type** (Open in New Window only when needed). Reorder CTAs by dragging them in the content tree; the page shows them in that order.
6. **Additional tab.** Set an Anchor ID, Hide block, animations or spacing only when needed (see [Authorable Fields](#authorable-fields)).
7. **Preview.** Switch Universal Editor to Preview (animations play only there) or open the page on aem.page; check desktop, tablet and mobile widths.
8. **Publish.** Publish the page with its referenced assets. A Lottie `.json` file is served only once it is published itself (images travel with the page).
9. **Validate the published output.** On aem.live check the image loads with its alt text, exactly one H1 is on the page, every CTA goes to the right target, and a Lottie animation plays and pauses.

**Minimum required content:** a Title (a Hero without one renders, but has no heading). **Recommended:** a Hero Image with alt text, an Eyebrow, a Description and one or two CTAs. **Optional:** Icon, Lotto, Video, Contained image, alignments, BG Color, Additional tab options.

## Authorable Fields

<!-- BEGIN GENERATED: fields (npm run build:docs) -->

### Hero (`hero`)

Model `hero`; template name "Hero" (the block class AEM renders); children: `hero-cta`.

Stored on a new component (definition template): `classes_alignment` = `"align-middle"`, `content_titleType` = `"h1"`, `content_nameType` = `"h1"`, `classes_horizontal` = `"align-center"`, `classes_textAlignment` = `"text-center"`.

#### Content tab — Hero

| Field label | Property | Type | Required | Default | Allowed values | Author guidance | Example |
| ----------- | -------- | ---- | -------- | ------- | -------------- | --------------- | ------- |
| Icon | `content_icon` | reference | No | — | — | Shown when `classes_variation` is not `variation-image-strip` and `classes_variation` is not `variation-article-case-study` and `classes_variation` is not `variation-minimal-text` and `classes_variation` is not `variation-profile-hero`. | /content/dam/tcs-corp/block-library/images/square-sample-3.jpg |
| Icon Image Alt Text | `content_iconAlt` | text | No | — | — | Leave empty if the icon is decorative. Shown when `classes_variation` is not `variation-image-strip` and `classes_variation` is not `variation-article-case-study` and `classes_variation` is not `variation-minimal-text` and `classes_variation` is not `variation-profile-hero`. Delivered with `content_icon` (field collapse). | — |
| Enable icon animation | `classes_iconanimation` | boolean | No | `false` | on / off | The icon spins continuously: tilted 35°, it turns 360° around its vertical axis, one turn every 14 seconds. Off: the icon stays still. Without an Icon, the toggle shows the default wireframe cube. Not in the editor's edit mode, and never for visitors who reduce motion. Shown when `classes_variation` is not `variation-image-strip` and `classes_variation` is not `variation-article-case-study` and `classes_variation` is not `variation-minimal-text` and `classes_variation` is not `variation-profile-hero`. Delivered as a block class. | — |
| Hero Image type | `classes_media` | select | No | "" | Default (""), Lotto (`lottie`), Video (`media-video`) | Default: the Hero Media Path is an image. Lotto: it is a Lottie animation file (.json), played as the hero background. Video: it is a video file (MP4 or WebM), played muted and looping as the hero background. Shown when `classes_variation` is not `variation-article-case-study` and `classes_variation` is not `variation-minimal-text` and `classes_variation` is not `variation-profile-hero`. Delivered as a block class. | lottie |
| Hero Media Path | `image` | reference | No | — | — | Default: an image. Lotto: a Lottie animation file (.json). Video: a video file (MP4 or WebM, published with the page). Shown when `classes_variation` is not `variation-article-case-study` and `classes_variation` is not `variation-minimal-text` and `classes_variation` is not `variation-profile-hero`. | /content/dam/tcs-corp/block-library/images/wide-sample.jpg |
| Hero Image alt text | `imageAlt` | text | No | — | — | Leave empty if the image, animation or video is decorative. Shown when `classes_variation` is not `variation-article-case-study` and `classes_variation` is not `variation-minimal-text` and `classes_variation` is not `variation-profile-hero`. Delivered with `image` (field collapse). | Consultants reviewing a transformation roadmap |
| Avatar image | `avatar` | reference | No | — | — | The person's portrait, shown as a circle. Shown when `classes_variation` is `variation-profile-hero`. | — |
| Avatar image alt text | `avatarAlt` | text | No | — | — | e.g. Portrait of the person. Leave empty if the name next to it says the same. Shown when `classes_variation` is `variation-profile-hero`. Delivered with `avatar` (field collapse). | — |
| Hero View | `classes` | select | No | "" | Default (""), Contained image (`media-contained`) | Default: the image fills the hero behind the content. Contained image: the image (e.g. an illustration) is shown whole, centered behind the content. Shown when `classes_variation` is not `variation-article-case-study` and `classes_variation` is not `variation-minimal-text` and `classes_variation` is not `variation-profile-hero`. | media-contained |
| Eyebrow | `content_eyebrow` | text | No | — | — | Shown when `classes_variation` is not `variation-image-strip` and `classes_variation` is not `variation-article-case-study` and `classes_variation` is not `variation-minimal-text`. | Enterprise AI |
| Block metadata | `classes_blockmetadata` | boolean | No | `false` | on / off | Off (default): the meta row (tags, content type, published date, reading time) comes from the page's metadata sheet; a value the sheet doesn't have isn't shown (the sheet doesn't apply in the author view). On: the metadata sheet is blocked; the Content type, Published date and Reading time entered below are used. Shown when `classes_variation` is `variation-article-case-study`. Delivered as a block class. | — |
| Content type | `content_contentLabel` | text | No | — | — | The content type (e.g. Case study, Careers). Article and case study: in the meta row, shown while Block metadata is on. Minimal text: above the title, used only when the page's metadata has none (the content-type column of the metadata sheet), e.g. in the author view, where the sheet doesn't apply. Shown when (`classes_variation` is `variation-article-case-study` and `classes_blockmetadata` is set) or `classes_variation` is `variation-minimal-text`. | — |
| Published date | `content_publishDate` | date-time | No | — | — | In the meta row while Block metadata is on. Shown when `classes_variation` is `variation-article-case-study` and `classes_blockmetadata` is set. | — |
| Reading time (minutes) | `content_readingTime` | text | No | — | — | A number of minutes, e.g. 15. In the meta row while Block metadata is on. Shown when `classes_variation` is `variation-article-case-study` and `classes_blockmetadata` is set. | — |
| Title | `content_title` | text | No | — | — | Shown when `classes_variation` is not `variation-profile-hero`. | Building on belief |
| Title heading level | `content_titleType` | select | No | `h1` | H1 (`h1`), H2 (`h2`) | Use H1 for the first hero of a page, H2 for the others. Shown when `true` is `false`. Delivered with `content_title` (field collapse). | h1 |
| Name | `content_name` | text | No | — | — | The person's name. Shown when `classes_variation` is `variation-profile-hero`. | — |
| Name heading level | `content_nameType` | select | No | `h1` | H1 (`h1`), H2 (`h2`) | Makes the name a heading; Name size sets its level. Shown when `true` is `false`. Delivered with `content_name` (field collapse). | — |
| Title size | `classes_titlesize` | select | No | `title-size-display-2` | Display 1 (`title-size-display-1`), Display 2 (default) (`title-size-display-2`), Display 3 (`title-size-display-3`), H1 (`title-size-heading-1`), H2 (`title-size-heading-2`), H3 (`title-size-heading-3`), H4 (`title-size-heading-4`), H5 (`title-size-heading-5`) | The title's size from the site's type styles (Display 2 by default, also for heroes without a Title size). Display 1 to 3 and H1 make the title the page's main heading (the first one on the page; a later one is a level 2 heading), H2 to H5 a heading of that level. Every variation (in Article and case study it replaces the Page Header's Title Font). Shown when `classes_variation` is not `variation-profile-hero`. Delivered as a block class. | — |
| Name size | `classes_namesize` | select | No | `name-size-display-2` | Display 1 (`name-size-display-1`), Display 2 (default) (`name-size-display-2`), Display 3 (`name-size-display-3`), H1 (`name-size-heading-1`), H2 (`name-size-heading-2`), H3 (`name-size-heading-3`), H4 (`name-size-heading-4`), H5 (`name-size-heading-5`) | The name's size from the site's type styles (Display 2 by default). Display 1 to 3 and H1 make the name the page's main heading (the first one on the page; a later one is a level 2 heading), H2 to H5 a heading of that level. Shown when `classes_variation` is `variation-profile-hero`. Delivered as a block class. | — |
| Role | `content_role` | text | No | — | — | The person's role, e.g. Transformation Manager: below the name. Shown when `classes_variation` is `variation-profile-hero`. | — |
| Description | `content_description` | richtext | No | "" | — | Shown when `classes_variation` is not `variation-image-strip` and `classes_variation` is not `variation-minimal-text` and `classes_variation` is not `variation-profile-hero`. | — |
| CTA List | `ctas` | container (multiple) | No | — | — | CTAs authored before CTA items. Add CTAs to the hero with Add (CTA) instead. Shown when `classes_variation` is not `variation-image-strip` and `classes_variation` is not `variation-minimal-text` and `classes_variation` is not `variation-profile-hero`. | — |
| CTA List › CTA Title | `ctaText` | text | No | — | — | — | — |
| CTA List › CTA Text color | `ctaTextColor` | select | No | `cta-text-black` | Default (Black) (`cta-text-black`), White (`cta-text-white`) | Text Color of CTA | — |
| CTA List › CTA Link | `cta` | aem-content | No | — | — | — | — |
| CTA List › CTA Link Type | `ctaTarget` | select | No | `same-window` | Default (`same-window`), Open in New Window (`new-window`) | — | — |
| CTA List › CTA view | `ctaType` | select | No | `default` | Default (`default`), Primary (`primary`), Secondary (`secondary`) | — | — |
| CTA List › Primary CTA BG Color (Primary only) | `ctaPrimaryBackground` | select | No | `primary-bg-default` | Default (`primary-bg-default`), Blue-cyan (azure) (`primary-bg-azure`), Transparent (`primary-bg-transparent`), Black 40% (`primary-bg-black-40`) | Background Color of Primary CTA | — |
| CTA List › Primary CTA Border color (Primary only) | `ctaPrimaryBorder` | select | No | `primary-border-default` | Default (as the BG Color) (`primary-border-default`), Black (`primary-border-black`), White (`primary-border-white`), Slate (`primary-border-slate-100`), No border (`primary-border-none`) | Border Color of Primary CTA | — |
| CTA List › Secondary CTA BG Color (Secondary only) | `ctaBackground` | select | No | `secondary-bg-default` | Default (transparent) (`secondary-bg-default`), Light grey (`secondary-bg-light-grey`), Black 40% (`secondary-bg-black-40`), Dark navy (`secondary-bg-dark-navy`) | Background Color of Secondary CTA | — |
| CTA List › Secondary CTA Border color (Secondary only) | `ctaBorder` | select | No | `secondary-border-white` | White (`secondary-border-white`), Black (`secondary-border-black`), Slate (`secondary-border-slate-100`) | Border Color of Secondary CTA | — |
| CTA List › CTA Arrow | `ctaArrow` | select | No | `right` | Right (`right`), Down (`down`) | Direction of the arrow next to the CTA text. | — |

#### Style tab — Hero

| Field label | Property | Type | Required | Default | Allowed values | Author guidance | Example |
| ----------- | -------- | ---- | -------- | ------- | -------------- | --------------- | ------- |
| Hero Variation | `classes_variation` | select | No | "" | Default (""), Image strip (`variation-image-strip`), Article and case study (`variation-article-case-study`), Minimal text (`variation-minimal-text`), Profile Hero (`variation-profile-hero`) | Default: the hero as it is. Image strip: a shorter hero (360px high, 280px on mobile) with the image and the title only; the icon, eyebrow, description and CTAs are not available. Article and case study: an article header (meta row, Title and Description side by side, CTAs); its meta row comes from the authored fields, or from the page's metadata sheet with Block metadata. Minimal text: the Image strip without media, the content type above the title. Profile Hero: a person's profile (eyebrow, a round portrait from the Hero Media Path, the name and the role) on the BG Color. Delivered as a block class. | — |
| Vertical Alignment | `classes_alignment` | select | No | `align-middle` | Top (`align-top`), Middle (`align-middle`), Bottom (`align-bottom`) | Position of the content block: top, middle or bottom of the hero. Shown when `classes_variation` is not `variation-article-case-study` and `classes_variation` is not `variation-profile-hero`. Delivered as a block class. | align-top |
| Horizontal Alignment | `classes_horizontal` | select | No | `align-center` | Left (`align-left`), Center (`align-center`), Right (`align-right`) | Position of the content block: left, center or right of the hero (on desktop). Shown when `classes_variation` is not `variation-article-case-study` and `classes_variation` is not `variation-profile-hero`. Delivered as a block class. | align-left |
| Text Alignment | `classes_textAlignment` | select | No | `text-center` | Left align (`text-left`), Center align (`text-center`), Right align (`text-right`) | Alignment of the icon, text and CTAs inside the content block. Shown when `classes_variation` is not `variation-article-case-study` and `classes_variation` is not `variation-profile-hero`. Delivered as a block class. | text-left |
| BG Color | `classes_background` | select | No | "" | Default (""), Light, no overlay (`bg-light`), Dark blue (`bg-dark`), Dark blue (subtle) (`bg-dark-subtle`), Black (`bg-black`), Charcoal Black 80 (cool charcoal) (`bg-charcoal-80`), Midnight Navy 60 (`bg-navy-60`), Charcoal Black 40 (deep charcoal) (`bg-charcoal-40`), Brand blue (#216AC3) (`bg-brand`) | Default: light, the image under a white overlay. Light, no overlay: the image as is (e.g. a light gradient) with dark text. The dark options put white text over a navy, black or charcoal overlay. Shown when `classes_variation` is not `variation-article-case-study`. Delivered as a block class. | bg-dark |
| Icon color | `classes_iconcolor` | select | No | "" | Default (as authored) (""), Black (`icon-black`), White (`icon-white`), Blue (`icon-blue`), Pale blue (`icon-pale-blue`) | Colour of the icon above the title, for a single-colour SVG icon. Default keeps the icon as authored. Shown when `classes_variation` is not `variation-image-strip` and `classes_variation` is not `variation-article-case-study` and `classes_variation` is not `variation-minimal-text` and `classes_variation` is not `variation-profile-hero`. Delivered as a block class. | — |
| Eyebrow color | `classes_eyebrowcolor` | select | No | "" | Default (white) (""), Royal blue (`eyebrow-royal-blue`), Soft sky blue (`eyebrow-sky-blue`) | Colour of the eyebrow above the title. Shown when `classes_variation` is not `variation-image-strip` and `classes_variation` is not `variation-article-case-study` and `classes_variation` is not `variation-minimal-text`. Delivered as a block class. | — |
| Title color | `classes_titlecolor` | select | No | "" | Default (""), Black (`title-black`), White (`title-white`) | Colour of the title. Default: as the BG Color sets it (black on Default and Light, white on the dark options). Shown when `classes_variation` is not `variation-article-case-study`. Delivered as a block class. | — |
| Description color | `classes_descriptioncolor` | select | No | "" | Default (""), Black (`description-black`), White (`description-white`) | Colour of the description. Default: as the BG Color sets it (black on Default and Light, white on the dark options). Shown when `classes_variation` is not `variation-image-strip` and `classes_variation` is not `variation-article-case-study` and `classes_variation` is not `variation-minimal-text` and `classes_variation` is not `variation-profile-hero`. Delivered as a block class. | — |

#### Additional tab — Hero

| Field label | Property | Type | Required | Default | Allowed values | Author guidance | Example |
| ----------- | -------- | ---- | -------- | ------- | -------------- | --------------- | ------- |
| Anchor ID | `classes_anchor` | text | No | — | regExp: ^anchor-[a-z0-9][a-z0-9-]*$; customErrorMsg: Start with anchor-, then lower-case letters, digits and hyphens. | A unique ID of the block on the page, starting with anchor-, e.g. anchor-our-services; link to it with #anchor-our-services. Delivered as a block class. | — |
| Hide block | `classes_hideblock` | boolean | No | `false` | on / off | Hides the whole block on the page until it is turned off (shown faded in the editor). Delivered as a block class. | — |
| Animation Type | `classes_animation` | select | No | "" | None (""), Fade in (`motion-fade-in`), Fade up (`motion-fade-up`), Fade down (`motion-fade-down`), Fade left (`motion-fade-left`), Fade right (`motion-fade-right`), Slide up (`motion-slide-up`), Slide down (`motion-slide-down`), Slide left (`motion-slide-left`), Slide right (`motion-slide-right`), Scale in (`motion-scale-in`) | How the block's content appears; repeated items (cards, list items, accordion items, columns) appear one after another. None: shown as is. Not played in the editor or when the visitor prefers reduced motion. Delivered as a block class. | motion-fade-in |
| Motion Speed | `classes_animationspeed` | select | No | "" | Medium (""), Fast (`motion-fast`), Slow (`motion-slow`) | How fast the block's animations run (Animation Type 0.3 / 0.6 / 0.9 s; the Background animation takes 1.5 times as long). Shown when (`classes_animation` is set and `classes_animation` is not empty) or (`classes_bganimation` is set and `classes_bganimation` is not empty). Delivered as a block class. | motion-slow |
| Animation Trigger | `classes_animationtrigger` | select | No | "" | On Scroll / Viewport Entry (""), On Page Load (`motion-on-load`) | When the block's animations run. On Scroll: when the block comes into view (at once if it is in view when the page opens). On Page Load: as soon as the block is ready, wherever it is on the page. Shown when (`classes_animation` is set and `classes_animation` is not empty) or (`classes_bganimation` is set and `classes_bganimation` is not empty). Delivered as a block class. | motion-on-load |
| Background animation | `classes_bganimation` | select | No | "" | None (""), Fade in (`bg-motion-fade-in`), Reveal from the centre (`bg-motion-reveal`), Wipe left to right (`bg-motion-wipe-right`), Wipe right to left (`bg-motion-wipe-left`), Wipe bottom to top (`bg-motion-wipe-up`), Scale reveal (`bg-motion-scale`) | How the block's background (its colour, image or overlay as set in the block) appears. It doesn't animate the content: see Animation Type. Motion Speed and Animation Trigger apply to it too. Not played in the editor or when the visitor prefers reduced motion. Shown when `classes_variation` is not `variation-article-case-study`. Delivered as a block class. | bg-motion-scale |
| Padding left | `classes_paddingleft` | select | No | "" | Default (""), 0 (none) (`pl-0`), 0.25rem (space-100) (`pl-100`), 0.5rem (space-200) (`pl-200`), 0.75rem (space-300) (`pl-300`), 1rem (space-400) (`pl-400`), 1.25rem (space-500) (`pl-500`), 1.5rem (space-600) (`pl-600`), 2rem (space-800) (`pl-800`), 2.5rem (space-1000) (`pl-1000`), 3rem (space-1200) (`pl-1200`), 4rem (space-1600) (`pl-1600`), 5rem (space-2000) (`pl-2000`), 6rem (space-2400) (`pl-2400`), 7.5rem (space-3000) (`pl-3000`) | Delivered as a block class. | — |
| Padding right | `classes_paddingright` | select | No | "" | Default (""), 0 (none) (`pr-0`), 0.25rem (space-100) (`pr-100`), 0.5rem (space-200) (`pr-200`), 0.75rem (space-300) (`pr-300`), 1rem (space-400) (`pr-400`), 1.25rem (space-500) (`pr-500`), 1.5rem (space-600) (`pr-600`), 2rem (space-800) (`pr-800`), 2.5rem (space-1000) (`pr-1000`), 3rem (space-1200) (`pr-1200`), 4rem (space-1600) (`pr-1600`), 5rem (space-2000) (`pr-2000`), 6rem (space-2400) (`pr-2400`), 7.5rem (space-3000) (`pr-3000`) | Delivered as a block class. | — |
| Padding top | `classes_paddingtop` | select | No | "" | Default (""), 0 (none) (`pt-0`), 0.25rem (space-100) (`pt-100`), 0.5rem (space-200) (`pt-200`), 0.75rem (space-300) (`pt-300`), 1rem (space-400) (`pt-400`), 1.25rem (space-500) (`pt-500`), 1.5rem (space-600) (`pt-600`), 2rem (space-800) (`pt-800`), 2.5rem (space-1000) (`pt-1000`), 3rem (space-1200) (`pt-1200`), 4rem (space-1600) (`pt-1600`), 5rem (space-2000) (`pt-2000`), 6rem (space-2400) (`pt-2400`), 7.5rem (space-3000) (`pt-3000`) | Delivered as a block class. | — |
| Padding bottom | `classes_paddingbottom` | select | No | "" | Default (""), 0 (none) (`pb-0`), 0.25rem (space-100) (`pb-100`), 0.5rem (space-200) (`pb-200`), 0.75rem (space-300) (`pb-300`), 1rem (space-400) (`pb-400`), 1.25rem (space-500) (`pb-500`), 1.5rem (space-600) (`pb-600`), 2rem (space-800) (`pb-800`), 2.5rem (space-1000) (`pb-1000`), 3rem (space-1200) (`pb-1200`), 4rem (space-1600) (`pb-1600`), 5rem (space-2000) (`pb-2000`), 6rem (space-2400) (`pb-2400`), 7.5rem (space-3000) (`pb-3000`) | Delivered as a block class. | — |
| Margin left | `classes_marginleft` | select | No | "" | Default (""), 0 (none) (`ml-0`), 0.25rem (space-100) (`ml-100`), 0.5rem (space-200) (`ml-200`), 0.75rem (space-300) (`ml-300`), 1rem (space-400) (`ml-400`), 1.25rem (space-500) (`ml-500`), 1.5rem (space-600) (`ml-600`), 2rem (space-800) (`ml-800`), 2.5rem (space-1000) (`ml-1000`), 3rem (space-1200) (`ml-1200`), 4rem (space-1600) (`ml-1600`), 5rem (space-2000) (`ml-2000`), 6rem (space-2400) (`ml-2400`), 7.5rem (space-3000) (`ml-3000`) | Delivered as a block class. | — |
| Margin right | `classes_marginright` | select | No | "" | Default (""), 0 (none) (`mr-0`), 0.25rem (space-100) (`mr-100`), 0.5rem (space-200) (`mr-200`), 0.75rem (space-300) (`mr-300`), 1rem (space-400) (`mr-400`), 1.25rem (space-500) (`mr-500`), 1.5rem (space-600) (`mr-600`), 2rem (space-800) (`mr-800`), 2.5rem (space-1000) (`mr-1000`), 3rem (space-1200) (`mr-1200`), 4rem (space-1600) (`mr-1600`), 5rem (space-2000) (`mr-2000`), 6rem (space-2400) (`mr-2400`), 7.5rem (space-3000) (`mr-3000`) | Delivered as a block class. | — |
| Margin top | `classes_margintop` | select | No | "" | Default (""), 0 (none) (`mt-0`), 0.25rem (space-100) (`mt-100`), 0.5rem (space-200) (`mt-200`), 0.75rem (space-300) (`mt-300`), 1rem (space-400) (`mt-400`), 1.25rem (space-500) (`mt-500`), 1.5rem (space-600) (`mt-600`), 2rem (space-800) (`mt-800`), 2.5rem (space-1000) (`mt-1000`), 3rem (space-1200) (`mt-1200`), 4rem (space-1600) (`mt-1600`), 5rem (space-2000) (`mt-2000`), 6rem (space-2400) (`mt-2400`), 7.5rem (space-3000) (`mt-3000`) | Delivered as a block class. | — |
| Margin bottom | `classes_marginbottom` | select | No | "" | Default (""), 0 (none) (`mb-0`), 0.25rem (space-100) (`mb-100`), 0.5rem (space-200) (`mb-200`), 0.75rem (space-300) (`mb-300`), 1rem (space-400) (`mb-400`), 1.25rem (space-500) (`mb-500`), 1.5rem (space-600) (`mb-600`), 2rem (space-800) (`mb-800`), 2.5rem (space-1000) (`mb-1000`), 3rem (space-1200) (`mb-1200`), 4rem (space-1600) (`mb-1600`), 5rem (space-2000) (`mb-2000`), 6rem (space-2400) (`mb-2400`), 7.5rem (space-3000) (`mb-3000`) | Delivered as a block class. | — |

### CTA (`hero-cta`)

Model `hero-cta`; template name "CTA" (the block class AEM renders).

#### Fields — CTA

| Field label | Property | Type | Required | Default | Allowed values | Author guidance | Example |
| ----------- | -------- | ---- | -------- | ------- | -------------- | --------------- | ------- |
| CTA Link | `link` | aem-content | Yes | — | — | — | — |
| CTA Title | `linkText` | text | No | — | — | Delivered with `link` (field collapse). | — |
| CTA Link Type | `linkTarget` | select | No | "" | Default (""), Open in New Window (`new-window`) | — | — |
| CTA view | `linkStyle` | select | No | "" | Default (""), Primary (`primary`), Secondary (`secondary`) | — | — |
| CTA Arrow | `linkArrow` | select | No | "" | Auto (down for links to sections of this page) (""), Right (`right`), Down (`down`) | Direction of the arrow next to the CTA text. | — |

<!-- END GENERATED: fields -->

Notes on the significant fields (the tables above list every field, default and allowed value):

- **Hero Variation.** Default is the hero as described below. Image strip (`variation-image-strip`) keeps the full width and every other behaviour (media, Hero View, Title, alignments, BG Color, Title color, Additional tab) and changes only the height (360px / 22.5rem on desktop and tablet, 280px / 17.5rem on mobile, with smaller block padding) and the fields: Icon, Icon Image Alt Text, Eyebrow, Description, CTA List, Icon color, Eyebrow color and Description color are hidden by a model `condition` and ignored by `hero.js` (also CTA items added with Add, and values authored before the variation was chosen: they stay in the content and show again with Default). The filter can't depend on the variation, so Add (CTA) is still offered, but its CTAs aren't rendered.
- **Hero Media Path / Hero Image type.** With Default the reference renders as a `<picture>` covering the banner (`object-fit: cover`). With Lotto and a `.json` link the Lottie player renders an SVG animation instead (`createAnimation`, class `hero-animation`). With Video and a video file link (`.mp4`, `.webm`, `.ogv`, `.mov`, `.m4v`; `isVideoFile`) a muted, looping background `<video class="hero-video">` renders instead (`createBackgroundVideo`). With Lotto or Video and an image, the image is shown; with Default and a `.json` or video link, no media is rendered.
- **Hero Image alt text.** Becomes the image's `alt`. For a Lottie file AEM delivers the alt as the link text; `animationLabel` (`utils/media.js`) reads it and the animation gets `role="img"` and `aria-label`; without an alt it is `aria-hidden="true"`.
- **Icon / Icon Image Alt Text.** The first stand-alone picture before the title becomes `div.hero-icon` (`--icon-size-l`, 2.5rem; 3rem from 600px, KB-D-087); further pictures go to the description.
- **Enable icon animation.** A toggle (`classes_iconanimation`, block class `iconanimation`, off by default; shown where the Icon is: Default variation). On: the design prototype's emblem spin: the icon (the SVG, or its Icon color mask), tilted 35° on the X axis, turns 360° around its Y axis continuously, linear, one turn every 14 seconds (`--hero-icon-rotate-duration`; `transform-style: preserve-3d`; CSS only in `hero.css`, keyframes `hero-icon-rotate`: `rotateX(35deg) rotateY(0deg → 360deg) rotateZ(0deg)`). Off: the icon stays still. Not in Universal Editor edit mode; never for reduced motion. No pause / play button (KB-D-105, approved exception to WCAG 2.2.2). **Default icon:** with the toggle on and no Icon authored, `hero.js` `addDefaultIcon` adds the wireframe cube `icons/hero-cube.svg` (`DEFAULT_ICON`, decorative: empty alt, 48 × 48) as `div.hero-icon.hero-icon-default`, with the icon's size, the spin and Icon color; without an Icon color it is drawn in the title's colour (dark on Default and Light, white on the dark BG Colors). Heroes without the toggle stay without an icon; Image strip, Minimal text and Article and case study get none.
- **Eyebrow.** Rendered as `p.hero-eyebrow` only when there is a Title; without a Title every text element goes to the description. Its type is Body small of `styles/styles.css` at every width (`--body-small-size` 14px, `--body-small-weight`, `--body-small-spacing`, `--body-small-line-height` 1.4, 1.6 from 600px).
- **Title / Title size.** Title size (`classes_titlesize`, a block class `title-size-STYLE`) names a type style of `styles/styles.css`: Display 1 `title-size-display-1`, Display 2 `title-size-display-2` (the default value; also used for Heroes without a Title size), Display 3 `title-size-display-3`, H1 to H5 `title-size-heading-1` … `title-size-heading-5` (Name size, `name-size-STYLE`, in Profile Hero). `hero.css` styles the title (`.hero-title`, Article's `.hero-article-title`) **straight from the global tokens, with no Hero variable and nothing set by the block**: one rule per style with its `--STYLE-size`, `--STYLE-weight`, `--STYLE-line-height` and `--STYLE-spacing` (e.g. H1 48px regular, H3 medium, H5 semibold); Display 2, chosen or by default, uses its base tokens (`--display-font-size-2`, `--display-line-height`, `--display-letter-spacing-2`, `--display-2-weight`) so the Home template can still shrink it on short screens. `test/hero/hero-title.test.mjs` checks every option has its tokens and its rule. `hero.js` `sizeTitle` only sets the heading element: a Display style or H1 an `h1`, H2 to H5 an `h2` to `h5`; an `h1` already in `main` before the Hero makes it an `h2` (one H1 per page). Without a Title size the title keeps the element AEM delivers from the hidden Title heading level (`content_titleType`, collapsed into the title: `h1` for new Heroes, `h1` or `h2` for Heroes authored before), with the same one-H1 rule. Title heading level is hidden in every variation (condition `{ "===": [true, false] }`); its stored value is still read.
- **Description.** Rich text in `div.hero-description` (omitted when empty).
- **CTA (item) fields.** CTA view Primary / Secondary render `a.button.primary` / `a.button.secondary`; Default renders `a.button.tertiary` (text with an arrow); on hover it keeps the 8px between the text and the arrow (the shared Tertiary button closes it, which made the CTA narrower and the centred CTAs jiggle under the pointer) and its text and arrow turn black (`--black-1000`) on every BG Color, also in dark sections (on dark Heroes the black hover text has low contrast against the background, by the user's choice). CTA Arrow Down, or Auto with a link starting with `#`, adds `hero-cta-down` (down arrow). Open in New Window sets `target="_blank"`, `rel="noopener noreferrer"` and appends the visually hidden placeholder text `opensInNewTab` ("(opens in a new tab)"). A CTA without a link isn't rendered (in Universal Editor it is a dashed placeholder). The CTA text is Body small of `styles/styles.css` (`--body-small-size` 14px, `--body-small-weight` regular, `--body-small-line-height` 1.4, 1.6 from 600px, `--body-small-spacing` +0.01em) instead of the shared buttons' Medium (500); the button keeps its 50px height (`--button-height`).
- **BG Color.** Default: white overlay at 80 %. Light, no overlay: the image as is. Dark blue: navy overlay at 80 %; Dark blue (subtle): 60 %; Black: black at 80 %; the dark options switch the title to white, the description to 86 % white (`--color-text-on-brand-secondary`, the design's `--color-on-brand-secondary`, KB-D-087) and Secondary / Default CTAs to white; the eyebrow is white on every BG Color unless an Eyebrow color is chosen. Without media no overlay is drawn.
- **Alignments.** Vertical and Horizontal Alignment position the content block (nine positions); Text Alignment aligns the icon, text and CTAs inside it. Heroes authored before Text Alignment existed follow their Horizontal Alignment.
- **Data-layer impact.** None of the fields changes the data-layer entry except the Title (its text is the component's `dc:title`) and Anchor ID (the component id).
- **Legacy mapping.** CTAs authored in the former **CTA List** composite multifield (`ctas`: CTA Title, CTA Link, CTA Link Type, CTA view as bold / italic, CTA Arrow) are still read and shown before the CTA items. A Primary one can have a **Primary CTA BG Color** (Blue-cyan (azure), `#216AC3` `--color-bg-brand` with white text, also in dark sections), a Secondary one a **Secondary CTA BG Color** (Light grey, Black 40%, Dark navy `#1D3142` with Slate `#F3F3F3` text) and **Secondary CTA Border color** (White, the default, Black, Slate `#F3F3F3` `--slate-100`; a Secondary CTA without a border colour, or authored with the former Default (as the BG Color), gets White, `SECONDARY_BORDER_DEFAULT` in `hero.js`, in dark sections too; the former No border is no longer offered, CTAs authored with it keep no border), labelled "(Primary only)" / "(Secondary only)" and always shown in the dialog (Universal Editor doesn't support conditions inside multifields), applied only for their CTA view; any CTA can also have a **CTA Text color** (Default (Black) or White, the field's default Default (Black) for new CTAs: the chosen colour of the text and arrow whatever the CTA view and background, also on Blue-cyan (azure) and in dark sections; choose the one that reads on the background: White on a black button, Black on azure or a light background; CTAs authored before without a value keep their colour): their values (`primary-bg-azure`, `secondary-bg-*` incl. `secondary-bg-dark-navy`, `secondary-border-*` incl. `secondary-border-slate-100`, `CTA_OPTIONS`, and `cta-text-black`, `cta-text-white`, `CTA_TEXT_COLORS` in `hero.js`) become classes of that CTA's button, which `hero.css` styles (hover and focus keep the button's own style); CTA items don't have them (KB-D-062). The former **Motion Type** values (`motion-fade`, `motion-slide`, `motion-zoom`) are mapped by `mapLegacyMotion` to Fade in, Fade up and Background Scale reveal, played Slow unless a Motion Speed is set, and only when the block has no Animation Type / Background animation of its own.
- **Additional tab.** Anchor ID, Hide block, spacing, Animation Type, Motion Speed, Animation Trigger and, because the Hero has an authored background, **Background animation**: see AGENTS.md "Additional tab" and "Animation and skeletons". The content animation moves `.hero-content`; the background animation the media and the overlay.

## Screenshot-Based Authoring Steps

### Authoring Step 1: Add the Hero

```text
[Screenshot Placeholder]

File name:
hero-authoring-step-1.png

Purpose:
The Hero added to the first Section of the page in Universal Editor.

Annotations:
A = Section selected in the content tree
B = Add (+) menu with Hero
C = New Hero with the template defaults
```

### Values to Enter

| Callout | Field | Value | Reason | Expected result |
| ------- | ----- | ----- | ------ | --------------- |
| A | (content tree) | First Section of the page | The opening Hero is the LCP element | Section selected |
| B | Add (+) | Hero | Adds the block | An empty Hero appears |
| C | (properties) | — | Template defaults are stored | Middle, Center, Center align, H1 |

Author action: select the Section, choose Add (+), pick Hero. Expected preview: an empty banner of the minimum height. Expected published result: nothing visible until content is entered. Business rule: only containers whose filter lists `hero` offer it. Validation: the Hero appears in the content tree under the Section. Common mistake: adding the Hero inside a Tabs Container's tab when it should open the page; resolution: move it to the first Section.

### Authoring Step 2: Image and content

```text
[Screenshot Placeholder]

File name:
hero-authoring-step-2.png

Purpose:
The Content tab with the image, alt text, eyebrow, title, heading level and description filled.

Annotations:
A = Hero Media Path
B = Hero Image alt text
C = Eyebrow
D = Title
E = Title size
F = Description
```

### Values to Enter

| Callout | Field | Value | Reason | Expected result |
| ------- | ----- | ----- | ------ | --------------- |
| A | Hero Media Path | /content/dam/tcs-corp/block-library/images/wide-sample.jpg | Cover image | The image fills the banner under the white overlay |
| B | Hero Image alt text | Consultants reviewing a transformation roadmap | Text alternative (WCAG 1.1.1) | `alt` on the image |
| C | Eyebrow | Enterprise AI | Topic label above the title | Brand-coloured eyebrow |
| D | Title | Building on belief | The page's headline | Large title |
| E | Title size | Display 2 (default) | The page's main headline | `h1.hero-title` at the Display 2 size |
| F | Description | Our AI-led services help enterprises grow, transform and compete with confidence. | Supporting sentence | Grey description below the title |

Author action: open the Content tab and enter the values. Expected preview: centred eyebrow, title and description over the softened image. Expected published result: the same, the image loaded eagerly with high priority in the first section. Business rule: the eyebrow only shows when there is a title. Validation: one `h1` on the page. Common mistake: leaving the alt empty for an informative image; resolution: describe the image.

### Authoring Step 3: CTAs

```text
[Screenshot Placeholder]

File name:
hero-authoring-step-3.png

Purpose:
Two CTA items added to the Hero with Add, the first one's dialog open.

Annotations:
A = CTA Link
B = CTA Title
C = CTA view
D = CTA Arrow
E = CTA Link Type
```

### Values to Enter

| Callout | Field | Value | Reason | Expected result |
| ------- | ----- | ----- | ------ | --------------- |
| A | CTA Link | /en/contact (first CTA), /en/services (second CTA) | Destination | Links rendered |
| B | CTA Title | Talk to our experts / Explore our services | Visible label and accessible name | Button labels |
| C | CTA view | Primary / Secondary | Primary action first | Filled and outline pill buttons |
| D | CTA Arrow | Auto | Arrow right for other pages, down for `#` links | Right arrows |
| E | CTA Link Type | Default | Same tab | No `target` attribute |

Author action: select the Hero, Add (+) › CTA, fill the dialog; repeat for the second CTA. Expected preview: two CTAs side by side below the description, wrapping when they don't fit. Expected published result: the same. Business rule: CTA Link is required; a CTA without a link isn't rendered. Validation: both CTAs open their pages. Common mistake: entering a CTA Title without a CTA Link (the editor shows a dashed placeholder); resolution: fill CTA Link.

### Authoring Step 4: Style

```text
[Screenshot Placeholder]

File name:
hero-authoring-step-4.png

Purpose:
The Style tab with the content block moved to the left and a dark overlay.

Annotations:
A = Vertical Alignment
B = Horizontal Alignment
C = Text Alignment
D = BG Color
```

### Values to Enter

| Callout | Field | Value | Reason | Expected result |
| ------- | ----- | ----- | ------ | --------------- |
| A | Vertical Alignment | Middle | Content in the vertical centre | Centred vertically |
| B | Horizontal Alignment | Left | Keep the image subject on the right free | Content block on the left, at most 62.5rem wide |
| C | Text Alignment | Left align | Text follows the block's position | Text and CTAs start at the left |
| D | BG Color | Dark blue | Brand statement with white text | Navy overlay, white title, light eyebrow |

Author action: open the Style tab and choose the values. Expected preview: white text on the navy overlay, content on the left. Expected published result: the same. Business rule: Text Alignment is independent of Horizontal Alignment. Validation: text contrast is readable at the text position. Common mistake: Light, no overlay over a busy photograph; resolution: choose Default or a dark BG Color.

### Authoring Step 5: Preview, publish and verify

```text
[Screenshot Placeholder]

File name:
hero-authoring-step-5.png

Purpose:
The Hero in Universal Editor Preview at desktop width, compared with the published page.

Annotations:
A = Preview toggle
B = Published Hero
```

### Values to Enter

| Callout | Field | Value | Reason | Expected result |
| ------- | ----- | ----- | ------ | --------------- |
| A | Preview | On | Animations play only in Preview | The Hero as visitors see it |
| B | Publish | Publish with referenced assets | The image must be published | The Hero on aem.live |

Author action: switch to Preview, then publish. Expected result: the published Hero matches the preview. Validation: image request succeeds, alt text present, CTAs work. Common mistake: a Lotto Hero whose `.json` asset wasn't published (empty background on the published page); resolution: publish the asset.

## Variations

The variations are the select values of the model (`blocks/hero/_hero.json`), delivered as block classes. They combine freely.

### Default image (Hero Image type Default, Hero View Default)

Purpose: a photograph covering the whole banner. Use for most heroes; not for illustrations that must not be cropped. Required: Hero Media Path, alt text (or decorative). Rendering: `div.hero-media > picture` absolutely positioned behind the content, `object-fit: cover`, under the BG Color overlay; the block gets `hero-has-media`. Desktop / tablet / mobile: the image is cropped around its centre into the banner's height. Accessibility: the `alt` names the image. Data layer: no change. Personalization and fallback: no personalization; without an image the hero renders without media.

```text
[Screenshot Placeholder]

File name:
hero-default-image-mobile.png

Purpose:
The Default image Hero at 375px: the image cropped to the centre of the 46.875rem banner.

Annotations:
A = Cropped cover image
B = Content block
```

### Image strip (`variation-image-strip`)

Purpose: a short, full-width banner with the image and the title only, e.g. the top of an Insights listing page (design: image strip with the title at the bottom left). Use it when a page needs a visual header without icon, eyebrow, description or CTAs. Required: Hero Variation Image strip, Hero Media Path and Title; the Vertical, Horizontal and Text Alignment place the title (for the design: Bottom, Left, Left align). Rendering: the same `div.hero-media` and `div.hero-content` as Default, with only the title in the content; the block gets `variation-image-strip`. Desktop and tablet (from 600px): 22.5rem (360px) high, with the same styles on both: the title 4rem (64px) with the desktop max width, and as the page's first block middle-aligned under the header the header height below the title as well as above it; mobile (below 600px): 17.5rem (280px), title 2.5rem (40px); the width is the full width, as Default. The block has no padding of its own (`--hero-padding-block` and `--hero-padding-inline` are 0) and the content block spans the full width up to its maximum width; with Vertical Alignment Bottom the title keeps `--space-1000` (40px) from the bottom edge on desktop and tablet and `--space-600` (24px) on mobile. Hidden in the dialog: Icon, Icon Image Alt Text, Eyebrow, Description, CTA List, Icon color, Eyebrow color, Description color. Hero Image type, Hero View, BG Color, Title color and the Additional tab work as in Default. Accessibility: as Default; the title keeps its heading level. Data layer: no change. Fallback: icon, eyebrow, description and CTAs authored before the variation was chosen aren't rendered.

### Minimal text (`variation-minimal-text`)

Purpose: a short, text-only page-title banner, e.g. the top of a Careers page (design: "Careers" above "Find your next opportunity", on white). Required: Hero Variation Minimal text and a Title. Content tab: only Content type (`content_contentLabel`), Title and Title size are shown; Style tab: as Image strip (Hero Variation, Vertical / Horizontal / Text Alignment, BG Color, Title color); Additional tab unchanged. Hidden in the dialog: Hero Image type, Hero Media Path, Hero Image alt text, Hero View, Icon, Icon Image Alt Text, Eyebrow, Published date, Reading time, Title heading level, Description, CTA List, Icon, Eyebrow and Description colors. Content type: the page metadata's content-type (the metadata sheet's column) wins; the authored Content type is the fallback, e.g. in the author view, where the sheet never applies (`buildContentType` in `hero.js`, with `takeMetaParts` / `readAuthoredMeta` of Article and case study: on the page any text before the title is read as the content type). Rendering: no `div.hero-media` (an image authored before is ignored), `div.hero-content` with `p.hero-content-type` (the eyebrow's Label type, 12px, and gap, in the description's colour: grey, light on the dark BG Colors) and the title; the block gets `variation-minimal-text` and every Image strip rule (`.hero:is(.variation-image-strip, .variation-minimal-text)`): 22.5rem (360px) high from 600px, 17.5rem (280px) on mobile, no block padding, the same title position and styles, the same first-section rules. For the design choose Title size H1 and Horizontal / Text Alignment Left. Accessibility: the title's heading element follows Title size (one h1 per page); the content type is a paragraph. Data layer: no change. Fallback: media, icon, eyebrow, description and CTAs authored before the variation was chosen aren't rendered.

### Profile Hero (`variation-profile-hero`)

Purpose: a person's profile at the top of a page, e.g. a testimonial or a leader's page (Figma Components "03 · Headers · Light" > Profile hero: desktop 1440, tablet 1024, mobile 402; its dimensions only, the site's type and colours). Required: Hero Variation Profile Hero and a Title (the name). Content tab: only **Avatar image** (`avatar`) and **Avatar image alt text** (`avatarAlt`, the round portrait, its own row), Eyebrow, **Name** (`content_name`, made a heading by the hidden **Name heading level** `content_nameType`, h1 in the Hero template, as Title and Title heading level), **Name size** (`classes_namesize`, values `name-size-display-1` … `name-size-heading-5`, Display 2 by default: the Title size options under another name, shown only for this variation, which hides Title size) and **Role** (`content_role`, a text field shown only for this variation); Hero Media Path, Hero Image alt text and Title are hidden for it (Universal Editor can't relabel a field per variation, so these are fields of their own). Profile Heroes authored before these fields fall back to the Hero Media Path image and the Title. Style tab: Hero Variation, BG Color, Eyebrow color, Title color. Hidden: Icon, Icon Image Alt Text, Enable icon animation, Hero Image type, Hero View, Hero Media Path, Hero Image alt text, Title, Title size, Description, CTA List, the three alignments, Icon color, Description color. Additional tab unchanged. Rendering (`hero.js` `decorateProfileHero`): `div.hero-content.hero-profile` > `p.hero-eyebrow` and `div.hero-profile-person` > `div.hero-profile-portrait` (the Avatar image, in the editor by its field, on the page the last image row; else the Hero Media Path image; a circle) and `div.hero-profile-text` > the name (`.hero-title`: the Name, else the Title; its heading element and size from Name size, `sizeTitle` with `NAME_SIZE`; one h1 per page) and `p.hero-profile-role`; the Role is the first part after the name (in the editor its `content_role` field). No media background (`hero-has-media` off, only the BG Color); description, icon and CTAs authored before the variation was chosen aren't rendered. Styles (`hero.css`, the Figma dimensions): at least 650px high (`--hero-min-height` 40.625rem, height from the content), 120px above and below, the content from the top in the page gutter (Figma 80 / 80 / 16px; the site gutter as in the other variations), left-aligned; the eyebrow 80px above the portrait row; the 128px portrait 40px beside the name and role and centred against them from 600px, above them (centred) and 40px from them below 600px; the name 16px above the role (Label of styles/styles.css: `--label-size` 12px, `--label-line-height` 16.8px, `--label-weight`, `--label-spacing`); the name at most 45rem (720px) wide with balanced wrapping, so on desktop a long name breaks into two even lines as in Figma (which breaks it by hand: the Title field can't hold a line break) and a short one stays on one line; tablet and mobile wrap by their width as before. The eyebrow takes the title's colour unless an Eyebrow color is chosen. Fallback: a Role left empty with a Description authored before shows the description's first paragraph as the role on the page (the editor tells the fields apart). Known: the Add (CTA) button stays offered (filters can't depend on a field) but CTAs aren't rendered.

### Article and case study (`variation-article-case-study`)

Purpose: the header of article, case study and service pages (Figma L3 Header, the Services page "L2 services-hypervault"), with a title and description curated on the block. Drawn and styled by the Hero alone: nothing of `blocks/page-header` is loaded (KB-D-109). Required: Hero Variation Article and case study and a Title. Content tab: only **Block metadata** (`classes_blockmetadata`, block class `blockmetadata`, off by default, shown only for this variation), Content type (`content_contentLabel`), Published date (`content_publishDate`) and Reading time (`content_readingTime`, minutes) (these three only while Block metadata is on), Title, Title size, Description and the CTAs (CTA items, the CTA List authored before). Block metadata **off** (the default): the meta row comes only from the page's metadata (the metadata sheet's tags, content-type, publish-date, reading-time); a value the sheet doesn't have isn't shown, and the authored fields are hidden and ignored (the sheet never applies in the author view, so the meta row is empty there). Block metadata **on**: the metadata sheet is **blocked**; the meta row shows only the authored Content type, Published date and Reading time (no tags: they exist only in the sheet). Download and Share show either way. The authored fields are read by their field in the editor and by their kind on the page (`takeMetaParts`, `readAuthoredMeta`, `blocks/hero/hero-meta.js`) and always leave the content cell, so they never become description. Style tab: only Hero Variation (the former Page Header style options Layout, Timing Alignment, Title Font, Title weight, Description Font and Description Font weight are gone from the dialog; values authored before are ignored). Additional tab: as Default, without Background animation. Rendering (`hero.js` `decorateArticleCaseStudy`): `div.hero-article` > `div.hero-article-meta` (`div.hero-article-labels` > `ul.hero-article-tags` (the page's tags, labels from the taxonomy) and `p.hero-article-info` (content type in `span.hero-article-type` | Published date | reading time, `span.hero-article-separator` hidden from screen readers); `div.hero-article-actions`: download and share (no Listen button in this variation), `p.hero-article-status`), `div.hero-article-columns` (`h1.hero-article-title`, `div.hero-article-description`, side by side once both have 30rem, else stacked) and the CTAs (`div.hero-ctas.hero-article-ctas`, the Hero's CTA buttons). Styles (`hero.css`, the Figma values): 70px below the header bar on mobile, 76px from 600px, also when the header lies over the first block (Header over the first block Always: `--header-overlay-space`, the header's height, is added), page gutter inline; rows 40px apart; the tags line and the icons 16px apart (24px from 1200px; on mobile the icons wrap below), the tags and the publication line 24px apart (also when wrapped), the icons 19px apart, the title and description 40px apart (side by side or stacked), the title's and the description's first lines start at the same height (`text-box: trim-start cap alphabetic` on both, at any Title size); tags 14px medium uppercase and the publication line 14px medium in the secondary text colour; actions 24px buttons with 18px icons, 19px apart; title exactly in its Title size style of styles/styles.css (Display 2 by default): size, line height, letter spacing and weight (`--STYLE-weight`, e.g. H1 regular, H3 medium, H5 semibold), nothing set by the block; the content type in the Label style (12px / 16.8px), the rest of the publication line 14px medium; description 18px, 12px lower than the title, paragraphs 24px apart. It follows the section width (Fixed width: the content width; Full width: edge to edge) and, as the page's first block, isn't treated as a banner: the header doesn't lie over it (`styles/styles.css`, `blocks/header`), the logos keep the light theme (`blocks/tcs-header`) and the Home template's full-screen rules don't apply (`templates/home`). Accessibility: the title's heading element follows Title size; the actions are labelled buttons. Fallback: fields authored before the variation was chosen (image, icon, eyebrow, alignments, colours) aren't rendered.

### Lotto (`lottie`)

Purpose: a looping Lottie animation as the background. Use for campaign pages with an approved Lottie JSON; not when the animation carries information the text doesn't. Required: Hero Image type Lotto, Hero Media Path a `.json` file; optional alt text. Rendering: `div.hero-media > div.hero-animation` (SVG renderer, `xMidYMid meet`, looping) and a pause / play `button.animation-toggle` appended to the block, 1rem (`--space-400`) from the bottom-right corner. The player loads when the hero is within 200px of the viewport, in idle time; the animation pauses off screen and starts paused on its first frame for reduced motion. If the file fails, the animation and its button are hidden. Accessibility: WCAG 2.2.2 pause control with localised labels (`pauseAnimation`, `playAnimation`). Data layer: a click on the button is a `cmp:click` with `interaction: animation`. Fallback: with Lotto and an image, the image is shown.

```text
[Screenshot Placeholder]

File name:
hero-lottie-tablet.png

Purpose:
The Lotto Hero at 768px with the pause / play button in the bottom-right corner.

Annotations:
A = Lottie animation
B = Pause / play button
```

### Video (`media-video`)

Purpose: a short, silent, looping video as the background. Use for brand or campaign moods; not when the video carries information the text doesn't (it has no sound, controls or captions: use the Video block for that). Required: Hero Image type Video, Hero Media Path a video file (MP4 or WebM) from the DAM; optional alt text (Hero Image alt text; empty for a decorative video, which is then `aria-hidden`). Rendering: `div.hero-media > video.hero-video` (muted, looping, inline, without controls, `object-fit: cover`; `contain` with Contained image) under the BG Color overlay, without a pause / play button for now (KB-D-072, Proposed; `decorators/media-decorator.js` `createBackgroundVideo` with `controls: false`). Nothing is fetched until the hero is within 200px of the viewport and the browser is idle (the page's LCP is the title, not the video); the video pauses off screen and, for reduced motion, doesn't start (its first frame shows). If the file fails (e.g. the DAM video isn't published), the video is hidden; the overlay and the content remain. Accessibility: without the button the Hero doesn't meet WCAG 2.2.2 (Pause, Stop, Hide) for a video longer than 5 seconds; use a short video, or turn the button on (`controls: true`, labels `pauseVideo`, `playVideo`). Data layer: the background video's own play / pause aren't `cmp:media` events. Fallback: with Video and an image, the image is shown.

### Contained image (`media-contained`)

Purpose: show an illustration or chart whole, centred behind the content. Use for artwork that must not be cropped; not for photographs meant to fill the banner. Rendering: the media becomes a centred flex box with `--space-600` padding and the image `object-fit: contain`. Usually paired with BG Color Light, no overlay. Accessibility and data layer as Default.

```text
[Screenshot Placeholder]

File name:
hero-contained-image-mobile.png

Purpose:
The Contained image Hero at 375px: the whole illustration visible inside the banner.

Annotations:
A = Contained illustration
B = Content block
```

### Text only (no media)

Purpose: a plain banner without image. Rendering: no `hero-media`, no `hero-has-media`, no overlay; the block background is `--color-bg-default` (navy or black with the dark BG Colors). Use for simple statement pages.

### BG Color: Default, Light no overlay (`bg-light`), Dark blue (`bg-dark`), Dark blue subtle (`bg-dark-subtle`), Black (`bg-black`), Charcoal Black 80 (`bg-charcoal-80`), Midnight Navy 60 (`bg-navy-60`), Charcoal Black 40 (`bg-charcoal-40`)

Purpose: readability of the text over the media. Rendering and colours as in [Authorable Fields](#authorable-fields); Charcoal Black 80 is a `rgba(34, 35, 41, 0.8)` overlay, Midnight Navy 60 `rgba(1, 18, 31, 0.6)` (the Dark blue subtle overlay, `--overlay-hero-brand`), Charcoal Black 40 `rgba(12, 12, 13, 0.4)` (`--black-400`); every dark option has the 86 % white description; all three are dark options (white text, the header keeps its band). Use a dark option for white text on photographs; Light, no overlay only with light, calm images. Accessibility: the dark colours were adjusted for WCAG 1.4.3 (re-audit R-B-4); the Default overlay's eyebrow contrast awaits design sign-off.

```text
[Screenshot Placeholder]

File name:
hero-bg-dark-subtle-mobile.png

Purpose:
BG Color Dark blue (subtle) at 375px: white eyebrow, white title and 86 % white description over the 60 % navy overlay.

Annotations:
A = White eyebrow
B = Description at 86 % white
C = White Secondary CTA
```

### Vertical Alignment: Top, Middle, Bottom (`align-top`, `align-middle`, `align-bottom`)

Positions the content block in the banner's height (`justify-content`). Middle is the template default.

### Horizontal Alignment: Left, Center, Right (`align-left`, `align-center`, `align-right`)

Positions the content block across the banner. The content block is at most 62.5rem (1000px) wide in every position, so the title can be 1000px wide on the left and right too; on narrower screens it takes the width inside the page gutter.

### Text Alignment: Left, Center, Right align (`text-left`, `text-center`, `text-right`)

Aligns the icon, text and CTAs inside the content block. Center align is the template default.

### CTA view, CTA Arrow and CTA Link Type (item options)

Default (text with arrow, `tertiary`), Primary, Secondary; Arrow Auto / Right / Down; Link Type Default / Open in New Window. See [Authorable Fields](#authorable-fields).

### Title size: Display 1, Display 2 (default), Display 3, H1, H2, H3, H4, H5 (`title-size-display-1`, `title-size-display-2`, `title-size-display-3`, `title-size-heading-1` ... `title-size-heading-5`)

The title's size and line height from the type style of `styles/styles.css` the value names (`--display-1-size`, `--heading-1-size`, …); Display 1 to 3 and H1 render `h1.hero-title` (`h2` when the page has an `h1` above the Hero), H2 to H5 `h2.hero-title` to `h5.hero-title`. Offered in every variation; Title heading level is hidden.

## Complete Authoring Example

Scenario: the opening banner of the English Enterprise AI landing page.

| Field | Example value | Guidance |
| ----- | ------------- | -------- |
| Hero Image type | Default | A photograph |
| Hero Media Path | /content/dam/tcs-corp/block-library/images/wide-sample.jpg | A wide image with a centred subject |
| Hero Image alt text | Consultants reviewing a transformation roadmap | Describe what the image shows |
| Eyebrow | Enterprise AI | Short topic label |
| Title | Building on belief | One headline |
| Title size | Display 2 (default) | The page's only H1 |
| Description | Our AI-led services help enterprises grow, transform and compete with confidence. | One or two sentences |
| CTA 1 | Talk to our experts, /en/contact, Primary, Auto | The main action |
| CTA 2 | Explore our services, /en/services, Secondary, Auto | The secondary action |
| Vertical / Horizontal / Text Alignment | Middle / Center / Center align | Template defaults |
| BG Color | Default | White overlay, dark text |

Steps: add the Hero to the first Section (Authoring Step 1), fill the Content tab (Step 2), add the two CTAs (Step 3), keep the Style defaults, preview and publish (Step 5).

Expected output: a centred banner with the brand-blue eyebrow, the dark H1, the grey description and a filled and an outline button side by side over the softened photograph.

Responsive: 46.875rem high on phones and tablets, 56.25rem from 1200px; CTAs wrap when they don't fit.

Accessibility: one H1, image alt text, CTAs with meaningful text, keyboard reachable.

Analytics / data layer: the Hero is `hero-1` (or its Anchor ID) with `dc:title` "Building on belief"; each CTA click is a `cmp:click`.

Personalization fallback: none; the authored content is what renders.

Pre-publish checklist:

- [ ] Exactly one H1 on the page.
- [ ] Image alt text entered (or the image is decorative).
- [ ] Every CTA has a CTA Link and a meaningful CTA Title.
- [ ] Open in New Window used only where needed.
- [ ] Text readable over the image at desktop, tablet and mobile.
- [ ] Referenced assets (and any Lottie `.json`) published.
- [ ] Hide block is off.

## Content and Asset Guidelines

- **Titles.** One message; use H1 only for the page's main Hero.
- **Descriptions.** One or two sentences; the description is limited to 42.5rem (680px) wide, the title to 62.5rem (1000px) in every variation but Article and case study (which follows the Page Header layout).
- **Eyebrows.** A short topic label; shown only with a title.
- **CTAs and links.** Action-oriented labels that make sense out of context; use Down arrows only for in-page anchors (`#anchor-...`). No verified technical limit on the number of CTAs was identified; the row wraps.
- **Images and alt text.** Wide images with the subject in the centre (the cover crop keeps the centre); describe informative images, leave the alt empty only for decorative ones. No verified aspect ratio or minimum size is enforced by the code.
- **Icons.** A small square image or SVG; shown at the `--icon-size-l` token size (2.5rem), 3rem from 600px.
- **Lottie.** A Lottie JSON for the SVG renderer from AEM Assets; it must be published separately (non-image DAM files aren't delivered with the page).
- **Tags and metadata.** None: the Hero has no tag field and reads no metadata.
- **Min / max items.** No verified technical limit was identified (CTAs, description length).
- **Asset source.** AEM Assets (DAM).
- **Loading.** In the first section of the page the hero image gets `loading="eager"` and `fetchpriority="high"`; elsewhere the delivered loading applies. The Lottie player loads lazily near the viewport.
- **Missing asset fallback.** Without media the Hero renders as a text banner without overlay; a Lottie that fails is hidden with its button.

## Accessibility

- **Semantic HTML.** The title is the authored `h1` / `h2`; CTAs are `<a href>` links styled as buttons; the pause / play control is a `<button>`.
- **Headings.** Title size sets the heading element (a Display style or H1 an h1, H2 to H5 an h2 to h5); a Display / H1 title after an h1 on the page becomes an h2, so Heroes give one H1 per page (a Page Header loaded later can still add one).
- **Keyboard and focus.** CTAs and the pause / play button are in the tab order with the site's focus styles; on dark backgrounds hover and focus keep visible colours.
- **Accessible names.** CTA text; the animation toggle's `aria-label` ("Pause animation" / "Play animation", from placeholders).
- **Alt text.** Image `alt`; Lottie `role="img"` with `aria-label`, or `aria-hidden="true"` when decorative; icon alt.
- **Link purpose.** New-tab CTAs append visually hidden "(opens in a new tab)" (placeholder `opensInNewTab`).
- **Reduced motion.** The Lottie starts paused on its first frame; Additional tab animations and the title effect don't play (the title is left as authored).
- **Title effect.** While the title is animated its words are `aria-hidden` and the heading carries the full text as `aria-label`, so screen readers announce the title once.
- **Contrast.** Dark BG Colors switch the title, the description (86 % white) and the CTAs to light colours; the eyebrow is white unless an Eyebrow color is chosen (white over the Default white overlay doesn't meet WCAG 1.4.3: choose Royal blue); Light, no overlay depends on the image.
- **Error / loading / empty states.** A failed Lottie is hidden with its control; no loading state (the Hero doesn't wait for data).
- **Reflow.** The content block is fluid; CTAs wrap.

Author responsibilities: alt texts, one H1, meaningful CTA labels, readable text over the chosen image and BG Color, Open in New Window only where needed.

Developer responsibilities: keep the toggle reachable above the overlay, keep `announceNewTab` on new-window CTAs, keep contrast of the dark variants, keep the eager loading of the first-section image.

| Key | Expected behavior |
| --- | ----------------- |
| Tab / Shift+Tab | Moves through the CTAs and the animation pause / play button |
| Enter | Follows the focused CTA |
| Enter / Space | Pauses or plays the Lottie animation when the toggle has focus |

## Data Layer and Analytics

- **Component.** `decorators/data-layer-decorator.js` adds the Hero to `window.adobeDataLayer` once decorated: `@type` `tcs-corp/components/hero`, id = the Anchor ID (block id) else `hero-{n}` in page order (`data-cmp-id`), `parentId` the page (or the enclosing block), `dc:title` the text of its first heading.
- **Variation.** Not pushed (the classes aren't part of the entry).
- **Item positions.** The CTAs have no `data-cmp-position`.
- **Impressions.** No impression event; the component entry is pushed once.
- **Interactions.** CTA clicks are captured centrally; the Hero adds `data-cmp-interaction="animation"` on the Lottie toggle (set by the animation decorator). The Hero pushes no event of its own.

| Trigger | Data-layer event | Required properties | Analytics behavior |
| ------- | ---------------- | ------------------- | ------------------ |
| Block decorated | component entry | `@type`, `parentId`, `dc:title` | State of the page's components |
| CTA click | `cmp:click` | `interaction: link`, `dc:title` (link text, including the hidden new-tab hint), `xdm:linkURL`, `xdm:linkType` (`other`, `exit`, `download`), `breakpoint` | Link tracking |
| Lottie pause / play click | `cmp:click` | `interaction: animation`, `dc:title` (the button's label at the time of the click), `breakpoint` | Control usage |

The intended path is Adobe Client Data Layer → Adobe Data Collection (Tags) → AEP Web SDK → Edge Network → Analytics / CJA, but Tags and the Web SDK aren't configured yet (blocked: measurement plan). No consent mechanism is implemented.

## Personalization

This block does not currently expose verified personalization behavior. There is no Adobe Target or Adobe Journey Optimizer integration in the repository; the authored default content is what renders for every visitor.

## Responsive Behavior

| Viewport | Layout | Image behavior | Interaction behavior |
| -------- | ------ | -------------- | -------------------- |
| < 600px | Height 46.875rem (Image strip 17.5rem); padding `--space-2400` (96px) block, `--page-gutter` inline (Figma 32px; the site gutter by the user's choice); content at most 62.5rem in every position; title `--display-font-size-2` (regular, no tracking), eyebrow Body small at every width (14px, `--body-small-size`; line height 1.4, 1.6 from 600px), description `--body-font-size-l` / `--body-line-height`; gaps 8 / 24 / 10 / 24px (icon, eyebrow, title to description, CTAs), CTAs 24px apart (also wrapped), 100px below middle-aligned content (Figma Home Hero Header home-mobile 3675:14878) | Cover crop around the centre; Contained image padded `--space-600`; icon 3rem (48px) | CTAs wrap; toggle bottom right |
| >= 600px | Image strip 22.5rem high; title to description 20px, title / description to CTAs 40px (Figma home-tablet 3675:14779, from 600px: its 1024px frame is a tablet width); the rest as on mobile | As above | As above |
| >= 1200px | Height 56.25rem; middle-aligned content with 12.5rem (200px) below it (Figma home-desktop 3670:14111) | As above | As above |
| Title effect (all widths) | Each word of the title is wrapped in a `span.hero-title-word` and clears from a 4px blur and a 16px shift from the right, 1800ms, 120ms between words; every variation (Default, Image strip, Article and case study), whenever a title is authored; once, when the title first comes into view (a quarter of it): on page load for a Hero in the opening viewport, when scrolled to for a Hero further down | — | Not played in Universal Editor edit mode or for reduced motion |
| First section (all widths) | Min height at most the screen below the header bar (`100dvh - --nav-height`); taller content grows the hero | Eager, high-priority image | — |
| First section, under the header (all widths) | A light Hero (not Dark blue, subtle or Black) lies under the header: its min height and top padding grow by the header height (at most the screen); with the TCS Header's Header over the first block Always any Hero does, with Never none | As above | As above |

## For Developers

<!-- BEGIN GENERATED: files (npm run build:docs) -->

```text
blocks/hero/
├── README.md
├── _hero.json
├── hero-meta.js
├── hero.css
└── hero.js
```

| Decorator/Utility | Purpose | Execution or dependency point |
| ----------------- | ------- | ----------------------------- |
| [`scripts/scripts.js`](../../scripts/scripts.js) | Page decoration (moveInstrumentation and shared page helpers) | `hero.js`: { moveInstrumentation } |
| [`decorators/animation-decorator.js`](../../decorators/animation-decorator.js) | `createAnimation`, `playAnimation` (Lottie animations of the Lotto image type, loaded when near the viewport; a pause / play button as `element.animationToggle`, WCAG 2.2.2; paused for reduced motion), `createAnimationTo | `hero.js`: { createAnimation } |
| [`decorators/article-meta-decorator.js`](../../decorators/article-meta-decorator.js) | `buildPublished`, `buildReadingTime`, `buildPageActions` (listen / download / share), `buildAuthorLockup` | `hero.js`: { buildPageActions, buildReadingTime } |
| [`decorators/button-decorator.js`](../../decorators/button-decorator.js) | `decorateButton` (option `newTabHint`: a link opening a new tab says so; option `leadingIcon`: a decorative 16px icon before the label, from `/icons/<name>-16.svg`; type `outline`: the pill outline CTA styled in `styles/ | `hero.js`: { decorateButton } |
| [`decorators/date-decorator.js`](../../decorators/date-decorator.js) | `buildTime` (`<time>` for a date) | `hero.js`: { buildTime } |
| [`decorators/editor-item-decorator.js`](../../decorators/editor-item-decorator.js) | `buildEditorItems`, `editorItemHint` (in Universal Editor, an item the block doesn't render yet, e.g. a CTA just added, as a dashed placeholder the author can select; styles in `styles/lazy-styles.css`; the hint loaded o | `hero.js`: { buildEditorItems, editorItemHint } |
| [`decorators/media-decorator.js`](../../decorators/media-decorator.js) | `createFrame`, `createYoutubeFrame`, `createVimeoFrame`, `createVideoElement`, `createBackgroundVideo` (a muted, looping background video loaded near the viewport in idle time, paused off screen and for reduced motion, i | `hero.js`: { createBackgroundVideo } |
| [`decorators/tag-decorator.js`](../../decorators/tag-decorator.js) | `buildTagList` | `hero.js`: { buildTagList } |
| [`utils/buttons.js`](../../utils/buttons.js) | `BUTTON_VIEWS`, `BUTTON_TYPES` (primary, secondary, tertiary, outline), `BUTTON_LEADING_ICONS` (mail), `BUTTON_ALIGNMENTS`, `pick`, `readButtonOptions` | `hero.js`: { readButtonOptions } |
| [`utils/cells.js`](../../utils/cells.js) | `itemRows`, `KEY_VALUE_ITEM`, `FIELD_ROW_ITEM` (the item rows of a block: by model in the editor, by their cells on the page), `withoutTabCells` (drops the empty cell AEM renders for each dialog tab of an item model), `m | `hero.js`: { FIELD_ROW_ITEM, itemRows } |
| [`utils/environment.js`](../../utils/environment.js) | `prefersReducedMotion`, `scrollBehavior`, `isEditing`, `isInEditor`, `isAuthor` (the page is rendered by AEM author, which has no query index) | `hero.js`: { isEditing, prefersReducedMotion } |
| [`utils/links.js`](../../utils/links.js) | `NEW_WINDOW`, `linkOf`, `linkPathsOf` (the paths of a page property, one or many), `readLinkItems` (CTA lists with Link Type and the items' other select values), `readLinkRows` (the same from link item rows, e.g. Hero CT | `hero.js`: { NEW_WINDOW, readLinkItems, readLinkRows } |
| [`utils/metadata.js`](../../utils/metadata.js) | `getPageMetadata`, `getPageTags` (article:tag and the AEM page Tags published as `cq-tags`), `getPageLanguage` (page properties and bulk metadata columns: sheet-page-type / page-type, author-id, publish-date, reading-tim | `hero.js`: { getPageMetadata } |
| [`utils/motion.js`](../../utils/motion.js) | `CONTENT_MOTIONS`, `BACKGROUND_MOTIONS`, `contentMotionOf`, `backgroundMotionOf` (the Content animation / Background animation of the Additional tab, read from the block classes `motion-*` / `bg-motion-*`; unknown values | `hero.js`: { addLegacyMotion } |
| [`utils/media.js`](../../utils/media.js) | `isYoutube`, `isVimeo`, `isAnimation`, `isVideoFile` (a video file URL: .mp4, .webm, .ogv, .mov, .m4v), `youtubeEmbedUrl`, `vimeoEmbedUrl`, `videoType`, `deliveryAsset` (reads a Dynamic Media with OpenAPI delivery URL of | `hero.js`: { animationLabel, isAnimation, isVideoFile } |
| [`utils/placeholders.js`](../../utils/placeholders.js) | `getPlaceholders`, `loadPlaceholders`, `fillPlaceholder` (UI text from the locale's placeholders, with English fallbacks) | `hero.js`: { getPlaceholders } |
| [`utils/taxonomy.js`](../../utils/taxonomy.js) | `loadTaxonomy`, `resolveTags` (tag labels from the locale's taxonomy) | `hero.js`: { resolveTags } |
| [`utils/viewport.js`](../../utils/viewport.js) | `onVisible` (once), `watchVisibility` (on / off screen), `currentBreakpoint` (mobile below 600px / tablet 600-1199px / desktop from 1200px, the D2 width ranges of the block stylesheets, KB-D-125), `sectionProgress` (a se | `hero.js`: { onVisible } |

<!-- END GENERATED: files -->

**Responsibilities.** `hero.js` sorts the authored rows into media, content and CTA cells, builds `div.hero-media`, `div.hero-content` and `div.hero-ctas`, decorates the CTAs and maps the legacy Motion Type. With the Image strip and Minimal text variations it removes the icon, eyebrow and description from the content and builds no CTAs; Minimal text also builds no media and puts the content type (`buildContentType`) above the title. `blurTitle` splits the title of every variation (`.hero-title`, the `.hero-article-title` of Article and case study) into `span.hero-title-word` elements (index in `--word-index`) for the blur-in effect, once the title is in the page: the title gets `hero-title-blur` (the words wait hidden) and, once, when a quarter of it is in view (`onVisible`, `utils/viewport.js`), `hero-title-blur-play` (the words clear one after another); it does nothing in Universal Editor edit mode, for reduced motion, without title text or when the title already has child elements. `hero.css` holds the layout, the nine positions, the overlays and the dark-variant colours through custom properties (`--hero-*`, the title effect's `--hero-title-motion-*`); the Image strip height and padding are in `.hero.variation-image-strip`, with its mobile values inside the mobile media query. Breakpoints: mobile below 600px, tablet 600px to 1199px, desktop from 1200px.

**Input DOM.** One cell per row, in any order (`readCells`): the media cell (only one picture and no text, or only one animation link whose text is its link text), the CTA List cell (legacy multifield: only links and `new-window` / `right` / `down` values, no heading), and the content cell (the first other cell; further cells, including the empty rows AEM delivers for dialog tabs, are appended to it). CTA items (`hero-cta`) arrive as rows after the block's own rows, one cell per field (link, link target, style, arrow); `itemRows(block, ['hero-cta'], FIELD_ROW_ITEM)` finds them by model in Universal Editor and by their 2+ cells on the page (`test/items/item-rows.test.mjs`).

**Rendered DOM.**

```html
<div class="hero align-middle align-center text-center hero-has-media block" data-block-name="hero">
  <div class="hero-media"><picture>…</picture></div>
  <div class="hero-content">
    <div class="hero-icon"><picture>…</picture></div>
    <p class="hero-eyebrow">…</p>
    <h1 class="hero-title">…</h1>
    <div class="hero-description"><p>…</p></div>
    <div class="hero-ctas"><a class="button primary" href="…">…</a><a class="button tertiary hero-cta-down" href="#…">…</a></div>
  </div>
  <button class="animation-toggle …" data-cmp-interaction="animation"></button>
</div>
```

The toggle exists only for Lotto (Video has none for now, KB-D-072). `hero-has-media` is set only when media rendered. In the first section the title text is replaced by `<span class="hero-title-word" aria-hidden="true" style="--word-index: n">word</span>` elements and the heading gets an `aria-label`.

**Decoration flow.** `decorate(block)`: find CTA item rows → read the other rows → `editorItemHint` (placeholders only in Universal Editor) → load placeholders for `opensInNewTab` only when a CTA opens a new tab → `buildMedia` (eager / high priority image in the first section, or `createAnimation`) → `buildContent` → `buildCtas` (`readLinkItems` for the legacy multifield, `readLinkRows` for items, `decorateButton` with `view: 'button'`, `moveInstrumentation` from each item row) → move Universal Editor instrumentation to the new elements → `block.replaceChildren` → `mapLegacyMotion`.

**Events and async behavior.** `decorate` awaits the placeholders only in the editor or when a CTA opens a new tab. The Lottie player loads asynchronously (`playAnimation`: `onVisible` with 200px root margin, then idle); `animation:failed` hides the animation and its toggle. Motion is prepared afterwards by `decorators/motion-decorator.js` (targets `:scope > .hero-content`, background layers `:scope > .hero-media` with the overlay).

**Error handling.** A Lottie failure logs `failed to play the Lottie animation` and hides the animation; missing placeholders fall back to English; CTAs without links are dropped (shown as editor placeholders in Universal Editor).

**Exported functions.** Only the default `decorate`.

**Parent / child contracts.** As a Gen Carousel slide the Hero is decorated normally and then moved into a slide by `blocks/gen-carousel/gen-carousel.js`. `styles/styles.css` and `templates/home/home.css` select `main > .section:first-child .hero` (header over a light hero, Home first screen; with `<html data-header-overlay>` from the TCS Header); keep the `bg-dark`, `bg-dark-subtle`, `bg-black`, `bg-charcoal-80`, `bg-navy-60`, `bg-charcoal-40` class names (a new dark BG Color goes into those selectors and `blocks/header`, `blocks/tcs-header` too).

**Data-layer hooks.** `data-cmp-interaction="animation"` on the toggle; nothing else.

## Extending the Block

1. **Add a value or field** in `blocks/hero/_hero.json` (a `classes_*` select for a new variation: it arrives as a block class and doesn't shift rows), then run `npm run build:json` and `npm run lint`.
2. **Map it to rendering** in `hero.css` (preferably by setting `--hero-*` custom properties under `.hero.<class>`) or in `hero.js` if the DOM changes; keep the content cell recognition in `readCells` working (a new non-class field adds a row).
3. **Responsive and accessibility.** Mobile-first rules with the 600 / 768 / 1200px queries, rem sizes; check contrast for any new overlay colour and keep keyboard access.
4. **Data layer.** Describe new interactive elements with `data-cmp-interaction` instead of pushing events.
5. **Tests.** Item layout changes must keep `test/items/item-rows.test.mjs` passing (the `hero-cta` cells `link`, `linkTarget`, `linkStyle`, `linkArrow`); animation fields are checked by `test/motion/motion.test.mjs`. Run `npm test`.
6. **Backward compatibility.** Don't name fields ending in Text, Title, Type, Alt or MimeType unless they should collapse into their base field; the Hero gets an empty row per dialog tab (handled by `readCells`); keep reading the legacy `ctas` multifield and Motion Type classes.
7. **Block library and docs.** Add an example to the Hero block library pages, update this README and run `npm run build:docs`; run `npm run build:modules` after changing imports.

## For Site Administrators

- **Availability.** Offered in the `section`, `columns-container`, `gen-carousel` and `tabs` filters; the CTA item is offered only inside the Hero (filter `hero`).
- **Model governance.** The definition, model and filter live in `blocks/hero/_hero.json`, aggregated into `component-definition.json`, `component-models.json` and `component-filters.json` by `npm run build:json`.
- **Allowed children.** CTA (`hero-cta`) only.
- **Publishing dependencies.** Images are published with the page; Lottie `.json` files must be published themselves.
- **Localization.** All visible text is authored per locale; UI text comes from the locale's placeholders.

| Dependency | Purpose | Location | Impact if unavailable |
| ---------- | ------- | -------- | --------------------- |
| DAM images | Hero image, icon | AEM Assets | Hero renders without media / icon |
| DAM Lottie JSON | Lotto animation | AEM Assets (published) | Animation and toggle hidden |
| DAM video file (MP4 / WebM) | Video background | AEM Assets (published) | Video and toggle hidden |
| Placeholder `opensInNewTab` | New-tab hint | `/{locale}/placeholders.json` | English fallback "(opens in a new tab)" |
| Placeholders `pauseAnimation`, `playAnimation` | Toggle labels | `/{locale}/placeholders.json` | English fallbacks |
| Placeholder `itemEditorHint` | Empty CTA item in the editor | `/{locale}/placeholders.json` | English fallback |
| Lottie player | Animation playback | `scripts/lib/lottie/` via `utils/lottie.js` | Animation not shown |
| Icons `arrow-down.svg` (and the button icons) | CTA arrows | `icons/` | Arrow missing |

Migration: content authored with the CTA List multifield or Motion Type still renders; the re-audit (R-B-6) recommends migrating Motion Type to the Additional tab's Animation Type, because the old value can't be changed in the dialog.

## For Architects

- **Role.** The primary above-the-fold banner; the LCP element when it opens the page.
- **Content model.** A block with a model of three tabs (Content, Style, Additional) and CTA items; options as block classes.
- **Rendering and data source.** Client-side decoration of the server-delivered HTML; authored content only (no metadata, index or sheets except placeholders).
- **Container / child model.** Child of sections and container sections; parent of CTA items.
- **Dependencies.** Button, animation and editor-item decorators; buttons, cells, links, motion, media and placeholders utils.
- **Data layer / Web SDK / Target.** In the data layer as `tcs-corp/components/hero`; Web SDK and Target not integrated.
- **Consent and identity.** None handled by the block.
- **Caching.** Page HTML and assets cached by the Edge Delivery CDN; the Lottie player and JSON as static resources.
- **Performance.** Eager, high-priority first-section image; Lottie loaded lazily near the viewport in idle time.
- **Security.** Authored links only; new-window links get `rel="noopener noreferrer"`.
- **Scalability.** No per-instance network requests besides the Lottie file and the shared placeholders.

```mermaid
graph LR
  AEM[AEM authored page HTML] --> Hero[blocks/hero/hero.js]
  Hero --> Button[decorators/button-decorator.js]
  Hero --> Anim[decorators/animation-decorator.js]
  Hero --> Editor[decorators/editor-item-decorator.js]
  Hero --> Utils[utils: buttons, cells, links, motion, media, placeholders]
  Anim --> Lottie[utils/lottie.js player]
  Anim --> DAM[DAM Lottie JSON]
  Utils --> Placeholders[placeholders.json]
  Hero --> Motion[decorators/motion-decorator.js]
  Hero --> DL[decorators/data-layer-decorator.js]
  DL --> ACDL[window.adobeDataLayer]
```

## For QA and Support Teams

| Test ID | Scenario | Configuration | Expected result |
| ------- | -------- | ------------- | --------------- |
| HERO-QA-01 | Default Hero | Image, alt, eyebrow, H1 title, description, Primary and Secondary CTA | Centred content over the white overlay; image `alt` set; eager / high priority in the first section |
| HERO-QA-02 | Lotto | Hero Image type Lotto, published `.json`, alt | Animation plays; toggle pauses / plays; label switches |
| HERO-QA-03 | Lotto, file missing | Unpublished or invalid `.json` | Animation and toggle hidden; console error; content renders |
| HERO-QA-04 | Lotto with reduced motion | OS reduced motion on | Animation shows its first frame, paused; Play starts it |
| HERO-QA-05 | Contained image | Hero View Contained image, Light no overlay | Whole image visible, centred |
| HERO-QA-06 | Text only | No image | No overlay, no `hero-has-media` |
| HERO-QA-07 | BG Colors | Each of Default, Light, Dark blue, Dark blue (subtle), Black | Overlay and text colours as specified; text readable |
| HERO-QA-08 | Nine positions | Each Vertical × Horizontal Alignment | Content block placed accordingly, inside the page gutter; 62.5rem limit in every position |
| HERO-QA-09 | Text Alignment | Left, Center, Right align | Icon, text and CTAs aligned inside the block |
| HERO-QA-10 | CTA views and arrows | Default, Primary, Secondary; Arrow Auto with `#anchor-...`, Down, Right | Tertiary text link, filled, outline; down arrow for in-page links |
| HERO-QA-11 | New window CTA | CTA Link Type Open in New Window | `target="_blank"`, `rel="noopener noreferrer"`, hidden "(opens in a new tab)" |
| HERO-QA-12 | CTA without link | CTA item without CTA Link | Not rendered on the page; dashed placeholder in the editor |
| HERO-QA-13 | H2 title | Title size H2 | `h2.hero-title` at `--heading-2-size` |
| HERO-QA-14 | Multiple instances | Two Heroes on a page, the second in a later section | Ids `hero-1`, `hero-2`; only the first-section Hero image gets `loading="eager"` / `fetchpriority="high"` |
| HERO-QA-15 | Viewports | 375, 768, 1024, 1440px | Min heights and paddings as in Responsive Behavior; no horizontal overflow |
| HERO-QA-16 | Keyboard | Tab through the Hero | CTAs and toggle focusable with visible focus |
| HERO-QA-17 | Data layer | Click a CTA and the toggle | `cmp:click` with `interaction` `link` / `animation` and the Hero's id |
| HERO-QA-18 | Legacy content | Hero with CTA List multifield and Motion Type | CTAs render before CTA items; Motion Type plays as the mapped animation |
| HERO-QA-19 | Additional tab | Anchor ID, Hide block, Background animation | Block id set; hidden on the page; background animates once (not in the editor) |
| HERO-QA-21 | Default icon | Enable icon animation on without an Icon: BG Color Default, Dark blue, Icon color Blue; with an Icon; toggle off | The cube (`hero-cube.svg`) spins, dark on Default, white on Dark blue, blue with Icon color Blue; an authored Icon is used instead; toggle off: no icon |
| HERO-QA-20 | Icon animation | SVG Icon with Enable icon animation on, then off; with an Icon color; with reduce motion | On: the icon, tilted 35°, spins 360° around its vertical axis every 14 s, also tinted; off: still; reduce motion and Universal Editor edit mode: still |

## Troubleshooting

| Symptom | Likely cause | Diagnostic steps | Resolution | Verification |
| ------- | ------------ | ---------------- | ---------- | ------------ |
| No animation behind the content | Hero Image type Default with a `.json` file; JSON asset not published; invalid Lottie | Check the block has class `lottie`; Network: `.json` status; console `failed to play the Lottie animation` | Set Lotto; publish the asset; re-export the Lottie | Animation plays on the published page |
| Animation shows its first frame only | Visitor prefers reduced motion | Check the OS setting | Expected; Play starts it | Toggle plays it |
| Two H1s on the page | Several Heroes with H1, or a Hero on a templated page with Page Header | Search the DOM for `h1` | Set Title size H2 (or smaller) on the others; use the Page Header on templated pages | One `h1` |
| A CTA is missing | CTA item without CTA Link | Open the CTA item | Fill CTA Link | CTA renders |
| CTA arrow points down for a normal link | CTA Arrow Down, or Auto with a `#` link | Check CTA Arrow / CTA Link | Set CTA Arrow Right | Right arrow |
| Text hard to read | Light, no overlay on a busy image; Dark blue (subtle) on a bright image | Contrast checker at the text | Choose Default or a dark BG Color, or another image | Contrast at least 4.5:1 (3:1 large text) |
| Hero missing on the published page | Hide block on | Block has class `hideblock` | Turn Hide block off and publish | Hero visible |
| Old Motion Type can't be changed | Legacy `motion-*` class from content authored before | Inspect the authored classes | Migrate to Animation Type (re-audit R-B-6) | Animation as chosen |
| Slow LCP on a page opening with a Hero | Background animation on the first Hero (F-94) | Lighthouse LCP | Use Background animation below the fold | LCP improves |

Evidence to collect (no secrets): page URL, viewport, the block's classes and rendered HTML, console errors, Network status of the image / `.json`, the data-layer entries.

## Performance Considerations

- **Loading phase.** In the first section the Hero is decorated in the eager phase; its image gets `loading="eager"` and `fetchpriority="high"`.
- **No waiting.** On the page `decorate` loads placeholders only when a CTA opens a new tab (the editor hint only in Universal Editor).
- **Lottie.** The player (`utils/lottie.js`) loads once per page, when the animation is within 200px of the viewport, in idle time (200ms timeout fallback); the animation pauses off screen.
- **DOM size.** At most the media, the content and the toggle.
- **Listeners / observers.** Visibility observers of the animation decorator; the shared motion IntersectionObserver.
- **Layout shift.** The Hero has a minimum height; a light Hero in the first section reserves the header height (at every width) (`--header-height`, `--header-reserved`); with the TCS Header's Header over the first block Always any first Hero does, with Never none (`<html data-header-overlay>`, remembered for the next pages; a visitor's first page with Always / Never can shift once, KB-D-052).
- **Title effect.** Only on a Hero in the first section; it animates `opacity`, `filter` and `transform` of the title words once and does not read layout. The title stays in the DOM text, so the LCP image and text are not delayed by script.
- **High-cost configurations.** Background animation on the first Hero delays the LCP image paint (F-94); large Lottie files.

## Security and Privacy

- Links are authored in AEM; the block doesn't validate or rewrite URLs. New-window links get `rel="noopener noreferrer"`.
- No HTML is injected from external sources; the Lottie JSON is loaded from the authored DAM path by the vendored player.
- No query strings are read; no personal data is collected. The data layer records link text and URL of clicked CTAs.

## Known Limitations

| Limitation | Impact | Workaround | Planned correction |
| ---------- | ------ | ---------- | ------------------ |
| Hero Image type Video has no pause / play button (KB-D-072, Proposed) | Not WCAG 2.2.2 conform for a video over 5 seconds | Use a video of 5 seconds or less, or turn the button on | Decision pending |
| Enable icon animation has no pause / play button (KB-D-105, approved exception) | Not WCAG 2.2.2 conform: the icon keeps turning for visitors who haven't set reduce motion | Leave the toggle off where accessibility audits apply | Not planned (KB-D-105 approved, 8 December 2026); a pause / play button or a single turn would make it conform |
| Background video only from a DAM file (Hero Image type Video): no YouTube / Vimeo, sound, controls, captions or poster | A video that needs them can't be the Hero background | Use the Video or Embed block | Not recorded |
| DAM video files served only once published | Empty background on preview / live if not published | Publish the video | Operations |
| Lottie JSON served only once published (R-B-2) | Empty background on preview / live if not published | Publish the asset | Operations |
| Motion Type authored before can't be changed in the dialog (R-B-6) | Legacy animation stays | Migrate to Animation Type | Content migration |
| Default overlay eyebrow contrast (R-B-4) | The default white eyebrow over the white overlay is unreadable | Choose Eyebrow color Royal blue | Design sign-off pending |
| Background animation delays LCP on the first Hero (F-94) | Slower LCP | Use it below the fold | Not planned |
| Legacy CTA List items keep their stored CTA Arrow "right" (F-55) | No automatic down arrow for `#` links in those items | Choose Down, or re-create as CTA items (Auto) | Not planned |
| Hero Variation Image strip and Minimal text can't hide the Add (CTA) button | A CTA can still be added to an Image strip or Minimal text hero but isn't rendered | Don't add CTAs to these heroes | Not planned (filters can't depend on a field) |
| The title effect can't be switched off in the dialog | Every Hero in the first section animates its title | Not available (it is skipped for reduced motion and in the editor) | Not recorded |

## Related Documentation

- [Blocks documentation](../README.md)
- [Page Header](../page-header/README.md), [Gen Carousel](../gen-carousel/README.md), [Teaser](../teaser/README.md), [Button Block](../button-block/README.md)
- Model: [`_hero.json`](./_hero.json)
- Tests: [`test/items/item-rows.test.mjs`](../../test/items/item-rows.test.mjs), [`test/motion/motion.test.mjs`](../../test/motion/motion.test.mjs)
- [Handover 6.10 Hero Block](https://github.com/sradha-tcs/tcs-corp-delivery/blob/main/archive/docs-before-role-docs-2026-11-08/docs/handover/TCS-CORP-HANDOVER.md)
- [Animation report](https://github.com/sradha-tcs/tcs-corp-delivery/blob/main/archive/docs-before-role-docs-2026-11-08/docs/animation/README.md)

<!-- BEGIN GENERATED: usage (npm run build:docs) -->

Pages of the block library package 1.0.14 (design and block master, `/content/tcs-corp/design-block-master/en`, KB-D-068) that contain the block, 182 instance(s) in total:
- Block library: `block-library/animation/background-animation`, `block-library/animation/background-by-block`, `block-library/animation/content-animation`, `block-library/animation/speed-and-trigger`, `block-library/gen-carousel/auto`, `block-library/gen-carousel/hero-slides`, `block-library/gen-carousel/manual-and-auto`, `block-library/gen-carousel/single-slide`, `block-library/hero/hero-ctas`, `block-library/hero/hero-motion`, `block-library/hero/hero-overview`, `block-library/hero/hero-styles`, `block-library/templates/home-template`
- Curated design pages: `curated-design-pages/home`, `curated-design-pages/insights`, `curated-design-pages/media-and-investor`, `curated-design-pages/what-we-do`, `curated-design-pages/who-we-are`
- Other pages: `dummy-pages/about-tcs`, `dummy-pages/accessibility`, `dummy-pages/ai-at-scale`, `dummy-pages/careers`, `dummy-pages/careers/experienced-professionals`, `dummy-pages/careers/graduates`, `dummy-pages/case-studies`, `dummy-pages/case-studies/better-operational-decisions-connected-intelligence`, `dummy-pages/case-studies/increasing-streaming-hours-uk-platform`, `dummy-pages/case-studies/intelligence-in-everyday-employee-services`, `dummy-pages/case-studies/modernising-core-banking-for-a-regional-bank`, `dummy-pages/case-studies/orchestrating-vehicle-app-charging-service-experience`, `dummy-pages/case-studies/personalised-banking-at-scale`, `dummy-pages/case-studies/real-time-network-resilience-for-a-bank`, `dummy-pages/case-studies/reimagine-customer-service-with-people-and-agents`, `dummy-pages/case-studies/reimagining-in-home-entertainment-experience`, `dummy-pages/case-studies/transforming-overnight-liquidity-modelling`, `dummy-pages/contact`, `dummy-pages/cookie-policy`, `dummy-pages/core-modernisation`, `dummy-pages/customer-experience`, `dummy-pages/cyber-resilience`, `dummy-pages/explore-insights`, `dummy-pages/formula-e-sponsorship`, `dummy-pages/human-ai-service-autonomy-model`, `dummy-pages/inclusion-and-belonging`, `dummy-pages/industries`, `dummy-pages/industries/banking`, `dummy-pages/industries/communications-media-information`, `dummy-pages/industries/cpg-distribution`, `dummy-pages/industries/education`, `dummy-pages/insights`, `dummy-pages/insights/adobe-experience-platform-insights`, `dummy-pages/insights/agentic-ai-banking-operations`, `dummy-pages/insights/agentic-ai-in-hr-chros-future-ready-enterprises`, `dummy-pages/insights/ai-agents-for-customer-service`, `dummy-pages/insights/ai-agents-in-everyday-banking`, `dummy-pages/insights/ai-agents-need-guardrails-not-just-goals`, `dummy-pages/insights/ai-driven-transformation`, `dummy-pages/insights/ai-ready-data-centre-infrastructure-report`, `dummy-pages/insights/audience-growth-stagnant-streaming-market`, `dummy-pages/insights/banking-industry-innovation`, `dummy-pages/insights/beyond-transactions-towards-the-agentic-bank`, `dummy-pages/insights/cloud-modernization-strategy`, `dummy-pages/insights/confidence-in-a-connected-world`, `dummy-pages/insights/connected-factories-industrial-ai`, `dummy-pages/insights/customer-data-platforms`, `dummy-pages/insights/data-centre-becomes-intelligence-factory`, `dummy-pages/insights/decision-intelligence-report`, `dummy-pages/insights/decision-twins-testing-strategy`, `dummy-pages/insights/digital-commerce-trends`, `dummy-pages/insights/enabling-banking-innovation-resilience-core-modernisation`, `dummy-pages/insights/enterprise-data-modernization`, `dummy-pages/insights/fighting-fraud-with-agentic-ai`, `dummy-pages/insights/five-decisions-data-centre-strategy`, `dummy-pages/insights/foresight-factory-floor-digital-twin-logistics`, `dummy-pages/insights/future-of-customer-experience`, `dummy-pages/insights/generative-ai-in-enterprises`, `dummy-pages/insights/hyper-personalization-at-scale`, `dummy-pages/insights/multimodal-ai-evidence-based-engineering-assurance`, `dummy-pages/insights/payments-and-real-time-finance`, `dummy-pages/insights/real-world-impact-tcs-wisdom-ai`, `dummy-pages/insights/reimagining-how-your-business-works`, `dummy-pages/insights/retailers-journey-to-smarter-fulfilment`, `dummy-pages/insights/rethinking-kyc-with-ai-agents`, `dummy-pages/insights/simulating-supply-chain-disruption-digital-twin`, `dummy-pages/insights/skies-of-the-future-aerospace-strategies`, `dummy-pages/insights/smarter-lending-with-ai-agents`, `dummy-pages/insights/sustainable-scale-economics-of-compute`, `dummy-pages/insights/tcs-launches-next-gen-soc-services`, `dummy-pages/insights/the-self-defending-bank`, `dummy-pages/insights/why-premiumisation-is-reshaping-indias-cpg-industry`, `dummy-pages/insights/why-supply-chains-need-a-resilience-reset`, `dummy-pages/investors`, `dummy-pages/investors/annual-report`, `dummy-pages/investors/annual-report/financial-review`, `dummy-pages/investors/annual-report/governance-and-sustainability`, `dummy-pages/investors/annual-report/strategy-and-business-review`, `dummy-pages/investors/ceo-letters`, `dummy-pages/investors/ceo-letters/client-priorities-shared-progress`, `dummy-pages/investors/ceo-letters/innovation-with-purpose`, `dummy-pages/investors/ceo-letters/investing-in-people-and-skills`, `dummy-pages/investors/ceo-letters/responsible-growth-priorities`, `dummy-pages/investors/letter-from-the-chairman`, `dummy-pages/learning-and-growth`, `dummy-pages/marathon-sponsorship`, `dummy-pages/newsroom`, `dummy-pages/newsroom/best-buy-gcc-transition-to-tcs`, `dummy-pages/newsroom/industrial-intelligence-foundry`, `dummy-pages/newsroom/inside-the-technology-powering-marathon-race-day`, `dummy-pages/newsroom/media-kit`, `dummy-pages/newsroom/mystate-selects-tcs-bancs`, `dummy-pages/newsroom/next-gen-system-on-chip-design-services`, `dummy-pages/newsroom/personalising-the-streaming-experience`, `dummy-pages/newsroom/tcs-google-cloud-ai-native-autonomous-enterprises`, `dummy-pages/newsroom/tcs-iem-kolkata-ai-centre-of-excellence`, `dummy-pages/newsroom/tcs-jaguar-renew-formula-e-sponsorship`, `dummy-pages/newsroom/tcs-partners-manageengine-sovereign-cloud`, `dummy-pages/newsroom/tcs-q2-fy27-results-announced`, `dummy-pages/newsroom/tcs-technology-innovation-partner-jfk-terminal-one`, `dummy-pages/our-people`, `dummy-pages/our-story`, `dummy-pages/privacy-notice`, `dummy-pages/products`, `dummy-pages/products/cognix`, `dummy-pages/products/tcs-add`, `dummy-pages/products/tcs-bancs`, `dummy-pages/products/twinx-operations-optimisation`, `dummy-pages/products/twinx-strategic-marketing`, `dummy-pages/research-and-innovation`, `dummy-pages/services`, `dummy-pages/services/ai-and-data`, `dummy-pages/services/banking-operations`, `dummy-pages/services/cloud`, `dummy-pages/services/customer-experience`, `dummy-pages/services/cybersecurity`, `dummy-pages/services/engineering`, `dummy-pages/services/enterprise-transformation`, `dummy-pages/services/risk-and-compliance`, `dummy-pages/solutions`, `dummy-pages/terms-of-use`, `dummy-pages/transformation-themes`, `dummy-pages/what-we-do`

Project-wide standards: [knowledge base](../../docs/handover/knowledge-base/README.md) ([block governance](../../docs/handover/knowledge-base/blocks.md)).

<!-- END GENERATED: usage -->

## Change History

| Version | Change | Source | Date |
| ------- | ------ | ------ | ---- |
| — | Media queries on the D2 width ranges (KB-D-125, Proposed): mobile below 600px, tablet 600-1199px, desktop from 1200px (they were 640 / 1024px); the CTA gap, the bottom padding of Image strip / Minimal text at the bottom and the article meta gap on the D2 spacing tokens (`--spacing-medium` 24 / 40 / 40px, `--spacing-small` 16 / 16 / 24px; same values, the per-width overrides removed) | User request (feature/d2design) | 22 December 2026 |
| Not recorded | README generated from verified implementation and approved handover documentation | Repository review | Not recorded |
| Handover 2.8 | Dialog reduced to Content / Style / Additional (Image, Content, Links merged into Content) | docs/handover revision history | 17 October 2026 |
| Handover 2.10 | CTAs as CTA items (`hero-cta`) instead of the CTA List multifield, which is still read | docs/handover revision history | 17 October 2026 |
| Handover 2.18 | Additional tab Content animation and Background animation | docs/handover revision history | 18 October 2026 |
| Handover 2.27 | Motion Type removed from the dialog (block ecosystem audit) | docs/handover revision history | 19 October 2026 |
| Handover 2.29 | Re-audit: new-tab hint, Lottie alt text and failed files, dark Hero eyebrow contrast | docs/handover revision history | 20 October 2026 |
| Not recorded | Desktop min height 56.25rem (900px), tablet 46.875rem (750px) with 7.625rem block padding; the opening hero no longer grows by the header height. Desktop (from 1024px) to Figma "Hero" 57:16843 (What we do) and "Hero Header" 3670:14111 (Home): middle-aligned content with 12.5rem (200px) below it; icon to eyebrow 0.5rem; eyebrow 0.875rem / 22px; CTAs 50px high with 0.875rem text; the opening hero under the header (not on Home, which has its own template rule) has as much space below as above. Mobile unchanged | fix/hero-content | 11 November 2026 |
| Not recorded | Title color (`classes_titlecolor`: Default, Black `title-black`, White `title-white`) and Description color (`classes_descriptioncolor`: Default, Black `description-black`, White `description-white`) in the Style tab; Default keeps the colour the BG Color sets (black and dark grey on Default and Light, white and 50 % / 85 % white on the dark options), Black and White apply whatever the BG Color | fix/hero-content | 11 November 2026 |
| Not recorded | Hero Image type Video (`media-video`): a DAM video file (MP4 / WebM) as a muted, looping background without a pause / play button for now (KB-D-072), loaded near the viewport in idle time, paused off screen and for reduced motion (`createBackgroundVideo`, `isVideoFile`) | feature/hero-block-video | 18 November 2026 |
| Not recorded | Design system alignment (KB-D-087, the design's Hero Header 4644:82345): mobile first; inline padding `--page-gutter`; height 46.875rem below 1024px (tablet block padding `--space-3000`); title `--display-font-size-2` at every width, regular, no tracking, at most 61.875rem; eyebrow the Label (12px / 1.4, regular, +0.01em); description `--body-line-height`, no tracking, at most 42.5rem, paragraphs 1.5rem apart, 86 % white on the dark BG Colors (regular); icon 2.5rem, 3rem from 641px; gaps 22 / 16 / 10 / 30px, 30 / 22 / 20 / 30px from 641px; CTAs are the shared buttons (Tertiary 12px above and below); overlays `--overlay-hero-brand`, `--black-400` | feature/design-system-v4 | 1 December 2026 |
| Not recorded | Hero Variation (`classes_variation`: Default, Image strip `variation-image-strip`) in the Style tab: Image strip is 360px high (280px on mobile), shows only the media and the title, and hides Icon, Icon Image Alt Text, Eyebrow, Description, CTA List and the Icon, Eyebrow and Description colors (model conditions; `hero.js` ignores them, CTA items too) | Hero block | 2 December 2026 |
| Not recorded | Hero breakpoints changed to mobile up to 640px, tablet 641px to 1023px, desktop from 1024px (were 600 / 1200px). Image strip: no block padding, full-width content, with Vertical Alignment Bottom the title is 40px (24px on mobile) above the bottom edge. Title effect (`blurTitle`): in the first section the title clears from a blur word by word, once (not in Universal Editor or for reduced motion) | Hero block | 3 December 2026 |
| Not recorded | Image strip: the desktop styles on tablet (641px to 1023px) too: title 4rem (64px, was 3.125rem / 50px) with the desktop max width (62.5rem, was 60rem) and box sizing; as the first block middle-aligned under the header, the header height below the title as on desktop. Mobile unchanged. Lint: the Image strip tablet / mobile Vertical Alignment Bottom rules moved after `.hero .hero-content` (no-descending-specificity) | feature/sravan | 3 December 2026 |
| Not recorded | Ported from sradha-tcs PR #305 onto the design system: Image strip 280px up to 640px, 360px from 641px, in the page gutter, the title at the site's display size; the title blur-in with the design's reveal easing; Dark blue (`#01121F`) and Brand blue (`bg-brand`) kept | feature/block-changes | 4 December 2026 |
| Not recorded | Hero Variation Article and case study (`variation-article-case-study`): the Page Header's layouts and styles (`renderPageHeader`, `page-header.css`, loaded only for this variation) with the Hero's authored Title, Description and CTAs; the Page Header's style options as `classes_*` fields shown only for it, the fields it doesn't use hidden; excluded from the opening-hero rules (header overlay, logo theme, Home template, first-section heights) | feature/sravan | 3 December 2026 |
| Not recorded | Title effect in every variation (Default, Image strip, Article and case study) whenever a title is authored, played once when the title first comes into view (on page load in the opening viewport, else when scrolled to); it was only for a Hero in the first section and played at once | feature/sravan | 3 December 2026 |
| Not recorded | Article and case study follows the section width like the Page Header (Fixed width: content width inside the section gutter; Full width: edge to edge), instead of always filling the screen as the other variations do (`.hero-container .hero-wrapper` leaves it out) | feature/sravan | 3 December 2026 |
| Not recorded | Article and case study: authorable Content type, Published date, Reading time and Listen (audio file), the fallback of the page metadata (the sheet value wins; the authored value fills only an empty one), so the meta row shows in the author view and on pages without sheet values (`hero-meta.js`, `test/hero/hero-meta.test.mjs`) | feature/sravan | 4 December 2026 |
| Not recorded | Article and case study: the authored Listen (audio file) field removed (not implemented for now); the Listen button comes only from the metadata sheet's audio-file-path, as in the Page Header. Checked on a page with sheet values: the sheet's content type, date and reading time win over the authored ones | feature/sravan | 4 December 2026 |
| Not recorded | Article and case study: the meta row text (tags, content type, published date, reading time, separators) in the secondary text colour `--color-text-secondary` (#5a5a5a), as in the design; the listen / download / share icons unchanged; the Page Header block unchanged | feature/sravan | 4 December 2026 |
| Not recorded | Title size (`classes_titlesize`) replaces Title heading level in the dialog (Default and Image strip): Display 1, Display 2 (default, nothing selected), Display 3, H1 to H5, the global type tokens of `styles/styles.css` (`--hero-title-font-size` / `--hero-title-line-height`); the title's heading element follows the size (Display 1 to 3 and H1 an h1, one per page; H2 to H5 an h2 to h5; `hero-title.js`, `test/hero/hero-title.test.mjs`). Title heading level stays in the model, hidden except for Article and case study, so Heroes authored before keep their h1 / h2 | feature/sravan | 4 December 2026 |
| Not recorded | Hero Variation Minimal text (`variation-minimal-text`): the Image strip's box, heights and title styles without media (only the BG Color), with the content type above the title (the page metadata's content-type wins, the authored Content type is the fallback); the dialog shows only Content type, Title and Title size on the Content tab, the Image strip's Style tab and the unchanged Additional tab | feature/sravan | 4 December 2026 |
| Not recorded | Title size in `hero.js` only (the separate `hero-title.js` removed): the option values name the `styles/styles.css` type style (`title-size-heading-1`, were `title-size-h1`) and `sizeTitle` points `--hero-title-font-size` / `--hero-title-line-height` at its `--<style>-size` / `--<style>-line-height`, so `hero.css` has one title rule instead of one per size; `test/hero/hero-title.test.mjs` checks every option has its tokens. Same sizes and heading elements as before | feature/sravan | 4 December 2026 |
| Not recorded | Title max width 62.5rem (1000px, was 61.875rem / 990px) in every variation but Article and case study, and the content block 62.5rem in every position (Left / Right were 47.5rem), so the title can use it. Title size in every variation: in Article and case study it replaces the Page Header's Title Font (Desktop / Tablet / Mobile, hidden; authored values apply while no Title size is chosen) with the style's size, line height and letter spacing (`hero-title-sized`); Title heading level hidden everywhere | feature/sravan | 7 December 2026 |
| Not recorded | Display 2 has its own Title size value (`title-size-display-2`, the field's default; was none): in Article and case study, Display 2 (and a hero without a Title size) showed the Page Header layout's 48px desktop title, as large as Display 3; now Display 2 is 64px (56px from 641px, 43px on mobile) and Display 3 48px (44px, 36px) in every variation, from the styles.css tokens. An Article and case study hero with a Title Font authored before and no Title size keeps its Title Font | feature/sravan | 7 December 2026 |
| Not recorded | Enable icon animation (`classes_iconanimation`, Default variation): the SVG icon (or its Icon color mask) turns 360° continuously, one turn every 8 seconds, CSS only; off by default; not in Universal Editor edit mode or for reduced motion; no pause button (KB-D-105) | feature/sravan | 8 December 2026 |
| Not recorded | Enable icon animation takes the design prototype's emblem spin values: tilted 35° (rotateX), 360° around the Y axis, 14s per turn, linear, `transform-style: preserve-3d` (was a flat 360° turn every 8s) | feature/sravan | 8 December 2026 |
| Not recorded | Eyebrow type: Body small of `styles/styles.css` at every width (14px, regular, +0.01em, line height 1.4 / 1.6 from 641px; was the Label, 12px / 1.4) | feature/sravan | 8 December 2026 |
| Not recorded | Default icon: with Enable icon animation on and no Icon authored, the Hero shows the wireframe cube `icons/hero-cube.svg` (`addDefaultIcon`), with the icon's styles, spin and Icon color; without an Icon color in the title's colour (dark on light, white on dark BG Colors) | feature/sravan | 8 December 2026 |
| Not recorded | KB-D-105 (Enable icon animation without a pause / play button) approved by the user | feature/sravan | 8 December 2026 |
| Not recorded | Article and case study drawn and styled by the Hero alone (KB-D-109): the Figma L3 Header of the Services page (`div.hero-article`, `hero-article-*` classes in `hero.css`); no Page Header JavaScript or stylesheet is loaded. 70px below the header bar on mobile, 76px from 641px (Figma: 200px from the top under the 124px desktop bar, 160px under the 90px mobile bar); the Page Header style options (Layout, Timing Alignment, Title Font, Title weight, Description Font, Description Font weight) removed from the dialog. The Page Header block and the shared decorators are unchanged | feature/sravan | 8 December 2026 |
| Not recorded | Article and case study: **Block metadata** toggle (`classes_blockmetadata`, off by default, only for this variation): on, the meta row comes only from the page's metadata sheet (tags, content type, date, reading time, Listen; a missing value isn't shown); off, only from the authored Content type, Published date and Reading time (shown in the dialog only while off). Was: the sheet first with the authored values as its fallback (`mergeMeta` removed). Gaps checked against Figma: the meta row 16px up to 1023px (was 24px from 641px), 24px between the tags and the publication line also when wrapped (was 8px); the page gutter stays (the user's choice, KB-D-087) | feature/sravan | 8 December 2026 |
| Not recorded | Article and case study: the space above is measured from the header bar also when the header lies over the first block (`--header-overlay-space` added; it was from the page top, so the meta row sat under the logos); the title and the description start on the same line at any Title size (`text-box` trims the space above their first lines; Figma's fixed 12px offset of the description, which only fit a 48px title, removed) | feature/sravan | 8 December 2026 |
| Not recorded | Article and case study: no Listen button (the Hero's own `buildListenButton` removed): the meta row has download and share only, also when the metadata sheet has an audio-file-path / listen-link | feature/sravan | 8 December 2026 |
| Not recorded | Dimensions from the Figma Home Hero Header (home-mobile 3675:14878, home-tablet 3675:14779, home-desktop 3670:14111; colours and type not changed): 96px above and below the content at every width (were 64 / 120px), icon 48px at every width (was 40px on mobile), icon to eyebrow 8px (was 22 / 30px), eyebrow to title 24px (was 16 / 22px), above the CTAs 24px on mobile and 40px from 641px (was 30px), CTAs 24px apart also when wrapped (were 24 / 40px, 8px wrapped), 100px below middle-aligned content on mobile and tablet (was none; 200px from 1024px unchanged, now `--hero-space-below`). Side padding stays the page gutter (the user's choice; Figma 32px); the Home template's first-hero rules unchanged | feature/sravan | 9 December 2026 |
| Not recorded | The hero (every variation but Article and case study) fills the screen up to the 1728px page (`--page-max-width`), then stays 1728px wide and centred; its content keeps the 100px gutter inside it (`min(var(--page-gutter), 6.25rem)`), so the header logos stay over it. Before, the media and background spread edge to edge at any width (KB-D-087); by the user's choice no decision log entry | feature/sravan | 9 December 2026 |
| Not recorded | Hero Variation Profile Hero (`variation-profile-hero`, Figma Components Profile hero, its dimensions): eyebrow, a round 128px portrait (Hero Media Path), the name (Title, sized by the new **Name size**, `classes_namesize`, the Title size options shown only for this variation) and the new **Role** (`content_role`); 650px high at least, 120px above and below, the eyebrow 80px above the portrait row, the portrait 40px beside (above on mobile) the name and role, 16px between them; only BG Color, Eyebrow color and Title color in the Style tab; the other fields hidden | feature/sravan | 9 December 2026 |
| Not recorded | Profile Hero: the name at most 45rem (720px) wide, balanced: on desktop long names break into two even lines like Figma's (e.g. "Veronica Viviana / Burgos Yar" at Display 2), short names stay on one line; tablet and mobile unchanged | feature/sravan | 9 December 2026 |
| Not recorded | Profile Hero: its own **Avatar image** / **Avatar image alt text** (`avatar`, `avatarAlt`) and **Name** (`content_name` with the hidden heading level `content_nameType`, h1 in the template) fields instead of Hero Media Path, Hero Image alt text and Title (hidden for it; Universal Editor can't relabel a field per variation); Heroes authored before fall back to the Hero Media Path image and the Title; the Role in Body (14px / 19.6px); other variations ignore an Avatar image row; `readCells` keeps every image row (`mediaCells`); test/hero/hero-profile.test.mjs | feature/sravan | 9 December 2026 |
| Not recorded | Profile Hero: the Role in Label of styles/styles.css (12px / 16.8px, regular, +0.01em; was Body 14px / 19.6px) | feature/sravan | 9 December 2026 |
| Not recorded | Article and case study: the title takes everything from its Title size style of styles/styles.css, the weight too (`--hero-title-font-weight`, set by `sizeTitle` to `--STYLE-weight`; was semibold for every size); the content type in the Label style (`span.hero-article-type`, 12px / 16.8px) | feature/sravan | 9 December 2026 |
| Not recorded | Article and case study: **Block metadata** inverted to match its name: off (the default) uses the page's metadata sheet, on blocks it and uses the authored Content type, Published date and Reading time (shown in the dialog only while on). Heroes authored with the toggle off now show the sheet's values; turn it on to keep the authored ones | feature/sravan | 9 December 2026 |
| Not recorded | Typography and colours straight from styles/styles.css, no Hero variables for them: the title has a rule per Title size / Name size with the style's own size, weight, line height and letter spacing (was `--hero-title-*` variables set by `sizeTitle`, and a regular weight and no letter spacing forced by the block, so H3 / H5 titles are now medium / semibold and Display titles have their global tracking); the description and Article description in Body large, the Article tags and publication line in Body small (tags still uppercase), Minimal text's content type in Label; the colours (title, description, eyebrow, icon, overlay) written in each rule from the global tokens, in a Colours section ordered by state (BG Color, Title, Description, Eyebrow and Icon color); block-level values only where styles.css has none (#01121f, rgb(34 35 41), the overlays, 95% white). Layout variables (gaps, paddings, sizes) unchanged | feature/sravan | 10 December 2026 |
| Not recorded | CTA text in Body small of styles/styles.css (14px, regular 400, line height 1.4 / 1.6 from 641px, +0.01em; was the shared buttons' Medium 500 with no letter spacing); button height unchanged | feature/sravan | 10 December 2026 |
| Not recorded | CTA List: Secondary CTA BG Color **Dark navy** (`#1D3142`, Slate `#F3F3F3` text); Secondary CTA Border color **Slate** (`#F3F3F3`, `--slate-100`), White now the default (also for CTAs without a value or with the former Default, in dark sections too); Default (as the BG Color) and No border removed from the dialog (No border still read for CTAs authored with it) | feature/sravan | 10 December 2026 |
| Not recorded | Default CTA hover: no movement (the 8px text-to-arrow gap stays; closing it made the CTA 8px narrower, the centred CTA row shifted and the CTAs jiggled under the pointer); text and arrow black on light Heroes (was brand blue), light blue kept on dark BG Colors, Blue-cyan and dark sections | feature/sravan | 10 December 2026 |
| Not recorded | Default CTA hover: text and arrow black on every BG Color and in dark sections (was black on light Heroes only, light blue on dark ones) | feature/sravan | 10 December 2026 |
| — | Content side padding capped at D2 LR Padding (`min(var(--page-gutter), var(--padding-lr))`: 16 / 24 / 80px), was capped at 100px | KB-D-125 (Proposed), branch feature/d2design | 22 December 2026 |
