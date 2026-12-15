import {
  loadHeader,
  loadFooter,
  decorateIcons,
  decorateSections,
  decorateBlock,
  decorateBlocks,
  decorateTemplateAndTheme,
  waitForFirstImage,
  loadSection,
  loadCSS,
  sampleRUM,
  toClassName,
  getMetadata,
} from './aem.js';
import { applyBlockOptions } from '../decorators/block-options-decorator.js';
import { buildImage, decorateDeliveryImages } from '../decorators/responsive-image-decorator.js';
import { decorateButton } from '../decorators/button-decorator.js';
import { decorateButtons } from '../decorators/content-buttons-decorator.js';
import { reserveHeaderSpace } from '../utils/header-space.js';
import { getPlaceholders } from '../utils/placeholders.js';
import { addSkipLink } from '../decorators/a11y-decorator.js';
import { hiddenParts, markHiddenParts } from '../utils/page-visibility.js';
import { availableId } from '../utils/ids.js';
import { sheetOverrides } from '../utils/sheet-metadata.js';
import { getPageLanguage } from '../utils/metadata.js';
import blockModules, { blockStylesheet } from './module-graph.js';
import {
  DEFAULT_LOCALE, getLocale, localePagePath, resolvePagePath,
} from '../utils/site.js';

// re-exported for scripts that import it from here, e.g. editor-support.js
export { decorateButtons };

// section options (models/_section.json), keyed by their normalized section-metadata row name
const SECTION_OPTIONS = [
  'sectionwidth', 'roundededge', 'backgroundimage', 'backgroundimagealt', 'anchorname',
  'textwidthmobile', 'textwidthtablet', 'textwidthdesktop',
];
// Text width per device (% of the row; empty: full), as text-width-{device}-{value} classes
const TEXT_WIDTH_DEVICES = ['mobile', 'tablet', 'desktop'];
const TEXT_WIDTHS = ['75', '66', '50', '33'];
const BACKGROUND_BREAKPOINTS = [{ media: '(min-width: 641px)', width: '2000' }, { width: '750' }];

/**
 * Moves all the attributes from a given elmenet to another given element.
 * @param {Element} from the element to copy attributes from
 * @param {Element} to the element to copy attributes to
 */
export function moveAttributes(from, to, attributes) {
  if (!attributes) {
    // eslint-disable-next-line no-param-reassign
    attributes = [...from.attributes].map(({ nodeName }) => nodeName);
  }
  attributes.forEach((attr) => {
    const value = from.getAttribute(attr);
    if (value) {
      to?.setAttribute(attr, value);
      from.removeAttribute(attr);
    }
  });
}

/**
 * Move instrumentation attributes from a given element to another given element.
 * @param {Element} from the element to copy attributes from
 * @param {Element} to the element to copy attributes to
 */
export function moveInstrumentation(from, to) {
  moveAttributes(
    from,
    to,
    [...from.attributes]
      .map(({ nodeName }) => nodeName)
      .filter((attr) => attr.startsWith('data-aue-') || attr.startsWith('data-richtext-')),
  );
}

/**
 * load fonts.css and set a session storage flag
 */
async function loadFonts() {
  await loadCSS(`${window.hlx.codeBasePath}/styles/fonts.css`);
  try {
    if (!window.location.hostname.includes('localhost')) sessionStorage.setItem('fonts-loaded', 'true');
  } catch (e) {
    // do nothing
  }
}

/**
 * Builds all synthetic blocks in a container element.
 * @param {Element} main The container element
 */
function buildAutoBlocks() {
  try {
    // TODO: add auto block, if needed
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Auto Blocking failed', error);
  }
}

/**
 * Builds a section background from the Background Image option.
 * @param {{ text: string, cell?: Element }} option The option: a metadata cell, or a URL from
 *   the section's data attribute
 * @param {string} [alt] Image alt text; empty marks the image as decorative
 * @returns {Element | null} The picture or img element
 */
