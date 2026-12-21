import { hasContent, loadFragment } from '../fragment/fragment.js';
import { pictureOf } from '../../decorators/image-decorator.js';
import { prepareMotion } from '../../decorators/motion-decorator.js';
import {
  rememberHeaderSpace, setHeaderOverlay, setHeaderPosition, settleHeaderOverlay,
} from '../../utils/header-space.js';
import { getInheritedMetadata } from '../../utils/inherited-metadata.js';
import { linkOf } from '../../utils/links.js';
import { readProperties, textOf } from '../../utils/properties.js';
import { getPlaceholders } from '../../utils/placeholders.js';
import { toSitePath } from '../../utils/urls.js';
import { getLocale, resolvePagePath } from '../../utils/site.js';
import { getPages } from '../../utils/query-index.js';
import { sortMenuChildren } from '../../utils/menu-order.js';
import { uniqueId } from '../../utils/ids.js';
import {
  LIGHT_CLASSES, headerBackgroundOf, headerOverlayOf, headerTheme,
} from './header-theme.js';

/*
 * Header (blocks/header/_header.json), the only header block, in two roles (KB-D-117):
 * - the site header: loadHeader (scripts/aem.js) builds an empty header block in <header> in
 *   the lazy phase; it loads the page's Navigation page (inherited, else the locale's
 *   references/nav), mounts it as <header><div class="nav-wrapper"><nav id="nav"> (header
 *   Canvases in <div class="nav-canvas">) and runs the header's scroll, height and logo theme
 *   behaviour (decorateSiteHeader).
 * - the authored block on the Navigation page (or any page): the TCS and TATA logos, the tablet /
 *   mobile menu toggle and its drawer (decorate). In the nav fragment it also applies the Header
 *   over the first block and the header positions. Components authored as TCS Header (class
 *   tcs-header, before KB-D-117) are decorated as this block (scripts.js aliasLegacyBlocks).
 */

const normalizePath = (path) => path.replace(/\.html$/, '').replace(/\/$/, '') || '/';

/** the bar's height until the ResizeObserver reports it (Figma desktop logo bar: 124px) */
const DEFAULT_BAR_HEIGHT = 124;

let logoThemeStarted = false;

/**
 * The logos' colour from the background behind the header bar: <html data-header-theme> (dark:
 * white logos, light: black logos; header-theme.js decides). Measured in an animation frame,
 * never while decorating: on load, scroll, resize, the menu (header:menu) and changes to the
 * page's sections; written only when it changes.
 * @param {Element|null} toggleBtn the menu button (none: the menu is never open)
 */
function setupDynamicLogoTheme(toggleBtn) {
  if (logoThemeStarted) return;
  logoThemeStarted = true;
  const html = document.documentElement;
  const lightHero = LIGHT_CLASSES.map((name) => `.${name}`).join(', ');
  const describe = (el) => (el ? {
    classes: [...el.classList], color: getComputedStyle(el).backgroundColor,
  } : null);
  let frame = 0;

  const update = () => {
    frame = 0;
    const wrapper = document.querySelector('header .nav-wrapper');
    const bar = wrapper?.getBoundingClientRect();
    // the section behind the bar's vertical middle
    const y = bar?.height ? bar.top + bar.height / 2 : 0;
    const section = [...document.querySelectorAll('main > .section')].find((el) => {
      const rect = el.getBoundingClientRect();
      return rect.top <= y && rect.bottom > y;
    });
    // a Hero with the Article and case study variation is a Page Header, not a banner
    const hero = section?.querySelector('.hero:not(.variation-article-case-study)');
    const theme = headerTheme({
      menuOpen: toggleBtn?.getAttribute('aria-expanded') === 'true',
      overlay: html.dataset.headerOverlay || '',
      background: html.dataset.headerBackground || '',
      progress: parseFloat(wrapper?.style.getPropertyValue('--header-scroll-progress')) || 0,
      barColor: wrapper ? getComputedStyle(wrapper).backgroundColor : '',
      block: describe(section?.querySelector('.block')),
      section: describe(section),
      hasHero: !!hero && !hero.matches(lightHero),
    });
    if (html.dataset.headerTheme !== theme) html.dataset.headerTheme = theme;
  };
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };
  // changes to the page's sections (blocks decorating, sections shown) come in bursts while the
  // page loads: measure once they settle, not in every frame of the burst (each measure is a
  // layout of the whole page; Lighthouse: 127ms of main-thread work on a Home page)
  let settle = 0;
  const scheduleSettled = () => {
    clearTimeout(settle);
    settle = setTimeout(schedule, 150);
  };

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  document.addEventListener('header:menu', schedule);
  const main = document.querySelector('main');
  if (main) {
    new MutationObserver(scheduleSettled).observe(main, {
      childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'data-section-status'],
    });
  }
  schedule();
}

