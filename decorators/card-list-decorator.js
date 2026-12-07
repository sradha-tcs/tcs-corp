/**
 * Card list decorator: the cards of the TCS DS Figma List variations, shared by the List
 * (pages and links) and Cards (manually authored cards) blocks, so both render the same markup
 * and look the same (styles/card-list.css, imported by their block CSS):
 * - a header: title, description and a call to action
 * - image, panel, report and statistic cards, a feature card, or rows of links
 * - grid or horizontal scroll per breakpoint (desktop >= 1024px, tablet 641-1023px, mobile),
 *   with previous / next buttons, a scroll indicator, drag and keyboard (scroller decorator)
 * - the data layer state of the list and its cards (clicks: the data layer decorator)
 * The settings are utils/card-list-config.js (normalizePresentation); a card is the card
 * model of blocks/list/README.md (title, description or body, image, eyebrow, tags, date, ...).
 */
import { hideVisually } from './a11y-decorator.js';
import { buildAuthorLockup } from './article-meta-decorator.js';
import { decorateButton } from './button-decorator.js';
import { trackPage } from './data-layer-decorator.js';
import { buildHeading } from './heading-decorator.js';
import { createIconButton } from './icon-button-decorator.js';
import { announceNewTab, setLinkTarget } from './link-decorator.js';
import { buildImage } from './responsive-image-decorator.js';
import { createScroller } from './scroller-decorator.js';
import { bone, skeletonElement } from './skeleton-decorator.js';
import { moveInstrumentation } from '../scripts/scripts.js';
import { pushComponents } from '../utils/analytics.js';
import { readButtonOptions } from '../utils/buttons.js';
import {
  BREAKPOINTS, HEADINGS, featureCta, kindOf, revealsOnHover, showsCta, themeOf,
  visibleTags,
} from '../utils/card-list-config.js';
import { uniqueId } from '../utils/ids.js';
import { textOf } from '../utils/properties.js';
import { currentBreakpoint } from '../utils/viewport.js';

const MAX_CARD_TAGS = 3;
// the card kinds whose picture is their own image: no Card colour; Show description and Show
// content type apply to them
const IMAGE_KINDS = ['image', 'half-image'];
const IMAGE_BREAKPOINTS = [{ media: '(min-width: 641px)', width: '750' }, { width: '600' }];
const FEATURE_BREAKPOINTS = [{ media: '(min-width: 768px)', width: '1600' }, { width: '750' }];

const element = (tagName, className, content) => {
  const el = document.createElement(tagName);
  if (className) el.className = className;
  if (content) el.textContent = content;
  return el;
};

/**
 * The header: the title (Title + Heading type), description and call to action (CTA link,
 * text and style); for lists made before, the authored heading and link.
 * @param {{ props: Object<string, Element>, legacy?: boolean, heading?: Element,
 *   legacyLink?: Element }} read
 * @param {{ base: string }} ids the id the title's id starts with
 * @returns {{ header: Element|null, heading: Element|null }}
 */
export function buildCardListHeader(read, ids) {
  const { props, legacy } = read;
  const header = element('div', 'list-header');
  let heading = legacy ? read.heading : buildHeading(props.title, props.titletype, '', 'h2');
  if (heading && !heading.textContent.trim()) heading = null;
  const titleSlot = element('div', 'list-title-slot');
  if (heading) {
    heading.id = heading.id || `${ids.base}-title`;
    heading.classList.add('list-title');
    titleSlot.append(heading);
  }
  const intro = props.description?.textContent.trim() ? element('div', 'list-description') : null;
  if (intro) {
    intro.append(...props.description.childNodes);
    titleSlot.append(intro);
  }
  if (titleSlot.children.length) header.append(titleSlot);

  const link = legacy ? read.legacyLink : props.link?.querySelector('a[href]');
  if (link) {
    const label = textOf(props.linktext);
    if (label) link.textContent = label;
    // Link Type collapses into the link as bold / italic (AEM); a linktype row (older markup) too
    const type = (!legacy && textOf(props.linktype).toLowerCase()) || readButtonOptions(link).type;
    decorateButton(link, { view: 'button', type: ['primary', 'secondary'].includes(type) ? type : 'tertiary' });
    link.dataset.cmpInteraction = 'cta';
    const ctaSlot = element('div', 'list-cta-slot');
    ctaSlot.append(link);
    header.append(ctaSlot);
  }
  return header.children.length ? { header, heading } : { header: null, heading };
}

