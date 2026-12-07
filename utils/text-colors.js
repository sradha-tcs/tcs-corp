/**
 * Text colour utils: the named colours an author picks from a dropdown (the Custom Text Block's
 * Text colour and highlight colours), each a colour token of the design system's palette
 * (styles/styles.css), shown with its hex value. Pure: unit tested in
 * test/text-colors/text-colors.test.mjs.
 */

/** [name (class suffix), label, token, hex], from dark to light, then the colours */
const COLORS = [
  ['black', 'Black', '--black-1000', '#0C0C0D'],
  ['neutral', 'Near black', '--palette-neutral-100', '#1E2222'],
  ['graphite', 'Graphite', '--grey-800', '#2C2C2C'],
  ['dark-grey', 'Dark grey', '--slate-900', '#303030'],
  ['charcoal', 'Charcoal', '--slate-800', '#434343'],
  ['grey', 'Grey', '--slate-700', '#5A5A5A'],
  ['mid-grey', 'Mid grey', '--slate-600', '#767676'],
  ['light-grey', 'Light grey', '--slate-500', '#949494'],
  ['silver', 'Silver', '--slate-400', '#B2B2B2'],
  ['pale-grey', 'Pale grey', '--slate-300', '#CDCDCD'],
  ['white', 'White', '--white-1000', '#FFFFFF'],
  ['brand-blue', 'Brand blue', '--brand-400', '#216AC3'],
  ['blue', 'Blue', '--brand-500', '#4673DB'],
  ['sky-blue', 'Sky blue', '--brand-300', '#A7C8F1'],
  ['pale-blue', 'Pale blue', '--brand-200', '#CEDFF4'],
  ['navy', 'Navy', '--brand-600', '#011627'],
  ['deep-blue', 'Deep blue', '--palette-blue-deep', '#001747'],
  ['muted-blue', 'Muted blue', '--palette-blue-muted', '#20293C'],
  ['deep-teal', 'Deep teal', '--palette-teal-deep', '#00303E'],
  ['yellow', 'Yellow', '--warning-500', '#E8B931'],
  ['red', 'Red', '--error-500', '#A32121'],
  ['light-red', 'Light red', '--error-200', '#FF9A9A'],
  ['hero-dark', 'Hero dark', '--palette-hero', '#202126'],
];

/** the colours: { name, label (with its hex), token, hex } */
export const TEXT_COLORS = COLORS.map(([name, label, token, hex]) => ({
  name, label: `${label} (${hex})`, token, hex,
}));

/**
 * The CSS value of a named colour, as a var() reference to its token.
 * @param {string} name e.g. brand-blue
 * @returns {string} e.g. var(--brand-400), '' for an unknown name
 */
export function textColor(name) {
  const color = TEXT_COLORS.find((c) => c.name === String(name || '').trim().toLowerCase());
  return color ? `var(${color.token})` : '';
}
