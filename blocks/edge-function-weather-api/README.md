# Edge Function Weather API

The Edge Function Weather API block (`edge-function-weather-api`) shows the current weather and a short forecast. It shows the author's city first; with **Use my location**, it shows the weather at the visitor's location instead. The data comes only from an edge function whose URL the author sets: the block calls no weather API itself (the edge function calls Open-Meteo). It is a proof of concept (KB-D-128, Proposed).

| Attribute | Value |
| --------- | ----- |
| Technical name | `edge-function-weather-api` (model `edge-function-weather-api`; template name "Edge Function Weather API": its block class) |
| Display name | Edge Function Weather API |
| Block type | Independent, key-value (one row per property) |
| Status | Proof of concept |
| Parent / children | Added to a Section, a Columns Container column or a Tabs Container (filters `section` in `models/_section.json`, `columns-container`, `tabs`); no children |
| Owner / version / date | Owner: Not recorded; version: 0.1; date: 29 December 2026 |

## Overview

- **Business purpose:** a proof of concept for calling an edge function (an API at the CDN) from a block, with live weather as the example.
- **User experience:** the title, the place (e.g. "Mumbai, India", or "Your location"), the current temperature with an icon and the condition (e.g. Partly cloudy), Feels like, Humidity and Wind, then the forecast days (Today first) with their highs and lows; a **Use my location** button below.
- **Templates / page types:** any; e.g. office, event or travel pages.
- **Data source:** the edge function (Edge function URL), requested by the visitor's browser when the page opens; the edge function gets the data from Open-Meteo. Without an Edge function URL the block shows no weather.
- **Related blocks:** none.
- **When to use:** to try the edge function pattern, or show the weather at an office or event.
- **When not to use:** in production before the privacy review (see Security and Privacy), or where the weather must be exact or guaranteed (no service level).
- **Realistic use cases:** "Weather in Mumbai" on an office page; "Weather at the venue" on an event page.

## Visual Reference

<!-- BEGIN GENERATED: screenshots (npm run build:docs) -->

No handover screenshot of this block was identified.

Universal Editor dialogs (no screenshot exists yet; to be captured on AEM author):

```text
[Screenshot Placeholder]

File name:
edge-function-weather-api-dialog-content-desktop.png

Purpose:
The Content tab of the Edge Function Weather API properties in Universal Editor, with the fields of the table "Content tab — Edge Function Weather API" in Authorable Fields below.

Annotations:
A = Title
B = Heading level
C = Description
D = City
E = Edge function URL
```

```text
[Screenshot Placeholder]

File name:
edge-function-weather-api-dialog-display-desktop.png

Purpose:
The Display tab of the Edge Function Weather API properties in Universal Editor, with the fields of the table "Display tab — Edge Function Weather API" in Authorable Fields below.

Annotations:
A = Units
B = Forecast days
C = Offer the visitor's location
D = Fill the page
```

