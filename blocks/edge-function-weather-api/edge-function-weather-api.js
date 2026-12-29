/*
 * Edge Function Weather API (blocks/edge-function-weather-api/_edge-function-weather-api.json,
 * proof of concept, KB-D-128): the current weather and a short forecast for the visitor's
 * location or the author's city.
 *
 * Properties (key-value): Title and its Heading level, City (shown until the visitor shares
 * their location), Edge function URL (the only data source: the block calls no weather API
 * itself; empty: no weather, a hint in Universal Editor); Units (Metric, Imperial), Forecast days
 * (none, 3, 5, 7) and Offer visitor's location (on by default).
 *
 * Location: the author's City first. "Use my location" asks the browser for the visitor's
 * position only when clicked (never on page load); when the visitor allowed it before, it is used
 * at once. The position is rounded to about 1 km before it is sent and is never stored or put in
 * the data layer. Data: edge-function-weather-api-data.js (requests and answers, unit tested).
 *
 * Crawlers: the Description is in the page's HTML; on pages the edge function serves, it also
 * writes a `summary` row with the City's weather (shown here only when the live weather can't
 * load; see the README, The weather in the page's HTML).
 */
import { moveInstrumentation } from '../../scripts/scripts.js';
import { buildHeading } from '../../decorators/heading-decorator.js';
import { decorateButton, setButtonDisabled } from '../../decorators/button-decorator.js';
import { bone, renderWhenLoaded, skeletonElement } from '../../decorators/skeleton-decorator.js';
import { getPlaceholders } from '../../utils/placeholders.js';
import { isOnByDefault, readProperties, textOf } from '../../utils/properties.js';
import {
  UNITS, cityLabel, conditionOf, edgeFunctionUrl, endpointOf, forecastDaysOf, formatTemperature,
  parseForecast, placeLabel, unitsOf,
} from './edge-function-weather-api-data.js';

const REQUEST_TIMEOUT_MS = 8000;
const LOCATION_TIMEOUT_MS = 10000;
// a position up to 30 minutes old is good enough for the weather
const LOCATION_MAX_AGE_MS = 30 * 60 * 1000;

/**
 * The weather for a position or a city, from the edge function (the block's only data source).
 * A 404 answer is a city the edge function couldn't find.
 * @returns {Promise<{ forecast: object, place: string }|{ error: string }>} never rejects
 */
async function loadWeather(config, { position, city }) {
  try {
    const response = await fetch(edgeFunctionUrl(config.endpoint, {
      position, city, units: config.units, days: config.days,
    }), { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
    if (response.status === 404 && !position) return { error: 'notFound' };
    if (!response.ok) throw new Error(`edge function answered ${response.status}`);
    const forecast = parseForecast(await response.json(), config.days);
    if (!forecast) return { error: 'unavailable' };
    return { forecast, place: placeLabel(forecast.location) || (position ? '' : city) };
  } catch (e) {
    // eslint-disable-next-line no-console
    console.warn('edge-function-weather-api', e);
    return { error: 'unavailable' };
  }
}

/** the visitor's position (the browser asks for permission), rejects when not shared */
function visitorPosition() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('no geolocation'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({ latitude: coords.latitude, longitude: coords.longitude }),
      reject,
      { enableHighAccuracy: false, timeout: LOCATION_TIMEOUT_MS, maximumAge: LOCATION_MAX_AGE_MS },
    );
  });
}

/** whether the visitor allowed this site their location before (no prompt) */
async function locationGranted() {
  try {
    const status = await navigator.permissions?.query({ name: 'geolocation' });
    return status?.state === 'granted';
  } catch {
    return false;
  }
}

