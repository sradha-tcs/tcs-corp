/**
 * The MarTech foundation's entry point (loaded by scripts/scripts.js at the start of the lazy
 * phase): initializes the Adobe Client Data Layer array (window.adobeDataLayer, the standard way,
 * so entries pushed before Adobe Tags and its ACDL extension load are processed by them), adds the
 * context providers of the tracking modules to the data layer decorator's listeners (one listener
 * per interaction: nothing is tracked twice), starts the form and error tracking and then the
 * page entry and the document listeners (decorators/data-layer-decorator.js).
 * Architecture, event catalog and Analytics mapping:
 * docs/handover/knowledge-base/martech-implementation.md.
 */
import { addEventContext, trackInteractions } from '../../decorators/data-layer-decorator.js';
import { clickContext } from './clickTracking.js';
import { navigationClickContext } from './navigationTracking.js';
import { footerClickContext } from './footerTracking.js';
import { cardClickContext } from './cardTracking.js';
import { assetClickContext } from './assetTracking.js';
import { mediaContext } from './videoTracking.js';
import { formResultContext, trackForms } from './formTracking.js';
import { trackErrors } from './errorTracking.js';

export { trackBlocks, trackInteractions } from '../../decorators/data-layer-decorator.js';

/** the data layer array (created when missing) */
export function getDataLayer() {
  window.adobeDataLayer = window.adobeDataLayer || [];
  return window.adobeDataLayer;
}

let started = false;

/** starts the data layer and all tracking (once) */
export function initDataLayer() {
  if (started) return;
  started = true;
  getDataLayer();
  [clickContext, navigationClickContext, footerClickContext, cardClickContext, assetClickContext]
    .forEach((provider) => addEventContext('click', provider));
  addEventContext('media', mediaContext);
  addEventContext('formResult', formResultContext);
  trackErrors();
  trackForms();
  trackInteractions();
}