function buildSectionBackground(option, alt) {
  const { cell, text } = option;
  let image = cell?.querySelector('picture') || cell?.querySelector('img');
  if (!image) {
    const src = cell?.querySelector('a')?.href || text;
    image = buildImage(src ? { src, alt: '' } : null, BACKGROUND_BREAKPOINTS);
  }
  if (!image) return null;
  const img = image.tagName === 'IMG' ? image : image.querySelector('img');
  // the alt text field wins; otherwise keep an alt AEM may have merged into the image
  if (alt) img.alt = alt;
  else if (!img.hasAttribute('alt')) img.alt = '';
  return image;
}

/**
 * Wraps the content of a section, any blocks and default content its filter allows, in a
 * synthetic block (container sections like Gen Carousel and Tabs). The blocks keep their own
 * markup, decoration and editor instrumentation.
 * @param {Element} section The decorated section
 * @param {Element} block The synthetic block, with its options
 */
function wrapSectionContent(section, block) {
  const contents = [...section.children].filter((el) => !el.matches('.section-background'));
  const blockWrapper = document.createElement('div');
  blockWrapper.append(block);
  section.append(blockWrapper);
  // decorate the block while it's empty: decorateBlock() would treat its content as cells
  decorateBlock(block);

  // decorateBlocks() only finds blocks directly in a section, so decorate them here
  contents.forEach((wrapper) => {
    const child = wrapper.firstElementChild;
    if (!wrapper.classList.contains('default-content-wrapper') && child?.className) {
      decorateBlock(child);
    }
    block.append(wrapper);
  });
}

/** the Additional tab classes a container section passes to its synthetic block */
const SECTION_BLOCK_OPTIONS = /^((bg-)?motion-[a-z-]+|anchor-[a-z0-9-]+|hideblock|(p|m)[lrtb]-\d+)$/;

/**
 * The Additional tab of a container section (anchor, hide, animation, spacing) on its synthetic
 * block, as on blocks: AEM delivers it as classes_* section properties or as section classes.
 * @param {Element} section
 * @param {Element} block
 */
function applySectionBlockOptions(section, block) {
  // AEM delivers the container fields (containerAnchor, containerHide, ...) as data attributes;
  // classes_* section fields aren't delivered (read for markup made otherwise)
  Object.entries(section.dataset).filter(([key]) => key.startsWith('container') || key.startsWith('classes'))
    .flatMap(([key, value]) => {
      if (key === 'containerhide') return value === 'true' ? ['hideblock'] : [];
      return value.split(/[\s,]+/);
    })
    .map((value) => toClassName(value))
    .filter((name) => name && name !== 'false' && name !== 'true')
    .forEach((name) => block.classList.add(name));
  [...section.classList].filter((name) => SECTION_BLOCK_OPTIONS.test(name))
    .forEach((name) => block.classList.add(name));
}

/**
 * Gen Carousel sections (blocks/gen-carousel/_gen-carousel.json): the section's content is
 * wrapped in a synthetic gen-carousel block that turns each piece of content into a slide;
 * the carousel options move from the section to the carousel block.
 * @param {Element} container The main element, or the parent of re-rendered sections
 */
