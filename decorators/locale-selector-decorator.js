/**
 * Locale selector decorator: the country or region selector (e.g. the Footer flyout's): a button
 * with a globe, the current locale's country and a chevron, opening a list of the site's locales
 * (utils/site.js localeChoices), each linking to its Home page. A disclosure (WCAG 2.2 AA,
 * KB-D-075): aria-expanded / aria-controls on the button; Escape, a click outside or the focus
 * leaving closes it, Escape returns the focus to the button.
 */
import { createHiddenText } from './a11y-decorator.js';
import { uniqueId } from '../utils/ids.js';
import { localeChoices } from '../utils/site.js';

/**
 * The name of a country in a language (Intl.DisplayNames), else its code.
 * @param {string} country ISO 3166 code, e.g. de
 * @param {string} language e.g. en-US
 * @returns {string}
 */
function countryName(country, language) {
  const code = country.toUpperCase();
  try {
    return new Intl.DisplayNames([language, 'en'], { type: 'region' }).of(code) || code;
  } catch {
    return code;
  }
}

/**
 * Builds the locale selector.
 * @param {Object} [options]
 * @param {string} [options.className] the selector's class (its parts: `${className}-toggle`,
 *   `${className}-list`)
 * @param {string} [options.label] the selector's name for screen readers (placeholder
 *   countryOrRegion), before the current country
 * @param {string} [options.listLabel] the name of the list (placeholder chooseCountryOrRegion)
 * @param {string} [options.pathname] the current page, defaults to the page it stands for
 * @returns {HTMLDivElement}
 */
// eslint-disable-next-line import/prefer-default-export
export function buildLocaleSelector({
  className = 'locale-selector',
  label = 'Country or region',
  listLabel = 'Choose your country or region',
  pathname,
} = {}) {
  const language = document.documentElement.lang || 'en';
  const choices = localeChoices(pathname);
  const current = choices.find((choice) => choice.current) || choices[0];

  const selector = document.createElement('div');
  selector.className = className;

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = `${className}-toggle`;
  toggle.setAttribute('aria-expanded', 'false');
  const name = document.createElement('span');
  name.textContent = countryName(current.country, language);
  toggle.append(createHiddenText(`${label}: `), name);

  const list = document.createElement('ul');
  list.className = `${className}-list`;
  list.id = uniqueId(className);
  list.setAttribute('aria-label', listLabel);
  list.hidden = true;
  toggle.setAttribute('aria-controls', list.id);
  choices.forEach((choice) => {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = choice.href;
    a.hreflang = choice.lang;
    a.lang = choice.lang;
    // each country in the language of its own site, as it is shown there
    a.textContent = countryName(choice.country, choice.lang);
    a.dataset.cmpInteraction = 'locale-select';
    a.dataset.cmpValue = choice.code;
    if (choice.current) a.setAttribute('aria-current', 'true');
    li.append(a);
    list.append(li);
  });

  let onOutside;
  const setOpen = (open) => {
    list.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    if (open) document.addEventListener('pointerdown', onOutside);
    else document.removeEventListener('pointerdown', onOutside);
  };
  onOutside = (event) => {
    if (!selector.contains(event.target)) setOpen(false);
  };
  toggle.addEventListener('click', () => setOpen(list.hidden));
  selector.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || list.hidden) return;
    event.stopPropagation();
    setOpen(false);
    toggle.focus();
  });
  selector.addEventListener('focusout', (event) => {
    if (!selector.contains(event.relatedTarget)) setOpen(false);
  });

  selector.append(toggle, list);
  return selector;
}
