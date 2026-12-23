/*
 * Site addition to the AEM Forms block: when a Saved Entries panel's entry can be saved (pure,
 * unit tested; components/saved-entries reads the fields from the page).
 */

/** the browser's checks of a value, but a missing one (the panel's fields aren't required) */
export const VALUE_CHECKS = ['badInput', 'patternMismatch', 'rangeOverflow', 'rangeUnderflow',
  'stepMismatch', 'tooLong', 'tooShort', 'typeMismatch'];

/**
 * Whether Save Details can save the entry: every required field filled in and every value valid
 * (an empty optional field doesn't count).
 * @param {{ required: boolean, filled: boolean, valid: boolean }[]} fields the panel's fields
 * @returns {boolean}
 */
export function entryReady(fields) {
  return fields.length > 0
    && fields.some(({ filled }) => filled)
    && fields.every(({ required, filled, valid }) => (!required || filled) && (!filled || valid));
}
