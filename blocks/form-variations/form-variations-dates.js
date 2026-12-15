// Form Variations Calendar / Date Field: date helpers and the Date range rules (pure, unit tested)

/** a real calendar date, or null (e.g. 02/31) */
export function dateOf(year, month, day) {
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
    ? date : null;
}
export const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
export const sameDay = (a, b) => !!a && !!b && a.getTime() === b.getTime();
/* the same day a month earlier or later, the last day of that month when it is shorter */
export const sameDayOfMonth = (date, months) => {
  const lastDay = new Date(date.getFullYear(), date.getMonth() + months + 1, 0).getDate();
  return new Date(date.getFullYear(), date.getMonth() + months, Math.min(date.getDate(), lastDay));
};
export const addDays = (date, days) => new Date(
  date.getFullYear(),
  date.getMonth(),
  date.getDate() + days,
);

/** the first day an End date may take: the day after its Start date (null without one) */
export const earliestEnd = (start) => (start ? addDays(start, 1) : null);

/**
 * The first day a Date range calendar may take and why: a Start date today or later ('past'); an
 * End date after its Start date ('start') and, like it, not in the past ('past'); none for None
 * @param {string} range 'start', 'end' or ''
 * @param {Date | null} start an End date's Start date
 * @param {Date} today the start of today
 * @returns {{ min: Date, reason: 'start' | 'past' } | null}
 */
export function rangeLimit(range, start, today) {
  if (!range) return null;
  const afterStart = range === 'end' ? earliestEnd(start) : null;
  return afterStart && afterStart > today
    ? { min: afterStart, reason: 'start' } : { min: today, reason: 'past' };
}
