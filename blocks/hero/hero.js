import { loadCSS } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';
import { createAnimation } from '../../decorators/animation-decorator.js';
import { decorateButton } from '../../decorators/button-decorator.js';
import { buildEditorItems, editorItemHint } from '../../decorators/editor-item-decorator.js';
import { createBackgroundVideo } from '../../decorators/media-decorator.js';
import { readButtonOptions } from '../../utils/buttons.js';
import { FIELD_ROW_ITEM, itemRows } from '../../utils/cells.js';
import { isEditing, prefersReducedMotion } from '../../utils/environment.js';
import { NEW_WINDOW, readLinkItems, readLinkRows } from '../../utils/links.js';
import { getPageMetadata } from '../../utils/metadata.js';
import { addLegacyMotion } from '../../utils/motion.js';
import { animationLabel, isAnimation, isVideoFile } from '../../utils/media.js';
import { getPlaceholders } from '../../utils/placeholders.js';
import { onVisible } from '../../utils/viewport.js';
import { META_PROPS, mergeMeta, readAuthoredMeta } from './hero-meta.js';

// the new-tab hint of the links (placeholder opensInNewTab), set per decoration
let newTabHint = '';

/*
 * Hero (blocks/hero/_hero.json). Authored rows, in any order:
 * - content: icon, eyebrow, title (heading) and description (element group "content_")
 * - media: the hero image, or a link to a Lottie animation (.json) for the Lotto image type or
 *   to a video file (.mp4, .webm, ...) for the Video image type (its text is the Alt)
 * - CTAs: CTA items (hero-cta, added with Add, a row each after the hero's own rows): CTA Link
 *   and Title, Link Type (new-window), CTA view (primary | secondary) and CTA Arrow (right |
 *   down; without one, links to the page's own sections point down). CTAs authored before, in
 *   the CTA List composite multifield, come first: their CTA view is the link's bold (primary)
 *   / italic (secondary) formatting; a Primary one can have a Primary CTA BG Color and Border
 *   color, a Secondary one a Secondary CTA BG Color and Border color (CTA_OPTIONS), and any one
 *   a CTA Text color
 *   (CTA_TEXT_COLORS): classes of its button
 * Block options (TCS DS Figma "L1 Header" variations): lottie (Hero Image type Lotto),
 * media-video (Hero Image type Video: a muted, looping background video without a pause / play
 * button, KB-D-072; decorators/media-decorator.js createBackgroundVideo),
 * media-contained (Hero View), motion-fade | motion-slide | motion-zoom (Motion Type authored
 * before the Additional tab's animations, mapped to them),
 * align-top | align-middle | align-bottom (Vertical Alignment),
 * align-left | align-center | align-right (Horizontal Alignment, the content position),
 * text-left | text-center | text-right (Text Alignment, inside the content),
 * bg-light | bg-dark | bg-dark-subtle | bg-black | bg-charcoal-80 | bg-navy-60 | bg-charcoal-40
 * (BG Color), icon-black | icon-white | icon-blue | icon-pale-blue (Icon color: recolours the SVG
 * icon, see tintIcon), eyebrow-royal-blue | eyebrow-sky-blue (Eyebrow color, white by default,
 * in hero.css), title-black | title-white (Title color), description-black | description-white
 * (Description color; in hero.css, over the BG Color's).
 * variation-image-strip (Hero Variation Image strip): a shorter hero (heights in hero.css) with the
 * image and the title only; the icon, eyebrow, description and CTAs are left out, even when
 * authored before the variation was chosen.
 * variation-minimal-text (Hero Variation Minimal text): the Image strip's box and title without
 * media (only the BG Color): the content type above the title (the page metadata's content-type,
 * else the authored Content type) and the title; the media, icon, eyebrow, description and CTAs
 * are left out, even when authored before the variation was chosen.
 * The title of every hero, in every variation, clears from a blur, left to right, once, when it
 * first comes into view: on page load in the opening viewport, else when scrolled to (blurTitle,
 * classes in hero.css).
 * variation-article-case-study (Hero Variation Article and case study): the Page Header's layouts
 * and styles (blocks/page-header: renderPageHeader, page-header.css, loaded only for this
 * variation) with the Hero's authored title, description and CTAs instead of the page's title
 * and description; the eyebrow, tags, meta row, author and featured image come from the page
 * metadata, as in the Page Header. Its Style options are classes_* fields: Layout (layout-landing,
 * layout-secondary, layout-article, layout-display, layout-cta-alignment-left; none: from the Page
 * Type), Timing Alignment, Title Font per width, Title weight, Description Font and Description
 * Font weight (the Page Header's classes, STYLE_CLASSES), passed on to its .page-header element.
 */

