# Edge function files for the Edge Function Weather API block

Updated files for the local AEM Edge Functions boilerplate project (Fastly Compute,
`aio aem edge-functions serve` at `http://127.0.0.1:7676`). They are not part of the site:
copy them into the edge function project.

| File here | Put it at (edge function project) | Action |
|---|---|---|
| `src/index.js` | `src/index.js` | Replace: routes `GET /weather`; CORS: any origin when run locally (`aio aem edge-functions serve`), deployed only the allowed origins; form POST and health check unchanged |
| `src/weather.js` | `src/weather.js` | Replace: `latitude` / `longitude`, `city` or IP location; `units`, `days`; JSON in the Open-Meteo format with `location` |
| `fastly.toml` | `fastly.toml` | Replace (or add the two marked additions): the `open-meteo-geocoding` backend and `ALLOWED_ORIGINS` |

Keep `src/lib/config.js`, `src/lib/response.js` and `src/lib/log.js` as they are.

Then restart `aio aem edge-functions serve`, open `http://127.0.0.1:7676/weather?city=Mumbai`, and
set the block's Edge function URL to `http://127.0.0.1:7676/weather`. Contract and connection
steps: `blocks/edge-function-weather-api/README.md` (For Developers).

Tested with Node and stand-ins for the Fastly modules, not in Viceroy (`serve`) itself.