/** the heading level of the card titles: one below the list's heading (h3 without one) */
export const cardHeadingLevel = (heading) => HEADINGS[Math.min(
  5,
  HEADINGS.indexOf(heading?.tagName.toLowerCase() || 'h2') + 1,
)];

/**
 * a card's link: the card's destination, secure in a new tab, named by its label (an accessible
 * name, when given, is set before the new-tab hint, which extends it)
 */
function cardLink(card, label, t, name = '') {
  const a = element('a', 'list-card-link', label);
  a.href = card.url;
  const accessibleName = card.accessibilityLabel || name;
  if (accessibleName) a.setAttribute('aria-label', accessibleName);
  if (card.openInNewTab) {
    setLinkTarget(a, true);
    announceNewTab(a, t('opensInNewTab', '(opens in a new tab)'));
  }
  if (card.external) a.dataset.external = 'true';
  a.dataset.cardId = card.id;
  a.dataset.cmpInteraction = 'card';
  if (card.analyticsLabel) a.dataset.analyticsLabel = card.analyticsLabel;
  return a;
}

const labelRow = (className, values) => {
  const items = values.filter(Boolean);
  if (!items.length) return null;
  const row = element('p', className);
  items.forEach((value) => row.append(typeof value === 'string' ? element('span', '', value) : value));
  return row;
};

const timeOf = (card) => {
  if (!card.date) return null;
  const time = element('time', '', card.date);
  if (card.dateISO) time.dateTime = card.dateISO;
  return time;
};

/** the reading time (8m), in its own span: it keeps its case in the upper case kicker */
const readingTimeOf = (card, t) => {
  const value = /^\d+$/.test(card.readingTime)
    ? t('minutesShort', '{n}m', { n: card.readingTime }) : card.readingTime;
  return value ? element('span', 'list-card-reading-time', value) : '';
};

/**
 * the description: the card's rich text (Cards) or its text; with a List Item's Show 3-line
 * ellipsis (ellipsis) cut to three lines (list-description-ellipsis, blocks/list/list.css)
 */
function descriptionOf(card, className, ellipsis = false) {
  let description = null;
  if (card.body?.textContent.trim()) {
    description = element('div', `${className} list-card-body`);
    // the rich text stays editable in place in Universal Editor
    moveInstrumentation(card.body, description);
    description.append(...card.body.childNodes);
  } else if (card.description) {
    description = element('p', className, card.description);
  }
  if (description && ellipsis) description.classList.add('list-description-ellipsis');
  return description;
}

function mediaOf(card, config, breakpoints) {
  if (!config.showImage || !card.image) return null;
  const picture = card.picture
    ? card.picture.cloneNode(true)
    : buildImage({ src: card.image, alt: card.imageAlt }, breakpoints);
  if (!picture) return null;
  const img = picture.tagName === 'IMG' ? picture : picture.querySelector('img');
  if (img) {
    img.alt = card.imageAlt || '';
    img.loading = config.imageLoading;
  }
  const media = element('div', 'list-card-media');
  media.append(picture);
  return media;
}

/**
 * The presentation of one card: the list's (or Cards') Show options with the card's own Display
 * toggles (List Item: Hide Title, Show Description / Image / Eyebrow / Label / Action Label).
 * A List Item's Show Action Label alone decides its call to action (showsCta); a linked card
 * keeps one visible link: without a call to action, a hidden title stays visible.
 */
