/*
 * Site addition to the AEM Forms block: the TCS theme's parts that CSS can't draw (Figma Form
 * 4880-113, the Form Variations design). Runs on forms with the TCS theme (theme-tcs):
 * - the header above the form: the Back pill (form property Back button) and the form's Title /
 *   Heading and Description (form properties formHeading / formDescription);
 * - the label in the field: a text field, text area or dropdown shows its label (with * when
 *   required) as its placeholder; the label stays for assistive technology (visually hidden);
 * - the character counter under a text area with a maximum length (0/1500);
 * - the calendar of the date fields (tcs-calendar.js: round days, keyboard, min / max);
 * - the submit button turns the brand blue once every required field is filled in (is-ready).
 */
import { getPlaceholders } from '../../utils/placeholders.js';
import { isSafeUrl } from '../../utils/links.js';
import decorateCalendars from './tcs-calendar.js';

const TEXT_TYPES = ['text', 'email', 'tel', 'number', 'url', 'password', 'search'];

/** the field's label as its placeholder: the label text, with * when the field is required */
export function placeholderText(label, required) {
  const text = String(label || '').replace(/\s*\*\s*$/, '').trim();
  return text && required ? `${text}*` : text;
}

/**
 * Whether the form shows its Back button: the form property Back button (backButtonOption,
 * Enabled / Disabled); a form without it reads the former on / off property backButton; on by
 * default.
 * @param {object} [props] the form definition's properties
 * @returns {boolean}
 */
export function backButtonEnabled(props = {}) {
  const option = String(props?.backButtonOption ?? '').trim().toLowerCase();
  if (option === 'disabled') return false;
  if (option === 'enabled') return true;
  return props?.backButton !== false && props?.backButton !== 'false';
}

function buildHeader(block, form, formDef, t) {
  const props = formDef?.properties || {};
  const heading = String(props.formHeading || '').trim();
  const description = String(props.formDescription || '').trim();
  const parts = [];
  // a form rendered again (Universal Editor) gets its header once
  block.querySelectorAll('.form-back, .form-header').forEach((el) => el.remove());

  if (backButtonEnabled(props)) {
    const back = document.createElement('button');
    back.type = 'button';
    back.className = 'form-back';
    back.textContent = t('back', 'Back');
    const fallback = String(props.backUrl || '').trim();
    back.addEventListener('click', () => {
      if (window.history.length > 1) window.history.back();
      else window.location.href = fallback && isSafeUrl(fallback) ? fallback : '/';
    });
    parts.push(back);
  }

  if (heading || description) {
    const header = document.createElement('div');
    header.className = 'form-header';
    if (heading) {
      const title = document.createElement('h2');
      title.className = 'form-title';
      title.textContent = heading;
      header.append(title);
    }
    if (description) {
      const text = document.createElement('p');
      text.className = 'form-description';
      text.textContent = description;
      header.append(text);
    }
    parts.push(header);
  }
  // in the form's own cell, before the form: the forms block shows only the block's first row
  form.before(...parts);
  return block.querySelector('.form-title');
}

function labelInField(form) {
  form.querySelectorAll('.field-wrapper').forEach((wrapper) => {
    const label = wrapper.querySelector(':scope > label');
    const control = wrapper.querySelector(':scope > input, :scope > textarea, :scope > select, :scope > .score-row > input');
    if (!label || !control || control.type === 'date') return;
    const isText = control.tagName === 'TEXTAREA' || (control.tagName === 'INPUT' && TEXT_TYPES.includes(control.type));
    const isSelect = control.tagName === 'SELECT' && !control.multiple;
    if (!isText && !isSelect) return;
    const text = placeholderText(label.textContent, control.required || wrapper.dataset.required === 'true');
    // a date field shows its label too (not its display format, e.g. M/d/YY); the date picker
    // opens in the field
    const isDate = wrapper.classList.contains('date-wrapper') || !!wrapper.dataset.dateRange;
    if (isText && (!control.placeholder || isDate)) control.placeholder = text;
    if (isSelect) {
      let empty = control.querySelector('option[value=""]');
      if (!empty) {
        empty = document.createElement('option');
        empty.value = '';
        empty.disabled = true;
        if (!control.value || control.selectedIndex <= 0) empty.selected = true;
        control.prepend(empty);
      }
      empty.textContent = text;
    }
    wrapper.classList.add('form-label-in-field');
    label.classList.add('form-label-hidden');
  });
}

/** the maximum lengths of the form's fields by name (the runtime doesn't put them on a textarea) */
function maxLengths(formDef) {
  const lengths = {};
  const visit = (node) => {
    const children = node?.[':items'] ? Object.values(node[':items']) : node?.items || [];
    children.forEach((item) => {
      if (item?.name && item.maxLength > 0) lengths[item.name] = item.maxLength;
      visit(item);
    });
  };
  visit(formDef);
  return lengths;
}

function counters(form, formDef, t) {
  const lengths = maxLengths(formDef);
  form.querySelectorAll('textarea').forEach((area) => {
    const max = area.maxLength > 0 ? area.maxLength : lengths[area.name];
    if (!(max > 0) || area.parentElement.querySelector('.form-counter')) return;
    const counter = document.createElement('span');
    counter.className = 'form-counter';
    counter.setAttribute('aria-hidden', 'true');
    const update = () => { counter.textContent = `${area.value.length}/${max}`; };
    area.addEventListener('input', update);
    update();
    const help = document.createElement('span');
    help.className = 'form-label-hidden';
    help.setAttribute('aria-live', 'polite');
    area.addEventListener('change', () => {
      help.textContent = t('charactersLeft', '{count} of {max} characters', { count: area.value.length, max });
    });
    area.after(counter, help);
  });
}

function readyState(form) {
  const update = () => {
    const ready = form.checkValidity();
    form.querySelectorAll('button[type="submit"]').forEach((button) => button.classList.toggle('is-ready', ready));
  };
  // once per form (the editor decorates an updated form again)
  if (!form.dataset.tcsReady) {
    form.dataset.tcsReady = 'true';
    ['input', 'change', 'form-conditions:change'].forEach((type) => form.addEventListener(type, update));
  }
  update();
}

/**
 * Decorates a rendered form with the TCS theme's header, labels in fields, counters and the
 * submit button's ready state.
 * @param {HTMLElement} block the form block
 * @param {HTMLFormElement} form the rendered form
 * @param {object} formDef the form definition
 */
export default async function decorateTcsForm(block, form, formDef) {
  if (!block?.classList.contains('theme-tcs') || !form) return;
  const t = await getPlaceholders();
  // a form replaced meanwhile (the editor renders it again) keeps its successor's header
  if (!form.isConnected) return;
  const title = buildHeader(block, form, formDef, t);
  if (title) {
    title.id = title.id || `${form.dataset.id || 'form'}-title`;
    form.setAttribute('aria-labelledby', title.id);
  }
  labelInField(form);
  // the date fields' calendar with round days (tcs-calendar.js)
  decorateCalendars(form, t);
  counters(form, formDef, t);
  readyState(form);
}
