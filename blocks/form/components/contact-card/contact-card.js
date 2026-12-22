/*
 * Contact Card (site component of the AEM Forms block, fd:viewType contact-card): a regional
 * contact (name, e-mail and phone links) shown while a dropdown of the form has its Show when
 * value (e.g. Region India: its option text or value), as the Form Variations contact cards.
 * The condition is the form's Show only if (tcs-conditions.js, which reads showWhen as
 * dependsOn: also hidden for the runtime, chains resolved). Shown always in the editor.
 */
import { getPlaceholders } from '../../../../utils/placeholders.js';
import { telHref } from '../../../../utils/links.js';

const listOf = (value) => String(value || '').split(',').map((item) => item.trim()).filter(Boolean);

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
  return fieldDiv;
}
