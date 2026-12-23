/*
 * Report List, Report Source DAM folder per tab (AEM author only, in Universal Editor): lists the
 * published PDFs below each Folder Tab's DAM folder, newest first, with the author's
 * QueryBuilder, so the editor shows the
 * tabs with them at once, and saves each folder's PDF list in its Folder Tab (the hidden field
 * folderReports; Sling POST servlet, with the author's CSRF token), so the published page, which
 * can't read the DAM, lists the same PDFs once the page is published. No Report Items are added;
 * Report Items of PDFs in a Folder Tab's folder (added by an earlier version) are deleted.
 * The page in the editor is served by AEM author, so the requests are same-origin and use the
 * author's own login: no host, credential or environment id in the code. Imported only in the
 * editor (report-list.js). Tested in test/report-list/report-list-dam.test.mjs.
 */
import { encodeFolderReports, folderOfFile, pathOf } from './report-list-data.js';

/*
 * A published asset: its last replication (to the publish tier, which Edge Delivery reads) was
 * Activate; never published or unpublished (Deactivate) assets aren't listed, so the site never
 * lists a PDF whose download isn't served
 */
export const PUBLISHED_PROPERTY = 'jcr:content/cq:lastReplicationAction';
export const PUBLISHED_VALUE = 'Activate';

/**
 * The QueryBuilder request of the published assets below the folder (subfolders too), newest
 * first (the date they were added to AEM Assets, jcr:created)
 */
export function pdfQueryUrl(folder) {
  const params = new URLSearchParams({
    path: folder,
    type: 'dam:Asset',
    property: PUBLISHED_PROPERTY,
    'property.value': PUBLISHED_VALUE,
    orderby: '@jcr:created',
    'orderby.sort': 'desc',
    'p.limit': '-1',
    'p.hits': 'full',
    // the asset, its jcr:content (cq:lastReplicationAction) and its metadata (dc:title, dc:format)
    'p.nodedepth': '2',
  });
  return `/bin/querybuilder.json?${params}`;
}

// a property of a hit's jcr:content (e.g. metadata/dc:title): nested or by its relative path
const contentOf = (hit, path) => path.split('/')
  .reduce((node, name) => node?.[name], hit?.['jcr:content']) ?? hit?.[`jcr:content/${path}`];
const metadataOf = (hit, name) => contentOf(hit, `metadata/${name}`);
const firstText = (value) => [value].flat().find((v) => typeof v === 'string' && v.trim())?.trim() || '';

/**
 * Whether a hit is published: its cq:lastReplicationAction is Activate. A hit without the
 * property in the answer is kept (the query asked for published assets only).
 */
export function isPublished(hit) {
  const action = firstText(contentOf(hit, 'cq:lastReplicationAction'));
  return !action || action === PUBLISHED_VALUE;
}

/** the time a hit was added to AEM Assets (jcr:created), NaN when unknown */
export const createdOf = (hit) => Date.parse(firstText(hit?.['jcr:created']));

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
 * The published PDFs of a QueryBuilder answer, newest first (jcr:created); PDFs with the same or
 * an unknown date keep the answer's order, after the dated ones.
 * @param {{ hits?: Object[] }} json
 * @returns {{ path: string, title: string }[]}
 */
export function pdfsOf(json) {
  const newest = (a, b) => {
    if (Number.isNaN(a.created) || Number.isNaN(b.created)) {
      return Number.isNaN(a.created) - Number.isNaN(b.created);
    }
    return b.created - a.created;
  };
  return (json?.hits || [])
    .map((hit) => ({ hit, path: hit?.['jcr:path'] || '', created: createdOf(hit) }))
    // not the page-by-page copies AEM may make of a PDF (its subassets)
    .filter(({ path }) => path && !path.includes('/subassets/'))
    .filter(({ hit, path }) => (/\.pdf$/i.test(path)
      || firstText(metadataOf(hit, 'dc:format')).toLowerCase() === 'application/pdf'))
    .filter(({ hit }) => isPublished(hit))
    .sort(newest)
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
 * What to save so the page lists the folders' PDFs: the PDF list of each Folder Tab whose saved
 * list differs, and the Report Items of PDFs in a Folder Tab's folder to delete (the tab lists
 * them already). Report Items of other files (authored by hand) are left as they are.
 * @param {{ resource: string, saved: string, folder: string, pdfs: Object[] }[]} folders
 *   read (assignPdfs); resource: the Folder Tab's AEM path; saved: its saved list
 * @param {{ resource: string, file: string }[]} items the block's Report Items
 * @returns {{ folders: { resource: string, value: string }[], remove: string[] }}
 */
export function planSync(folders, items) {
  return {
    folders: folders
      .filter(({ resource }) => resource)
      .map(({ resource, saved, pdfs }) => ({ resource, value: encodeFolderReports(pdfs), saved }))
      .filter(({ value, saved }) => value !== String(saved ?? '').trim())
      .map(({ resource, value }) => ({ resource, value })),
    remove: items
      .filter(({ resource, file }) => resource && pathOf(file) && folderOfFile(file, folders))
      .map(({ resource }) => resource),
  };
}

/**
 * Saves a plan (planSync) on AEM author, one request after another.
 * @param {{ folders: { resource: string, value: string }[], remove: string[] }} plan
 * @param {{ fetch?: Function }} [options]
 * @returns {Promise<number>} the changes made
 */
export async function applySync(plan, { fetch = window.fetch.bind(window) } = {}) {
  const form = (fields) => new URLSearchParams({ ...fields, _charset_: 'utf-8' });
  const requests = [
    ...plan.folders.map(({ resource, value }) => [resource, form({ folderReports: value })]),
    ...plan.remove.map((resource) => [resource, form({ ':operation': 'delete' })]),
  ];
  if (!requests.length) return 0;
  const tokenAnswer = await fetch('/libs/granite/csrf/token.json', { credentials: 'same-origin' });
  if (!tokenAnswer.ok) throw new FolderError('save', tokenAnswer.status);
  const { token } = await tokenAnswer.json();
  let done = 0;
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
