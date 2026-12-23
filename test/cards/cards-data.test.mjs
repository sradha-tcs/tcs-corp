// Cards data and the shared card list settings: node --test (npm test)
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  CARD_LAYOUT, CARD_LAYOUT_BEFORE_CTAS, buildManualCards, ctasOf, itemToCard,
} from '../../blocks/cards/cards-data.js';
import {
  contentTypeLabel, kindOf, normalizePresentation, showsCta, toSafeId, withStyleClasses,
} from '../../utils/card-list-config.js';
import { formatDate } from '../../utils/dates.js';
import modelLayout from '../model-layout.mjs';

const config = (raw = {}) => normalizePresentation(raw, { idPrefix: 'cards' });
const context = { id: 'cards-1', index: 0, origin: 'https://www.tcs.com' };
// an unsafe link (a variable: the lint flags script URLs written as literals)
const UNSAFE = ['java', 'script:alert(1)'].join('');
// a rich text cell as the block reads it (only its text matters here)
const body = (value) => ({ textContent: value });

describe('card items', () => {
  it('are read in the order of the card model, with its dialog tabs', () => {
    assert.deepEqual(CARD_LAYOUT, modelLayout('blocks/cards/_cards.json', 'card'));
  });
  it('maps the authored fields', () => {
    const card = itemToCard({
      href: '/en/insights/agentic-bank',
      title: ' The agentic bank ',
      body: body('Banking is\n entering a new era.'),
      image: '/en/media/bank.jpg',
      imageAlt: 'A bank',
      eyebrow: 'Perspective',
      subtitle: 'Revenue',
      tags: ['tcs:topic/ai'],
      date: '2026-09-04T00:00:00.000Z',
      contentType: 'Article',
      readingTime: '6',
      ctaLabel: 'Read more',
      kind: 'Panel',
      theme: 'brand',
      analyticsLabel: 'Bank card',
      accessibilityLabel: 'Read about the agentic bank',
    }, config(), context);
    assert.equal(card.id, 'cards-1-item-1');
    assert.equal(card.title, 'The agentic bank');
    assert.equal(card.description, 'Banking is entering a new era.');
    assert.equal(card.url, '/en/insights/agentic-bank');
    assert.equal(card.sourcePath, '/en/insights/agentic-bank');
    assert.equal(card.dateISO, '2026-09-04');
    assert.equal(card.date, '04 Sep 26');
    assert.equal(card.kind, 'panel');
    assert.equal(card.theme, 'brand');
    assert.deepEqual(card.tagIds, ['tcs:topic/ai']);
    assert.equal(card.external, false);
    assert.equal(card.openInNewTab, false);
  });

  it('formats the date in the block format', () => {
    const card = itemToCard({ title: 'A', date: '2026-09-04' }, config({ dateformat: 'mmm-d-yyyy' }), context);
    assert.equal(card.date, 'Sep 4, 2026');
    assert.equal(itemToCard({ title: 'A', date: 'soon' }, config(), context).date, '');
  });

  it('opens in a new tab as the block, or as the card says', () => {
    const block = config({ openinnewtab: 'true' });
    assert.equal(itemToCard({ title: 'A', href: '/en/a' }, block, context).openInNewTab, true);
    assert.equal(itemToCard({ title: 'A', href: '/en/a', newTab: 'false' }, block, context).openInNewTab, false);
    assert.equal(itemToCard({ title: 'A', href: '/en/a', newTab: 'true' }, config(), context).openInNewTab, true);
  });

  it('marks links leaving the site', () => {
    assert.equal(itemToCard({ title: 'A', href: 'https://example.com/a' }, config(), context).external, true);
    assert.equal(itemToCard({ title: 'A', href: 'https://www.tcs.com/en/a' }, config(), context).external, false);
  });

  it('keeps cards without a link (not linked) and skips unsafe links and empty cards', () => {
    assert.equal(itemToCard({ title: 'A' }, config(), context).url, '');
    assert.equal(itemToCard({ title: 'A', href: UNSAFE }, config(), context), null);
    assert.equal(itemToCard({ title: 'A', href: 'data:text/html,x' }, config(), context), null);
    assert.equal(itemToCard({ title: '', body: body('  ') }, config(), context), null);
    assert.ok(itemToCard({ image: '/en/media/logo.png' }, config(), context));
    assert.ok(itemToCard({ body: body('Text only') }, config(), context));
  });

  it('ignores unknown styles and colours', () => {
    const card = itemToCard({ title: 'A', kind: 'hero', theme: 'pink' }, config(), context);
    assert.equal(card.kind, '');
    assert.equal(card.theme, '');
  });

  it('reads the Card style Half image, as a Card and as the block style', () => {
    const card = itemToCard({ title: 'A', image: '/en/media/a.jpg', kind: 'Half-Image' }, config(), context);
    assert.equal(card.kind, 'half-image');
    assert.equal(kindOf(card, 'panel'), 'half-image');
    const settings = config({ cardstyle: 'half-image' });
    assert.equal(settings.cardStyle, 'half-image');
    assert.equal(kindOf({ kind: '', contentType: '', image: '' }, settings.cardStyle), 'half-image');
  });

  it('numbers the shown cards in the authored order', () => {
    const cards = buildManualCards([
      { title: 'One' }, { title: '' }, { title: 'Two', href: UNSAFE }, { title: 'Three' },
    ], config(), { id: 'cards-2' });
    assert.deepEqual(cards.map((c) => [c.id, c.title]), [['cards-2-item-1', 'One'], ['cards-2-item-2', 'Three']]);
  });
});

