/*
 * Gen Carousel header ("intro"): the Title, Heading type, Description and CTA fields of the
 * carousel section, read into what the header shows. Pure (no DOM) so it can be unit tested
 * (test/gen-carousel/gen-carousel-intro.test.mjs); gen-carousel.js builds the markup.
 * scripts.js buildCarouselSections copies the section's data attributes (data-title,
 * data-headinglevel, data-description, data-ctalink, data-ctalabel, data-ctastyle) to the block.
 * Heading type is the field headingLevel and CTA text ctaLabel: names ending in Type / Text
 * would fold into another field (AEM delivery rules, xwalk/no-orphan-collapsible-fields).
 *
 * Authored header: a Title Block, Text Block or Button Block placed before the first slide is
 * the header instead (headerCount). Their heading, text and link are in the delivered HTML,
 * which crawlers that don't run JavaScript read, while the section fields above arrive only as
 * data attributes; the section fields stay the header of carousels without such blocks.
 */
import { isSafeUrl } from '../../utils/links.js';
import { toPublishedPath } from '../../utils/site.js';

export const HEADING_LEVELS = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'];
export const DEFAULT_HEADING = 'h2';
/** CTA style values and the button decorator view / type they render with */
export const CTA_STYLES = {
  'text-link': { view: 'link' },
  primary: { view: 'button', type: 'primary' },
  secondary: { view: 'button', type: 'secondary' },
};
export const DEFAULT_CTA_STYLE = 'text-link';
/** the blocks that, before the first slide, make the header (authored, in the delivered HTML) */
export const HEADER_BLOCKS = ['title-block', 'text-block', 'button-block'];

/**
 * How many of the carousel's leading contents are header blocks (the rest are slides).
 * @param {string[][]} blockClasses the class names of each content's block, in order ([] for
 *   default content)
 * @returns {number}
 */
export function headerCount(blockClasses) {
  const isHeader = (classes) => HEADER_BLOCKS.some((name) => classes.includes(name));
  const first = blockClasses.findIndex((classes) => !isHeader(classes));
  return first === -1 ? blockClasses.length : first;
}

/** the data attributes the header is read from (removed from the block once read) */
export const INTRO_KEYS = ['title', 'headinglevel', 'description', 'ctalink', 'ctalabel', 'ctastyle'];

/**
 * The link of the CTA: a safe URL; an AEM page path becomes its published path outside AEM
 * author (the editor keeps the AEM path, which it can open).
 * @param {string} value the CTA link field
 * @param {boolean} author the page is rendered by AEM author (/content/...)
 * @returns {string} '' when there is no usable link
 */
export function ctaHref(value, author) {
  const href = String(value || '').trim();
  if (!isSafeUrl(href)) return '';
  if (author || !href.startsWith('/content/')) return href;
  return toPublishedPath(href.replace(/\.html$/, ''));
}

/**
 * What the header shows.
 * @param {Object<string, string>} data the block's dataset (INTRO_KEYS)
 * @param {Object} [options]
 * @param {boolean} [options.author] rendered by AEM author
 * @param {string} [options.ctaFallback] the CTA label when no CTA text is authored
 * @returns {{ title: string, level: string, description: string,
 *   cta: { href: string, text: string, style: string } | null } | null} null: nothing authored
 */
export function readIntro(data = {}, { author = false, ctaFallback = '' } = {}) {
  const title = String(data.title || '').trim();
  const description = String(data.description || '').trim();
  const level = String(data.headinglevel || '').trim().toLowerCase();
  const style = String(data.ctastyle || '').trim().toLowerCase();
  const href = ctaHref(data.ctalink, author);
  const text = String(data.ctalabel || '').trim() || ctaFallback;
  const cta = href && text ? {
    href, text, style: style in CTA_STYLES ? style : DEFAULT_CTA_STYLE,
  } : null;
  if (!title && !description && !cta) return null;
  return {
    title,
    level: HEADING_LEVELS.includes(level) ? level : DEFAULT_HEADING,
    description,
    cta,
  };
}