function displayOf(card, config) {
  const own = card.display || {};
  const titleHidden = !!own.titleHidden && !!card.title;
  return {
    ...config,
    showImage: config.showImage && own.showImage !== false,
    showEyebrow: config.showEyebrow && own.showEyebrow !== false,
    showDescription: config.showDescription && own.showDescription !== false,
    // a card's own Show Description off hides it on text cards too
    ownDescription: own.showDescription !== false,
    // a List Item's Show 3-line ellipsis (off unless authored on)
    descriptionEllipsis: own.descriptionEllipsis === true,
    showCta: showsCta(config, own),
    showLabel: own.showLabel !== false,
    // the List's Show content type (image cards); Cards and lists authored before show it
    showContentLabel: config.showContentLabel !== false,
    titleHidden,
  };
}

/**
 * The card's CTA buttons (Cards: CTA 1, CTA 2), each its own link, above the card's link: in
 * their CTA Style (Secondary by default, Primary, without the arrow, or a text link), in a new
 * tab when chosen (announced)
 */
function ctaButtonsOf(card, t) {
  if (!card.ctas?.length) return null;
  const group = element('div', 'list-card-ctas');
  card.ctas.forEach((cta) => {
    const a = element('a', 'list-card-cta', cta.label);
    a.href = cta.url;
    // the CTA's link stays editable in place in Universal Editor
    if (cta.ref) moveInstrumentation(cta.ref, a);
    const noArrow = cta.style.endsWith('-no-arrow');
    decorateButton(a, {
      view: 'button',
      type: cta.style.replace('-no-arrow', ''),
      newWindow: cta.newWindow,
      newTabHint: t('opensInNewTab', '(opens in a new tab)'),
    });
    if (noArrow) a.classList.add('list-card-cta-no-arrow');
    if (cta.external) a.dataset.external = 'true';
    a.dataset.cmpInteraction = 'cta';
    group.append(a);
  });
  return group;
}

/** a title kept for screen readers and the heading outline, not shown (Hide Title) */
function hiddenTitle(title, display) {
  if (title && display.titleHidden) hideVisually(title);
  return title;
}

/**
 * A card of a kind (image, half-image, panel, report, stat). Its one link covers the card: the
 * call to action when shown, else the title; a card without a destination isn't linked.
 */