function element(tagName, className, text) {
  const el = document.createElement(tagName);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

/**
 * An icon (icons/weather-*.svg as a mask, so it takes the text colour; `data-icon` names it, e.g.
 * the sun of the current weather is drawn in the warning yellow)
 * @param {string} name e.g. weather-sun
 */
function icon(name) {
  const span = element('span', 'edge-function-weather-api-icon');
  span.setAttribute('aria-hidden', 'true');
  span.dataset.icon = name;
  span.style.setProperty('--weather-icon-url', `url('${window.hlx.codeBasePath}/icons/${name}.svg')`);
  return span;
}

/** a temperature with its unit, e.g. 31°C */
const degrees = (value, unit) => {
  const text = formatTemperature(value);
  return text ? `${text}${unit.temperatureSymbol}` : '';
};

function buildCurrent(forecast, unit, t) {
  const { current } = forecast;
  const condition = conditionOf(current.code, current.isDay);
  const now = element('div', 'edge-function-weather-api-now');
  const main = element('p', 'edge-function-weather-api-main');
  main.append(
    icon(condition.icon),
    element('span', 'edge-function-weather-api-temperature', degrees(current.temperature, unit)),
    element('span', 'edge-function-weather-api-condition', t(condition.key, condition.text)),
  );
  now.append(main);

  const details = element('dl', 'edge-function-weather-api-details');
  [
    ['weather-thermometer', t('weatherFeelsLike', 'Feels like'), degrees(current.feelsLike, unit)],
    ['weather-humidity', t('weatherHumidity', 'Humidity'), current.humidity === null ? '' : `${Math.round(current.humidity)}%`],
    ['weather-wind', t('weatherWind', 'Wind'), current.wind === null ? '' : `${Math.round(current.wind)} ${unit.windSymbol}`],
  ].filter(([, , value]) => value).forEach(([name, label, value]) => {
    const item = element('div', 'edge-function-weather-api-detail');
    const term = element('dt');
    term.append(icon(name), label);
    item.append(term, element('dd', '', value));
    details.append(item);
  });
  if (details.children.length) now.append(details);
  return now;
}

function buildForecast(forecast, unit, t) {
  if (!forecast.daily.length) return null;
  const language = document.documentElement.lang || 'en';
  const weekday = new Intl.DateTimeFormat(language, { weekday: 'short' });
  const full = new Intl.DateTimeFormat(language, { weekday: 'long', day: 'numeric', month: 'long' });
  const list = element('ul', 'edge-function-weather-api-forecast');
  list.setAttribute('aria-label', t('weatherForecast', 'Forecast'));
  forecast.daily.forEach((day, i) => {
    // noon, so the day doesn't shift with the visitor's time zone
    const date = new Date(`${day.date}T12:00:00`);
    const condition = conditionOf(day.code);
    const item = element('li', 'edge-function-weather-api-day');
    // a machine-readable date for crawlers and assistive technology
    const name = element('time', 'edge-function-weather-api-weekday', i === 0 ? t('weatherToday', 'Today') : weekday.format(date));
    name.dateTime = day.date;
    const range = element('span', 'edge-function-weather-api-range');
    range.append(
      element('span', 'edge-function-weather-api-max', degrees(day.max, unit)),
      element('span', 'edge-function-weather-api-min', degrees(day.min, unit)),
    );
    const label = [
      full.format(date), t(condition.key, condition.text),
      t('weatherHighLow', 'High {max}, low {min}', { max: degrees(day.max, unit), min: degrees(day.min, unit) }),
    ].join(', ');
    // read as one sentence; the visible parts are hidden from assistive technology
    const hidden = element('span', 'edge-function-weather-api-sr', label);
    const symbol = icon(condition.icon);
    [name, range].forEach((part) => part.setAttribute('aria-hidden', 'true'));
    item.append(hidden, name, symbol, range);
    list.append(item);
  });
  return list;
}

function buildSkeleton() {
  const skeleton = skeletonElement('edge-function-weather-api-skeleton skeleton-stack');
  skeleton.append(bone('title'), bone('line'), bone('line', 'short'));
  return skeleton;
}

/**
 * Loads and decorates the block.
 * @param {Element} block
 */
export default async function decorate(block) {
  const props = readProperties(block);
  const t = await getPlaceholders();
  const config = {
    endpoint: endpointOf(textOf(props.endpoint)),
    city: cityLabel(textOf(props.city)),
    units: unitsOf(textOf(props.units)),
    days: forecastDaysOf(textOf(props.forecastdays)),
    offerLocation: isOnByDefault(props.visitorlocation),
    // the City's weather as text, written into the page's HTML by the edge function for
    // crawlers (a summary row, not authored); shown when the live weather can't load
    summary: textOf(props.summary),
  };
  const unit = UNITS[config.units];

  const title = buildHeading(props.title, props.headinglevel, 'edge-function-weather-api-title', 'h2');
  const header = element('div', 'edge-function-weather-api-header');
  const place = element('p', 'edge-function-weather-api-place');
  // the authored Description is in the page's HTML, so it is read without the script (search
  // engines, AI crawlers) and stays when the weather can't load
  let description = null;
  if (props.description?.textContent.trim()) {
    description = element('div', 'edge-function-weather-api-description');
    description.append(...props.description.childNodes);
    moveInstrumentation(props.description, description);
  }
  header.append(...[title, description, place].filter(Boolean));

  const body = element('div', 'edge-function-weather-api-body');
  const status = element('p', 'edge-function-weather-api-status');
  status.setAttribute('role', 'status');

  // the edge function is the only data source: without its URL, no weather (a hint for authors
  // in Universal Editor)
  if (!config.endpoint) {
    status.textContent = block.hasAttribute('data-aue-resource')
      ? t('weatherNoEndpoint', 'Add an Edge function URL (Content tab) to show the weather.')
      : t('weatherUnavailable', 'The weather isn\'t available right now. Please try again later.');
    block.replaceChildren(header, status);
    return;
  }

  const actions = element('div', 'edge-function-weather-api-actions');
  const locate = config.offerLocation && navigator.geolocation
    ? decorateButton(element('button', '', t('weatherUseMyLocation', 'Use my location')), { type: 'secondary' })
    : null;
  if (locate) {
    locate.type = 'button';
    actions.append(locate);
  }

  block.replaceChildren(...[header, body, status, locate ? actions : null].filter(Boolean));

  // once the visitor's weather is shown, the city's (answering later) doesn't replace it
  let showsVisitor = false;
  const render = (result, { located } = {}) => {
    if (!located && showsVisitor) return;
    if (located && !result.error) showsVisitor = true;
    if (result.error) {
      place.textContent = config.city && !located ? config.city : '';
      if (config.summary && !located && result.error !== 'notFound') {
        // the edge function's summary from the page's HTML instead of no weather
        body.replaceChildren(element('p', 'edge-function-weather-api-summary', config.summary));
        status.textContent = '';
        return;
      }
      body.replaceChildren();
      status.textContent = result.error === 'notFound'
        ? t('weatherPlaceNotFound', 'We couldn\'t find {city}.', { city: config.city })
        : t('weatherUnavailable', 'The weather isn\'t available right now. Please try again later.');
      return;
    }
    place.textContent = result.place || (located ? t('weatherYourLocation', 'Your location') : '');
    body.replaceChildren(...[
      buildCurrent(result.forecast, unit, t),
      config.days ? buildForecast(result.forecast, unit, t) : null,
    ].filter(Boolean));
    status.textContent = '';
  };

  const showVisitorWeather = async () => {
    if (locate) setButtonDisabled(locate, true);
    status.textContent = t('weatherLocating', 'Finding your location…');
    try {
      const position = await visitorPosition();
      const result = await loadWeather(config, { position });
      if (result.error) {
        // the City's weather (if shown) stays
        status.textContent = t('weatherUnavailable', 'The weather isn\'t available right now. Please try again later.');
      } else {
        render(result, { located: true });
        locate?.remove();
      }
    } catch {
      status.textContent = config.city
        ? t('weatherLocationDeniedCity', 'Your location wasn\'t shared. Showing the weather for {city}.', { city: config.city })
        : t('weatherLocationDenied', 'Your location wasn\'t shared.');
    } finally {
      if (locate?.isConnected) setButtonDisabled(locate, false);
    }
  };
  locate?.addEventListener('click', showVisitorWeather);

  // allowed before: the visitor's weather, without holding the section back; the City's shows
  // meanwhile and stays when the position can't be read
  const granted = locate ? await locationGranted() : false;
  if (granted) showVisitorWeather();
  if (!config.city) {
    if (granted) return;
    status.textContent = locate
      ? t('weatherShareLocation', 'Use your location to see the weather where you are.')
      : t('weatherNoCity', 'Add a City to show its weather.');
    return;
  }
  place.textContent = config.city;
  await renderWhenLoaded(body, {
    data: loadWeather(config, { city: config.city }),
    render: (result) => render(result),
    skeleton: buildSkeleton,
  });
}
