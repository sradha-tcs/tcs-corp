/**
 * The MarTech API for integrations (a future Adobe Tags custom code module, a CMP adapter, an
 * experiment): the data layer functions of utils/analytics.js and the component context of the
 * data layer decorator, in one place. Blocks keep describing interactions with data-cmp-*
 * attributes and push only state the central code can't know (AGENTS.md, Data layer).
 */
import { pushComponentEvent } from '../../utils/analytics.js';
import { getComponentContext } from '../../decorators/data-layer-decorator.js';

export {
  SCHEMA_VERSION, EVENT_NAMESPACES, createDataLayerEvent, validateDataLayerEvent,
  pushDataLayerEvent, pushComponentEvent, pushComponents, pushPersonalizationEvent,
} from '../../utils/analytics.js';
export { getComponentContext } from '../../decorators/data-layer-decorator.js';

/**
 * Pushes an event about the component an element belongs to (its card, slide or block).
 * @param {string} event namespace:name, e.g. cmp:show
 * @param {Element} el
 * @param {Object} [info] more eventInfo fields (flat)
 * @returns {Object|null} the pushed entry
 */
export const trackComponentEvent = (event, el, info = {}) => pushComponentEvent(
  event,
  getComponentContext(el).componentId,
  info,
);
