/* Unit tests of the Report List DAM folder per tab (Load PDFs): node --test */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  FOLDER_FIELDS, FOLDER_MODEL, ITEM_MODEL, ITEM_NAME, ITEM_RESOURCE_TYPE, SOURCE_FOLDER_CLASS,
  damFolderOf, resourcePathOf,
} from '../../blocks/report-list/report-list-data.js';
import {
  FolderError, applySync, assignPdfs, folderOfFile, listFolderPdfs, pathOf, pdfQueryUrl, pdfsOf,
  planSync, reportItemForm, reportTitleOf,
} from '../../blocks/report-list/report-list-dam.js';

const FOLDER = '/content/dam/tcs-corp/investors/compliance/2025-26';

describe('Report List DAM Folder', () => {
  it('is a /content/dam path without a file extension, its trailing slash dropped', () => {
    assert.equal(damFolderOf(` ${FOLDER}/ `), FOLDER);
    assert.equal(damFolderOf('/content/dam/reports/fy2025.26'), '/content/dam/reports/fy2025.26');
  });
  it('is read from what an author may paste: an AEM Assets address, encoded, with spaces', () => {
    assert.equal(damFolderOf(`https://author.example/assets.html${FOLDER}`), FOLDER);
    assert.equal(damFolderOf(`https://author.example/ui#/aem/assets.html${FOLDER}/?appId=x`), FOLDER);
    assert.equal(damFolderOf(`https://experience.example/#/aem/assets/browse?path=${encodeURIComponent(FOLDER)}&view=list`), FOLDER);
    assert.equal(damFolderOf('/content/dam/tcs-corp/Investor%20Relations/2017-18'), '/content/dam/tcs-corp/Investor Relations/2017-18');
    assert.equal(damFolderOf(' /content/dam/tcs-corp/Investor Relations/2018-19/ '), '/content/dam/tcs-corp/Investor Relations/2018-19');
  });
  it('is empty for a file, a page or nothing', () => {
    assert.equal(damFolderOf(`${FOLDER}/report.pdf`), '');
    assert.equal(damFolderOf('/content/tcs-corp/us/en'), '');
    assert.equal(damFolderOf('tcs-corp/2017-18'), '');
    assert.equal(damFolderOf('/content/dam/'), '');
    assert.equal(damFolderOf(undefined), '');
  });
  it('gives the block its AEM path from its editor resource', () => {
    assert.equal(resourcePathOf('urn:aemconnection:/content/site/page/jcr:content/root/section/block'), '/content/site/page/jcr:content/root/section/block');
  });
});