// Motion Type, authored before the Additional tab's animations: its values as those animations
const LEGACY_MOTIONS = {
  'motion-fade': 'motion-fade-in', 'motion-slide': 'motion-fade-up', 'motion-zoom': 'bg-motion-scale',
};
// CTA Arrow values, and every value a CTA List item holds besides its link
const ARROWS = ['right', 'down'];
// a CTA's colours by CTA view (CTA List): Primary CTA BG Color and Border color, Secondary CTA
// BG Color and Border color, classes of its button
const CTA_OPTIONS = {
  primary: [
    'primary-bg-azure', 'primary-bg-transparent', 'primary-bg-black-40', 'primary-border-black', 'primary-border-white', 'primary-border-slate-100',
    'primary-border-none',
  ],
  secondary: [
    'secondary-bg-light-grey', 'secondary-bg-black-40', 'secondary-border-black', 'secondary-border-white',
    'secondary-border-none',
  ],
};
// CTA Text color (CTA List), a class of the button whatever its CTA view
const CTA_TEXT_COLORS = ['cta-text-black', 'cta-text-white'];
// the Default values of the CTA List selects: not empty, so Universal Editor keeps showing
// Default (an empty value shows "Select..."); they change nothing. CTA view's default isn't
// delivered (a Type field collapses into the link as bold / italic for primary / secondary only)
const CTA_DEFAULTS = [
  'same-window', 'default', 'primary-bg-default', 'primary-border-default', 'secondary-bg-default',
  'secondary-border-default',
];
const CTA_VALUES = [
  NEW_WINDOW, ...ARROWS, ...Object.values(CTA_OPTIONS).flat(), ...CTA_TEXT_COLORS, ...CTA_DEFAULTS,
];
const CTA_STYLES = ['primary', 'secondary'];

const HEADINGS = 'h1, h2, h3, h4, h5, h6';
// Hero Variation Image strip: the block class, and what the variation leaves out
const IMAGE_STRIP = 'variation-image-strip';
const IMAGE_STRIP_HIDDEN = '.hero-icon, .hero-eyebrow, .hero-description';
// Hero Variation Minimal text: the block class (the Image strip's box, no media)
const MINIMAL_TEXT = 'variation-minimal-text';
// Hero Variation Article and case study: the block class, and the Page Header layouts of its Layout
// (classes layout-landing ... layout-cta-alignment-left)
const ARTICLE_CASE_STUDY = 'variation-article-case-study';
const PAGE_HEADER_LAYOUTS = ['landing', 'secondary', 'article', 'display', 'cta-alignment-left'];
// Title size (classes_titlesize): a block class title-size-<style>, a type style of
// styles/styles.css (display-1 ... display-3, heading-1 ... heading-5) with its --<style>-size and
// --<style>-line-height
const TITLE_SIZE = /^title-size-(display|heading)-(\d)$/;
// the Page Header's Title Font (Desktop / Tablet / Mobile), authored before Title size
const TITLE_FONT = /^title-(desktop|tablet|mobile)-h\d$/;
// Enable icon animation without an authored Icon: the default icon, a wireframe cube (decorative)
const ICON_ANIMATION = 'iconanimation';
const DEFAULT_ICON = 'hero-cube-face.svg';
// the 3D cube of Enable icon animation: its rotation wrappers (outer to inner) and faces
const CUBE_AXES = ['tilt', 'spin', 'wobble'];
const CUBE_FACES = ['front', 'back', 'right', 'left', 'top', 'bottom'];
// Icon color values (the colours are in hero.css)
const ICON_COLORS = ['icon-black', 'icon-white', 'icon-blue', 'icon-pale-blue'];

