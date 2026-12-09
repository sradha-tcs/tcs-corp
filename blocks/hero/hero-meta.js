/*
 * Hero meta values: the authored Content type, Published date and Reading time fields, read from
 * the hero's content cell. Article and case study shows them in its meta row while Block metadata
 * is off (with it on, the page's metadata sheet is used instead, hero.js); Minimal text uses the
 * authored Content type when the page's metadata has none. Pure (no DOM):
 * test/hero/hero-meta.test.mjs.
 */

/** the content_ fields of the model (data-aue-prop in Universal Editor) and their metadata keys */
export const META_PROPS = {
  content_contentLabel: 'contentType',
  content_publishDate: 'publishDate',
  content_readingTime: 'readingTime',
};

// a date as the date field (YYYY-MM-DD, maybe with a time) or a sheet (M/D/YY) delivers it
const DATE = /^(\d{4}-\d{1,2}-\d{1,2}|\d{1,2}\/\d{1,2}\/\d{2,4})($|T|\s)/;
// a reading time in minutes: 15, 15 min, 15 minutes
const MINUTES = /^\d+(\.\d+)?(\s*min(ute)?s?)?$/i;

/** the metadata key of an authored part: by its field in the editor, else by its kind */
function keyOf({ prop, text, href }) {
  if (prop) return META_PROPS[prop] || '';
  // a link isn't a meta value (no authored Listen link): left out
  if (href) return '';
  if (DATE.test(text)) return 'publishDate';
  if (MINUTES.test(text)) return 'readingTime';
  return text ? 'contentType' : '';
}

/**
 * The authored meta values, from the parts of the hero's content cell before its title. On the
 * page the cell has no field names (and leaves empty fields out), so a part is read by its kind:
 * a date is the published date, a number of minutes the reading time, other text the content
 * type (a link is left out); in Universal Editor by its field (data-aue-prop), and parts of
 * other fields are left out.
 * @param {Array<{ prop?: string, text?: string, href?: string }>} parts in authored order
 * @returns {{ contentType?: string, publishDate?: string, readingTime?: string }}
 */
export function readAuthoredMeta(parts) {
  const meta = {};
  parts.forEach(({ prop = '', text = '', href = '' }) => {
    const part = { prop, text: text.trim(), href: href.trim() };
    const key = keyOf(part);
    if (!key || meta[key]) return;
    let value = part.text;
    if (key === 'readingTime') [value] = part.text.match(/\d+(\.\d+)?/) || [''];
    if (value) meta[key] = value;
  });
  return meta;
}
