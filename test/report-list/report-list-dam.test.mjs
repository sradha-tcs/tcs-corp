/* Unit tests of the Report List DAM folder per tab (Load PDFs): node --test */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  FOLDER_FIELDS, FOLDER_MODEL, ITEM_MODEL, ITEM_NAME, ITEM_RESOURCE_TYPE, SOURCE_FOLDER_CLASS,
  damFolderOf, resourcePathOf,
} from '../../blocks/report-list/report-list-data.js';
import {
  LoadError, loadFolderReports, pathOf, pdfQueryUrl, pdfsOf, reportItemForm, reportTitleOf,
  reportsToAdd,
} from '../../blocks/report-list/report-list-dam.js';

const FOLDER = '/content/dam/tcs-corp/investors/compliance/2025-26';

describe('Report List DAM Folder', () => {
  it('is a /content/dam path without a file extension, its trailing slash dropped', () => {
    assert.equal(damFolderOf(` ${FOLDER}/ `), FOLDER);
    assert.equal(damFolderOf('/content/dam/reports/fy2025.26'), '/content/dam/reports/fy2025.26');
  });
  it('is empty for a file, a page, a URL or nothing', () => {
    assert.equal(damFolderOf(`${FOLDER}/report.pdf`), '');
    assert.equal(damFolderOf('/content/tcs-corp/us/en'), '');
    assert.equal(damFolderOf('https://example.com/content/dam/a'), '');
    assert.equal(damFolderOf('/content/dam/'), '');
    assert.equal(damFolderOf(undefined), '');
  });
  it('gives the block its AEM path from its editor resource', () => {
    assert.equal(resourcePathOf('urn:aemconnection:/content/site/page/jcr:content/root/section/block'), '/content/site/page/jcr:content/root/section/block');
  });
});

describe('Report List folder PDFs', () => {
  it('are asked for directly in the folder (no subfolders), by name, all of them', () => {
    const url = new URL(pdfQueryUrl(FOLDER), 'https://author.example');
    assert.equal(url.pathname, '/bin/querybuilder.json');
    assert.equal(url.searchParams.get('path'), FOLDER);
    assert.equal(url.searchParams.get('path.flat'), 'true');
    assert.equal(url.searchParams.get('type'), 'dam:Asset');
    assert.equal(url.searchParams.get('p.limit'), '-1');
  });
  it('are the PDF hits, titled by their DAM Title, else their file name', () => {
    const pdfs = pdfsOf({
      hits: [
        { 'jcr:path': `${FOLDER}/q1-audit.pdf`, 'jcr:content': { metadata: { 'dc:title': 'Q1 Audit Report', 'dc:format': 'application/pdf' } } },
        { 'jcr:path': `${FOLDER}/logo.png`, 'jcr:content': { metadata: { 'dc:format': 'image/png' } } },
        { 'jcr:path': `${FOLDER}/Annual%20Return`, 'jcr:content/metadata/dc:format': 'application/pdf' },
        { 'jcr:path': `${FOLDER}/q2-audit.PDF`, 'jcr:content': { metadata: { 'dc:title': ['', ' Q2 Audit '] } } },
        {},
      ],
    });
    assert.deepEqual(pdfs, [
      { path: `${FOLDER}/q1-audit.pdf`, title: 'Q1 Audit Report' },
      { path: `${FOLDER}/Annual%20Return`, title: 'Annual%20Return' },
      { path: `${FOLDER}/q2-audit.PDF`, title: 'Q2 Audit' },
    ]);
  });
  it('are none for an empty answer', () => {
    assert.deepEqual(pdfsOf({}), []);
    assert.deepEqual(pdfsOf(null), []);
  });
  it('take the file name without .pdf when they have no DAM Title', () => {
    assert.equal(reportTitleOf(`${FOLDER}/Share Capital Audit.pdf`), 'Share Capital Audit');
  });
});

describe('Report List Load PDFs Report Items', () => {
  const pdfs = [
    { path: `${FOLDER}/a.pdf`, title: 'A' },
    { path: `${FOLDER}/b c.pdf`, title: 'B' },
    { path: `${FOLDER}/d.pdf`, title: 'D' },
  ];
  it('are the PDFs not listed yet (by path or link), with the Folder Tab year', () => {
    const listed = [`${FOLDER}/a.pdf`, `https://author.example${FOLDER}/b%20c.pdf`, ''];
    assert.deepEqual(reportsToAdd(pdfs, listed, '2025-26'), [
      { reportName: 'D', financialYear: '2025-26', reportFile: `${FOLDER}/d.pdf` },
    ]);
  });
  it('compare paths decoded', () => {
    assert.equal(pathOf(`${FOLDER}/b%20c.pdf`), `${FOLDER}/b c.pdf`);
    assert.equal(pathOf(''), '');
  });
  it('are saved with the properties Universal Editor gives a new Report Item', () => {
    const form = reportItemForm({ reportName: 'D', financialYear: '2025-26', reportFile: `${FOLDER}/d.pdf` });
    assert.equal(form.get('sling:resourceType'), ITEM_RESOURCE_TYPE);
    assert.equal(form.get('name'), ITEM_NAME);
    assert.equal(form.get('model'), ITEM_MODEL);
    assert.deepEqual(
      [form.get('reportName'), form.get('financialYear'), form.get('reportFile')],
      ['D', '2025-26', `${FOLDER}/d.pdf`],
    );
  });
});

