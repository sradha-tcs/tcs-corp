/**
 * Page name utils (pure, unit tested): the Analytics page name and site sections of a path, by
 * the site roots of utils/martech-site.js (SITE_ROOTS).
 */
import { SITE_ROOTS } from './martech-site.js';

/**
 * The site root a path is in (pure): the longest of the roots it starts with, else ''.
 * @param {string} pathname
 * @param {string[]} [roots]
 */
export function rootOf(pathname, roots = SITE_ROOTS) {
  const path = String(pathname || '/');
  return [...roots]
    .map((root) => String(root).replace(/\/+$/, ''))
    .filter((root) => root && (path === root || path.startsWith(`${root}/`)))
    .sort((a, b) => b.length - a.length)[0] || '';
}

/**
 * The page name and site sections of a path (pure): its segments below the root, joined with
 * colons and prefixed with the root's segments (e.g. en:what-we-do:industries).
 * @param {string} pathname
 * @param {string} [root]
 * @returns {{ siteSection: string, subSection: string, pageName: string }}
 */
export function sectionsOf(pathname, root = '') {
  const path = String(pathname || '/').replace(/\/index$/, '/').replace(/\.html$/, '');
  const inRoot = root && (path === root || path.startsWith(`${root}/`));
  const below = inRoot ? path.slice(root.length) : path;
  const parts = below.split('/').filter(Boolean);
  const rootName = root.split('/').filter(Boolean).join(':');
  return {
    siteSection: parts[0] || 'home',
    subSection: parts[1] || '',
    pageName: [rootName, ...(parts.length ? parts : ['home'])].filter(Boolean).join(':'),
  };
}
