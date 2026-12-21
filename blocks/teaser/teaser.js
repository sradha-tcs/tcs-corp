import { toClassName } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';
import { hideVisually } from '../../decorators/a11y-decorator.js';
import { createAnimation } from '../../decorators/animation-decorator.js';
import {
  buildAuthorLockup, buildPageActions, buildPublished, buildReadingTime,
} from '../../decorators/article-meta-decorator.js';
import { decorateButton } from '../../decorators/button-decorator.js';
import { fromCell } from '../../decorators/content-decorator.js';
import { buildEditorItems, editorItemHint } from '../../decorators/editor-item-decorator.js';
import { buildHeading } from '../../decorators/heading-decorator.js';
import { pictureOf } from '../../decorators/image-decorator.js';
import { announceNewTab, setLinkTarget } from '../../decorators/link-decorator.js';
import { buildStats } from '../../decorators/stats-decorator.js';
import { buildTagList } from '../../decorators/tag-decorator.js';
import { buildTextBlockItems } from '../../decorators/text-block-item-decorator.js';
import { BUTTON_LEADING_ICONS } from '../../utils/buttons.js';
import { KEY_VALUE_ITEM, itemRows } from '../../utils/cells.js';
import {
  NEW_WINDOW, linkOf, readLinkItems, readLinkRows,
} from '../../utils/links.js';
import { animationLabel, isAnimation } from '../../utils/media.js';
import { getPlaceholders } from '../../utils/placeholders.js';
import {
  isOn, isOnByDefault, optionOf as option, readProperties, textOf,
} from '../../utils/properties.js';
import { readTagValues } from '../../utils/tags.js';
import { isTextBlockItemRow } from '../../utils/text-block-item.js';
import { resolveTags } from '../../utils/taxonomy.js';

// the new-tab hint of the links (placeholder opensInNewTab), set per decoration
let newTabHint = '';

/*
 * Teaser (blocks/teaser/_teaser.json): a key-value block, one row per property
 * (TCS DS Figma "Text & Image", "2 Slot Section", "Text Section - 2 Columns", "Secondary Page
 * Header", "Careers", "Media Coverage"). Layouts:
 * - Image & Text (default): image and text side by side, image left or right; centered
 *   without an image
 * - Text split (no-image): title (and author) left; description, image (e.g. a chart), stats,
 *   links and short description right; above both the eyebrow and tags, and on the right the
 *   date, reading time and listen / download / share actions (Figma "L3 Header")
 * - Background image: the image behind centered text, under an overlay
 * - Card: a rounded card with the image behind its text, links at the bottom
 * Links are Link items (teaser-link) and stats Stat items (teaser-stat), added with Add; the Links
 * and Stats multifields hold the ones authored before them. The Image collage layout was retired
 * (KB-D-102: the Image Collage block replaces it): a Teaser authored with it shows as Image & Text
 * and its Collage image items aren't shown. The Image type Lotto
 * plays a Lottie animation (.json) instead of a picture. Title Type sets the title's heading level
 * and its size, Description size the description's, both from the site type scale (styles.css
 * tokens, the same option at every width; weights come from the type styles, KB-D-103). The Style
 * options (alignment, description size, eyebrow style, image ratio and corners, link arrow, top
 * spacing, buttons side by side) become block classes.
 */

const LAYOUTS = ['no-image', 'background', 'card'];
const BG_COLORS = ['grey', 'dark', 'dark-green', 'navy'];
// Image position (Image & Text): beside the text (left, right), above / below it, or in the middle
// of it (between the Description and the Short Description)
const IMAGE_POSITIONS = ['left', 'right', 'top', 'bottom', 'middle'];
// Text link is stored as tertiary (an empty value isn't delivered: the default style would apply)
const LINK_STYLES = [
  'list',
  'primary',
  'primary-no-arrow',
  'secondary',
  'secondary-no-arrow',
  'tertiary',
  // Text link (no arrow): the text link without its trailing arrow, e.g. with a CTA Icon before it
  'tertiary-no-arrow',
  // Outline (pill): the design's outline CTA (styles.css a.button.outline), no trailing arrow
  'outline',
];
const BUTTON_BACKGROUNDS = [
  'button-bg-white',
  'button-bg-blue',
  'button-bg-translucent',
];
const BUTTON_SHAPES = [
  'button-rectangle',
];
// CTA Shadow (Primary Only) / (Secondary Only) of the Primary and Secondary CTA: the button-shadow
// class, on Primary and Secondary Buttons only (teaser.css)
const BUTTON_SHADOWS = [
  'primary-button-shadow',
  'secondary-button-shadow',
];

