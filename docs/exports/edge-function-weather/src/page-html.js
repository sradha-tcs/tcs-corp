// The Edge Function Weather API blocks of a page's HTML (as Edge Delivery Services delivers
// them: a key-value block, one <div><div>key</div><div>value</div></div> row per field) and the
// summary row src/page.js adds to each. Pure (no Fastly modules).
//
// The row is <div><div>summary</div><div><p>…</p></div></div>: crawlers that don't run
// JavaScript read it; in the browser the block reads it as its `summary` property (shown only
// when the live weather can't load) and replaces its rows with the weather card.

const BLOCK_START = /<div\s+class="edge-function-weather-api(?:\s[^"]*)?"[^>]*>/g;
const MAX_BLOCKS = 3;
const MAX_DAYS = 7;
const DEFAULT_DAYS = 3;

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: "\"", apos: "'", nbsp: " " };

/** the text of an HTML fragment (tags removed, entities decoded, spaces collapsed) */
export function textOf(html) {
  return String(html || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, entity) => {
      if (entity[0] === "#") {
        const code = entity[1].toLowerCase() === "x" ? parseInt(entity.slice(2), 16) : Number(entity.slice(1));
        return Number.isFinite(code) ? String.fromCodePoint(code) : match;
      }
      return ENTITIES[entity.toLowerCase()] ?? match;
    })
    .replace(/\s+/g, " ")
    .trim();
}

/** text made safe for HTML */
export function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * The inner HTML of each <div> child of a fragment (nested divs kept whole).
 * @param {string} html
 * @returns {string[]}
 */
export function divChildren(html) {
  const tags = /<(\/?)div\b[^>]*>/gi;
  const children = [];
  let depth = 0;
  let start = 0;
  let match = tags.exec(html);
  while (match) {
    if (match[1]) {
      depth -= 1;
      if (depth === 0) children.push(html.slice(start, match.index));
      if (depth < 0) break;
    } else {
      if (depth === 0) start = tags.lastIndex;
      depth += 1;
    }
    match = tags.exec(html);
  }
  return children;
}

/** the inner HTML of the element whose start tag ends at `from`, or null when it isn't closed */
function innerFrom(html, from) {
  const tags = /<(\/?)div\b[^>]*>/gi;
  tags.lastIndex = from;
  let depth = 1;
  let match = tags.exec(html);
  while (match) {
    depth += match[1] ? -1 : 1;
    if (depth === 0) return html.slice(from, match.index);
    match = tags.exec(html);
  }
  return null;
}

function daysOf(value) {
  if (value === "") return DEFAULT_DAYS;
  const days = Math.trunc(Number(value));
  return Number.isFinite(days) ? Math.min(Math.max(days, 0), MAX_DAYS) : DEFAULT_DAYS;
}

/**
 * The page's Edge Function Weather API blocks that name a City (at most 3).
 * @param {string} html the page
 * @returns {{ at: number, city: string, units: string, days: number }[]} `at`: the index just
 *   after the block's start tag, where its summary row goes
 */
export function weatherBlocks(html) {
  const blocks = [];
  const starts = new RegExp(BLOCK_START.source, "g");
  let match = starts.exec(html);
  while (match && blocks.length < MAX_BLOCKS) {
    const at = starts.lastIndex;
    const inner = innerFrom(html, at);
    if (inner !== null) {
      const props = {};
      divChildren(inner).forEach((row) => {
        const [key, value] = divChildren(row);
        if (key !== undefined) props[textOf(key).toLowerCase()] = textOf(value);
      });
      // a block without a City shows the visitor's location (nothing to write); one that has a
      // summary already is left as it is
      if (props.city && props.summary === undefined) {
        blocks.push({
          at,
          city: props.city.slice(0, 100),
          units: props.units === "imperial" ? "imperial" : "metric",
          days: daysOf(props.forecastdays ?? ""),
        });
      }
    }
    match = starts.exec(html);
  }
  return blocks;
}

/** the summary row of a block */
export function summaryRow(text) {
  return `<div><div>summary</div><div><p>${escapeHtml(text)}</p></div></div>`;
}

/**
 * The page with a summary row at the start of each block that has a summary.
 * @param {string} html
 * @param {{ at: number, text: string }[]} summaries
 */
export function withSummaries(html, summaries) {
  return summaries
    .filter(({ text }) => text)
    .sort((a, b) => b.at - a.at)
    .reduce((page, { at, text }) => `${page.slice(0, at)}${summaryRow(text)}${page.slice(at)}`, html);
}
