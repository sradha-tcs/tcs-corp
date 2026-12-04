/*
 * Canvas answers in Markdown: a small subset (headings ## and ###, paragraphs, - / * and 1.
 * lists, **bold**, *italic*, `code`, [links](url)) parsed into tokens (pure: parseMarkdown,
 * unit tested) and rendered with DOM APIs (textContent only, so an answer never injects markup;
 * links only when safe, utils/links.js isSafeUrl). wrapWords prepares the word-by-word reveal.
 */
import { announceNewTab } from '../../decorators/link-decorator.js';
import { isSafeUrl } from '../../utils/links.js';

/**
 * The inline parts of a line: text, strong, em, code and link.
 * @param {string} line
 * @returns {{ type: string, text: string, href?: string }[]}
 */
export function parseInline(line) {
  const parts = [];
  const pattern = /\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  let match = pattern.exec(line);
  while (match) {
    if (match.index > last) parts.push({ type: 'text', text: line.slice(last, match.index) });
    if (match[1]) parts.push({ type: 'strong', text: match[1] });
    else if (match[2]) parts.push({ type: 'em', text: match[2] });
    else if (match[3]) parts.push({ type: 'code', text: match[3] });
    else if (isSafeUrl(match[5])) parts.push({ type: 'link', text: match[4], href: match[5] });
    else parts.push({ type: 'text', text: match[4] });
    last = pattern.lastIndex;
    match = pattern.exec(line);
  }
  if (last < line.length) parts.push({ type: 'text', text: line.slice(last) });
  return parts;
}

/**
 * The blocks of an answer: headings, paragraphs (lines joined) and lists.
 * @param {string} markdown
 * @returns {Array<{ type: 'heading', level: number, inline: Object[] }
 *   | { type: 'paragraph', inline: Object[] } | { type: 'list', ordered: boolean,
 *   items: Object[][] }>}
 */
export function parseMarkdown(markdown) {
  const blocks = [];
  let paragraph = [];
  let list = null;
  const flush = () => {
    if (paragraph.length) blocks.push({ type: 'paragraph', inline: parseInline(paragraph.join(' ')) });
    paragraph = [];
    if (list) blocks.push(list);
    list = null;
  };
  String(markdown ?? '').replace(/\r\n?/g, '\n').split('\n').forEach((raw) => {
    const line = raw.trim();
    const heading = line.match(/^(#{1,4})\s+(.+)$/);
    const bullet = line.match(/^[-*]\s+(.+)$/);
    const numbered = line.match(/^\d+[.)]\s+(.+)$/);
    if (!line) {
      flush();
    } else if (heading) {
      flush();
      // ## is the first level inside an answer (the question is the turn's heading)
      blocks.push({ type: 'heading', level: Math.max(1, heading[1].length - 1), inline: parseInline(heading[2]) });
    } else if (bullet || numbered) {
      if (paragraph.length) {
        blocks.push({ type: 'paragraph', inline: parseInline(paragraph.join(' ')) });
        paragraph = [];
      }
      const ordered = !!numbered;
      if (list && list.ordered !== ordered) { blocks.push(list); list = null; }
      list = list || { type: 'list', ordered, items: [] };
      list.items.push(parseInline((bullet || numbered)[1]));
    } else {
      if (list) { blocks.push(list); list = null; }
      paragraph.push(line);
    }
  });
  flush();
  return blocks;
}

/** the DOM of inline parts */
function inlineNodes(parts, newTabHint) {
  return parts.map((part) => {
    if (part.type === 'text') return document.createTextNode(part.text);
    const tag = {
      strong: 'strong', em: 'em', code: 'code', link: 'a',
    }[part.type];
    const el = document.createElement(tag);
    el.textContent = part.text;
    if (part.type === 'link') {
      el.href = part.href;
      if (/^https?:/i.test(part.href) && new URL(part.href).origin !== window.location.origin) {
        el.target = '_blank';
        el.rel = 'noopener';
        announceNewTab(el, newTabHint);
      }
    }
    return el;
  });
}

/**
 * Renders an answer.
 * @param {string} markdown
 * @param {number} headingLevel the level of the answer's first heading level (the turn's
 *   question is one above)
 * @param {string} [newTabHint] what a link to another site says (it opens in a new tab)
 * @returns {DocumentFragment}
 */
export function renderMarkdown(markdown, headingLevel = 3, newTabHint = '(opens in a new tab)') {
  const fragment = document.createDocumentFragment();
  parseMarkdown(markdown).forEach((block) => {
    let el;
    if (block.type === 'heading') {
      el = document.createElement(`h${Math.min(6, headingLevel + block.level - 1)}`);
      el.append(...inlineNodes(block.inline, newTabHint));
    } else if (block.type === 'paragraph') {
      el = document.createElement('p');
      el.append(...inlineNodes(block.inline, newTabHint));
    } else {
      el = document.createElement(block.ordered ? 'ol' : 'ul');
      block.items.forEach((item) => {
        const li = document.createElement('li');
        li.append(...inlineNodes(item, newTabHint));
        el.append(li);
      });
    }
    fragment.append(el);
  });
  return fragment;
}

/**
 * Wraps every word of an element's text in a span.canvas-word (hidden until revealed), keeping
 * the spaces between them.
 * @param {Element} element
 * @returns {HTMLSpanElement[]} the words in reading order
 */
export function wrapWords(element) {
  const words = [];
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach((node) => {
    const pieces = node.textContent.split(/(\s+)/).filter((piece) => piece !== '');
    if (!pieces.some((piece) => /\S/.test(piece))) return;
    const fragment = document.createDocumentFragment();
    pieces.forEach((piece) => {
      if (/^\s+$/.test(piece)) {
        fragment.append(piece);
      } else {
        const span = document.createElement('span');
        span.className = 'canvas-word';
        span.textContent = piece;
        words.push(span);
        fragment.append(span);
      }
    });
    node.replaceWith(fragment);
  });
  return words;
}