export function renderCard(card, listConfig, { t, level, kind }) {
  const config = displayOf(card, listConfig);
  const article = element('article', `list-card list-card-${kind}`);
  const imageKind = IMAGE_KINDS.includes(kind);
  // Card colour paints panel, report and statistic cards; image and half-image cards have their
  // image
  const theme = imageKind ? '' : themeOf(card, config.cardTheme);
  if (theme) article.classList.add(`theme-${theme}`);
  // Cards: the Title size (96px, 48px, H1 to H6)
  if (card.titleSize) article.classList.add(`title-size-${card.titleSize}`);
  // List Item: the title and description colours
  if (card.titleColor) article.classList.add(`title-color-${card.titleColor}`);
  if (card.descriptionColor) article.classList.add(`description-color-${card.descriptionColor}`);
  const ctaButtons = ctaButtonsOf(card, t);
  const readingTime = readingTimeOf(card, t);
  // Show content type off (List): image and half-image cards show neither its tag nor its label
  const tags = config.showTags ? visibleTags(card, {
    contentType: !imageKind || config.showContentLabel, max: MAX_CARD_TAGS,
  }) : [];
  const eyebrow = config.showEyebrow ? card.eyebrow : '';
  const linked = config.linkItems && !!card.url;

  // Card hover effect Reveal on hover (Panel cards, revealsOnHover; styles/card-list.css): the call
  // to action appears on hover and focus, so the title is the card's link (always visible, with
  // its focus ring) and the call to action only its visual
  const reveal = revealsOnHover(card, listConfig, kind);
  if (reveal) article.classList.add('hover-reveal');

  // the call to action, when shown, is the card's one link; else the title is
  const defaultCta = { report: t('download', 'Download'), panel: t('explore', 'Explore') }[kind] || '';
  const ctaLabel = config.showCta ? card.ctaLabel || defaultCta : '';
  // a List Item's CTA style, else the card style's (a text link; Secondary on statistic cards)
  const ctaType = card.ctaStyle || { stat: 'secondary' }[kind] || 'tertiary';
  // a hidden title can't be the card's link (an invisible focus): without a call to action,
  // the title stays visible
  const cta = linked && ctaLabel
    ? cardLink(card, ctaLabel, t, card.title ? `${ctaLabel}: ${card.title}` : '') : null;
  const titleLinked = linked && (!cta || reveal);
  if (titleLinked) config.titleHidden = false;
  if (cta) {
    decorateButton(cta, { view: 'button', type: ctaType });
  }
  if (cta && reveal) {
    // the title link covers the card: the call to action is out of the tab order and hidden from
    // screen readers (the title link names the card), its overlay off (styles/card-list.css)
    cta.classList.add('list-card-cta-visual');
    cta.setAttribute('aria-hidden', 'true');
    cta.tabIndex = -1;
    cta.removeAttribute('aria-label');
  }
  // a card without a title (e.g. an image and a description) has no heading
  const title = card.title ? element(level, 'list-card-title') : null;
  if (title && titleLinked) title.append(cardLink(card, card.title, t));
  else if (title) title.textContent = card.title;
  hiddenTitle(title, config);
  // Show description hides it on image and half-image cards; text cards (panel, report, stat)
  // show it unless the card's own Show Description is off
  const description = (config.showDescription || !imageKind) && config.ownDescription
    ? descriptionOf(card, 'list-card-description', config.descriptionEllipsis) : null;
  const date = config.showDate ? timeOf(card) : null;
  const contentType = card.contentTypeLabel || card.contentType;

  let parts;
  // half-image: the text, its CTA buttons and its call to action in one padded group, above the
  // image
  let textGroup = null;
  if (kind === 'half-image') {
    // Figma "Theme Card: Half Image": eyebrow (or the first tag), title and description on a
    // white card, the image filling its lower part (no image: a text card)
    textGroup = element('div', 'list-card-content');
    textGroup.append(...[labelRow('list-card-kicker', [eyebrow || tags[0]]), title, description,
      ctaButtons].filter(Boolean));
    parts = [textGroup, mediaOf(card, config, IMAGE_BREAKPOINTS)];
  } else if (kind === 'image') {
    parts = [
      mediaOf(card, config, IMAGE_BREAKPOINTS),
      // an eyebrow (e.g. client | industry) takes the place of the tags
      labelRow('list-card-kicker', [eyebrow, ...(eyebrow ? [] : tags),
        config.showTags ? readingTime : '']),
      title,
      description,
      labelRow('list-card-meta', [config.showContentLabel ? contentType : '', date]),
    ];
  } else if (kind === 'report') {
    // Figma report card: its type over the title and description, then a Download link
    parts = [
      labelRow('list-card-kicker', [contentType || eyebrow]),
      title,
      description,
    ];
  } else if (kind === 'stat') {
    const top = element('div', 'list-card-top');
    top.append(...[labelRow('list-card-kicker', [eyebrow]), title].filter(Boolean));
    const bottom = element('div', 'list-card-bottom');
    // the CTA buttons (Cards) join the Label and description at the bottom
    bottom.append(...[card.subtitle && config.showLabel ? element('p', 'list-card-subtitle', card.subtitle) : null,
      description, ctaButtons].filter(Boolean));
    parts = [top, bottom.children.length ? bottom : null];
  } else {
    // Cards: a panel with CTA buttons has the title at the top and its Label, description and
    // buttons at the bottom; other panels are as before (no Label)
    const bottom = ctaButtons ? element('div', 'list-card-bottom') : null;
    const label = bottom && card.subtitle && config.showLabel ? element('p', 'list-card-subtitle', card.subtitle) : null;
    if (bottom) bottom.append(...[label, description, ctaButtons].filter(Boolean));
    parts = [
      theme === 'image' ? mediaOf(card, config, FEATURE_BREAKPOINTS) : null,
      labelRow('list-card-kicker', [eyebrow || tags[0]]),
      title,
      bottom || description,
    ];
  }
  // the CTA buttons of the image and report cards: after the text (panel and statistic cards
  // have them in their bottom group, half-image cards in their text group)
  const bottomGroup = ctaButtons?.parentElement;
  if (ctaButtons && !bottomGroup) parts.push(ctaButtons);
  if (cta) {
    const action = element('p', 'list-card-action');
    action.append(cta);
    // with CTA buttons, the call to action joins their bottom group, after them; on a half-image
    // card it stays above the image
    const group = bottomGroup || textGroup;
    if (group) group.append(action);
    else parts.push(action);
  }
  article.append(...parts.filter(Boolean));
  if (card.analyticsLabel) article.dataset.analyticsLabel = card.analyticsLabel;
  return article;
}

