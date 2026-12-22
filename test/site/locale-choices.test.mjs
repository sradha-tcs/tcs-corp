// The locale sites a country or region selector offers (utils/site.js localeChoices): node --test
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { LOCALES, localeChoices } from '../../utils/site.js';

describe('localeChoices', () => {
  it('lists every locale once, in the LOCALES order', () => {
    const choices = localeChoices('/de-de/about');
    assert.deepEqual(choices.map(({ code }) => code), LOCALES.map(({ code }) => code));
  });
  it('links each locale to its Home page (its published root as a folder)', () => {
    const choices = localeChoices('/en/');
    assert.equal(choices.find(({ code }) => code === 'en').href, '/en/');
    assert.equal(choices.find(({ code }) => code === 'ja-jp').href, '/ja-jp/');
  });
  it('marks the current page\'s locale only', () => {
    const current = localeChoices('/fr-ca/services/cloud').filter((choice) => choice.current);
    assert.deepEqual(current.map(({ code, country }) => [code, country]), [['fr-ca', 'ca']]);
  });
  it('is the default locale below a review root', () => {
    const current = localeChoices('/language-master/en/careers').find((choice) => choice.current);
    assert.equal(current.code, 'en');
  });
  it('links the AEM Home pages on author', () => {
    const choices = localeChoices('/content/tcs-corp/de/de-de/about.html');
    assert.equal(choices.find(({ code }) => code === 'de-de').current, true);
    assert.equal(choices.find(({ code }) => code === 'fr-fr').href, '/content/tcs-corp/fr/fr-fr.html');
  });
});