function buildCarouselSections(container) {
  container.querySelectorAll(':scope > .section.gen-carousel-section, :scope > .section.gen-carousel-sticky-scroll').forEach((section) => {
    if (section.querySelector(':scope > .gen-carousel-wrapper')) return;
    const carousel = document.createElement('div');
    carousel.className = 'gen-carousel';
    if (section.classList.contains('gen-carousel-sticky-scroll')) carousel.classList.add('sticky-scroll');
    const {
      carouselnavigation: navigation, carouselinterval: interval, carouselarialabel: label,
      arrownavigationstyle: arrowNavigationStyle, arrowstyle: oldArrowStyle,
    } = section.dataset;
    if (navigation) carousel.classList.add(toClassName(navigation));
    // Arrow navigation style: every option but Default and its block classes ("on hover" is the
    // White Circle Arrows shown only while the pointer is over the slides); Default and unknown
    // values keep the arrows inline with the dots. The former Navigation arrow style field
    // (arrowStyle, merged into it) is read when Arrow navigation style is empty or Default, so
    // values authored there stay readable
    const wiredArrows = {
      'arrows-overlay-circle': ['arrows-overlay-circle'],
      'arrows-inline-dots': ['arrows-inline-dots'],
      'arrows-top-right': ['arrows-top-right'],
      'arrows-outside': ['arrows-outside'],
      'arrows-none': ['arrows-none'],
      'arrows-triangle': ['arrows-triangle'],
      'arrows-counter': ['arrows-counter'],
      'arrows-white-circle': ['arrows-white-circle'],
      'arrows-white-circle-hover': ['arrows-white-circle', 'arrows-on-hover'],
    };
    const navValue = toClassName(arrowNavigationStyle || '');
    const arrowNav = navValue && navValue !== 'default' ? navValue : toClassName(oldArrowStyle || '');
    carousel.classList.add(...(wiredArrows[arrowNav] || []));
    // the header above the slides (Title, Heading type = headingLevel, Description, CTA link,
    // CTA text = ctaLabel, CTA style): read by blocks/gen-carousel/gen-carousel.js
    ['title', 'headinglevel', 'description', 'ctalink', 'ctalabel', 'ctastyle'].forEach((key) => {
      const value = section.dataset[key]?.trim();
      if (value) carousel.dataset[key] = value;
    });
    if (interval) carousel.dataset.interval = interval;
    if (label?.trim()) carousel.setAttribute('aria-label', label.trim());
    applySectionBlockOptions(section, carousel);
    wrapSectionContent(section, carousel);
  });
}

/**
 * Tabs sections (blocks/tabs/_tabs.json): the section's Tab items and the components after
 * them are wrapped in a synthetic tabs block that builds the tab list and panels; the Styles
 * options become block classes, the Accessibility label the tab list's label.
 * @param {Element} container The main element, or the parent of re-rendered sections
 */
function buildTabsSections(container) {
  container.querySelectorAll(':scope > .section.tabs-section').forEach((section) => {
    if (section.querySelector(':scope > .tabs-wrapper')) return;
    const tabs = document.createElement('div');
    tabs.className = 'tabs';
    tabs.dataset.source = 'section';
    const {
      tabsstyle, tabsalignment, tabsorientation, tabsarialabel,
    } = section.dataset;
    [tabsstyle, tabsalignment, tabsorientation].map((value) => toClassName(value || ''))
      .filter(Boolean).forEach((name) => tabs.classList.add(name));
    if (tabsarialabel?.trim()) tabs.dataset.label = tabsarialabel.trim();
    applySectionBlockOptions(section, tabs);
    wrapSectionContent(section, tabs);
  });
}

/**
 * Columns Container sections (blocks/columns-container/_columns-container.json): the section's
 * Column items and the components after them are wrapped in a synthetic columns-container block
 * that lays them out as columns; the Layout options and the Additional tab (classes_* section
 * properties) become block classes.
 * @param {Element} container The main element, or the parent of re-rendered sections
 */
function buildColumnsSections(container) {
  // a section with the container's Layout values is one, also when its Style no longer lists
  // Columns Container (Style is a multiselect, as on sections)
  container.querySelectorAll(':scope > .section:is([data-columnsperrow], [data-columnsgap], [data-columnsalign], [data-columnsfrom])')
    .forEach((section) => section.classList.add('columns-container-section'));
  container.querySelectorAll(':scope > .section.columns-container-section').forEach((section) => {
    if (section.querySelector(':scope > .columns-container-wrapper')) return;
    // Column Breaks authored when the item was named "Column" are rendered as class "column"
    section.querySelectorAll(':scope > div > .column').forEach((el) => el.classList.replace('column', 'column-break'));
    const columns = document.createElement('div');
    columns.className = 'columns-container';
    const {
      columnsperrow, columnsgap, columnsalign, columnsfrom,
    } = section.dataset;
    [
      ['per-row', columnsperrow], ['gap', columnsgap], ['align', columnsalign], ['from', columnsfrom],
    ].filter(([, value]) => value?.trim()).forEach(([name, value]) => columns.classList.add(`${name}-${toClassName(value)}`));
    applySectionBlockOptions(section, columns);
    wrapSectionContent(section, columns);
  });
}

