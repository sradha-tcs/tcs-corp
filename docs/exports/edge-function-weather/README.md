# Edge function files for the Edge Function Weather API block

Updated files for the local AEM Edge Functions boilerplate project (Fastly Compute,
`aio aem edge-functions serve` at `http://127.0.0.1:7676`). They are not part of the site:
copy them into the edge function project.

| File here | Put it at (edge function project) | Action |
|---|---|---|
| `src/index.js` | `src/index.js` | Replace: routes `GET /weather`; with `SITE_ORIGIN` set, every other `GET` (not `/`) to the site's pages (`src/page.js`); CORS: any origin when run locally (`aio aem edge-functions serve`), deployed only the allowed origins; form POST and health check unchanged |
| `src/weather.js` | `src/weather.js` | Replace: `latitude` / `longitude`, `city` or IP location; `units`, `days`; JSON in the Open-Meteo format with `location`; `getWeather` for `src/page.js` |
| `src/page.js` | `src/page.js` | New: fetches the site's page and writes the weather of its weather blocks into the HTML (for crawlers that don't run JavaScript); on such a page also `<html lang>`, the Description as a paragraph and schema.org WebPage JSON-LD; anything else passes unchanged |
| `src/page-html.js` | `src/page-html.js` | New: finds the weather blocks in the page's HTML and adds their `summary` row, `lang`, the Description paragraph and the JSON-LD |
| `src/weather-text.js` | `src/weather-text.js` | New: the weather as one English sentence |
| `fastly.toml` | `fastly.toml` | Replace (or add the marked additions): the `open-meteo-geocoding` and `site` backends, `ALLOWED_ORIGINS` and `SITE_ORIGIN` |

The whole flow (authoring, publishing, a visitor, Use my location, AI crawlers), the connectivity
between the author, the edge function and Open-Meteo, setup, security and troubleshooting:
`edge-function-weather-api-flow.html` (with `doc.css`) and `edge-function-weather-api-flow.pdf`.

Keep `src/lib/config.js`, `src/lib/response.js` and `src/lib/log.js` as they are.

Then restart `aio aem edge-functions serve` and:

- open `http://127.0.0.1:7676/weather?city=Mumbai` (the JSON the block reads), and set the
  block's Edge function URL to `http://127.0.0.1:7676/weather`;
- open `http://127.0.0.1:7676/language-master/en/weather-api-poc` (the page from `SITE_ORIGIN`,
  the feature preview): view the page source, the weather block starts with a `summary` row
  with the weather, `<html>` has `lang="en-US"` and the head a `<script type="application/ld+json">`
  (a WebPage about the place, the weather as its abstract). Leave `SITE_ORIGIN` empty to turn this off.

Deployed, the CDN sends the pages with the block to the edge function (a `config/cdn.yaml`
origin selector for their paths) and `SITE_ORIGIN` is the site's live host. Contract and
connection steps: `blocks/edge-function-weather-api/README.md` (For Developers).

Tested with Node and stand-ins for the Fastly modules (the page from the feature preview, the
weather from Open-Meteo), and by the user with `aio aem edge-functions serve` on 29 December 2026:
`http://127.0.0.1:7676/language-master/en/weather-api-poc` had the `summary` row in its source and
showed the live weather card (`fastly: { decompressGzip: true }`, the site sends gzip even when
asked for plain text, and the page's scripts and styles through the edge function work). The `lang`, Description paragraph and JSON-LD (added after that test) were tested with the
stand-ins only. Not yet tested deployed (CDN origin selector, `SITE_ORIGIN` the live host).
