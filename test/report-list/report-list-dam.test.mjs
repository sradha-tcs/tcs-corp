/* Unit tests of the Report List DAM folder per tab (Load PDFs): node --test */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  FOLDER_FIELDS, FOLDER_MODEL, SOURCE_FOLDER_CLASS,
  damFolderOf, decodeFolderReports, encodeFolderReports, folderOfFile, pathOf, resourcePathOf,
} from '../../blocks/report-list/report-list-data.js';
import {
  FolderError, applySync, assignPdfs, createdOf, isPublished, listFolderPdfs, pdfQueryUrl, pdfsOf,
  planSync, reportTitleOf,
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
  it('are asked for below the folder (subfolders too), published only, newest first, all of them, with their metadata', () => {
    const url = new URL(pdfQueryUrl(FOLDER), 'https://author.example');
    assert.equal(url.pathname, '/bin/querybuilder.json');
    assert.equal(url.searchParams.get('path'), FOLDER);
    assert.equal(url.searchParams.get('path.flat'), null);
    assert.equal(url.searchParams.get('p.hits'), 'full');
    assert.equal(url.searchParams.get('type'), 'dam:Asset');
    assert.equal(url.searchParams.get('p.limit'), '-1');
    assert.equal(url.searchParams.get('property'), 'jcr:content/cq:lastReplicationAction');
    assert.equal(url.searchParams.get('property.value'), 'Activate');
    assert.equal(url.searchParams.get('orderby'), '@jcr:created');
    assert.equal(url.searchParams.get('orderby.sort'), 'desc');
  });
  it('are only the published PDFs: never published or unpublished ones are left out', () => {
    const pdfs = pdfsOf({
      hits: [
        { 'jcr:path': `${FOLDER}/live.pdf`, 'jcr:content': { 'cq:lastReplicationAction': 'Activate' } },
        { 'jcr:path': `${FOLDER}/withdrawn.pdf`, 'jcr:content': { 'cq:lastReplicationAction': 'Deactivate' } },
        { 'jcr:path': `${FOLDER}/deleted.pdf`, 'jcr:content/cq:lastReplicationAction': 'Delete' },
        { 'jcr:path': `${FOLDER}/flat.pdf`, 'jcr:content/cq:lastReplicationAction': 'Activate' },
      ],
    });
    assert.deepEqual(pdfs.map(({ path }) => path), [`${FOLDER}/live.pdf`, `${FOLDER}/flat.pdf`]);
    assert.ok(isPublished({ 'jcr:content': { 'cq:lastReplicationAction': 'Activate' } }));
    assert.ok(!isPublished({ 'jcr:content': { 'cq:lastReplicationAction': 'Deactivate' } }));
  });
  it('are listed newest first by the date they were added, undated ones last in the answer order', () => {
    const pdfs = pdfsOf({
      hits: [
        { 'jcr:path': `${FOLDER}/undated-1.pdf` },
        { 'jcr:path': `${FOLDER}/q1.pdf`, 'jcr:created': 'Mon Apr 14 2025 10:00:00 GMT+0530' },
        { 'jcr:path': `${FOLDER}/q3.pdf`, 'jcr:created': '2025-10-14T10:00:00.000+05:30' },
        { 'jcr:path': `${FOLDER}/undated-2.pdf`, 'jcr:created': 'not a date' },
        { 'jcr:path': `${FOLDER}/q2.pdf`, 'jcr:created': '2025-07-14T10:00:00.000+05:30' },
      ],
    });
    assert.deepEqual(pdfs.map(({ path }) => path.split('/').pop()), ['q3.pdf', 'q2.pdf', 'q1.pdf', 'undated-1.pdf', 'undated-2.pdf']);
    assert.ok(Number.isNaN(createdOf({})));
  });
  it('are the PDF hits, titled by their DAM Title, else their file name', () => {
    const pdfs = pdfsOf({
      hits: [
        { 'jcr:path': `${FOLDER}/q1-audit.pdf`, 'jcr:content': { metadata: { 'dc:title': 'Q1 Audit Report', 'dc:format': 'application/pdf' } } },
        { 'jcr:path': `${FOLDER}/logo.png`, 'jcr:content': { metadata: { 'dc:format': 'image/png' } } },
        { 'jcr:path': `${FOLDER}/Annual%20Return`, 'jcr:content/metadata/dc:format': 'application/pdf' },
        { 'jcr:path': `${FOLDER}/q2-audit.PDF`, 'jcr:content': { metadata: { 'dc:title': ['', ' Q2 Audit '] } } },
        { 'jcr:path': `${FOLDER}/q2-audit.PDF/subassets/page1.pdf` },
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

describe('Report List saved PDF lists', () => {
  const pdfs = [{ path: `${FOLDER}/a.pdf`, title: 'A' }, { path: `${FOLDER}/q1/b c.pdf`, title: 'B' }];
  it('are saved as JSON and read back in order', () => {
    assert.deepEqual(decodeFolderReports(encodeFolderReports(pdfs)), pdfs);
  });
  it('are empty when not saved yet or not a list', () => {
    assert.deepEqual(decodeFolderReports(''), []);
    assert.deepEqual(decodeFolderReports('not json'), []);
    assert.deepEqual(decodeFolderReports('{"a":1}'), []);
  });
  it('skip entries that are not paths and title untitled ones by their file name', () => {
    assert.deepEqual(decodeFolderReports(`[["javascript:x","X"],[1,"Y"],["${FOLDER}/c.pdf",""]]`), [{ path: `${FOLDER}/c.pdf`, title: 'c' }]);
  });
});

describe('Report List page saves of the folders', () => {
  const folders = [{
    resource: '/p/folder1', year: '2025-26', folder: FOLDER, saved: '', pdfs: [{ path: `${FOLDER}/a.pdf`, title: 'A' }],
  }, {
    resource: '/p/folder2', year: '2024-25', folder: `${FOLDER}-b`, saved: encodeFolderReports([{ path: `${FOLDER}-b/x.pdf`, title: 'X' }]), pdfs: [{ path: `${FOLDER}-b/x.pdf`, title: 'X' }],
  }];
  it('save the PDF list of each Folder Tab whose saved list differs, add no Report Items', () => {
    const plan = planSync(folders, []);
    assert.deepEqual(plan.folders, [{ resource: '/p/folder1', value: encodeFolderReports(folders[0].pdfs) }]);
    assert.deepEqual(plan.remove, []);
    assert.equal(plan.add, undefined);
  });
  it('delete the Report Items of the folders PDFs, keep those of other files', () => {
    const plan = planSync(folders, [
      { resource: '/p/i1', file: `${FOLDER}/a.pdf` },
      { resource: '/p/i2', file: `https://author.example${FOLDER}-b/x.pdf` },
      { resource: '/p/i3', file: '/content/dam/other/y.pdf' },
      { resource: '/p/i4', file: '' },
    ]);
    assert.deepEqual(plan.remove, ['/p/i1', '/p/i2']);
  });
  it('save nothing when the lists are saved already', () => {
    const plan = planSync([{ ...folders[1] }], []);
    assert.deepEqual(plan, { folders: [], remove: [] });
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
  });
  it('list each PDF under one Folder Tab only', () => {
    const pdfs = [{ path: `${FOLDER}/b.pdf` }, { path: `${FOLDER}/q1/a.pdf` }];
    const assigned = assignPdfs([{ ...tabs[0], pdfs }, { ...tabs[1], pdfs: [pdfs[1]] }]);
    assert.deepEqual(assigned.map(({ pdfs: list }) => list.map(({ path }) => path)), [[`${FOLDER}/b.pdf`], [`${FOLDER}/q1/a.pdf`]]);
  });
  it('compare paths decoded', () => {
    assert.equal(pathOf(`${FOLDER}/b%20c.pdf`), `${FOLDER}/b c.pdf`);
  });
});

describe('Report List DAM folder requests', () => {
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
  it('save the lists on the Folder Tabs and delete Report Items, with the CSRF token', async () => {
    const { fetch, calls } = author({});
    const done = await applySync({
      folders: [{ resource: '/p/folder1', value: '[["/content/dam/a/x.pdf","X"]]' }],
      remove: ['/p/item1'],
    }, { fetch });
    assert.equal(done, 2);
    const posts = calls.filter(({ method }) => method === 'POST');
    assert.deepEqual(posts.map(({ url }) => url), ['/p/folder1', '/p/item1']);
    assert.equal(posts[0].body.get('folderReports'), '[["/content/dam/a/x.pdf","X"]]');
    assert.equal(posts[1].body.get(':operation'), 'delete');
    assert.ok(posts.every(({ headers, credentials }) => headers['CSRF-Token'] === 'csrf-1' && credentials === 'same-origin'));
  });
  it('make no request when nothing changes', async () => {
    const { fetch, calls } = author({});
    assert.equal(await applySync({ folders: [], remove: [] }, { fetch }), 0);
    assert.equal(calls.length, 0);
  });
  it('fail as save when the page cannot be updated', async () => {
    const { fetch } = author({ saves: [json({}, 500)] });
    await assert.rejects(
      applySync({ folders: [], remove: ['/p/item2'] }, { fetch }),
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
  it('reads every Folder Tab field, after its dialog tab; year and folder mandatory, the PDF list hidden', () => {
    const folder = fields(FOLDER_MODEL);
    assert.equal(folder[0].component, 'tab');
    assert.deepEqual(folder.slice(1).map(({ name }) => name), FOLDER_FIELDS);
    const byName = Object.fromEntries(folder.map((f) => [f.name, f]));
    assert.ok(byName.folderYear.required && byName.folderPath.required);
    assert.ok(byName.folderReports.condition, 'the PDF list is hidden in the dialog');
    assert.ok(!byName.folderReports.required);
  });
  it('lets the Report List hold Folder Tabs', () => {
    const folder = model.definitions.find(({ id }) => id === FOLDER_MODEL).plugins.xwalk.page.template;
    assert.equal(folder.model, FOLDER_MODEL);
    assert.ok(model.filters[0].components.includes(FOLDER_MODEL));
  });
});
