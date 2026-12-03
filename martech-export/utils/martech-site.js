/**
 * MarTech site settings: everything in the MarTech package that depends on the site, in one
 * place. The defaults are the TCS Corporate Website's (where the package comes from); change them
 * for the site the package is added to. No module reads the site's markup or names anything else.
 */

/** the @type prefix of the data layer's component entries ({prefix}/{block}) */
export const COMPONENT_TYPE = 'tcs-corp/components';

/**
 * Path prefixes that are a site root of the page name: /en/about/team in the root /en is
 * en:about:team, with siteSection about. Empty: the first path segment is the site section.
 * The TCS site used its 13 locales and 3 review roots (e.g. '/en', '/de-de',
 * '/language-masters/en').
 */
export const SITE_ROOTS = [];

/**
 * The XDM namespace: the event types of the site's own events ({namespace}.search, ...) and the
 * custom field group _{tenantId}.{namespace} (utils/xdm.js). Must match the AEP schema.
 */
export const XDM_NAMESPACE = 'tcs';

/** calls to action: links and buttons decorated as buttons, and their variant classes */
export const CTA_SELECTOR = '.button, .link-button, [data-cmp-interaction="cta"]';
export const CTA_VARIANTS = ['primary', 'secondary', 'tertiary'];
/** the class of a link styled as a link button (ctaType link) */
export const LINK_BUTTON_CLASS = 'link-button';

/** the site header (navigation context only inside it) */
export const HEADER_SELECTOR = 'header, .nav-wrapper';

/**
 * [selector, navType, level] for clicks in the header: the most specific first (an element gets
 * the first match). The TCS Header's classes, then the Edge Delivery boilerplate header's
 * (nav-brand, nav-hamburger, nav-sections, nav-tools).
 */
export const NAV_ITEMS = [
  ['.tcs-header-brand, .nav-brand', 'logo', 0],
  ['.tcs-header-menu-toggle, .nav-hamburger', 'menu-toggle', 0],
  ['.tcs-header-search-form, .tcs-header-mobile-search', 'search', 0],
  ['.tcs-header-l3-back', 'megamenu-back', 3],
  ['.tcs-header-l3-link', 'megamenu', 3],
  ['.tcs-submenu-drill', 'megamenu-expand', 2],
  ['.tcs-submenu-link', 'megamenu', 2],
  ['.tcs-accordion-toggle', 'menu-expand', 1],
  ['.tcs-accordion-label', 'menu', 1],
  ['.nav-canvas', 'canvas', 0],
  ['.tcs-header-group, .nav-tools', 'utility', 0],
  ['.nav-sections', 'menu', 1],
];

/**
 * The parent menu item of a level 2 or 3 entry: [container of the entry, the element whose label
 * is the parent's name inside it].
 */
export const NAV_PARENTS = {
  2: ['.tcs-accordion-item', '.tcs-accordion-label'],
  3: ['.tcs-header-l3-panel', '.tcs-header-l3-list'],
};

/** the site footer (footer context only inside it) */
export const FOOTER_SELECTOR = 'footer';

/** [selector, footerType] for clicks in the footer: the first match wins, else links */
export const FOOTER_ITEMS = [
  ['.footer-social', 'social'],
  ['.footer-bar .footer-links, .footer-copyright', 'legal'],
  ['.footer-canvas', 'canvas'],
];

/**
 * Card lists: the block of a card list, a card (its data-cmp-position), the featured card, the
 * class prefix of the card style, the block class of manually authored cards, and the card's
 * content type attribute (data-cmp-category, set by the site's card code).
 */
export const CARD = {
  list: '.card-list',
  item: '[data-cmp-position]',
  featured: '.list-feature',
  stylePrefix: 'style-',
  cardsClass: 'cards',
};