// Style and Image options: property (normalized name) and its values, also block classes
const OPTIONS = {
  textalignment: [
    'text-left',
    'text-center',
    'text-right',
    'text-justify',
  ],
  verticalalignment: [
    'valign-top',
    'valign-middle',
    'valign-bottom',
  ],
  imagepositionmobile: [
    'mobile-image-top',
    'mobile-image-bottom',
  ],
  titlecolor: [
    'title-dark',
    'title-white',
    'title-light-blue',
    'title-royal-blue',
    'title-soft-gray',
  ],
  // Description size: the site type scale (styles.css tokens, teaser.css); the sizes with a decimal
  // (description-2.5rem) arrive as class names without the dot. 0.875rem, 2.25rem and 2rem are no
  // longer offered (KB-D-103): 0.875rem is Body (text-regular), 2.25rem and 2rem take Heading 2
  descriptionsize: [
    'text-regular',
    'text-large',
    'text-normal',
    'description-0-875rem',
    'description-4rem',
    'description-3rem',
    'description-2-5rem',
    'description-2-25rem',
    'description-2rem',
    'description-1-75rem',
    'description-1-25rem',
  ],
  descriptioncolor: [
    'description-black',
    'description-white',
  ],
  eyebrowstyle: [
    'eyebrow-label',
    'eyebrow-grey',
    'eyebrow-white',
    'eyebrow-rich-black',
    'eyebrow-medium-light-gray',
  ],
  // Eyebrow Font size: 12px or 14px at every width (teaser.css), else the Eyebrow Style's
  eyebrowfontsize: [
    'eyebrow-size-12',
  ],
  // Eyebrow Font weight: Semibold at every width (teaser.css), else the default Regular
  eyebrowfontweight: [
    'eyebrow-weight-semibold',
  ],
  // Author designation size: 14px at every width (teaser.css), else the default 12px
  authordesignationsize: [
    'designation-size-14',
  ],
  topspacing: [
    'spacing-header',
  ],
  imageratio: [
    'ratio-8-9',
    'ratio-1-1',
    'ratio-original',
    // Fixed height: 540px high from 1024px, the width filling its column (teaser.css)
    'ratio-fixed-height',
    // Landscape (1280 × 875): the design's wide image, 1280 / 875.1 at every width (teaser.css)
    'ratio-1280-875',
  ],
  imagecorners: [
    'square',
  ],
  linkarrow: [
    'arrow-down-right',
    'arrow-none',
  ],
  // Link Arrow Color: the arrows of List links, Text links and buttons (teaser.css)
  linkarrowcolor: [
    'label-light-gray',
  ],
};
// Primary / Secondary CTA Label Font and Label Color: classes of that CTA's link (teaser.css)
const CTA_LABEL_FONTS = { 'font-14': 'teaser-cta-font-14' };
const CTA_LABEL_COLORS = { 'label-soft-gray': 'teaser-cta-label-soft-gray' };
// Title Type sizes without a heading level, no longer offered (KB-D-103): the title stays the
// authored heading, else an H2, in the nearest size of the type scale (teaser.css)
const TITLE_SIZES = ['title-2-25rem', 'title-3-125rem'];
// Primary / Secondary CTA Border color: a class of that CTA's button (teaser.css)
const CTA_BORDERS = {
  'primary-border-light-gray': 'teaser-cta-border-light-gray',
  'secondary-border-light-gray': 'teaser-cta-border-light-gray',
};

const buildTitle = (props) => buildHeading(props.title, props.titletype, 'teaser-title');

