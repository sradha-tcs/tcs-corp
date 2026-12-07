import { fromCell } from '../../decorators/content-decorator.js';
import { buildEditorItems, editorItemHint } from '../../decorators/editor-item-decorator.js';
import { revealWords } from '../../decorators/word-reveal-decorator.js';
import { moveInstrumentation } from '../../scripts/scripts.js';
import { KEY_VALUE_ITEM, itemRows, withoutTabCells } from '../../utils/cells.js';
import { isEditing, isInEditor } from '../../utils/environment.js';
import { getPlaceholders } from '../../utils/placeholders.js';
import { readProperties, textOf } from '../../utils/properties.js';
import { textColor } from '../../utils/text-colors.js';
import { hexColor, typeStyle } from '../../utils/type-styles.js';

/*
 * Custom Text Block (blocks/custom-text-block/_custom-text-block.json, "Custom Text Block" in
 * Universal Editor): rich text with the built-in Text's toolbar plus table (its own filter,
 * custom-text-block-richtext), Text part items (rich text with its own alignment, which wins over
 * the block's: Edge Delivery doesn't publish an alignment set with a toolbar, a style attribute,
 * so the toolbar has none), a global text style, an
 * alignment and an RGB colour for the whole text, and three highlights for parts of it. Edge
 * Delivery publishes only semantic formatting (no colours or classes on words), so the parts are
 * marked with the toolbar's Underline, Strikethrough and Code (<u>, <del>, <code>), each with its
 * own global text style and colour (Style tab). The words reveal out of a blur as the text comes
 * into view (decorators/word-reveal-decorator.js, as the Conversation Canvas title) unless Text
 * animation is Off.
 * Key-value rows: text (rich text); then the Text part items (rows of 3 cells: the tab, text,
 * alignment); the selects of the Style tab (text styles, colours of the
 * design palette, utils/text-colors.js) and the Additional tab arrive as block classes. Blocks
 * authored with the former RGB hex fields (rows textcolor, underlinecolor, strikecolor,
 * codecolor) keep their colours.
 */

/** the highlights: the mark's element, its class prefix (style) and its colour property */
export const HIGHLIGHTS = [
  { mark: 'u', prefix: 'underline', color: 'underlinecolor' },
  { mark: 'del', prefix: 'strike', color: 'strikecolor' },
  { mark: 'code', prefix: 'code', color: 'codecolor' },
];

/**
 * The colour of a target: the palette colour its class names (e.g. textcolor-brand-blue), else
 * the RGB hex of its former row
 */
const colorOf = (block, prefix, cell) => {
  const name = [...block.classList].find((c) => c.startsWith(`${prefix}-`) && textColor(c.slice(prefix.length + 1)));
  return name ? textColor(name.slice(prefix.length + 1)) : hexColor(textOf(cell));
};

/** the alignments of a Text part (its class custom-text-block-part-{alignment}) */
export const PART_ALIGNMENTS = ['left', 'center', 'right', 'justify'];

/** a Text part item's cells: its tab, Text and Alignment (_custom-text-block.json) */
const PART_LAYOUT = [null, 'text', 'alignment'];

/**
 * The Text and Alignment of a Text part item row: in Universal Editor its Text cell is the one
 * with the text property, on the page the cells in model order (the tab cell dropped).
 * @param {Element} row
 * @returns {{ text: Element|undefined, alignment: string }}
 */
export function readPart(row) {
  const cells = withoutTabCells([...row.children], PART_LAYOUT);
  const isAlignment = (cell) => PART_ALIGNMENTS.includes(textOf(cell).toLowerCase());
  const text = cells.find((cell) => cell.dataset.aueProp === 'text')
    || (cells.length === 2 ? cells[0] : cells.find((cell) => !isAlignment(cell)));
  const value = textOf(cells[cells.length - 1]).toLowerCase();
  return { text, alignment: PART_ALIGNMENTS.includes(value) ? value : '' };
}

const hasContent = (cell) => !!cell && !!(textOf(cell) || cell.querySelector('picture, img'));

/** the global text style a class names, e.g. style-heading-2 -> heading-2 (prefix style) */
const styleOf = (block, prefix) => [...block.classList]
  .find((name) => name.startsWith(`${prefix}-`) && typeStyle(name.slice(prefix.length + 1)))
  ?.slice(prefix.length + 1) || '';

/**
 * Sets a global text style and a colour as the block's custom properties for one target
 * (--custom-text-block-{target}-size, -line-height, -spacing, -weight, -color); the stylesheet
 * reads them, so only the chosen values are set.
 * @param {Element} block
 * @param {string} target text, underline, strike or code
 * @param {string} style a global text style name, or ''
 * @param {string} color a CSS colour (a palette token's var() or RGB hex), or ''
 * @returns {boolean} whether anything was set
 */
