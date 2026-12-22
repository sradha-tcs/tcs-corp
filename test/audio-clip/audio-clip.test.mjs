/*
 * Audio Clip (blocks/audio-clip): the player's time, skip, jumps, waveform and download name
 * (audio-clip-data.js), the Select audio files, and the model: Content / Display / Additional tabs, Audio Clip Tab items
 * (a tab cell first: an item of a key-value block has 1 or 3+ cells) and the containers that
 * offer the block. npm test
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import {
  BARS, DEFAULT_SKIP, PRESET_AUDIO, SKIP_OPTIONS, fileNameOf, formatTime, jumpTo, lengthOf,
  presetAudio, progressOf, skipSeconds,
} from '../../blocks/audio-clip/audio-clip-data.js';

const root = new URL('../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const json = (path) => JSON.parse(read(path));
const model = json('blocks/audio-clip/_audio-clip.json');
const modelOf = (id) => model.models.find((m) => m.id === id);
const names = (id) => modelOf(id).fields.map(({ name }) => name);

describe('Audio Clip data', () => {
  it('formats the time as m:ss, and h:mm:ss from an hour', () => {
    assert.equal(formatTime(0), '0:00');
    assert.equal(formatTime(5.9), '0:05');
    assert.equal(formatTime(1279), '21:19');
    assert.equal(formatTime(5239), '1:27:19');
    assert.equal(formatTime(3600), '1:00:00');
  });

  it('shows 0:00 for a time the media doesn\'t know yet', () => {
    [NaN, Infinity, -3, undefined].forEach((value) => assert.equal(formatTime(value), '0:00'));
  });

  it('skips the authored seconds, else 20', () => {
    assert.deepEqual(SKIP_OPTIONS, [10, 15, 20, 30]);
    assert.equal(DEFAULT_SKIP, 20);
    assert.equal(skipSeconds('15'), 15);
    assert.equal(skipSeconds('30'), 30);
    ['', '25', 'abc', undefined].forEach((value) => assert.equal(skipSeconds(value), 20));
  });

  it('keeps the jumps inside the clip', () => {
    assert.equal(jumpTo(30, 20, 95), 50);
    assert.equal(jumpTo(85, 20, 95), 95);
    assert.equal(jumpTo(5, -20, 95), 0);
    assert.equal(jumpTo(30, 20, NaN), 50, 'no upper limit while the length is unknown');
  });

  it('fills the waveform with the played share of the clip, to the second', () => {
    assert.equal(progressOf(0, 60), 0);
    assert.equal(progressOf(10, 60), 1 / 6, '10 seconds of a minute: a sixth white');
    assert.equal(progressOf(30, 60), 0.5);
    assert.equal(progressOf(60, 60), 1);
    assert.equal(progressOf(90, 60), 1);
    assert.equal(progressOf(10, NaN), 0, 'nothing while the length is unknown');
    assert.equal(progressOf(10, Infinity), 0);
  });

  it('draws the design\'s 62 bars as a share of the highest', () => {
    assert.equal(BARS.length, 62);
    assert.equal(Math.max(...BARS), 1);
    assert.ok(BARS.every((height) => height > 0 && height <= 1));
  });

  it('finds the file of a Select audio option, nothing for none or an unknown one', () => {
    const audio1 = { path: '/blocks/audio-clip/media/tcs-webcast-mar05-2015.mp3', duration: 1639.872 };
    assert.deepEqual(presetAudio('audio-1'), audio1);
    assert.deepEqual(presetAudio(' Audio-1 '), audio1);
    ['', 'audio-9', undefined, null].forEach((value) => assert.equal(presetAudio(value), null));
  });

  it('uses the browser\'s length, else the known one, so the total time always shows', () => {
    assert.equal(lengthOf(95, 1639.872), 95);
    assert.equal(lengthOf(Infinity, 1639.872), 1639.872, 'a stream without its length');
    assert.equal(lengthOf(NaN, 1639.872), 1639.872);
    assert.equal(lengthOf(NaN), 0);
    assert.equal(lengthOf(Infinity, 0), 0);
  });

  it('downloads the audio under its own file name', () => {
    assert.equal(fileNameOf('/content/dam/tcs/audio/business-update.mp3'), 'business-update.mp3');
    assert.equal(fileNameOf('https://www.tcs.com/audio/q4%20update.mp3?x=1'), 'q4 update.mp3');
    assert.equal(fileNameOf(''), 'audio');
    assert.equal(fileNameOf('/folder/'), 'audio');
  });
});

describe('Audio Clip model', () => {
  it('has the Content, Display and Additional tabs', () => {
    const tabs = modelOf('audio-clip').fields.filter(({ component }) => component === 'tab')
      .map(({ label }) => label);
    assert.deepEqual(tabs, ['Content', 'Display', 'Additional']);
    assert.deepEqual(names('audio-clip').slice(0, 11), ['contentTab', 'audioPreset', 'audio',
      'audioName', 'title', 'titleType', 'description', 'displayTab', 'skip', 'download', 'share']);
  });

  it('offers None and every Select audio option, each with its file in media/', () => {
    const field = modelOf('audio-clip').fields.find((f) => f.name === 'audioPreset');
    assert.equal(field.label, 'Select audio');
    assert.equal(field.value, '');
    assert.deepEqual(field.options.map(({ name, value }) => [name, value]), [
      ['None (use the Audio file)', ''], ['Audio 1', 'audio-1'],
    ]);
    assert.deepEqual(field.options.slice(1).map(({ value }) => value), Object.keys(PRESET_AUDIO));
    Object.values(PRESET_AUDIO).forEach(({ file, duration }) => assert.ok(
      duration > 0 && existsSync(new URL(`blocks/audio-clip/media/${file}`, root)),
      `blocks/audio-clip/media/${file} with its length`,
    ));
  });

  it('offers the Skip seconds options, 20 by default, and shows Download and Share', () => {
    const field = (name) => modelOf('audio-clip').fields.find((f) => f.name === name);
    assert.deepEqual(field('skip').options.map(({ value }) => Number(value)), SKIP_OPTIONS);
    assert.equal(field('skip').value, String(DEFAULT_SKIP));
    assert.equal(field('download').value, true);
    assert.equal(field('share').value, true);
    assert.equal(field('audio').required, undefined, 'not required: Select audio can replace it');
  });

  it('is a key-value block whose Audio Clip Tab items start with a tab cell', () => {
    const block = model.definitions.find(({ id }) => id === 'audio-clip');
    const { template } = block.plugins.xwalk.page;
    assert.equal(template.name, 'Audio Clip');
    assert.equal(template['key-value'], true);
    assert.equal(template.filter, 'audio-clip');
    assert.deepEqual(names('audio-clip-tab'), ['tabContentTab', 'tabLabel', 'tabContent']);
    assert.deepEqual(model.filters, [{ id: 'audio-clip', components: ['audio-clip-tab'] }]);
  });

  it('is offered in sections, Columns Container columns and Tabs Container tabs', () => {
    const filters = json('component-filters.json');
    ['section', 'columns-container', 'tabs'].forEach((id) => {
      const filter = filters.find((f) => f.id === id);
      assert.ok(filter, `filter ${id}`);
      assert.ok(filter.components.includes('audio-clip'), `${id} offers audio-clip`);
    });
  });
});