/** a row of the list of links (Display as teaser off) */
export function renderRow(card, listConfig, { t, level }) {
  const config = displayOf(card, listConfig);
  const article = element('article', 'list-row');
  const linked = config.linkItems && !!card.url;
  const title = card.title ? element(level, 'list-row-title') : null;
  if (title && linked) {
    const link = cardLink(card, card.title, t);
    // the title's text in a box of its own: it slides on hover (styles/card-list.css) while the
    // link, whose overlay covers the row, stays in place (a transform on it would shrink that)
    const text = element('span', 'list-row-title-text');
    text.append(...link.childNodes);
    link.append(text);
    title.append(link);
  } else if (title) title.textContent = card.title;
  // a row's title is its link: it stays visible when linked
  if (!linked) hiddenTitle(title, config);
  // link cards (List: Links layout Cards): the date in the kicker, after the eyebrow and tag
  const cardLayout = config.linksLayout === 'cards';
  const date = config.showDate ? timeOf(card) : null;
  article.append(...[
    labelRow('list-card-kicker', [config.showEyebrow
      ? card.eyebrow || card.contentTypeLabel || card.contentType : '',
    config.showTags ? card.tags[0] : '', cardLayout ? date : '']),
    title,
    config.showDescription
      ? descriptionOf(card, 'list-row-description', config.descriptionEllipsis) : null,
    cardLayout ? null : labelRow('list-card-meta', [date]),
  ].filter(Boolean));
  if (linked && title) {
    const arrow = element('span', 'list-row-arrow');
    arrow.setAttribute('aria-hidden', 'true');
    article.append(arrow);
  }
  return article;
}

/**
 * the feature card (First card as feature): the image behind tags, title, description, author
 * and call to action; the author only while the List's Show author on feature card isn't off
 * (featureShowAuthor). The call to action (the card's Call to action label: featureCta) is its one
 * link, not the card or the title; without a label the feature card has no link.
 */
export function renderFeature(card, listConfig, { t, level, authors = new Map() }) {
  const config = displayOf(card, listConfig);
  const article = element('article', 'list-feature');
  const content = element('div', 'list-feature-content');
  const author = listConfig.featureShowAuthor === false ? null : authors.get(card.authorId);
  const readingTime = readingTimeOf(card, t);
  // as on image cards: an eyebrow (Show eyebrow, the card's own toggle) takes the place of the tags
  const eyebrow = config.showEyebrow ? card.eyebrow : '';
  const tags = !eyebrow && config.showTags ? card.tags.slice(0, MAX_CARD_TAGS) : [];
  // the title is text, not a link (the call to action is the card's link)
  const title = card.title ? element(level, 'list-feature-title', card.title) : null;
  hiddenTitle(title, config);
  // the description as on image cards: the List's Show description and the card's own
  const description = config.showDescription && config.ownDescription
    ? descriptionOf(card, 'list-feature-description', config.descriptionEllipsis) : null;
  const cta = featureCta(card, config);
  let action = null;
  if (cta) {
    const link = cardLink(card, cta.label, t, card.title ? `${cta.label}: ${card.title}` : '');
    decorateButton(link, { view: 'button', type: cta.type });
    action = element('p', 'list-card-action list-feature-action');
    action.append(link);
  }
  content.append(...[
    labelRow('list-card-kicker', [eyebrow, ...tags, config.showTags ? readingTime : '']),
    title,
    description,
    author ? buildAuthorLockup({
      picture: buildImage(author.image ? { src: author.image, alt: '' } : null),
      name: element('p', 'list-author-name', author.name),
      designation: author.designation ? element('p', 'list-author-designation', author.designation) : null,
      prefix: 'list',
    }) : null,
    action,
  ].filter(Boolean));
  // the feature card always shows its image, unless the card's own Show Image is off
  const image = card.display?.showImage === false ? null
    : mediaOf(card, { ...config, showImage: true }, FEATURE_BREAKPOINTS);
  article.append(...[image, content]
    .filter(Boolean));
  return article;
}

