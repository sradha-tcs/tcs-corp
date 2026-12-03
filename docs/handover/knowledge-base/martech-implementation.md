# MarTech Implementation

This page describes the MarTech foundation of the TCS Corporate Website: the event-driven tracking layer on the Adobe Client Data Layer (`window.adobeDataLayer`) that prepares the site for Adobe Tags, Adobe Analytics and the AEP Web SDK. It covers the architecture of `scripts/martech/`, the data layer schema, the event catalog, the tracking matrix, what each block sends, the proposed Adobe Analytics and SDR mapping, the test scenarios, the risks and the rollback. The underlying data layer (entries, ids, privacy rules) is described in [data-layer-and-analytics.md](./data-layer-and-analytics.md); this page adds the MarTech layer on top of it.

| Attribute | Value |
| --- | --- |
| Audience | Analytics and MarTech engineers, solution architects, developers, QA, AI agents |
| Source of truth | [scripts/martech/](../../../scripts/martech/datalayer.js), [decorators/data-layer-decorator.js](../../../decorators/data-layer-decorator.js), [utils/analytics.js](../../../utils/analytics.js), [utils/page-context.js](../../../utils/page-context.js), [utils/xdm.js](../../../utils/xdm.js), [test/martech/martech.test.mjs](../../../test/martech/martech.test.mjs) |
| Last reviewed | Written from branch `sravan` on top of commit bbad699 on 1 December 2026 (the MarTech change, KB-D-079) |
| Status | Implemented locally, decision KB-D-079 Proposed; Adobe Tags, Web SDK and Analytics: not configured (Blocked: measurement plan, report suite, Tags property, datastream, CMP); SDR mapping: Proposed |

## Summary

