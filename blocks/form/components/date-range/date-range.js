/*
 * Date Range (site component of the AEM Forms block, fd:viewType date-range): a Date Input with a
 * Date range role, as the Form Variations calendar had it. A Start date is today or later; an
 * End date is after the nearest Start date above it (in the same panel), else today or later.
 * The rule is the field's minimum in the forms runtime, so the date picker blocks the other days
 * and the runtime shows the error ("Choose today or a later date." / "Choose a date after ...").
 */
import { subscribe } from '../../rules/index.js';
import { getPlaceholders } from '../../../../utils/placeholders.js';
import { isoDate, rangeMinimum } from '../../tcs-dates.js';

const CHANGED = 'form-date-range:change';

/** the Start date field an End date follows: the nearest one above it in the same panel */
function startOf(fieldDiv) {
  const panel = fieldDiv.parentElement;
  const siblings = [...(panel?.children || [])];
  const at = siblings.indexOf(fieldDiv);
  return siblings.slice(0, at).reverse().find((el) => el.dataset.dateRange === 'start') || null;
}

export default async function decorate(fieldDiv, fieldJson, container, formId) {
  const role = fieldJson?.properties?.dateRange === 'end' ? 'end' : 'start';
  fieldDiv.dataset.dateRange = role;
  const t = await getPlaceholders();

  subscribe(fieldDiv, formId, (element, model, event) => {
    if (!model) return;
    const form = element.closest('form');
    const startDiv = role === 'end' ? startOf(element) : null;
    const apply = () => {
      const start = startDiv ? form?.querySelector(`#${CSS.escape(startDiv.dataset.id)}`)?.value || '' : '';
      const { min, reason } = rangeMinimum(role, start, isoDate(new Date()));
      const label = startDiv?.querySelector('label')?.textContent?.replace(/\*$/, '').trim();
      model.minimum = min;
      // the date picker's first day (the runtime doesn't pass a changed minimum to the input)
      const input = element.querySelector('input');
      if (input) input.min = min;
      model.constraintMessage = {
        type: 'minimum',
        message: reason === 'start'
          ? t('dateAfterStart', 'Choose a date after {start}.', { start: label || t('startDate', 'the start date') })
          : t('dateNotPast', 'Choose today or a later date.'),
      };
      // a date already chosen is checked again against its new first day
      if (model.value) model.validate();
    };
    if (event === 'register') {
      apply();
      // an End date follows its Start date
      if (startDiv) form?.addEventListener(CHANGED, (e) => { if (e.detail === startDiv) apply(); });
    } else if (event === 'change' && role === 'start') {
      form?.dispatchEvent(new CustomEvent(CHANGED, { detail: element }));
    }
  }, { listenChanges: true });

  return fieldDiv;
}