describe('shared card list settings', () => {
  it('has the List defaults', () => {
    const c = config();
    assert.equal(c.displayAsTeaser, true);
    assert.equal(c.cardStyle, 'image');
    assert.equal(c.imageRatio, '16-9');
    assert.equal(c.panelHeight, 'portrait');
    assert.deepEqual(c.responsive.desktop, {
      mode: 'grid', columns: 4, gap: 24, visible: 4.2, cardWidth: 0, controls: false, indicator: false,
    });
    assert.equal(c.responsive.mobile.columns, 1);
    assert.equal(c.analytics, true);
  });

  it('clamps and validates the values', () => {
    const c = config({
      cardstyle: 'Stat', desktopcolumns: '9', mobilegap: '-4', tabletcardwidth: '80', desktopmode: 'masonry',
    });
    assert.equal(c.cardStyle, 'stat');
    assert.equal(c.responsive.desktop.columns, 6);
    assert.equal(c.responsive.mobile.gap, 0);
    assert.equal(c.responsive.tablet.cardWidth, 0);
    assert.equal(c.responsive.desktop.mode, 'grid');
  });

  it('reads a Carousel: Columns whole cards per view, previous / next, no indicator', () => {
    const c = config({
      mobilemode: 'carousel',
      mobilecolumns: '1',
      mobilevisible: '1.2',
      mobileindicator: 'true',
      mobilecontrols: 'false',
      desktopmode: 'carousel',
      desktopcolumns: '4',
      desktopcardwidth: '300',
    });
    assert.deepEqual(
      ['mode', 'visible', 'controls', 'indicator'].map((key) => c.responsive.mobile[key]),
      ['carousel', 1, true, false],
    );
    assert.equal(c.responsive.desktop.visible, 4);
    assert.equal(c.responsive.desktop.cardWidth, 0);
    assert.equal(c.responsive.tablet.mode, 'grid');
  });

  it('keeps the known style options only', () => {
    assert.deepEqual(config({ classes: 'dividers, stat-compact, rainbow' }).styleOptions, ['dividers', 'stat-compact']);
    assert.deepEqual(config({ classes: 'impact-cards' }).styleOptions, ['impact-cards']);
  });

  it('shows impact cards three per row from the tablet up, unless Layout sets the columns', () => {
    const impact = config({ classes: 'impact-cards' }).responsive;
    assert.equal(impact.desktop.columns, 3);
    assert.equal(impact.tablet.columns, 3);
    assert.equal(impact.mobile.columns, 1);
    assert.equal(impact.desktop.gap, 24);
    const authored = config({ classes: 'impact-cards', desktopcolumns: '2', tabletcolumns: '1' }).responsive;
    assert.equal(authored.desktop.columns, 2);
    assert.equal(authored.tablet.columns, 1);
    // the other style options keep the defaults
    assert.equal(config({ classes: 'dividers' }).responsive.desktop.columns, 4);
  });

  it('keeps Elevated cards; with Impact cards also chosen, Elevated cards wins', () => {
    assert.deepEqual(config({ classes: 'elevated-cards' }).styleOptions, ['elevated-cards']);
    assert.deepEqual(config({ classes: 'impact-cards, elevated-cards' }).styleOptions, ['elevated-cards']);
    assert.deepEqual(config({ classes: 'dividers, elevated-cards, impact-cards' }).styleOptions, ['dividers', 'elevated-cards']);
    // Elevated cards keep the block's own columns (no three-per-row default of Impact cards)
    const elevated = config({ classes: 'impact-cards, elevated-cards' }).responsive;
    assert.equal(elevated.desktop.columns, 4);
    assert.equal(elevated.tablet.columns, 4);
  });

  it('Elevated cards, grey brings Elevated cards (and wins over Impact cards)', () => {
    assert.deepEqual(config({ classes: 'elevated-grey' }).styleOptions, ['elevated-cards', 'elevated-grey']);
    assert.deepEqual(config({ classes: 'elevated-cards, elevated-grey' }).styleOptions, ['elevated-cards', 'elevated-grey']);
    assert.deepEqual(config({ classes: 'impact-cards, elevated-grey' }).styleOptions, ['elevated-cards', 'elevated-grey']);
    assert.equal(config({ classes: 'elevated-grey' }).responsive.desktop.columns, 4);
  });

  it('reads the Style options from the block classes, as AEM delivers them', () => {
    // AEM: the Style options are block classes, not a classes row
    const fromAem = withStyleClasses({ cardstyle: 'image' }, ['cards', 'elevated-grey', 'pt-3000', 'block']);
    assert.equal(fromAem.classes, 'elevated-grey');
    assert.equal(fromAem.cardstyle, 'image');
    assert.deepEqual(config(fromAem).styleOptions, ['elevated-cards', 'elevated-grey']);
    assert.deepEqual(config(withStyleClasses({}, ['cards', 'impact-cards', 'elevated-cards'])).styleOptions, ['elevated-cards']);
    // a classes row (markup made by hand) and the same block class count once
    assert.deepEqual(config(withStyleClasses({ classes: 'dividers' }, ['dividers', 'elevated-cards'])).styleOptions, ['dividers', 'elevated-cards']);
    // no Style options among the classes: the values are unchanged
    const raw = { classes: 'header-center' };
    assert.equal(withStyleClasses(raw, ['cards', 'block', 'pt-3000']), raw);
  });

  it('offers Elevated cards in the Style options of List and Cards', async () => {
    const { readFile } = await import('node:fs/promises');
    const models = JSON.parse(await readFile(new URL('../../component-models.json', import.meta.url), 'utf8'));
    ['list', 'cards'].forEach((id) => {
      const field = models.find((m) => m.id === id).fields.find((f) => f.name === 'classes');
      assert.ok(field.options.some((o) => o.value === 'elevated-cards'), id);
      assert.ok(field.options.some((o) => o.value === 'elevated-grey'), id);
    });
  });

  it('prefixes ids that do not start with a letter', () => {
    assert.equal(config({ componentid: '2026 Highlights' }).componentId, 'cards-2026-highlights');
    assert.equal(toSafeId('Our services', 'cards'), 'our-services');
  });

  it('picks the card kind of mixed cards', () => {
    assert.equal(kindOf({ kind: '', contentType: 'Report', image: '' }, 'mixed'), 'report');
    assert.equal(kindOf({ kind: '', contentType: '', image: '' }, 'mixed'), 'panel');
    assert.equal(kindOf({ kind: '', contentType: '', image: '/a.jpg' }, 'mixed'), 'image');
    assert.equal(kindOf({ kind: 'stat', contentType: '', image: '' }, 'image'), 'stat');
  });
});

