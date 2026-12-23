import { hasContent, loadFragment } from '../fragment/fragment.js';
import { prepareMotion } from '../../decorators/motion-decorator.js';
import { moveInstrumentation } from '../../scripts/scripts.js';
import { removeButtonDecoration } from '../../decorators/button-decorator.js';
import { fromCell } from '../../decorators/content-decorator.js';
import { pictureOf } from '../../decorators/image-decorator.js';
import { buildLocaleSelector } from '../../decorators/locale-selector-decorator.js';
import { buildEditorItems, editorItemHint } from '../../decorators/editor-item-decorator.js';
import { announceNewTab, setLinkTarget } from '../../decorators/link-decorator.js';
import { buildSocialLinks } from '../../decorators/social-links-decorator.js';
import { FIELD_ROW_ITEM, itemRows } from '../../utils/cells.js';
import { getSocialLinks } from '../../utils/data.js';
import { getInheritedMetadata } from '../../utils/inherited-metadata.js';
import { readLinkItems, readLinkRows } from '../../utils/links.js';
import { getPlaceholders } from '../../utils/placeholders.js';
import { resolvePagePath } from '../../utils/site.js';

/*
 * Footer: two roles with one block name.
 * - The page footer (built by aem.js in <footer>): loads the footer page (references/footer by
 *   default, see below) as a fragment.
 * - The authored Footer block on that footer page (blocks/footer/_footer.json): the
 *   Conversation Canvas Page (a page with the conversation-canvas block, loaded as a fragment)
 *   above the bottom bar with the Copyright Text (rich text; {year} becomes the current year)
 *   and the links: Footer Link items (footer-link, added with Add: Link Title, Link Path, Link
 *   Type Default / Open in new window), after the ones of the Link List multifield authored
 *   before them.
 * Figma "Footer - Desktop / Tablet / Mobile" (2496-91965, 2496-94560, 2496-94602).
 * Variation (classes): Default Footer, or Footer flyout (`flyout`): the Canvas, then a row with
 * the Logo at the left and the Secondary logo at the right, a line, and the bar with the country
 * or region selector (the site's locales), the copyright and links in the middle and the social
 * links at the right (added to the bar by the page footer; the Default Footer has none).
 */

// the Footer flyout's fields after the Link List, in model order (alt texts collapse into their
// images, so they are rows only where the delivery doesn't collapse them)
const BRAND_FIELDS = ['logo', 'logoAlt', 'logoLink', 'secondaryLogo', 'secondaryLogoAlt', 'secondaryLogoLink'];

/** replaces {year} in the copyright text with the current year */
function fillYear(el) {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const year = String(new Date().getFullYear());
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (node.nodeValue.includes('{year}')) node.nodeValue = node.nodeValue.replaceAll('{year}', year);
  }
}

function buildLinkList(cell, rows, label, hint, newTabHint) {
  const rowItems = readLinkRows(rows);
  const items = [...readLinkItems(cell), ...rowItems];
  const rendered = new Set(rowItems.map(({ row }) => row));
  // in the editor, Footer Link items without a link yet
  const pending = buildEditorItems(rows.filter((row) => !rendered.has(row)), hint, 'li');
  if (!items.length && !pending.length) return null;
  const nav = document.createElement('nav');
  nav.className = 'footer-links';
  nav.setAttribute('aria-label', label);
  const list = document.createElement('ul');
  items.forEach(({ link, newWindow, row }) => {
    // footer links are plain links, not the buttons standalone content links become
    removeButtonDecoration(link);
    setLinkTarget(link, newWindow);
    if (newWindow) announceNewTab(link, newTabHint);
    const li = document.createElement('li');
    if (row) moveInstrumentation(row, li);
    li.append(link);
    list.append(li);
  });
  list.append(...pending);
  nav.append(list);
  return nav;
}

/** the conversation canvas page of the Conversation Canvas Page property, as a fragment */
async function buildCanvas(cell) {
  const value = cell?.querySelector('a[href]')?.getAttribute('href') || cell?.textContent.trim();
  if (!value) return null;
  const fragment = await loadFragment(resolvePagePath(value, ''));
  if (!fragment?.children.length) return null;
  const canvas = document.createElement('div');
  canvas.className = 'footer-canvas';
  moveInstrumentation(cell, canvas);
  canvas.append(...fragment.children);
  return canvas;
}

/**
 * The Footer flyout's logo rows by field: by their editor property in Universal Editor, else by
 * their place (with or without the alt text rows).
 * @param {Element[]} rows the rows after the Link List
 * @returns {Object<string, Element>}
 */
function brandRowsOf(rows) {
  const byProp = {};
  rows.forEach((row) => {
    const prop = row.querySelector('[data-aue-prop]')?.dataset.aueProp;
    if (BRAND_FIELDS.includes(prop)) byProp[prop] = row;
  });
  if (Object.keys(byProp).length) return byProp;
  const fields = rows.length >= BRAND_FIELDS.length
    ? BRAND_FIELDS : BRAND_FIELDS.filter((field) => !field.endsWith('Alt'));
  return Object.fromEntries(fields.map((field, i) => [field, rows[i]]));
}

/**
 * A logo link with its scheme: a link authored as a host name ("www.tcs.com", "tata.com/about")
 * gets https://, so it opens the site and isn't read as a page of the current folder
 * ("/…/curated-design-pages/www.tcs.com", a 404); paths, anchors, file names of the folder
 * (page.html) and URLs with a scheme are kept.
 */
