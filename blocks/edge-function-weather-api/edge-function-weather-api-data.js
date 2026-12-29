/*
 * Edge Function Weather API (blocks/edge-function-weather-api): the pure part, unit tested
 * (test/edge-function-weather-api). Builds the weather requests and reads their answers:
 * - with an Edge function URL: one request to the edge function (latitude / longitude, or the
 *   city), which answers in the Open-Meteo forecast format (README: Edge function contract);
 * - without one: the free Open-Meteo APIs (no key), the city's coordinates from its geocoding
 *   API, then the forecast.
 * The visitor's coordinates are rounded to 2 decimals (about 1 km) before they are sent.
 */

/** Open-Meteo forecast API (no key; https://open-meteo.com) */
export const OPEN_METEO_FORECAST = 'https://api.open-meteo.com/v1/forecast';

/** Open-Meteo geocoding API: a city's coordinates */
export const OPEN_METEO_GEOCODING = 'https://geocoding-api.open-meteo.com/v1/search';

/** Units: Metric (°C, km/h, the default) or Imperial (°F, mph) */
export const UNITS = {
  metric: {
    temperature: 'celsius', wind: 'kmh', temperatureSymbol: '°C', windSymbol: 'km/h',
  },
  imperial: {
    temperature: 'fahrenheit', wind: 'mph', temperatureSymbol: '°F', windSymbol: 'mph',
  },
};

/** Forecast days (0: current weather only); 3 by default */
export const FORECAST_DAYS = [0, 3, 5, 7];
export const DEFAULT_FORECAST_DAYS = 3;

/** the variables asked for (Open-Meteo names) */
const CURRENT = ['temperature_2m', 'apparent_temperature', 'relative_humidity_2m', 'weather_code', 'wind_speed_10m', 'is_day'];
const DAILY = ['weather_code', 'temperature_2m_max', 'temperature_2m_min'];

/**
 * WMO weather codes (Open-Meteo weather_code) as conditions: a placeholder key, its English
 * text and a decorative icon (icons/<name>.svg, drawn in the text colour).
 */
const CONDITIONS = [
  {
    codes: [0], key: 'weatherClearSky', text: 'Clear sky', icon: 'weather-sun', night: 'weather-moon',
  },
  {
    codes: [1], key: 'weatherMainlyClear', text: 'Mainly clear', icon: 'weather-partly-cloudy', night: 'weather-moon',
  },
  {
    codes: [2], key: 'weatherPartlyCloudy', text: 'Partly cloudy', icon: 'weather-partly-cloudy',
  },
  {
    codes: [3], key: 'weatherOvercast', text: 'Overcast', icon: 'weather-cloud',
  },
  {
    codes: [45, 48], key: 'weatherFog', text: 'Fog', icon: 'weather-fog',
  },
  {
    codes: [51, 53, 55], key: 'weatherDrizzle', text: 'Drizzle', icon: 'weather-rain',
  },
  {
    codes: [56, 57], key: 'weatherFreezingDrizzle', text: 'Freezing drizzle', icon: 'weather-rain',
  },
  {
    codes: [61, 63, 65], key: 'weatherRain', text: 'Rain', icon: 'weather-rain',
  },
  {
    codes: [66, 67], key: 'weatherFreezingRain', text: 'Freezing rain', icon: 'weather-rain',
  },
  {
    codes: [71, 73, 75, 77], key: 'weatherSnow', text: 'Snow', icon: 'weather-snow',
  },
  {
    codes: [80, 81, 82], key: 'weatherRainShowers', text: 'Rain showers', icon: 'weather-rain',
  },
  {
    codes: [85, 86], key: 'weatherSnowShowers', text: 'Snow showers', icon: 'weather-snow',
  },
  {
    codes: [95], key: 'weatherThunderstorm', text: 'Thunderstorm', icon: 'weather-thunderstorm',
  },
  {
    codes: [96, 99], key: 'weatherThunderstormHail', text: 'Thunderstorm with hail', icon: 'weather-thunderstorm',
  },
];
const UNKNOWN = { key: 'weatherUnknown', text: 'Weather', icon: 'weather-thermometer' };

/** the Units option: metric (default) or imperial */
export function unitsOf(value) {
  const units = String(value || '').trim().toLowerCase();
  return UNITS[units] ? units : 'metric';
}

/** the Forecast days option: 0, 3 (default), 5 or 7 */
export function forecastDaysOf(value) {
  const text = String(value ?? '').trim();
  const days = Number(text);
  return text !== '' && FORECAST_DAYS.includes(days) ? days : DEFAULT_FORECAST_DAYS;
}

/** the hosts of an edge function running on the developer's own machine */
export const LOCAL_HOSTS = ['localhost', '127.0.0.1', '[::1]'];

/**
 * The authored Edge function URL, when usable: an https URL, a path on the site (/...), or an
 * http URL on the developer's own machine (localhost, 127.0.0.1, [::1]: an edge function run
 * locally, e.g. http://127.0.0.1:7676/weather). Anything else (other http, javascript:, //host)
 * is ignored, so Open-Meteo is used.
 * @param {string} value
 * @returns {string} the URL, or '' (use Open-Meteo)
 */
export function endpointOf(value) {
  const url = String(value || '').trim();
  if (!url) return '';
  if (url.startsWith('/') && !url.startsWith('//')) return url;
  try {
    const { protocol, hostname } = new URL(url);
    if (protocol === 'https:') return url;
    return protocol === 'http:' && LOCAL_HOSTS.includes(hostname) ? url : '';
  } catch {
    return '';
  }
}