/**
 * Motion Type authored before: played as the Additional tab's animations (Fade in -> Fade in,
 * Slide up -> Fade up, Zoom -> Background Scale reveal) by decorators/motion-decorator.js
 */
function mapLegacyMotion(block) {
  Object.entries(LEGACY_MOTIONS).forEach(([legacy, motion]) => {
    if (!block.classList.contains(legacy)) return;
    block.classList.remove(legacy);
    addLegacyMotion(block.classList, motion);
  });
}

/** a cell holding only links (and Link Type values): the CTA List */
function isCtaCell(cell) {
  const links = [...cell.querySelectorAll('a[href]')];
  if (!links.length || cell.querySelector(HEADINGS)) return false;
  const linkText = links.map((a) => a.textContent).join('');
  const rest = cell.cloneNode(true);
  rest.querySelectorAll('p, li, div, span').forEach((el) => {
    if (CTA_VALUES.includes(el.textContent.trim())) el.remove();
  });
  const text = rest.textContent.replace(new RegExp(NEW_WINDOW, 'g'), '');
  return text.replace(/\s/g, '') === linkText.replace(/\s/g, '');
}

/** a cell holding only the hero image, or an animation or video file link */
function isMediaCell(cell) {
  if (cell.querySelector(HEADINGS)) return false;
  const pictures = cell.querySelectorAll('picture');
  const links = [...cell.querySelectorAll('a[href]')];
  if (pictures.length === 1 && !cell.textContent.trim()) return true;
  return links.length === 1 && (isAnimation(links[0].href) || isVideoFile(links[0].href))
    && cell.textContent.trim() === links[0].textContent.trim();
}

/** sorts the hero's own rows (one cell each) into content, media and CTA List cells */
function readCells(rows) {
  const cells = { content: null, media: null, ctas: null };
  rows.forEach((row) => {
    const cell = row.firstElementChild;
    if (!cell) return;
    // media first: an animation link alone would also pass as a CTA List
    if (!cells.media && isMediaCell(cell)) cells.media = cell;
    else if (!cells.ctas && isCtaCell(cell)) cells.ctas = cell;
    else if (!cells.content) cells.content = cell;
    else cells.content.append(...cell.childNodes);
  });
  return cells;
}

function buildMedia(block, cell) {
  if (!cell) return null;
  const media = document.createElement('div');
  media.className = 'hero-media';
  const picture = cell.querySelector('picture');
  const link = cell.querySelector('a[href]');

  if (block.classList.contains('lottie') && link && isAnimation(link.href)) {
    const animation = createAnimation(link.href, { label: animationLabel(link), className: 'hero-animation' });
    media.append(animation);
    // the pause / play button above the overlay and the content, in the block's corner (appended
    // to the block after its content)
    media.animationToggle = animation.animationToggle;
  } else if (block.classList.contains('media-video') && link && isVideoFile(link.href)) {
    // the Alt text is the link text (animationLabel: none for a decorative video); no pause /
    // play button for now (KB-D-072, Proposed: WCAG 2.2.2 needs one for a video over 5 seconds)
    const video = createBackgroundVideo(link.href, {
      label: animationLabel(link), className: 'hero-video', controls: false,
    });
    media.append(video);
  } else if (picture) {
    // the hero image is the LCP candidate when the hero opens the page
    const img = picture.querySelector('img');
    if (img && block.closest('main > .section:first-of-type')) {
      img.loading = 'eager';
      img.fetchPriority = 'high';
    }
    media.append(picture);
  } else {
    return null;
  }
  return media;
}

