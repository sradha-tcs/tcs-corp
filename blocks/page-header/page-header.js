import { toClassName } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';
import {
  buildAuthorLockup, buildPageActions, buildPublished, buildReadingTime,
} from '../../decorators/article-meta-decorator.js';
import { buildTime } from '../../decorators/date-decorator.js';
import { decorateButton } from '../../decorators/button-decorator.js';
import { buildEditorItems, editorItemHint } from '../../decorators/editor-item-decorator.js';
import { HEADINGS } from '../../decorators/heading-decorator.js';
import { announceNewTab, setLinkTarget } from '../../decorators/link-decorator.js';
import { buildImage } from '../../decorators/responsive-image-decorator.js';
import { buildTagList } from '../../decorators/tag-decorator.js';
import { KEY_VALUE_ITEM, itemRows } from '../../utils/cells.js';
import { getAuthor } from '../../utils/data.js';
import { readLinkItems, readLinkRows, isSafeUrl } from '../../utils/links.js';
import { getPageMetadata } from '../../utils/metadata.js';
import { getPlaceholders } from '../../utils/placeholders.js';
import { optionOf, readProperties, textOf } from '../../utils/properties.js';
import { resolveTags } from '../../utils/taxonomy.js';

/*
 * Page Header (blocks/page-header/_page-header.json): the header of a page, its content from
 * the page's metadata (set on the page or by the locale's bulk metadata sheet): Title,
 * Description, Tags (labels from the locale's taxonomy), content-type, publish-date,
 * reading-time, author-id (name, image, designation and LinkedIn from the locale's Authors
 * data sheet, or the Author metadata), featured-image and listen-link. Share and download come
 * from code; only the Layout and the CTAs (CTA items, page-header-cta; the CTA List multifield
 * before them) are authored. Layouts (TCS DS Figma
 * "Secondary Page Header" / "L3 Header"):
 * - landing: content type eyebrow, large title, description and CTAs; the featured image
 * - secondary: content type eyebrow above both columns; title | description and CTAs
 * - article: meta row (tags, content type | date, reading time, listen / download / share);
 *   title and author | description and CTAs
 * - display: tags eyebrow and a display title | description and CTAs
 * - cta-alignment-left: meta row; title and author | description, the CTAs below the title
 * Default: landing for the landing and listing page types, else article.
 */

const LAYOUTS = ['landing', 'secondary', 'article', 'display', 'cta-alignment-left'];
const LANDING_TEMPLATES = ['landing', 'listing'];
// Text link is stored as tertiary (and as '' before): both render as a text link
const CTA_STYLES = ['primary', 'secondary', 'tertiary'];
// Button background and Button shape (CTA items, the Teaser link's names), for Primary and
// Secondary Buttons; Blue and Round authored before (CTA Link Style blue, CTA Shape round) too
const BUTTON_BACKGROUNDS = ['button-bg-blue'];
// Primary / Secondary CTA Text Color and Background (CTA items, shown by CTA Link Style): values
// <style>-text-<colour> and <style>-bg-<colour>, classes cta-text-<colour> and button-bg-<colour>
const CTA_TEXT_COLORS = ['white', 'blue', 'black'];
const CTA_BACKGROUNDS = ['white', 'blue', 'translucent'];
const LEGACY_BLUE = 'blue';
const LEGACY_ROUND = 'round';
// a Round CTA's label must fit the 6rem circle (no word broken): a longer one stays a pill
const ROUND_MAX_WORD = 12;
const ROUND_MAX_LABEL = 24;
const IMAGE_BREAKPOINTS = [{ media: '(min-width: 768px)', width: '1200' }, { width: '750' }];
// Title Font (Desktop / Tablet / Mobile): the title's size per width, as a heading of that
// level (classes title-desktop-h1 ... title-mobile-h6); the title stays the page's H1
const TITLE_FONT_WIDTHS = {
  desktop: 'pageheadertitlefont',
  tablet: 'pageheadertitlefonttablet',
  mobile: 'pageheadertitlefontmobile',
};
// Description Font: the description's size at every width (Default Font: the layout's)
const DESCRIPTION_FONTS = ['text-16px', 'text-18px', 'text-20px', 'text-24px', 'text-32px', 'text-40px'];
// Title weight and Description Font weight: pageheader-title-light ... pageheader-title-bold,
// pageheader-description-light ... pageheader-description-bold (Layout default: the layout's)
const WEIGHTS = ['light', 'regular', 'medium', 'semibold', 'bold'];
const TITLE_WEIGHTS = WEIGHTS.map((weight) => `pageheader-title-${weight}`);
const DESCRIPTION_WEIGHTS = WEIGHTS.map((weight) => `pageheader-description-${weight}`);

