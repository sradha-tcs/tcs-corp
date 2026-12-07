import { fromCell } from '../../decorators/content-decorator.js';
import { revealWords } from '../../decorators/word-reveal-decorator.js';
import { isEditing, isInEditor } from '../../utils/environment.js';
import { getPlaceholders } from '../../utils/placeholders.js';
import { readProperties, textOf } from '../../utils/properties.js';
import { hexColor, typeStyle } from '../../utils/type-styles.js';

/*
 * Custom Text Block (blocks/custom-text-block/_custom-text-block.json, "Custom Text Block" in
 * Universal Editor): rich text with the built-in Text's toolbar, a global text style, an
 * alignment and an RGB colour for the whole text, and three highlights for parts of it. Edge
 * Delivery publishes only semantic formatting (no colours or classes on words), so the parts are
 * marked with the toolbar's Underline, Strikethrough and Code (<u>, <del>, <code>), each with its
 * own global text style and colour (Style tab). The words reveal out of a blur as the text comes
 * into view (decorators/word-reveal-decorator.js, as the Conversation Canvas title) unless Text
 * animation is Off.
 * Key-value rows: text (rich text), textcolor, underlinecolor, strikecolor, codecolor (RGB hex);
 * the selects of the Style tab and the Additional tab arrive as block classes.
 */

/** the highlights: the mark's element, its class prefix (style) and its colour property */
export const HIGHLIGHTS = [
  { mark: 'u', prefix: 'underline', color: 'underlinecolor' },
  { mark: 'del', prefix: 'strike', color: 'strikecolor' },
  { mark: 'code', prefix: 'code', color: 'codecolor' },
];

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
 * @param {string} color an RGB hex colour, or ''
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
  if (!text || !(textOf(text) || text.querySelector('picture, img'))) {
    block.replaceChildren();
    if (isEditing()) {
      const t = await getPlaceholders();
      const hint = document.createElement('p');
      hint.className = 'custom-text-block-empty';
      hint.textContent = t('customTextBlockEmpty', 'Custom Text Block: add a Text.');
      block.append(hint);
    }
    return;
  }

  // the whole text: its global style and colour
  if (applyStyle(block, 'text', styleOf(block, 'style'), hexColor(textOf(props.textcolor)))) {
    block.classList.add('has-text-style');
  }
  // the highlights: a mark with a style or a colour loses its own look (underline, strike, code)
  const highlights = HIGHLIGHTS.filter(({ prefix, color }) => applyStyle(
    block,
    prefix,
    styleOf(block, prefix),
    hexColor(textOf(props[color])),
  ));
  highlights.forEach(({ prefix }) => block.classList.add(`has-${prefix}-highlight`));

  // the rich text as authored, with its editor instrumentation (in-place editing)
  const content = fromCell(text, 'div', 'custom-text-block-content');
  block.replaceChildren(content);

  // on the page a highlighted mark becomes a span: it is a highlight, not an underline, a
  // deletion or code for screen readers; in the editor the marks stay (in-place editing)
  if (!isInEditor(block)) {
    highlights.forEach(({ mark, prefix }) => content.querySelectorAll(mark).forEach((el) => {
      const span = document.createElement('span');
      span.className = `custom-text-block-${prefix}`;
      span.append(...el.childNodes);
      el.replaceWith(span);
    }));
  }

  if (!block.classList.contains('reveal-off')) {
    revealWords(content, block, { prefix: 'custom-text-block', vars: '--custom-text-block' });
  }
}
