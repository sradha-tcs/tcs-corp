/*
 * Site addition to the AEM Forms block: the Dropdown List's Alignment (dropdownAlignment,
 * blocks/form/models/form-components/_drop-down.json). A dropdown narrower than the row (its
 * Column Span) sits on the left as before, or on a row of its own, centred or at the end
 * (field-align-center / field-align-right, the TCS theme; one column below 768px).
 */
export const ALIGNMENTS = ['center', 'right'];

/** the Alignment as authored: 'center' or 'right', '' for Left (the row as before) */
export function alignmentOf(value) {
  const alignment = String(value || '').trim().toLowerCase();
  return ALIGNMENTS.includes(alignment) ? alignment : '';
}

/**
 * Places a dropdown's wrapper as its Alignment says.
 * @param {object} field the field's definition
 * @param {Element} element the field's wrapper
 */
export default function alignField(field, element) {
  if (field?.fieldType !== 'drop-down' || !element) return;
  const alignment = alignmentOf(field.properties?.dropdownAlignment);
  if (!alignment) return;
  const span = Number(field['Column Span'] || field.properties?.colspan) || 12;
  element.classList.add(`field-align-${alignment}`);
  element.style.setProperty('--tcs-field-span', String(Math.min(12, Math.max(1, span))));
}
