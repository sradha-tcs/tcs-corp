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
 * @returns {{ at: number, city: string, units: string, days: number, description: string }[]}
 *   `at`: the index just after the block's start tag, where its summary row goes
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
          description: props.description || "",
        });
      }
    }
    match = starts.exec(html);
  }
  return blocks;
}

/*
 * The page's language, for <html lang> (the site's JavaScript sets it only in the browser):
 * the page's `language` metadata, else the locale of its path (as utils/site.js LOCALES in the
 * site's repository), else en-US (the review roots /language-master/en, /language-masters/en,
 * /design-block-master/en and pages outside a locale).
 */
const LOCALE_LANGS = {
  en: "en-US", "de-de": "de-DE", "fr-fr": "fr-FR", "fr-ca": "fr-CA", "es-es": "es-ES", "pt-pt": "pt-PT",
  "nl-nl": "nl-NL", "sv-se": "sv-SE", "da-dk": "da-DK", "no-no": "no-NO", "zh-cn": "zh-CN", "ja-jp": "ja-JP", "ko-kr": "ko-KR",
};
const DEFAULT_LANG = "en-US";
const LANG = /^[a-z]{2,3}(-[a-z0-9]{2,8})*$/i;

/** the content of a <meta name|property="…"> of the page, or "" */
export function metaOf(html, name) {
  const tags = html.match(/<meta\s[^>]*>/gi) || [];
  const tag = tags.find((t) => new RegExp(`\\s(name|property)="${name}"`, "i").test(t));
  return textOf(tag?.match(/\scontent="([^"]*)"/i)?.[1] || "");
}

export function pageLanguage(html, pathname) {
  const authored = metaOf(html, "language");
  if (LANG.test(authored)) return authored;
  return LOCALE_LANGS[String(pathname).split("/")[1]] || DEFAULT_LANG;
}

/** the page with lang on <html> (an authored lang is kept) */
export function withLang(html, lang) {
  return html.replace(/<html(\s[^>]*)?>/i, (tag, attributes = "") => (
    /\slang=/i.test(attributes) ? tag : `<html lang="${escapeHtml(lang)}"${attributes}>`));
}

/**
 * The weather blocks' Description as a paragraph: a rich text with one paragraph is delivered
 * as bare text (<div>text</div>), which crawlers read as part of the block's rows.
 */
export function withDescriptionParagraphs(html) {
  const starts = new RegExp(BLOCK_START.source, "g");
  const edits = [];
  let match = starts.exec(html);
  while (match) {
    const at = starts.lastIndex;
    const inner = innerFrom(html, at);
    if (inner !== null) {
      // the d flag: the value's position (row.indices[1])
      const row = /<div>\s*<div>\s*description\s*<\/div>\s*<div>([\s\S]*?)<\/div>\s*<\/div>/di.exec(inner);
      const value = row?.[1] ?? "";
      if (row && textOf(value) && !/<(p|h[1-6]|ul|ol|div|table|blockquote|pre)\b/i.test(value)) {
        const [start, end] = row.indices[1];
        edits.push({ start: at + start, end: at + end, value: `<p>${value.trim()}</p>` });
      }
    }
    match = starts.exec(html);
  }
  return edits.reverse().reduce((page, { start, end, value }) => `${page.slice(0, start)}${value}${page.slice(end)}`, html);
}

/**
 * schema.org WebPage of a weather page: its name, description, address, language and date,
 * the place of its first weather block (with its coordinates) and that block's weather summary.
 * @param {string} html the page
 * @param {{ lang: string, place?: object, summary?: string, description?: string }} info
 */
export function weatherJsonLd(html, { lang, place, summary, description }) {
  const title = textOf(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || "");
  const url = html.match(/<link\s[^>]*rel="canonical"[^>]*>/i)?.[0].match(/\shref="([^"]*)"/i)?.[1] || "";
  const data = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    ...(title ? { name: title } : {}),
    ...((metaOf(html, "description") || description) ? { description: metaOf(html, "description") || description } : {}),
    ...(url ? { url: textOf(url) } : {}),
    inLanguage: lang,
    ...(metaOf(html, "modified-time") ? { dateModified: metaOf(html, "modified-time") } : {}),
    ...(place?.name ? {
      about: {
        "@type": "Place",
        name: place.country && place.country !== place.name ? `${place.name}, ${place.country}` : place.name,
        ...(Number.isFinite(place.latitude) && Number.isFinite(place.longitude) ? {
          geo: { "@type": "GeoCoordinates", latitude: place.latitude, longitude: place.longitude },
        } : {}),
      },
    } : {}),
    ...(summary ? { abstract: summary } : {}),
  };
  return data;
}

/** the page with a JSON-LD script before </head>, unless it has one already */
export function withJsonLd(html, data) {
  if (/<script[^>]*type="application\/ld\+json"/i.test(html) || !/<\/head>/i.test(html)) return html;
  // "<" escaped, so no text can close the script
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return html.replace(/<\/head>/i, `<script type="application/ld+json">${json}</script>\n</head>`);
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
