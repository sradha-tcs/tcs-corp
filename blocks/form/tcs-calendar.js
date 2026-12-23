/*
 * Site addition to the AEM Forms block (TCS theme): the date fields' calendar, as the Form
 * Variations calendar had it (the browser's own date picker can't be styled). A calendar button in
 * the field opens a popup: the month and year, previous / next month, Su to Sa and six weeks of
 * round days (today outlined, the chosen day the brand blue, other months muted), Clear and Today.
 * The days the field can't take (before its min, e.g. a Date Range Start date in the past, or
 * after its max) are grey and can't be picked. The date goes into the field's own input
 * (yyyy-mm-dd) with input and change events, so the forms runtime, its rules and validation see it
 * as typed; typing the date in the field still works.
 *
 * Accessibility: the button has aria-haspopup="dialog", aria-expanded and aria-controls; the popup
 * is a non-modal dialog with a grid of day buttons (the full date as their name, aria-current on
 * today, aria-pressed on the chosen day, aria-disabled on the days it can't take); arrow keys,
 * Home / End and Page Up / Page Down move between days, Escape closes it and returns focus to the
 * button, a click or focus outside closes it. Days, the month buttons, Clear and Today are 44px.
 */
import {
  addDays, addMonths, dateOf, inRange, isoDate, monthGrid,
} from './tcs-dates.js';

let count = 0;

/** the field's date (yyyy-mm-dd): the input's value, or its edit value while it shows a format */
const valueOf = (input) => (input.type === 'date' ? input.value : input.getAttribute('edit-value') || '');

/** puts a date into the field as if it was typed: the forms runtime and the site's rules follow */
function setValue(input, iso) {
  if (input.hasAttribute('edit-value')) {
    if (input.type !== 'date') input.type = 'date';
    input.setAttribute('edit-value', iso);
  }
  input.value = iso;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(new Event('change', { bubbles: true }));
}

function button(className, label) {
  const element = document.createElement('button');
  element.type = 'button';
  element.className = className;
  if (label) element.setAttribute('aria-label', label);
  return element;
}

/**
 * Adds the calendar to a date field.
 * @param {HTMLInputElement} input the field's date input
 * @param {Function} t the placeholders
 */
