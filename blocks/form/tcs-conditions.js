/*
 * Site addition to the AEM Forms block: Show only if dropdown value equals (the dependsOn
 * property every field has, models/form-common), as the Form Variations conditions. A field with
 * a value is shown only while a dropdown or radio group of the form has that value (its option
 * text or value, upper / lower case ignored); a hidden field isn't required, checked or sent
 * (the runtime's visible). Conditions can be chained: a hidden dropdown's value doesn't count.
 * In the editor every field stays shown.
 */
const normalize = (value) => String(value ?? '').trim().toLowerCase();

/**
 * The fields of a form definition with a condition, in the form's order.
 * @param {object} formDef
 * @returns {{ id: string, name: string, dependsOn: string }[]}
 */
export function conditionsOf(formDef) {
  const result = [];
  const visit = (node) => {
    const order = node?.[':itemsOrder'];
    const children = order && node[':items'] ? order.map((key) => node[':items'][key]) : node?.items || [];
    children.forEach((item) => {
      const dependsOn = normalize(item?.properties?.dependsOn);
      if (item?.id && dependsOn) result.push({ id: item.id, name: item.name, dependsOn });
      visit(item);
    });
  };
  visit(formDef);
  return result;
}

/**
 * Which conditional fields are shown for the values chosen, resolving chains: a field shown
 * only through a hidden dropdown is hidden.
 * @param {{ id: string, dependsOn: string }[]} conditions
 * @param {(hidden: Set<string>) => string[]} valuesOf the chosen values outside the hidden fields
 * @returns {Set<string>} the ids of the hidden fields
 */
export function hiddenFields(conditions, valuesOf) {
  let hidden = new Set();
  for (let pass = 0; pass <= conditions.length; pass += 1) {
    const values = new Set(valuesOf(hidden).map(normalize));
    const next = new Set(conditions
      .filter(({ dependsOn }) => !values.has(dependsOn))
      .map(({ id }) => id));
    if ([...next].join() === [...hidden].join()) return next;
    hidden = next;
  }
  return hidden;
}

/** the values chosen in the form's dropdowns and radio groups outside the hidden fields */
function chosenValues(form, hidden) {
  const isHidden = (el) => [...hidden].some((id) => el.closest(`[data-id="${CSS.escape(id)}"]`));
  const values = [];
  form.querySelectorAll('select, input[type="radio"]:checked').forEach((control) => {
    if (isHidden(control) || !control.value) return;
    values.push(control.value);
    if (control.tagName === 'SELECT') values.push(control.selectedOptions[0]?.textContent || '');
  });
  return values;
}

/**
 * Shows each field with a condition only while its value is chosen.
 * @param {HTMLFormElement} form the rendered form
 * @param {object} formDef the form definition
 */
export default async function applyConditions(form, formDef) {
  const conditions = conditionsOf(formDef);
  if (!conditions.length || document.documentElement.classList.contains('adobe-ue-edit')) return;
  // the rules engine's module (loaded for every AEM form already)
  const { getFormModel } = await import('./rules/index.js');

  const update = () => {
    const hidden = hiddenFields(conditions, (set) => chosenValues(form, set));
    const model = getFormModel(form.dataset.id);
    conditions.forEach(({ id }) => {
      const shown = !hidden.has(id);
      const wrapper = form.querySelector(`[data-id="${CSS.escape(id)}"]`);
      // the runtime's model: a hidden field is neither required nor sent
      const field = model?.getElement(id);
      if (field && field.visible !== shown) field.visible = shown;
      if (wrapper) {
        wrapper.hidden = !shown;
        wrapper.dataset.conditionHidden = String(!shown);
        // a hidden field's controls are off (the browser's own checks leave them out); only
        // the ones this switched off come back
        wrapper.querySelectorAll('input, select, textarea, button').forEach((control) => {
          if (!shown && !control.disabled) {
            control.disabled = true;
            control.dataset.conditionDisabled = 'true';
          } else if (shown && control.dataset.conditionDisabled) {
            control.disabled = false;
            delete control.dataset.conditionDisabled;
          }
        });
      }
    });
    // the submit button's ready state (tcs-theme.js) follows
    form.dispatchEvent(new CustomEvent('form-conditions:change'));
  };

  form.addEventListener('change', update);
  update();
  // the runtime builds its model a little later (in a worker): apply the conditions to it then
  let tries = 0;
  const once = () => {
    tries += 1;
    if (getFormModel(form.dataset.id)) update();
    else if (tries < 100) setTimeout(once, 50);
  };
  once();
}
