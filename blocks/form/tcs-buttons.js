/*
 * Site addition to the AEM Forms block: the Button component's Link, Open in a new tab and
 * Button style (blocks/form/models/form-components/_button.json). A plain button with a Link is
 * a link styled as the button (it goes to the page); Submit and Reset stay buttons. Button
 * style gives the site's button classes (Primary, Secondary, Tertiary, Outline; styles.css and
 * the TCS theme); Default keeps the theme's form button. Enable Component off is Disabled.
 */
import { isSafeUrl } from '../../utils/links.js';
import { toPublishedPath } from '../../utils/site.js';

export const BUTTON_STYLES = ['primary', 'secondary', 'tertiary', 'outline'];

/** the Button style as authored: one of BUTTON_STYLES, '' for Default */
export function buttonStyleOf(value) {
  const style = String(value || '').trim().toLowerCase();
  return BUTTON_STYLES.includes(style) ? style : '';
}

/**
 * The address of a button's Link: an AEM page (/content/...) at its published path, or with
 * .html on the author (Universal Editor); other links as authored; '' for none or an unsafe one.
 * @param {string} value the Link field
 * @param {boolean} onAuthor whether the page is on the AEM author (its path starts /content/)
 * @returns {string}
 */
export function buttonHref(value, onAuthor) {
  const link = String(value || '').trim();
  if (!link || !isSafeUrl(link)) return '';
  if (!link.startsWith('/content/')) return link;
  const [path, rest = ''] = link.split(/(?=[?#])/);
  if (/\/content\/dam\//.test(path)) return link;
  if (onAuthor) return `${path.replace(/\.html$/, '')}.html${rest}`;
  return `${toPublishedPath(path.replace(/\.html$/, ''))}${rest}`;
}

/**
 * The button of a Button component with its style, or a link styled as it when it has a Link.
 * @param {HTMLButtonElement} button the rendered button
 * @param {object} fd the field's definition
 * @param {(a: HTMLAnchorElement) => void} [onNewTab] announces a link opening a new tab
 * @returns {HTMLElement} the button, or the link that replaces it
 */
export function styleButton(button, fd, onNewTab) {
  const props = fd?.properties || {};
  const style = buttonStyleOf(props.buttonStyle);
  if (style) button.classList.add(style);
  const isAction = ['submit', 'reset'].includes(fd?.buttonType);
  const href = isAction ? '' : buttonHref(props.buttonLink, window.location.pathname.startsWith('/content/'));
  if (!href) return button;

  const link = document.createElement('a');
  link.className = button.className;
  link.id = button.id;
  link.textContent = button.textContent;
  const label = button.getAttribute('aria-label');
  if (label) link.setAttribute('aria-label', label);
  link.href = href;
  if (button.disabled) {
    // Enable Component off: shown disabled (styles.css a.button[aria-disabled]), not focusable
    link.setAttribute('aria-disabled', 'true');
    link.tabIndex = -1;
    link.addEventListener('click', (event) => event.preventDefault());
  }
  if (props.buttonNewTab === true || props.buttonNewTab === 'true') {
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    onNewTab?.(link);
  }
  button.replaceWith(link);
  return link;
}