```text
[Screenshot Placeholder]

File name:
edge-function-weather-api-dialog-additional-desktop.png

Purpose:
The Additional tab of the Edge Function Weather API properties in Universal Editor, with the fields of the table "Additional tab — Edge Function Weather API" in Authorable Fields below.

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

<!-- END GENERATED: screenshots -->

No Figma design: the block uses the site's tokens (a card with the default border, 16px radius, 24px padding, 32px from 900px). Test page: `drafts/edge-function-weather-api.html`.

## For Content Authors

1. Add **Edge Function Weather API** to a section, a Columns Container column or a tab.
2. Content tab: the **Title** (optional) and its **Heading level**, the **City** (e.g. Mumbai), and the **Edge function URL** the development team gives you (required: without it the block shows no weather, in Universal Editor a hint).
3. Display tab: **Units** (Metric °C and km/h, or Imperial °F and mph), **Forecast days** (None, 3, 5, 7) and **Offer the visitor's location** (on by default).

Without a City the block shows only the Use my location button (or, with Offer the visitor's location off, a hint to add a City).

## Authorable Fields

<!-- BEGIN GENERATED: fields (npm run build:docs) -->

### Edge Function Weather API (`edge-function-weather-api`)

Model `edge-function-weather-api`; template name "Edge Function Weather API" (the block class AEM renders); key-value block (one row per property).

Stored on a new component (definition template): `headingLevel` = `"h2"`, `units` = `"metric"`, `forecastDays` = `"3"`, `visitorLocation` = `true`.

#### Content tab — Edge Function Weather API

| Field label | Property | Type | Required | Default | Allowed values | Author guidance | Example |
| ----------- | -------- | ---- | -------- | ------- | -------------- | --------------- | ------- |
| Title | `title` | text | No | — | — | Optional, e.g. Weather today. | — |
| Heading level | `headingLevel` | select | No | `h2` | H1 (`h1`), H2 (`h2`), H3 (`h3`), H4 (`h4`) | The heading level of the Title (one H1 per page). | — |
| Description | `description` | richtext | No | — | — | Optional, recommended: a sentence about the weather shown, e.g. Current weather and 3-day forecast for Hyderabad. It is part of the page's HTML, so search engines and AI tools read it (the live weather loads only in the browser), and it stays when the weather can't load. | — |
| City | `city` | text | No | — | — | The city whose weather is shown until the visitor shares their location, e.g. Mumbai (the edge function finds it). Empty: only the visitor's location (Use my location). | — |
| Edge function URL | `endpoint` | text | Yes | — | — | Required: the edge function that answers with the weather (the block's only data source): https://, a path on the site (e.g. /weather), or for a local test http://127.0.0.1:7676/weather (only on your own machine; see the block's README). Empty: no weather. | — |

#### Display tab — Edge Function Weather API

| Field label | Property | Type | Required | Default | Allowed values | Author guidance | Example |
| ----------- | -------- | ---- | -------- | ------- | -------------- | --------------- | ------- |
| Units | `units` | select | No | `metric` | Metric (°C, km/h) (`metric`), Imperial (°F, mph) (`imperial`) | — | — |
| Forecast days | `forecastDays` | select | No | `3` | None (current weather only) (`0`), 3 days (`3`), 5 days (`5`), 7 days (`7`) | The days shown under the current weather, today first. | — |
| Offer the visitor's location | `visitorLocation` | boolean | No | `true` | on / off | On: a Use my location button; the browser asks the visitor only when it is clicked. Off: always the City. | — |
| Fill the page | `classes_fullpage` | boolean | No | `false` | on / off | On: the navy card fills the whole window (below the header, edge to edge), e.g. on a page that shows only the weather. Off: as high as its content. Delivered as a block class. | — |

#### Additional tab — Edge Function Weather API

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

<!-- END GENERATED: fields -->

| Field | Name | Values | Notes |
|---|---|---|---|
| Title, Heading level | `title`, `headingLevel` | Text; H1 to H4 | Optional; H2 by default |
| City | `city` | Text | Sent to the edge function as `city` (it finds the place) |
| Edge function URL | `endpoint` | `https://…`, a site path (`/weather`), or `http://localhost…` / `http://127.0.0.1…` / `http://[::1]…` | The local http URLs are for an edge function run on your own machine (`aio aem edge-functions serve`, `http://127.0.0.1:7676`); any other http URL or `//host` is ignored (no weather). Required |
| Units | `units` | `metric`, `imperial` | Metric by default |
| Forecast days | `forecastDays` | `0`, `3`, `5`, `7` | 3 by default; today first |
| Offer the visitor's location | `visitorLocation` | On / off | On by default |

## Screenshot-Based Authoring Steps

### Authoring Step 1: Add the block and set the city

Add the block, open its properties and type the City. Screenshots of the dialog: Not recorded (no author access when the block was built).

### Values to Enter

Title "Weather in Mumbai", Description "Current weather and the 3-day forecast for Mumbai, India.", City "Mumbai", Edge function URL "/weather", Units Metric, Forecast days 3.

## Variations

### Units

Metric (°C, km/h) or Imperial (°F, mph); the request asks the source for these units (nothing is converted in the browser).

### Forecast days

None shows only the current weather; 3, 5 or 7 days add a row of day cards (they wrap on narrow screens).

### Visitor's location

On: the Use my location button. Off: always the City.

### Fill the page

On (class `fullpage`): the navy card fills the whole window below the header (the full window when the page hides its header), edge to edge without rounded corners, as the full-screen heroes (`min-height: calc(100dvh - var(--nav-height))`); a card with more content (e.g. 7 forecast days on mobile) grows. Off: as high as its content.

