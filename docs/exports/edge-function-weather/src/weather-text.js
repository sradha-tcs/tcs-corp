// The weather as one plain-English summary, written into the page's HTML by src/page.js so
// crawlers that don't run JavaScript (most AI crawlers) read it. Pure (no Fastly modules).
//
// e.g. "Weather in Hyderabad, India at 14:45 (local time): 30°C, mainly clear; feels like 31°C,
// humidity 43%, wind 11 km/h. Forecast: today, partly cloudy, high 30°C, low 20°C; Wednesday
// 30 December, mainly clear, high 32°C, low 21°C."
//
// The condition texts are those of the block (blocks/edge-function-weather-api/
// edge-function-weather-api-data.js CONDITIONS), so the HTML and the live card agree.

const CONDITIONS = [
  [[0], "clear sky"],
  [[1], "mainly clear"],
  [[2], "partly cloudy"],
  [[3], "overcast"],
  [[45, 48], "fog"],
  [[51, 53, 55], "drizzle"],
  [[56, 57], "freezing drizzle"],
  [[61, 63, 65], "rain"],
  [[66, 67], "freezing rain"],
  [[71, 73, 75, 77], "snow"],
  [[80, 81, 82], "rain showers"],
  [[85, 86], "snow showers"],
  [[95], "thunderstorm"],
  [[96, 99], "thunderstorm with hail"],
];

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August",
  "September", "October", "November", "December"];

const number = (value) => (typeof value === "number" && Number.isFinite(value) ? value : null);

/** the condition of a WMO weather code, in lower case, or "" */
export function conditionText(code) {
  const found = CONDITIONS.find(([codes]) => codes.includes(Number(code)));
  return found ? found[1] : "";
}

/** a temperature as a whole number with its unit, e.g. 31°C, or "" */
function degrees(value, imperial) {
  const n = number(value);
  return n === null ? "" : `${Math.round(n) || 0}°${imperial ? "F" : "C"}`;
}

/** "Wednesday 30 December" for 2026-12-30 (English, the date's own calendar day) */
function dayName(date) {
  const [y, m, d] = date.split("-").map(Number);
  const day = new Date(Date.UTC(y, m - 1, d));
  return `${WEEKDAYS[day.getUTCDay()]} ${d} ${MONTHS[m - 1]}`;
}

/** "Hyderabad, India" (the country left out when it is the name) */
function placeOf(location, city) {
  const name = String(location?.name || city || "").trim();
  const country = String(location?.country || "").trim();
  return country && country !== name ? `${name}, ${country}` : name;
}

/**
 * The summary of an edge function answer (the Open-Meteo forecast format with `location`).
 * @param {object} weather the /weather answer
 * @param {{ city?: string, imperial?: boolean, days?: number }} options
 * @returns {string} the summary, or "" without a current temperature
 */
export function weatherSummary(weather, { city = "", imperial = false, days = 3 } = {}) {
  const current = weather?.current;
  const temperature = degrees(current?.temperature_2m, imperial);
  if (!temperature) return "";

  const place = placeOf(weather.location, city);
  const time = /T(\d{2}:\d{2})/.exec(String(current.time || ""))?.[1];
  const intro = [
    place ? `Weather in ${place}` : "Weather",
    time ? ` at ${time} (local time)` : "",
  ].join("");

  const now = [temperature, conditionText(current.weather_code)].filter(Boolean).join(", ");
  const details = [
    degrees(current.apparent_temperature, imperial) && `feels like ${degrees(current.apparent_temperature, imperial)}`,
    number(current.relative_humidity_2m) !== null && `humidity ${Math.round(current.relative_humidity_2m)}%`,
    number(current.wind_speed_10m) !== null && `wind ${Math.round(current.wind_speed_10m)} ${imperial ? "mph" : "km/h"}`,
  ].filter(Boolean).join(", ");

  const daily = weather.daily || {};
  const dates = Array.isArray(daily.time) ? daily.time.slice(0, Math.max(0, days)) : [];
  const forecast = dates
    .filter((date) => /^\d{4}-\d{2}-\d{2}$/.test(String(date)))
    .map((date, i) => [
      i === 0 ? "today" : dayName(String(date)),
      conditionText(daily.weather_code?.[i]),
      degrees(daily.temperature_2m_max?.[i], imperial) && `high ${degrees(daily.temperature_2m_max[i], imperial)}`,
      degrees(daily.temperature_2m_min?.[i], imperial) && `low ${degrees(daily.temperature_2m_min[i], imperial)}`,
    ].filter(Boolean).join(", "))
    .join("; ");

  return [
    `${intro}: ${now}${details ? `; ${details}` : ""}.`,
    forecast ? ` Forecast: ${forecast}.` : "",
  ].join("");
}
