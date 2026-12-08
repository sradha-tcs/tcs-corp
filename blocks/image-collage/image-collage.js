import { toClassName } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';
import { hideVisually } from '../../decorators/a11y-decorator.js';
import { createAnimationToggle } from '../../decorators/animation-decorator.js';
import { decorateButton } from '../../decorators/button-decorator.js';
import { fromCell } from '../../decorators/content-decorator.js';
import {
  buildEditorItems,
  editorItemHint,
} from '../../decorators/editor-item-decorator.js';
import { buildHeading } from '../../decorators/heading-decorator.js';
import { pictureOf } from '../../decorators/image-decorator.js';
import { KEY_VALUE_ITEM, itemRows } from '../../utils/cells.js';
import { NEW_WINDOW, linkOf } from '../../utils/links.js';
import { getPlaceholders } from '../../utils/placeholders.js';
import {
  isOn,
  isOnByDefault,
  normalizeKey,
  optionOf as option,
  readProperties,
  textOf,
} from '../../utils/properties.js';
import { prefersReducedMotion } from '../../utils/environment.js';
import { sectionProgress, watchVisibility } from '../../utils/viewport.js';
import {
  BUTTON_BACKGROUNDS,
  BUTTON_SHAPES,
  BUTTON_STYLES,
  OPTIONS,
  collageItemClasses,
  hasRoomForImage,
  imageAnimationOf,
  isImagePropertyRow,
  treatmentOf,
} from './image-collage-data.js';

/**
 * The scroll parallax: the block's progress through the viewport (sectionProgress: -1 entering
 * from the bottom, 0 centred, 1 leaving through the top) as --parallax-progress on the block,
 * which image-collage.css turns into each image's translate. Only while the block is on screen,
 * one read of its box per animation frame after a scroll or resize (no layout read while
 * decorating), written only when it changes; not while paused, not for reduced motion.
 *
 * @param {Element} block Block element
 * @returns {Function|null} schedules an update (after the images play again)
 */
function followParallax(block) {
  if (prefersReducedMotion()) return null;

  let frame = 0;
  let last = '';

  const update = () => {
    frame = 0;

    if (block.classList.contains('images-paused')) return;

    const progress = sectionProgress(
      block.getBoundingClientRect(),
      window.innerHeight,
    ).toFixed(4);

    if (progress !== last) {
      last = progress;
      block.style.setProperty('--parallax-progress', progress);
    }
  };

  const schedule = () => {
    if (!frame) frame = window.requestAnimationFrame(update);
  };

  watchVisibility(block, (visible) => {
    if (visible) {
      window.addEventListener('scroll', schedule, { passive: true });
      window.addEventListener('resize', schedule, { passive: true });
      schedule();
    } else {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    }
  });

  return schedule;
}

/**
 * Returns an authored CSS class when the value is allowed.
 *
 * @param {Element} cell Property cell containing the authored value
 * @param {string[]} allowedValues Allowed class values
 * @returns {string}
 */
function appearanceOf(cell, allowedValues) {
  if (!cell) return '';

  const value = toClassName(textOf(cell));

  return allowedValues.includes(value) ? value : '';
}

/**
 * Resolves the authored CTA style.
 *
 * @param {Element} cell CTA style property
 * @param {string} fallback Default style
 * @returns {string}
 */
function buttonStyleOf(cell, fallback) {
  const value = appearanceOf(cell, BUTTON_STYLES);

  return value || fallback;
}

/**
 * Builds the authored title.
 *
 * @param {Object} props Parent block properties
 * @returns {HTMLElement|null}
 */
function buildTitle(props) {
  return buildHeading(
    props.title,
    props.titletype,
    'image-collage-title',
  );
}

/**
 * Builds one parent-authored CTA.
 *
 * @param {Object} config CTA configuration
 * @returns {HTMLAnchorElement|null}
 */
function buildCta({
  linkCell,
  labelCell,
  targetCell,
  styleCell,
  backgroundCell,
  shapeCell,
  fallbackStyle,
  className,
  newTabHint,
}) {
  const link = linkOf(linkCell);

  if (!link) return null;

  const label = textOf(labelCell);

  if (label) {
    link.textContent = label;
  }

  const authoredStyle = buttonStyleOf(
    styleCell,
    fallbackStyle,
  );

  const noArrow = authoredStyle.endsWith('-no-arrow');

  const buttonStyle = noArrow
    ? authoredStyle.replace('-no-arrow', '')
    : authoredStyle;

  const newWindow = textOf(targetCell) === NEW_WINDOW;

  decorateButton(link, {
    view: 'button',
    type: buttonStyle,
    newWindow,
    newTabHint,
  });

  link.classList.add(
    'image-collage-cta',
    className,
  );

  if (noArrow) {
    link.classList.add('image-collage-cta-no-arrow');
  }

  const supportsAppearance = [
    'primary',
    'secondary',
  ].includes(buttonStyle);

  if (supportsAppearance) {
    const background = appearanceOf(
      backgroundCell,
      BUTTON_BACKGROUNDS,
    );

    const shape = appearanceOf(
      shapeCell,
      BUTTON_SHAPES,
    );

    if (background) {
      link.classList.add(background);
    }

    if (shape) {
      link.classList.add(shape);
    }
  }

  moveInstrumentation(linkCell, link);

  return link;
}

