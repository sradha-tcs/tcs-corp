# MarTech package (Adobe Client Data Layer, Web SDK, Tags)

A portable copy of the MarTech implementation of the TCS Corporate Website (`sradha-tcs/tcs-corp`, branch `sravan`, commit 021b0f8), for another AEM Edge Delivery Services project:

- **Data layer engine:** `window.adobeDataLayer`, with the page entry, a component entry per block, and `page:view` / `cmp:*` / `app:error` events. Every event gets an id, a timestamp and a schema version, and is cleaned of personal data, validated and de-duplicated.
- **MarTech context:** the kind of each link click (internal / external / download / CTA); header navigation, footer, card, asset and video milestones; form field interaction and validation errors; API and asset failures; the page referrer.
- **Adobe Web SDK, ACDL library and Tags** through Adobe's [aem-martech](https://github.com/adobe-rnd/aem-martech) plugin, as in the Experience League tutorial [AEM Edge Delivery Services MarTech plugin](https://experienceleague.adobe.com/en/docs/platform-learn/tutorial-one-adobe/assetmgmt/assetm1/ex5), with the tutorial's out-of-the-box data layer entry.

Background, event catalog and Analytics mapping: `docs/handover/knowledge-base/martech-implementation.md` and `martech-implementation-guide.md` in the source repository. Decisions there: KB-D-074, KB-D-079, KB-D-080.

## Requirements

- An AEM Edge Delivery Services project with the boilerplate's `scripts/aem.js` (it uses `getMetadata` and the standard section and block markup: `.block`, `data-block-name`, `data-block-status`, `data-section-status`).
- No npm runtime dependencies. The tests use Node's built-in test runner (Node 20 or newer).

## What is in the package

The folders mirror the target repository: copy `decorators/`, `scripts/`, `utils/` and `test/` to its root.

