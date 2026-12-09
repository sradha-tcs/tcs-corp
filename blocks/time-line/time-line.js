import { readProperties } from '../../utils/properties.js';
import renderMilestones from './time-line-milestones.js';
import renderPeople from './time-line-people.js';

/*
 * Time Line (blocks/time-line/_time-line.json): a key-value block in one of two variations,
 * chosen with its Variation field (classes_variation, delivered as a block class):
 * - Default (no class): a horizontal timeline of Time Line Milestone items (time-line-item):
 *   the year row with the progress line, cards with the image above the year, title and
 *   description, and previous / next arrows over the strip (time-line-milestones.js).
 * - People (class people): a title, a description and Time Line Button items (time-line-cta)
 *   centred on a blue background, framed by up to nine Time Line Photo items (time-line-image)
 *   (time-line-people.js).
 * Each variation reads the rows it needs; its styles are scoped in time-line.css.
 */

/** the renderer of each variation's block class ('' is the default) */
const VARIATIONS = {
  people: renderPeople,
};

/**
 * loads and decorates the block
 * @param {Element} block The block element
 */
export default async function decorate(block) {
  const props = readProperties(block);
  const variation = Object.keys(VARIATIONS).find((name) => block.classList.contains(name));
  const render = VARIATIONS[variation] || renderMilestones;
  await render(block, props);
}
