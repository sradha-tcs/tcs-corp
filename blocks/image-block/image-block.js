import { fromCell } from '../../decorators/content-decorator.js';
import { pictureOf } from '../../decorators/image-decorator.js';
import { announceNewTab, setLinkTarget } from '../../decorators/link-decorator.js';
import { isEditing } from '../../utils/environment.js';
import { linkOf } from '../../utils/links.js';
import { getPlaceholders } from '../../utils/placeholders.js';
import { isOn, readProperties, textOf } from '../../utils/properties.js';

/*
 * Image Block (blocks/image-block/_image-block.json, "Image Block" in Universal Editor): a proxy
 * of the built-in Image component (core/franklin/components/image/v1/image), as an AEM core
 * component proxy. It keeps the built-in Image's fields (Image, Alt Text) and renders the same
 * optimized picture, and adds the core Image component's options (decorative image, caption,
 * link, lazy loading turned off with Load first) and its own Style options: Aspect ratio, Fit and
 * Corners as block classes. A block, because the built-in Image delivers only its image and alt.
 * Key-value rows: image (with Alt Text collapsed into it as the img alt), decorative, caption,
 * link, openInNewTab, loadFirst; the Style and Additional tabs arrive as block classes.
 */

/**
 * The authored values of an Image Block.
 * @param {Element} block
 */
export function readImageBlock(block) {
  const props = readProperties(block);
  const decorative = isOn(props.decorative);
  return {
    image: props.image,
    alt: props.imagealt,
    decorative,
    caption: textOf(props.caption) ? props.caption : null,
    // a decorative image isn't linked (as the core Image component)
    href: decorative ? '' : linkOf(props.link)?.getAttribute('href') || '',
    newTab: isOn(props.openinnewtab),
    loadFirst: isOn(props.loadfirst),
  };
}

/** an editor-only note (Universal Editor edit mode) */
function editorHint(className, text) {
  const hint = document.createElement('p');
  hint.className = className;
  hint.textContent = text;
  return hint;
}

/**
 * loads and decorates the block
 * @param {Element} block The block element
 */
export default async function decorate(block) {
  const {
    image, alt, decorative, caption, href, newTab, loadFirst,
  } = readImageBlock(block);
  const picture = pictureOf(image, alt);
  const t = await getPlaceholders();

  if (!picture) {
    block.replaceChildren();
    if (isEditing()) block.append(editorHint('image-block-empty', t('imageBlockEmpty', 'Image Block: add an Image.')));
    return;
  }

  const img = picture.querySelector('img');
  if (decorative) img.alt = '';
  if (loadFirst) {
    img.loading = 'eager';
    img.fetchPriority = 'high';
  }

  const figure = document.createElement('figure');
  figure.className = 'image-block-figure';
  let media = picture;
  if (href) {
    const a = document.createElement('a');
    a.href = href;
    a.className = 'image-block-link';
    a.append(picture);
    // a linked image needs a name: its alt text, else the caption
    if (!img.alt && caption) a.setAttribute('aria-label', textOf(caption));
    if (newTab) {
      setLinkTarget(a);
      announceNewTab(a, t('opensInNewTab', '(opens in a new tab)'));
    }
    media = a;
  }
  figure.append(media);
  if (caption) figure.append(fromCell(caption, 'figcaption', 'image-block-caption'));
  block.replaceChildren(figure);

  // in the editor: an image that isn't decorative needs alt text (WCAG 1.1.1)
  if (isEditing() && !decorative && !img.alt) {
    block.append(editorHint('image-block-hint', t('imageBlockAltHint', 'Add Alt Text, or mark the image as decorative.')));
  }
}