/** tags (labels from the taxonomy) */
async function buildMeta(props) {
  const meta = document.createElement('div');
  meta.className = 'teaser-meta';
  const tags = isOn(props.displaytags)
    ? buildTagList(await resolveTags(readTagValues(props.tags)), 'teaser-tags') : null;
  if (tags) meta.append(tags);
  return meta.children.length ? meta : null;
}

/** date (with its label), reading time and listen / download / share actions */
function buildInfo(props, t) {
  const info = document.createElement('div');
  info.className = 'teaser-info';
  const prefix = 'teaser';
  const date = isOn(props.showdate) && textOf(props.date)
    ? buildPublished(textOf(props.date), {
      label: textOf(props.datelabel),
      // dd-mm-yyyy | mm-dd-yyyy | mmm-d-yyyy | dd/mm/yy
      format: textOf(props.dateformat).toLowerCase() || 'dd-mm-yyyy',
      prefix,
    }) : null;
  info.append(...[
    date,
    buildReadingTime(textOf(props.readingtime), t, prefix),
    buildPageActions({
      listen: linkOf(props.listenlink),
      download: isOn(props.download),
      share: isOn(props.socialshare),
      title: textOf(props.title) || document.title,
      t,
      prefix,
    }),
  ].filter(Boolean));
  return info.children.length ? info : null;
}

/** the author: image, name and designation */
function buildAuthor(props) {
  return buildAuthorLockup({
    picture: pictureOf(props.authorimage, props.authorimagealt),
    name: textOf(props.authorname) ? fromCell(props.authorname, 'p', 'teaser-author-name') : null,
    designation: textOf(props.authordesignation)
      ? fromCell(props.authordesignation, 'p', 'teaser-author-designation') : null,
    prefix: 'teaser',
  });
}

/**
 * Resolves an authored Link Style.
 *
 * Supported values:
 * list, primary, primary-no-arrow, secondary,
 * secondary-no-arrow and tertiary.
 *
 * @param {Element} cell Property cell containing the authored style
 * @param {string} fallback Style used when the property is missing
 * @returns {string}
 */
function linkStyleOf(cell, fallback = '') {
  if (!cell) return fallback;

  const value = toClassName(textOf(cell));
  return LINK_STYLES.includes(value) ? value : '';
}

/**
 * Returns an authored appearance class when it is allowed.
 * @param {Element} cell Property cell containing the authored value
 * @param {string[]} allowedValues Allowed CSS class values
 * @returns {string}
 */
function appearanceOf(cell, allowedValues) {
  if (!cell) return '';

  const value = toClassName(textOf(cell));
  return allowedValues.includes(value) ? value : '';
}

/**
 * Renders links in their Link Style: Default text links with an arrow,
 * Primary / Secondary buttons, or List rows with dividers.
 *
 * @param {Element} container
 * @param {{
 *   link: HTMLAnchorElement,
 *   newWindow: boolean,
 *   style: string,
 *   background?: string,
 *   shape?: string
 * }[]} entries
 */
function renderLinks(container, entries) {
  let list = null;

  entries.forEach(({
    link,
    newWindow,
    style,
    background = '',
    shape = '',
    shadow = '',
    border = '',
    icon = '',
    labelClasses = [],
  }) => {
    if (style === 'list') {
      if (!list) {
        list = document.createElement('ul');
        list.className = 'teaser-link-list';
        container.append(list);
      }

      const li = document.createElement('li');
      link.className = 'teaser-link-list-item';
      setLinkTarget(link, newWindow);

      if (newWindow) {
        announceNewTab(link, newTabHint);
      }

      li.append(link);
      list.append(li);
      return;
    }

    list = null;

    const resolvedStyle = style || 'tertiary';
    const noArrow = resolvedStyle.endsWith('-no-arrow');
    const buttonStyle = noArrow
      ? resolvedStyle.replace('-no-arrow', '')
      : resolvedStyle;

    decorateButton(link, {
      view: 'button',
      type: buttonStyle,
      newWindow,
      newTabHint,
      // Primary / Secondary CTA Icon: a decorative icon before the label
      leadingIcon: icon,
    });

    if (noArrow) {
      link.classList.add('teaser-cta-no-arrow');
    }

    const supportsAppearance = [
      'primary',
      'secondary',
    ].includes(buttonStyle);

    if (supportsAppearance && background) {
      link.classList.add(background);
    }

    if (supportsAppearance && shape) {
      link.classList.add(shape);
    }

    if (supportsAppearance && shadow) {
      link.classList.add('button-shadow');
    }

    if (supportsAppearance && border) {
      link.classList.add(border);
    }

    // Primary / Secondary CTA Label Font and Label Color, whatever the Link Style
    link.classList.add(...labelClasses);

    container.append(link);
  });
}

