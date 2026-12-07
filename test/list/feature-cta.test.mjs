/*
 * The feature card's call to action (First card as feature, List and Cards): its one link, from
 * the card's Call to action label, Link and CTA style (utils/card-list-config.js featureCta)
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { featureCta, showsCta } from '../../utils/card-list-config.js';

const display = { linkItems: true, showCta: true };
const card = { url: '/en/insights/future-of-health', ctaLabel: 'Read more' };

describe('feature card call to action (featureCta)', () => {
  it('the Call to action label, linked to the card, Secondary by default', () => {
    assert.deepEqual(featureCta(card, display), { label: 'Read more', type: 'secondary' });
  });
  it('the List Item\'s CTA style wins', () => {
    ['primary', 'secondary', 'tertiary'].forEach((type) => {
      assert.equal(featureCta({ ...card, ctaStyle: type }, display).type, type);
    });
    // As the card style (empty) or an unknown value: Secondary
    assert.equal(featureCta({ ...card, ctaStyle: '' }, display).type, 'secondary');
    assert.equal(featureCta({ ...card, ctaStyle: 'ghost' }, display).type, 'secondary');
  });
  it('no label: no call to action (the feature card then has no link)', () => {
    assert.equal(featureCta({ ...card, ctaLabel: '' }, display), null);
    assert.equal(featureCta({ ...card, ctaLabel: '   ' }, display), null);
    assert.equal(featureCta({ url: card.url }, display), null);
  });
  it('no link, or the list\'s links off: no call to action', () => {
    assert.equal(featureCta({ ...card, url: '' }, display), null);
    assert.equal(featureCta(card, { ...display, linkItems: false }), null);
  });
  it('the List Item\'s Show Action Label off hides it', () => {
    const own = { showActionLabel: false };
    assert.equal(featureCta(card, { ...display, showCta: showsCta(display, own) }), null);
    assert.ok(featureCta(card, { ...display, showCta: showsCta(display, { showActionLabel: true }) }));
  });
});