/** icon, eyebrow and title come before the heading, the description after it */
function buildContent(cell) {
  const content = document.createElement('div');
  content.className = 'hero-content';
  if (!cell) return content;

  let elements = [...cell.children];
  // a cell that starts with the icon's picture is wrapped in one paragraph by aem.js
  // (wrapTextNodes): read the paragraph's children instead
  if (elements.length === 1 && elements[0].matches('p') && elements[0].children.length > 1
    && elements[0].querySelector(`:scope > :is(${HEADINGS}, p, picture)`)) {
    elements = [...elements[0].children];
  }
  const heading = elements.find((el) => el.matches(HEADINGS));
  const headingIndex = elements.indexOf(heading);
  const description = document.createElement('div');
  description.className = 'hero-description';

  elements.forEach((el, i) => {
    const picture = el.matches('picture') ? el : el.querySelector(':scope > picture');
    const before = headingIndex < 0 || i < headingIndex;
    if (picture && before && !content.querySelector('.hero-icon')
      && !el.textContent.trim()) {
      const icon = document.createElement('div');
      icon.className = 'hero-icon';
      icon.append(picture);
      content.append(icon);
    } else if (el === heading) {
      el.classList.add('hero-title');
      content.append(el);
    } else if (before && headingIndex >= 0 && !content.querySelector('.hero-eyebrow')) {
      el.classList.add('hero-eyebrow');
      content.append(el);
    } else {
      description.append(el);
    }
  });
  if (description.children.length) content.append(description);
  return content;
}

/**
 * The default icon: a Hero with Enable icon animation and no authored Icon gets the square outline
 * of icons/hero-cube-face.svg (decorative: empty alt) as its icon, the faces of the wireframe cube
 * (buildIconCube), in the title's colour unless an Icon color is chosen. Other heroes without an
 * Icon stay without.
 * @param {Element} block
 * @param {Element} content the .hero-content
 */
function addDefaultIcon(block, content) {
  if (!block.classList.contains(ICON_ANIMATION) || content.querySelector('.hero-icon')) return;
  const img = document.createElement('img');
  img.src = `${window.hlx.codeBasePath}/icons/${DEFAULT_ICON}`;
  img.alt = '';
  img.width = 48;
  img.height = 48;
  const picture = document.createElement('picture');
  picture.append(img);
  const icon = document.createElement('div');
  icon.className = 'hero-icon hero-icon-default';
  icon.append(picture);
  content.prepend(icon);
}

/**
 * Enable icon animation: the authored icon image (or the default face) becomes the six faces of
 * a CSS 3D cube that turns with the design prototype's motion (hero.css): no geometry in
 * JavaScript, only the elements: span.hero-icon-cube > .hero-icon-tilt > .hero-icon-spin >
 * .hero-icon-wobble > 6 span.hero-icon-face. Each face shows the image (--hero-icon-src), drawn in
 * the Icon color (or, for the default face, the title's colour) when there is one
 * (hero-icon-cube-tinted). The cube is an image with the icon's alt text, or hidden from
 * assistive technology when the icon is decorative; it takes the icon's editor instrumentation.
 * @param {Element} block
 * @param {Element} content the .hero-content
 */
