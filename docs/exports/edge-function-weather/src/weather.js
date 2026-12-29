/*
Copyright 2025 Adobe. All rights reserved.
This file is licensed to you under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License. You may obtain a copy
of the License at http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software distributed under
the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
OF ANY KIND, either express or implied. See the License for the specific language
governing permissions and limitations under the License.
*/
// Open-Meteo.com API data are offered under Attribution 4.0 International (CC BY 4.0) license.
// Please see https://open-meteo.com/en/licence for more information.

/// <reference types="@fastly/js-compute" />

// GET /weather for the site's Edge Function Weather API block
// (blocks/edge-function-weather-api in the tcs-corp repository).
//
// Query parameters (all optional):
//   latitude, longitude  the visitor's position (the block rounds it to 2 decimals)
//   city                 a city name, used when there is no position (e.g. Mumbai)
//   units                metric (default: °C, km/h) or imperial (°F, mph)
//   days                 forecast days, 0 to 7 (default 3; 0: current weather only)
//   ip                   set by the CDN rule in config/cdn.yaml (the client IP)
// Without a position or a city, the visitor's IP location is used (as in the boilerplate).
//
// Answer: JSON in the Open-Meteo forecast format ({ current, daily, ... }) with
// { location: { name, country } }, or { error } with status 400 / 404 / 502.

import { getGeolocationForIpAddress } from "fastly:geolocation";
import { CacheOverride } from "fastly:cache-override";

const FORECAST_API = "https://api.open-meteo.com/v1/forecast";
const GEOCODING_API = "https://geocoding-api.open-meteo.com/v1/search";
const CURRENT = "temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,is_day";
const DAILY = "weather_code,temperature_2m_max,temperature_2m_min";
const DEFAULT_DAYS = 3;
const MAX_DAYS = 7;

// Edge function fetch cache (inner): forecasts 5 minutes, a city's coordinates 1 day
const FORECAST_TTL = 300;
const GEOCODING_TTL = 86400;

const json = (body, status, headers) => new Response(JSON.stringify(body), {
  status,
  headers: {
    "Content-Type": "application/json",
    // CDN cache (outer): 5 minutes; errors are not cached
    "Cache-Control": status === 200 ? "public, max-age=300" : "no-store",
    ...headers,
  },
});

/** a coordinate in range, rounded to 2 decimals (about 1 km), or null */
function coordinate(value, max) {
  if (value === null || value === "") return null;
  const number = Number(value);
  if (!Number.isFinite(number) || Math.abs(number) > max) return null;
  return Math.round(number * 100) / 100;
}

function daysOf(value) {
  if (value === null || value === "") return DEFAULT_DAYS;
  const days = Math.trunc(Number(value));
  return Number.isFinite(days) ? Math.min(Math.max(days, 0), MAX_DAYS) : DEFAULT_DAYS;
}

async function getJson(url, ttl) {
  const response = await fetch(url, { cacheOverride: new CacheOverride({ ttl }) });
  if (response.status !== 200) throw new Error(`${url} answered ${response.status}`);
  return response.json();
}

/** the first match of a city name: { latitude, longitude, name, country } or null */
async function findCity(city) {
  const url = `${GEOCODING_API}?count=1&language=en&format=json&name=${encodeURIComponent(city)}`;
  const place = (await getJson(url, GEOCODING_TTL)).results?.[0];
  if (!place || place.latitude === undefined || place.longitude === undefined) return null;
  return {
    latitude: place.latitude, longitude: place.longitude, name: place.name, country: place.country,
  };
}

/** the visitor's IP location (the CDN's `ip` parameter, else the client address) or null */
function ipLocation(req, client) {
  const ip = new URL(req.url).searchParams.get("ip") || client?.address;
  // Local `serve` (Viceroy) has stub geolocation only: 127.0.0.1 resolves to test data,
  // other addresses to null. Real geolocation works when deployed.
  const geo = ip ? getGeolocationForIpAddress(ip) : null;
  if (!geo || geo.latitude === undefined || geo.longitude === undefined) return null;
  return {
    latitude: geo.latitude, longitude: geo.longitude, name: geo.city, country: geo.country_name,
  };
}

/**
 * The weather for a position, a city or (neither given) the visitor's IP location.
 * Also used by src/page.js to write the weather into the page's HTML.
 * @param {{ latitude?: *, longitude?: *, city?: string, imperial?: boolean, days?: * }} options
 * @param {Request} [req] for the IP location
 * @param {object} [client] event.client, for the IP location
 * @returns {Promise<{ weather: object }|{ error: string, status: number }>} never rejects;
 *   `weather` is the Open-Meteo forecast with { location: { name, country } }
 */
async function getWeather(options, req, client) {
  const imperial = Boolean(options.imperial);
  const days = daysOf(options.days ?? null);
  const city = String(options.city || "").trim().slice(0, 100);

  let latitude = coordinate(options.latitude ?? null, 90);
  let longitude = coordinate(options.longitude ?? null, 180);
  let location = null;

  try {
    if (latitude === null || longitude === null) {
      const place = city ? await findCity(city) : (req && ipLocation(req, client));
      if (!place) {
        return city
          ? { error: `City not found: ${city}`, status: 404 }
          : { error: "Could not determine a location: send latitude / longitude or city", status: 400 };
      }
      latitude = coordinate(place.latitude, 90);
      longitude = coordinate(place.longitude, 180);
      location = place.name ? { name: place.name, country: place.country || "" } : null;
    }

    const params = new URLSearchParams({
      latitude: String(latitude),
      longitude: String(longitude),
      current: CURRENT,
      forecast_days: String(days || 1),
      timezone: "auto",
      temperature_unit: imperial ? "fahrenheit" : "celsius",
      wind_speed_unit: imperial ? "mph" : "kmh",
    });
    if (days) params.set("daily", DAILY);

    const forecast = await getJson(`${FORECAST_API}?${params}`, FORECAST_TTL);
    console.log(`weather: ${latitude},${longitude} (${location?.name || "position"}), ${days} days, ${imperial ? "imperial" : "metric"}`);
    return { weather: { ...forecast, location } };
  } catch (e) {
    console.error("weather: Open-Meteo request failed", e);
    return { error: "Error fetching weather data", status: 502 };
  }
}

/**
 * GET /weather
 * @param {Request} req
 * @param {object} client event.client
 * @param {object} [headers] headers added to every answer (CORS from index.js)
 */
async function weatherHandler(req, client, headers = {}) {
  const query = new URL(req.url).searchParams;
  const result = await getWeather({
    latitude: query.get("latitude"),
    longitude: query.get("longitude"),
    city: query.get("city"),
    imperial: query.get("units") === "imperial",
    days: query.get("days"),
  }, req, client);
  return result.weather
    ? json(result.weather, 200, headers)
    : json({ error: result.error }, result.status, headers);
}

export { getWeather, weatherHandler };
