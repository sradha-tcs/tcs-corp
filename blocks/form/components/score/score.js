/*
 * Score (site component of the AEM Forms block, fd:viewType score): a Number Input with a unit
 * selector beside it (e.g. CGPA / Percentage), as the Form Variations Combined Input Field. The
 * number is the field's value; the unit is sent as {name}Unit (tcs-submit.js, saved-entries.js
 * read data-score-unit). CGPA is checked from 0 to 10, Percentage from 0 to 100 (the field's
 * minimum and maximum in the forms runtime, with their messages); a changed unit checks the
 * number again.
 */
import { subscribe } from '../../rules/index.js';
import { getPlaceholders } from '../../../../utils/placeholders.js';
import { unitRange } from '../../tcs-score.js';

const listOf = (value) => String(value || '').split(',').map((item) => item.trim()).filter(Boolean);

export default async function decorate(fieldDiv, fieldJson, container, formId) {
  const input = fieldDiv.querySelector('input');
  if (!input) return fieldDiv;
  const t = await getPlaceholders();
  const units = listOf(fieldJson?.properties?.scoreUnits);
  const choices = units.length ? units : ['CGPA', 'Percentage'];
  const name = fieldJson?.name || input.name;
  const label = fieldDiv.querySelector('label')?.textContent?.replace(/\*$/, '').trim() || name;

  const unit = document.createElement('select');
  unit.className = 'score-unit';
  unit.name = `${name}Unit`;
  unit.dataset.scoreUnit = `${name}Unit`;
  unit.setAttribute('aria-label', `${label} ${t('formUnit', 'unit')}`);
  choices.forEach((choice) => unit.append(new Option(choice, choice)));
  // the unit isn't the field's value: its change stays here (the forms runtime would take the
  // unit for the number)
  unit.addEventListener('change', (event) => event.stopPropagation());

  const row = document.createElement('div');
  row.className = 'score-row';
  input.replaceWith(row);
  row.append(input, unit);
  fieldDiv.classList.add('score-wrapper');

  subscribe(fieldDiv, formId, (element, model, event) => {
    if (!model || event !== 'register') return;
    const apply = () => {
      const range = unitRange(unit.value, t);
      // the messages first: setting a limit checks the number at once
      if (range) {
        model.constraintMessage = { type: 'minimum', message: range.message };
        model.constraintMessage = { type: 'maximum', message: range.message };
      }
      model.minimum = range ? range.min : undefined;
      model.maximum = range ? range.max : undefined;
      // the browser's own range on the number too (the runtime doesn't pass a changed one to the
      // input): Save Details' ready state checks it (components/saved-entries)
      if (range) {
        input.min = String(range.min);
        input.max = String(range.max);
      } else {
        input.removeAttribute('min');
        input.removeAttribute('max');
      }
      // a number already typed is checked again for the new unit (set again, so the runtime
      // shows the new unit's message: validate() alone keeps an error already shown)
      const { value } = model;
      if (value !== null && value !== undefined && value !== '') {
        model.value = null;
        model.value = value;
      }
    };
    unit.addEventListener('change', () => {
      apply();
      // the unit's own change stops here (the runtime would take it as the score): the panel hears
      // this one instead
      fieldDiv.dispatchEvent(new CustomEvent('score:unit-change', { bubbles: true }));
    });
    apply();
  });

  // the form was reset (sent, or a saved entry emptied the fields): the first unit again
  fieldDiv.addEventListener('score:reset', () => { unit.selectedIndex = 0; });
  return fieldDiv;
}
