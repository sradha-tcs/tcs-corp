// The edge function's weather in the page's HTML (docs/exports/edge-function-weather/src
// page-html.js and weather-text.js, pure modules of the edge function project; KB-D-128):
// node --test
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  divChildren, escapeHtml, summaryRow, textOf, weatherBlocks, withSummaries,
} from '../../docs/exports/edge-function-weather/src/page-html.js';
import { conditionText, weatherSummary } from '../../docs/exports/edge-function-weather/src/weather-text.js';

// a page as Edge Delivery Services delivers it (key-value block rows)
const block = (rows, classes = '') => `<div class="edge-function-weather-api${classes}">${
  rows.map(([key, value]) => `<div><div>${key}</div><div>${value}</div></div>`).join('')}</div>`;
const page = (...blocks) => `<html><body><main><div>${blocks.join('')}</div></main></body></html>`;

const WEATHER = {
  current: {
    time: '2026-12-29T15:00', temperature_2m: 30.4, apparent_temperature: 31.2, relative_humidity_2m: 43, weather_code: 0, wind_speed_10m: 7.2,
  },
  daily: {
    time: ['2026-12-29', '2026-12-30'], weather_code: [1, 3], temperature_2m_max: [30.2, 30], temperature_2m_min: [19.4, 21],
  },
  location: { name: 'Hyderabad', country: 'India' },
};

describe('Edge function: the weather blocks of a page', () => {
  it('reads each block\'s City, Units and Forecast days', () => {
    const html = page(
      block([['title', 'Weather'], ['city', 'hyderabad'], ['endpoint', '<a href="/weather">/weather</a>'], ['forecastDays', '5']]),
      block([['city', 'New York'], ['units', 'imperial']], ' motion-fade-in'),
    );
    assert.deepEqual(weatherBlocks(html).map(({ at, ...rest }) => rest), [
      { city: 'hyderabad', units: 'metric', days: 5 },
      { city: 'New York', units: 'imperial', days: 3 },
    ]);
  });

  it('skips blocks without a City or with a summary, and reads at most 3', () => {
    assert.equal(weatherBlocks(page(block([['title', 'Where you are']]))).length, 0);
    assert.equal(weatherBlocks(page(block([['summary', '<p>x</p>'], ['city', 'Pune']]))).length, 0);
    assert.equal(weatherBlocks(page(...Array(5).fill(block([['city', 'Pune']])))).length, 3);
    assert.equal(weatherBlocks('<div class="edge-function-weather-api"><div><div>city</div>').length, 0, 'not closed');
  });

  it('adds the summary row at the start of each block, escaped, and only once', () => {
    const html = page(block([['city', 'Pune']]), block([['city', 'Goa']]));
    const blocks = weatherBlocks(html);
    const out = withSummaries(html, [{ at: blocks[0].at, text: 'Pune: 30°C <b>' }, { at: blocks[1].at, text: '' }]);
    assert.ok(out.includes(`<div class="edge-function-weather-api">${summaryRow('Pune: 30°C <b>')}<div><div>city</div><div>Pune</div>`));
    assert.ok(out.includes('Pune: 30°C &lt;b&gt;'));
    assert.equal((out.match(/<div>summary<\/div>/g) || []).length, 1, 'no summary when there is no weather');
    assert.equal(weatherBlocks(out).length, 1, 'a block with a summary is left as it is');
  });

  it('reads cells as text', () => {
    assert.equal(textOf('<p>S&atilde;o &amp; <b>Paulo</b>&#x26;&#38;</p>'), 'S&atilde;o & Paulo &&');
    assert.equal(escapeHtml('<a href="x">&'), '&lt;a href=&quot;x&quot;&gt;&amp;');
    assert.deepEqual(divChildren('<div>a<div>b</div></div><div>c</div>'), ['a<div>b</div>', 'c']);
  });
});

describe('Edge function: the weather summary', () => {
  it('describes the current weather and the forecast in one paragraph', () => {
    assert.equal(
      weatherSummary(WEATHER, { city: 'hyderabad', days: 2 }),
      'Weather in Hyderabad, India at 15:00 (local time): 30°C, clear sky; feels like 31°C, humidity 43%, wind 7 km/h. Forecast: today, mainly clear, high 30°C, low 19°C; Wednesday 30 December, overcast, high 30°C, low 21°C.',
    );
  });

  it('uses the units, the City without a place name and no forecast for 0 days', () => {
    const imperial = weatherSummary({ ...WEATHER, location: null }, { city: 'Pune', imperial: true, days: 0 });
    assert.equal(imperial, 'Weather in Pune at 15:00 (local time): 30°F, clear sky; feels like 31°F, humidity 43%, wind 7 mph.');
  });

  it('is empty without a current temperature', () => {
    assert.equal(weatherSummary({ current: {} }), '');
    assert.equal(weatherSummary(null), '');
  });

  it('names the WMO codes as the block does', () => {
    assert.equal(conditionText(96), 'thunderstorm with hail');
    assert.equal(conditionText(42), '');
  });
});