describe('content type labels and long dates', () => {
  it('labels a content type by its tag, else in words', () => {
    const labels = new Map([['tcs-corp:content-type/case-study', 'Case Study']]);
    assert.equal(contentTypeLabel('case-study', ['tcs-corp:content-type/case-study'], labels), 'Case Study');
    assert.equal(contentTypeLabel('case-study', [], labels), 'Case study');
    assert.equal(contentTypeLabel('blog'), 'Blog');
    assert.equal(contentTypeLabel(''), '');
  });
  it('formats 4th September 2026 with English ordinals', () => {
    const long = (value) => formatDate(value, 'do-mmmm-yyyy').text;
    assert.equal(long('2026-10-12'), '12th October 2026');
    assert.deepEqual(
      ['2026-10-01', '2026-10-02', '2026-10-03', '2026-10-04', '2026-10-11', '2026-10-13', '2026-10-21', '2026-10-22', '2026-10-31'].map(long),
      ['1st October 2026', '2nd October 2026', '3rd October 2026', '4th October 2026', '11th October 2026', '13th October 2026', '21st October 2026', '22nd October 2026', '31st October 2026'],
    );
    assert.equal(formatDate('2026-10-12T10:00:00Z', 'do-mmmm-yyyy').iso, '2026-10-12');
  });
});

