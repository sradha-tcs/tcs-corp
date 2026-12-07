import { fromCell } from '../../decorators/content-decorator.js';
import { buildHeading } from '../../decorators/heading-decorator.js';
import { announceNewTab, setLinkTarget } from '../../decorators/link-decorator.js';
import { isEditing } from '../../utils/environment.js';
import { linkOf } from '../../utils/links.js';
import { getPlaceholders } from '../../utils/placeholders.js';
import { isOn, readProperties, textOf } from '../../utils/properties.js';

/*
 * Title Block (blocks/title-block/_title-block.json, "Title Block" in Universal Editor): a proxy
 * of the built-in Title component (core/franklin/components/title/v1/title), as an AEM core
 * component proxy. It keeps the built-in Title's fields (Title, Title Type) and renders the same
 * heading, so the site's heading styles and in-place editing apply, and adds the core Title's
 * Link and its own options: an eyebrow, and Size, Alignment and Colour as block classes (Style
 * tab). A block, because AEM delivers every field of a block, while the built-in Title delivers
 * only its text and level.
 * Key-value rows: title (with Title Type collapsed into it as the heading level), eyebrow, link,
 * openInNewTab; the Style and Additional tabs arrive as block classes.
 */

/**
 * The authored values of a Title Block.
 * @param {Element} block
 */
export function readTitleBlock(block) {
  const props = readProperties(block);
  return {
    title: props.title,
    titleType: props.titletype,
    eyebrow: textOf(props.eyebrow) ? props.eyebrow : null,
    href: linkOf(props.link)?.getAttribute('href') || '',
    newTab: isOn(props.openinnewtab),
  };
}

/**
 * loads and decorates the block
 * @param {Element} block The block element
 */
export default async function decorate(block) {
  const {
    title, titleType, eyebrow, href, newTab,
  } = readTitleBlock(block);
  const heading = title ? buildHeading(title, titleType, 'title-block-title') : null;
  // UI text (cached per page): the new-tab notice and the editor hint
  const t = await getPlaceholders();

  if (!heading) {
    block.replaceChildren();
    if (isEditing()) {
      const hint = document.createElement('p');
      hint.className = 'title-block-empty';
      hint.textContent = t('titleBlockEmpty', 'Title Block: add a Title.');
      block.append(hint);
    }
    return;
  }

  // the core Title's Link: the whole title links (a link of its own, not the authored button)
  if (href) {
    const a = document.createElement('a');
    a.href = href;
    a.className = 'title-block-link';
    a.append(...heading.childNodes);
    heading.append(a);
    if (newTab) {
      setLinkTarget(a);
      announceNewTab(a, t('opensInNewTab', '(opens in a new tab)'));
    }
  }

  if (!eyebrow) {
    block.replaceChildren(heading);
    return;
  }
  // an eyebrow with its title: a heading group (the eyebrow is read before the heading)
  const group = document.createElement('hgroup');
  group.className = 'title-block-group';
  group.append(fromCell(eyebrow, 'p', 'title-block-eyebrow'), heading);
  block.replaceChildren(group);
}