/**
 * The header bar's scroll state: --header-scroll-progress (0 at the top, 1 once scrolled by the
 * bar's height; the overlay bar fades to white with it) and .is-scrolled, on the nav wrapper.
 * One update per frame however many scroll events arrive (INP); the bar's height from a
 * ResizeObserver, never read while scrolling.
 * @param {Element} navWrapper
 */
function setupScrollProgress(navWrapper) {
  let height = DEFAULT_BAR_HEIGHT;
  const onScroll = () => {
    const progress = Math.min(1, Math.max(0, window.scrollY / height));
    navWrapper.style.setProperty('--header-scroll-progress', String(progress));
    navWrapper.classList.toggle('is-scrolled', window.scrollY > 10);
  };
  let frame = 0;
  const onScrollFrame = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => { frame = 0; onScroll(); });
  };
  new ResizeObserver(([entry]) => {
    height = entry.contentRect.height || height;
    onScroll();
  }).observe(navWrapper);
  window.addEventListener('scroll', onScrollFrame, { passive: true });
  onScroll();
}

/**
 * The header's height as --header-height on <html> (heroes and the overlay space use it) and
 * remembered per breakpoint (utils/header-space.js), so the next pages reserve it before the
 * header loads; kept current by a ResizeObserver.
 * @param {Element} header
 */
function trackHeaderHeight(header) {
  const setHeight = () => {
    document.documentElement.style.setProperty('--header-height', `${header.offsetHeight / 16}rem`);
  };
  setHeight();
  rememberHeaderSpace(header);
  new ResizeObserver(setHeight).observe(header);
}

/**
 * The page's Navigation page as a fragment: the page's own Navigation value (page property or
 * metadata), else the nearest parent page's up to the root page, at any path and depth (e.g.
 * references/header-collection/tcsheader); the locale's references/nav only when there is no
 * value or the configured page can't load or has no content (e.g. a folder page): requested only
 * then, so no 404 for a site without it
 * @returns {Promise<Element|null>}
 */
function loadNavFragment() {
  const withContent = (fragment) => (hasContent(fragment) ? fragment : null);
  return getInheritedMetadata('nav').then(async (value) => {
    const defaultPath = resolvePagePath('', 'references/nav');
    const navPath = resolvePagePath(value, 'references/nav');
    const fragment = withContent(await loadFragment(navPath));
    if (fragment || navPath === defaultPath) return fragment;
    return withContent(await loadFragment(defaultPath));
  });
}

/**
 * Moves the nav's Conversation Canvas sections out of the nav (into the header Canvas row); a
 * Header block that shares a section with a Canvas stays in the nav, in a section of its own.
 * @param {Element} nav
 * @returns {Element[]} the Canvas sections, removed from the nav
 */
function takeCanvasSections(nav) {
  const sections = [...nav.children].filter((section) => section.querySelector('.conversation-canvas'));
  sections.forEach((section) => {
    const bar = section.querySelector('.header');
    if (bar) {
      const own = document.createElement('div');
      own.className = 'section';
      own.append(bar.closest('.header-wrapper') || bar);
      section.before(own);
    }
    section.remove();
  });
  return sections;
}

/**
 * The site header: the empty header block loadHeader (scripts/aem.js) puts in <header>
 * becomes <header><div class="nav-wrapper"><nav id="nav">{Navigation page}</nav></div>
 * <div class="nav-canvas">{header Canvases}</div></header>. Without a Navigation page the block
 * stays empty and the header keeps its reserved space.
 * @param {Element} block
 */
