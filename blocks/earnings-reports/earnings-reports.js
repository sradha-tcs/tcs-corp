import { buildEditorItems, editorItemHint } from '../../decorators/editor-item-decorator.js';
import { announceNewTab, setLinkTarget } from '../../decorators/link-decorator.js';
import { KEY_VALUE_ITEM, itemRows } from '../../utils/cells.js';
import { uniqueId } from '../../utils/ids.js';
import { getPlaceholders } from '../../utils/placeholders.js';
import { readProperties, textOf } from '../../utils/properties.js';
import {
  CARDS, QUARTERS, YEAR_DOCUMENTS, groupReports, hasReports, parseHash, pickSelection, toHash,
} from './earnings-reports-data.js';

/*
 * Earnings Reports (blocks/earnings-reports/_earnings-reports.json; the tcs.com Investor
 * Relations "Financials" component): the TCS Data Sheet, a financial year dropdown with the
 * year's Annual Report and Subsidiary Financials, Q1 - Q4 tabs (quarters without documents are
 * disabled) and the quarter's cards (IND AS, IFRS, Presentations, Shareholding Pattern & Capital
 * Structure, Management Commentary) of document links. Static: every link is an authored item
 * (Earnings Report: year, quarter, card, label, file, kind; Earnings Year Document: year,
 * document, file) referencing a DAM file, grouped by earnings-reports-data.js. The year and
 * quarter are kept in the address (#year=2025-26&quarter=quarter4, as on tcs.com).
 */

const ITEM_MODELS = ['earnings-report', 'earnings-year-document'];
// the cells of the items as AEM delivers them, in the order of their models
const REPORT_FIELDS = ['year', 'quarter', 'card', 'label', 'file', 'kind'];
const YEAR_DOCUMENT_FIELDS = ['year', 'document', 'file'];

const element = (tagName, className, text) => {
  const el = document.createElement(tagName);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
};

/** the href of a link cell (or its text, a path authored as text) */
const hrefOf = (cell) => cell?.querySelector('a[href]')?.getAttribute('href') || textOf(cell);

/** the cells of an item row by field name: by data-aue-prop in the editor, else by position */
function cellsOf(row, fields) {
  const cells = [...row.children];
  const byProp = (name) => cells.find((cell) => cell.dataset.aueProp === name
    || cell.querySelector(`[data-aue-prop="${name}"]`));
  return Object.fromEntries(fields.map((name, i) => [name, byProp(name) || cells[i]]));
}

/** the Report and Year Document items, and the editor summary of each row */
function readItems(block) {
  const rows = itemRows(block, ITEM_MODELS, KEY_VALUE_ITEM);
  const reports = [];
  const yearDocuments = [];
  const summaries = new Map();
  rows.forEach((row) => {
    const model = row.dataset.aueModel || '';
    const isYearDocument = model ? model === 'earnings-year-document'
      : row.children.length === YEAR_DOCUMENT_FIELDS.length;
    if (isYearDocument) {
      const cells = cellsOf(row, YEAR_DOCUMENT_FIELDS);
      const doc = {
        year: textOf(cells.year), document: textOf(cells.document), href: hrefOf(cells.file),
      };
      yearDocuments.push(doc);
      summaries.set(row, [doc.year, doc.document].filter(Boolean).join(' · '));
      return;
    }
    const cells = cellsOf(row, REPORT_FIELDS);
    const report = {
      year: textOf(cells.year),
      quarter: textOf(cells.quarter),
      card: textOf(cells.card),
      label: textOf(cells.label),
      href: hrefOf(cells.file),
      kind: textOf(cells.kind),
    };
    reports.push(report);
    summaries.set(row, [report.year, report.quarter.toUpperCase(), report.card, report.label]
      .filter(Boolean).join(' · '));
  });
  return {
    rows, reports, yearDocuments, summaries,
  };
}

