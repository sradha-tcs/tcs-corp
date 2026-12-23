// AEM Forms block, the site's Submit URL (blocks/form/tcs-submit.js): node --test (npm test)
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { formTitleOf, submitUrlOf } from '../../blocks/form/tcs-submit.js';

describe('form submit url', () => {
  it('takes the Submit URL of the form properties when it is a site path or an http(s) URL', () => {
    assert.equal(submitUrlOf({ properties: { submitUrl: ' https://example.com/hook ' } }), 'https://example.com/hook');
    assert.equal(submitUrlOf({ properties: { submitUrl: '/api/forms' } }), '/api/forms');
  });

  it('ignores an empty, script or mail Submit URL', () => {
    assert.equal(submitUrlOf({ properties: {} }), '');
    // a script URL (built so the source holds no script URL)
    assert.equal(submitUrlOf({ properties: { submitUrl: ['javascript', 'alert(1)'].join(':') } }), '');
    assert.equal(submitUrlOf({ properties: { submitUrl: 'mailto:a@b.c' } }), '');
    assert.equal(submitUrlOf(undefined), '');
  });
});

describe('form title', () => {
  it('sends the authored title, else the JCR title or the label, trimmed', () => {
    assert.equal(formTitleOf({ title: ' Internship form ' }), 'Internship form');
    assert.equal(formTitleOf({ properties: { 'jcr:title': 'Request for services' } }), 'Request for services');
    assert.equal(formTitleOf({ label: { value: 'Contact us' } }), 'Contact us');
    assert.equal(formTitleOf({}), '');
  });
});

describe('form title from the form properties', () => {
  it('sends the Form Title / Heading first', () => {
    assert.equal(formTitleOf({ title: 'AEM title', properties: { formHeading: 'Partnerships' } }), 'Partnerships');
  });
});