/**
 * Reads the section options of a section before it is decorated. AEM authoring delivers the
 * section properties as data attributes of the section (data-anchorname, data-style, ...);
 * documents use a section-metadata block. decorateSections() keeps only the URL of a metadata
 * image, so the option rows are read and removed first.
 * @param {Element} section The undecorated section
 * @returns {{ section: Element, style: string, rows: Object }} rows: option name to
 *   { text, cell } (cell for metadata rows)
 */
function readSectionOptions(section) {
  const rows = {};
  SECTION_OPTIONS.forEach((key) => {
    const value = section.dataset[key];
    if (value) rows[key] = { text: value.trim() };
  });
  const meta = section.querySelector(':scope > .section-metadata');
  [...(meta?.children || [])].forEach((row) => {
    const key = toClassName(row.children[0]?.textContent || '').replace(/-/g, '');
    if (SECTION_OPTIONS.includes(key)) {
      const cell = row.children[1];
      rows[key] = { text: cell?.textContent.trim() || '', cell };
      row.remove();
    }
  });
  // Style of AEM authoring sections (a section-metadata Style is applied by decorateSections)
  return { section, style: section.dataset.style || '', rows };
}

/**
 * Decorates sections, including the section options: Style, Width Type, Rounded edge,
 * Background Image, Image alt text and Anchor name.
 * @param {Element} container The main element, or the parent of re-rendered sections
 */