/**
 * Builds the Primary and Secondary CTAs.
 *
 * The Image Collage design places the CTAs in one horizontal row.
 *
 * @param {Object} props Parent block properties
 * @param {string} newTabHint Accessible new-window hint
 * @returns {HTMLElement|null}
 */
function buildLinks(props, newTabHint) {
  const links = document.createElement('div');

  links.className = 'image-collage-links';

  const primary = buildCta({
    linkCell: props.primarycta,
    labelCell: props.primaryctatext,
    targetCell: props.primaryctatarget,
    styleCell: props.primaryctastyle,
    backgroundCell: props.primaryctabackground,
    shapeCell: props.primaryctashape,
    fallbackStyle: 'primary',
    className: 'image-collage-cta-primary',
    newTabHint,
  });

  const secondary = buildCta({
    linkCell: props.secondarycta,
    labelCell: props.secondaryctatext,
    targetCell: props.secondaryctatarget,
    styleCell: props.secondaryctastyle,
    backgroundCell: props.secondaryctabackground,
    shapeCell: props.secondaryctashape,
    fallbackStyle: 'secondary',
    className: 'image-collage-cta-secondary',
    newTabHint,
  });

  links.append(
    ...[
      primary,
      secondary,
    ].filter(Boolean),
  );

  return links.children.length ? links : null;
}

/**
 * Builds the content displayed in the center of the collage.
 *
 * @param {Object} props Parent block properties
 * @param {string} newTabHint Accessible new-window hint
 * @returns {HTMLElement|null}
 */
function buildContent(props, newTabHint) {
  const content = document.createElement('div');

  content.className = 'image-collage-content';

  const intro = document.createElement('div');

  intro.className = 'image-collage-intro';

  // Eyebrow: a short label above the title
  if (textOf(props.eyebrow)) {
    intro.append(fromCell(props.eyebrow, 'p', 'image-collage-eyebrow'));
  }

  const headingRow = document.createElement('div');

  headingRow.className = 'image-collage-heading-row';

  const title = buildTitle(props);

  if (title) {
    if (isOn(props.titlehidden)) {
      hideVisually(title);
    }

    headingRow.append(title);
  }

  if (headingRow.children.length) {
    intro.append(headingRow);
  }

  /*
       * The description belongs inside the intro for the Image Collage.
       * This produces the Figma structure:
       *
       * Introduction:
       * - Title
       * - Description
       *
       * Then the CTA row after the content gap.
       */
  if (
    isOnByDefault(props.showdescription)
    && textOf(props.description)
  ) {
    intro.append(
      fromCell(
        props.description,
        'div',
        'image-collage-description',
      ),
    );
  }

  if (intro.children.length) {
    content.append(intro);
  }

  const links = buildLinks(props, newTabHint);

  if (links) {
    content.append(links);
  }

  return content.children.length ? content : null;
}

/**
 * Builds up to nine decorative collage images.
 *
 * Empty items and items after the ninth are not rendered in the media
 * layer. They are preserved separately as Universal Editor placeholders.
 *
 * @param {Element[]} rows Collage image item rows
 * @returns {{
 *   collage: HTMLElement|null,
 *   rendered: Set<Element>
 * }}
 */
function buildCollageImages(rows) {
  const collage = document.createElement('div');

  collage.className = 'image-collage-media';
  collage.setAttribute('aria-hidden', 'true');

  const rendered = new Set();

  rows.forEach((row) => {
    if (!hasRoomForImage(collage.children.length)) {
      return;
    }

    const cells = [...row.children];

    const imageCell = cells.find(
      (cell) => cell.querySelector('picture'),
    );

    if (!imageCell) return;

    const picture = pictureOf(imageCell);

    if (!picture) return;

    const treatment = treatmentOf(cells.map((cell) => toClassName(textOf(cell))));

    const slot = collage.children.length + 1;
    const item = document.createElement('div');

    item.className = collageItemClasses(slot, treatment);

    moveInstrumentation(row, item);

    item.append(picture);
    collage.append(item);
    rendered.add(row);
  });

  return {
    collage: collage.children.length ? collage : null,
    rendered,
  };
}

/**
 * Whether a row is one of the block's image properties (a key cell and a value cell).
 * @param {Element} row
 * @returns {boolean}
 */
function isImageProperty(row) {
  return isImagePropertyRow(
    row.children.length,
    normalizeKey(row.children[0]?.textContent || ''),
  );
}

