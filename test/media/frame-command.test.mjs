/*
 * The postMessage commands that pause and play YouTube and Vimeo players, sent only to the
 * player's own origin (utils/media.js frameCommand, commandFrame): node --test
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { commandFrame, frameCommand } from '../../utils/media.js';

// an iframe stand-in that records the messages it gets
const frame = (src) => {
  const sent = [];
  return {
    src,
    sent,
    contentWindow: { postMessage: (message, origin) => sent.push([message, origin]) },
  };
};

describe('frameCommand', () => {
  it('pauses and plays a YouTube player through its IFrame API', () => {
    const src = 'https://www.youtube-nocookie.com/embed/abc?enablejsapi=1';
    assert.equal(frameCommand(src, 'pause'), '{"event":"command","func":"pauseVideo","args":""}');
    assert.equal(frameCommand(src, 'play'), '{"event":"command","func":"playVideo","args":""}');
  });

  it('pauses and plays a Vimeo player through its player API', () => {
    const src = 'https://player.vimeo.com/video/76979871?dnt=1';
    assert.equal(frameCommand(src, 'pause'), '{"method":"pause"}');
    assert.equal(frameCommand(src, 'play'), '{"method":"play"}');
  });
});

describe('commandFrame', () => {
  it('sends the command to the player\'s own origin', () => {
    const youtube = frame('https://www.youtube.com/embed/abc?enablejsapi=1');
    commandFrame(youtube, 'pause');
    assert.deepEqual(youtube.sent, [['{"event":"command","func":"pauseVideo","args":""}', 'https://www.youtube.com']]);
    const vimeo = frame('https://player.vimeo.com/video/1');
    commandFrame(vimeo, 'play');
    assert.deepEqual(vimeo.sent, [['{"method":"play"}', 'https://player.vimeo.com']]);
  });

  it('sends nothing to a frame without an origin', () => {
    const blank = frame('about:blank');
    commandFrame(blank, 'pause');
    const empty = frame('');
    commandFrame(empty, 'pause');
    assert.deepEqual([...blank.sent, ...empty.sent], []);
  });
});
