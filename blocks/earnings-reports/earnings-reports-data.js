/*
 * Earnings Reports data (pure; unit tested in test/earnings-reports/):
 * the authored Report and Year Document items grouped by financial year, quarter and card, the
 * quarter months of TCS's April - March financial year, and the year / quarter in the address
 * (#year=2025-26&quarter=quarter4, as on tcs.com).
 */

/** the quarters of the financial year (April - March) and the months they cover */
export const QUARTERS = [
  {
    id: 'q1', label: 'Q1', key: 'earningsQ1Months', months: 'April - June',
  },
  {
    id: 'q2', label: 'Q2', key: 'earningsQ2Months', months: 'July - September',
  },
  {
    id: 'q3', label: 'Q3', key: 'earningsQ3Months', months: 'October - December',
  },
  {
    id: 'q4', label: 'Q4', key: 'earningsQ4Months', months: 'January - March',
  },
];

/** the cards of a quarter, in their order (labels from the placeholders, these as fallbacks) */
export const CARDS = [
  { id: 'ind-as', key: 'earningsIndAs', label: 'IND AS' },
  { id: 'ifrs', key: 'earningsIfrs', label: 'IFRS' },
  { id: 'presentations', key: 'earningsPresentations', label: 'Presentations' },
  { id: 'shareholding', key: 'earningsShareholding', label: 'Shareholding Pattern & Capital Structure' },
  { id: 'management-commentary', key: 'earningsManagementCommentary', label: 'Management Commentary' },
];

/** the documents of a year, above the quarters */
export const YEAR_DOCUMENTS = [
  {
    id: 'annual-report', key: 'annualReport', label: 'Annual Report', icon: 'calendar',
  },
  {
    id: 'subsidiary-financials', key: 'subsidiaryFinancials', label: 'Subsidiary Financials', icon: 'bar-chart',
  },
];

export const KINDS = ['download', 'webcast'];

const clean = (value) => String(value ?? '').trim();
const slug = (value) => clean(value).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/**
 * A financial year as YYYY-YY (2025-26): also from 2025-2026, 2025/26 or FY2025-26.
 * @param {string} value
 * @returns {string} '' when it isn't a financial year
 */
export function yearOf(value) {
  const match = clean(value).match(/^(?:fy\s*)?(\d{4})\s*[-/–]\s*(\d{2}|\d{4})$/i);
  if (!match) return '';
  const [, start, end] = match;
  const short = end.slice(-2);
  const expected = String((Number(start) + 1) % 100).padStart(2, '0');
  return short === expected ? `${start}-${short}` : '';
}

/**
 * A quarter id (q1 - q4): also from Q1, quarter1 or 1.
 * @param {string} value
 * @returns {string} '' when it isn't a quarter
 */
export function quarterOf(value) {
  const match = clean(value).toLowerCase().match(/^(?:q|quarter\s*)?([1-4])$/);
  return match ? `q${match[1]}` : '';
}

/** a card id from its value or label (IND AS, ind-as), else '' */
export function cardOf(value) {
  const id = slug(value);
  const card = CARDS.find((c) => c.id === id || slug(c.label) === id);
  if (card) return card.id;
  return id === 'shareholding-pattern-capital-structure' ? 'shareholding' : '';
}

/** a year document id (annual-report, subsidiary-financials), else '' */
export function yearDocumentOf(value) {
  const id = slug(value);
  return YEAR_DOCUMENTS.find((d) => d.id === id || slug(d.label) === id)?.id || '';
}

/** download (default) or webcast */
export const kindOf = (value) => (slug(value) === 'webcast' ? 'webcast' : 'download');

/**
 * A link's label from its file name when no label is authored: Press Release - INR.pdf ->
 * Press Release - INR (as tcs.com shows the DAM file names); a slug gets spaces and capitals
 * (q1-fact-sheet.pdf -> Q1 Fact Sheet).
 * @param {string} href
 * @returns {string}
 */
