/**
 * Image Collage data: the block's options and the decisions about its collage images, without
 * the DOM (unit tested in test/image-collage). image-collage.js reads the authored values and
 * builds the elements; this module only decides.
 */

/** at most nine Collage image items are shown; the others are editor placeholders */
export const COLLAGE_IMAGE_LIMIT = 9;

/*
 * The Collage image item is delivered as positional cells:
 *
 * 1. Dialog tab
 * 2. Image, with alt text collapsed into the image cell
 * 3. Image treatment
 */
export const COLLAGE_TREATMENTS = [
  'black-white',
  'normal',
];

export const BUTTON_STYLES = [
  'primary',
  'primary-no-arrow',
  'secondary',
  'secondary-no-arrow',
];

export const BUTTON_BACKGROUNDS = [
  'button-bg-white',
  'button-bg-blue',
  'button-bg-translucent',
];

export const BUTTON_SHAPES = [
  'button-rectangle',
];

/** Style options: property (normalized name) and its values, also block classes */
export const OPTIONS = {
  titleweight: [
    'title-regular',
    'title-semibold',
  ],
  // Description size, at every width: Body Large (18px), 16px; none is the default (14px, as
  // the Teaser's). title-14 (the former Body Standard, now the default), text-regular (18px)
  // and text-large (24px) are no longer offered and read for blocks authored before
  descriptionsize: [
    'title-18',
    'title-16',
    'title-14',
    'text-regular',
    'text-large',
  ],
  backgroundcolor: [
    'bg-navy',
  ],
  // Image colour: all collage images in colour or black and white, whatever their own Image
  // treatment; none (per image) is the default
  imagecolour: [
    'images-normal',
    'images-black-white',
  ],
  // Image animation: none (still) is the default
  imageanimation: [
    'images-float',
    'images-zigzag-parallax',
    'images-parallax',
  ],
};

/** the Image animation values in which the images float on their own (WCAG 2.2.2: pausable) */
export const FLOATING = [
  'images-float',
  'images-zigzag-parallax',
];

/** the Image animation values with the scroll parallax */
export const PARALLAX = [
  'images-parallax',
  'images-zigzag-parallax',
];

/** the block's own image properties: their rows are properties, not Collage image items */
export const IMAGE_PROPERTIES = ['backgroundimage', 'textureimage'];

/**
 * Whether another collage image can be shown.
 * @param {number} shown the images already in the collage
 * @returns {boolean}
 */
export function hasRoomForImage(shown) {
  return shown < COLLAGE_IMAGE_LIMIT;
}

/**
 * The Image treatment of a Collage image item: one of COLLAGE_TREATMENTS, else Black and white.
 * @param {string[]} values the item's cell values, in class-name form
 * @returns {'black-white'|'normal'}
 */
export function treatmentOf(values) {
  return values.find((value) => COLLAGE_TREATMENTS.includes(value)) || 'black-white';
}

/**
 * The classes of a collage image: its slot (1 to 9, its position in the design) and treatment.
 * @param {number} slot
 * @param {'black-white'|'normal'} treatment
 * @returns {string}
 */
export function collageItemClasses(slot, treatment) {
  return [
    'image-collage-item',
    `image-collage-item-${slot}`,
    treatment === 'normal' ? 'image-normal' : 'image-black-white',
  ].join(' ');
}

/**
 * What the Image animation of the block does.
 * @param {string[]} classes the block's classes
 * @returns {{ floating: boolean, parallax: boolean }} floating: the images move on their own (a
 *   pause / play button is needed); parallax: they follow the scroll
 */
export function imageAnimationOf(classes) {
  return {
    floating: FLOATING.some((name) => classes.includes(name)),
    parallax: PARALLAX.some((name) => classes.includes(name)),
  };
}

/**
 * Whether a block row is one of the block's image properties (its key, normalized), not a
 * Collage image item.
 * @param {number} cells the row's cell count
 * @param {string} key the first cell's text, normalized
 * @returns {boolean}
 */
export function isImagePropertyRow(cells, key) {
  return cells === 2 && IMAGE_PROPERTIES.includes(key);
}