function buildIconCube(block, content) {
  if (!block.classList.contains(ICON_ANIMATION)) return;
  const icon = content.querySelector('.hero-icon');
  const picture = icon?.querySelector('picture');
  const img = icon?.querySelector('img');
  if (!img?.getAttribute('src')) return;
  const cube = document.createElement('span');
  cube.className = 'hero-icon-cube';
  const alt = img.alt.trim();
  if (alt) {
    cube.setAttribute('role', 'img');
    cube.setAttribute('aria-label', alt);
  } else {
    cube.setAttribute('aria-hidden', 'true');
  }
  const inner = CUBE_AXES.reduce((parent, axis) => {
    const wrapper = document.createElement('span');
    wrapper.className = `hero-icon-${axis}`;
    parent.append(wrapper);
    return wrapper;
  }, cube);
  inner.append(...CUBE_FACES.map((face) => {
    const el = document.createElement('span');
    el.className = `hero-icon-face hero-icon-face-${face}`;
    return el;
  }));
  [picture, img].filter(Boolean).forEach((el) => moveInstrumentation(el, cube));
  const colored = ICON_COLORS.some((color) => block.classList.contains(color))
    || icon.classList.contains('hero-icon-default');
  icon.style.setProperty('--hero-icon-src', `url("${img.src.replace(/["\\]/g, '\\$&')}")`);
  icon.classList.add('hero-icon-cubed');
  icon.classList.toggle('hero-icon-cube-tinted', colored);
  icon.replaceChildren(cube);
}

/**
 * Icon color: an SVG shown as an img can't take a CSS colour, so the icon is drawn as a mask
 * over a coloured box (the img stays, invisible, for its size and alternative text). Without
 * an Icon color, or an icon, nothing changes; the default icon is always drawn this way, so
 * without an Icon color it takes the title's colour (dark on light, white on dark BG Colors).
 */
function tintIcon(block, content) {
  const icon = content.querySelector('.hero-icon');
  const img = icon?.querySelector('img');
  const src = img?.getAttribute('src');
  const colored = ICON_COLORS.some((color) => block.classList.contains(color));
  if (!src || !(colored || icon.classList.contains('hero-icon-default'))) return;
  icon.style.setProperty('--hero-icon-src', `url("${img.src.replace(/["\\]/g, '\\$&')}")`);
  icon.classList.add('hero-icon-tinted');
}

/**
 * Title size, in every variation: the title takes the size and line height of the chosen type
 * style of styles/styles.css (title-size-display-1 -> --display-1-size, --display-1-line-height;
 * read by hero.css as --hero-title-font-size / --hero-title-line-height; Article and case study
 * also its --<style>-spacing, over the Page Header's title), so any style there can be offered
 * with just a dialog option. Display 2 is the default, also for heroes without a Title size
 * (an Article and case study hero with a Page Header Title Font authored before keeps it). The
 * heading element follows the chosen size: a Display style or Heading 1 makes the title an h1,
 * Heading 2 to 5 an h2 to h5; without one it keeps the element AEM delivers (Title heading level:
 * h1 for new heroes).
 * One h1 per page: an h1 earlier in main makes it an h2. Call it once the title is in the page.
 *
 * @param {Element} block The Hero block
 * @param {Element|null} title The Hero title
 * @returns {Element|null} The title (a new element when its tag changed)
 */
function sizeTitle(block, title) {
  if (!title) return title;
  const names = [...block.classList];
  const chosen = names.map((name) => name.match(TITLE_SIZE)).find(Boolean);
  // none chosen (heroes authored before Title size): Display 2, except an Article and case study
  // hero with a Title Font authored before, which keeps it
  const legacyFont = !chosen && block.classList.contains(ARTICLE_CASE_STUDY)
    && names.some((name) => TITLE_FONT.test(name));
  const [, kind, step] = chosen || (legacyFont ? [] : [null, 'display', '2']);
  if (kind) {
    // Display 2 is hero.css's default (the Home template may shrink it): only another style is set
    if (`${kind}-${step}` !== 'display-2') {
      block.style.setProperty('--hero-title-font-size', `var(--${kind}-${step}-size)`);
      block.style.setProperty('--hero-title-line-height', `var(--${kind}-${step}-line-height)`);
      block.style.setProperty('--hero-title-letter-spacing', `var(--${kind}-${step}-spacing)`);
    }
    // Article and case study: the size wins over the Page Header layout's title (hero.css)
    title.classList.add('hero-title-sized');
  }
  let level = title.localName;
  if (chosen) level = kind === 'display' ? 'h1' : `h${step}`;
  const earlierH1 = [...(block.closest('main') || document).querySelectorAll('h1')]
    // eslint-disable-next-line no-bitwise
    .some((h1) => h1.compareDocumentPosition(block) & Node.DOCUMENT_POSITION_FOLLOWING);
  if (level === 'h1' && earlierH1) level = 'h2';
  if (level === title.localName) return title;
  const heading = document.createElement(level);
  [...title.attributes].forEach(({ name, value }) => heading.setAttribute(name, value));
  heading.replaceChildren(...title.childNodes);
  title.replaceWith(heading);
  return heading;
}