function buildLinks(props, rows, hint) {
  const links = document.createElement('div');
  links.className = 'teaser-links';
  const pending = [];

  const multi = isOn(props.multilinks);
  // Multiple links off: the Primary and Secondary CTA, each in its own Link Style
  const ctas = multi ? [] : [
    [
      props.primarycta,
      props.primaryctatext,
      props.primaryctatarget,
      props.primaryctastyle,
      props.primaryctabackground,
      props.primaryctashape,
      props.primaryctashadow,
      props.primaryctalabelfont,
      props.primaryctalabelcolor,
      props.teaserctaprimaryborder,
      props.primaryctaicon,
      'primary',
    ],
    [
      props.secondarycta,
      props.secondaryctatext,
      props.secondaryctatarget,
      props.secondaryctastyle,
      props.secondaryctabackground,
      props.secondaryctashape,
      props.secondaryctashadow,
      props.secondaryctalabelfont,
      props.secondaryctalabelcolor,
      props.teaserctasecondaryborder,
      props.secondaryctaicon,
      'secondary',
    ],
  ].map(([
    cell,
    label,
    target,
    style,
    background,
    shape,
    shadow,
    labelFont,
    labelColor,
    borderColor,
    iconCell,
    fallback,
  ]) => {
    const link = linkOf(cell);

    if (link) {
      const authoredLabel = textOf(label);

      if (authoredLabel) {
        link.textContent = authoredLabel;
      }

      moveInstrumentation(cell, link);
    }

    return link && {
      link,
      newWindow: textOf(target) === NEW_WINDOW,
      style: linkStyleOf(style, fallback),
      background: appearanceOf(background, BUTTON_BACKGROUNDS),
      shape: appearanceOf(shape, BUTTON_SHAPES),
      shadow: appearanceOf(shadow, BUTTON_SHADOWS),
      border: CTA_BORDERS[toClassName(textOf(borderColor))] || '',
      icon: BUTTON_LEADING_ICONS.find((name) => name === toClassName(textOf(iconCell))) || '',
      labelClasses: [
        CTA_LABEL_FONTS[toClassName(textOf(labelFont))],
        CTA_LABEL_COLORS[toClassName(textOf(labelColor))],
      ].filter(Boolean),
    };
  }).filter(Boolean);
  // Multiple links on: the Links multifield (authored before Link items), in its CTA Link Style
  // (links authored before the style was per link use the former Multi Link Style)
  const fallback = linkStyleOf(props.multilinkstyle);
  const listed = multi ? readLinkItems(props.links).map((item) => ({ ...item, fallback })) : [];
  if (multi && props.links) moveInstrumentation(props.links, links);
  // the Link items, always, after the CTAs or the Links list
  const items = readLinkRows(rows);
  const more = [
    ...listed,
    ...items.map((item) => ({
      ...item,
      fallback: '',
    })),
  ].map((item) => ({
    ...item,
    style: item.values.find((value) => LINK_STYLES.includes(value))
      || item.fallback,
    background: item.values.find(
      (value) => BUTTON_BACKGROUNDS.includes(value),
    ) || '',
    shape: item.values.find(
      (value) => BUTTON_SHAPES.includes(value),
    ) || '',
  }));
  more.forEach(({ link, row }) => { if (row) moveInstrumentation(row, link); });
  const entries = [...ctas, ...more];
  const rendered = new Set(items.map(({ row }) => row));
  pending.push(...buildEditorItems(rows.filter((row) => !rendered.has(row)), hint));

  if (!entries.length && !pending.length) return null;
  if (entries.length) renderLinks(links, entries);
  links.append(...pending);
  return links;
}

