/*
 * Site addition to the AEM Forms block (not part of adobe-rnd/aem-boilerplate-forms): a form whose
 * Submit URL is set posts its data there as JSON, { formTitle, data }, as the Form Variations
 * block's Submit action did, instead of the AEM submit action (which needs the AEM publish host in
 * code). The form's own rules, validation and messages stay in use; the outcome is announced with
 * a bubbling form:result event for the data layer (decorators/data-layer-decorator.js).
 */
import { isSafeUrl } from '../../utils/links.js';
import { getPlaceholders } from '../../utils/placeholders.js';
import { submitFailure, submitSuccess } from './submit.js';

/**
 * The form's title as authored (its Form Title / Heading, else its Title or label), sent next
 * to the data so the receiver can tell the forms apart; '' without one.
 * @param {object} formDef the form definition
 * @returns {string}
 */
export function formTitleOf(formDef) {
  const title = formDef?.properties?.formHeading || formDef?.title
    || formDef?.properties?.['jcr:title'] || formDef?.label?.value;
  return typeof title === 'string' ? title.trim() : '';
}

/**
 * The form's Submit URL (form properties, `submitUrl`) when it is a safe http(s) or site URL.
 * @param {object} formDef the form definition
 * @returns {string}
 */
export function submitUrlOf(formDef) {
  const url = String(formDef?.properties?.submitUrl ?? '').trim();
  return url && isSafeUrl(url) && !/^(mailto|tel):/i.test(url) ? url : '';
}

/**
 * The form's data with each Saved Entries panel (components/saved-entries) as the list of its
 * saved entries, under the panel's name, instead of its fields' current values.
 * @param {object} data the runtime's data (exportData)
 * @param {{ name: string, entries: object[], fields: string[] }[]} panels the Saved Entries panels
 * @returns {object}
 */
export function withSavedEntries(data, panels) {
  const result = { ...data };
  panels.forEach(({ name, entries, fields }) => {
    fields.forEach((field) => { delete result[field]; });
    result[name] = entries;
  });
  return result;
}

/**
 * The units of the form's Score fields (components/score), sent as {name}Unit; the Score fields
 * of a Saved Entries panel are sent with its entries.
 * @param {HTMLFormElement} form
 * @returns {object}
 */
export function scoreUnitsOf(form) {
  return Object.fromEntries([...form.querySelectorAll('select[data-score-unit]')]
    .filter((select) => !select.closest('[data-saved-entries-name]'))
    .map((select) => [select.dataset.scoreUnit, select.value]));
}

/**
 * The data without the fields a condition hides (tcs-conditions.js: Show only if dropdown value
 * equals), nor their units.
 * @param {object} data
 * @param {HTMLFormElement} form
 * @returns {object}
 */
export function withoutHidden(data, form) {
  const result = { ...data };
  form.querySelectorAll('[data-condition-hidden="true"]').forEach((wrapper) => {
    wrapper.querySelectorAll('[name]').forEach((field) => { delete result[field.name]; });
    const panel = wrapper.dataset.savedEntriesName;
    if (panel) delete result[panel];
  });
  return result;
}

/** the form's Saved Entries panels: their name, saved entries, fields and minimum */
const savedEntriesOf = (form) => [...form.querySelectorAll('[data-saved-entries-name]')]
  .filter((panel) => !panel.closest('[hidden], [data-visible="false"]'))
  .map((panel) => ({
    panel,
    name: panel.dataset.savedEntriesName,
    min: Number(panel.dataset.savedEntriesMin) || 0,
    entries: JSON.parse(panel.dataset.savedEntries || '[]'),
    fields: [...panel.querySelectorAll('[name]')].map((field) => field.name),
  }));

const announce = (form, ok, reason = '') => form.dispatchEvent(new CustomEvent('form:result', {
  bubbles: true, detail: { ok, reason },
}));

/**
 * The form's runtime model (rules engine): given, or, as the rules engine builds it in a worker
 * after the form is shown, looked up by the form's id when the visitor submits.
 */
async function modelOf(form, afbForm) {
  if (afbForm) return afbForm;
  const { getFormModel } = await import('./rules/index.js');
  return getFormModel(form.dataset.id) || null;
}

/**
 * Sends the form to its Submit URL when one is set: the submit buttons check the form (its rules
 * show the errors and the first wrong field gets the focus), then POST { formTitle, data }.
 * @param {HTMLFormElement} form the rendered form
 * @param {object} [afbForm] the form's runtime model (rules engine), when already built
 * @param {object} formDef the form definition
 */
export function useSubmitUrl(form, afbForm, formDef) {
  const url = submitUrlOf(formDef);
  if (!url || !form) return;
  form.dataset.submitUrl = url;
  const formTitle = formTitleOf(formDef);

  // the capture phase: before the rules engine's own click handling sends the form to AEM
  form.addEventListener('click', async (event) => {
    const button = event.target.closest('button[type="submit"]');
    if (!button || !form.contains(button)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (form.dataset.submitting === 'true') return;
    const model = await modelOf(form, afbForm);
    if (!model) return;

    const invalid = model.validate();
    if (invalid?.length) {
      announce(form, false, 'validation');
      form.querySelector('[aria-invalid="true"], :invalid:not(fieldset)')?.focus();
      return;
    }
    // each Saved Entries panel needs its Minimum entries
    const t = await getPlaceholders();
    const panels = savedEntriesOf(form);
    const short = panels.find(({ entries, min }) => entries.length < min);
    if (short) {
      announce(form, false, 'validation');
      const status = short.panel.querySelector('.saved-entries-status');
      if (status) status.textContent = t('repeaterMinimum', 'Save at least {count} entries.', { count: short.min });
      short.panel.querySelector('.saved-entries-save')?.focus();
      return;
    }

    form.dataset.submitting = 'true';
    button.disabled = true;
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          formTitle,
          data: withoutHidden({
            ...withSavedEntries(model.exportData(), panels), ...scoreUnitsOf(form),
          }, form),
        }),
      });
      if (!response.ok) throw new Error(`${response.status}`);
      announce(form, true);
      submitSuccess({ payload: {} }, form);
      panels.forEach(({ panel }) => panel.dispatchEvent(new CustomEvent('saved-entries:clear')));
      form.querySelectorAll('.score-wrapper').forEach((field) => field.dispatchEvent(new CustomEvent('score:reset')));
    } catch (error) {
      announce(form, false, 'formError');
      submitFailure(error, form);
    }
  }, true);
}