/** Title Font and Description Font as block classes; nothing selected keeps the layout's sizes */
function applyFonts(block, props) {
  const widths = Object.keys(TITLE_FONT_WIDTHS);
  block.classList.remove(
    ...DESCRIPTION_FONTS,
    ...TITLE_WEIGHTS,
    ...DESCRIPTION_WEIGHTS,
    ...widths.flatMap((width) => HEADINGS.map((font) => `title-${width}-${font}`)),
  );
  widths.forEach((width) => {
    const font = toClassName(textOf(props[TITLE_FONT_WIDTHS[width]]));
    if (HEADINGS.includes(font)) block.classList.add(`title-${width}-${font}`);
  });
  const descriptionFont = toClassName(textOf(props.pageheaderdescriptionfont));
  if (DESCRIPTION_FONTS.includes(descriptionFont)) block.classList.add(descriptionFont);
  const titleWeight = toClassName(textOf(props.titleweight));
  if (TITLE_WEIGHTS.includes(titleWeight)) block.classList.add(titleWeight);
  const descriptionWeight = toClassName(textOf(props.descriptionfontweight));
  if (DESCRIPTION_WEIGHTS.includes(descriptionWeight)) block.classList.add(descriptionWeight);
}

/** the layout of a Page Type: landing for the landing and listing page types, else article */
export const pageTypeLayout = (pageType = '') => (LANDING_TEMPLATES.includes(pageType.toLowerCase()) ? 'landing' : 'article');

/** the layout: the block's Layout, or from the Page Type */
function layoutOf(block, props, pageType) {
  return optionOf(block, props.classes, LAYOUTS) || pageTypeLayout(pageType);
}

/**
 * The block classes of the Style options besides the Layout: Timing Alignment, Title Font per
 * width, Description Font, Title weight and Description Font weight (the Hero variation Article
 * and case study authors them as classes_* fields and passes them on)
 */
export const STYLE_CLASSES = [
  'timing-left', 'timing-right',
  ...Object.keys(TITLE_FONT_WIDTHS).flatMap((width) => HEADINGS.map((font) => `title-${width}-${font}`)),
  ...DESCRIPTION_FONTS, ...TITLE_WEIGHTS, ...DESCRIPTION_WEIGHTS,
];

const textElement = (tagName, className, text) => {
  if (!text) return null;
  const el = document.createElement(tagName);
  if (className) el.className = className;
  el.textContent = text;
  return el;
};

function buildDescription(text) {
  if (!text) return null;
  const el = document.createElement('div');
  el.className = 'page-header-description';
  el.append(textElement('p', '', text));
  return el;
}

/**
 * The CTAs (the CTA List multifield's, then the CTA items), each in its CTA Link Style (Text
 * link, Primary or Secondary Button), a button with its Button background (button-bg-blue) and
 * Button shape (button-round, when the label fits the circle)
 */
function buildCtas(cell, rows, hint, newTabHint) {
  const ctas = document.createElement('div');
  ctas.className = 'page-header-ctas';
  const items = readLinkRows(rows);
  [...readLinkItems(cell), ...items].forEach(({
    link, newWindow, values, row,
  }) => {
    const legacyBlue = values.includes(LEGACY_BLUE);
    const type = values.find((value) => CTA_STYLES.includes(value))
      || (legacyBlue ? 'primary' : 'tertiary');
    const label = link.textContent.trim();
    decorateButton(link, {
      view: 'button', type, newWindow, newTabHint,
    });
    // Button background and Button shape apply to buttons only (not to a Text link)
    if (type !== 'tertiary') {
      // the colours of the CTA's own style (a Secondary CTA ignores the Primary ones)
      const colour = (kind, names) => names.find((name) => values.includes(`${type}-${kind}-${name}`));
      const styleBackground = colour('bg', CTA_BACKGROUNDS);
      const background = (styleBackground && `button-bg-${styleBackground}`)
        || values.find((value) => BUTTON_BACKGROUNDS.includes(value))
        || (legacyBlue ? 'button-bg-blue' : '');
      if (background) link.classList.add(background);
      const textColour = colour('text', CTA_TEXT_COLORS);
      if (textColour) link.classList.add(`cta-text-${textColour}`);
      const round = values.includes('button-round') || values.includes(LEGACY_ROUND);
      const fits = label.length <= ROUND_MAX_LABEL
        && label.split(/\s+/).every((word) => word.length <= ROUND_MAX_WORD);
      link.classList.toggle('button-round', round && fits);
    }
    if (row) moveInstrumentation(row, link);
    ctas.append(link);
  });
  const rendered = new Set(items.map(({ row }) => row));
  ctas.append(...buildEditorItems(rows.filter((row) => !rendered.has(row)), hint));
  return ctas.children.length ? ctas : null;
}

