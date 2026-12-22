# Audio Clip

The Audio Clip block (`audio-clip`) plays an audio file from AEM Assets in a black player, with a title and a description above it and tabs (e.g. Transcript, Summary) below it. It follows the Figma "Audio Clip" design (TCS Designs - Prototypes, node 13561:42527): Play / Pause in the brand circle, Back and Forward by the Skip seconds, Mute, a waveform that shows the progress and seeks, the time, Download and Share.

| Attribute | Value |
| --------- | ----- |
| Technical name | `audio-clip` (models `audio-clip`, `audio-clip-tab`; template name "Audio Clip": its block class) |
| Display name | Audio Clip |
| Block type | Container, key-value (one row per property) with Audio Clip Tab items |
| Status | Active |
| Parent / children | Added to a Section, a Columns Container column or a Tabs Container (filters `section` in `models/_section.json`, `columns-container`, `tabs`); children: Audio Clip Tab (`audio-clip-tab`, filter `audio-clip`) |
| Owner / version / date | Owner: Not recorded; version: 1.0; date: 22 December 2026 |

## Overview

- **Business purpose:** podcasts, earnings calls and business updates as audio on the page, with the transcript and a summary next to the player.
- **User experience:** the title (H2 by default) and the description; the player: Play / Pause, Back and Forward (20 seconds by default), Mute, the waveform (filled white up to the current time, to the pixel, the rest 40% white; click or drag it, or use the arrow keys, to move in the clip), the time ("0:48 / 1:35"), Download and Share; below it the tabs, the first one open.
- **Templates / page types:** any; typically press releases, investor and newsroom pages.
- **Data source:** authored content; the audio file from AEM Assets (DAM).
- **Related blocks:** Video (`blocks/video`) for video; Tabs Container for tabs with other components.
- **When to use:** one audio file with its title, description and text that belongs to it (transcript, summary, speakers).
- **When not to use:** for background sound or music (nothing plays by itself), for a video (use Video) or for audio without a file in AEM Assets.
- **Realistic use cases:** "TCS Q4 FY2015 Business Update" with Transcript and Summary tabs; a podcast episode with Transcript and Speakers tabs.

## Visual Reference

<!-- BEGIN GENERATED: screenshots (npm run build:docs) -->

No handover screenshot of this block was identified.

Universal Editor dialogs (no screenshot exists yet; to be captured on AEM author):

```text
[Screenshot Placeholder]

File name:
audio-clip-dialog-content-desktop.png

Purpose:
The Content tab of the Audio Clip properties in Universal Editor, with the fields of the table "Content tab — Audio Clip" in Authorable Fields below.

Annotations:
A = Select audio
B = Audio file
C = Audio label
D = Title
E = Heading level
F = Description
```

```text
[Screenshot Placeholder]

File name:
audio-clip-dialog-display-desktop.png

Purpose:
The Display tab of the Audio Clip properties in Universal Editor, with the fields of the table "Display tab — Audio Clip" in Authorable Fields below.

Annotations:
A = Skip seconds
B = Show download
C = Show share
```

```text
[Screenshot Placeholder]

File name:
audio-clip-dialog-additional-desktop.png

Purpose:
The Additional tab of the Audio Clip properties in Universal Editor, with the fields of the table "Additional tab — Audio Clip" in Authorable Fields below.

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

```text
[Screenshot Placeholder]

File name:
audio-clip-tab-dialog-content-desktop.png

Purpose:
The Content tab of the Audio Clip Tab properties in Universal Editor, with the fields of the table "Content tab — Audio Clip Tab" in Authorable Fields below.