/**
 * Builds the Background image layer: the block's whole area behind the collage images (under the
 * overlay). Decorative without alt text; the LCP candidate when the block opens the page, as
 * the Hero's image.
 *
 * @param {Element} block Block element
 * @param {Object} props Parent block properties
 * @returns {HTMLElement|null}
 */
function buildBackground(block, props) {
  const picture = pictureOf(props.backgroundimage, props.backgroundimagealt);

  if (!picture) return null;

  const img = picture.querySelector('img');

  if (img && block.closest('main > .section:first-of-type')) {
    img.loading = 'eager';
    img.fetchPriority = 'high';
  }

  const background = document.createElement('div');

  background.className = 'image-collage-background';

  if (!img?.alt) background.setAttribute('aria-hidden', 'true');

  background.append(picture);

  return background;
}

/**
 * Builds the Texture image layer: over the background colour, the Background image and its
 * overlay, under the collage images, at 6% opacity (image-collage.css). Always decorative.
 *
 * @param {Object} props Parent block properties
 * @returns {HTMLElement|null}
 */
function buildTexture(props) {
  const picture = pictureOf(props.textureimage);

  if (!picture) return null;

  const img = picture.querySelector('img');

  if (img) img.alt = '';

  const texture = document.createElement('div');

  texture.className = 'image-collage-texture';
  texture.setAttribute('aria-hidden', 'true');
  texture.append(picture);

  return texture;
}

/**
 * Builds placeholders for empty or excess Collage image child items.
 *
 * This keeps newly added items visible and selectable in the
 * Universal Editor after the block DOM is rebuilt.
 *
 * @param {Element[]} rows Child item rows
 * @param {Set<Element>} rendered Rendered rows
 * @param {string} hint Editor placeholder hint
 * @returns {HTMLElement|null}
 */
function buildPendingItems(rows, rendered, hint) {
  const pending = buildEditorItems(
    rows.filter((row) => !rendered.has(row)),
    hint,
  );

  if (!pending.length) return null;

  const list = document.createElement('div');

  list.className = 'image-collage-editor-items';
  list.append(...pending);

  return list;
}

/**
 * Loads and decorates the Image Collage block.
 *
 * @param {Element} block Block element
 */
export default async function decorate(block) {
  /*
   * Capture repeated image items before reading parent properties.
   *
   * In Author, itemRows() identifies instrumented child items.
   * On the published page, child items may not retain their model
   * attributes, so direct children containing pictures are included
   * as a delivery fallback.
   */
  const parsedRows = itemRows(
    block,
    ['image-collage-item'],
    KEY_VALUE_ITEM,
  );

  // (not the Background image property, whose row has a picture too)
  const pictureRows = [...block.children].filter(
    (row) => row.querySelector('picture') && !isImageProperty(row),
  );

  const collageRows = [
    ...new Set([
      ...parsedRows,
      ...pictureRows,
    ]),
  ];

  const props = readProperties(block);

  const [placeholders, hint] = await Promise.all([
    getPlaceholders(),
    editorItemHint(collageRows),
  ]);

  const newTabHint = placeholders(
    'opensInNewTab',
    '(opens in a new tab)',
  );

  const styles = Object.entries(OPTIONS)
    .map(([name, values]) => {
      const cell = props[name];

      return cell
        ? option(block, cell, values)
        : '';
    })
    .filter(Boolean);

  const content = buildContent(
    props,
    newTabHint,
  );

  const {
    collage,
    rendered,
  } = buildCollageImages(collageRows);

  const pendingItems = buildPendingItems(
    collageRows,
    rendered,
    hint,
  );

  const optionClasses = Object.values(OPTIONS).flat();

  block.classList.remove(...optionClasses);
  block.classList.add(...styles);

  // the images float on their own for ever: a pause / play button (WCAG 2.2.2), outside the
  // aria-hidden image layer; image-collage.css hides it where nothing moves (reduced motion,
  // Universal Editor edit mode)
  block.classList.remove('images-paused');
  const animation = imageAnimationOf([...block.classList]);
  const parallax = collage && animation.parallax
    ? followParallax(block)
    : null;
  const toggle = collage && animation.floating
    ? createAnimationToggle({ paused: false }, (paused) => {
      block.classList.toggle('images-paused', paused);
      // the parallax catches up with the scroll position when the images play again
      if (!paused) parallax?.();
    })
    : null;
  toggle?.classList.add('image-collage-toggle');

  // Background image: behind the collage images, under the overlay (image-collage.css)
  const background = buildBackground(block, props);

  block.classList.toggle('image-collage-has-background', !!background);

  // Texture image: over the background (and its overlay), under the collage images
  const texture = buildTexture(props);

  // the text area grows with an eyebrow instead of keeping the layout's fixed heights
  block.classList.toggle('image-collage-has-eyebrow', !!content?.querySelector('.image-collage-eyebrow'));

  block.replaceChildren(
    ...[
      background,
      texture,
      collage,
      content,
      pendingItems,
      toggle,
    ].filter(Boolean),
  );
}
