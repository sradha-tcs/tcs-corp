/* Unit tests of the Earnings Reports data (blocks/earnings-reports/earnings-reports-data.js): npm test */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  CARDS, QUARTERS, cardOf, groupReports, hasReports, kindOf, labelFromHref, parseHash,
  pickSelection, quarterOf, toHash, yearDocumentOf, yearOf,
} from '../../blocks/earnings-reports/earnings-reports-data.js';

const DAM = '/content/dam/tcs-corp/earnings-reports';
const report = (year, quarter, card, label, file, kind) => ({
  year, quarter, card, label, href: `${DAM}/${year}/${quarter}/${card}/${file}`, kind,
});

describe('values', () => {
  it('reads financial years', () => {
    assert.equal(yearOf('2025-26'), '2025-26');
    assert.equal(yearOf('2025-2026'), '2025-26');
    assert.equal(yearOf('FY2025-26'), '2025-26');
    assert.equal(yearOf(' 2025/26 '), '2025-26');
    assert.equal(yearOf('1999-00'), '1999-00');
    assert.equal(yearOf('2025-27'), '');
    assert.equal(yearOf('2025'), '');
    assert.equal(yearOf(''), '');
  });

  it('reads quarters', () => {
    assert.equal(quarterOf('q1'), 'q1');
    assert.equal(quarterOf('Q4'), 'q4');
    assert.equal(quarterOf('quarter2'), 'q2');
    assert.equal(quarterOf('3'), 'q3');
    assert.equal(quarterOf('q5'), '');
  });

  it('reads cards by value or label', () => {
    assert.equal(cardOf('ind-as'), 'ind-as');
    assert.equal(cardOf('IND AS'), 'ind-as');
    assert.equal(cardOf('Shareholding Pattern & Capital Structure'), 'shareholding');
    assert.equal(cardOf('management-commentary'), 'management-commentary');
    assert.equal(cardOf('other'), '');
  });

  it('reads year documents and kinds', () => {
    assert.equal(yearDocumentOf('annual-report'), 'annual-report');
    assert.equal(yearDocumentOf('Subsidiary Financials'), 'subsidiary-financials');
    assert.equal(yearDocumentOf('x'), '');
    assert.equal(kindOf('webcast'), 'webcast');
    assert.equal(kindOf(''), 'download');
    assert.equal(kindOf('anything'), 'download');
  });

  it('labels a link from its file name', () => {
    assert.equal(labelFromHref(`${DAM}/2025-26/q1/ind-as/Press%20Release%20-%20INR.pdf`), 'Press Release - INR');
    assert.equal(labelFromHref('/content/dam/x/annual-report-2025-26.pdf?x=1'), 'Annual Report 2025 26');
    assert.equal(labelFromHref('/content/dam/x/q4-fact-sheet.pdf'), 'Q4 Fact Sheet');
    assert.equal(labelFromHref(''), '');
  });

  it('knows the quarter months of the April - March year', () => {
    assert.deepEqual(QUARTERS.map((q) => q.months), ['April - June', 'July - September', 'October - December', 'January - March']);
  });
});

