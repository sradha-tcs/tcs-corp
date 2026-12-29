/// <reference types="@fastly/js-compute" />

// Pages of the site, with the weather written into their HTML for crawlers that don't run
// JavaScript (most AI crawlers).
//
// The CDN sends the page requests to this edge function (config/cdn.yaml origin selector);
// it fetches the page from the site (the config store value SITE_ORIGIN, e.g. the site's
// https://main--<repo>--<owner>.aem.live), and for each Edge Function Weather API block with a
// City (at most 3 per page) adds a summary row with the current weather and the forecast
// (src/page-html.js, src/weather-text.js). On such a page it also sets <html lang>, makes a
// block's plain-text Description a paragraph and adds schema.org WebPage JSON-LD (the page's
// name, description, address, language, date and place, the weather summary as its abstract).
// Any other answer (scripts, styles, images, JSON, errors, pages without the block) is passed
// on unchanged.
//
// A weather request that fails or takes longer than 1.5 seconds leaves the block as it is:
// the page is never held back or broken by the weather.

import { ConfigStore } from "fastly:config-store";
import { getWeather } from "./weather.js";
import {
  pageLanguage, weatherBlocks, weatherJsonLd, withDescriptionParagraphs, withJsonLd, withLang, withSummaries,
} from "./page-html.js";
import { weatherSummary } from "./weather-text.js";

const WEATHER_TIMEOUT_MS = 1500;
// CDN cache of a page with the weather in it: 5 minutes, as the weather (src/weather.js)
const PAGE_TTL = 300;

/** the site the pages come from (SITE_ORIGIN: https://host, no path), or "" when not set */
export function siteOrigin() {
  try {
    const value = (new ConfigStore("config_default").get("SITE_ORIGIN") || "").trim();
    return /^https:\/\/[a-z0-9.-]+$/i.test(value) ? value : "";
  } catch (e) {
    return "";
  }
}

const round = (value) => (Number.isFinite(value) ? Math.round(value * 100) / 100 : undefined);

const timeout = (ms) => new Promise((resolve) => { setTimeout(() => resolve(null), ms); });

/**
 * The weather of one block: its summary and place, or { text: "" } (no weather, an error or
 * too slow).
 */
async function weatherOf(block) {
  const options = { city: block.city, imperial: block.units === "imperial", days: block.days };
  const result = await Promise.race([getWeather(options), timeout(WEATHER_TIMEOUT_MS)]);
  const weather = result?.weather;
  if (!weather) return { text: "" };
  return {
    text: weatherSummary(weather, options),
    // the forecast's grid point, rounded to 2 decimals (about 1 km)
    place: weather.location?.name ? {
      ...weather.location, latitude: round(weather.latitude), longitude: round(weather.longitude),
    } : null,
  };
}

/**
 * The site's headers for a body sent decompressed (fetch decompresses the site's gzip):
 * without its encoding and length; for a changed page also without its validator and with
 * the weather's cache time.
 */
function plainHeaders(upstream, { changed = false } = {}) {
  const headers = new Headers(upstream.headers);
  ["Content-Encoding", "Content-Length", ...(changed ? ["ETag"] : [])].forEach((name) => headers.delete(name));
  if (changed) headers.set("Cache-Control", `public, max-age=${PAGE_TTL}`);
  return headers;
}

/**
 * GET of a site page through the edge function.
 * @param {Request} request
 * @param {string} site siteOrigin()
 */
async function pageHandler(request, site) {
  const url = new URL(request.url);
  const headers = new Headers({
    Accept: request.headers.get("Accept") || "*/*",
    // the site compresses its answers even when asked not to: gzip only, which fetch
    // decompresses (fastly.decompressGzip), so the page can be read and changed
    "Accept-Encoding": "gzip",
  });
  const language = request.headers.get("Accept-Language");
  if (language) headers.set("Accept-Language", language);
  const upstream = await fetch(`${site}${url.pathname}${url.search}`, {
    headers,
    fastly: { decompressGzip: true },
  });
  const type = upstream.headers.get("Content-Type") || "";
  if (upstream.status !== 200 || !type.includes("text/html")) {
    return new Response(upstream.body, {
      status: upstream.status, statusText: upstream.statusText, headers: plainHeaders(upstream),
    });
  }

  const original = await upstream.text();
  if (!weatherBlocks(original).length) {
    return new Response(original, { status: 200, headers: plainHeaders(upstream) });
  }

  // the Description as a paragraph first (it moves the blocks' rows), then the summaries
  const html = withDescriptionParagraphs(original);
  const blocks = weatherBlocks(html);
  const results = await Promise.all(blocks.map(weatherOf));
  const lang = pageLanguage(html, url.pathname);
  const first = results.findIndex(({ text }) => text);
  const page = withJsonLd(
    withLang(withSummaries(html, blocks.map(({ at }, i) => ({ at, text: results[i].text }))), lang),
    weatherJsonLd(html, {
      lang,
      place: results[first]?.place,
      summary: results[first]?.text,
      description: blocks[Math.max(first, 0)].description,
    }),
  );
  console.log(`page: ${url.pathname}, ${results.filter(({ text }) => text).length} of ${blocks.length} weather block(s) written`);
  return new Response(page, { status: 200, headers: plainHeaders(upstream, { changed: true }) });
}

export { pageHandler };