/** a coordinate rounded to 2 decimals (about 1 km), or null */
export function roundCoordinate(value) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.round(number * 100) / 100 : null;
}

/** whether latitude / longitude are coordinates */
export function isPosition(position) {
  const latitude = Number(position?.latitude);
  const longitude = Number(position?.longitude);
  return Number.isFinite(latitude) && Number.isFinite(longitude)
    && Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180;
}

/** a URL (absolute or a site path) with query parameters added */
function withParams(url, params) {
  const query = new URLSearchParams(Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== null && value !== ''));
  return `${url}${url.includes('?') ? '&' : '?'}${query}`;
}

/**
 * The request to the edge function: latitude / longitude (rounded) when known, else the city;
 * units (metric | imperial) and days.
 * @param {string} endpoint
 * @param {{ position?: {latitude, longitude}, city?: string, units?: string, days?: number }} q
 */
export function edgeFunctionUrl(endpoint, {
  position, city, units, days,
} = {}) {
  const located = isPosition(position);
  return withParams(endpoint, {
    latitude: located ? roundCoordinate(position.latitude) : '',
    longitude: located ? roundCoordinate(position.longitude) : '',
    city: located ? '' : String(city || '').trim(),
    units: unitsOf(units),
    days: forecastDaysOf(days),
  });
}

/** the Open-Meteo geocoding request for a city (its first match) */
export function geocodingUrl(city, language = 'en') {
  return withParams(OPEN_METEO_GEOCODING, {
    name: String(city || '').trim(),
    count: 1,
    language: String(language || 'en').slice(0, 2).toLowerCase(),
    format: 'json',
  });
}

/** the Open-Meteo forecast request for a position */
export function forecastUrl({ position, units, days } = {}) {
  const unit = UNITS[unitsOf(units)];
  const forecast = forecastDaysOf(days);
  return withParams(OPEN_METEO_FORECAST, {
    latitude: roundCoordinate(position?.latitude),
    longitude: roundCoordinate(position?.longitude),
    current: CURRENT.join(','),
    daily: forecast ? DAILY.join(',') : '',
    forecast_days: forecast || 1,
    timezone: 'auto',
    temperature_unit: unit.temperature,
    wind_speed_unit: unit.wind,
  });
}

/** the first place of an Open-Meteo geocoding answer: name, country and position, or null */
export function placeOf(json) {
  const place = json?.results?.[0];
  if (!place || !isPosition(place)) return null;
  return {
    name: String(place.name || '').trim(),
    country: String(place.country || '').trim(),
    latitude: Number(place.latitude),
    longitude: Number(place.longitude),
  };
}

const numberOr = (value, fallback = null) => {
  const number = Number(value);
  return value !== null && value !== '' && Number.isFinite(number) ? number : fallback;
};

/**
 * Reads a forecast answer (Open-Meteo format, also from the edge function).
 * @param {object} json
 * @param {number} [days] the forecast days to keep
 * @returns {{ current: object, daily: object[], location: object|null }|null} null when the
 *   answer has no current temperature
 */
export function parseForecast(json, days = DEFAULT_FORECAST_DAYS) {
  const current = json?.current;
  const temperature = numberOr(current?.temperature_2m);
  if (temperature === null) return null;
  const daily = json.daily || {};
  const dates = Array.isArray(daily.time) ? daily.time : [];
  const location = json.location && typeof json.location === 'object' ? {
    name: String(json.location.name || '').trim(),
    country: String(json.location.country || '').trim(),
  } : null;
  return {
    current: {
      temperature,
      feelsLike: numberOr(current.apparent_temperature),
      humidity: numberOr(current.relative_humidity_2m),
      wind: numberOr(current.wind_speed_10m),
      code: numberOr(current.weather_code, -1),
      isDay: numberOr(current.is_day, 1) !== 0,
    },
    daily: dates.slice(0, forecastDaysOf(days)).map((date, i) => ({
      date: String(date),
      code: numberOr(daily.weather_code?.[i], -1),
      max: numberOr(daily.temperature_2m_max?.[i]),
      min: numberOr(daily.temperature_2m_min?.[i]),
    })).filter((day) => /^\d{4}-\d{2}-\d{2}$/.test(day.date)),
    location: location?.name ? location : null,
  };
}

/**
 * The condition of a WMO weather code: placeholder key, English text and icon name
 * (icons/<name>.svg; the moon for a clear night).
 * @param {number} code
 * @param {boolean} [isDay]
 */
export function conditionOf(code, isDay = true) {
  const found = CONDITIONS.find(({ codes }) => codes.includes(Number(code))) || UNKNOWN;
  return {
    key: found.key,
    text: found.text,
    icon: !isDay && found.night ? found.night : found.icon,
  };
}

/** a temperature as a whole number (−0 shown as 0), or '' */
export function formatTemperature(value) {
  const number = numberOr(value);
  if (number === null) return '';
  return String(Math.round(number) || 0);
}

/** a place as "Name, Country" (the country left out when it is the name) */
export function placeLabel(place) {
  const name = String(place?.name || '').trim();
  const country = String(place?.country || '').trim();
  if (!name) return '';
  return country && country !== name ? `${name}, ${country}` : name;
}