/** the author name, linked to the author's LinkedIn profile when the Authors sheet has one */
function buildAuthorName(metadata, author, t) {
  const text = author?.name || metadata.author;
  if (!text) return null;
  const name = document.createElement('p');
  name.className = 'page-header-author-name';
  // sheet values become links only when they're http(s) or a path (never javascript:)
  if (author?.linkedin && isSafeUrl(author.linkedin)) {
    const a = document.createElement('a');
    a.href = author.linkedin;
    a.textContent = text;
    setLinkTarget(a);
    announceNewTab(a, t('opensInNewTab', '(opens in a new tab)'));
    name.append(a);
  } else {
    name.textContent = text;
  }
  return name;
}

function buildAuthor(metadata, author, t) {
  const designation = [author?.designation, author?.region].filter(Boolean).join(', ');
  return buildAuthorLockup({
    picture: buildImage(author?.image ? { src: author.image, alt: '' } : null),
    name: buildAuthorName(metadata, author, t),
    designation: textElement('p', 'page-header-author-designation', designation),
    prefix: 'page-header',
  });
}

/** article: tags and content type | date, reading time and listen / download / share */
function buildMetaRow(metadata, tags, t, timingLeft) {
  const row = document.createElement('div');
  row.className = 'page-header-meta-row';
  const labels = document.createElement('div');
  labels.className = 'page-header-labels';
  labels.append(...[
    tags,
    // Only add contentType separately if timing is not on the left
    !timingLeft ? textElement('p', 'page-header-collection', metadata.contentType) : null,
  ].filter(Boolean));

  const prefix = 'page-header';
  const info = document.createElement('div');
  info.className = 'page-header-info';
  // Listen: plays the page's audio in place, for an http(s) or path link (never javascript:);
  // the audio is created on the first click (nothing is downloaded before), aria-pressed and
  // .is-playing tell whether it plays
  const listenLink = (metadata.listenLink || '').trim();
  const listen = listenLink && isSafeUrl(listenLink) ? document.createElement('button') : null;
  if (listen) {
    listen.type = 'button';
    listen.setAttribute('aria-pressed', 'false');
    let audio = null;
    const setPlaying = (playing) => {
      listen.classList.toggle('is-playing', playing);
      listen.setAttribute('aria-pressed', String(playing));
    };
    listen.addEventListener('click', () => {
      if (!audio) {
        audio = new Audio(listenLink);
        audio.addEventListener('play', () => setPlaying(true));
        audio.addEventListener('pause', () => setPlaying(false));
        audio.addEventListener('ended', () => setPlaying(false));
      }
      if (audio.paused) audio.play().catch(() => setPlaying(false));
      else audio.pause();
    });
  }

  // When timing-left: show contentType | Published Date | Reading Time with pipe separators
  // (the date stays a <time> element, the labels come from the placeholders)
  if (timingLeft) {
    const published = buildTime(metadata.publishDate, 'dd/mm/yy');
    const readingTime = buildReadingTime(metadata.readingTime, t, prefix)?.textContent;
    const metaParts = [
      metadata.contentType,
      published && [`${t('published', 'Published')} `, published],
      readingTime,
    ].filter(Boolean);
    if (metaParts.length > 0) {
      const metaLine = document.createElement('p');
      metaLine.className = 'page-header-meta-line';
      metaParts.forEach((part, i) => {
        if (i) {
          // the separator with 8px on each side (Figma); screen readers skip it
          const separator = document.createElement('span');
          separator.className = 'page-header-meta-separator';
          separator.setAttribute('aria-hidden', 'true');
          separator.textContent = '|';
          metaLine.append(' ', separator, ' ');
        }
        metaLine.append(...[part].flat());
      });
      labels.append(metaLine);
    }
  } else {
    // When timing-right: show timing components separately as before
    const timing = document.createElement('div');
    timing.className = 'page-header-timing';
    timing.append(...[
      buildPublished(metadata.publishDate, { label: t('published', 'Published'), prefix }),
      buildReadingTime(metadata.readingTime, t, prefix),
    ].filter(Boolean));
    if (timing.children.length) {
      info.append(timing);
    }
  }

  info.append(...[
    buildPageActions({
      listen, download: true, share: true, title: metadata.title, t, prefix,
    }),
  ].filter(Boolean));

  row.append(...[labels, info].filter((part) => part.children.length));
  return row.children.length ? row : null;
}