## Complete Authoring Example

| Field | Value |
|---|---|
| Title | Weather in Mumbai |
| Heading level | H2 |
| Description | Current weather and the 3-day forecast for Mumbai, India: temperature, feels like, humidity and wind. |
| City | Mumbai |
| Edge function URL | /weather |
| Units | Metric |
| Forecast days | 3 |
| Offer the visitor's location | On |

## Content and Asset Guidelines

- Use a city name the edge function can find (the reference edge function uses Open-Meteo geocoding: English names, its first match).
- Write a Description: the live weather loads only in the browser from the edge function, so the Description (with the Title) is the block's only text in the page's HTML that search engines and AI crawlers read; it also stays when the weather can't load. Name the place and what is shown, e.g. "Current weather and the 3-day forecast for Hyderabad".
- Type the City as it is written (Hyderabad); an all lower-case City is shown with capitals (hyderabad -> Hyderabad) until the edge function names the place.
- No images or icons to upload: the weather icons are SVG files in `icons/` (`weather-*.svg`, also `weather-humidity.svg` and `weather-wind.svg` for the details), drawn in the text colour (the sun of the current weather in the warning yellow, the detail icons in light blue).
- The card has its own dark theme (white text on navy) wherever it is placed; on a dark Section it stays the same.

## Accessibility

- The status line (loading, errors, location messages) is a `role="status"` live region.
- Each forecast day is read as one sentence ("Tuesday, 30 December, Rain, High 29°C, low 24°C"); its visible parts are hidden from assistive technology; the icons are decorative (`aria-hidden`).
- Use my location is a `<button>` (button decorator, Secondary); it is disabled while the position is read.
- The location is never asked for without a click: no permission prompt when the page opens.
- The forecast days are `<time datetime="YYYY-MM-DD">` elements.

## Data Layer and Analytics

The block is tracked by `decorators/data-layer-decorator.js` like every block; the button's clicks are recorded centrally. The visitor's position, the city and the weather aren't pushed to the data layer.

## Personalization

None. The visitor's location is used only to request the weather, in the browser.

## Responsive Behavior

- The card spans the full width of its section (a dark navy card with a blue glow, rounded corners); padding 1.5rem / 2rem on mobile, 2.5rem / 2rem from 600px, 3rem from 900px.
- Below 600px the details are one per line and the forecast days are full-width rows (day, icon, high and low); from 600px the details are two per row and the days are glass cards of equal width (at least 128px) that wrap.
- Below 900px the current weather and its details stack; from 900px they share a row (2rem apart, 6rem from 1200px).

## For Developers

<!-- BEGIN GENERATED: files (npm run build:docs) -->

```text
blocks/edge-function-weather-api/
├── README.md
├── _edge-function-weather-api.json
├── edge-function-weather-api-data.js
├── edge-function-weather-api.css
└── edge-function-weather-api.js
```