/**
 * Reveals a Hero title word by word, in every variation (the title of Default and Image strip,
 * the Page Header title of Article and case study): the words wait hidden (hero-title-blur) and
 * clear from a blur once, when the title first comes into view (hero-title-blur-play): on page
 * load for a hero in the opening viewport, when it is scrolled to for a hero further down. Call it
 * once the title is in the page. Not in edit mode, for reduced motion, without title text, or for
 * a title with formatting (child elements).
 *
 * @param {Element|null} title The Hero title
 */
function blurTitle(title) {
  const text = title?.textContent.replace(/\s+/g, ' ').trim();

  if (
    !text
    || title.children.length
    || isEditing()
    || prefersReducedMotion()
  ) return;

  const fragment = document.createDocumentFragment();
  let wordIndex = 0;

  text.split(/(\s+)/).forEach((part) => {
    if (!part) return;

    if (/^\s+$/.test(part)) {
      fragment.append(' ');
      return;
    }

    const word = document.createElement('span');

    word.className = 'hero-title-word';
    word.setAttribute('aria-hidden', 'true');
    word.style.setProperty('--word-index', wordIndex);
    word.textContent = part;

    fragment.append(word);
    wordIndex += 1;
  });

  title.setAttribute('aria-label', text);
  title.replaceChildren(fragment);
  title.classList.add('hero-title-blur');
  // once, when a quarter of the title is in view (at once if it is in view on load); a hero in
  // a section still loading (hidden) plays when its section is shown
  onVisible(title, () => title.classList.add('hero-title-blur-play'), { threshold: 0.25 });
}

/** the CTAs: the CTA List multifield's, then the CTA items (with their instrumentation) */
function buildCtas(cell, rows, hint) {
  const ctas = document.createElement('div');
  ctas.className = 'hero-ctas';
  const items = readLinkRows(rows);
  [...readLinkItems(cell), ...items].forEach(({
    link: a, newWindow, values, row,
  }) => {
    // CTA view: Primary / Secondary buttons; Default is a text link with an arrow
    const type = row ? values.find((value) => CTA_STYLES.includes(value))
      : readButtonOptions(a).type;
    decorateButton(a, {
      view: 'button',
      type: CTA_STYLES.includes(type) ? type : 'tertiary',
      newWindow,
      newTabHint,
    });
    // only the colours of the CTA's own view (e.g. a Primary CTA ignores the Secondary ones)
    a.classList.add(...values.filter((value) => CTA_OPTIONS[type]?.includes(value)
      || CTA_TEXT_COLORS.includes(value)));
    const arrow = values.find((value) => ARROWS.includes(value));
    if (arrow === 'down' || (!arrow && a.getAttribute('href').startsWith('#'))) {
      a.classList.add('hero-cta-down');
    }
    if (row) moveInstrumentation(row, a);
    ctas.append(a);
  });
  // in the editor, CTA items without a link yet
  const rendered = new Set(items.map(({ row }) => row));
  ctas.append(...buildEditorItems(rows.filter((row) => !rendered.has(row)), hint));
  return ctas.children.length ? ctas : null;
}

