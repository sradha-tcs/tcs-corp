/*
 * Hero meta values (Hero Variation Article and case study): the Content type, Published date,
 * Reading time and Listen audio link authored on the hero are the fallback of the page metadata
 * (the metadata sheet's content-type, publish-date, reading-time and audio-file-path /
 * listen-link columns) in the Page Header meta row: a metadata value always wins, an authored
 * value is used only where the metadata has none (e.g. the author view, where the sheet doesn't
 * apply, or a page without a value in the sheet). Pure (no DOM): test/hero/hero-meta.test.mjs.
 */

/** the content_ fields of the model (data-aue-prop in Universal Editor) and their metadata keys */
export const META_PROPS = {
  content_contentLabel: 'contentType',
  content_publishDate: 'publishDate',
  content_readingTime: 'readingTime',
  content_listenLink: 'listenLink',
};

// a date as the date field (YYYY-MM-DD, maybe with a time) or a sheet (M/D/YY) delivers it
const DATE = /^(\d{4}-\d{1,2}-\d{1,2}|\d{1,2}\/\d{1,2}\/\d{2,4})($|T|\s)/;
// a reading time in minutes: 15, 15 min, 15 minutes
const MINUTES = /^\d+(\.\d+)?(\s*min(ute)?s?)?$/i;

/** the metadata key of an authored part: by its field in the editor, else by its kind */
function keyOf({ prop, text, href }) {
  if (prop) return META_PROPS[prop] || '';
  if (href) return 'listenLink';
  if (DATE.test(text)) return 'publishDate';
  if (MINUTES.test(text)) return 'readingTime';
  return text ? 'contentType' : '';
}

/**
 * The authored meta values, from the parts of the hero's content cell before its title. On the
 * page the cell has no field names (and leaves empty fields out), so a part is read by its kind:
 * a link is the listen link, a date the published date, a number of minutes the reading time,
 * other text the content type; in Universal Editor by its field (data-aue-prop), and parts of
 * other fields are left out.
 * @param {Array<{ prop?: string, text?: string, href?: string }>} parts in authored order
 * @returns {{ contentType?: string, publishDate?: string, readingTime?: string,
 *   listenLink?: string }}
 */
export function readAuthoredMeta(parts) {
  const meta = {};
  parts.forEach(({ prop = '', text = '', href = '' }) => {
    const part = { prop, text: text.trim(), href: href.trim() };
    const key = keyOf(part);
    if (!key || meta[key]) return;
    let value = part.text;
    if (key === 'listenLink') value = part.href;
    if (key === 'readingTime') [value] = part.text.match(/\d+(\.\d+)?/) || [''];
    if (value) meta[key] = value;
  });
  return meta;
}

/**
 * The page metadata with the authored meta values where it has none (a metadata value wins).
 * @param {Object} metadata getPageMetadata()
 * @param {Object} authored readAuthoredMeta()
 * @returns {Object} a copy of the metadata
 */
export function mergeMeta(metadata, authored) {
  const merged = { ...metadata };
  Object.values(META_PROPS).forEach((key) => {
    if (!String(merged[key] || '').trim() && authored[key]) merged[key] = authored[key];
  });
  return merged;
}
