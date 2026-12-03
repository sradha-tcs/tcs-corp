/**
 * Adobe Experience Platform Web SDK, Adobe Client Data Layer and Adobe Tags through Adobe's
 * aem-martech plugin (plugins/martech, KB-D-080), as in the Adobe tutorial (Experience League,
 * "AEM Edge Delivery Services MarTech plugin"), loaded on demand by scripts/scripts.js:
 * - eager (only on pages with the metadata target: Adobe Target personalization): the plugin and
 *   the Web SDK with the first section, the page hidden until the offers apply (1 second at most)
 * - lazy: the ACDL library and the Web SDK, the out-of-the-box data layer entry, the page view
 *   (web.webpagedetails.pageViews), sent once the Web SDK is configured
 * - delayed: the Tags library (launchUrls)
 * Not in Universal Editor (author pages) and only where scripts/martech/martechConfig.js has
 * settings for the host. Don't run a second route to the Web SDK next to it (another bridge or Tags
 * rules sending the same events): everything would be sent twice.
 */
import { getMetadata } from '../aem.js';
import { isAuthor } from '../../utils/environment.js';
import { getPageContext } from '../../utils/page-context.js';
import {
  ALLOY_INSTANCE_NAME, forwardsToWebSdk, martechSettingsFor, mergeXdm, ootbDataLayerEntry,
  xdmStateOf,
} from './martechConfig.js';

/** consent until a consent platform is connected (KB-D-080: the user's choice, 'in') */
const isConsentGiven = true;

let plugin = null;
let started = null;

/** the plugin's settings for this page, null where it doesn't run */
export function martechSettings() {
  if (isAuthor()) return null;
  return martechSettingsFor(window.location.hostname);
}

/** whether the page asks for Adobe Target personalization (metadata target) */
const wantsPersonalization = () => !!getMetadata('target') && isConsentGiven;

/**
 * Loads and initializes the plugin (once).
 * @returns {Promise<Object|null>} the plugin module, null where it doesn't run
 */
export function startMartech() {
  if (started) return started;
  const settings = martechSettings();
  if (!settings) {
    started = Promise.resolve(null);
    return started;
  }
  // the vendored plugin (git subtree of adobe-rnd/aem-martech), not an npm package
  // eslint-disable-next-line import/no-relative-packages
  started = import('../../plugins/martech/src/index.js').then(async (module) => {
    plugin = module;
    document.documentElement.dataset.martech = 'aem-martech';
    await module.initMartech(
      {
        datastreamId: settings.datastreamId,
        orgId: settings.orgId,
        defaultConsent: 'in',
        onBeforeEventSend: (payload) => {
          /* eslint-disable no-underscore-dangle -- the Web SDK's data.__adobe object */
          payload.data.__adobe.target ||= {};
          payload.data.__adobe.analytics ||= {};
          /* eslint-enable no-underscore-dangle */
          // the data layer state, deep merged (not the plugin's shallow merge, which dropped a
          // link click's web.webInteraction); the project's page and component entries aren't XDM
          const dl = window.adobeDataLayer || [];
          payload.xdm = mergeXdm(payload.xdm, xdmStateOf(dl, dl.getState?.bind(dl)));
        },
        edgeConfigOverrides: {
          // optional overrides for datasets, report suites, Target tokens
        },
      },
      {
        launchUrls: settings.launchUrls,
        // its own name: a Web SDK extension in Tags would take over window.alloy
        alloyInstanceName: ALLOY_INSTANCE_NAME,
        personalization: wantsPersonalization(),
        shouldProcessEvent: forwardsToWebSdk,
        // the state is merged by onBeforeEventSend above, deeply
        includeDataLayerState: false,
      },
    );
    return module;
  }).catch((error) => {
    // eslint-disable-next-line no-console
    console.warn('[martech] not started', error);
    return null;
  });
  return started;
}

/** eager phase: only with personalization (else nothing before the first section) */
export async function martechEagerPhase() {
  if (!martechSettings() || !wantsPersonalization()) return;
  const module = await startMartech();
  await module?.martechEager();
}

/** lazy phase: the out-of-the-box data layer entry, the ACDL library, the Web SDK, the page view */
export async function martechLazyPhase() {
  const module = await startMartech();
  if (!module) return;
  const { pageType, pageTitle, referrer } = getPageContext();
  let ecid = null;
  try {
    ecid = sessionStorage.getItem('com.adobe.reactor.dataElements.ECID');
  } catch {
    // storage not available
  }
  window.adobeDataLayer = window.adobeDataLayer || [];
  window.adobeDataLayer.push(ootbDataLayerEntry({
    pageType: pageType || '',
    title: document.title || pageTitle,
    url: window.location.href,
    ecid,
    referrer,
  }));
  await module.martechLazy();
}

/** delayed phase: the Tags library */
export async function martechDelayedPhase() {
  const module = plugin || await started;
  await module?.martechDelayed();
}

/**
 * Updates the consent (for a consent platform adapter): Adobe 2.0 consent through the plugin.
 * @param {{ collect?: boolean, marketing?: boolean|Object, personalize?: boolean,
 *   share?: boolean }} consent
 */
export async function updateMartechConsent(consent) {
  const module = await startMartech();
  return module?.updateUserConsent(consent);
}