describe('cards call to action', () => {
  it('keeps the Cards block\'s Show call to action (on by default)', () => {
    assert.equal(showsCta(config()), true);
    assert.equal(showsCta(config({ showcta: 'false' })), false);
    assert.equal(showsCta(config({ showcta: 'true' }), {}), true);
  });
});

describe('card CTA buttons and Title size', () => {
  it('still reads the cards rendered before CTA 1 / CTA 2 and Title size (19 cells)', () => {
    assert.deepEqual(CARD_LAYOUT_BEFORE_CTAS, [null, 'image', 'eyebrow', 'title', 'text', 'subtitle',
      'tags', 'date', 'contentLabel', 'readingTime', null, 'link', 'ctaLabel', 'newTab', null, 'kind',
      'theme', 'analyticsLabel', 'ariaLabel']);
  });
  it('maps CTA 1 and CTA 2: label, style (Secondary by default), new tab', () => {
    const ctas = ctasOf([
      { href: '/en/research', label: 'Our Research', style: '', target: '' },
      { href: 'https://partners.example.com', label: '', style: 'Primary-no-arrow', target: 'new-window' },
    ], 'https://www.tcs.com');
    assert.deepEqual(ctas.map(({ ref, ...cta }) => cta), [
      { url: '/en/research', label: 'Our Research', style: 'secondary', newWindow: false, external: false },
      { url: 'https://partners.example.com', label: 'https://partners.example.com', style: 'primary-no-arrow', newWindow: true, external: true },
    ]);
  });
  it('drops CTAs without a link or with an unsafe one, and unknown styles fall back', () => {
    assert.deepEqual(ctasOf([{ href: '' }, { href: UNSAFE, label: 'x' }]), []);
    assert.equal(ctasOf([{ href: '/en/a', label: 'A', style: 'list' }])[0].style, 'secondary');
    assert.deepEqual(ctasOf(), []);
  });
  it('reads the Title size (96px, 48px, H1 to H6), else the card style\'s', () => {
    const size = (titleSize) => itemToCard({ title: 'A', titleSize }, config(), context).titleSize;
    assert.equal(size('96'), '96');
    assert.equal(size('H2'), 'h2');
    assert.equal(size('h7'), '');
    assert.equal(size(''), '');
  });
  it('a card without CTA buttons has none (the existing cards are unchanged)', () => {
    assert.deepEqual(itemToCard({ title: 'A' }, config(), context).ctas, []);
  });
});
