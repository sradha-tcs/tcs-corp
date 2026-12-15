/*
 * Back Button (site component of the AEM Forms block, fd:viewType back-button): the blue Back
 * pill of the Form Variations design, at the top left of the form. It goes to the previous page,
 * else to the authored Page without history, else the site's home page; it never sends the form.
 */
import { getPlaceholders } from '../../../../utils/placeholders.js';
import { isSafeUrl } from '../../../../utils/links.js';

export default async function decorate(fieldDiv, fieldJson) {
  const button = fieldDiv.querySelector('button');
  if (!button) return fieldDiv;
  const t = await getPlaceholders();
  button.type = 'button';
  button.classList.add('form-back');
  if (!button.textContent.trim()) button.textContent = t('back', 'Back');
  const fallback = String(fieldJson?.properties?.backUrl || '').trim();

  button.addEventListener('click', (event) => {
    event.preventDefault();
    if (window.history.length > 1) window.history.back();
    else window.location.href = fallback && isSafeUrl(fallback) ? fallback : '/';
  });
  return fieldDiv;
}
