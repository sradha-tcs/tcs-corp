/*
 * Site addition to the AEM Forms block: the date rules of the Date Range component
 * (components/date-range), as the Form Variations calendar had them. Dates are the forms
 * runtime's yyyy-mm-dd strings. Pure (no DOM), unit tested (test/form/tcs-dates.test.mjs).
 */

const pad = (value) => String(value).padStart(2, '0');

/** a date as yyyy-mm-dd (local time) */
export const isoDate = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/** a yyyy-mm-dd date as a local Date, null when it isn't a real date (e.g. 2026-02-31) */
export function dateOf(iso) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
  if (!match) return null;
  const [year, month, day] = match.slice(1).map(Number);
  const date = new Date(year, month - 1, day);
  return date.getMonth() === month - 1 && date.getDate() === day ? date : null;
}

/** a yyyy-mm-dd date some days later (or earlier) */
export function addDays(iso, days) {
  const date = dateOf(iso);
  if (!date) return '';
  date.setDate(date.getDate() + days);
  return isoDate(date);
}

/**
 * The first day a Date Range field may take and why: a Start date today or later ('past'); an
 * End date after its Start date ('start') and, like it, not in the past ('past').
 * @param {'start' | 'end'} role the field's Date range
 * @param {string} start an End date's Start date (yyyy-mm-dd, '' without one)
 * @param {string} today today (yyyy-mm-dd)
 * @returns {{ min: string, reason: 'start' | 'past' }}
 */
export function rangeMinimum(role, start, today) {
  const afterStart = role === 'end' ? addDays(start, 1) : '';
  return afterStart && afterStart > today
    ? { min: afterStart, reason: 'start' } : { min: today, reason: 'past' };
}