/** the block classes and custom properties of the layout (grid or scroll per breakpoint) */
export function applyCardListLayout(block, config) {
  const rem = (px) => `${px / 16}rem`;
  block.classList.add('card-list');
  BREAKPOINTS.forEach((bp) => {
    const r = config.responsive[bp];
    // a carousel scrolls too (the scroll classes), with its own class for its buttons
    const scroll = r.mode !== 'grid';
    block.classList.add(`${bp}-${scroll ? 'scroll' : 'grid'}`);
    if (r.mode === 'carousel') block.classList.add(`${bp}-carousel`);
    // the cards per row on desktop (grid, carousel), for type that follows the card width
    if (bp === 'desktop' && r.mode !== 'horizontal-scroll') block.classList.add(`desktop-columns-${r.columns}`);
    if (scroll && r.controls) block.classList.add(`${bp}-controls`);
    if (scroll && r.indicator) block.classList.add(`${bp}-indicator`);
    block.style.setProperty(`--list-columns-${bp}`, r.columns);
    block.style.setProperty(`--list-gap-${bp}`, rem(r.gap));
    block.style.setProperty(`--list-visible-${bp}`, r.visible);
    // no card width: the CSS sizes the cards by Items visible
    if (r.cardWidth) block.style.setProperty(`--list-card-width-${bp}`, rem(r.cardWidth));
  });
  const flags = {
    snap: config.snap,
    'hide-scrollbar': config.hideScrollbar,
    'no-swipe': !config.swipe,
    'edge-bleed': config.edge === 'bleed',
    'equal-height': config.equalHeight,
    stretch: config.stretch,
    'feature-first': config.featureFirst,
  };
  Object.entries(flags).forEach(([name, on]) => block.classList.toggle(name, !!on));
  block.classList.add(
    `snap-${config.snapAlign}`,
    // not `teaser`: the Teaser block's styles select that class on any block of the page
    config.displayAsTeaser ? 'display-teaser' : 'links',
    // List: Links layout Cards (link cards in the list's columns)
    ...(!config.displayAsTeaser && config.linksLayout === 'cards' ? ['links-cards'] : []),
    `style-${config.cardStyle}`,
    `ratio-${config.imageRatio}`,
    `panel-${config.panelHeight}`,
    ...(config.styleOptions || []),
  );
}

/**
 * Renders the cards (after the header): the feature card, the list of cards or rows in a
 * labelled region, previous / next and the scroll indicator, and starts the scroller.
 * @param {Element} block
 * @param {Object} options { config, cards, header, heading, id, t, authors, regionLabel }
 *   regionLabel: the name of the cards for screen readers without a title (default "List")
 */