async function decorateSiteHeader(block) {
  const header = block.closest('header');
  const [t, fragment] = await Promise.all([getPlaceholders(), loadNavFragment()]);
  // the nav's Header block has set its Header over the first block by now; without one, the
  // first-visit guess goes back to the automatic layout (utils/header-space.js)
  settleHeaderOverlay();
  if (!fragment) return;

  const nav = document.createElement('nav');
  nav.id = 'nav';
  nav.setAttribute('aria-label', t('mainNavigation', 'Main navigation'));
  while (fragment.firstElementChild) nav.append(fragment.firstElementChild);
  const canvasSections = takeCanvasSections(nav);

  const navWrapper = document.createElement('div');
  navWrapper.className = 'nav-wrapper';
  navWrapper.append(nav);
  // decorateBlock (aem.js) marked <header> as the block's wrapper: it isn't one once mounted
  header.classList.remove('header-wrapper');
  block.replaceWith(navWrapper);
  setupScrollProgress(navWrapper);

  if (canvasSections.length) {
    const navCanvas = document.createElement('div');
    navCanvas.className = 'nav-canvas';
    navCanvas.append(...canvasSections);
    navWrapper.after(navCanvas);
    await prepareMotion(navCanvas);
  }

  trackHeaderHeight(header);
  setupDynamicLogoTheme(nav.querySelector('.header-menu-toggle'));
}

/**
 * Builds the page tree using query-index.json
 */
async function loadMenuTree(root, depth = 3) {
  const base = root === '/' ? '' : root.replace(/\/$/, '');
  const tree = {
    path: base || '/',
    title: 'Home',
    parent: null,
    children: [],
    level: 0,
  };

  try {
    const data = await getPages();
    const levelOf = (path) => path.slice(base.length).split('/').filter(Boolean).length;
    const nodes = new Map([[tree.path, tree]]);

    data
      .filter(({ path }) => path.startsWith(`${base}/`) && levelOf(path) >= 1 && levelOf(path) <= depth)
      .sort((x, y) => levelOf(x.path) - levelOf(y.path))
      .forEach(({ path, title }) => {
        const parentPath = path.slice(0, path.lastIndexOf('/')) || '/';
        const parent = nodes.get(parentPath);
        if (!parent) return;

        const node = {
          path,
          title: title || path.split('/').pop().replace(/-/g, ' '),
          parent,
          children: [],
          level: levelOf(path),
        };
        parent.children.push(node);
        nodes.set(path, node);
      });
    // every level in the design's order (utils/menu-order.js, as the Conversation Canvas menu)
    const sortLevel = (node) => {
      if (!node.children.length) return;
      sortMenuChildren(node.children, node.level + 1);
      node.children.forEach(sortLevel);
    };
    sortLevel(tree);
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error('Failed to load menu tree:', e);
  }

  return tree;
}

/**
 * Resolves the menu root and depth
 */
function menuSettings(props) {
  let root = toSitePath(props.menurootpath?.querySelector('a')?.getAttribute('href') || textOf(props.menurootpath));
  const depth = Math.max(1, parseInt(textOf(props.menudepth), 10) || 3);

  if (!root) {
    const current = window.location.pathname;
    if (current.includes('/curated-design-pages')) {
      const idx = current.indexOf('/curated-design-pages') + '/curated-design-pages'.length;
      root = current.slice(0, idx);
    } else {
      root = getLocale().root || '/';
    }
  }

  return { root, depth };
}

/**
 * Creates the Mobile Bottom AI Search / Input Bar
 */