export function decorateSectionsWithOptions(container) {
  const options = [...container.querySelectorAll(':scope > div:not([data-section-status])')]
    .map(readSectionOptions);

  decorateSections(container);

  options.forEach(({ section, style, rows }) => {
    style.split(',').map((value) => toClassName(value.trim())).filter(Boolean)
      .forEach((name) => section.classList.add(name));
    // full width is the default and needs no class
    if (toClassName(rows.sectionwidth?.text || '') === 'fixed-width') {
      section.classList.add('fixed-width');
    }
    if (rows.roundededge?.text.toLowerCase() === 'true') {
      section.classList.add('rounded');
    }
    // Text width per device: the section's default content takes that share of the row
    TEXT_WIDTH_DEVICES.forEach((device) => {
      const width = (rows[`textwidth${device}`]?.text || '').replace('%', '').trim();
      if (TEXT_WIDTHS.includes(width)) section.classList.add(`text-width-${device}-${width}`);
    });
    // Anchor name: the id Anchor List links jump to
    const anchor = toClassName(rows.anchorname?.text.replace(/^#/, '') || '');
    // a taken id gets a suffix (-2, -3, ...), as block Anchor IDs do
    if (anchor) section.id = availableId(anchor, section);
    const background = rows.backgroundimage
      && buildSectionBackground(rows.backgroundimage, rows.backgroundimagealt?.text);
    if (background) {
      const wrapper = document.createElement('div');
      wrapper.className = 'section-background';
      wrapper.append(background);
      section.prepend(wrapper);
      section.classList.add('has-background');
    }
  });

  buildCarouselSections(container);
  buildTabsSections(container);
  buildColumnsSections(container);
}

/**
 * Blocks authored under a former name, read as the block that replaced them: components added as
 * "TCS Header" (class tcs-header) before the Header block took over its fields (KB-D-117) are
 * Header blocks; their dialog keeps working with the tcs-header model of
 * blocks/header/_header.json.
 * Runs before the blocks are decorated (their first class is the block name), also on fragments
 * (the Navigation page) and on Universal Editor updates (editor-support.js).
 * @param {Element} container
 */
export function aliasLegacyBlocks(container) {
  const blocks = [...container.querySelectorAll('div.tcs-header')];
  if (container.matches?.('div.tcs-header')) blocks.push(container);
  blocks.forEach((el) => el.classList.replace('tcs-header', 'header'));
}

/**
 * Decorates the main element.
 * @param {Element} main The main element
 */
// eslint-disable-next-line import/prefer-default-export
export function decorateMain(main) {
  aliasLegacyBlocks(main);
  // images of a separate AEM Assets environment delivered as links become pictures before the
  // blocks read them (KB-D-064)
  decorateDeliveryImages(main);
  decorateIcons(main);
  buildAutoBlocks(main);
  decorateSectionsWithOptions(main);
  decorateBlocks(main);
  applyBlockOptions(main);
  decorateButtons(main);
}

/**
 * Loads the content of an authored page into main.
 * @param {Element} main The main element
 * @param {string} path The page path
 * @returns {Promise<boolean>} whether the page was loaded
 */
async function loadPageContent(main, path) {
  try {
    const resp = await fetch(`${path}.plain.html`);
    if (!resp.ok) return false;
    const html = await resp.text();
    // a page without content (e.g. an error page not authored yet) doesn't replace the built-in
    // content: the next page is tried
    const content = document.createElement('div');
    content.innerHTML = html;
    if (!content.textContent.trim() && !content.querySelector('img, picture, video, iframe')) return false;
    main.innerHTML = html;
    // media of the page is relative to it
    main.querySelectorAll('img[src^="./media_"], source[srcset^="./media_"]').forEach((el) => {
      const attr = el.tagName === 'IMG' ? 'src' : 'srcset';
      el.setAttribute(attr, new URL(el.getAttribute(attr), new URL(path, window.location)).href);
    });
    return true;
  } catch {
    return false;
  }
}

/**
 * The 404 page (404.html), authorable and locale specific. The first page that loads is shown:
 * 1. the 404 Page (error-page) of the missing page's nearest parent page up to Home (page
 *    property, or the metadata sheet's error-page column), like an inherited page property
 * 2. the locale's error-pages/404 (e.g. /de-de/error-pages/404 for /de-de/...)
 * 3. the default locale's /en/error-pages/404
 * A page without content is skipped. Content from another locale is marked as its language.
 * else the built-in content stays. 403 and 500 are served by the CDN, not by code.
 * @param {Element} main The main element
 */
async function loadErrorPage(main) {
  // the built-in Go home button leads to the locale's home page
  main.querySelector('.error-button-home')?.setAttribute('href', localePagePath(''));
  if (window.errorCode && window.errorCode !== '404') return;
  // loaded on 404 pages only
  const { getInheritedMetadata } = await import('../utils/inherited-metadata.js');
  const configured = await getInheritedMetadata('error-page');
  const paths = [
    configured && resolvePagePath(configured, 'error-pages/404'),
    localePagePath('error-pages/404'),
    localePagePath('error-pages/404', `/${DEFAULT_LOCALE.code}/`),
  ].filter((path, i, all) => path && all.indexOf(path) === i);
  const { code } = getLocale();
  // eslint-disable-next-line no-restricted-syntax
  for (const path of paths) {
    // eslint-disable-next-line no-await-in-loop
    if (await loadPageContent(main, path)) {
      main.classList.add('error-authored');
      // content of another locale (e.g. the /en/ fallback) is marked as its language
      const source = getLocale(path);
      if (source.code !== code) main.lang = source.lang;
      return;
    }
  }
}

/**
 * Adds "Go back" to a 404 page reached from a page of the site: next to the page's first
 * buttons (the built-in Go home, or a button paragraph of an authored error page's text, not one
 * inside a block), else below the content. Runs once the content is decorated, so it finds the
 * authored page's buttons.
 * @param {Element} main The main element
 */
async function addErrorBackButton(main) {
  if (!window.isErrorPage || !document.referrer) return;
  const { origin, pathname } = new URL(document.referrer);
  if (origin !== window.location.origin) return;
  const t = await getPlaceholders();
  const back = document.createElement('a');
  back.href = pathname;
  back.textContent = t('goBack', 'Go back');
  decorateButton(back, { view: 'button', type: 'primary' });
  back.classList.add('error-button-back');
  let wrapper = main.querySelector('.default-content-wrapper > .button-wrapper, .button-container');
  if (!wrapper) {
    wrapper = document.createElement('p');
    wrapper.className = 'button-wrapper';
    const sections = main.querySelectorAll('.section');
    const last = sections[sections.length - 1];
    (last?.querySelector('.default-content-wrapper') || last || main).append(wrapper);
  }
  wrapper.append(back);
}

// Site Global Templates (/content/tcs-corp/site-global-templates) with template code in
// templates/{name}/: the page's Page Type (the metadata sheet's sheet-page-type, else the page
// dialog's)
const TEMPLATES = ['home', 'article', 'blog', 'press-release'];

/** the Page Type: the metadata sheet's sheet-page-type overrides the page dialog's Page Type */
const currentPageType = () => toClassName(sheetOverrides(
  getMetadata('sheet-page-type'),
  getMetadata('page-type') || getMetadata('template'),
));

/**
 * Adds the Page Type as a body class, like Template and Theme.
 */
function decoratePageType() {
  const pageType = currentPageType();
  if (pageType) document.body.classList.add(pageType);
}

/**
 * Loads the template of the Page Type (templates/{name}/{name}.js and .css) and lets it add
 * its structure to main before main is decorated.
 * @param {Element} main The main element
 */
async function loadTemplate(main) {
  const name = currentPageType();
  if (!TEMPLATES.includes(name)) return;
  try {
    const base = `${window.hlx.codeBasePath}/templates/${name}/${name}`;
    const [template] = await Promise.all([import(`${base}.js`), loadCSS(`${base}.css`)]);
    if (template.default) await template.default(main);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error(`failed to load template ${name}`, error);
  }
}

const preloadedModules = new Set();
// the header (the Header block, loaded into <header> by aem.js loadHeader) and the footer and the
// blocks of their fragments, on every page
const CHROME_BLOCKS = ['header', 'footer', 'fragment', 'conversation-canvas'];
// the blocks the header and the footer bring: only those of the parts the page shows are preloaded
const CHROME_PART_BLOCKS = {
  header: ['header', 'fragment', 'conversation-canvas'],
  footer: ['footer', 'fragment', 'conversation-canvas'],
};
// the block each part's element holds: preloaded with its stylesheet (the blocks of its fragment
// with their JavaScript only, see chromeBlocks)
const CHROME_PART_BLOCK = { header: 'header', footer: 'footer' };

// the parts of the page its Hide Header / Hide Footer / Hide Conversation Canvas page properties
// hide (utils/page-visibility.js), read once
const hidden = hiddenParts();

/**
 * The blocks a part of the page (header, footer) brings, none when the page hides it, without the
 * Conversation Canvas when the page hides its Canvases.
 * @param {'header'|'footer'} part
 * @returns {string[]}
 */
function chromeBlocks(part) {
  if (hidden[part]) return [];
  return CHROME_PART_BLOCKS[part].filter((name) => CHROME_BLOCKS.includes(name))
    .filter((name) => !(name === 'conversation-canvas' && hidden.canvas));
}

/**
 * A preload link for a code file, once per page. Stylesheet preloads go in the body: loadCSS
 * (aem.js) skips a stylesheet whose href is already linked in the head, whatever the rel.
 */
function preload(path, rel, as) {
  if (!path || preloadedModules.has(path)) return;
  preloadedModules.add(path);
  const link = document.createElement('link');
  link.rel = rel;
  if (as) link.as = as;
  link.href = `${window.hlx.codeBasePath}/${path}`;
  (as === 'style' ? document.body : document.head).append(link);
}

/**
 * Preloads the code of blocks: their JavaScript and everything it imports beyond scripts.js
 * (scripts/module-graph.js), and their stylesheet. Without a build step a module's imports are
 * only found once it has loaded, one network round trip per import level, and the stylesheet of
 * a block in a fragment (the header's) only once the fragment is decorated; preloaded, they load
 * in parallel.
 * @param {Element|string[]} source an element (the blocks in it) or block names
 * @param {{ styles?: boolean }} [options] styles: false preloads the JavaScript only (blocks that
 *   may not be on the page: a preloaded stylesheet that isn't used wastes bandwidth at high
 *   priority)
 */
export function preloadBlockModules(source, { styles = true } = {}) {
  const names = Array.isArray(source) ? source
    : [...source.querySelectorAll('[data-block-name]')].map((block) => block.dataset.blockName);
  new Set(names).forEach((name) => {
    blockModules(name).forEach((path) => preload(path, 'modulepreload'));
    if (styles) preload(blockStylesheet(name), 'preload', 'style');
  });
}

/**
 * Starts loading the data the page's blocks share (each loads once and is cached) when the lazy
 * phase begins, so the blocks below the first section don't each wait for it in turn: the query
 * index, taxonomy and redirects for Lists, Filter Lists and Conversation Canvas menus. Only for
 * these blocks: the header's tablet / mobile menu (blocks/header) loads the index itself
 * when it's first used, so pages without them don't load and parse it. (Not in the eager phase:
 * it would compete with the LCP image.)
 * @param {Element} main
 */
function prefetchData(main) {
  const listsPages = !!main?.querySelector('.list, .filter-list, .conversation-canvas');
  if (!listsPages) return;
  import('../utils/query-index.js').then(({ getPages }) => getPages());
  import('../utils/taxonomy.js').then(({ loadTaxonomy }) => loadTaxonomy());
  if (main.querySelector('.list')) {
    import('../utils/redirects.js').then(({ loadRedirects }) => loadRedirects());
  }
}

/*
 * Modules that aren't needed to show the first section load on demand (no modulepreload, not
 * parsed or run before LCP): the data layer and the SEO / social head tags at the start of the
 * lazy phase, the block animations only for a section with an animated block.
 */
let dataLayer = null;
const loadDataLayer = () => {
  dataLayer ||= import('../decorators/data-layer-decorator.js');
  return dataLayer;
};

/**
 * Prepares the block animations of a section before it is shown (decorators/motion-decorator.js,
 * loaded only when a block of the section has an Animation Type or Background animation class:
 * motion-* / bg-motion-*).
 * @param {Element} section
 */
async function prepareSectionMotion(section) {
  if (!section?.querySelector('.block[class*="motion-"]')) return;
  const { prepareMotion } = await import('../decorators/motion-decorator.js');
  await prepareMotion(section);
}

/**
 * Lets the browser handle input and paint between sections (scheduler.yield where supported):
 * each section's decoration, style and layout is a task of its own instead of one long task.
 * @returns {Promise<void>}
 */
const yieldToMain = () => (window.scheduler?.yield
  ? window.scheduler.yield()
  : new Promise((resolve) => { setTimeout(resolve, 0); }));

/**
 * Loads the sections in order, as loadSections (aem.js) does; each section's block animations
 * are prepared once its blocks are decorated, before it is shown; the main thread is yielded
 * between sections.
 * @param {Element} main
 */
async function loadMainSections(main) {
  const sections = [...main.querySelectorAll('div.section')];
  for (let i = 0; i < sections.length; i += 1) {
    // eslint-disable-next-line no-await-in-loop
    if (i > 0) await yieldToMain();
    // eslint-disable-next-line no-await-in-loop
    await loadSection(sections[i], prepareSectionMotion);
    if (i === 0 && sampleRUM.enhance) sampleRUM.enhance();
  }
}

/**
 * Loads everything needed to get to LCP.
 * @param {Element} doc The container element
 */
async function loadEager(doc) {
  // the page's language at once (screen readers, hyphenation); the other head tags come with the
  // SEO decorator in the lazy phase
  document.documentElement.lang = getPageLanguage();
  decorateTemplateAndTheme();
  decoratePageType();
  // the parts the page hides are marked before it is shown: a hidden header keeps no space
  markHiddenParts(hidden);
  const main = doc.querySelector('main');
  if (main) {
    if (window.isErrorPage) await loadErrorPage(main);
    else await loadTemplate(main);
    decorateMain(main);
    // the UI text most blocks of the first section wait for: requested now, in parallel with
    // their modules (one round trip less before LCP); the skip link gets its text from it
    const skip = addSkipLink(main);
    getPlaceholders().then((t) => { if (skip) skip.textContent = t('skipToContent', skip.textContent); });
    // the header's space is kept before it loads (no layout shift); the header itself loads in the
    // lazy phase (loading it here put its fragments and data before the LCP image: +0.3s LCP)
    if (!hidden.header) reserveHeaderSpace();
    document.body.classList.add('appear');
    // the LCP section's blocks: all their modules at once
    const first = main.querySelector('.section');
    if (first) preloadBlockModules(first);
    await loadSection(first, async (section) => {
      await prepareSectionMotion(section);
      await waitForFirstImage(section);
    });
  }

  try {
    /* if desktop (proxy for fast connection) or fonts already loaded, load fonts.css */
    if (window.innerWidth >= 768 || sessionStorage.getItem('fonts-loaded')) {
      loadFonts();
    }
  } catch (e) {
    // do nothing
  }
}

/**
 * Loads everything that doesn't need to be delayed.
 * @param {Element} doc The container element
 */
/**
 * Opens links to a /modal/ page as a modal (blocks/modal).
 * @param {Document} doc
 */
function autolinkModals(doc) {
  doc.addEventListener('click', async (e) => {
    const origin = e.target.closest('a');
    // links already handled (e.g. by the Modal block) are skipped
    if (!e.defaultPrevented && origin?.href && new URL(origin.href).pathname.includes('/modal/')) {
      e.preventDefault();
      const { openModal } = await import(`${window.hlx.codeBasePath}/blocks/modal/modal.js`);
      openModal(origin.href, { opener: origin });
    }
  });
}

async function loadLazy(doc) {
  // the SEO / social head tags and the data layer (page entry, interactions): right after the
  // first section is shown, not before it
  import('../decorators/seo-decorator.js').then(({ decorateHead }) => decorateHead());
  loadDataLayer().then(({ trackInteractions }) => trackInteractions());
  autolinkModals(doc);
  const main = doc.querySelector('main');
  // the modules of the other blocks, the header and footer and the blocks of their fragments
  if (main) preloadBlockModules(main);
  // the TCS Header and footer blocks with their stylesheets; the blocks of their fragments,
  // JavaScript only: whether a fragment holds a Fragment or Canvas block (and needs its
  // stylesheet) is known only once it loads; none for a hidden part or Canvas
  ['header', 'footer'].forEach((part) => {
    const blocks = chromeBlocks(part);
    if (blocks.length) preloadBlockModules([CHROME_PART_BLOCK[part]]);
    preloadBlockModules(blocks, { styles: false });
  });
  // the shared data (query index for the header menu, Lists' taxonomy and redirects): after the
  // LCP, not in the eager phase, where it would compete with the LCP image
  prefetchData(main);
  // a header or footer the page hides isn't loaded (no fragment request, no data layer entry, no
  // Canvas in the floating journey); styles/styles.css hides its empty element
  if (!hidden.header) loadHeader(doc.querySelector('header'));
  // the footer loads alongside the sections, not after them; it shows once they have loaded, so
  // it never appears above content still loading and moves (no layout shift)
  const footer = doc.querySelector('footer');
  if (footer) footer.style.display = 'none';
  if (!hidden.footer) loadFooter(footer);

  await loadMainSections(main);
  if (footer) footer.style.display = '';
  loadDataLayer().then(({ trackBlocks }) => trackBlocks(main));
  addErrorBackButton(main);

  const { hash } = window.location;
  const element = hash ? doc.getElementById(hash.substring(1)) : false;
  if (hash && element) element.scrollIntoView();

  loadCSS(`${window.hlx.codeBasePath}/styles/lazy-styles.css`);
  loadFonts();
}

/**
 * Loads everything that happens a lot later,
 * without impacting the user experience.
 */
function loadDelayed() {
  // eslint-disable-next-line import/no-cycle
  window.setTimeout(() => {
    // header, footer and blocks loaded later (e.g. modals)
    loadDataLayer().then(({ trackBlocks }) => trackBlocks(document));
    import('./delayed.js');
  }, 3000);
  // load anything that can be postponed to the latest here
}

async function loadPage() {
  await loadEager(document);
  await loadLazy(document);
  loadDelayed();
}

loadPage();
