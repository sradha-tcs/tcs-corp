/*
 * The site menu's page order (Figma Mobile navigation 2963-3302 / 5007-1364, the Conversation
 * Canvas menu): the design's first two levels in their order, every other page A to Z. Shared by
 * the header menu (blocks/header) and the Conversation Canvas menu (blocks/conversation-canvas),
 * so both list the pages the same way. Pure: no DOM.
 */

/** the design's first level at a site's root: its page names, placeholder keys and labels */
export const MENU_L1_PAGES = [
  { name: 'what-we-do', key: 'canvasMenuWhatWeDo', label: 'What we do' },
  { name: 'who-we-are', key: 'canvasMenuWhoWeAre', label: 'Who We are' },
  { name: 'insights', key: 'canvasMenuInsights', label: 'Insights' },
  { name: 'careers', key: 'canvasMenuCareers', label: 'Careers' },
  { name: 'news-and-events', key: 'canvasMenuNewsAndEvents', label: 'News & Events' },
  { name: 'investor', key: 'canvasMenuInvestors', label: 'Investors' },
];

/* the titles of each level's pages in the design's order (a rank may have several titles) */
const RANKS = {
  1: MENU_L1_PAGES.map(({ label }) => [label.toLowerCase()]),
  2: [
    ['industries'],
    ['services'],
    ['products & platforms', 'products'],
    ['customers'],
    ['partnerships'],
    ['research & innovation'],
  ],
};

/**
 * A page's place in the design's order of its level, -1 when the design doesn't list it.
 * @param {string} title the page title
 * @param {number} level 1 or 2 below the menu root (other levels: -1)
 * @returns {number}
 */
export function menuRank(title, level) {
  const name = String(title || '').trim().toLowerCase();
  return (RANKS[level] || []).findIndex((titles) => titles.includes(name));
}

/**
 * Sorts a menu level's pages in place: the design's pages first, in its order, then the others
 * A to Z (by title).
 * @param {{ title: string }[]} children the pages of one level
 * @param {number} level their level below the menu root (1, 2, ...)
 * @returns {{ title: string }[]} the same array
 */
export function sortMenuChildren(children, level) {
  return children.sort((a, b) => {
    const rankA = menuRank(a.title, level);
    const rankB = menuRank(b.title, level);
    if (rankA !== -1 && rankB !== -1) return rankA - rankB;
    if (rankA !== -1) return -1;
    if (rankB !== -1) return 1;
    return a.title.localeCompare(b.title);
  });
}
