/*
 * Contact Card (site component of the AEM Forms block, fd:viewType contact-card): a regional
 * contact (name, e-mail and phone links) shown while a dropdown of the form has its Show when
 * value (e.g. Region India), as the Form Variations contact cards. Shown always in the editor.
 */
import { getPlaceholders } from '../../../../utils/placeholders.js';
import { telHref } from '../../../../utils/links.js';

const listOf = (value) => String(value || '').split(',').map((item) => item.trim()).filter(Boolean);
const normalize = (value) => String(value || '').trim().toLowerCase();

function contactLink(href, text, kind) {
  const item = document.createElement('li');
  item.className = `contact-card-item contact-card-${kind}`;
  const link = document.createElement('a');
  link.href = href;
  link.textContent = text;
  item.append(link);
  return item;
}

export default async function decorate(fieldDiv, fieldJson) {
  const props = fieldJson?.properties || {};
  const t = await getPlaceholders();
  const card = document.createElement('div');
  card.className = 'contact-card';

  const name = document.createElement('h3');
  name.className = 'contact-card-name';
  name.textContent = props.contactName || '';

  const links = document.createElement('ul');
  links.className = 'contact-card-links';
  links.setAttribute('aria-label', t('contactDetails', 'Contact details'));
  listOf(props.emails).forEach((email) => links.append(contactLink(`mailto:${email}`, email, 'email')));
  listOf(props.phones).forEach((phone) => links.append(contactLink(telHref(phone), phone, 'phone')));

  card.append(...(name.textContent ? [name] : []), links);
  fieldDiv.replaceChildren(card);

  // shown while a dropdown (or radio group) of the form has the Show when value; the field is
  // put into the form after its decoration, so the form is looked up a frame later
  const showWhen = normalize(props.showWhen);
  const editing = document.documentElement.classList.contains('adobe-ue-edit');
  if (showWhen && !editing) {
    fieldDiv.hidden = true;
    requestAnimationFrame(() => {
      const form = fieldDiv.closest('form');
      if (!form) return;
      const update = () => {
        const values = [...form.querySelectorAll('select, input[type="radio"]:checked')]
          .map((control) => normalize(control.value));
        fieldDiv.hidden = !values.includes(showWhen);
      };
      form.addEventListener('change', update);
      update();
    });
  }
  return fieldDiv;
}