/** a webcast authored as a page (no file) opens in the Modal; files open in a new tab */
const isPageLink = (href) => {
  try {
    const url = new URL(href, window.location.href);
    return url.origin === window.location.origin && !url.pathname.startsWith('/content/dam/')
      && !/\.[a-z0-9]{2,5}$/i.test(url.pathname);
  } catch {
    return false;
  }
};

/**
 * loads and decorates the block
 * @param {Element} block The block element
 */
export default async function decorate(block) {
  const props = readProperties(block);
  const items = readItems(block);
  const t = await getPlaceholders();
  const id = uniqueId('earnings-reports');
  const newTab = t('opensInNewTab', '(opens in a new tab)');
  const years = groupReports(items.reports, items.yearDocuments);
  const defaultYear = textOf(props.defaultyear);

  /** a document link: the label, then the download (or play) icon drawn by CSS */
  const docLink = (href, label, { className, kind = 'download', icon } = {}) => {
    const a = element('a', className, label);
    a.href = href;
    a.dataset.kind = kind;
    if (icon) a.dataset.icon = icon;
    a.dataset.cmpInteraction = kind;
    a.dataset.cmpValue = label;
    setLinkTarget(a);
    announceNewTab(a, newTab);
    if (kind === 'webcast' && isPageLink(href)) {
      a.addEventListener('click', async (e) => {
        e.preventDefault();
        const { openModal } = await import('../modal/modal.js');
        openModal(href, { opener: a, id: `${id}-webcast` });
      });
    }
    return a;
  };

  // the header: eyebrow, title and the TCS Data Sheet
  const header = element('div', 'earnings-reports-header');
  const heading = element('div', 'earnings-reports-heading');
  const eyebrow = textOf(props.eyebrow);
  const title = textOf(props.title);
  if (eyebrow) heading.append(element('p', 'earnings-reports-eyebrow', eyebrow));
  if (title) heading.append(element('h2', 'earnings-reports-title', title));
  header.append(heading);
  const dataSheet = hrefOf(props.datasheet);
  if (dataSheet) {
    header.append(docLink(dataSheet, textOf(props.datasheetlabel) || t('tcsDataSheet', 'TCS Data Sheet'), {
      className: 'earnings-reports-doc earnings-reports-data-sheet',
    }));
  }

  // the year dropdown (a native select: keyboard and screen reader support as is)
  const yearField = element('div', 'earnings-reports-year');
  const select = element('select', 'earnings-reports-year-select');
  select.id = `${id}-year`;
  select.dataset.cmpInteraction = 'year';
  const yearLabel = element('label', 'visually-hidden', t('financialYear', 'Financial year'));
  yearLabel.htmlFor = select.id;
  years.forEach(({ year }) => select.append(new Option(year, year)));
  yearField.append(yearLabel, select);

  const yearDocs = element('div', 'earnings-reports-year-docs');

  // the quarter tabs
  const tablist = element('div', 'earnings-reports-quarters');
  tablist.setAttribute('role', 'tablist');
  tablist.setAttribute('aria-label', t('quarters', 'Quarters'));
  const panel = element('div', 'earnings-reports-panel');
  panel.id = `${id}-panel`;
  panel.setAttribute('role', 'tabpanel');
  panel.tabIndex = 0;
  const tabs = QUARTERS.map((quarter) => {
    const tab = element('button', 'earnings-reports-quarter', quarter.label);
    tab.type = 'button';
    tab.id = `${id}-${quarter.id}`;
    tab.dataset.quarter = quarter.id;
    tab.dataset.cmpInteraction = 'quarter';
    tab.dataset.cmpValue = quarter.id;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panel.id);
    tablist.append(tab);
    return tab;
  });

  let selection = pickSelection(years, parseHash(window.location.hash), defaultYear);

  function render() {
    const entry = years.find((y) => y.year === selection.year);
    select.value = selection.year;

    yearDocs.replaceChildren(...entry.documents.map((doc) => docLink(
      doc.href,
      doc.label || t(doc.key, doc.label || YEAR_DOCUMENTS.find((d) => d.id === doc.id).label),
      { className: 'earnings-reports-doc', icon: doc.icon },
    )));
    yearDocs.hidden = !entry.documents.length;

    tabs.forEach((tab) => {
      const quarter = entry.quarters.find((q) => q.id === tab.dataset.quarter);
      const current = quarter.id === selection.quarter;
      tab.disabled = !hasReports(quarter);
      tab.setAttribute('aria-selected', String(current));
      tab.tabIndex = current ? 0 : -1;
    });

    const quarter = entry.quarters.find((q) => q.id === selection.quarter);
    if (!quarter) {
      panel.removeAttribute('aria-labelledby');
      panel.replaceChildren(element('p', 'earnings-reports-empty', t('earningsNoReports', 'The reports of this year will be published here.')));
      return;
    }
    panel.setAttribute('aria-labelledby', `${id}-${quarter.id}`);
    const cards = element('div', 'earnings-reports-cards');
    quarter.cards.forEach((card) => {
      const section = element('section', 'earnings-reports-card');
      const cardTitle = element('h4', 'earnings-reports-card-title', t(card.key, CARDS.find((c) => c.id === card.id).label));
      section.setAttribute('aria-label', cardTitle.textContent);
      const list = element('ul', 'earnings-reports-links');
      card.links.forEach((link) => {
        const li = element('li');
        li.append(docLink(link.href, link.label, { className: 'earnings-reports-link', kind: link.kind }));
        list.append(li);
      });
      section.append(cardTitle, list);
      cards.append(section);
    });
    panel.replaceChildren(element('h3', 'earnings-reports-quarter-title', t(quarter.key, quarter.months)), cards);
  }

  /** shows a year / quarter and keeps it in the address (without a history entry or a jump) */
  const show = (wanted, { focusTab = false } = {}) => {
    selection = pickSelection(years, wanted, defaultYear);
    render();
    const hash = `#${toHash(selection.year, selection.quarter || 'q1')}`;
    if (selection.quarter && window.location.hash !== hash) {
      window.history.replaceState(null, '', hash);
    }
    if (focusTab) tabs.find((tab) => tab.dataset.quarter === selection.quarter)?.focus();
  };

  select.addEventListener('change', () => show({ year: select.value }));
  tabs.forEach((tab) => tab.addEventListener('click', () => show({ year: selection.year, quarter: tab.dataset.quarter })));
  // tabs: arrow keys, Home and End move between the quarters with documents
  tablist.addEventListener('keydown', (e) => {
    const enabled = tabs.filter((tab) => !tab.disabled);
    const index = enabled.indexOf(document.activeElement);
    if (index < 0) return;
    const next = {
      ArrowRight: enabled[(index + 1) % enabled.length],
      ArrowLeft: enabled[(index - 1 + enabled.length) % enabled.length],
      Home: enabled[0],
      End: enabled[enabled.length - 1],
    }[e.key];
    if (!next) return;
    e.preventDefault();
    show({ year: selection.year, quarter: next.dataset.quarter }, { focusTab: true });
  });
  window.addEventListener('hashchange', () => {
    const wanted = parseHash(window.location.hash);
    if (wanted.year) show(wanted);
  });

  const content = [header];
  if (selection) {
    content.push(yearField, yearDocs, tablist, panel);
    render();
  } else {
    content.push(element('p', 'earnings-reports-empty', t('earningsNoReports', 'The reports of this year will be published here.')));
  }
  block.replaceChildren(...content);

  // in the editor, the items (selectable, in their order), or a hint for the ones not set yet
  const hint = await editorItemHint(items.rows);
  const editorItems = items.rows.flatMap((row) => buildEditorItems(
    [row],
    items.summaries.get(row) || hint,
  ));
  if (editorItems.length) {
    const list = element('div', 'earnings-reports-editor-items');
    list.append(...editorItems);
    block.append(list);
  }
}
