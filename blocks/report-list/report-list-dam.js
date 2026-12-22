/*
 * Report List, Report Source DAM folder per tab (AEM author only, in Universal Editor): lists the
 * PDFs below each Folder Tab's DAM folder with the author's QueryBuilder, so the editor shows the
 * tabs with them at once, and keeps the block's Report Items in step with the folders (Sling POST
 * servlet, with the author's CSRF token): a Report Item is added for a new PDF, moved to the
 * Folder Tab's year, or deleted when its PDF left the folder. The published page renders those
 * Report Items (it can't read the DAM), so it matches the editor once the page is published.
 * The page in the editor is served by AEM author, so the requests are same-origin and use the
 * author's own login: no host, credential or environment id in the code. Imported only in the
 * editor (report-list.js). Tested in test/report-list/report-list-dam.test.mjs.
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

/** the QueryBuilder request of the assets below the folder (subfolders too), by path */
export function pdfQueryUrl(folder) {
  const params = new URLSearchParams({
    path: folder,
    type: 'dam:Asset',
    orderby: 'path',
    'p.limit': '-1',
    'p.hits': 'full',
    'p.nodedepth': '2', // the asset, its jcr:content and its metadata (dc:title, dc:format)
  });
  return `/bin/querybuilder.json?${params}`;
}

// a metadata property of a hit: nested (jcr:content.metadata) or by its relative path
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

/** a failed step: 'folder' (a folder couldn't be read) or 'save' (the page couldn't be updated) */
export class FolderError extends Error {
  constructor(step, status, folder = '') {
    super(`Report List DAM folder: ${step} (${status})`);
    this.step = step;
    this.status = status;
    this.folder = folder;
  }
}

/**
 * The PDFs below a DAM folder (subfolders too).
 * @param {string} folder
 * @param {Function} [fetch]
 * @returns {Promise<{ path: string, title: string }[]>}
 */
export async function listFolderPdfs(folder, fetch = window.fetch.bind(window)) {
  const answer = await fetch(pdfQueryUrl(folder), { credentials: 'same-origin' });
  if (!answer.ok) throw new FolderError('folder', answer.status, folder);
  return pdfsOf(await answer.json());
}

/** the Folder Tab a file belongs to: the one with the most specific folder holding it */
export function folderOfFile(file, folders) {
  const path = pathOf(file);
  return folders
    .filter(({ folder }) => folder && path.startsWith(`${folder}/`))
    .sort((a, b) => b.folder.length - a.folder.length)[0] || null;
}

/**
 * The PDFs of each Folder Tab: those below its folder that no more specific Folder Tab holds
 * (a Folder Tab of a subfolder takes its PDFs).
 * @param {{ year: string, folder: string, pdfs: Object[] }[]} folders
 * @returns {{ year: string, folder: string, pdfs: Object[] }[]}
 */
export function assignPdfs(folders) {
  return folders.map((tab) => ({
    ...tab,
    pdfs: (tab.pdfs || []).filter(({ path }) => folderOfFile(path, folders)?.folder === tab.folder),
  }));
}

/**
 * What to change so the Report Items match the folders. Only Report Items whose PDF is below a
 * Folder Tab's folder are managed; the others (authored by hand) are left as they are. A
 * managed Report Item keeps its title (an author may have changed it).
 * @param {{ year: string, folder: string, pdfs: Object[] }[]} folders read (assignPdfs)
 * @param {{ resource: string, file: string, year: string }[]} items the block's Report Items
 * @returns {{ add: Object[], update: { resource: string, financialYear: string }[],
 *   remove: string[] }}
 */
export function planSync(folders, items) {
  const plan = { add: [], update: [], remove: [] };
  const byPath = new Map();
  items.forEach((item) => {
    const path = pathOf(item.file);
    if (!path || !folderOfFile(path, folders)) return;
    if (byPath.has(path)) plan.remove.push(item.resource); // the same PDF listed twice
    else byPath.set(path, item);
  });
  const kept = new Set();
  folders.forEach(({ year, pdfs }) => pdfs.forEach(({ path, title }) => {
    const key = pathOf(path);
    const item = byPath.get(key);
    if (!item) {
      plan.add.push({ reportName: title, financialYear: year, reportFile: path });
      return;
    }
    kept.add(key);
    if (item.year !== year) plan.update.push({ resource: item.resource, financialYear: year });
  }));
  byPath.forEach((item, path) => {
    if (!kept.has(path)) plan.remove.push(item.resource);
  });
  return plan;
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

/**
 * Applies a plan (planSync) to the block on AEM author: adds the new Report Items at its end in
 * the folders' order, updates the years, deletes the Report Items whose PDF left the folder.
 * @param {{ add: Object[], update: Object[], remove: string[] }} plan
 * @param {{ block: string, fetch?: Function }} options block: the block's AEM path
 * @returns {Promise<number>} the changes made
 */
export async function applySync(plan, { block, fetch = window.fetch.bind(window) }) {
  const form = (fields) => new URLSearchParams({ ...fields, _charset_: 'utf-8' });
  const requests = [
    ...plan.add.map((report) => [`${block}/*`, reportItemForm(report)]),
    ...plan.update.map(({ resource, financialYear }) => [resource, form({ financialYear })]),
    ...plan.remove.map((resource) => [resource, form({ ':operation': 'delete' })]),
  ];
  if (!requests.length) return 0;
  const tokenAnswer = await fetch('/libs/granite/csrf/token.json', { credentials: 'same-origin' });
  if (!tokenAnswer.ok) throw new FolderError('save', tokenAnswer.status);
  const { token } = await tokenAnswer.json();
  let done = 0;
  // one after another, so the new Report Items keep the folders' order
  // eslint-disable-next-line no-restricted-syntax
  for (const [url, body] of requests) {
    // eslint-disable-next-line no-await-in-loop
    const saved = await fetch(url, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'CSRF-Token': token },
      body,
    });
    if (!saved.ok) throw new FolderError('save', saved.status);
    done += 1;
  }
  return done;
}
