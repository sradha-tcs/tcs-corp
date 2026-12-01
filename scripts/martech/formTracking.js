/**
 * Form tracking, besides what the data layer decorator pushes (cmp:formStart, cmp:submit,
 * cmp:formSuccess, cmp:formError from form:result):
 * - cmp:formField: the first completed interaction (change) with each field of a form, by its
 *   name and type, never its value
 * - the invalid fields (names) of a cmp:formError with the reason validation (Form Variations)
 * - cmp:formError with the reason validation for forms the browser validates (no novalidate),
 *   once per submit attempt
 * Search forms and filters (data-cmp-interaction) are left out, as by the decorator.
 */
import { pushComponentEvent } from '../../utils/analytics.js';
import { getComponentContext } from '../../decorators/data-layer-decorator.js';

const SKIPPED_TYPES = new Set(['hidden', 'submit', 'button', 'reset', 'image', 'search']);

const isSearchForm = (form) => !!form && (form.matches('[role="search"]') || !!form.querySelector('input[type="search"]'));

/** a form the data layer tracks: in a block, not switched off, not a search */
const trackedForm = (form) => form instanceof HTMLFormElement && !!form.closest('.block')
  && !form.closest('[data-analytics="off"]') && !isSearchForm(form);

/** the form's name in the data layer, as the decorator's cmp:submit */
const formTitle = (form) => form.getAttribute('aria-label')
  || document.getElementById(form.getAttribute('aria-labelledby') || '')?.textContent.trim()
  || form.id || form.closest('.block')?.dataset.blockName || 'form';

/**
 * The names of a form's invalid fields (pure on the list): unique, without empty names.
 * @param {Array<{ name?: string }>} fields
 * @returns {string[]}
 */
export const fieldNames = (fields) => [...new Set([...fields].map((f) => f?.name).filter(Boolean))];

/**
 * Whether a field interaction is reported (pure on the field's attributes).
 * @param {{ name?: string, type?: string, interaction?: string }} field
 */
export const reportsField = ({ name, type, interaction } = {}) => !!name && !interaction
  && !SKIPPED_TYPES.has(String(type || '').toLowerCase());

const fieldsSeen = new WeakMap();

function onFieldChange(e) {
  const field = e.target;
  const form = field?.form;
  if (!trackedForm(form)) return;
  const { name, type, dataset } = field;
  if (!reportsField({ name, type, interaction: dataset?.cmpInteraction })) return;
  const seen = fieldsSeen.get(form) || new Set();
  fieldsSeen.set(form, seen);
  if (seen.has(field.name)) return;
  seen.add(field.name);
  pushComponentEvent('cmp:formField', getComponentContext(form).componentId, {
    interaction: 'field',
    'dc:title': formTitle(form),
    fieldName: field.name,
    fieldType: field.type || field.tagName.toLowerCase(),
  });
}

// the browser's own validation: invalid fires per field; one event per form and attempt
const pending = new Map();
function onInvalid(e) {
  const field = e.target;
  const form = field?.form;
  // novalidate forms (Form Variations) announce their validation with form:result
  if (!trackedForm(form) || form.noValidate) return;
  if (!pending.has(form)) {
    pending.set(form, []);
    setTimeout(() => {
      const fields = pending.get(form);
      pending.delete(form);
      pushComponentEvent('cmp:formError', getComponentContext(form).componentId, {
        'dc:title': formTitle(form),
        value: 'validation',
        fields: fieldNames(fields),
        errorCount: fields.length,
      });
    }, 0);
  }
  pending.get(form).push(field);
}

/**
 * The form result context provider: the invalid field names of a validation error.
 * @param {Element} el the element that announced form:result (the form)
 * @param {{ ok?: boolean, reason?: string }} detail
 */
export function formResultContext(el, detail) {
  if (detail.ok || detail.reason !== 'validation') return {};
  const form = el.closest('form') || el.querySelector?.('form');
  const invalid = form ? [...form.querySelectorAll('[aria-invalid="true"]')] : [];
  return invalid.length ? { fields: fieldNames(invalid), errorCount: invalid.length } : {};
}

let listening = false;

/** listens for field interactions and the browser's validation (once) */
export function trackForms() {
  if (listening) return;
  listening = true;
  document.addEventListener('change', onFieldChange, true);
  document.addEventListener('invalid', onInvalid, true);
}
