/*
 * Video block configuration rules (blocks/video/video-config.js): the model a block was authored
 * with, the time range, the playback for reduced motion, the player controls and the block's
 * pause / play button: node --test
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  FIELDS, modelOf, needsPlaybackToggle, playbackFor, secondsOf, showsControls, timeRange,
} from '../../blocks/video/video-config.js';

// the rows of a block with one row per field, in dialog order, with the given playback
const fieldRows = (playback) => FIELDS.map((field) => (field === 'playback' ? playback : ''));

describe('modelOf', () => {
  it('reads name | value rows as the key-value model', () => {
    assert.equal(modelOf({ keys: ['uri', 'playback'], rowTexts: [] }), 'key-value');
  });

  it('ignores two-cell rows whose first cell is no field', () => {
    assert.equal(modelOf({ keys: ['my-video'], rowTexts: ['my-video'] }), 'legacy');
  });

  it('reads one row per field when the playback row holds a playback', () => {
    ['click', 'autoplay', 'background'].forEach((playback) => {
      assert.equal(modelOf({ keys: [], rowTexts: fieldRows(playback) }), 'rows');
    });
  });

  it('falls back to the first model (a link and a picture)', () => {
    assert.equal(modelOf({ keys: [], rowTexts: ['https-youtube-com-watch', ''] }), 'legacy');
    assert.equal(modelOf(), 'legacy');
  });
});

describe('secondsOf', () => {
  it('reads seconds, 0 when empty, negative or not a number', () => {
    assert.equal(secondsOf('12.5'), 12.5);
    assert.equal(secondsOf(''), 0);
    assert.equal(secondsOf('-3'), 0);
    assert.equal(secondsOf('abc'), 0);
  });
});

describe('timeRange', () => {
  it('keeps an End At after Start At', () => {
    assert.deepEqual(timeRange(10, 30), { start: 10, end: 30 });
  });

  it('leaves out an End At that is not after Start At', () => {
    assert.deepEqual(timeRange(30, 10), { start: 30, end: 0 });
    assert.deepEqual(timeRange(20, 20), { start: 20, end: 0 });
  });

  it('plays to the end without an End At', () => {
    assert.deepEqual(timeRange(5, 0), { start: 5, end: 0 });
    assert.deepEqual(timeRange(0, 0), { start: 0, end: 0 });
  });
});

describe('playbackFor', () => {
  it('keeps the authored playback without reduced motion', () => {
    ['click', 'autoplay', 'background'].forEach((playback) => {
      assert.equal(playbackFor(playback), playback);
    });
  });

  it('defaults to click for an unknown playback', () => {
    assert.equal(playbackFor('loop'), 'click');
  });

  it('waits for a click instead of autoplaying for reduced motion', () => {
    assert.equal(playbackFor('autoplay', { reducedMotion: true, poster: true, file: true }), 'click');
    assert.equal(playbackFor('click', { reducedMotion: true }), 'click');
  });

  it('keeps a background video still for reduced motion: its poster or a file\'s first frame', () => {
    assert.equal(playbackFor('background', { reducedMotion: true, poster: true }), 'still');
    assert.equal(playbackFor('background', { reducedMotion: true, file: true }), 'still');
  });

  it('lets a YouTube or Vimeo background video without a poster wait for a click', () => {
    assert.equal(playbackFor('background', { reducedMotion: true }), 'click');
  });
});

describe('showsControls', () => {
  it('never shows controls on a background video', () => {
    assert.equal(showsControls({ playback: 'background', controls: true, poster: true }), false);
  });

  it('always shows controls on a click-to-play video without a poster', () => {
    assert.equal(showsControls({ playback: 'click', controls: false, poster: false }), true);
  });

  it('follows Show Player Controls with a poster, in the pop-up and for autoplay', () => {
    assert.equal(showsControls({ playback: 'click', controls: false, poster: true }), false);
    assert.equal(showsControls({
      playback: 'click', controls: false, poster: false, modal: true,
    }), false);
    assert.equal(showsControls({ playback: 'autoplay', controls: false, poster: false }), false);
    assert.equal(showsControls({ playback: 'autoplay', controls: true, poster: false }), true);
  });
});

describe('needsPlaybackToggle', () => {
  it('adds the pause / play button to every player without its own controls', () => {
    ['click', 'autoplay', 'background'].forEach((playback) => {
      assert.equal(needsPlaybackToggle({ playback, controls: false }), true);
      assert.equal(needsPlaybackToggle({ playback, controls: true }), false);
    });
  });

  it('adds none to a still background (nothing plays)', () => {
    assert.equal(needsPlaybackToggle({ playback: 'still', controls: false }), false);
  });

  it('covers a poster video with Show Player Controls off (it plays with sound)', () => {
    const controls = showsControls({ playback: 'click', controls: false, poster: true });
    assert.equal(needsPlaybackToggle({ playback: 'click', controls }), true);
  });
});