describe('Report List folder PDFs', () => {
  it('are asked for below the folder (subfolders too), by path, all of them, with their metadata', () => {
    const url = new URL(pdfQueryUrl(FOLDER), 'https://author.example');
    assert.equal(url.pathname, '/bin/querybuilder.json');
    assert.equal(url.searchParams.get('path'), FOLDER);
    assert.equal(url.searchParams.get('path.flat'), null);
    assert.equal(url.searchParams.get('p.hits'), 'full');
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

describe('Report List Folder Tabs of the PDFs', () => {
  const tabs = [
    { year: '2025-26', folder: FOLDER },
    { year: 'Q1', folder: `${FOLDER}/q1` },
  ];
  it('give a PDF to the most specific folder holding it', () => {
    assert.equal(folderOfFile(`${FOLDER}/q1/a.pdf`, tabs).year, 'Q1');
    assert.equal(folderOfFile(`${FOLDER}/b.pdf`, tabs).year, '2025-26');
    assert.equal(folderOfFile(`${FOLDER}-old/c.pdf`, tabs), null);
    assert.equal(folderOfFile('/content/dam/other/d.pdf', tabs), null);
  });
  it('list each PDF under one Folder Tab only', () => {
    const pdfs = [{ path: `${FOLDER}/b.pdf` }, { path: `${FOLDER}/q1/a.pdf` }];
    const assigned = assignPdfs([{ ...tabs[0], pdfs }, { ...tabs[1], pdfs: [pdfs[1]] }]);
    assert.deepEqual(assigned.map(({ pdfs: list }) => list.map(({ path }) => path)), [[`${FOLDER}/b.pdf`], [`${FOLDER}/q1/a.pdf`]]);
  });
  it('compare paths decoded', () => {
    assert.equal(pathOf(`${FOLDER}/b%20c.pdf`), `${FOLDER}/b c.pdf`);
    assert.equal(pathOf(''), '');
  });
});

describe('Report List Report Items in step with the folders', () => {
  const folders = [{
    year: '2025-26',
    folder: FOLDER,
    pdfs: [{ path: `${FOLDER}/a.pdf`, title: 'A' }, { path: `${FOLDER}/b c.pdf`, title: 'B' }, { path: `${FOLDER}/new.pdf`, title: 'New' }],
  }];
  const item = (resource, file, year = '2025-26') => ({ resource, file, year });
  it('add the new PDFs in the folder order, keep the listed ones, delete those that left', () => {
    const plan = planSync(folders, [
      item('/p/i1', `${FOLDER}/a.pdf`),
      item('/p/i2', `https://author.example${FOLDER}/b%20c.pdf`),
      item('/p/i3', `${FOLDER}/gone.pdf`),
    ]);
    assert.deepEqual(plan.add, [{ reportName: 'New', financialYear: '2025-26', reportFile: `${FOLDER}/new.pdf` }]);
    assert.deepEqual(plan.update, []);
    assert.deepEqual(plan.remove, ['/p/i3']);
  });
  it('move a listed PDF to its Folder Tab year', () => {
    const plan = planSync(folders, [item('/p/i1', `${FOLDER}/a.pdf`, '2024-25')]);
    assert.deepEqual(plan.update, [{ resource: '/p/i1', financialYear: '2025-26' }]);
  });
  it('leave Report Items of other files (authored by hand) as they are', () => {
    const plan = planSync(folders, [item('/p/x', '/content/dam/other/x.pdf', 'Archive'), item('/p/y', '')]);
    assert.deepEqual(plan.remove, []);
    assert.deepEqual(plan.update, []);
  });
  it('delete a second Report Item of the same PDF', () => {
    const plan = planSync(folders, [item('/p/i1', `${FOLDER}/a.pdf`), item('/p/i9', `${FOLDER}/a.pdf`)]);
    assert.deepEqual(plan.remove, ['/p/i9']);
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

describe('Report List DAM folder requests', () => {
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

  it('list the PDFs of a folder with the author session', async () => {
    const { fetch, calls } = author({ query: json({ hits: [{ 'jcr:path': `${FOLDER}/a.pdf` }, { 'jcr:path': `${FOLDER}/x.png` }] }) });
    assert.deepEqual(await listFolderPdfs(FOLDER, fetch), [{ path: `${FOLDER}/a.pdf`, title: 'a' }]);
    assert.equal(calls[0].credentials, 'same-origin');
  });
  it('fail as folder when a folder cannot be read', async () => {
    const { fetch } = author({ query: json({}, 403) });
    await assert.rejects(listFolderPdfs(FOLDER, fetch), (error) => error instanceof FolderError
      && error.step === 'folder' && error.status === 403 && error.folder === FOLDER);
  });
  it('add, update and delete Report Items one after another with the CSRF token', async () => {
    const { fetch, calls } = author({});
    const done = await applySync({
      add: [{ reportName: 'N', financialYear: '2025-26', reportFile: `${FOLDER}/n.pdf` }],
      update: [{ resource: `${BLOCK}/item_1`, financialYear: '2025-26' }],
      remove: [`${BLOCK}/item_2`],
    }, { block: BLOCK, fetch });
    assert.equal(done, 3);
    const posts = calls.filter(({ method }) => method === 'POST');
    assert.deepEqual(posts.map(({ url }) => url), [`${BLOCK}/*`, `${BLOCK}/item_1`, `${BLOCK}/item_2`]);
    assert.equal(posts[0].body.get('reportFile'), `${FOLDER}/n.pdf`);
    assert.equal(posts[1].body.get('financialYear'), '2025-26');
    assert.equal(posts[2].body.get(':operation'), 'delete');
    assert.ok(posts.every(({ headers, credentials }) => headers['CSRF-Token'] === 'csrf-1' && credentials === 'same-origin'));
  });
  it('make no request when nothing changes', async () => {
    const { fetch, calls } = author({});
    assert.equal(await applySync({ add: [], update: [], remove: [] }, { block: BLOCK, fetch }), 0);
    assert.equal(calls.length, 0);
  });
  it('fail as save when the page cannot be updated', async () => {
    const { fetch } = author({ saves: [json({}, 500)] });
    await assert.rejects(
      applySync({ add: [], update: [], remove: [`${BLOCK}/item_2`] }, { block: BLOCK, fetch }),
      (error) => error.step === 'save' && error.status === 500,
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