/**
 * Hero Variation Article and case study: a Page Header layout (blocks/page-header) in a
 * .page-header element, with the Hero's authored title (its heading level kept), description and
 * CTAs; the rest from the page data, as in the Page Header. The Page Header's code and styles load
 * only here, so other heroes don't wait for them.
 * @param {Element} block
 * @param {{ content: Element|null, ctas: Element|null }} cells the hero's authored cells
 * @param {Element[]} ctaRows the CTA items
 * @param {string} hint the editor's placeholder text for empty CTA items
 */
/**
 * The meta parts of an Article and case study content cell (Content type, Published date,
 * Reading time: the fields before the Title), taken out of the cell so they don't
 * become description, as { prop, text, href } for readAuthoredMeta. In Universal Editor only the
 * parts of these fields (data-aue-prop); on the page every text or link part before the title
 * (the icon's picture is left).
 * @param {Element|null} cell
 * @returns {Array<{ prop: string, text: string, href: string, el: Element }>}
 */
function takeMetaParts(cell) {
  if (!cell) return [];
  let elements = [...cell.children];
  // a cell whose content was wrapped in one paragraph by aem.js (wrapTextNodes), as in buildContent
  if (elements.length === 1 && elements[0].matches('p') && elements[0].children.length > 1) {
    elements = [...elements[0].children];
  }
  const propOf = (el) => (el.dataset.aueProp || el.querySelector('[data-aue-prop]')?.dataset.aueProp || '');
  const headingIndex = elements.findIndex((el) => el.matches(HEADINGS));
  const parts = [];
  elements.forEach((el, i) => {
    const prop = propOf(el);
    const metaField = prop in META_PROPS;
    const beforeTitle = headingIndex >= 0 && i < headingIndex;
    const iconOnly = el.querySelector('picture') && !el.textContent.trim();
    if (!(metaField || (beforeTitle && !prop && !iconOnly))) return;
    const link = el.matches('a[href]') ? el : el.querySelector('a[href]');
    parts.push({
      prop, text: el.textContent, href: link?.getAttribute('href') || '', el,
    });
    el.remove();
  });
  return parts;
}

/**
 * Hero Variation Minimal text: the content type above the title, p.hero-content-type: the page
 * metadata's content-type (the metadata sheet) wins, the authored Content type is the fallback
 * (e.g. the author view, where the sheet doesn't apply). Takes the meta parts out of the content
 * cell (takeMetaParts), so call it before buildContent.
 * @param {Element|null} cell the hero's content cell
 * @returns {Element|null}
 */
function buildContentType(cell) {
  const parts = takeMetaParts(cell);
  const authored = readAuthoredMeta(parts).contentType || '';
  const text = String(getPageMetadata().contentType || '').trim() || authored;
  if (!text) return null;
  const label = document.createElement('p');
  label.className = 'hero-content-type';
  label.textContent = text;
  // in Universal Editor the authored field stays selectable on the label
  const field = parts.find(({ prop }) => prop === 'content_contentLabel')?.el;
  const instrumented = field?.matches('[data-aue-prop]') ? field : field?.querySelector('[data-aue-prop]');
  if (instrumented && text === authored) moveInstrumentation(instrumented, label);
  return label;
}

