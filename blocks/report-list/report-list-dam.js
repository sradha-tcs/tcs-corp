/*
 * Report List, Report Source DAM folder per tab: Load PDFs of a Folder Tab (AEM author only, in
 * Universal Editor). Lists the PDFs of the Folder Tab's DAM folder with the author's QueryBuilder
 * and adds a Report Item to the block for each PDF it doesn't list yet (Sling POST servlet, with
 * the author's CSRF token), so the published page lists the reports like authored ones.
 * The page in the editor is served by AEM author, so the requests are same-origin and use the
 * author's own login: no host, credential or environment id in the code. Loaded only when Load
 * PDFs is chosen (report-list.js). Tested in test/report-list/report-list-dam.test.mjs.
 */
import { ITEM_MODEL, ITEM_NAME, ITEM_RESOURCE_TYPE } from './report-list-data.js';

/** a path or URL as a decoded path, so the DAM path and its link compare equal */
export function pathOf(value) {
  const raw = String(value ?? '').trim();
  if (!raw) return '';
  try {
    return decodeURI(new URL(raw, 'https://localhost').pathname);
  } catch {
    return raw;
  }
}

/** the QueryBuilder request of the assets directly in the folder (not its subfolders), by name */
export function pdfQueryUrl(folder) {
  const params = new URLSearchParams({
    path: folder,
    'path.flat': 'true',
    type: 'dam:Asset',
    orderby: 'nodename',
    'p.limit': '-1',
    'p.hits': 'selective',
    'p.properties': 'jcr:path jcr:content/metadata/dc:title jcr:content/metadata/dc:format',
  });
  return `/bin/querybuilder.json?${params}`;
}

// a metadata property of a selective hit: nested (jcr:content.metadata) or by its relative path
const metadataOf = (hit, name) => hit?.['jcr:content']?.metadata?.[name]
  ?? hit?.[`jcr:content/metadata/${name}`];
const firstText = (value) => [value].flat().find((v) => typeof v === 'string' && v.trim())?.trim() || '';

/**
 * The report title of a PDF: its DAM Title (dc:title), else its file name without .pdf.
 * @param {string} path
 * @param {string|string[]} [title]
 */
export function reportTitleOf(path, title) {
  const authored = firstText(title);
  if (authored) return authored;
  const file = path.split('/').pop() || '';
  return file.replace(/\.pdf$/i, '');
}

/**
 * The PDFs of a QueryBuilder answer, in its order.
 * @param {{ hits?: Object[] }} json
 * @returns {{ path: string, title: string }[]}
 */
export function pdfsOf(json) {
  return (json?.hits || [])
    .map((hit) => ({ hit, path: hit?.['jcr:path'] || '' }))
    .filter(({ hit, path }) => path && (/\.pdf$/i.test(path)
      || firstText(metadataOf(hit, 'dc:format')).toLowerCase() === 'application/pdf'))
    .map(({ hit, path }) => ({ path, title: reportTitleOf(path, metadataOf(hit, 'dc:title')) }));
}

/**
 * The Report Items to add: the PDFs the block doesn't list yet (by their path), with the Folder
 * Tab's year.
 * @param {{ path: string, title: string }[]} pdfs
 * @param {string[]} listed the Report PDF paths or links of the block's Report Items
 * @param {string} year
 * @returns {{ reportName: string, financialYear: string, reportFile: string }[]}
 */
export function reportsToAdd(pdfs, listed, year) {
  const known = new Set(listed.map(pathOf).filter(Boolean));
  return pdfs.filter(({ path }) => !known.has(pathOf(path))).map(({ path, title }) => ({
    reportName: title,
    financialYear: year,
    reportFile: path,
  }));
}

/** the Sling POST form of a new Report Item (the properties Universal Editor gives one) */
export function reportItemForm(report) {
  return new URLSearchParams({
    'sling:resourceType': ITEM_RESOURCE_TYPE,
    name: ITEM_NAME,
    model: ITEM_MODEL,
    reportName: report.reportName,
    financialYear: report.financialYear,
    reportFile: report.reportFile,
    ':nameHint': 'item',
    _charset_: 'utf-8',
  });
}

/** a failed step: 'folder' (the folder couldn't be read) or 'save' (an item couldn't be added) */
export class LoadError extends Error {
  constructor(step, status, added = 0) {
    super(`Report List Load PDFs: ${step} (${status})`);
    this.step = step;
    this.status = status;
    this.added = added; // the Report Items added before the failure
  }
}

/**
 * Load PDFs: adds a Report Item for each PDF of the folder the block doesn't list yet, in the
 * folder's order, at the end of the block.
 * @param {Object} options
 *   {{ folder: string, year: string, block: string, listed: string[], fetch?: Function }}
 *   folder: the DAM folder; year: the Folder Tab's year; block: the block's AEM path;
 *   listed: the Report PDFs of the block's Report Items
 * @returns {Promise<{ found: number, added: number }>}
 */
export async function loadFolderReports({
  folder, year, block, listed, fetch = window.fetch.bind(window),
}) {
  const answer = await fetch(pdfQueryUrl(folder), { credentials: 'same-origin' });
  if (!answer.ok) throw new LoadError('folder', answer.status);
  const pdfs = pdfsOf(await answer.json());
  const reports = reportsToAdd(pdfs, listed, year);
  if (!reports.length) return { found: pdfs.length, added: 0 };

  const tokenAnswer = await fetch('/libs/granite/csrf/token.json', { credentials: 'same-origin' });
  if (!tokenAnswer.ok) throw new LoadError('save', tokenAnswer.status);
  const { token } = await tokenAnswer.json();
  let added = 0;
  // one after another, so the Report Items keep the folder's order
  // eslint-disable-next-line no-restricted-syntax
  for (const report of reports) {
    // eslint-disable-next-line no-await-in-loop
    const saved = await fetch(`${block}/*`, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'CSRF-Token': token },
      body: reportItemForm(report),
    });
    if (!saved.ok) throw new LoadError('save', saved.status, added);
    added += 1;
  }
  return { found: pdfs.length, added };
}