/** landing: the featured image, the page's LCP candidate */
function buildMedia(metadata) {
  const picture = buildImage(
    metadata.featuredImage ? { src: metadata.featuredImage, alt: metadata.imageAlt || '' } : null,
    IMAGE_BREAKPOINTS,
  );
  if (!picture) return null;
  const img = picture.querySelector('img');
  if (img) {
    img.loading = 'eager';
    img.fetchPriority = 'high';
  }
  const media = document.createElement('div');
  media.className = 'page-header-media';
  media.append(picture);
  return media;
}

/**
 * The page data a Page Header shows besides its title and description: the page metadata, the
 * placeholders, the tag labels and the author (Authors sheet)
 * @returns {Promise<{ metadata: Object, t: Function, pageTags: Array, author: Object }>}
 */
export async function loadPageHeaderData() {
  const metadata = getPageMetadata();
  const [t, pageTags, author] = await Promise.all([
    getPlaceholders(), resolveTags(metadata.tags), getAuthor(metadata.authorId),
  ]);
  return {
    metadata, t, pageTags, author,
  };
}

/**
 * Renders a Page Header layout into an element (the Page Header block, or the .page-header of
 * the Hero variation Article and case study): its parts, the layout class and
 * page-header-has-image. The title, description and CTAs come from the caller; the eyebrow, tags,
 * meta row, author and featured image from the page data.
 * @param {Element} el the element styled by page-header.css (class page-header)
 * @param {{ layout: string, timingLeft: boolean, title: Element|null,
 *   description: Element|null, ctas: Element|null, data: Object }} options
 */
export function renderPageHeader(el, {
  layout, timingLeft, title, description, ctas, data,
}) {
  const {
    metadata, t, pageTags, author,
  } = data;
  const tags = buildTagList(pageTags, 'page-header-tags');
  // the eyebrow: the content type (e.g. Industry), else the tags; the tags on Display
  const eyebrow = layout === 'display' ? tags
    : textElement('p', 'page-header-eyebrow', metadata.contentType) || tags;

  // intro: the title side; summary: the description side
  const intro = document.createElement('div');
  intro.className = 'page-header-intro';
  const summary = document.createElement('div');
  summary.className = 'page-header-summary';
  summary.append(...[description, ctas].filter(Boolean));
  const columns = document.createElement('div');
  columns.className = 'page-header-columns';

  const parts = [];
  let media = null;
  if (layout === 'landing') {
    // Figma 637-43570: all text on the left, the featured image on the right
    intro.append(...[eyebrow, title, description, ctas].filter(Boolean));
    media = buildMedia(metadata);
    parts.push(intro, media);
  } else if (layout === 'secondary') {
    if (title) intro.append(title);
    columns.append(...[intro, summary].filter((part) => part.children.length));
    parts.push(eyebrow, columns);
  } else if (layout === 'display') {
    intro.append(...[eyebrow, title].filter(Boolean));
    columns.append(...[intro, summary].filter((part) => part.children.length));
    parts.push(columns);
  } else if (layout === 'cta-alignment-left') {
    intro.append(...[title, buildAuthor(metadata, author, t)].filter(Boolean));
    columns.append(...[intro, description, ctas].filter(Boolean));
    parts.push(buildMetaRow(metadata, tags, t, timingLeft), columns);
  } else {
    intro.append(...[title, buildAuthor(metadata, author, t)].filter(Boolean));
    columns.append(...[intro, summary].filter((part) => part.children.length));
    parts.push(buildMetaRow(metadata, tags, t, timingLeft), columns);
  }

  el.classList.remove(...LAYOUTS);
  el.classList.add(layout);
  el.classList.toggle('page-header-has-image', !!media);
  el.replaceChildren(...parts.filter((part) => part && (part.children.length
    || part.textContent)));
}

/**
 * loads and decorates the block
 * @param {Element} block The block element
 */
export default async function decorate(block) {
  const props = readProperties(block);
  const ctaRows = itemRows(block, ['page-header-cta'], KEY_VALUE_ITEM);
  const [data, hint] = await Promise.all([loadPageHeaderData(), editorItemHint(ctaRows)]);
  const { metadata, t } = data;
  const ctas = buildCtas(props.ctas, ctaRows, hint, t('opensInNewTab', '(opens in a new tab)'));
  renderPageHeader(block, {
    layout: layoutOf(block, props, metadata.pageType),
    timingLeft: block.classList.contains('timing-left'),
    title: textElement('h1', 'page-header-title', metadata.title),
    description: buildDescription(metadata.description),
    ctas,
    data,
  });
  applyFonts(block, props);
}