async function decorateArticleCaseStudy(block, cells, ctaRows, hint) {
  const [pageHeader] = await Promise.all([
    import('../page-header/page-header.js'),
    loadCSS(`${window.hlx.codeBasePath}/blocks/page-header/page-header.css`),
  ]);
  const loaded = await pageHeader.loadPageHeaderData();
  // the authored Content type, Published date and Reading time: only where the page
  // metadata (the metadata sheet) has no value
  const authoredMeta = readAuthoredMeta(takeMetaParts(cells.content));
  const data = { ...loaded, metadata: mergeMeta(loaded.metadata, authoredMeta) };
  const content = buildContent(cells.content);
  const title = content.querySelector('.hero-title');
  title?.classList.replace('hero-title', 'page-header-title');
  const description = content.querySelector('.hero-description');
  description?.classList.replace('hero-description', 'page-header-description');
  const ctas = buildCtas(cells.ctas, ctaRows, hint);
  ctas?.classList.add('page-header-ctas');

  const header = document.createElement('div');
  header.className = 'page-header';
  const styleClasses = pageHeader.STYLE_CLASSES.filter((name) => block.classList.contains(name));
  header.classList.add(...styleClasses);
  pageHeader.renderPageHeader(header, {
    layout: PAGE_HEADER_LAYOUTS.find((name) => block.classList.contains(`layout-${name}`))
      || pageHeader.pageTypeLayout(data.metadata.pageType),
    timingLeft: block.classList.contains('timing-left'),
    title,
    description,
    ctas,
    data,
  });
  // keep Universal Editor instrumentation of the authored cells
  if (cells.content) moveInstrumentation(cells.content, header);
  if (ctas && cells.ctas) moveInstrumentation(cells.ctas, ctas);
  block.classList.remove('hero-has-media');
  block.replaceChildren(header);
  blurTitle(sizeTitle(block, title));
}

/**
 * loads and decorates the block
 * @param {Element} block The block element
 */

export default async function decorate(block) {
  const imageStrip = block.classList.contains(IMAGE_STRIP);
  const minimalText = block.classList.contains(MINIMAL_TEXT);
  // Image strip and Minimal text: the title only (Minimal text with its content type), no CTAs
  const titleOnly = imageStrip || minimalText;
  const ctaRows = itemRows(block, ['hero-cta'], FIELD_ROW_ITEM);
  const cells = readCells([...block.children].filter((row) => !ctaRows.includes(row)));
  // the editor's placeholder text; on the page the hero doesn't wait for anything
  const hint = titleOnly ? '' : await editorItemHint(ctaRows);
  // placeholders only when a CTA opens a new tab (the hero is often the LCP); read from the
  // parsed CTAs (decorateBlock has wrapped the cell text in paragraphs); Image strip and Minimal
  // text have no CTAs
  const opensNewTab = !titleOnly
    && [...readLinkItems(cells.ctas), ...readLinkRows(ctaRows)].some(({ newWindow }) => newWindow);
  newTabHint = opensNewTab ? (await getPlaceholders())('opensInNewTab', '(opens in a new tab)') : '';
  if (block.classList.contains(ARTICLE_CASE_STUDY)) {
    await decorateArticleCaseStudy(block, cells, ctaRows, hint);
    mapLegacyMotion(block);
    return;
  }
  // Minimal text: no media (only the BG Color), the content type above the title
  const media = minimalText ? null : buildMedia(block, cells.media);
  const contentType = minimalText ? buildContentType(cells.content) : null;
  const content = buildContent(cells.content);
  if (titleOnly) {
    content.querySelectorAll(IMAGE_STRIP_HIDDEN).forEach((el) => el.remove());
  }
  if (contentType) content.prepend(contentType);
  const ctas = titleOnly ? null : buildCtas(cells.ctas, ctaRows, hint);
  if (ctas) content.append(ctas);
  if (!titleOnly) {
    addDefaultIcon(block, content);
    buildIconCube(block, content);
  }
  tintIcon(block, content);
  // keep Universal Editor instrumentation of the authored cells
  if (media) moveInstrumentation(cells.media, media);
  if (cells.content) moveInstrumentation(cells.content, content);
  if (ctas && cells.ctas) moveInstrumentation(cells.ctas, ctas);

  block.classList.toggle('hero-has-media', !!media);
  block.replaceChildren(...[media, content, media?.animationToggle].filter(Boolean));
  blurTitle(sizeTitle(block, content.querySelector('.hero-title')));
  mapLegacyMotion(block);
}