function logoHref(value) {
  const href = String(value ?? '').trim();
  const host = /^(www\.|[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}(\/|$))/i.test(href);
  const file = /^[^/]+\.(html?|json|pdf|xml|txt|svg|png|jpe?g|gif|webp|mp4)$/i.test(href);
  return host && !file ? `https://${href}` : href;
}

/** a logo of the Footer flyout: the authored image, linked when a link is authored */
function buildLogo(imageRow, altRow, linkRow, className) {
  const picture = pictureOf(imageRow?.firstElementChild, altRow?.firstElementChild);
  if (!picture) return null;
  // a link authored without its scheme (www.tcs.com) opens the site, not a page of this folder
  const href = logoHref(linkRow?.querySelector('a[href]')?.getAttribute('href') || linkRow?.textContent);
  const logo = document.createElement(href ? 'a' : 'div');
  logo.className = `footer-logo ${className}`;
  if (href) logo.href = href;
  logo.append(picture);
  return logo;
}

/** the Footer flyout's row of logos: the Logo at the left, the Secondary logo at the right */
function buildBrand(rows) {
  const fields = brandRowsOf(rows);
  const logos = [
    buildLogo(fields.logo, fields.logoAlt, fields.logoLink, 'footer-logo-primary'),
    buildLogo(fields.secondaryLogo, fields.secondaryLogoAlt, fields.secondaryLogoLink, 'footer-logo-secondary'),
  ].filter(Boolean);
  if (!logos.length) return null;
  const brand = document.createElement('div');
  brand.className = 'footer-brand';
  brand.append(...logos);
  return brand;
}

/**
 * The authored Footer block: rows Conversation Canvas Page, Copyright Text and Link List (and,
 * for the Footer flyout, the logos), then the Footer Link items.
 * @param {Element} block
 */
async function decorateFooterBar(block) {
  const linkRows = itemRows(block, ['footer-link'], FIELD_ROW_ITEM);
  const [canvasRow, copyrightRow, linksRow, ...brandRows] = [...block.children]
    .filter((row) => !linkRows.includes(row));
  const flyout = block.classList.contains('flyout');
  const [t, canvas, hint] = await Promise.all([
    getPlaceholders(), buildCanvas(canvasRow?.firstElementChild), editorItemHint(linkRows),
  ]);
  const bar = document.createElement('div');
  bar.className = 'footer-bar';

  // the Footer flyout: the copyright and links together in the middle of the bar
  const legal = flyout ? document.createElement('div') : bar;
  if (flyout) legal.className = 'footer-legal';

  const copyrightCell = copyrightRow?.firstElementChild;
  if (copyrightCell?.textContent.trim()) {
    const copyright = fromCell(copyrightCell, 'div', 'footer-copyright');
    fillYear(copyright);
    legal.append(copyright);
  }
  const links = buildLinkList(linksRow?.firstElementChild, linkRows, t('footerLinks', 'Footer links'), hint, t('opensInNewTab', '(opens in a new tab)'));
  if (links) legal.append(links);

  if (!flyout) {
    block.replaceChildren(...[canvas, bar].filter(Boolean));
    return;
  }
  const locale = buildLocaleSelector({
    className: 'footer-locale',
    label: t('countryOrRegion', 'Country or region'),
    listLabel: t('chooseCountryOrRegion', 'Choose your country or region'),
  });
  bar.append(locale, legal);
  block.replaceChildren(...[canvas, buildBrand(brandRows), bar].filter(Boolean));
}

/**
 * The page footer: the footer page as a fragment, plus the locale's Social Links in the bar of a
 * Footer flyout.
 * @param {Element} block
 */
async function decoratePageFooter(block) {
  // the Footer page property of the page or, inherited, of its nearest parent page up to the root
  // page (or the metadata sheet's footer column), at any path and depth (e.g.
  // references/footer-collection/tcsfooter); the locale's references/footer only when there is no
  // value or the configured page can't load or has no content (e.g. a folder page), as the header
  const withContent = (loaded) => (hasContent(loaded) ? loaded : null);
  const footerFragment = getInheritedMetadata('footer').then(async (value) => {
    const defaultPath = resolvePagePath('', 'references/footer');
    const footerPath = resolvePagePath(value, 'references/footer');
    const fragment = withContent(await loadFragment(footerPath));
    if (fragment || footerPath === defaultPath) return fragment;
    return withContent(await loadFragment(defaultPath));
  });
  const [fragment, t] = await Promise.all([footerFragment, getPlaceholders()]);

  block.textContent = '';
  const footer = document.createElement('div');
  while (fragment?.firstElementChild) footer.append(fragment.firstElementChild);

  // the locale's Social Links data sheet, in Sort Order: only in the Footer flyout, at the right
  // of its bar (the Default Footer has none, so the sheet isn't requested for it)
  const flyoutBar = footer.querySelector('.footer.flyout .footer-bar');
  const social = flyoutBar && buildSocialLinks(
    await getSocialLinks(),
    'footer-social',
    (platform) => t('followUsOn', 'Follow us on {platform}', { platform }),
    t('opensInNewTab', '(opens in a new tab)'),
  );
  if (social) {
    social.setAttribute('aria-label', t('followUs', 'Follow us'));
    flyoutBar.append(social);
  }

  block.append(footer);
  // the block animations of the footer page (e.g. its Canvas), once it is in the page
  await prepareMotion(block);
}

/**
 * loads and decorates the footer
 * @param {Element} block The footer block element
 */
export default async function decorate(block) {
  // the page footer is the block aem.js puts directly into <footer>
  if (block.parentElement?.tagName === 'FOOTER') await decoratePageFooter(block);
  else await decorateFooterBar(block);
}