/**
 * The image, or for the Image type Lotto a Lottie animation (.json), unless hidden. Behind the
 * text (Background image, Card) an animation fills its box like a cover image.
 */
function buildMedia(block, props, layout) {
  if (isOn(props.hideimage) || !props.image) return null;
  const media = document.createElement('div');
  media.className = 'teaser-media';
  const link = props.image.querySelector('a[href]');
  if (option(block, props.imageformat, ['lottie']) && link && isAnimation(link.href)) {
    const behind = layout === 'background' || layout === 'card';
    // the Image alt text: delivered as the animation link's text (utils/media.js)
    const animation = createAnimation(link.href, {
      label: textOf(props.imagealt) || animationLabel(link),
      className: 'teaser-animation',
      fit: behind ? 'xMidYMid slice' : 'xMidYMid meet',
    });
    media.append(animation, animation.animationToggle);
    return media;
  }
  const picture = pictureOf(props.image, props.imagealt);
  if (!picture) return null;
  media.append(picture);
  return media;
}

/**
 * loads and decorates the block
 * @param {Element} block The block element
 */
export default async function decorate(block) {
  const props = readProperties(block);
  // Link and Stat items: a Link item has a link (in its first cell: a Stat item starts with an
  // empty tab cell, its label may hold a link). Guard: an item of the retired Image collage
  // layout ends with its Image treatment (black-white / normal), never a stat's value
  const hasLink = (row) => !!row.firstElementChild?.querySelector('a[href]');
  const oldCollageItem = (row) => ['black-white', 'normal'].includes(textOf(row.lastElementChild));
  // Text Block items (the Short Description, KB-D-117): a cell per Text Block field, more than a
  // Link (5) or a Stat (3) item ever has
  const textBlockRows = itemRows(block, ['teaser-text-block'], (row) => KEY_VALUE_ITEM(row)
    && isTextBlockItemRow(row));
  const linkRows = itemRows(block, ['teaser-link'], (row) => KEY_VALUE_ITEM(row) && hasLink(row)
    && !isTextBlockItemRow(row));
  const statRows = itemRows(block, ['teaser-stat'], (row) => KEY_VALUE_ITEM(row) && !hasLink(row)
    && !oldCollageItem(row) && !isTextBlockItemRow(row));
  const [t, hint] = await Promise.all([
    getPlaceholders(),
    editorItemHint([...linkRows, ...statRows]),
  ]);
  newTabHint = t('opensInNewTab', '(opens in a new tab)');
  const layout = option(block, props.classes, LAYOUTS);
  const bgColor = option(block, props.bgcolor, BG_COLORS);
  const authored = toClassName(textOf(props.imageposition));
  const position = IMAGE_POSITIONS.includes(authored) ? authored
    : (IMAGE_POSITIONS.find((name) => block.classList.contains(`image-${name}`)) || 'left');
  const styles = Object.entries(OPTIONS).map(([name, values]) => option(block, props[name], values))
    .filter(Boolean);

  // header: eyebrow, date and tags (the kicker), then the title and View All
  const header = document.createElement('div');
  header.className = 'teaser-header';
  const kicker = document.createElement('div');
  kicker.className = 'teaser-kicker';
  if (isOnByDefault(props.showeyebrow) && textOf(props.eyebrow)) {
    kicker.append(fromCell(props.eyebrow, 'p', 'teaser-eyebrow'));
  }
  const meta = await buildMeta(props);
  if (meta) kicker.append(meta);
  const info = buildInfo(props, t);
  if (info) kicker.append(info);
  if (kicker.children.length) header.append(kicker);

  const headingRow = document.createElement('div');
  headingRow.className = 'teaser-heading-row';
  const title = buildTitle(props);
  if (title) {
    // Hide Title: kept for screen readers
    if (isOn(props.titlehidden)) hideVisually(title);
    headingRow.append(title);
  }
  const viewAll = linkOf(props.viewall);

  if (viewAll) {
    const authoredLabel = textOf(props.viewalltext);

    if (authoredLabel) {
      viewAll.textContent = authoredLabel;
    }

    decorateButton(viewAll, {
      view: 'button',
      type: 'primary',
    });

    viewAll.classList.add('teaser-view-all');
    moveInstrumentation(props.viewall, viewAll);
    headingRow.append(viewAll);
  }
  // intro: the title row and the author
  const intro = document.createElement('div');
  intro.className = 'teaser-intro';
  if (headingRow.children.length) intro.append(headingRow);
  const author = buildAuthor(props);
  if (author) intro.append(author);
  if (intro.children.length) header.append(intro);

  // body: description, image (Text split; Image & Text with Image position Middle), stats, links,
  // short description
  const body = document.createElement('div');
  body.className = 'teaser-body';
  if (isOnByDefault(props.showdescription) && textOf(props.description)) {
    body.append(fromCell(props.description, 'div', 'teaser-description'));
  }
  const media = buildMedia(block, props, layout);
  const middle = !!media && !layout && position === 'middle';

  if (media && (layout === 'no-image' || middle)) body.append(media);
  const stats = buildStats(props.stats, 'teaser', statRows, hint);
  if (stats) body.append(stats);
  // Link CTA Alignment: right (default) with the description, left after the text (below the
  // title in Text split)
  const linksLeft = textOf(props.linkctaalignment).toLowerCase() === 'left';
  const links = buildLinks(props, linkRows, hint);
  if (links && !linksLeft) body.append(links);
  // Short Description: the rich text field authored before Text Block items, then the Text Block
  // items (real Text Blocks, decorators/text-block-item-decorator.js)
  if (textOf(props.shortdescription)) {
    body.append(fromCell(props.shortdescription, 'div', 'teaser-short-description'));
  }
  body.append(...await buildTextBlockItems(textBlockRows, 'teaser-short-description teaser-text-block'));

  const content = document.createElement('div');
  content.className = 'teaser-content';
  content.append(...[header, body].filter((part) => part.children.length));
  if (links && linksLeft) content.append(links);

  const optionClasses = Object.values(OPTIONS).flat();

  block.classList.remove(
    ...LAYOUTS,
    'image-collage', // the retired Image collage layout: the Teaser shows as Image & Text
    ...BG_COLORS.map((color) => `bg-${color}`),
    ...optionClasses,
  );

  if (layout) {
    block.classList.add(layout);
  }

  if (bgColor) {
    block.classList.add(`bg-${bgColor}`);
  }

  block.classList.add(...styles);
  // Image position Middle is the same on every screen: no Image position (mobile)
  if (middle) block.classList.remove(...OPTIONS.imagepositionmobile);
  block.classList.toggle('buttons-inline', isOn(props.buttonssidebyside));
  // Teaser Content Fixed Width: the content at 824px (teaser.css .teaser-fixed-width)
  const fixedWidth = textOf(props.teaserfixedwidth).toLowerCase() === 'teaser-fixed-width';
  block.classList.toggle('teaser-fixed-width', fixedWidth);
  // Title Type 2.25rem / 3.125rem (Teasers authored before): the nearest type scale size
  const titleSize = toClassName(textOf(props.titletype));
  block.classList.remove(...TITLE_SIZES);
  if (TITLE_SIZES.includes(titleSize)) block.classList.add(titleSize);
  // Theme Dark (classes_theme): light text only, no background of its own (KB-D-103); not on
  // BG Color Grey, where light text wouldn't be readable
  if (bgColor === 'grey') block.classList.remove('theme-dark');
  // the image beside, above or below the text (Image & Text) or behind it (Background image, Card);
  // Image position Middle keeps it in the text (body above)
  const beside = media && layout !== 'no-image';
  const imageText = !!beside && !layout;
  IMAGE_POSITIONS.forEach((name) => block.classList.toggle(`image-${name}`, imageText && position === name && name !== 'left'));
  block.classList.toggle('teaser-has-media', imageText);

  block.replaceChildren(...[beside && !middle ? media : null, content].filter(Boolean));
}