describe('groupReports', () => {
  const reports = [
    report('2025-26', 'q4', 'ifrs', 'Press Release - USD', 'press-release-usd.pdf'),
    report('2025-26', 'q4', 'ind-as', 'Press Release - INR', 'press-release-inr.pdf'),
    report('2025-26', 'q4', 'ind-as', 'Standalone', 'standalone.pdf'),
    report('2025-26', 'q4', 'management-commentary', 'Archived webcast', 'webcast', 'webcast'),
    report('2026-27', 'q1', 'presentations', '', 'Q1%202026-27%20Fact%20Sheet.pdf'),
    { year: 'nope', quarter: 'q1', card: 'ifrs', href: '/x.pdf' },
    { year: '2026-27', quarter: 'q1', card: 'ifrs', href: '' },
  ];
  const docs = [
    { year: '2025-26', document: 'subsidiary-financials', href: `${DAM}/2025-26/subsidiary-financials/s.pdf` },
    { year: '2025-26', document: 'annual-report', href: `${DAM}/2025-26/annual-report/ar.pdf` },
    { year: '2025-26', document: 'annual-report', href: '/duplicate.pdf' },
  ];
  const years = groupReports(reports, docs);

  it('lists the years newest first', () => {
    assert.deepEqual(years.map((y) => y.year), ['2026-27', '2025-26']);
  });

  it('keeps every quarter, in order, and only the cards with links in the card order', () => {
    const fy26 = years[1];
    assert.deepEqual(fy26.quarters.map((q) => q.id), ['q1', 'q2', 'q3', 'q4']);
    assert.deepEqual(fy26.quarters[3].cards.map((c) => c.id), ['ind-as', 'ifrs', 'management-commentary']);
    assert.equal(fy26.quarters[0].cards.length, 0);
    assert.equal(CARDS.length, 5);
  });

  it('keeps the authored order of the links and their kinds', () => {
    const indAs = years[1].quarters[3].cards[0];
    assert.deepEqual(indAs.links.map((l) => l.label), ['Press Release - INR', 'Standalone']);
    assert.equal(years[1].quarters[3].cards[2].links[0].kind, 'webcast');
    assert.equal(indAs.links[0].kind, 'download');
  });

  it('labels a link without a label from its file name', () => {
    assert.equal(years[0].quarters[0].cards[0].links[0].label, 'Q1 2026-27 Fact Sheet');
  });

  it('skips items without a valid year, quarter, card or link', () => {
    const all = years.flatMap((y) => y.quarters.flatMap((q) => q.cards.flatMap((c) => c.links)));
    assert.equal(all.length, 5);
  });

  it('puts the year documents in their order, the first of each kind', () => {
    assert.deepEqual(years[1].documents.map((d) => d.id), ['annual-report', 'subsidiary-financials']);
    assert.match(years[1].documents[0].href, /annual-report\/ar\.pdf$/);
    assert.deepEqual(years[0].documents, []);
  });

  it('has no years without items', () => {
    assert.deepEqual(groupReports(), []);
  });
});

describe('address and selection', () => {
  const years = groupReports([
    report('2025-26', 'q1', 'ifrs', 'A', 'a.pdf'),
    report('2025-26', 'q3', 'ifrs', 'B', 'b.pdf'),
    report('2026-27', 'q1', 'ifrs', 'C', 'c.pdf'),
  ]);

  it('reads and writes the tcs.com address', () => {
    assert.deepEqual(parseHash('#year=2025-26&quarter=quarter4'), { year: '2025-26', quarter: 'q4' });
    assert.deepEqual(parseHash(''), { year: '', quarter: '' });
    assert.equal(toHash('2025-26', 'q4'), 'year=2025-26&quarter=quarter4');
  });

  it('shows the newest year and its latest quarter with documents by default', () => {
    assert.deepEqual(pickSelection(years), { year: '2026-27', quarter: 'q1' });
  });

  it('uses the authored default year', () => {
    assert.deepEqual(pickSelection(years, {}, '2025-26'), { year: '2025-26', quarter: 'q3' });
  });

  it('follows the address when its quarter has documents', () => {
    assert.deepEqual(pickSelection(years, { year: '2025-26', quarter: 'q1' }), { year: '2025-26', quarter: 'q1' });
    assert.deepEqual(pickSelection(years, { year: '2025-26', quarter: 'q2' }), { year: '2025-26', quarter: 'q3' });
    assert.deepEqual(pickSelection(years, { year: '2010-11', quarter: 'q1' }), { year: '2026-27', quarter: 'q1' });
  });

  it('knows when a quarter has documents', () => {
    assert.equal(hasReports(years[1].quarters[0]), true);
    assert.equal(hasReports(years[1].quarters[1]), false);
    assert.equal(pickSelection([]), null);
  });
});