Annotations:
A = Tab label
B = Content
```

<!-- END GENERATED: screenshots -->

Figma: [TCS Designs - Prototypes, Audio Clip](https://www.figma.com/design/ymzA1VSmMIyb1wkF2DFbJj/TCS-Designs---Prototypes?node-id=13561-42527). The block follows the design's sizes and spacing at its three frames (1440, 768, 402); measured on the local preview: the title 40px / 56px medium, -1px, at every width, 12px above the description (18px / 25px from 600px; 14px / 20px bold, 0.6px below); 40px between the header, the player, the tabs and the tab content. At 1440px the player 193px high (radius 20px, padding 20px, 40px between the items): Play 107px (icon 36px), Back / Forward / Mute 32px, 2 x 85.5px dividers, waveform 395 x 128px (padding 10px, 62 bars of 1px, the highest 108px), time 140px wide, 16px / 24px, 0.6px, Download and Share 40px. At 768px one row 93px high (radius and padding 9.6px, 18.3px apart): Play 51.6px (icon 17.4px), Back / Forward / Mute 15.4px, 1 x 41.2px dividers, waveform 190.4 x 61.5px, time 67.5px wide, 7.7px / 12px, Download and Share 19.3px. At 402px three rows (padding 16 x 18px, 197.2px high): the time (90px, 7.7px) and Download / Share (19.3px, 5px apart, at the right edge), the waveform (52px bars, padding 4.8px), Play 48px (icon 16.2px) with Back / Forward (14.4px, 12px apart) and Mute (16px, 24px after them). Tabs 27px high, 16px / 19px, 4 x 12px padding (the 1px underline inside the bottom padding), 24px apart, a 1px underline (#1853a0 selected, #626262); tab content 16px / 24px, 0.6px, paragraphs 24px apart. The width of the player follows the page gutter (the design's frames have 80 / 24 / 20px margins). Text is in the site font (the design's time, tabs and tab content are Lato and Roboto); the speed control of the mobile frame isn't implemented.

## For Content Authors

1. Add **Audio Clip** to a section, a Columns Container column or a tab.
2. Content tab: choose the **Audio file** in AEM Assets, or pick one of the site's own audio files in **Select audio** (e.g. Audio 1; it is used instead of the Audio file), enter the **Title** (and its **Heading level**) and the **Description**; the **Audio label** names the player for screen readers (empty: the title).
3. Display tab: the **Skip seconds** of Back and Forward, **Show download** and **Show share**.
4. Add an **Audio Clip Tab** for each tab (Add on the block): its **Tab label** (e.g. Transcript) and **Tab content** (rich text).

Audio files other than images are served only once published: publish the audio file in AEM Assets, or the player shows "Audio unavailable". The Select audio files need no publishing: they are deployed with the code.

## Authorable Fields

<!-- BEGIN GENERATED: fields (npm run build:docs) -->

### Audio Clip (`audio-clip`)

Model `audio-clip`; template name "Audio Clip" (the block class AEM renders); key-value block (one row per property); children: `audio-clip-tab`.

Stored on a new component (definition template): `titleType` = `"h2"`, `skip` = `"20"`, `download` = `true`, `share` = `true`.

#### Content tab — Audio Clip

| Field label | Property | Type | Required | Default | Allowed values | Author guidance | Example |
| ----------- | -------- | ---- | -------- | ------- | -------------- | --------------- | ------- |
| Select audio | `audioPreset` | select | No | "" | None (use the Audio file) (""), Audio 1 (`audio-1`) | Optional. One of the site's own audio files, used instead of the Audio file (e.g. while the file isn't in AEM Assets). | — |
| Audio file | `audio` | aem-content | No | — | — | The audio file from AEM Assets (.mp3, .m4a, .ogg or .wav). It plays and downloads once the file is published. Not used when an audio is chosen in Select audio. | — |
| Audio label | `audioName` | text | No | — | — | Optional. The name screen readers announce for the player, e.g. "TCS Q4 FY2015 Business Update audio". Empty: the Title. | — |
| Title | `title` | text | No | — | — | — | — |
| Heading level | `titleType` | select | No | `h2` | H1 (`h1`), H2 (`h2`), H3 (`h3`), H4 (`h4`) | The heading level of the Title (one H1 per page). Delivered with `title` (field collapse). | — |
| Description | `description` | richtext | No | — | — | — | — |

#### Display tab — Audio Clip

| Field label | Property | Type | Required | Default | Allowed values | Author guidance | Example |
| ----------- | -------- | ---- | -------- | ------- | -------------- | --------------- | ------- |
| Skip seconds | `skip` | select | No | `20` | 10 seconds (`10`), 15 seconds (`15`), 20 seconds (`20`), 30 seconds (`30`) | How far the back and forward buttons jump. | — |
| Show download | `download` | boolean | No | `true` | on / off | A button that downloads the audio file. | — |
| Show share | `share` | boolean | No | `true` | on / off | The share icon. It has no action yet (waiting for the design team). | — |

#### Additional tab — Audio Clip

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

### Audio Clip Tab (`audio-clip-tab`)

Model `audio-clip-tab`; template name "Audio Clip Tab" (the block class AEM renders).

#### Content tab — Audio Clip Tab

| Field label | Property | Type | Required | Default | Allowed values | Author guidance | Example |
| ----------- | -------- | ---- | -------- | ------- | -------------- | --------------- | ------- |
| Tab label | `tabLabel` | text | No | — | — | e.g. Transcript or Summary. | — |
| Content | `tabContent` | richtext | No | — | — | The text shown in the tab, e.g. the transcript of the audio. | — |

<!-- END GENERATED: fields -->

| Field | Name | Values | Notes |
|---|---|---|---|
| Select audio | `audioPreset` | None (use the Audio file), Audio 1 | Optional. One of the site's own audio files, stored with the code (`blocks/audio-clip/media/`): Audio 1 is `tcs-webcast-mar05-2015.mp3`. A selected audio wins over the Audio file |
| Audio file | `audio` | AEM Assets reference (MP3, M4A, WAV, OGG) | Used when Select audio is None. Without either the block shows no player (in Universal Editor a hint) |
| Audio label | `audioName` | Text | The player's accessible name; empty: the title, else "Audio player" |
| Title, Heading level | `title`, `titleType` | Text; H1 to H4 | Empty level: H2. `titleType` is collapsed into the title by AEM and read from its heading |
| Description | `description` | Rich text | Below the title |
| Skip seconds | `skip` | 10, 15, 20, 30 | 20 by default; shown under the Back / Forward arrows |
| Show download | `download` | On / off | On by default; downloads the audio file under its own name |
| Show share | `share` | On / off | On by default; the icon is static (no action) until the design team confirms it |
| Tab label | `tabLabel` (Audio Clip Tab) | Text | Empty: "Tab 1", "Tab 2", ... |
| Tab content | `tabContent` (Audio Clip Tab) | Rich text | The tab's panel |

## Screenshot-Based Authoring Steps

### Authoring Step 1: Add the block and choose the audio

Universal Editor: select the section, Add (+), **Audio Clip**; open its properties and choose the Audio file. Screenshot: Not recorded (no author access when the block was built).

### Values to Enter

Audio file: `/content/dam/tcs/audio/q4-fy2015-business-update.mp3` (an example path); Title: `TCS Q4 FY2015 Business Update`; Heading level: `H2`; Description: `TCS webcasted an intra-quarter business update by the CFO.`

### Authoring Step 2: Add the tabs

Select the block, Add (+), **Audio Clip Tab**, once per tab.

### Values to Enter

Tab 1: Tab label `Transcript`, Tab content the transcript; Tab 2: Tab label `Summary`, Tab content a short summary.

## Variations

### Skip seconds

Back and Forward jump 10, 15, 20 (default) or 30 seconds; the number is shown under each arrow and read in the button's label ("Back 20 seconds").

### Download and Share

Either can be hidden on the Display tab. Download saves the audio file; Share is a static icon for now (no action, not announced to screen readers).

### Without tabs or without a title

Tabs and the title are optional: without tabs the block ends with the player; without a title and description it starts with the player.

## Complete Authoring Example

Audio Clip: Audio file `q4-fy2015-business-update.mp3`, Title `TCS Q4 FY2015 Business Update` (H2), Description one sentence, Skip seconds 20, Show download on, Show share on; Audio Clip Tabs `Transcript` (the transcript, several paragraphs) and `Summary` (one paragraph). The page shows the title and description, the player with "0:00 / 18:42" once the file's length is known, and the Transcript tab open.

## Content and Asset Guidelines

- Select audio is for clips that can't be in AEM Assets yet. Each option is a file in the code (Edge Delivery's Code Sync allows 10 MB per branch for all the code), so keep them few and small, and move them to AEM Assets when possible.
- Use MP3 (or M4A) files; keep them as small as the quality allows: the browser loads only the file's length until Play is pressed (`preload="metadata"`).
- Give the file a readable name: Download saves it under that name (`q4-fy2015-business-update.mp3`).
- Put the full transcript in a tab (WCAG 1.2.1: a text alternative for prerecorded audio). The transcript is authored text: nothing is transcribed automatically and the text doesn't follow the audio.
- Tab labels short (one or two words).

## Accessibility

- The player is a group named by the Audio label (or the title); every control is a `<button>` with a label from the placeholders: Play audio / Pause audio, Back / Forward {n} seconds, Mute (`aria-pressed` while muted).
- The waveform is a range input (`aria-label` "Audio position", `aria-valuetext` "0:48 of 1:35"): arrow keys move by a step, Home / End to the start / end; the focus ring is drawn around the waveform. It is disabled until the file's length is known.
- The bars are decorative (`aria-hidden`); they show the progress, not the loudness.
- Errors are announced in a status line ("Audio unavailable"); the controls are disabled and Download is taken out of the tab order.
- The tabs follow the ARIA tabs pattern: `tablist` / `tab` / `tabpanel`, Left / Right arrows, Home / End, one tab in the tab order.
- Starting a clip pauses any other Audio Clip of the page; nothing plays by itself.
- Tablet and mobile use the design's sizes: 14.4px to 19.3px controls (WCAG 2.2 target size 2.5.8 is met by the spacing exception: 24px circles around them don't overlap) and 7.7px time text, which is small to read on phones and tablets.
- Play / Pause has no hover state (as in the design); its focus ring shows for keyboard users.
- The focus ring on the black player is brand-300, as on the dark backgrounds.

## Data Layer and Analytics

The data layer decorator records the audio element's media events centrally (`cmp:media` play / pause / ended, `cmp:mediaProgress`), as for Video; Download carries `data-cmp-interaction="download"` and is recorded as a click. The block is in the data layer as `audio-clip` with its position. The block pushes nothing itself.

## Personalization

None.

## Responsive Behavior

- below 600px: the player in three rows (time and Download / Share; the waveform full width; Play 48px and Back / Forward / Mute), 16 x 18px padding, radius 9.6px, dividers hidden; the description 14px / 20px bold.
- From 600px: one row, centred, at least 93px high (Play 51.6px, controls 15.4px, waveform 190.4px, time 7.7px, Download and Share 19.3px, 18.3px apart, 1px dividers 41.2px high).
- From 1200px: one row at least 193px high (Play 107px, controls 32px, waveform 395 x 128px, 40px apart, 2px dividers 85.5px high, time 16px, Download and Share 40px).
- The row never wraps: from 600px the gaps follow the player's width (the design's 18.3px at a 640px player and 40px at a 1240px player, less in between and below; `cqi`, the block is the size container) and the waveform shrinks (to 80px at least), so Download and Share stay on the row on 1024px to 1440px screens too (measured at 641, 700, 768, 900, 1023, 1024, 1100, 1265, 1280 and 1440px). Only the "Audio unavailable" line takes a row of its own.
- In a full-width section the block keeps its content in the page gutter (`--page-gutter`), as the text around it; in a fixed-width section the section's gutter applies; the Additional tab's Padding left / right replace it.

## For Developers

<!-- BEGIN GENERATED: files (npm run build:docs) -->

```text
blocks/audio-clip/
├── README.md
├── _audio-clip.json
├── audio-clip-data.js
├── audio-clip.css
├── audio-clip.js
└── media
```

| Decorator/Utility | Purpose | Execution or dependency point |
| ----------------- | ------- | ----------------------------- |
| [`scripts/scripts.js`](../../scripts/scripts.js) | Page decoration (moveInstrumentation and shared page helpers) | `audio-clip.js`: { moveInstrumentation } |
| [`decorators/button-decorator.js`](../../decorators/button-decorator.js) | `decorateButton` (option `newTabHint`: a link opening a new tab says so; option `leadingIcon`: a decorative 16px icon before the label, from `/icons/<name>-16.svg`; type `outline`: the pill outline CTA styled in `styles/ | `audio-clip.js`: { createButton } |
| [`decorators/editor-item-decorator.js`](../../decorators/editor-item-decorator.js) | `buildEditorItems`, `editorItemHint` (in Universal Editor, an item the block doesn't render yet, e.g. a CTA just added, as a dashed placeholder the author can select; styles in `styles/lazy-styles.css`; the hint loaded o | `audio-clip.js`: { buildEditorItems, editorItemHint } |
| [`decorators/heading-decorator.js`](../../decorators/heading-decorator.js) | `buildHeading` (Title + Title Type), `HEADINGS` | `audio-clip.js`: { buildHeading } |
| [`decorators/icon-button-decorator.js`](../../decorators/icon-button-decorator.js) | `createIconButton` | `audio-clip.js`: { createIconButton } |
| [`utils/cells.js`](../../utils/cells.js) | `itemRows`, `KEY_VALUE_ITEM`, `FIELD_ROW_ITEM` (the item rows of a block: by model in the editor, by their cells on the page), `withoutTabCells` (drops the empty cell AEM renders for each dialog tab of an item model), `m | `audio-clip.js`: { KEY_VALUE_ITEM, itemRows, withoutTabCells } |
| [`utils/ids.js`](../../utils/ids.js) | `nextInstance`, `uniqueId`, `createIdFactory` (unique ids per block instance), `availableId` (an authored id kept, suffixed -2, -3, ... only when taken) | `audio-clip.js`: { uniqueId } |
| [`utils/links.js`](../../utils/links.js) | `NEW_WINDOW`, `linkOf`, `linkPathsOf` (the paths of a page property, one or many), `readLinkItems` (CTA lists with Link Type and the items' other select values), `readLinkRows` (the same from link item rows, e.g. Hero CT | `audio-clip.js`: { isSafeUrl, linkOf } |
| [`utils/placeholders.js`](../../utils/placeholders.js) | `getPlaceholders`, `loadPlaceholders`, `fillPlaceholder` (UI text from the locale's placeholders, with English fallbacks) | `audio-clip.js`: { getPlaceholders } |
| [`utils/properties.js`](../../utils/properties.js) | `readProperties`, `textOf`, `isOn`, `isOnByDefault` (a toggle that defaults to on), `optionOf`, `normalizeKey`, `textSource` (key-value block properties) | `audio-clip.js`: { isOnByDefault, readProperties, textOf, } |

<!-- END GENERATED: files -->

- `audio-clip.js` reads the properties (`readProperties`: `audio`, `audioname`, `title`, `titletype`, `description`, `skip`, `download`, `share`) and the Audio Clip Tab items (`itemRows` with `KEY_VALUE_ITEM`: a tab cell, the label, the content), builds the header, the player around a hidden `<audio preload="metadata">` and the tabs.
- `audio-clip-data.js` (pure, unit tested in `test/audio-clip/audio-clip.test.mjs`): `formatTime`, `skipSeconds`, `jumpTo`, `progressOf` (the played share: the waveform's white layer is cut at it, `--audio-clip-progress`), `presetAudio` / `PRESET_AUDIO` (each file with its length in seconds, used when the browser can't read it), `lengthOf`, `fileNameOf`, `BARS` (the design's 62 bar heights).
- Icons: `play.svg`, `pause.svg`, `download.svg` (shared) and `audio-back.svg`, `audio-forward.svg`, `volume.svg`, `share-arrow.svg` (drawn from the design), through the button decorators (`--icon-url`).
- No `CONTENT_TARGETS` entry in `decorators/motion-decorator.js`: the block animates as a whole.

```html
<div class="audio-clip block">
  <div class="audio-clip-header">
    <h2 class="audio-clip-title">TCS Q4 FY2015 Business Update</h2>
    <div class="audio-clip-description"><p>…</p></div>
  </div>
  <div class="audio-clip-player" role="group" aria-label="TCS Q4 FY2015 Business Update">
    <audio preload="metadata" src="…"></audio>
    <button class="audio-clip-play button icon-button primary" aria-label="Play audio">…</button>
    <div class="audio-clip-controls">
      <button class="audio-clip-control audio-clip-back …" aria-label="Back 20 seconds"><span class="audio-clip-skip-seconds" aria-hidden="true">20</span></button>
      <button class="audio-clip-control audio-clip-forward …" aria-label="Forward 20 seconds">…</button>
      <span class="audio-clip-divider"></span>
      <button class="audio-clip-control audio-clip-mute …" aria-label="Mute" aria-pressed="false"></button>
    </div>
    <div class="audio-clip-wave" style="--audio-clip-progress: 16.690%">
      <div class="audio-clip-bars" aria-hidden="true"><span class="audio-clip-bar" style="--bar-height: 0.352"></span>…</div>
      <div class="audio-clip-bars audio-clip-bars-played" aria-hidden="true">…the same bars, white, cut at --audio-clip-progress…</div>
      <input class="audio-clip-seek" type="range" aria-label="Audio position">
    </div>
    <p class="audio-clip-time">0:00 / 1:35</p>
    <div class="audio-clip-actions">
      <span class="audio-clip-divider"></span>
      <a class="audio-clip-download button icon-button tertiary" href="…" download="…" data-cmp-interaction="download" aria-label="Download audio"></a>
      <span class="audio-clip-share" aria-hidden="true"></span>
    </div>
    <p class="audio-clip-status" role="status"></p>
  </div>
  <div class="audio-clip-tabs">
    <div class="audio-clip-tablist" role="tablist">
      <button class="audio-clip-tab" role="tab" aria-selected="true" aria-controls="…">Transcript</button>
    </div>
    <div class="audio-clip-panel" role="tabpanel">…</div>
  </div>
</div>
```

## Extending the Block

- Share: once the design team confirms the action, turn `.audio-clip-share` into a button (or link) through the button decorators and add its placeholder.
- A playback speed: a button in `.audio-clip-controls` setting `audio.playbackRate`, with a placeholder label.
- Another Select audio option: put the file in `blocks/audio-clip/media/`, add it to `PRESET_AUDIO` in `audio-clip-data.js` (`audio-2`: the file name and its length in seconds) and an option to the `audioPreset` field (`_audio-clip.json`, "Audio 2"), then `npm run build:json`; the test checks that every option has its file.
- Other skip options: `SKIP_OPTIONS` in `audio-clip-data.js` and the `skip` field's options, with the test.

## For Site Administrators

- Publish the audio files in AEM Assets with the pages (files other than images are served only once published).
- Placeholders (optional, English fallbacks in the code): `audioPlay`, `audioPause`, `audioBack`, `audioForward`, `audioMute`, `audioSeek`, `audioPosition`, `audioDownload`, `audioUnavailable`, `audioTab`, `audioPlayer`, `audioMissing`; the `{seconds}`, `{current}`, `{total}` and `{n}` parts are filled in by the code.

## For Architects

- A new block (decision log KB-D-121, Proposed): the native `<audio>` element with custom controls, no dependency and no audio analysis (the waveform is the design's bars). The transcript is authored text; speech-to-text, transcript sync and a speed control are not implemented; Share is static until the design team confirms it.

## For QA and Support Teams

| # | Check | Expected |
|---|---|---|
| 1 | Play, then Pause | The audio plays and stops; the label and icon switch between Play audio and Pause audio |
| 2 | Forward and Back (Skip seconds 20) | The time moves 20 seconds, never before 0:00 or past the end |
| 3 | Mute | The sound stops, the icon dims, `aria-pressed="true"`; Mute again restores it |
| 4 | Click the middle of the waveform; Tab to it and press End | The time jumps to about half / the end; the waveform is white up to that point |
| 5 | Download | The browser saves the audio file under its own name |
| 6 | Share | Nothing happens; not in the tab order |
| 7 | Two Audio Clips: play one, then the other | The first pauses |
| 8 | An unpublished or missing audio file | "Audio unavailable", controls disabled |
| 9 | Tabs with the arrow keys | The next / previous tab opens and takes the focus |
| 10 | 375px, 768px and 1440px | Three rows / one row 93px / one row 193px, no horizontal scroll |
| 11 | Select audio Audio 1 (with or without an Audio file) | The player plays and downloads `tcs-webcast-mar05-2015.mp3` |

## Troubleshooting

| Symptom | Cause |
|---|---|
| "Audio unavailable" | The audio file isn't published in AEM Assets, was moved, or the browser can't play its format |
| The time shows "–" for the length | The file's length isn't known yet (slow network) or the server streams it without its length (e.g. through the AEM author). Select audio files show their stored length (`PRESET_AUDIO`); for an Audio file from AEM Assets, check the published page |
| No player in Universal Editor | No Audio file chosen (the block shows a hint) |
| The heading is H2 though another level was chosen | The page wasn't republished after the change |

## Performance Considerations

Only the audio file's metadata is loaded before Play (`preload="metadata"`); the waveform is 62 spans, no image or request; no layout reads while decorating, no dependencies.

## Security and Privacy

The audio URL is checked with `isSafeUrl`; the text is set with `textContent`. Nothing personal goes to the data layer.

## Known Limitations

- Share has no action yet (pending the design team).
- The design's Back arrow above the block, a playback speed control, automatic transcripts and transcript sync are not implemented.
- The waveform doesn't show the audio's loudness.
- The Select audio files count towards Code Sync's 10 MB per branch (Audio 1: 3.3 MB, 27 minutes).
- An Audio Clip in a tab of a Tabs Container keeps playing when the tab is closed (`utils/media.js` `pauseMedia` pauses only videos).
- Screenshots of the block on AEM and of its dialog: Not recorded (no author access when it was built).

## Related Documentation

- [Video](../video/README.md)
- [decorators/README.md](../../decorators/README.md) (button and editor item decorators), [utils/README.md](../../utils/README.md) (`readProperties`, `itemRows`, `getPlaceholders`)

<!-- BEGIN GENERATED: usage (npm run build:docs) -->

No block library or curated design page using this block was recorded in the library snapshot.

Project-wide standards: [knowledge base](../../docs/handover/knowledge-base/README.md) ([block governance](../../docs/handover/knowledge-base/blocks.md)).

<!-- END GENERATED: usage -->

## Change History

| Date | Change |
|---|---|
| 22 December 2026 | Media queries on the D2 width ranges (KB-D-125, Proposed): mobile below 600px, tablet 600-1199px, desktop from 1200px (they were 640 / 1024px); branch feature/d2design |
| 22 December 2026 | Created from the Figma "Audio Clip" (13561:42527); KB-D-121 Proposed; branch feature/sravan |
| 22 December 2026 | Select audio (`audioPreset`: None, Audio 1): the site's own audio files in `blocks/audio-clip/media/` while the DAM has none; it wins over the Audio file, which is no longer required; branch feature/sravan |
| 22 December 2026 | Matched to the Figma sizes and spacing at 1440 / 768 / 402 (title 40px / 56px medium, tablet and mobile controls and time at the design's sizes, tabs and tab content 16px, 1px tab underlines); Play / Pause without hover; the waveform's white fill follows the time continuously (it filled a bar per 1/62 of the clip: 26 seconds a bar for a 27-minute clip); the total time also from `durationchange`; branch feature/sravan |
| 22 December 2026 | The player row never wraps (Download and Share went to a second line below 1440px): fluid gaps and a shrinking waveform from 641px; the total time from the Select audio file's stored length when the stream doesn't give the browser its length; branch feature/sravan |
| 22 December 2026 | Validated against the Figma frames at 1440, 768 and 402px (every item's size and position in the player, the gaps, the typography): tabs 27px high (the underline inside the bottom padding), mobile Download and Share at the right edge, 18.3px between the mobile waveform and the Play row; branch feature/sravan |
