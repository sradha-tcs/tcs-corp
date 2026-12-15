/*
 * Site addition to the AEM Forms block: the rules of the Score component (components/score): a
 * unit's range and a score as a saved entry shows it. Pure (no DOM), unit tested
 * (test/form/tcs-score.test.mjs).
 */

/** a unit's range (CGPA 0 to 10, Percentage 0 to 100, others none) and its message */
export function unitRange(unit, t = (key, fallback) => fallback) {
  const name = String(unit || '').trim().toLowerCase();
  if (name === 'cgpa') return { min: 0, max: 10, message: t('fieldCgpa', 'Enter a CGPA from 0 to 10.') };
  if (name === 'percentage' || name === '%') {
    return { min: 0, max: 100, message: t('fieldPercentage', 'Enter a percentage from 0 to 100.') };
  }
  return null;
}

/** a score as a saved entry shows it: 93.1% or 9.2 CGPA */
export function scoreText(value, unit) {
  if (value === '' || value == null) return '';
  return /^(percentage|%)$/i.test(String(unit || '').trim()) ? `${value}%` : `${value} ${unit}`.trim();
}