| File (target path) | Purpose | State |
| --- | --- | --- |
| `utils/martech-site.js` | **All site settings:** component type prefix, site roots of the page name, XDM namespace, CTA classes, header, footer and card selectors | New; **adapt** |
| `scripts/martech/martechConfig.js` | Datastream, IMS Org ID and Tags library per environment (dev: localhost, stage: `*.aem.page`, prod: off); the out-of-the-box entry; the event filter and the deep XDM merge | **Adapt the values** |
| `scripts/martech/adobeMartech.js` | Starts the plugin in the eager phase (only with the page metadata `target`), the lazy phase and the delayed phase (Tags). Never on author (Universal Editor). Web SDK instance `martechAlloy` | As in the source |
| `scripts/martech/datalayer.js` | Entry point `initDataLayer()`: the data layer array, the context providers, form and error tracking, the decorator's listeners | As in the source |
| `scripts/martech/analytics.js` | API for integrations (`pushDataLayerEvent`, `trackComponentEvent`, ...) | As in the source |
| `scripts/martech/pageTracking.js` | Page load fields (`getPageLoadContext`) | As in the source |
| `scripts/martech/clickTracking.js` | Link category, CTA and variant, new window | Reads `martech-site.js` |
| `scripts/martech/navigationTracking.js` | Header: logo, utility, menu toggle, menu levels 1–3 with the parent item, search | Reads `martech-site.js` |
| `scripts/martech/footerTracking.js` | Footer: social (with the network), legal, Canvas, links | Reads `martech-site.js` |
| `scripts/martech/cardTracking.js` | Card lists: list kind, card style, featured, content type | Reads `martech-site.js` |
| `scripts/martech/assetTracking.js` | File type, name, source (OpenAPI, Dynamic Media, DAM, media bus), asset id | As in the source |
| `scripts/martech/videoTracking.js` | Media milestones: start, resume, pause, progress, complete | As in the source |
| `scripts/martech/formTracking.js` | `cmp:formField`, invalid fields, browser validation errors | As in the source |
| `scripts/martech/errorTracking.js` | `app:error` for API and asset failures (resource timing, fetch wrapper, element errors) | As in the source |
| `decorators/data-layer-decorator.js` | The data layer engine: page and component entries, one document listener per interaction, `addEventContext` | Type prefix from `martech-site.js` |
| `utils/analytics.js` | Pushes, event structure, cleaning, validation, de-duplication | As in the source |
| `utils/privacy.js` | Search term and personal data redaction, contact link kinds | As in the source |
| `utils/objects.js` | Drops empty values | As in the source |
| `utils/viewport.js` | Breakpoint of a click | As in the source |
| `utils/media.js` | Media URL helpers, Dynamic Media with OpenAPI asset parsing | As in the source |
| `utils/environment.js` | `isAuthor()` and editor checks | As in the source |
| `utils/consent.js` | Consent interface for a future consent platform (`consent:update`) | As in the source |
| `utils/xdm.js` | Data layer events to XDM (for mapping the site's own events later) | Namespace from `martech-site.js` |
| `utils/page-context.js` | The page context: page name, URL, language, sections, type, metadata, referrer | **Rewritten:** standard metadata only, no TCS locale code |
| `utils/page-name.js` | Page name and site sections of a path (pure) | New |
| `utils/urls.js` | `safeDecode`, `referrerOf` | Reduced to what the package uses |
| `test/martech/*.test.mjs`, `test/analytics/data-layer.test.mjs`, `test/privacy/privacy.test.mjs` | 54 unit tests | Pass on their own (`node --test 'test/**/*.test.mjs'`) |

Not in the package:
- The plugin itself: add it with `git subtree` (step 2), so it can be updated.
- The TCS-specific `utils/site.js`, `utils/metadata.js`, `utils/sheet-metadata.js` and `utils/web-sdk.js`.

**Name clashes:** if the target repository already has a file with the same path (for example `utils/urls.js`, `utils/media.js` or `utils/environment.js`), merge the exports instead of overwriting the file.

## Steps

1. **Copy** the package's `decorators/`, `scripts/`, `utils/` and `test/` folders into the target repository's root.
2. **Add Adobe's plugin:**

   ```bash
   git subtree add --squash --prefix plugins/martech https://github.com/adobe-rnd/aem-martech.git main
   # later updates
   git subtree pull --squash --prefix plugins/martech https://github.com/adobe-rnd/aem-martech.git main
   ```

3. **Adapt `utils/martech-site.js`:**
   - `COMPONENT_TYPE`, for example `mysite/components`.
   - `SITE_ROOTS`, for example `['/en', '/de']` if the site has language roots.
   - `XDM_NAMESPACE`, which must match the AEP schema.
   - The CTA classes, and the header (`NAV_ITEMS`, `NAV_PARENTS`), footer (`FOOTER_ITEMS`) and card (`CARD`) selectors of the new site's markup. Inspect the header and footer in the browser to get the class names. The boilerplate header's `.nav-brand`, `.nav-hamburger`, `.nav-sections` and `.nav-tools` are already in `NAV_ITEMS`.
4. **Adapt `scripts/martech/martechConfig.js`:**
   - `MARTECH_ENVIRONMENTS`: the datastream, the IMS Org ID and the Tags library for dev and stage; a production entry once there are production values. `null` turns an environment off.
   - `ALLOY_INSTANCE_NAME`: keep it different from `alloy` if the Tags property has its own Web SDK extension.
5. **Wire up `scripts/scripts.js`**, as below.
6. **Ignore files:**
   - `.eslintignore`: add `plugins/martech/*`.
   - `.hlxignore`: add `plugins/martech/test/*`, `plugins/martech/scripts/*`, `plugins/martech/vitest.config.js`, `plugins/martech/renovate.json` and `plugins/martech/aem-martech.jpg`.
   - `head.html`: check that the Content Security Policy allows the plugin's modules and `https://assets.adobedtm.com`. The boilerplate's `strict-dynamic` policy does.
7. **Test:**
   - Add `"test": "node --test 'test/**/*.test.mjs'"` to `package.json` if there's no test script.
   - Run `npm run lint` and `npm test`.
   - Update the selector tests in `test/martech/martech.test.mjs` when you changed the selectors.
8. **Check in the browser**, as in [Validate in the browser console](#validate-in-the-browser-console).

### scripts/scripts.js

```js
// with the other module-level code (getMetadata is imported from './aem.js' already)
let dataLayer = null;
const loadDataLayer = () => {
  dataLayer ||= import('./martech/datalayer.js');
  return dataLayer;
};
let adobeMartech = null;
const loadAdobeMartech = () => {
  adobeMartech ||= import('./martech/adobeMartech.js');
  return adobeMartech;
};

// loadEager: replace `await loadSection(main.querySelector('.section'), waitForFirstImage);` with
await Promise.all([
  // Adobe Target personalization: only on pages with the metadata target
  getMetadata('target') ? loadAdobeMartech().then((m) => m.martechEagerPhase()).catch(() => {}) : null,
  loadSection(main.querySelector('.section'), waitForFirstImage),
]);

// loadLazy: at its start
loadDataLayer().then(({ initDataLayer }) => initDataLayer());
loadAdobeMartech().then((m) => m.martechLazyPhase()).catch(() => {});
// loadLazy: after `await loadSections(main);`
loadDataLayer().then(({ trackBlocks }) => trackBlocks(main));

// loadDelayed
window.setTimeout(() => {
  loadDataLayer().then(({ trackBlocks }) => trackBlocks(document));
  loadAdobeMartech().then((m) => m.martechDelayedPhase()).catch(() => {});
  import('./delayed.js');
}, 3000);
```

Nothing here is awaited in the lazy phase, so the header, footer and sections don't wait for the Web SDK.

### Optional: hooks in blocks

The tracking works without these; they make the data richer:
- `data-cmp-interaction`, `data-cmp-value`, `data-cmp-position` and `data-cmp-id` on links and buttons describe an interaction.
- `data-analytics="off"` excludes a block.
- `data-cmp-category` on a card is its content type.
- `data-cmp-auto` on a video, just before the page plays or pauses it itself, keeps that out of the media events.
- A form block dispatches `form:result` (`detail: { ok, reason }`) for `cmp:formSuccess` / `cmp:formError`.
- Blocks with their own state (tabs, carousel slides, dialogs) push `cmp:show` with `pushComponentEvent`.

## Validate in the browser console

Open a page on the local preview or `*.aem.page`, press F12, open **Console** and turn on **Preserve log**. On those hosts the Web SDK logs `[alloy]` lines there.

```js
// what is loaded (martechAlloy: the plugin's Web SDK; alloy: a Tags library's own, if any)
({ plugin: document.documentElement.dataset.martech, webSdk: typeof martechAlloy, tagsWebSdk: typeof alloy, acdl: typeof adobeDataLayer.getState, tags: typeof _satellite });

// the data layer: events, the out-of-the-box entry, the state
adobeDataLayer.filter((e) => e.event).map((e) => [e.event, e.eventInfo || e.xdm]);
adobeDataLayer.find((e) => e && e.pageContext);
adobeDataLayer.getState();

// keep links from navigating while testing, then look at the last click
window.addEventListener('click', (e) => e.preventDefault(), true);
adobeDataLayer.filter((e) => e.event === 'cmp:click').at(-1).eventInfo;

// the visitor's ECID and a test event
martechAlloy('getIdentity').then((r) => r.identity.ECID);
martechAlloy('sendEvent', { xdm: { eventType: 'web.webinteraction.linkClicks', web: { webInteraction: { name: 'console test', type: 'other', linkClicks: { value: 1 } } } } }).then(console.log);

// an event in the plugin's data layer format (forwarded to the Web SDK)
adobeDataLayer.push({ event: 'test-event', xdm: { eventType: 'web.webinteraction.linkClicks', web: { webInteraction: { name: 'data layer test', type: 'other', linkClicks: { value: 1 } } } } });
```

`?dldebug` in the page address logs every data layer entry. In the Network tab, filter for `adobedc` and check the `configId` of each request: one page view per page, and one link click per click, on your datastream. A visitor's first request is `…/v1/interact`, later ones are `…/v1/collect`.

## What is sent, and what isn't

- **Sent to the Edge Network**, on dev and stage only:
  - One `web.webpagedetails.pageViews` per page, with the page name, URL (without query string) and referrer, and the tutorial's `pageContext`.
  - One `web.webinteraction.linkClicks` per link click (the Web SDK's automatic click collection).
- **Not sent yet:** the site's own events (`cmp:*`, `app:error`). The plugin forwards only events that carry an `xdm` object. Map them with `utils/xdm.js` and push them with an `xdm` object as the next step.

## Known issues (from the source site)

- **A Tags property with its own Web SDK extension** collects link clicks a second time, into its own datastream. Remove the extension (the tutorial's property has only the ACDL extension) or turn off its click collection.
- **`defaultConsent: 'in'`** collects before asking. Connect a consent platform (`updateMartechConsent` in `adobeMartech.js`) before production, especially for EU visitors.
- **The tutorial's identity fields:** `_experienceplatform` and the `com.adobe.reactor.dataElements.ECID` data element must match the org's AEP schema and Tags property.