function buildMobileSearch(t) {
  const container = document.createElement('div');
  container.className = 'header-mobile-search';

  const form = document.createElement('form');
  form.className = 'header-search-form';
  form.setAttribute('role', 'search');

  const input = document.createElement('input');
  input.type = 'search';
  input.name = 'q';
  input.id = uniqueId('header-search');
  input.placeholder = t('headerSearchPlaceholder', 'Ask us about transformational AI');
  input.autocomplete = 'off';

  // the field's name (a placeholder alone isn't a label: WCAG 1.3.1, 3.3.2, 4.1.2)
  const label = document.createElement('label');
  label.className = 'visually-hidden';
  label.htmlFor = input.id;
  label.textContent = t('headerSearchLabel', 'Search');

  // voice search isn't implemented yet: the button says it is unavailable
  const mic = document.createElement('button');
  mic.type = 'button';
  mic.className = 'header-mic-btn';
  mic.setAttribute('aria-label', t('searchByVoice', 'Search by voice'));
  mic.setAttribute('aria-disabled', 'true');

  const submit = document.createElement('button');
  submit.type = 'submit';
  submit.className = 'header-submit-btn';
  submit.setAttribute('aria-label', t('submitSearch', 'Submit search'));
  submit.disabled = true;

  input.addEventListener('input', () => {
    submit.disabled = !input.value.trim();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (input.value.trim()) {
      window.location.href = `/search?q=${encodeURIComponent(input.value.trim())}`;
    }
  });

  form.append(label, input, mic, submit);
  container.append(form);
  return container;
}

/**
 * A link to a menu page, marked as the current page when it is
 */
function menuLink(node, currentPath, className) {
  const link = document.createElement('a');
  link.className = className;
  link.href = node.path;
  link.textContent = node.title;
  if (currentPath === normalizePath(node.path)) link.setAttribute('aria-current', 'page');
  return link;
}

/**
 * Fills the Mobile Drawer: the main view (L1 accordions with their L2 pages, the AI search)
 * and the L3 panel, which replaces the main view while an L2 page's children are shown.
 * Built on first use (the menu button's first hover, focus, touch or click), not while the page
 * loads: the drawer is closed until then and never shown from 1024px, and building it means
 * loading the query index and creating a node per page (a long task on large sites).
 * @param {Element} drawer the empty drawer element (in the DOM, hidden)
 * @returns {Promise<{ showMain: Function }>} showMain returns to the main view
 */
async function buildMobileDrawer(drawer, root, depth, t) {
  const content = document.createElement('div');
  content.className = 'header-drawer-content';

  const tree = await loadMenuTree(root, depth);
  const currentPath = normalizePath(window.location.pathname);

  const main = document.createElement('div');
  main.className = 'header-drawer-main';

  const accordionList = document.createElement('div');
  accordionList.className = 'header-accordion-list';

  const l3Panel = document.createElement('div');
  l3Panel.className = 'header-l3-panel';
  l3Panel.id = `${drawer.id}-l3`;
  l3Panel.hidden = true;

  // the L2 button that opened the L3 panel: focus returns to it on Back
  let drillTrigger = null;

  const showMain = ({ restoreFocus = false } = {}) => {
    l3Panel.hidden = true;
    l3Panel.replaceChildren();
    main.hidden = false;
    if (drillTrigger) {
      drillTrigger.setAttribute('aria-expanded', 'false');
      if (restoreFocus) drillTrigger.focus();
      drillTrigger = null;
    }
  };

  const showL3 = (l1Node, l2Node, trigger) => {
    const back = document.createElement('button');
    back.type = 'button';
    back.className = 'header-l3-back';
    back.textContent = `${t('backTo', 'Back to')} ${l1Node.title}`;
    back.addEventListener('click', () => showMain({ restoreFocus: true }));

    const list = document.createElement('ul');
    list.className = 'header-l3-list';
    list.setAttribute('aria-label', l2Node.title);
    l2Node.children.forEach((l3Node) => {
      const li = document.createElement('li');
      li.append(menuLink(l3Node, currentPath, 'header-l3-link'));
      list.append(li);
    });

    l3Panel.replaceChildren(back, list);
    main.hidden = true;
    l3Panel.hidden = false;
    drillTrigger = trigger;
    trigger.setAttribute('aria-expanded', 'true');
    drawer.scrollTop = 0;
    back.focus();
  };

  const setOpen = (item, open) => {
    item.classList.toggle('is-open', open);
    item.querySelector('.header-accordion-toggle')?.setAttribute('aria-expanded', String(open));
    const submenu = item.querySelector('.header-accordion-submenu');
    if (submenu) submenu.hidden = !open;
  };

  tree.children.forEach((l1Node, index) => {
    const item = document.createElement('div');
    item.className = 'header-accordion-item';

    // the L1 label goes to its page; the row and its chevron button open the accordion
    const heading = document.createElement('div');
    heading.className = 'header-accordion-header';
    heading.append(menuLink(l1Node, currentPath, 'header-accordion-label'));
    item.append(heading);

    if (l1Node.children.length) {
      const submenu = document.createElement('ul');
      submenu.className = 'header-accordion-submenu';
      submenu.id = `${drawer.id}-l1-${index + 1}`;
      submenu.hidden = true;

      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'header-accordion-toggle';
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-controls', submenu.id);
      toggle.setAttribute('aria-label', `${l1Node.title} ${t('submenu', 'submenu')}`);
      const chevron = document.createElement('span');
      chevron.className = 'header-accordion-chevron';
      toggle.append(chevron);
      heading.append(toggle);

      toggle.addEventListener('click', () => {
        const open = !item.classList.contains('is-open');
        accordionList.querySelectorAll('.header-accordion-item').forEach((other) => setOpen(other, false));
        setOpen(item, open);
      });
      heading.addEventListener('click', (event) => {
        if (!event.target.closest('a, button')) toggle.click();
      });

      l1Node.children.forEach((l2Node) => {
        const li = document.createElement('li');
        if (l2Node.children.length) {
          // an L2 page with children opens the L3 panel
          const drill = document.createElement('button');
          drill.type = 'button';
          drill.className = 'header-submenu-drill';
          drill.setAttribute('aria-expanded', 'false');
          drill.setAttribute('aria-controls', l3Panel.id);
          const label = document.createElement('span');
          label.className = 'header-submenu-drill-label';
          label.textContent = l2Node.title;
          const icon = document.createElement('span');
          icon.className = 'header-submenu-drill-icon';
          drill.append(label, icon);
          drill.addEventListener('click', () => showL3(l1Node, l2Node, drill));
          li.append(drill);
        } else {
          li.append(menuLink(l2Node, currentPath, 'header-submenu-link'));
        }
        submenu.append(li);
      });

      item.append(submenu);
    }

    accordionList.append(item);
  });

  main.append(accordionList, buildMobileSearch(t));
  content.append(main, l3Panel);
  drawer.append(content);

  return { showMain };
}

