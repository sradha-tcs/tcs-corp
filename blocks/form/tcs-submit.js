/*
 * Site addition to the AEM Forms block (not part of adobe-rnd/aem-boilerplate-forms): a form whose
 * Submit URL is set posts its data there as JSON, { formTitle, data }, as the Form Variations
 * block's Submit action did, instead of the AEM submit action (which needs the AEM publish host in
 * code). The form's own rules, validation and messages stay in use; the outcome is announced with
 * a bubbling form:result event for the data layer (decorators/data-layer-decorator.js).
 */
import { isSafeUrl } from '../../utils/links.js';
import { submitFailure, submitSuccess } from './submit.js';

/**
 * The form's title as authored (its Title, else its label), sent next to the data so the receiver
 * can tell the forms apart; '' without one.
 * @param {object} formDef the form definition
 * @returns {string}
 */
export function formTitleOf(formDef) {
  const title = formDef?.title ?? formDef?.properties?.['jcr:title'] ?? formDef?.label?.value;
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

    form.dataset.submitting = 'true';
    button.disabled = true;
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ formTitle, data: model.exportData() }),
      });
      if (!response.ok) throw new Error(`${response.status}`);
      announce(form, true);
      submitSuccess({ payload: {} }, form);
    } catch (error) {
      announce(form, false, 'formError');
      submitFailure(error, form);
    }
  }, true);
}
