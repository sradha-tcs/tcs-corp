// AEM Forms block, the Button's Link and Button style (blocks/form/tcs-buttons.js): node --test
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { buttonHref, buttonStyleOf } from '../../blocks/form/tcs-buttons.js';

describe('form button style', () => {
  it('reads Primary, Secondary, Tertiary and Outline, Default for anything else', () => {
    assert.equal(buttonStyleOf('primary'), 'primary');
    assert.equal(buttonStyleOf(' Outline '), 'outline');
    assert.equal(buttonStyleOf(''), '');
    assert.equal(buttonStyleOf('link'), '');
    assert.equal(buttonStyleOf(undefined), '');
  });
});

describe('form button link', () => {
  it('links an AEM page at its published path, with .html on the author', () => {
    assert.equal(buttonHref('/content/tcs-corp/us/en/about', false), '/en/about');
    assert.equal(buttonHref('/content/tcs-corp/us/en/about', true), '/content/tcs-corp/us/en/about.html');
    assert.equal(buttonHref('/content/tcs-corp/us/en/about.html#team', true), '/content/tcs-corp/us/en/about.html#team');
  });

  it('keeps URLs and DAM files as authored', () => {
    assert.equal(buttonHref('https://www.tcs.com/', false), 'https://www.tcs.com/');
    assert.equal(buttonHref('/content/dam/tcs/brochure.pdf', false), '/content/dam/tcs/brochure.pdf');
  });

  it('has no link for an empty or unsafe value', () => {
    assert.equal(buttonHref('', false), '');
    // a script URL, built so that it isn't one in this file
    assert.equal(buttonHref(['javascript', 'alert(1)'].join(':'), false), '');
  });
});