function buildLogo(imageCell, altCell, linkCell, className, fallback) {
  const picture = pictureOf(imageCell, altCell);
  const alt = textOf(altCell) || (textOf(linkCell) || linkOf(linkCell) ? fallback : '');
  if (!picture && !alt) return null;

  const raw = linkOf(linkCell)?.getAttribute('href') || textOf(linkCell);
  const href = /^(www\.|[a-z0-9-]+\.[a-z]{2,}(\/|$))/i.test(raw) ? `https://${raw}` : raw;
  const img = picture?.querySelector('img');

  if (img && href && !img.getAttribute('alt')?.trim()) img.alt = fallback;
  const logo = document.createElement(href ? 'a' : 'span');
  logo.className = className;
  if (href) logo.href = href;
  logo.append(picture || alt);
  return logo;
}

export default async function decorate(block) {
  // the site header: the block loadHeader builds directly in <header> (buildBlock: one empty
  // row and cell); an authored Header block always has content and sits in a section
  const empty = !block.textContent.trim() && !block.querySelector('img, picture, a');
  if (block.parentElement?.tagName === 'HEADER' && empty) {
    await decorateSiteHeader(block);
    return;
  }

  const props = readProperties(block);

  const inHeader = !block.isConnected || !!block.closest('header') || !!block.closest('.nav-wrapper');
  if (inHeader) {
    // Header background decides the layout too (the former Header over the first block field,
    // removed from the dialog, isn't read): Default lies transparent over the first block,
    // a solid bar (Dark, White, Colour gradient) has the page start below it
    const background = headerBackgroundOf(textOf(props.headerbackground));
    setHeaderOverlay(headerOverlayOf(background));
    if (background) document.documentElement.dataset.headerBackground = background;
    else delete document.documentElement.dataset.headerBackground;

    const positions = {
      desktop: textOf(props.headerdesktopposition).toLowerCase() || 'float',
      tablet: textOf(props.headertabletposition).toLowerCase() || 'sticky',
      mobile: textOf(props.headermobileposition).toLowerCase() || 'sticky',
    };

    if (setHeaderPosition.length >= 2) {
      setHeaderPosition('', positions);
    } else {
      setHeaderPosition(positions);
    }

    document.documentElement.setAttribute('data-header-position-desktop', positions.desktop);
    document.documentElement.setAttribute('data-header-position-tablet', positions.tablet);
    document.documentElement.setAttribute('data-header-position-mobile', positions.mobile);
    document.documentElement.removeAttribute('data-header-position');
  }

  const t = await getPlaceholders();
  const { root, depth } = menuSettings(props);

  const bar = document.createElement('div');
  bar.className = 'header-bar';

  const brandLogo = buildLogo(props.tcslogo, props.tcslogoalt, props.tcslogolink, 'header-brand', t('tcsLogo', 'Tata Consultancy Services'));
  const tataLogo = buildLogo(props.tatalogo, props.tatalogoalt, props.tatalogolink, 'header-group', t('tataLogo', 'TATA Group'));

  // Hamburger toggle button
  const toggleBtn = document.createElement('button');
  toggleBtn.type = 'button';
  toggleBtn.className = 'header-menu-toggle';
  toggleBtn.setAttribute('aria-label', t('mainNavigation', 'Main navigation'));
  toggleBtn.setAttribute('aria-expanded', 'false');

  // the drawer is in the DOM from the start (aria-controls), its menu is built on first use
  const drawer = document.createElement('div');
  drawer.className = 'header-menu-drawer';
  drawer.id = `header-menu-${crypto.randomUUID()}`;
  drawer.hidden = true;
  toggleBtn.setAttribute('aria-controls', drawer.id);
  let menu = null;
  const buildMenu = () => {
    menu ||= buildMobileDrawer(drawer, root, depth, t);
    return menu;
  };
  // start on the first sign of intent, so the menu is usually ready by the click
  ['pointerenter', 'pointerdown', 'focus'].forEach((type) => {
    toggleBtn.addEventListener(type, buildMenu, { once: true, passive: true });
  });

  const setMenuOpen = (nextState) => {
    toggleBtn.setAttribute('aria-expanded', String(nextState));
    drawer.hidden = !nextState;
    // closing the menu returns it to the main (L1) view; open accordions stay open
    if (!nextState) menu?.then(({ showMain }) => showMain());
    document.body.classList.toggle('nav-menu-open', nextState);

    // a drawer moved into the header's nav wrapper (see below) stays in sync
    const targetDrawer = document.querySelector('.header-menu-drawer') || drawer;
    targetDrawer.hidden = !nextState;

    // the full-screen menu is modal: the page behind it can't be reached or read
    // (WCAG 2.4.3, 2.4.11)
    document.querySelectorAll('body > main, body > footer').forEach((el) => { el.inert = nextState; });

    document.dispatchEvent(new CustomEvent('header:menu', { detail: { open: nextState } }));
  };

  toggleBtn.addEventListener('click', async (event) => {
    event.stopPropagation();
    const open = toggleBtn.getAttribute('aria-expanded') !== 'true';
    if (open) await buildMenu();
    setMenuOpen(open);
  });

  // focus moved out of the header (e.g. to the Conversation Canvas of the page) closes the menu
  document.addEventListener('focusin', (event) => {
    if (toggleBtn.getAttribute('aria-expanded') !== 'true') return;
    const header = toggleBtn.closest('header') || block;
    if (!header.contains(event.target)) setMenuOpen(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggleBtn.getAttribute('aria-expanded') === 'true') {
      setMenuOpen(false);
      toggleBtn.focus();
    }
  });

  window.matchMedia('(min-width: 1024px)').addEventListener('change', (event) => {
    if (event.matches) setMenuOpen(false);
  });

  bar.append(...[brandLogo, tataLogo, toggleBtn].filter(Boolean));
  block.replaceChildren(bar, drawer);

  // If header nav already exists, inject drawer directly into nav-wrapper
  const navWrapper = block.closest('.nav-wrapper') || document.querySelector('header .nav-wrapper');
  if (navWrapper && !navWrapper.contains(drawer)) {
    navWrapper.append(drawer);
  }

  // in the nav fragment the site header (decorateSiteHeader) starts the logo theme once mounted;
  // a Header block put straight into a header starts it itself
  if (block.isConnected && block.closest('header')) setupDynamicLogoTheme(toggleBtn);
}