| Topic | Decision or state |
| --- | --- |
| Structure | A thin facade `scripts/martech/` (11 modules) on the existing central data layer (KB-D-074); chosen by the user on 1 December 2026, recorded as KB-D-079 (Proposed) |
| Listeners | One listener per interaction. The data layer decorator keeps the document listeners (click, media, submit, form result, errors); the MarTech modules add flat context fields to its events through `addEventContext`. New listeners only where nothing listened before: form field `change` and `invalid`, resource failures (resource timing, fetch, element `error`) |
| Payload | Flat fields in the Core Components `eventInfo` (the user's choice: no nested `pageContext` / `componentContext` / `interactionContext` objects); schema version stays `1.0` because fields were only added |
| Video | DAM and file videos only; YouTube and Vimeo stay at their play-button click (no third-party player API) |
| Data layer array | `window.adobeDataLayer = window.adobeDataLayer \|\| []`; the ACDL library (`getState`, `addEventListener`) comes with the Adobe Tags ACDL extension, not from this repository (no runtime dependency) |
| Data leaving the page | Since KB-D-080 (3 December 2026), on localhost and `*.aem.page` only: Adobe's aem-martech plugin sends page views and link clicks to the Edge Network; see [Adobe Web SDK and Tags](#adobe-web-sdk-and-tags-aem-martech-plugin). The project's own events (`cmp:*`) aren't sent yet |

## Architecture

```mermaid
flowchart LR
  S["scripts/scripts.js loadLazy"] --> DL["scripts/martech/datalayer.js initDataLayer()"]
  DL --> P["context providers: clickTracking, navigationTracking, footerTracking, cardTracking, assetTracking, videoTracking, formTracking"]
  DL --> E["errorTracking: resource timing, fetch, element errors"]
  DL --> F["formTracking: field change, invalid"]
  DL --> D["decorators/data-layer-decorator.js trackInteractions(): one document listener per interaction"]
  P -- "addEventContext(kind, provider)" --> D
  D --> A["utils/analytics.js pushDataLayerEvent: eventId, timestamp, schemaVersion, sanitizing, validation, de-duplication"]
  E --> A
  F --> A
  A --> ACDL[("window.adobeDataLayer")]
  ACDL -.-> T["Adobe Tags + ACDL extension (not configured)"]
  ACDL -.-> W["utils/web-sdk.js + utils/xdm.js (off until configured)"]
  T -.-> AA["Adobe Analytics / CJA (not configured)"]
  W -.-> AA
```

### Modules

| Module | Exports | Role |
| --- | --- | --- |
| [datalayer.js](../../../scripts/martech/datalayer.js) | `initDataLayer`, `getDataLayer`, `trackBlocks`, `trackInteractions` | Entry point: creates the array, registers the providers, starts error and form tracking, then the page entry and the decorator's listeners (once) |
| [analytics.js](../../../scripts/martech/analytics.js) | `pushDataLayerEvent`, `pushComponentEvent`, `pushComponents`, `pushPersonalizationEvent`, `createDataLayerEvent`, `validateDataLayerEvent`, `getComponentContext`, `trackComponentEvent`, `SCHEMA_VERSION`, `EVENT_NAMESPACES` | API for integrations (Tags custom code, CMP adapter, experiments); blocks keep using `utils/analytics.js` and `data-cmp-*` attributes |
| [pageTracking.js](../../../scripts/martech/pageTracking.js) | `trackPage`, `getPageContext`, `getPageLoadContext`, `referrerOf` | Page load fields (pageName, pageURL, language, referrer, referrerType, pageType) |
| [clickTracking.js](../../../scripts/martech/clickTracking.js) | `clickContext`, `linkCategoryOf`, `ctaOf` | Link category (internal, external, download, anchor), CTA and variant, new window |
| [navigationTracking.js](../../../scripts/martech/navigationTracking.js) | `navigationContext`, `navigationClickContext` | Header: logo, utility, menu toggle, menu level 1, mega menu levels 2 and 3, search, header Canvas |
| [footerTracking.js](../../../scripts/martech/footerTracking.js) | `footerContext`, `footerClickContext`, `socialNetworkOf` | Footer: social (with network), legal (footer bar), Canvas, other links |
| [cardTracking.js](../../../scripts/martech/cardTracking.js) | `cardContext`, `cardClickContext` | List and Cards: list kind, card style, featured card, content type category |
| [videoTracking.js](../../../scripts/martech/videoTracking.js) | `mediaContext`, `mediaMilestone` | Milestones start, resume, pause, progress, complete; media type, name, source, duration |
| [formTracking.js](../../../scripts/martech/formTracking.js) | `trackForms`, `formResultContext`, `fieldNames`, `reportsField` | `cmp:formField`, invalid field names of validation errors, browser validation errors |
| [assetTracking.js](../../../scripts/martech/assetTracking.js) | `assetContext`, `assetClickContext`, `assetTypeOf`, `DOWNLOAD_TYPES` | File type (pdf, ppt, excel, word, csv, zip, ...), source (openapi, dynamic-media, dam, media-bus, site, external), OpenAPI / DM asset id |
| [errorTracking.js](../../../scripts/martech/errorTracking.js) | `trackErrors`, `apiFailure`, `assetFailure`, `resourceFailure`, `sourceOf` | `app:error` for API and asset failures |

Supporting changes: `addEventContext(kind, provider)` in [decorators/data-layer-decorator.js](../../../decorators/data-layer-decorator.js) (kinds `click`, `media`, `formResult`; the listener's own fields win, a throwing provider is ignored, contact links get no provider fields); `referrer` / `referrerType` in the page context ([utils/page-context.js](../../../utils/page-context.js), `referrerOf` in [utils/urls.js](../../../utils/urls.js)); the page load fields on `page:view`; `data-cmp-category` (the card's content type) on List and Cards cards ([decorators/card-list-decorator.js](../../../decorators/card-list-decorator.js)); the new fields in the XDM mapping ([utils/xdm.js](../../../utils/xdm.js)).

### Loading

`scripts/scripts.js` imports `scripts/martech/datalayer.js` on demand at the start of the lazy phase (as it imported the decorator before) and calls `initDataLayer()`; nothing is added to the eager phase or `head.html`. Error tracking is registered first: where the browser exposes the status of loaded resources (`PerformanceResourceTiming.responseStatus`, Chromium) failures are read from the resource timing with `buffered: true`, so requests of the eager phase are included; elsewhere only failures after the module has loaded are seen.

## Data Layer Schema

Entries keep the Core Components data layer form ([data-layer-and-analytics.md](./data-layer-and-analytics.md#page-entry)):

```json
{ "page": { "page-{hash}": { "@type": "tcs-corp/components/page", "pageName": "en:what-we-do:industries", "pageURL": "https://…/en/what-we-do/industries", "xdm:language": "en-US", "xdm:template": "landing", "referrer": "https://www.google.com/search", "referrerType": "external" } } }
{ "component": { "teaser-2": { "@type": "tcs-corp/components/teaser", "parentId": "page-{hash}", "dc:title": "…" } } }
{ "event": "cmp:click", "eventInfo": { "path": "component.teaser-2", "…": "…" } }
```

The requested payload standards map to these flat fields:

| Standard | Fields | Where |
| --- | --- | --- |
| `event` | `event`, `eventInfo.eventName` | every event |
| `timestamp` | `eventInfo.eventTimestamp` (ISO 8601, UTC), `eventInfo.eventId` (UUID), `eventInfo.schemaVersion` (`1.0`) | every event |
| `pageContext` | the page entry `page.{id}` (pageName, pageURL, siteSection, subSection, language, template, country, region, contentType, publishDate, authorId, tags, referrer, referrerType); `page:view` repeats pageName, pageURL, pageType, language, referrer, referrerType | page entry; `page:view` |
| `componentContext` | `eventInfo.path` (`component.{id}` → the component entry: `@type`, `parentId`, `dc:title`), `position`; `getComponentContext(el)` returns componentId, componentName, componentType, componentPosition | every `cmp:*` event |
| `interactionContext` | `interaction`, `dc:title`, `value`, `xdm:linkURL`, `xdm:linkType`, `breakpoint` and the MarTech fields below | the event |

MarTech fields (flat, in `eventInfo`; only set when they apply, empty values are dropped by `sanitizeDataLayerPayload`):

| Field | Values | Events | Module |
| --- | --- | --- | --- |
| `linkCategory` | `internal`, `external`, `download`, `anchor`, `other`, `none` | `cmp:click` on links | clickTracking |
| `cta`, `ctaType` | `true`; `primary`, `secondary`, `tertiary`, `link` | `cmp:click` on buttons and link buttons | clickTracking |
| `newWindow` | `true` | `cmp:click` | clickTracking |
| `navArea`, `navType`, `navLevel`, `navParent` | `header`; `logo`, `utility`, `menu-toggle`, `menu`, `menu-expand`, `megamenu`, `megamenu-expand`, `megamenu-back`, `search`, `canvas`, `header`; 1–3; the parent item's label | `cmp:click` in the site header | navigationTracking |
| `footerType`, `socialNetwork` | `social`, `legal`, `canvas`, `links`; e.g. `linkedin`, `x`, `youtube` | `cmp:click` in the footer | footerTracking |
| `cardList`, `cardStyle`, `cardFeatured`, `cardCategory` | `list`, `cards`; the Card style (`image`, `panel`, `report`, …); `true`; the content type (e.g. a press release, event or investor content type) | `cmp:click` in a card | cardTracking |
| `assetType`, `assetName`, `assetSource`, `assetId`, `download` | `pdf`, `ppt`, `excel`, `csv`, `word`, `zip`, `text`, `video`, `audio`, `image`, `other`; the file name; `openapi`, `dynamic-media`, `dam`, `media-bus`, `site`, `external`; the `urn:aaid:aem:…` or `dm-aid--…` id; `true` | `cmp:click` on asset links | assetTracking |
| `milestone`, `mediaType`, `mediaName`, `mediaSource`, `duration` | `start`, `resume`, `pause`, `progress`, `complete`; `video`, `audio`; the file name; as `assetSource`; seconds | `cmp:media`, `cmp:mediaProgress` | videoTracking |
| `fieldName`, `fieldType` | the field's name and type (never its value) | `cmp:formField` | formTracking |
| `fields`, `errorCount` | invalid field names; their number | `cmp:formError` (validation) | formTracking |
| `source` | the failing path (no query string or fragment) | `app:error` (api, asset) | errorTracking |

## Event Catalog

| Event | Trigger | Key fields | Source | XDM `eventType` |
| --- | --- | --- | --- | --- |
| `page:view` | once per page, after the page entry | pageName, pageURL, pageType, language, referrer, referrerType | decorator `trackPage` | `web.webpagedetails.pageViews` |
| `cmp:click` | any link or button click in a block, header, footer, or a link in the page text | interaction, dc:title, xdm:linkURL, xdm:linkType, position, breakpoint + link, CTA, navigation, footer, card and asset fields | decorator + providers | `web.webinteraction.linkClicks` |
| `cmp:show` / `cmp:hide` | accordion item, dialog, tab, slide | dc:title, position | decorator, tabs, modal, gen-carousel | `tcs.componentShow` / `tcs.componentHide` |
| `cmp:media` | play, pause, ended of a file video or audio | interaction, milestone, mediaType, mediaName, mediaSource, duration, position | decorator + videoTracking | `tcs.media` |
| `cmp:mediaProgress` | 25, 50, 75% played | value, milestone `progress` | decorator + videoTracking | `tcs.mediaProgress` |
| `cmp:formStart` | first input in a form | dc:title | decorator | `tcs.formStart` |
| `cmp:formField` | first completed change of each field (new) | fieldName, fieldType, dc:title | formTracking | `tcs.formFieldInteraction` |
| `cmp:submit` | valid submit | dc:title, fields (names) | decorator | `tcs.formSubmit` |
| `cmp:formSuccess` | the form reports success (`form:result`) | — | decorator | `tcs.formSuccess` |
| `cmp:formError` | the form reports failure (`validation`, `formError`, `formNotConnected`), or the browser blocks a submit (new) | value, fields, errorCount | decorator + formTracking | `tcs.formError` |
| `cmp:search` | search form submit | xdm:searchTerm (redacted) | decorator | `tcs.search` |
| `cmp:change` | filter change | interaction, value, checked | decorator | `tcs.filterChange` |
| `app:error` | `script`: script error; `promise`: unhandled rejection; `api` (new): failed own request; `asset` (new): failed image, media, script or stylesheet | interaction, value (error name, status, `network` or element), dc:title, source | decorator + errorTracking | `tcs.applicationError` |
| `consent:update` | the CMP reports a change | analytics, personalization, marketing | `utils/consent.js` | none (Web SDK `setConsent`) |
| `cmp:personalizationDisplay` / `cmp:personalizationClick` | interface for a future decisioning integration | decisionScope, activityId, experienceId | `pushPersonalizationEvent` | `decisioning.proposition*` |

Limits: `app:error` at most 5 per kind (script errors keep their own cap of 5), each failure once; API failures are same-origin requests that fail on the network, answer 5xx, or answer 4xx on `.json` / `.plain.html` (a 404 of an HTML page, such as the root page lookup of KB-D-078, isn't reported).

## Tracking Matrix

| Requirement | Event | Fields | Status |
| --- | --- | --- | --- |
| Data layer initialization | — | `window.adobeDataLayer` array | Implemented (existing, `initDataLayer`) |
| Page load: pageName, pageURL, language, pageType | page entry, `page:view` | pageName, pageURL, xdm:language / language, xdm:template / pageType | Implemented (existing; on `page:view` new) |
| Page load: referrer | page entry, `page:view` | referrer, referrerType | Implemented (new) |
| JavaScript errors, promise rejections | `app:error` | interaction script / promise | Implemented (existing) |
| API failures | `app:error` | interaction api, value, source | Implemented (new) |
| Asset load failures | `app:error` | interaction asset, value, source, assetType | Implemented (new) |
| Internal, external, CTA links | `cmp:click` | linkCategory, xdm:linkType, cta, ctaType | Implemented (new fields) |
| Header navigation, mega menu, utility navigation, logo | `cmp:click` | navType, navLevel, navParent | Implemented (new fields) |
| Footer, social, legal links | `cmp:click` | footerType, socialNetwork | Implemented (new fields) |
| Cards, featured content, newsroom, events, investor cards | `cmp:click` | cardList, cardStyle, cardFeatured, cardCategory, position | Implemented (new fields); newsroom, event and investor cards are List / Cards blocks told apart by `cardCategory` (the content type) |
| Video start, pause, progress, complete | `cmp:media`, `cmp:mediaProgress` | milestone, mediaType, mediaName, duration | Implemented for file videos (new fields); YouTube / Vimeo: not tracked beyond the play button (user's choice) |
| Form start, field interaction, validation error, submit success, submit failure | `cmp:formStart`, `cmp:formField`, `cmp:formError`, `cmp:formSuccess` | fieldName, fields, value | Implemented (field interaction and browser validation new) |
| PDF, PPT, Excel downloads | `cmp:click` | assetType, download, linkCategory download | Implemented (new fields) |
| Dynamic Media and OpenAPI assets | `cmp:click`, `cmp:media` | assetSource openapi / dynamic-media, assetId | Implemented (new fields); EDAM itself not adopted (KB-D-064), delivery URLs are recognised wherever they appear |
| All events to `window.adobeDataLayer` | all | — | Implemented |
| Payload standards | all | see Data Layer Schema | Implemented as flat fields (user's choice) |

## Block-wise Implementation

No block pushes clicks itself; every block is covered by the central listeners. What each block adds:

| Block | What is tracked | MarTech fields |
| --- | --- | --- |
| Header (`header`, `tcs-header`) | Logo, TATA Group link, menu toggle, menu levels 1–3, drill-down and back, header search (`cmp:search`), header Canvas | navArea, navType, navLevel, navParent; linkCategory |
| Footer (`footer`) | Footer link lists, social links (Social Links sheet), footer bar legal links, footer Canvas | footerType, socialNetwork; linkCategory |
| List, Cards (`list`, `cards`) | Card and CTA clicks with position, previous / next | cardList, cardStyle, cardFeatured, cardCategory (`data-cmp-category`); asset fields on report downloads |
| Filter List (`filter-list`) | Filter pills, options (`cmp:change`), load more | linkCategory on result cards |
| Hero, Teaser, Page Header, Button (`hero`, `teaser`, `page-header`, `button-block`) | CTA and link clicks; Page Header listen / download / share | cta, ctaType, linkCategory, asset fields |
| Video (`video`) | Play, pause, progress, end of DAM / file videos; YouTube / Vimeo playback toggle click | milestone, mediaType, mediaName, mediaSource, duration |
| Embed (`embed`) | Placeholder play button click | linkCategory (external) |
| Form Variations (`form-variations`) | Start, field interaction, submit, success, failure with reason, validation errors with field names | fieldName, fieldType, fields, errorCount |
| Conversation Canvas (`conversation-canvas`) | Search (`cmp:search`), quick action and tag clicks | navType `canvas` in the header; footerType `canvas` in the footer |
| Accordion, Tabs, Gen Carousel, Modal | `cmp:show` / `cmp:hide`, previous / next / pause | — |
| Media Contacts, Configurable Media Contacts | Contact links recorded by kind (email / phone) only | none (contact links get no provider fields) |
| Anchor List, Table List, Quote, Testimonial, History Timeline, Image Collage | Link clicks | linkCategory (anchor for in-page links), cta |
| Any block | Asset load failures of its images and media | `app:error` asset |

## Adobe Analytics Mapping

Two equivalent routes; use one, never both, or events are counted twice ([data-layer-and-analytics.md](./data-layer-and-analytics.md#xdm-mapping-and-the-web-sdk-bridge-kb-d-074-not-configured)):

1. **Adobe Tags with the ACDL extension:** rules on the data layer events (`page:view`, `cmp:click`, …) read `event.eventInfo` and the computed state (`getState(eventInfo.path)`), and set Analytics variables (AppMeasurement or the Web SDK extension's XDM / `data.__adobe.analytics`).
2. **The Web SDK bridge** (`utils/web-sdk.js`, KB-D-074): `utils/xdm.js` maps each event to XDM; Analytics receives the standard fields (`web.webPageDetails`, `web.webInteraction`, `web.webReferrer`) automatically and the `_{tenant}.tcs` fields through processing rules or the datastream mapping.

| Data layer | XDM (bridge) | Analytics (automatic with XDM, or Tags rule) |
| --- | --- | --- |
| `page:view` pageName | `web.webPageDetails.name` | pageName |
| pageURL | `web.webPageDetails.URL` | page URL (`g`) |
| siteSection | `web.webPageDetails.siteSection` | channel |
| referrer | `web.webReferrer.URL` | referrer (`r`) |
| `cmp:click` dc:title | `web.webInteraction.name` | link name (`pev2`) |
| xdm:linkURL | `web.webInteraction.URL` | link URL (`pev1`) |
| xdm:linkType | `web.webInteraction.type` | link type (`pe`: `lnk_o`, `lnk_d`, `lnk_e`) |
| everything else | `_{tenant}.tcs.page` / `.component` / `.interaction` | eVars, props and events (SDR below) |

## Adobe Web SDK and Tags (aem-martech plugin)

KB-D-080 (approved by the user on 3 December 2026, option A): Adobe's [aem-martech](https://github.com/adobe-rnd/aem-martech) plugin, set up as in the Experience League tutorial [AEM Edge Delivery Services MarTech plugin](https://experienceleague.adobe.com/en/docs/platform-learn/tutorial-one-adobe/assetmgmt/assetm1/ex5), with the tutorial's out-of-the-box data layer entry.

| Part | Where | What |
| --- | --- | --- |
| Plugin | `plugins/martech` (git subtree; update with `git subtree pull --squash --prefix plugins/martech https://github.com/adobe-rnd/aem-martech.git main`) | Web SDK (alloy 2.31.1), ACDL library (3.0.1), Tags loader; not edited, not linted |
| Settings | `scripts/martech/martechConfig.js` | Datastream, IMS Org ID and Tags library per environment: dev (localhost) and stage (`*.aem.page`) set, prod (`*.aem.live`, production domain) off |
| Start-up | `scripts/martech/adobeMartech.js`, called by `scripts/scripts.js` | Eager: only with the page metadata `target` (Adobe Target, the page hidden until the offers apply, 1 second at most). Lazy: ACDL library, Web SDK, the out-of-the-box entry, the page view (not awaited). Delayed: the Tags library. Never on author (Universal Editor) |
| Web SDK instance | `martechAlloy` (`ALLOY_INSTANCE_NAME`) | Not `alloy`: the Tags library's own Web SDK extension uses `alloy` and, with the same name, took over the plugin's instance after it loaded, so the plugin's events went to the Tags property's datastream |
| Consent | `defaultConsent: 'in'` (the user's choice) | Collects without asking until a CMP calls `updateMartechConsent({ collect, marketing, personalize, share })` |
| Bridge | `scripts/delayed.js` | The project's Web SDK bridge (KB-D-074) stays off while the plugin runs (`<html data-martech="aem-martech">`) |

Out-of-the-box data layer entry (pushed in the lazy phase, merged into every Web SDK event):

```json
{
  "pageContext": { "pageType": "home", "pageName": "Home", "eventType": "visibilityHidden", "maxXOffset": 0, "maxYOffset": 0, "minXOffset": 0, "minYOffset": 0 },
  "_experienceplatform": { "identification": { "core": { "ecid": null } } },
  "web": { "webPageDetails": { "name": "Home", "URL": "https://…/en/" }, "webReferrer": { "URL": "https://…/previous-page" } }
}
```

Project adaptations of the plugin (verified in the browser on 3 December 2026):

| Plugin default | Problem found | Adaptation |
| --- | --- | --- |
| Every data layer event is sent to the Web SDK | The project's `cmp:*`, `page:view`, `app:error` events have no `xdm`: they would be empty Experience Events, `page:view` a second page view | `shouldProcessEvent`: only events with an `xdm` object (the plugin's `pushEventToDataLayer` format) |
| `includeDataLayerState`: the state merged into the XDM shallowly | The entry's `web` replaced the Web SDK's: a link click lost `web.webInteraction`; the project's `page` / `component` entries (not XDM) were sent | `includeDataLayerState: false`; `onBeforeEventSend` deep-merges the state without `page` / `component` (`mergeXdm`, `xdmStateOf`) |
| The tutorial pushes `window.location.href` | The URL carries query strings (search terms) | URL and referrer without query string or fragment |

What is sent (local preview, datastream of the dev settings, status 200 / 204): one `web.webpagedetails.pageViews` per page (page name, URL, referrer, device, environment, `pageContext`), one `web.webinteraction.linkClicks` per link click (the Web SDK's automatic click collection, with `webInteraction` name, URL, type, region). Cookies: `kndctr_<org>_identity`, `kndctr_<org>_cluster`, `AMCV_<org>` (ECID).

### Validate in the browser console

1. Open a page on the local preview or the feature preview (`https://sravan--tcs-corp--sradha-tcs.aem.page/…`), F12, Console (Preserve log on). The Web SDK logs `[alloy]` lines there on `*.aem.page` and localhost (its debug mode).
2. Run:

```js
// what is loaded (martechAlloy: the plugin's Web SDK; alloy: the Tags library's own, if it has one)
({ plugin: document.documentElement.dataset.martech, webSdk: typeof martechAlloy, tagsWebSdk: typeof alloy, instances: window.__alloyNS, acdl: typeof adobeDataLayer.getState, tags: typeof _satellite, tagsBuild: window._satellite?.buildInfo?.buildDate });

// the out-of-the-box data layer entry and the computed state
adobeDataLayer.find((e) => e && e.pageContext);
adobeDataLayer.getState();

// the visitor's ECID (Experience Cloud ID)
martechAlloy('getIdentity').then((r) => r.identity.ECID);

// send a test event and see the Edge response
martechAlloy('sendEvent', { xdm: { eventType: 'web.webinteraction.linkClicks', web: { webInteraction: { name: 'console test', type: 'other', linkClicks: { value: 1 } } } } }).then(console.log);

// an event in the plugin's data layer format (forwarded to the Web SDK)
adobeDataLayer.push({ event: 'test-event', xdm: { eventType: 'web.webinteraction.linkClicks', web: { webInteraction: { name: 'data layer test', type: 'other', linkClicks: { value: 1 } } } } });

// Tags debugging (rules in the console)
_satellite.setDebug(true);
```

3. Network tab, filter `adobedc` (check `configId`: `4d0ef298…` is the plugin's datastream, any other is the Tags library's): the first request of a visitor is `POST …/ee/v1/interact?configId=<datastream>` (200, returns the ECID), the next ones `POST …/ee/…/v1/collect?configId=<datastream>` (204). Open a request, Payload: `events[0].xdm.eventType`, `events[0].xdm.web`.
4. Adobe Experience Platform Debugger (browser extension) or Assurance: the events per datastream; in AEP: Customer > Profiles > Browse, identity namespace ECID, the ECID from step 2, Events (as in the tutorial).

### Known issues and next steps

| Issue | Impact | Next step |
| --- | --- | --- |
| The development Tags library has its own Web SDK (instance `alloy`, datastream `8b23fe54…`, another sandbox's edge domain) | Every link click is collected twice, in two datastreams; its URL keeps the query string. With the plugin's instance also named `alloy`, the plugin's events went to that datastream (fixed: `martechAlloy`) | Remove the Web SDK extension from the Tags property (the tutorial's property has only the ACDL extension) or turn off its click collection (Blocked: Tags property owner) |
| `_experienceplatform` and the `com.adobe.reactor.dataElements.ECID` data element come from the tutorial | The ECID field stays empty and the `_experienceplatform` fields are dropped unless the org's schema and Tags property have them | Confirm the tenant id and the data element with the AEP schema and Tags owners |
| `defaultConsent: 'in'` without a CMP | ECID cookies and data collection before consent (GDPR for the EU locales) | A CMP calling `updateMartechConsent` before production |
| The project's events (`cmp:click`, `cmp:media`, forms, errors) aren't sent | Analytics sees page views and the Web SDK's link clicks only | Map them with `utils/xdm.js` and push them with an `xdm` object (next step) |
| Production | Off on `*.aem.live` and the production domain | A production datastream and Tags library in `martechConfig.js` |

## SDR Mapping

**Proposed, to be confirmed by the measurement plan.** The report suite, its existing variable allocation and the business KPIs aren't recorded in the repository, so the variable slots below are a proposal for the analytics owner, not a configuration.

| Proposed variable | Description | Source field | Set on |
| --- | --- | --- | --- |
| eVar1 / prop1 | Page name | pageName | `page:view` |
| eVar2 | Page type | pageType / xdm:template | `page:view` |
| eVar3 | Language | language | `page:view` |
| eVar4 | Site section, sub section | siteSection, subSection | `page:view` |
| eVar5 | Country, region | country, region | `page:view` |
| eVar6 | Content type | contentType | `page:view` |
| eVar7 | Referrer type | referrerType | `page:view` |
| eVar10 / prop10 | Component id and type | path, component `@type` | `cmp:*` |
| eVar11 | Interaction | interaction | `cmp:*` |
| eVar12 | Link category | linkCategory | `cmp:click` |
| eVar13 | CTA variant | ctaType | `cmp:click` |
| eVar14 | Navigation area, type, level | navType, navLevel, navParent | `cmp:click` |
| eVar15 | Footer area, social network | footerType, socialNetwork | `cmp:click` |
| eVar16 | Card style, category, position | cardStyle, cardCategory, position | `cmp:click` |
| eVar17 | Asset type, source, id | assetType, assetSource, assetId | `cmp:click` |
| eVar18 | Media name, milestone | mediaName, milestone | `cmp:media*` |
| eVar19 | Form name, field | dc:title, fieldName | `cmp:form*` |
| eVar20 | Error type, value, source | interaction, value, source | `app:error` |
| eVar21 | Internal search term | xdm:searchTerm (redacted) | `cmp:search` |
| eVar22 | Breakpoint | breakpoint | `cmp:click` |
| event1 | Page views (custom, if needed) | `page:view` | `page:view` |
| event2 | CTA clicks | cta = true | `cmp:click` |
| event3 | Downloads | download = true | `cmp:click` |
| event4 | Navigation clicks | navArea = header | `cmp:click` |
| event5 / event6 / event7 | Video start / complete / progress milestones | milestone | `cmp:media*` |
| event8 / event9 / event10 / event11 | Form start / field interaction / success / error | event | `cmp:form*` |
| event12 | Internal searches | `cmp:search` | `cmp:search` |
| event13 | Application errors | `app:error` | `app:error` |
| event14 | Card clicks | interaction = card | `cmp:click` |

## Testing Scenarios

| # | Scenario | Expected | Evidence |
| --- | --- | --- | --- |
| T1 | Unit tests of the MarTech classifiers (link category, CTA, navigation, footer, cards, assets, media milestones, API / asset / resource timing failures, referrer, XDM fields) | 22 tests pass | Passed, `npm test` 1 December 2026 (555 tests in total) |
| T2 | Page load | Page entry with pageName, pageURL, language, referrerType; `page:view` with the same fields | Passed, local preview (`/drafts/tcs-header`) |
| T3 | Early request failures (placeholders, social links, footer page 404) | `app:error` api once each, from the eager / lazy phase | Passed, local preview (Chromium) |
| T4 | Missing image, missing JSON fetch | `app:error` asset (img, path without query) and api (404) | Passed, local preview |
| T5 | Header logo, TATA Group link, menu toggle | navType logo, utility, menu-toggle; linkCategory internal / external | Passed, local preview (`/drafts/tcs-header-block`) |
| T6 | Menu levels 1–3, expand, drill-down, back | navType menu / megamenu, navLevel 1–3, navParent | Passed, local preview with menu markup injected (the draft nav page has no menu sections) |
| T7 | Footer social and legal links | footerType social (socialNetwork linkedin), legal | Passed, local preview with footer markup injected (the local footer page isn't published) |
| T8 | CTA download of an OpenAPI asset (pptx) | cta, ctaType secondary, linkCategory download, assetType ppt, assetSource openapi, assetId | Passed, local preview |
| T9 | List card click | cardList list, cardStyle, position, linkCategory | Passed, local preview (`/drafts/list-carousel`) |
| T10 | Video play, pause, play, end | milestones start, pause, resume, complete | Passed, local preview (synthetic media events) |
| T11 | Form field changes, Form Variations validation, browser validation | `cmp:formField` once per field; `cmp:formError` with fields | Passed, local preview (forms injected) |
| T12 | No duplicate events: one `cmp:click` per click with all providers | One event per click | Passed in T5–T9 (one event per action) |
| T13 | Real video playback, YouTube / Vimeo | Real `play` / `timeupdate` | Not recorded (headless browser without codecs) |
| T14 | Safari / Firefox error tracking (no responseStatus) | Fetch wrapper and element errors after the lazy phase | Not recorded |
| T15 | Feature preview, aem.page, Universal Editor preview | As T2–T12 with authored content; nothing in edit mode breaks | Blocked: branch not pushed |
| T16 | PageSpeed Insights on the feature preview | Score 100 kept | Blocked: branch not pushed |
| T17 | Adobe Debugger / Assurance with Tags | Rules fire once per event | Blocked: Tags property, report suite |

Console checks: `adobeDataLayer.filter((e) => e.event).map((e) => [e.event, e.eventInfo])`; `?dldebug` logs every entry and every rejected one.

## Risks

| Risk | Impact | Mitigation |
| --- | --- | --- |
| `window.fetch` is wrapped | Another script wrapping fetch, or code comparing `window.fetch` identity | The wrapper returns the original promise untouched, wraps once (`martechTracked`), only observes |
| Error noise from content gaps (missing sheets per locale) | Many `app:error` api events | Capped at 5 per kind, each failure once; they point at real configuration gaps |
| Safari / Firefox miss eager-phase failures | Lower error counts there | Documented; Chromium covers the majority; the RUM collector still sees 404 pages |
| Menu and footer classification depends on class names | Renaming `tcs-header-*` / `footer-*` classes silently changes `navType` / `footerType` | Unit tests name the classes; check `navigationTracking.js` / `footerTracking.js` when changing header or footer markup |
| More lazy-phase modules | A few KB of JavaScript after the first section | Loaded on demand after LCP; verify PageSpeed on the feature preview (T16) |
| Field names may be descriptive | A field name is reported (never its value) | Form fields are authored with neutral names; free text is sanitized |
| Two sending routes | Double counting in Analytics if Tags rules and the Web SDK bridge both send | Use one route (KB-D-074) |
| Two Web SDK instances (KB-D-080) | The plugin's and the Tags property's Web SDK both collect link clicks | Remove or align the Web SDK extension of the Tags property |
| Consent `in` (KB-D-080) | Collection before consent | A CMP before production |
| `scripts/martech/` outside the decorators / utils layering (KB-D-001) | Two places to look for analytics code | KB-D-079 (Proposed): the facade only registers and classifies; listeners and pushes stay central |

## Recommendations

1. Approve or reject KB-D-079 (the facade structure) before merging.
2. Agree the measurement plan and the SDR (eVar / prop / event slots) with the analytics owner; then configure the Tags rules or the Web SDK bridge, not both.
3. Add the content type metadata (`content-type`) consistently so `cardCategory` reports newsroom, event and investor cards reliably.
4. Give reporting-relevant blocks a stable Anchor ID so component ids don't shift.
5. Decide on YouTube / Vimeo tracking once a CMP exists (player APIs load only after consent and a play).
6. Publish the missing locale sheets (placeholders, social links) that the new API failure tracking reports.

## Adobe Analytics Onboarding Steps

1. Measurement plan: KPIs, reports, the SDR above confirmed or changed (owner: analytics lead).
2. Report suites (dev, stage, prod) and their variable configuration (Analytics admin).
3. Consent: a CMP and its adapter to `utils/consent.js` (`registerConsentProvider`); nothing is sent without analytics consent.
4. Route A, Tags: a Tags property with the Adobe Client Data Layer extension and the Web SDK (or Analytics) extension; rules per event of the catalog; the embed added in `scripts/delayed.js` (a decision log entry first). Route B, Web SDK bridge: a datastream with Analytics, the AEP schema with the `tcs` field group (fields of `utils/xdm.js`), the site's `web-sdk` sheet from `tools/web-sdk/web-sdk.template.csv`, metadata `web-sdk` = `on`.
5. Validate on the feature preview with the Adobe Experience Platform Debugger / Assurance: one hit per event, variables as in the SDR, no personal data.
6. Go live per locale; monitor `app:error` and the hit volume.

## Rollback Plan

| Level | Action | Effect |
| --- | --- | --- |
| Turn off the MarTech fields only | In `scripts/scripts.js`, import `../decorators/data-layer-decorator.js` again and call `trackInteractions()` instead of `initDataLayer()` | The data layer as before the change (KB-D-074); no new fields or events |
| Turn off one module | Remove its `addEventContext` line (or `trackErrors()` / `trackForms()`) in `scripts/martech/datalayer.js` | Its fields or events stop; the others keep working |
| Full revert | Revert the MarTech commit on the branch (or `main` after merge); Code Sync deploys it | Code as before; no content change needed (no models or content were changed) |
| Web SDK and Tags off (KB-D-080) | Set the environment to `null` in `scripts/martech/martechConfig.js` (or remove the three `loadAdobeMartech` calls in `scripts/scripts.js`) | Nothing is sent; the data layer stays |

Nothing in the content, the models or the site configuration depends on this change, so a rollback needs no content action.

## Related

- [martech-implementation-guide.md](./martech-implementation-guide.md): the step-by-step implementation with the code of every module and change
- PDF versions: [martech-implementation.pdf](./pdf/martech-implementation.pdf), [martech-implementation-guide.pdf](./pdf/martech-implementation-guide.pdf) (generated from these pages on 1 December 2026; regenerate them when the pages change)
- [data-layer-and-analytics.md](./data-layer-and-analytics.md): the data layer, ids, privacy, XDM mapping and Web SDK bridge
- [decision-log.md](./decision-log.md): KB-D-074 (data layer and Web SDK readiness), KB-D-079 (MarTech facade, Proposed), KB-D-064 (EDAM not adopted), KB-D-001 (code structure)
- [security-privacy-consent.md](./security-privacy-consent.md), [personalization.md](./personalization.md), [performance.md](./performance.md)
- [decorators/README.md](../../../decorators/README.md), [utils/README.md](../../../utils/README.md), [AGENTS.md](../../../AGENTS.md) (Data layer)