describe('Report List Load PDFs requests', () => {
  const BLOCK = '/content/site/page/jcr:content/root/section/report_list';
  const json = (body, status = 200) => ({ ok: status < 400, status, json: async () => body });
  const author = (answers) => {
    const calls = [];
    const fetch = async (url, options = {}) => {
      calls.push({ url, ...options });
      if (url.startsWith('/bin/querybuilder.json')) return answers.query;
      if (url === '/libs/granite/csrf/token.json') return answers.token ?? json({ token: 'csrf-1' });
      return (answers.saves ?? []).shift() ?? json({});
    };
    return { fetch, calls };
  };
  const hits = { hits: [{ 'jcr:path': `${FOLDER}/a.pdf` }, { 'jcr:path': `${FOLDER}/b.pdf` }] };

  it('add a Report Item per new PDF at the end of the block, in the folder order, with the CSRF token', async () => {
    const { fetch, calls } = author({ query: json(hits) });
    const result = await loadFolderReports({
      folder: FOLDER, year: '2025-26', block: BLOCK, listed: [], fetch,
    });
    assert.deepEqual(result, { found: 2, added: 2 });
    const posts = calls.filter(({ method }) => method === 'POST');
    assert.deepEqual(posts.map(({ url }) => url), [`${BLOCK}/*`, `${BLOCK}/*`]);
    assert.deepEqual(posts.map(({ body }) => body.get('reportFile')), [`${FOLDER}/a.pdf`, `${FOLDER}/b.pdf`]);
    assert.ok(posts.every(({ headers, credentials }) => headers['CSRF-Token'] === 'csrf-1' && credentials === 'same-origin'));
  });
  it('add nothing and ask for no token when every PDF is listed', async () => {
    const { fetch, calls } = author({ query: json(hits) });
    const result = await loadFolderReports({
      folder: FOLDER, year: '2025-26', block: BLOCK, listed: [`${FOLDER}/a.pdf`, `${FOLDER}/b.pdf`], fetch,
    });
    assert.deepEqual(result, { found: 2, added: 0 });
    assert.equal(calls.length, 1);
  });
  it('fail as folder when the folder cannot be read', async () => {
    const { fetch } = author({ query: json({}, 403) });
    await assert.rejects(
      loadFolderReports({
        folder: FOLDER, year: '2025-26', block: BLOCK, listed: [], fetch,
      }),
      (error) => error instanceof LoadError && error.step === 'folder' && error.status === 403,
    );
  });
  it('fail as save with the items added so far when a save fails', async () => {
    const { fetch } = author({ query: json(hits), saves: [json({}), json({}, 500)] });
    await assert.rejects(
      loadFolderReports({
        folder: FOLDER, year: '2025-26', block: BLOCK, listed: [], fetch,
      }),
      (error) => error.step === 'save' && error.status === 500 && error.added === 1,
    );
  });
});

describe('Report List DAM folder per tab and _report-list.json', () => {
  const model = JSON.parse(readFileSync(new URL('../../blocks/report-list/_report-list.json', import.meta.url), 'utf8'));
  const fields = (id) => model.models.find((m) => m.id === id).fields;

  it('offers Report Source Individual PDFs (no class, the default) and DAM folder per tab', () => {
    const source = fields('report-list').find(({ name }) => name === 'classes_reportsource');
    assert.equal(source.value, '');
    assert.deepEqual(source.options.map(({ value }) => value), ['', SOURCE_FOLDER_CLASS]);
  });
  it('reads every Folder Tab field, after its dialog tab, all mandatory', () => {
    const folder = fields(FOLDER_MODEL);
    assert.equal(folder[0].component, 'tab');
    assert.deepEqual(folder.slice(1).map(({ name }) => name), FOLDER_FIELDS);
    assert.ok(folder.slice(1).every(({ required }) => required === true));
  });
  it('saves Report Items with the Report Item template of the JSON', () => {
    const item = model.definitions.find(({ id }) => id === ITEM_MODEL).plugins.xwalk.page;
    assert.equal(item.resourceType, ITEM_RESOURCE_TYPE);
    assert.equal(item.template.name, ITEM_NAME);
    assert.equal(item.template.model, ITEM_MODEL);
  });
  it('lets the Report List hold Folder Tabs', () => {
    const folder = model.definitions.find(({ id }) => id === FOLDER_MODEL).plugins.xwalk.page.template;
    assert.equal(folder.model, FOLDER_MODEL);
    assert.ok(model.filters[0].components.includes(FOLDER_MODEL));
  });
});
