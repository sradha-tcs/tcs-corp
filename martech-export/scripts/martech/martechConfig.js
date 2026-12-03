/**
 * The configuration of Adobe's aem-martech plugin (plugins/martech: the AEP Web SDK, the Adobe
 * Client Data Layer library and Adobe Tags; KB-D-080) and the pure rules around it, unit tested in
 * test/martech/adobe-martech.test.mjs. Started by scripts/martech/adobeMartech.js.
 *
 * The values are public identifiers (they are in every page that loads the Web SDK), not secrets.
 * They are kept here, by environment, as a recorded exception to "no IDs in code" (KB-D-080): the
 * Tags library is the development one, so it runs only on the local preview and *.aem.page;
 * *.aem.live and the production domain stay off until a production datastream and Tags library
 * are configured (Blocked: production values).
 */
/**
 * The environment of a host (pure): dev on localhost, stage on *.aem.page, prod elsewhere
 * (*.aem.live and the production domain).
 * @param {string} hostname
 */
export function environmentOf(hostname) {
  const host = String(hostname || '').toLowerCase();
  if (host === 'localhost' || host === '127.0.0.1' || host.endsWith('.localhost')) return 'dev';
  if (host.endsWith('.aem.page') || host.endsWith('.hlx.page')) return 'stage';
  return 'prod';
}

/**
 * The global name of the plugin's Web SDK instance: not alloy, the name a Web SDK extension in the
 * Tags property uses (the development library has one: with the same name it took over the
 * plugin's instance and its events went to the Tags property's datastream).
 */
export const ALLOY_INSTANCE_NAME = 'martechAlloy';

/** the development Tags library (environment Development of the Tags property) */
const LAUNCH_DEVELOPMENT = 'https://assets.adobedtm.com/5752c14af2cf/3158273cc7e0/'
  + 'launch-3ad0692b99d2-development.min.js';

/** the Web SDK and Tags settings per environment (environmentOf above); replace for the new site */
export const MARTECH_ENVIRONMENTS = {
  dev: {
    datastreamId: '4d0ef298-267d-4e1c-ace4-3554f6eda70f',
    orgId: '711081AF6A6928B90A495E2E@AdobeOrg',
    launchUrls: [LAUNCH_DEVELOPMENT],
  },
  stage: {
    datastreamId: '4d0ef298-267d-4e1c-ace4-3554f6eda70f',
    orgId: '711081AF6A6928B90A495E2E@AdobeOrg',
    launchUrls: [LAUNCH_DEVELOPMENT],
  },
  // not configured: a production datastream and the production Tags library
  prod: null,
};

/**
 * The settings of a host (pure), null where the plugin doesn't run.
 * @param {string} hostname
 * @returns {{ environment: string, datastreamId: string, orgId: string,
 *   launchUrls: string[] }|null}
 */
export function martechSettingsFor(hostname) {
  const environment = environmentOf(hostname);
  const settings = MARTECH_ENVIRONMENTS[environment];
  if (!settings?.datastreamId || !settings?.orgId) return null;
  return { environment, ...settings, launchUrls: [...(settings.launchUrls || [])] };
}

/**
 * The out-of-the-box data layer entry of the Adobe tutorial (Experience League, "AEM Edge Delivery
 * Services MarTech plugin"), merged into every Web SDK event by the plugin (its
 * includeDataLayerState): the page context, the ECID a Tags data element keeps in the session,
 * and the page name and URL (pure). The URL has no query string or fragment (search terms and
 * campaign ids may carry personal data). The plugin merges the state into the XDM shallowly, so
 * this web object replaces the one the Web SDK builds: the referrer (without query string) is
 * added here, else it would be lost.
 * @param {{ pageType?: string, title?: string, url?: string, ecid?: string|null,
 *   referrer?: string }} page
 */
export function ootbDataLayerEntry({
  pageType = '', title = '', url = '', ecid = null, referrer = '',
} = {}) {
  const pageURL = String(url).split(/[?#]/)[0];
  return {
    pageContext: {
      pageType,
      pageName: title,
      eventType: 'visibilityHidden',
      maxXOffset: 0,
      maxYOffset: 0,
      minXOffset: 0,
      minYOffset: 0,
    },
    _experienceplatform: {
      identification: {
        core: {
          ecid,
        },
      },
    },
    web: {
      webPageDetails: {
        name: title,
        URL: pageURL,
      },
      ...(referrer ? { webReferrer: { URL: referrer } } : {}),
    },
  };
}

/** the project's own data layer state (decorators/data-layer-decorator.js): not XDM */
export const PROJECT_STATE_KEYS = ['page', 'component'];

/**
 * An event's XDM without the project's data layer state (pure): the project's page and component
 * entries (Core Components fields such as dc:title) aren't XDM and aren't sent.
 * @param {Object} xdm
 */
export function withoutProjectState(xdm = {}) {
  const clean = { ...xdm };
  PROJECT_STATE_KEYS.forEach((key) => delete clean[key]);
  return clean;
}

const isObject = (value) => !!value && typeof value === 'object' && !Array.isArray(value);

/**
 * A deep merge of the data layer state into an event's XDM (pure; the state's values win, empty
 * values are skipped). Replaces the plugin's shallow merge (includeDataLayerState), which let the
 * data layer's web object replace the event's own: a link click lost its web.webInteraction.
 * @param {Object} xdm the event's XDM (built by the Web SDK)
 * @param {Object} state the data layer state
 * @returns {Object}
 */
export function mergeXdm(xdm = {}, state = {}) {
  const merged = { ...xdm };
  Object.entries(state || {}).forEach(([key, value]) => {
    if (value === null || value === undefined || value === '') return;
    merged[key] = isObject(value) && isObject(merged[key]) ? mergeXdm(merged[key], value) : value;
  });
  return merged;
}

/**
 * The data layer state to send with every event (pure on the entries, as the plugin computes it
 * before the ACDL library loads): the plain entries merged in order, without events and without
 * the project's state.
 * @param {Array} entries window.adobeDataLayer
 * @param {Function} [getState] the ACDL library's getState, once loaded
 */
export function xdmStateOf(entries = [], getState = null) {
  const state = typeof getState === 'function' ? getState()
    : [...entries].filter((e) => isObject(e) && !e.event).reduce((all, e) => mergeXdm(all, e), {});
  return withoutProjectState(state || {});
}

/**
 * Whether the plugin forwards a data layer event to the Web SDK (pure): only events in the
 * plugin's format, with an xdm object (pushEventToDataLayer). The project's own events
 * (page:view, cmp:*, app:error: { event, eventInfo }) would become empty Experience Events and
 * page:view a second page view; they are mapped to XDM in a later step (utils/xdm.js).
 * @param {Object} payload the data layer event
 */
export const forwardsToWebSdk = (payload) => !!payload?.xdm && typeof payload.xdm === 'object';