export function labelFromHref(href) {
  const path = clean(href).split(/[?#]/)[0];
  const name = path.split('/').filter(Boolean).pop() || '';
  let decoded = name;
  try {
    decoded = decodeURIComponent(name);
  } catch {
    decoded = name;
  }
  const base = decoded.replace(/\.[a-z0-9]{2,5}$/i, '');
  // a slug (annual-report-2025-26) gets spaces for its hyphens; a name with spaces keeps them
  if (/\s/.test(base)) return base.replace(/_+/g, ' ').replace(/\s+/g, ' ').trim();
  return base.replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim()
    .replace(/(^|\s)([a-z])/g, (m, space, letter) => `${space}${letter.toUpperCase()}`);
}

/**
 * Groups the items: the years (newest first), each with its year documents and its quarters,
 * each quarter with its cards in their fixed order (cards without links left out). Items without
 * a valid year, quarter, card or link are skipped.
 * @param {Array<{year, quarter, card, label, href, kind}>} reports
 * @param {Array<{year, document, label, href}>} yearDocuments
 * @returns {Array<{year: string, documents: object[], quarters: object[]}>}
 */
export function groupReports(reports = [], yearDocuments = []) {
  const years = new Map();
  const yearEntry = (year) => {
    if (!years.has(year)) {
      years.set(year, {
        year,
        documents: [],
        quarters: QUARTERS.map((q) => ({ ...q, cards: CARDS.map((c) => ({ ...c, links: [] })) })),
      });
    }
    return years.get(year);
  };
  reports.forEach((report) => {
    const year = yearOf(report.year);
    const quarter = quarterOf(report.quarter);
    const card = cardOf(report.card);
    const href = clean(report.href);
    if (!year || !quarter || !card || !href) return;
    const { cards } = yearEntry(year).quarters.find((q) => q.id === quarter);
    const entry = cards.find((c) => c.id === card);
    entry.links.push({
      label: clean(report.label) || labelFromHref(href), href, kind: kindOf(report.kind),
    });
  });
  yearDocuments.forEach((doc) => {
    const year = yearOf(doc.year);
    const id = yearDocumentOf(doc.document);
    const href = clean(doc.href);
    if (!year || !id || !href) return;
    const entry = yearEntry(year);
    if (entry.documents.some((d) => d.id === id)) return;
    const type = YEAR_DOCUMENTS.find((d) => d.id === id);
    entry.documents.push({ ...type, href, label: clean(doc.label) });
  });
  return [...years.values()]
    .sort((a, b) => b.year.localeCompare(a.year))
    .map((entry) => ({
      ...entry,
      documents: YEAR_DOCUMENTS.map((d) => entry.documents.find((doc) => doc.id === d.id))
        .filter(Boolean),
      quarters: entry.quarters.map((q) => ({
        ...q,
        cards: q.cards.filter((c) => c.links.length),
      })),
    }));
}

/** whether a quarter has documents */
export const hasReports = (quarter) => !!quarter?.cards.length;

/**
 * The year and quarter in the address: #year=2025-26&quarter=quarter4.
 * @param {string} hash
 * @returns {{ year: string, quarter: string }}
 */
export function parseHash(hash) {
  const params = new URLSearchParams(clean(hash).replace(/^#/, ''));
  return { year: yearOf(params.get('year')), quarter: quarterOf(params.get('quarter')) };
}

/** the address of a year and quarter: year=2025-26&quarter=quarter4 */
export const toHash = (year, quarter) => `year=${year}&quarter=quarter${quarter.slice(1)}`;

/**
 * The year and quarter to show: the address's, else the authored default year, else the newest;
 * the quarter the address's when it has documents, else the latest quarter with documents.
 * @param {Array} years groupReports()
 * @param {{ year?: string, quarter?: string }} [wanted] parseHash()
 * @param {string} [defaultYear]
 * @returns {{ year: string, quarter: string } | null} null without years
 */
export function pickSelection(years, wanted = {}, defaultYear = '') {
  if (!years.length) return null;
  const find = (year) => years.find((y) => y.year === year);
  const entry = find(wanted.year) || find(yearOf(defaultYear)) || years[0];
  const quarter = entry.quarters.find((q) => q.id === wanted.quarter && hasReports(q))
    || [...entry.quarters].reverse().find(hasReports);
  return { year: entry.year, quarter: quarter ? quarter.id : '' };
}