export function renderCardList(block, {
  config, cards, header, heading, id, t, authors, regionLabel,
}) {
  const level = cardHeadingLevel(heading);
  const parts = [header];
  let listed = cards;
  let offset = 0;
  if (config.displayAsTeaser && config.featureFirst && cards.length) {
    const feature = renderFeature(cards[0], config, { t, level, authors });
    if (cards[0].ref) moveInstrumentation(cards[0].ref, feature);
    // the feature is the first card for the data layer, as in the list's state
    feature.dataset.cmpId = cards[0].id;
    feature.dataset.cmpPosition = '1';
    parts.push(feature);
    listed = cards.slice(1);
    offset = 1;
  }

  const viewport = element('div', 'list-scroller');
  viewport.id = `${id}-items`;
  viewport.setAttribute('role', 'region');
  if (heading) viewport.setAttribute('aria-labelledby', heading.id);
  else viewport.setAttribute('aria-label', config.listLabel || regionLabel || t('list', 'List'));
  if (config.listLabel) viewport.setAttribute('aria-label', config.listLabel);
  const list = element('ul', 'list-items');
  const fragment = document.createDocumentFragment();
  listed.forEach((card, index) => {
    const li = element('li', 'list-item');
    li.dataset.cardId = card.id;
    li.dataset.cmpId = card.id;
    li.dataset.cmpPosition = String(index + 1 + offset);
    li.append(config.displayAsTeaser
      ? renderCard(card, config, { t, level, kind: kindOf(card, config.cardStyle) })
      : renderRow(card, config, { t, level }));
    if (card.ref) moveInstrumentation(card.ref, li);
    fragment.append(li);
  });
  list.append(fragment);
  viewport.append(list);
  // eager images: only the first one gets a high fetch priority
  if (config.imageLoading === 'eager') {
    const first = parts.find((part) => part?.querySelector?.('img'))?.querySelector('img') || list.querySelector('img');
    if (first) first.fetchPriority = 'high';
  }
  // previous / next and the scroll indicator, shown where the breakpoint scrolls
  const nav = element('div', 'list-nav');
  const indicator = element('div', 'list-indicator');
  indicator.setAttribute('aria-hidden', 'true');
  indicator.append(element('span', 'list-indicator-thumb'));
  const controls = element('div', 'list-controls');
  const previous = createIconButton({ label: t('listPrevious', 'Previous items'), icon: 'chevron-left', className: 'list-previous' });
  const next = createIconButton({ label: t('listNext', 'Next items'), icon: 'chevron-right', className: 'list-next' });
  [previous, next].forEach((button) => button.setAttribute('aria-controls', viewport.id));
  controls.append(previous, next);
  nav.append(indicator, controls);
  // Carousel (a breakpoint's display): the cards and the buttons in one frame, the buttons on
  // the images (styles/card-list.css)
  if (listed.length && BREAKPOINTS.some((bp) => config.responsive[bp].mode === 'carousel')) {
    const stage = element('div', 'list-stage');
    stage.append(viewport, nav);
    parts.push(stage);
  } else if (listed.length) {
    parts.push(viewport, nav);
  }

  block.replaceChildren(...parts.filter(Boolean));
  createScroller(viewport, {
    list,
    previous,
    next,
    indicator,
    step: config.step,
    loop: config.loop,
    drag: config.drag,
    keyboard: config.keyboard,
    initialIndex: config.initialIndex,
  });
  previous.dataset.cmpInteraction = 'previous';
  next.dataset.cmpInteraction = 'next';
}

/**
 * The skeleton of a list whose pages are loading (decorators/skeleton-decorator.js): the title,
 * then cards (image, eyebrow, title, description, call to action as configured) or rows, as many
 * as the current breakpoint shows, in the list's own grid / scroll layout (applyCardListLayout).
 * @param {Object} config the list's configuration
 * @param {{ title: boolean, count?: number }} options count: at most this many cards
 * @returns {Element}
 */