| Decorator/Utility | Purpose | Execution or dependency point |
| ----------------- | ------- | ----------------------------- |
| [`scripts/scripts.js`](../../scripts/scripts.js) | Page decoration (moveInstrumentation and shared page helpers) | `edge-function-weather-api.js`: { moveInstrumentation } |
| [`decorators/heading-decorator.js`](../../decorators/heading-decorator.js) | `buildHeading` (Title + Title Type), `HEADINGS` | `edge-function-weather-api.js`: { buildHeading } |
| [`decorators/button-decorator.js`](../../decorators/button-decorator.js) | `decorateButton` (option `newTabHint`: a link opening a new tab says so; option `leadingIcon`: a decorative 16px icon before the label, from `/icons/<name>-16.svg`; type `outline`: the pill outline CTA styled in `styles/ | `edge-function-weather-api.js`: { decorateButton, setButtonDisabled } |
| [`decorators/skeleton-decorator.js`](../../decorators/skeleton-decorator.js) | `renderWhenLoaded` (a block from data that may take time: directly within 150ms, else after a skeleton so its section is shown; removed on success and failure), `skeletonWhile` (a skeleton in a part that fills in by itse | `edge-function-weather-api.js`: { bone, renderWhenLoaded, skeletonElement } |
| [`utils/placeholders.js`](../../utils/placeholders.js) | `getPlaceholders`, `loadPlaceholders`, `fillPlaceholder` (UI text from the locale's placeholders, with English fallbacks) | `edge-function-weather-api.js`: { getPlaceholders } |
| [`utils/properties.js`](../../utils/properties.js) | `readProperties`, `textOf`, `isOn`, `isOnByDefault` (a toggle that defaults to on), `optionOf`, `normalizeKey`, `textSource` (key-value block properties) | `edge-function-weather-api.js`: { isOnByDefault, readProperties, textOf } |

<!-- END GENERATED: files -->

- `edge-function-weather-api.js` reads the properties (`readProperties`: `title`, `headinglevel`, `description`, `city`, `endpoint`, `units`, `forecastdays`, `visitorlocation`, and `summary`, the row the edge function writes into the page's HTML), builds the header, the body, the status line and the button, and loads the City's weather with `renderWhenLoaded` (a skeleton when it takes more than 150ms). When the visitor allowed the location before (`navigator.permissions`), the visitor's weather replaces the City's when it arrives.
- `edge-function-weather-api-data.js` (pure, unit tested in `test/edge-function-weather-api/edge-function-weather-api.test.mjs`): `endpointOf`, `unitsOf`, `forecastDaysOf`, `roundCoordinate`, `isPosition`, `edgeFunctionUrl`, `parseForecast`, `conditionOf` (WMO weather codes), `formatTemperature`, `cityLabel`, `placeLabel`.
- Requests time out after 8 seconds; every failure ends in a message, never an empty block.

### Edge function contract

The block sends `GET {Edge function URL}?latitude=19.08&longitude=72.88&units=metric&days=3` (the position rounded to 2 decimals), or `?city=Mumbai&units=metric&days=3` when it has no position. The edge function answers with JSON in the Open-Meteo forecast format, optionally with the place:

```json
{
  "location": { "name": "Mumbai", "country": "India" },
  "current": { "temperature_2m": 30.6, "apparent_temperature": 35.2, "relative_humidity_2m": 70, "weather_code": 2, "wind_speed_10m": 12.4, "is_day": 1 },
  "daily": { "time": ["2026-12-29"], "weather_code": [2], "temperature_2m_max": [31], "temperature_2m_min": [24] }
}
```

It must allow the site's origins (CORS) when it isn't on the site's own domain. The edge function isn't part of this repository. A short reference for a CDN worker that forwards to Open-Meteo (Cloudflare Workers syntax; not deployed, not tested); the AEM Edge Functions version for this site is in `docs/exports/edge-function-weather/` (`src/index.js`, `src/weather.js`, `fastly.toml`):

```js
export default {
  async fetch(request) {
    const q = new URL(request.url).searchParams;
    const imperial = q.get('units') === 'imperial';
    const days = Number(q.get('days')) || 0;
    let lat = q.get('latitude');
    let lon = q.get('longitude');
    let location;
    if (!lat || !lon) {
      const geo = await (await fetch(`https://geocoding-api.open-meteo.com/v1/search?count=1&name=${encodeURIComponent(q.get('city') || '')}`)).json();
      const place = geo.results?.[0];
      if (!place) return Response.json({ error: 'not found' }, { status: 404 });
      ({ latitude: lat, longitude: lon } = place);
      location = { name: place.name, country: place.country };
    }
    const api = new URL('https://api.open-meteo.com/v1/forecast');
    Object.entries({
      latitude: lat, longitude: lon, timezone: 'auto', forecast_days: days || 1,
      current: 'temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,is_day',
      temperature_unit: imperial ? 'fahrenheit' : 'celsius', wind_speed_unit: imperial ? 'mph' : 'kmh',
      ...(days ? { daily: 'weather_code,temperature_2m_max,temperature_2m_min' } : {}),
    }).forEach(([k, v]) => api.searchParams.set(k, v));
    const forecast = await (await fetch(api, { cf: { cacheTtl: 600 } })).json();
    return Response.json({ ...forecast, location }, {
      headers: { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'public, max-age=600' },
    });
  },
};
```

### Connecting the AEM Edge Functions boilerplate

The block works with an edge function built on Adobe's AEM Edge Functions boilerplate (Fastly Compute; `aio aem edge-functions serve` runs it at `http://127.0.0.1:7676`), once its `/weather` route follows the contract above and sends `Access-Control-Allow-Origin` for the page's origin (an `ALLOWED_ORIGINS` config value, kept in the edge function's own configuration, not in this repository).

| Where | Edge function URL | Needs |
|---|---|---|
| Local preview (`aem up`) and the local function | `http://127.0.0.1:7676/weather` | `http://localhost:3000` in `ALLOWED_ORIGINS` |
| Universal Editor and the local function | `http://127.0.0.1:7676/weather` | Only on the machine running the function; the author's origin in `ALLOWED_ORIGINS`; Chrome may ask to allow local network access. Other authors: an https tunnel URL |
| Deployed function | `/weather` on the production domain; `https://<production domain>/weather` on aem.page / aem.live and in Universal Editor | `edgeFunctions.yaml` and a `cdn.yaml` origin selector for `/weather`, the config pipeline, `aio aem edge-functions build` / `deploy`; the preview and author origins in `ALLOWED_ORIGINS`. Use the production domain, not the publish host (no program / environment ids in content or code) |

Locally the visitor's IP is `127.0.0.1`, so test with a City or with Use my location.

### The weather in the page's HTML (crawlers)

The block loads the weather in the browser, so crawlers that don't run JavaScript (most AI crawlers) never see it. The edge function can also serve the site's pages and write the weather into their HTML (`docs/exports/edge-function-weather/`: `src/page.js`, `src/page-html.js`, `src/weather-text.js`; KB-D-128):

1. The CDN sends the page requests to the edge function (a `cdn.yaml` origin selector for the pages with the block); the edge function fetches the page from the site (config value `SITE_ORIGIN`, e.g. `https://main--tcs-corp--sradha-tcs.aem.live`).
2. For each block with a City (at most 3 per page) it gets the weather (as `/weather` does) and adds a row at the start of the block: `<div><div>summary</div><div><p>Weather in Hyderabad, India at 15:00 (local time): 30°C, clear sky; feels like 31°C, humidity 43%, wind 7 km/h. Forecast: today, mainly clear, high 30°C, low 19°C; …</p></div></div>`. Scripts, styles, images, JSON, errors and pages without the block pass unchanged.
3. A page with the weather is cached 5 minutes (as `/weather`); a weather request that fails or takes longer than 1.5 seconds leaves the block as it is (the page is never held back).
4. On such a page it also sets `<html lang>` (the page's `language` metadata, else its locale; the site's JavaScript sets it only in the browser), makes a block's plain-text Description a paragraph (a one-paragraph rich text is delivered as bare text) and adds schema.org `WebPage` JSON-LD before `</head>` (name, description, address, language, date modified, `about` the place with its coordinates rounded to 2 decimals, the weather summary as `abstract`; not added when the page has JSON-LD already).
5. In the browser the block reads the row as `summary` and replaces its rows with the live weather card; when the live weather can't load, it shows the summary instead of "The weather isn't available right now".

Locally (`aio aem edge-functions serve` with `SITE_ORIGIN` set in `fastly.toml`), open `http://127.0.0.1:7676/language-master/en/weather-api-poc`: the page comes from the feature preview with the summary in its HTML (view the page source), and the block's Edge function URL (`http://127.0.0.1:7676/weather`) is on the same origin. The summary is English only, from the City's place (the visitor's location is never used for it).

Tested locally with `aio aem edge-functions serve` on 29 December 2026 (by the user: the summary row in the page source, the live card in the browser); not yet tested deployed.

```html
<div class="edge-function-weather-api block">
  <div class="edge-function-weather-api-header">
    <h2 class="edge-function-weather-api-title">Weather in Mumbai</h2>
    <p class="edge-function-weather-api-place">Mumbai, India</p>
  </div>
  <div class="edge-function-weather-api-body">
    <div class="edge-function-weather-api-now">
      <p class="edge-function-weather-api-main">…</p>
      <dl class="edge-function-weather-api-details">…</dl>
    </div>
    <ul class="edge-function-weather-api-forecast" aria-label="Forecast">…</ul>
  </div>
  <p class="edge-function-weather-api-status" role="status"></p>
  <div class="edge-function-weather-api-actions"><button type="button" class="button secondary">Use my location</button></div>
</div>
```

## Extending the Block

- Another weather source: put it behind the edge function and keep the contract; the block doesn't change.
- More values (e.g. precipitation): ask for the Open-Meteo variable in the edge function (`CURRENT` / `DAILY` in its `weather.js`), read it in `parseForecast` (`edge-function-weather-api-data.js`) and show it in `buildCurrent`; add a test.

## For Site Administrators

- UI text comes from the locale's placeholders, with English fallbacks: `weatherUseMyLocation`, `weatherLocating`, `weatherYourLocation`, `weatherFeelsLike`, `weatherHumidity`, `weatherWind`, `weatherForecast`, `weatherToday`, `weatherHighLow`, `weatherUnavailable`, `weatherPlaceNotFound`, `weatherLocationDenied`, `weatherLocationDeniedCity`, `weatherShareLocation`, `weatherNoCity`, `weatherNoEndpoint` (Universal Editor only), and the conditions (`weatherClearSky`, `weatherMainlyClear`, `weatherPartlyCloudy`, `weatherOvercast`, `weatherFog`, `weatherDrizzle`, `weatherFreezingDrizzle`, `weatherRain`, `weatherFreezingRain`, `weatherSnow`, `weatherRainShowers`, `weatherSnowShowers`, `weatherThunderstorm`, `weatherThunderstormHail`, `weatherUnknown`).
- Deploying the edge function (CDN, domain, caching, CORS) is outside this repository.

## For Architects

- The block calls a URL from the visitor's browser; the edge function is the place for a key, caching and another provider, so the block needs no change for them (KB-D-128).
- The browser calls only the edge function; Open-Meteo is called by the edge function. Its free tier is for non-commercial use (check its terms before production use).

## For QA and Support Teams

- City only: the weather of the City, the place as "City, Country".
- Use my location: the browser asks; allowed: "Your location" and its weather, the button goes away; refused: "Your location wasn't shared. Showing the weather for {city}." and the City's weather stays.
- An unknown City: "We couldn't find {city}."; no network or a failing edge function: "The weather isn't available right now. Please try again later."
- Units Imperial: °F and mph; Forecast days None: no day cards.
- Description: shown under the Title, also when the weather can't load; the page's HTML (`.plain.html`, or the page source) has its text.
- A page sent through the edge function (`SITE_ORIGIN` set): its source has a `summary` row with the City's weather in each block with a City; with JavaScript the block shows the live card; with the live weather unavailable, the summary (test page: the last example).
- Unit tests: `npm test` (`test/edge-function-weather-api`).

## Troubleshooting

- **"The weather isn't available right now"**: the edge function didn't answer within 8 seconds, answered with an error, or without `current.temperature_2m`; the browser console has a warning `edge-function-weather-api`. Check the Edge function URL and its CORS headers.
- **The Edge function URL is ignored**: it must start with `https://` or `/`, or be `http://localhost`, `http://127.0.0.1` or `http://[::1]` (a local edge function).
- **A local edge function doesn't answer in Universal Editor**: it runs only on the machine where it was started; allow the author's origin in its `ALLOWED_ORIGINS` and Chrome's local network access prompt; other authors need an https URL (a deployed function or a tunnel).
- **No Use my location button**: Offer the visitor's location is off, or the browser has no geolocation.

## Performance Considerations

- The weather loads after the block is decorated; a skeleton is shown only when it takes more than 150ms, so the section isn't held back. One request per location, to the edge function.
- No dependencies; the weather icons are small SVG files (`icons/weather-*.svg`, under 1 KB each) loaded as CSS masks.

## Security and Privacy

- The visitor's location is asked for only after a click, rounded to about 1 km before it is sent, and never stored, logged or put in the data layer; no reverse geocoding.
- The visitor's browser calls only the edge function (no third-party request from the page); the edge function calls Open-Meteo with the rounded position or the city. A privacy review of the edge function is needed before production use (KB-D-128).
- The Edge function URL must be https or a site path; http only on the developer's own machine (`localhost`, `127.0.0.1`, `[::1]`), for a local edge function. No key or token is in the code.

## Known Limitations

- Proof of concept: no Figma design, not reviewed for production.
- The edge function isn't in this repository (the reference above isn't deployed or tested).
- The place of the visitor's location is shown as "Your location" (no reverse geocoding).
- The reference edge function takes the first match of the City's name (Open-Meteo geocoding).
- Without an Edge function URL there is no weather (no fallback).
- Crawlers that don't run JavaScript see the live weather only on pages sent through the edge function (its summary row); otherwise they read the Title and the Description. The page's HTML also has the block's field names and values (key-value block rows), including the Edge function URL.

## Related Documentation

- [End-to-end flow and connectivity](../../docs/exports/edge-function-weather/edge-function-weather-api-flow.html) ([PDF](../../docs/exports/edge-function-weather/edge-function-weather-api-flow.pdf)): authoring, publishing, a visitor, Use my location, AI crawlers, how the author, the edge function and Open-Meteo connect, setup, security, troubleshooting
- [Open-Meteo API](https://open-meteo.com/en/docs), [Open-Meteo geocoding API](https://open-meteo.com/en/docs/geocoding-api)
- [decorators/README.md](../../decorators/README.md) (button, heading and skeleton decorators), [utils/README.md](../../utils/README.md) (`readProperties`, `getPlaceholders`)

<!-- BEGIN GENERATED: usage (npm run build:docs) -->

No block library or curated design page using this block was recorded in the library snapshot.

Project-wide standards: [knowledge base](../../docs/handover/knowledge-base/README.md) ([block governance](../../docs/handover/knowledge-base/blocks.md)).

<!-- END GENERATED: usage -->

## Change History

| Date | Change |
|---|---|
| 29 December 2026 | Created as a proof of concept (the user's name `edgeFunciton-weather-api` as a valid block name); KB-D-128 Proposed; branch feature/poc-weather |
| 29 December 2026 | Edge function URL also takes `http://localhost`, `http://127.0.0.1` and `http://[::1]` URLs, for an edge function run locally (AEM Edge Functions boilerplate, `http://127.0.0.1:7676/weather`); connection steps in For Developers; branch feature/poc-weather |
| 29 December 2026 | The edge function is the only data source: the block's direct Open-Meteo requests removed (Edge function URL required; without it no weather, a hint in Universal Editor); a 404 from the edge function shows "We couldn't find {city}."; branch feature/poc-weather |
| 29 December 2026 | Readable to crawlers: an optional rich text Description (Content tab), delivered in the page's HTML and shown under the Title; an all lower-case City shown with capitals; forecast days as `<time>` elements; branch feature/poc-weather |
| 29 December 2026 | The weather in the page's HTML for crawlers: the edge function can serve the site's pages and write a `summary` row with the City's weather into each block (`docs/exports/edge-function-weather/src/page.js`, `page-html.js`, `weather-text.js`, `SITE_ORIGIN`); the block shows the summary when the live weather can't load; branch feature/poc-weather |
| 29 December 2026 | The weather in the page's HTML tested with the local edge function server (`aio aem edge-functions serve`): summary row in the source, live card in the browser; branch feature/poc-weather |
| 29 December 2026 | Edge function: on pages with the block also `<html lang>`, the Description as a paragraph and schema.org WebPage JSON-LD (the place, the weather summary as abstract); branch feature/poc-weather |
| 29 December 2026 | Restyled to the user's mockup with the global tokens only (styles/styles.css): a full-width dark navy card with a blue glow, display-size title and temperature, the sun in the warning yellow, details with thermometer / humidity / wind icons (`icons/weather-humidity.svg`, `icons/weather-wind.svg`), glass forecast cards (rows on mobile), a glass Use my location button; branch feature/poc-weather |
| 29 December 2026 | Fill the page (Display tab, `classes_fullpage`): the card fills the window below the header, edge to edge; branch feature/poc-weather |
| 29 December 2026 | End-to-end flow and connectivity document (HTML and PDF, `docs/exports/edge-function-weather/`); branch feature/poc-weather |
| 29 December 2026 | Flow document shortened to 6 pages with a flow diagram (author, AEM, Edge Delivery, browser, edge function, Open-Meteo, AI crawlers); branch feature/poc-weather |
