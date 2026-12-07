/* Unit tests of the Image Collage block's data (blocks/image-collage/image-collage-data.js): npm test */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  COLLAGE_IMAGE_LIMIT,
  FLOATING,
  OPTIONS,
  PARALLAX,
  collageItemClasses,
  hasRoomForImage,
  imageAnimationOf,
  isImagePropertyRow,
  treatmentOf,
} from '../../blocks/image-collage/image-collage-data.js';

describe('Image Collage: the collage images', () => {
  it('shows at most nine images', () => {
    assert.equal(COLLAGE_IMAGE_LIMIT, 9);
    assert.equal(hasRoomForImage(0), true);
    assert.equal(hasRoomForImage(8), true);
    assert.equal(hasRoomForImage(9), false);
    assert.equal(hasRoomForImage(12), false);
  });

  it('reads the Image treatment from any cell of the item', () => {
    // the delivered cells: the empty dialog tab, the image (no text), the treatment
    assert.equal(treatmentOf(['', '', 'normal']), 'normal');
    assert.equal(treatmentOf(['', '', 'black-white']), 'black-white');
  });

  it('is black and white without a known treatment', () => {
    assert.equal(treatmentOf(['', '']), 'black-white');
    assert.equal(treatmentOf(['', '', 'sepia']), 'black-white');
    assert.equal(treatmentOf([]), 'black-white');
  });

  it('gives each image its slot and treatment classes', () => {
    assert.equal(collageItemClasses(1, 'normal'), 'image-collage-item image-collage-item-1 image-normal');
    assert.equal(collageItemClasses(9, 'black-white'), 'image-collage-item image-collage-item-9 image-black-white');
  });
});

describe('Image Collage: Image animation', () => {
  it('is still without an Image animation', () => {
    assert.deepEqual(imageAnimationOf(['image-collage', 'block']), { floating: false, parallax: false });
  });

  it('floats with Enable (images-float), without the scroll parallax', () => {
    assert.deepEqual(imageAnimationOf(['image-collage', 'images-float']), { floating: true, parallax: false });
  });

  it('floats and follows the scroll with Zig-zag + parallax', () => {
    assert.deepEqual(imageAnimationOf(['images-zigzag-parallax']), { floating: true, parallax: true });
  });

  it('only follows the scroll with Parallax (no pause button needed)', () => {
    assert.deepEqual(imageAnimationOf(['images-parallax']), { floating: false, parallax: true });
  });

  it('offers only animations it knows how to run', () => {
    OPTIONS.imageanimation.forEach((value) => {
      assert.ok(FLOATING.includes(value) || PARALLAX.includes(value), value);
    });
  });
});

describe('Image Collage: rows', () => {
  it('tells the Background and Texture image properties from Collage image items', () => {
    assert.equal(isImagePropertyRow(2, 'backgroundimage'), true);
    assert.equal(isImagePropertyRow(2, 'textureimage'), true);
  });

  it('treats other rows with a picture as Collage image items', () => {
    // a Collage image item: three cells, its first (the dialog tab) empty
    assert.equal(isImagePropertyRow(3, ''), false);
    // a two-cell row of another property
    assert.equal(isImagePropertyRow(2, 'title'), false);
    // a background image key on an item-shaped row
    assert.equal(isImagePropertyRow(3, 'backgroundimage'), false);
  });
});

describe('Image Collage: Image colour', () => {
  it('offers all in colour and all black and white as block classes', () => {
    assert.deepEqual(OPTIONS.imagecolour, ['images-normal', 'images-black-white']);
  });

  it('uses class names no other option uses', () => {
    const others = Object.entries(OPTIONS).filter(([name]) => name !== 'imagecolour')
      .flatMap(([, values]) => values);
    OPTIONS.imagecolour.forEach((value) => assert.ok(!others.includes(value), value));
  });
});
