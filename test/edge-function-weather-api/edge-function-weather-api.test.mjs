/*
 * Edge Function Weather API (blocks/edge-function-weather-api): the requests to the edge
 * function and Open-Meteo, the answers, the conditions (edge-function-weather-api-data.js), and
 * the model: Content / Display / Additional tabs and the containers that offer the block.
 * npm test
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import {
  DEFAULT_FORECAST_DAYS, OPEN_METEO_FORECAST, OPEN_METEO_GEOCODING, conditionOf,
  edgeFunctionUrl, endpointOf, forecastDaysOf, forecastUrl, formatTemperature, geocodingUrl,
  isPosition, parseForecast, placeLabel, placeOf, roundCoordinate, unitsOf,
} from '../../blocks/edge-function-weather-api/edge-function-weather-api-data.js';

const root = new URL('../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const json = (path) => JSON.parse(read(path));
const model = json('blocks/edge-function-weather-api/_edge-function-weather-api.json');
const names = model.models[0].fields.map(({ name }) => name);
const paramsOf = (url) => Object.fromEntries(new URL(url, 'https://example.com').searchParams);

const ANSWER = {
  current: {
    temperature_2m: 30.6,
    apparent_temperature: 35.2,
    relative_humidity_2m: 70,
    weather_code: 2,
    wind_speed_10m: 12.4,
    is_day: 1,
  },
  daily: {
    time: ['2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01'],
    weather_code: [2, 61, 0, 3],
    temperature_2m_max: [31, 29.4, 30, 28],
    temperature_2m_min: [24, 23.6, 22, 21],
  },
};

describe('Edge Function Weather API options', () => {
  it('reads Units (Metric by default) and Forecast days (3 by default)', () => {
    assert.equal(unitsOf('imperial'), 'imperial');
    assert.equal(unitsOf(' Metric '), 'metric');
    assert.equal(unitsOf(''), 'metric');
    assert.equal(unitsOf('kelvin'), 'metric');
    assert.equal(forecastDaysOf('0'), 0);
    assert.equal(forecastDaysOf('7'), 7);
    assert.equal(forecastDaysOf(''), DEFAULT_FORECAST_DAYS);
    assert.equal(forecastDaysOf('4'), DEFAULT_FORECAST_DAYS);
  });

  it('takes an https Edge function URL or a site path, else Open-Meteo', () => {
    assert.equal(endpointOf(' https://weather.example.com/api '), 'https://weather.example.com/api');
    assert.equal(endpointOf('/api/weather'), '/api/weather');
    assert.equal(endpointOf('http://weather.example.com'), '');
    assert.equal(endpointOf('//weather.example.com'), '');
    assert.equal(endpointOf(['javascript', 'alert(1)'].join(':')), '');
    assert.equal(endpointOf('weather'), '');
    assert.equal(endpointOf(''), '');
  });

  it('takes an http URL only on the developer\'s own machine (a local edge function)', () => {
    assert.equal(endpointOf('http://127.0.0.1:7676/weather'), 'http://127.0.0.1:7676/weather');
    assert.equal(endpointOf('http://localhost:7676/weather'), 'http://localhost:7676/weather');
    assert.equal(endpointOf('http://[::1]:7676/weather'), 'http://[::1]:7676/weather');
    assert.equal(endpointOf('http://127.0.0.2:7676/weather'), '');
    assert.equal(endpointOf('http://localhost.example.com/weather'), '');
    assert.equal(endpointOf('http://192.168.1.10:7676/weather'), '');
  });
});

describe('Edge Function Weather API requests', () => {
  it('rounds the visitor\'s position to 2 decimals (about 1 km)', () => {
    assert.equal(roundCoordinate(19.07598), 19.08);
    assert.equal(roundCoordinate(-72.877426), -72.88);
    assert.equal(roundCoordinate('x'), null);
    assert.equal(isPosition({ latitude: 19.07, longitude: 72.87 }), true);
    assert.equal(isPosition({ latitude: 91, longitude: 0 }), false);
    assert.equal(isPosition({}), false);
  });

  it('asks the edge function for a position (rounded) or a city, with units and days', () => {
    const located = paramsOf(edgeFunctionUrl('/api/weather', {
      position: { latitude: 19.07598, longitude: 72.877426 }, city: 'Mumbai', units: 'imperial', days: 5,
    }));
    assert.deepEqual(located, {
      latitude: '19.08', longitude: '72.88', units: 'imperial', days: '5',
    });
    const city = paramsOf(edgeFunctionUrl('https://weather.example.com/api?site=tcs', { city: ' Mumbai ' }));
    assert.deepEqual(city, {
      site: 'tcs', city: 'Mumbai', units: 'metric', days: String(DEFAULT_FORECAST_DAYS),
    });
    assert.match(edgeFunctionUrl('/api/weather', { city: 'Pune' }), /^\/api\/weather\?/);
  });

  it('asks Open-Meteo for the city\'s coordinates, then the forecast in the units', () => {
    const geocoding = geocodingUrl('São Paulo', 'pt-PT');
    assert.ok(geocoding.startsWith(`${OPEN_METEO_GEOCODING}?`));
    assert.deepEqual(paramsOf(geocoding), {
      name: 'São Paulo', count: '1', language: 'pt', format: 'json',
    });
    const forecast = paramsOf(forecastUrl({
      position: { latitude: 19.0761, longitude: 72.8775 }, units: 'imperial', days: 3,
    }));
    assert.equal(forecast.latitude, '19.08');
    assert.equal(forecast.temperature_unit, 'fahrenheit');
    assert.equal(forecast.wind_speed_unit, 'mph');
    assert.equal(forecast.forecast_days, '3');
    assert.equal(forecast.timezone, 'auto');
    assert.match(forecast.current, /temperature_2m/);
    assert.match(forecast.daily, /temperature_2m_max/);
    assert.ok(forecastUrl({ position: { latitude: 1, longitude: 2 } }).startsWith(`${OPEN_METEO_FORECAST}?`));
  });

  it('asks for no daily data when Forecast days is None', () => {
    const forecast = paramsOf(forecastUrl({ position: { latitude: 1, longitude: 2 }, days: 0 }));
    assert.equal(forecast.daily, undefined);
    assert.equal(forecast.forecast_days, '1');
  });
});

describe('Edge Function Weather API answers', () => {
  it('reads the first place of a geocoding answer', () => {
    assert.deepEqual(placeOf({
      results: [{
        name: 'Mumbai', country: 'India', latitude: 19.07, longitude: 72.88,
      }],
    }), {
      name: 'Mumbai', country: 'India', latitude: 19.07, longitude: 72.88,
    });
    assert.equal(placeOf({}), null);
    assert.equal(placeOf({ results: [{ name: 'Nowhere' }] }), null);
    assert.equal(placeLabel({ name: 'Mumbai', country: 'India' }), 'Mumbai, India');
    assert.equal(placeLabel({ name: 'Singapore', country: 'Singapore' }), 'Singapore');
    assert.equal(placeLabel({}), '');
  });

  it('reads the current weather and the forecast days', () => {
    const forecast = parseForecast(ANSWER, 3);
    assert.deepEqual(forecast.current, {
      temperature: 30.6, feelsLike: 35.2, humidity: 70, wind: 12.4, code: 2, isDay: true,
    });
    assert.equal(forecast.daily.length, 3);
    assert.deepEqual(forecast.daily[1], {
      date: '2026-12-30', code: 61, max: 29.4, min: 23.6,
    });
    assert.equal(forecast.location, null);
    assert.equal(parseForecast(ANSWER, 0).daily.length, 0);
  });

  it('reads the place an edge function sends, and rejects answers without a temperature', () => {
    const forecast = parseForecast({ ...ANSWER, location: { name: 'Mumbai', country: 'India' } });
    assert.deepEqual(forecast.location, { name: 'Mumbai', country: 'India' });
    assert.equal(parseForecast({}), null);
    assert.equal(parseForecast({ current: { temperature_2m: null } }), null);
    assert.equal(parseForecast(null), null);
    const partial = parseForecast({ current: { temperature_2m: 0 } });
    assert.equal(partial.current.temperature, 0);
    assert.equal(partial.current.feelsLike, null);
    assert.deepEqual(partial.daily, []);
  });

  it('names the WMO weather codes, with the night icon for a clear night', () => {
    assert.equal(conditionOf(0).text, 'Clear sky');
    assert.equal(conditionOf(0).key, 'weatherClearSky');
    assert.equal(conditionOf(0, false).icon, 'weather-moon');
    assert.equal(conditionOf(3, false).icon, 'weather-cloud');
    assert.equal(conditionOf(63).text, 'Rain');
    assert.equal(conditionOf(99).text, 'Thunderstorm with hail');
    assert.equal(conditionOf(-1).key, 'weatherUnknown');
  });

  it('has an icon file for every condition', () => {
    [0, 1, 2, 3, 45, 51, 56, 61, 66, 71, 80, 85, 95, 96, -1].forEach((code) => {
      [true, false].forEach((isDay) => {
        const { icon } = conditionOf(code, isDay);
        assert.ok(existsSync(new URL(`icons/${icon}.svg`, root)), `${code}: ${icon}`);
      });
    });
  });

  it('shows temperatures as whole numbers', () => {
    assert.equal(formatTemperature(30.6), '31');
    assert.equal(formatTemperature(-0.4), '0');
    assert.equal(formatTemperature(-3.6), '-4');
    assert.equal(formatTemperature(null), '');
  });
});

describe('Edge Function Weather API model', () => {
  it('has Content / Display / Additional tabs with the block\'s fields', () => {
    assert.deepEqual(model.models[0].fields.filter((f) => f.component === 'tab').map((f) => f.label), ['Content', 'Display', 'Additional']);
    ['title', 'headingLevel', 'city', 'endpoint', 'units', 'forecastDays', 'visitorLocation', 'classes_anchor', 'classes_hideblock']
      .forEach((name) => assert.ok(names.includes(name), name));
    assert.equal(model.definitions[0].plugins.xwalk.page.template['key-value'], true);
    // no sample content in the template (it would be stored on every new block)
    const { template } = model.definitions[0].plugins.xwalk.page;
    ['title', 'city', 'endpoint'].forEach((name) => assert.equal(template[name], undefined, name));
  });

  it('is offered in Sections, Columns Container columns and Tabs Container tabs', () => {
    ['models/_section.json', 'blocks/columns-container/_columns-container.json', 'blocks/tabs/_tabs.json'].forEach((path) => {
      const offered = json(path).filters.some((f) => f.components.includes('edge-function-weather-api'));
      assert.ok(offered, path);
    });
  });
});