export function buildCardListSkeleton(config, { title, count = Infinity }) {
  const root = skeletonElement();
  if (title) {
    const header = skeletonElement('list-header');
    header.append(bone('title'));
    root.append(header);
  }
  // the List and Cards' breakpoints, as their CSS lays the cards out
  const r = config.responsive[currentBreakpoint()];
  const rows = r.columns === 1 ? 2 : 1;
  const shown = r.mode !== 'grid' ? Math.ceil(r.visible) : r.columns * rows;
  const total = Math.max(1, Math.min(shown, count, config.maxItems ?? Infinity));
  const shape = () => {
    const stack = skeletonElement('skeleton-stack');
    // link cards: the kicker and a two-line title (the card's height: styles/card-list.css)
    if (!config.displayAsTeaser && config.linksLayout === 'cards') {
      stack.append(bone('line', 'short'), bone('title'), bone('line'));
      return stack;
    }
    if (!config.displayAsTeaser) {
      stack.append(bone('line'), bone('line', 'short'));
      return stack;
    }
    if (['panel', 'report', 'stat'].includes(config.cardStyle)) {
      const panel = bone('media');
      panel.style.setProperty('--skeleton-ratio', config.panelHeight === 'compact' ? '4 / 3' : '3 / 4');
      stack.append(panel);
      return stack;
    }
    // half-image cards: the text above, the image below (4:3, as styles/card-list.css)
    if (config.cardStyle === 'half-image') {
      if (config.showEyebrow) stack.append(bone('line', 'short'));
      stack.append(bone('title'));
      if (config.showDescription) stack.append(bone('line'), bone('line', 'short'));
      if (config.showImage) {
        const media = bone('media');
        media.style.setProperty('--skeleton-ratio', '4 / 3');
        stack.append(media);
      }
      return stack;
    }
    if (config.showImage) {
      const media = bone('media');
      media.style.setProperty('--skeleton-ratio', config.imageRatio.replace('-', ' / '));
      stack.append(media);
    }
    if (config.showEyebrow) stack.append(bone('line', 'short'));
    stack.append(bone('title'));
    if (config.showDescription) stack.append(bone('line'), bone('line', 'short'));
    if (config.showCta) stack.append(bone('line', 'short'));
    return stack;
  };
  const scroller = skeletonElement('list-scroller');
  const list = skeletonElement('list-items', 'ul');
  for (let i = 0; i < total; i += 1) {
    const li = skeletonElement('list-item', 'li');
    li.append(shape());
    list.append(li);
  }
  scroller.append(list);
  root.append(scroller);
  return root;
}

/** the empty state: the header and a message */
export function renderCardListEmpty(block, header, message) {
  block.replaceChildren(...[header, element('p', 'list-empty', message)].filter(Boolean));
}

/**
 * In the editor, the item rows (List Items, Cards) that aren't shown as cards, e.g. one just added
 * without a link or a title, as placeholder items after the cards: authors can select and edit
 * them on the page (their instrumentation moves to the placeholder).
 * @param {Element} block the rendered block
 * @param {Element[]} rows the block's item rows, as authored
 * @param {string} hint what the author has to do to show the item
 */
export function renderEditorItems(block, rows, hint) {
  const pending = rows.filter((row) => row.hasAttribute('data-aue-resource'));
  if (!pending.length) return;
  let list = block.querySelector('.list-items');
  if (!list) {
    list = element('ul', 'list-items list-editor-items');
    block.append(list);
  }
  pending.forEach((row) => {
    const li = element('li', 'list-item list-editor-item');
    li.append(element('p', 'list-editor-hint', hint));
    moveInstrumentation(row, li);
    list.append(li);
  });
}

/**
 * A unique component id: the authored Component ID (suffixed when taken), else the block's id
 * (its Anchor ID, Additional tab), else a generated one ({prefix}-1, ...).
 */
export function cardListId(config, block, prefix) {
  let id = config.componentId || block.id || uniqueId(prefix);
  if (config.componentId && document.getElementById(id) && document.getElementById(id) !== block) {
    id = `${id}-${uniqueId('dup').split('-').pop()}`;
  }
  return id;
}

/**
 * The data layer state of the list and its cards; clicks (cards, CTA, previous / next) are
 * pushed by the data layer decorator from the data-cmp-* attributes.
 * @param {Element} block
 * @param {{ id: string, type: string, title: string, cards: Object[], state?: Object }} options
 *   type: the component type, e.g. tcs-corp/components/list; state: more list properties
 */
export function trackCardList(block, {
  id, type, title, cards, state = {},
}) {
  block.dataset.analytics = 'custom';
  const components = {
    [id]: {
      '@type': type, parentId: trackPage(), 'dc:title': title || undefined, ...state,
    },
  };
  cards.forEach((card, i) => {
    components[card.id] = {
      '@type': `${type}/item`,
      parentId: id,
      'dc:title': card.analyticsLabel || card.title || card.description.slice(0, 100) || undefined,
      'xdm:linkURL': card.url || undefined,
      'xdm:position': i + 1,
      'repo:modifyDate': card.dateISO || undefined,
    };
  });
  pushComponents(components);
}
