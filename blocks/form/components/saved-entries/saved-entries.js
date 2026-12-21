/*
 * Saved Entries (site component of the AEM Forms block, fd:viewType saved-entries): a panel whose
 * fields are filled in once per entry, as the Form Variations Repeatable Section (e.g. ACADEMIC
 * BACKGROUND). Save Details checks the panel's fields, saves their values as a card above them
 * (with a delete button) and empties them; the entries are sent as a list under the panel's
 * name (tcs-submit.js reads data-saved-entries). The panel's own fields aren't required on
 * submit: only the number of saved entries is (Minimum entries).
 */
import { subscribe } from '../../rules/index.js';
import { getPlaceholders } from '../../../../utils/placeholders.js';
import { scoreText } from '../../tcs-score.js';
import { VALUE_CHECKS, entryReady as ready } from '../../tcs-entries.js';

/** the panel's fields in the runtime model (its direct items) */
const fieldsOf = (panel) => (panel?.items || []).filter((item) => item.fieldType !== 'button');

/** a saved value as the card shows it (a checkbox as its label's Yes) */
const shownValue = (item, t) => {
  if (item.fieldType === 'checkbox') return item.value ? t('yes', 'Yes') : '';
  const { value } = item;
  const options = item.enum || [];
  const names = item.enumNames || [];
  const at = options.indexOf(value);
  const label = at >= 0 ? names[at] : value;
  return label == null ? '' : String(typeof label === 'object' ? label.value ?? '' : label);
};

/**
 * Whether the panel's entry can be saved, from its shown fields on the page: required ones (the
 * data-saved-required marker) filled in, every value valid (a Score's unit isn't a value)
 * @param {Element} fieldDiv the panel
 */
function entryReady(fieldDiv) {
  const fields = [...fieldDiv.querySelectorAll(':scope > .field-wrapper')]
    .filter((wrapper) => !wrapper.hidden && !wrapper.classList.contains('button-wrapper'))
    .map((wrapper) => {
      const controls = [...wrapper.querySelectorAll('input, select, textarea')]
        .filter((control) => !control.matches('[data-score-unit]')
          && !control.disabled && control.type !== 'hidden');
      const filled = controls.some((control) => (['checkbox', 'radio'].includes(control.type)
        ? control.checked : String(control.value ?? '').trim() !== ''));
      const valid = controls
        .every((control) => !VALUE_CHECKS.some((check) => control.validity?.[check]));
      return { required: wrapper.dataset.savedRequired === 'true', filled, valid };
    });
  return ready(fields);
}

export default async function decorate(fieldDiv, fieldJson, container, formId) {
  const t = await getPlaceholders();
  const props = fieldJson?.properties || {};
  const min = Math.max(0, Number.parseInt(props.minEntries ?? 1, 10) || 0);
  const name = fieldJson?.name || fieldJson?.id;
  const entries = [];
  fieldDiv.classList.add('saved-entries');
  fieldDiv.dataset.savedEntries = '[]';
  fieldDiv.dataset.savedEntriesName = name;
  fieldDiv.dataset.savedEntriesMin = String(min);

  const list = document.createElement('ul');
  list.className = 'saved-entries-list';
  list.setAttribute('aria-label', t('savedEntries', 'Saved entries'));
  const legend = fieldDiv.querySelector(':scope > legend');
  if (legend) legend.after(list);
  else fieldDiv.prepend(list);

  const actions = document.createElement('div');
  actions.className = 'saved-entries-actions';
  const save = document.createElement('button');
  save.type = 'button';
  save.className = 'saved-entries-save';
  save.textContent = String(props.saveLabel || '').trim() || t('saveDetails', 'Save Details');
  const status = document.createElement('p');
  status.className = 'saved-entries-status';
  status.setAttribute('role', 'status');
  actions.append(save, status);
  fieldDiv.append(actions);

  const sync = () => {
    fieldDiv.dataset.savedEntries = JSON.stringify(entries.map(({ data }) => data));
    fieldDiv.dispatchEvent(new CustomEvent('saved-entries:change', { bubbles: true, detail: { name, count: entries.length } }));
  };

  // Save Details turns the brand blue (is-ready, the TCS theme) once the panel's required fields
  // are filled in and every value is valid; it stays operable before (a click shows the errors)
  const refresh = () => {
    save.classList.toggle('is-ready', entryReady(fieldDiv));
  };
  ['input', 'change', 'score:unit-change'].forEach((type) => fieldDiv.addEventListener(type, refresh));

  const render = () => {
    list.replaceChildren(...entries.map(({ values }, index) => {
      const item = document.createElement('li');
      item.className = 'saved-entries-card';
      // one column per value (Degree, Course, Year, Score), as the Form Variations entries
      values.forEach((value) => {
        const text = document.createElement('span');
        text.className = 'saved-entries-value';
        text.textContent = value;
        item.append(text);
      });
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'saved-entries-delete';
      remove.setAttribute('aria-label', t('deleteEntry', 'Delete entry {number}', { number: index + 1 }));
      remove.addEventListener('click', () => {
        entries.splice(index, 1);
        render();
        sync();
        status.textContent = t('entryDeleted', 'Entry deleted.');
        save.focus();
      });
      item.append(remove);
      return item;
    }));
  };

  // the form was sent: the saved entries go (tcs-submit.js)
  fieldDiv.addEventListener('saved-entries:clear', () => {
    entries.length = 0;
    render();
    sync();
    status.textContent = '';
  });

  subscribe(fieldDiv, formId, (element, panel, event) => {
    if (event !== 'register' || !panel) return;
    // the panel's fields are checked on Save Details, not on submit
    const required = new Map(fieldsOf(panel).map((item) => [item.id, item.required]));
    fieldsOf(panel).forEach((item) => {
      item.required = false;
      // the mandatory marker stays (the field is required on Save Details)
      if (required.get(item.id)) element.querySelector(`[data-id="${CSS.escape(item.id)}"]`)?.setAttribute('data-saved-required', 'true');
    });

    save.addEventListener('click', () => {
      const items = fieldsOf(panel);
      items.forEach((item) => { item.required = required.get(item.id) || false; });
      const invalid = items.flatMap((item) => item.validate());
      items.forEach((item) => { item.required = false; });
      if (invalid.length) {
        status.textContent = '';
        element.querySelector('[aria-invalid="true"], .field-invalid input, .field-invalid select')?.focus();
        return;
      }
      const data = Object.fromEntries(items.map((item) => [item.name, item.value ?? '']));
      // a Score's unit (components/score) with its number: 93.1% or 9.2 CGPA on the card
      const unitOf = (item) => element.querySelector(`[data-id="${CSS.escape(item.id)}"] select[data-score-unit]`);
      items.forEach((item) => {
        const unit = unitOf(item);
        if (unit) data[unit.dataset.scoreUnit] = unit.value;
      });
      const values = items.map((item) => {
        const unit = unitOf(item);
        return unit ? scoreText(item.value ?? '', unit.value) : shownValue(item, t);
      }).filter(Boolean);
      entries.push({ data, values });
      items.forEach((item) => item.reset());
      element.querySelectorAll('.score-wrapper').forEach((field) => field.dispatchEvent(new CustomEvent('score:reset')));
      render();
      sync();
      status.textContent = t('entrySaved', 'Entry saved.');
      // the emptied fields: Save Details is grey again (the runtime empties them a moment later)
      refresh();
      setTimeout(refresh, 100);
    });
    refresh();
  });

  return fieldDiv;
}