function applyStyle(block, target, style, color) {
  const values = typeStyle(style);
  const set = (name, value) => block.style.setProperty(`--custom-text-block-${target}-${name}`, value);
  if (values) {
    set('size', values.fontSize);
    set('line-height', values.lineHeight);
    set('spacing', values.letterSpacing);
    set('weight', values.fontWeight);
  }
  if (color) set('color', color);
  return !!(values || color);
}

/**
 * loads and decorates the block
 * @param {Element} block The block element
 */
export default async function decorate(block) {
  const props = readProperties(block);
  const { text } = props;
  // the Text part items; in Universal Editor a part without text yet is a placeholder the author
  // can select
  const partRows = itemRows(block, ['custom-text-block-part'], KEY_VALUE_ITEM);
  const parts = partRows.map((row) => ({ row, ...readPart(row) }));
  const empty = parts.filter((part) => !hasContent(part.text)).map((part) => part.row);
  const itemHint = await editorItemHint(empty);
  if (!hasContent(text) && !parts.some((part) => hasContent(part.text))) {
    const pending = buildEditorItems(partRows, itemHint);
    block.replaceChildren();
    if (isEditing()) {
      const t = await getPlaceholders();
      const hint = document.createElement('p');
      hint.className = 'custom-text-block-empty';
      hint.textContent = t('customTextBlockEmpty', 'Custom Text Block: add a Text.');
      block.append(hint, ...pending);
    }
    return;
  }

  // the whole text: its global style and colour
  if (applyStyle(block, 'text', styleOf(block, 'style'), colorOf(block, 'textcolor', props.textcolor))) {
    block.classList.add('has-text-style');
  }
  // the highlights: a mark with a style or a colour loses its own look (underline, strike, code)
  const highlights = HIGHLIGHTS.filter(({ prefix, color }) => applyStyle(
    block,
    prefix,
    styleOf(block, prefix),
    colorOf(block, color, props[color]),
  ));
  highlights.forEach(({ prefix }) => block.classList.add(`has-${prefix}-highlight`));

  // the rich text as authored, with its editor instrumentation (in-place editing), then the Text
  // parts in their order, each in its own alignment (else the block's)
  const texts = [];
  if (hasContent(text)) texts.push(fromCell(text, 'div', 'custom-text-block-content'));
  const elements = [...texts];
  parts.forEach(({ row, text: cell, alignment }) => {
    if (!hasContent(cell)) {
      elements.push(...buildEditorItems([row], itemHint));
      return;
    }
    const part = document.createElement('div');
    part.className = 'custom-text-block-part';
    if (alignment) part.classList.add(`custom-text-block-part-${alignment}`);
    moveInstrumentation(row, part);
    const content = fromCell(cell, 'div', 'custom-text-block-content');
    part.append(content);
    texts.push(content);
    elements.push(part);
  });
  block.replaceChildren(...elements);

  // tables (the block's own toolbar has the table tool): each in a container that scrolls sideways
  // where the table is wider than the block, reachable with the keyboard (WCAG 2.1.1)
  const tables = block.querySelectorAll('.custom-text-block-content table');
  if (tables.length) {
    const t = await getPlaceholders();
    tables.forEach((table) => {
      const scroller = document.createElement('div');
      scroller.className = 'custom-text-block-table';
      scroller.tabIndex = 0;
      scroller.setAttribute('role', 'region');
      scroller.setAttribute('aria-label', t('customTextBlockTable', 'Table'));
      table.replaceWith(scroller);
      scroller.append(table);
    });
  }

  // on the page a highlighted mark becomes a span: it is a highlight, not an underline, a
  // deletion or code for screen readers; in the editor the marks stay (in-place editing)
  if (!isInEditor(block)) {
    highlights.forEach(({ mark, prefix }) => block.querySelectorAll(`.custom-text-block-content ${mark}`)
      .forEach((el) => {
        const span = document.createElement('span');
        span.className = `custom-text-block-${prefix}`;
        span.append(...el.childNodes);
        el.replaceWith(span);
      }));
  }

  if (!block.classList.contains('reveal-off')) {
    // time-based (not following the scroll), also on the first screen: the words play in as the
    // text comes into view, whatever the scroll speed, and each time it comes back; in Universal
    // Editor in Preview mode (in edit mode the text stays plain, editable in place); the Text and
    // each part play as they come into view
    texts.forEach((content) => revealWords(
      content,
      block,
      { prefix: 'custom-text-block', vars: '--custom-text-block' },
      { scrollTimeline: false, playInView: true, editorPreview: true },
    ));
  }
}