function decorateCalendar(input, t) {
  const wrapper = input.closest('.field-wrapper');
  if (!wrapper || wrapper.dataset.tcsCalendar) return;
  wrapper.dataset.tcsCalendar = 'true';
  count += 1;
  const id = `${input.id || 'date'}-calendar-${count}`;
  const lang = document.documentElement.lang || 'en';
  const label = wrapper.querySelector('label')?.textContent?.replace(/\*\s*$/, '').trim() || '';

  const toggle = button('tcs-calendar-toggle', t('chooseDate', 'Choose date'));
  toggle.setAttribute('aria-haspopup', 'dialog');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', id);

  const popup = document.createElement('div');
  popup.className = 'tcs-calendar';
  popup.id = id;
  popup.setAttribute('role', 'dialog');
  popup.setAttribute('aria-label', label || t('chooseDate', 'Choose date'));
  popup.hidden = true;

  const head = document.createElement('div');
  head.className = 'tcs-calendar-head';
  const title = document.createElement('p');
  title.className = 'tcs-calendar-title';
  title.setAttribute('aria-live', 'polite');
  const previous = button('tcs-calendar-nav tcs-calendar-previous', t('previousMonth', 'Previous month'));
  const next = button('tcs-calendar-nav tcs-calendar-next', t('nextMonth', 'Next month'));
  const navs = document.createElement('div');
  navs.className = 'tcs-calendar-navs';
  navs.append(previous, next);
  head.append(title, navs);

  const grid = document.createElement('table');
  grid.className = 'tcs-calendar-grid';
  grid.setAttribute('role', 'grid');
  const weekdays = document.createElement('tr');
  const longDay = new Intl.DateTimeFormat(lang, { weekday: 'long' });
  const shortDay = new Intl.DateTimeFormat(lang, { weekday: 'short' });
  // 4 to 10 January 1970 is a Sunday to a Saturday
  for (let day = 4; day <= 10; day += 1) {
    const date = new Date(1970, 0, day);
    const th = document.createElement('th');
    th.scope = 'col';
    th.abbr = longDay.format(date);
    th.textContent = lang.startsWith('en') ? shortDay.format(date).slice(0, 2) : shortDay.format(date);
    weekdays.append(th);
  }
  const thead = document.createElement('thead');
  thead.append(weekdays);
  const tbody = document.createElement('tbody');
  grid.append(thead, tbody);

  const foot = document.createElement('div');
  foot.className = 'tcs-calendar-foot';
  const clear = button('tcs-calendar-action');
  clear.textContent = t('clearDate', 'Clear');
  const today = button('tcs-calendar-action');
  today.textContent = t('today', 'Today');
  foot.append(clear, today);
  popup.append(head, grid, foot);

  const monthTitle = new Intl.DateTimeFormat(lang, { month: 'long', year: 'numeric' });
  const dayName = new Intl.DateTimeFormat(lang, { dateStyle: 'full' });
  let active = ''; // the day with the focus (yyyy-mm-dd)

  const limits = () => ({ min: input.min || '', max: input.max || '' });
  const firstAllowed = (iso) => {
    const { min, max } = limits();
    if (min && iso < min) return min;
    if (max && iso > max) return max;
    return iso;
  };

  const render = (focus = false) => {
    const [year, month] = active.split('-').map(Number);
    title.textContent = monthTitle.format(new Date(year, month - 1, 1));
    const { min, max } = limits();
    const chosen = valueOf(input);
    const now = isoDate(new Date());
    const days = monthGrid(year, month);
    const current = active;
    const rows = [0, 1, 2, 3, 4, 5].map((week) => {
      const row = document.createElement('tr');
      days.slice(week * 7, week * 7 + 7).forEach((iso) => {
        const cell = document.createElement('td');
        const day = button('tcs-calendar-day');
        const date = dateOf(iso);
        day.dataset.date = iso;
        day.textContent = String(date.getDate());
        day.setAttribute('aria-label', dayName.format(date));
        day.tabIndex = iso === current ? 0 : -1;
        day.classList.toggle('is-outside', date.getMonth() !== month - 1);
        if (iso === now) day.setAttribute('aria-current', 'date');
        day.setAttribute('aria-pressed', String(iso === chosen));
        if (!inRange(iso, min, max)) {
          day.setAttribute('aria-disabled', 'true');
          day.title = t('dateUnavailable', 'Not available');
        }
        cell.append(day);
        row.append(cell);
      });
      return row;
    });
    tbody.replaceChildren(...rows);
    today.toggleAttribute('aria-disabled', !inRange(now, min, max));
    if (focus) tbody.querySelector(`[data-date="${active}"]`)?.focus();
  };

  const onOutside = (e) => {
    if (!wrapper.contains(e.target)) {
      // eslint-disable-next-line no-use-before-define
      close(false);
    }
  };

  function close(returnFocus) {
    if (popup.hidden) return;
    popup.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
    wrapper.classList.remove('tcs-calendar-open');
    document.removeEventListener('pointerdown', onOutside, true);
    document.removeEventListener('focusin', onOutside, true);
    if (returnFocus) toggle.focus();
  }

  const open = () => {
    active = firstAllowed(valueOf(input) || isoDate(new Date()));
    popup.hidden = false;
    toggle.setAttribute('aria-expanded', 'true');
    wrapper.classList.add('tcs-calendar-open');
    render(true);
    document.addEventListener('pointerdown', onOutside, true);
    document.addEventListener('focusin', onOutside, true);
  };

  const pick = (iso) => {
    if (!inRange(iso, limits().min, limits().max)) return;
    setValue(input, iso);
    close(true);
  };

  const move = (iso) => {
    if (!iso) return;
    active = iso;
    render(true);
  };

  toggle.addEventListener('click', () => (popup.hidden ? open() : close(true)));
  previous.addEventListener('click', () => { active = addMonths(active, -1); render(); });
  next.addEventListener('click', () => { active = addMonths(active, 1); render(); });
  clear.addEventListener('click', () => { setValue(input, ''); close(true); });
  today.addEventListener('click', () => pick(isoDate(new Date())));
  tbody.addEventListener('click', (e) => {
    const day = e.target.closest('.tcs-calendar-day');
    if (day && day.getAttribute('aria-disabled') !== 'true') pick(day.dataset.date);
  });
  popup.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      close(true);
      return;
    }
    if (!e.target.closest('.tcs-calendar-day')) return;
    const weekday = dateOf(active).getDay();
    const steps = {
      ArrowLeft: () => addDays(active, -1),
      ArrowRight: () => addDays(active, 1),
      ArrowUp: () => addDays(active, -7),
      ArrowDown: () => addDays(active, 7),
      Home: () => addDays(active, -weekday),
      End: () => addDays(active, 6 - weekday),
      PageUp: () => addMonths(active, -1),
      PageDown: () => addMonths(active, 1),
    };
    if (!steps[e.key]) return;
    e.preventDefault();
    move(steps[e.key]());
  });
  // the field's own Enter (tcs-theme / runtime) doesn't reach the form from the popup
  popup.addEventListener('keydown', (e) => { if (e.key === 'Enter') e.stopPropagation(); });

  input.after(toggle, popup);
}

/**
 * Adds the calendar to the date fields of a form (once per field).
 * @param {HTMLFormElement} form
 * @param {Function} t the placeholders
 */
export default function decorateCalendars(form, t) {
  form.querySelectorAll('.field-wrapper input[type="date"], .field-wrapper input[edit-value].date, .date-wrapper > input')
    .forEach((input) => decorateCalendar(input, t));
}
