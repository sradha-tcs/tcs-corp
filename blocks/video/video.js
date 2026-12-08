/*
 * Video (blocks/video/_video.json): a video file from AEM Assets, or a YouTube or Vimeo video.
 * Based on the Block Collection video block (https://www.aem.live/developer/block-collection/video).
 *
 * Properties (key-value):
 * - Video: the video, Title (accessible name), Caption, Transcript link, Poster Image + alt
 * - Playback: Playback (play button / autoplay when in view / background video), Muted,
 *   Loop, Show Player Controls, Start At / End At (seconds), Play in a Pop-up, Pause When Out
 *   of View
 * - Captions: a WebVTT file with its language and name (video files)
 * - Display: Aspect Ratio, Size, Alignment, Rounded Corners
 * - Privacy: privacy-enhanced mode (youtube-nocookie.com, Vimeo do not track)
 * Videos never autoplay for visitors who prefer reduced motion (a background video stays still).
 * A player without its own controls gets the block's pause / play button. Blocks authored
 * before the key-value model (link, poster, "autoplay" option) still work. The configuration
 * rules without the DOM are in video-config.js (unit tested).
 */
import { toClassName } from '../../scripts/aem.js';
import { decorateButton } from '../../decorators/button-decorator.js';
import { createIconButton } from '../../decorators/icon-button-decorator.js';
import { fromCell } from '../../decorators/content-decorator.js';
import { pictureOf } from '../../decorators/image-decorator.js';
import {
  createVideoElement, createVimeoFrame, createYoutubeFrame,
} from '../../decorators/media-decorator.js';
import { prefersReducedMotion } from '../../utils/environment.js';
import { linkOf } from '../../utils/links.js';
import {
  commandFrame, isVimeo, isYoutube, youtubeId,
} from '../../utils/media.js';
import { getPlaceholders } from '../../utils/placeholders.js';
import {
  isOn, normalizeKey, optionOf, readProperties, textOf,
} from '../../utils/properties.js';
import { getLocale } from '../../utils/site.js';
import { onVisible, watchVisibility } from '../../utils/viewport.js';
import {
  ALIGNMENTS, ASPECT_RATIOS, FIELDS, PLAYBACKS, SIZES, modelOf, needsPlaybackToggle,
  playbackFor, secondsOf, showsControls, timeRange,
} from './video-config.js';

const FRAME_CLASS = 'video-frame';

/** a toggle with a default for when it isn't authored */
const flag = (cell, fallback) => (cell ? isOn(cell) : fallback);

/** a number of seconds, 0 when empty */
const seconds = (cell) => secondsOf(textOf(cell));

/** the URL of a link or path property */
const urlOf = (cell) => linkOf(cell)?.href || textOf(cell);

/**
 * The block's property cells, by normalized field name. AEM delivers a block added with the
 * current model as key-value rows (name | value); a block added before the model became
 * key-value delivers one row per field, in dialog order.
 * @returns {Object<string, Element>} empty for blocks of the first model (link and picture)
 */
function readFields(block) {
  const rows = [...block.children];
  const model = modelOf({
    keys: rows.filter((row) => row.children.length === 2)
      .map((row) => normalizeKey(row.children[0].textContent)),
    rowTexts: rows.map((row) => toClassName(textOf(row))),
  });
  if (model === 'key-value') return readProperties(block);
  if (model === 'legacy') return {};
  const props = {};
  FIELDS.forEach((field, i) => {
    if (rows[i]) props[field] = rows[i].firstElementChild || rows[i];
  });
  return props;
}

/**
 * Reads the block's properties; falls back to blocks authored before the key-value model
 * (a link, a picture and an "autoplay" block option).
 */
function readConfig(block) {
  const props = readFields(block);
  const legacy = !props.uri;
  const poster = legacy
    ? block.querySelector('picture')
    // the poster row; rows of the former placeholder_image group are read too
    : pictureOf(
      props.poster || props.placeholder || props.placeholderimage,
      props.posteralt || props.placeholderimagealt,
    );
  const link = legacy ? block.querySelector('a[href]')?.href : urlOf(props.uri);
  const captions = urlOf(props.captions);
  const language = textOf(props.captionslanguage) || getLocale().language;
  const { start, end } = timeRange(seconds(props.starttime), seconds(props.endtime));
  return {
    link,
    poster,
    title: textOf(props.label),
    caption: textOf(props.caption) ? props.caption : null,
    transcript: linkOf(props.transcript),
    // the former "Auto Play" option played a muted, looping background video
    playback: legacy
      ? (block.classList.contains('autoplay') && 'background') || 'click'
      : optionOf(block, props.playback, PLAYBACKS) || 'click',
    muted: flag(props.muted, false),
    loop: flag(props.loop, false),
    controls: flag(props.controls, true),
    start,
    end,
    modal: flag(props.openinmodal, false),
    pauseOffscreen: flag(props.pauseoffscreen, true),
    tracks: captions
      ? [{ src: captions, srclang: language, label: textOf(props.captionslabel) || language }]
      : [],
    aspectRatio: ASPECT_RATIOS[optionOf(block, props.aspectratio, Object.keys(ASPECT_RATIOS))]
      || ASPECT_RATIOS['16-9'],
    size: optionOf(block, props.size, SIZES) || 'large',
    alignment: optionOf(block, props.alignment, ALIGNMENTS) || 'center',
    rounded: flag(props.rounded, true),
    privacy: flag(props.privacymode, true),
  };
}

const bit = (on) => (on ? '1' : '0');

/**
 * Builds the player for the video.
 * @param {Object} config the block configuration
 * @param {{ autoplay: boolean, background: boolean, started?: boolean }} play how the player
 *   starts; started: the visitor pressed play, so it plays with sound unless set to Muted
 * @returns {Element} the player (an iframe wrapper or a video element)
 */
function buildPlayer(config, { autoplay, background, started = false }) {
  const url = new URL(config.link, window.location.href);
  // browsers only autoplay muted videos; a video the visitor starts may play with sound
  const muted = background || config.muted || (autoplay && !started);
  const controls = !background && config.controls;
  const loop = background || config.loop;
  const { title } = config;
  if (isYoutube(config.link)) {
    const params = {
      autoplay: bit(autoplay),
      mute: bit(muted),
      controls: bit(controls),
      playsinline: '1',
    };
    if (loop) Object.assign(params, { loop: '1', playlist: youtubeId(url) });
    if (background) params.disablekb = '1';
    if (config.start) params.start = String(Math.floor(config.start));
    if (config.end) params.end = String(Math.floor(config.end));
    return createYoutubeFrame(url, params, FRAME_CLASS, { title, privacy: config.privacy });
  }
  if (isVimeo(config.link)) {
    const params = {
      autoplay: bit(autoplay),
      muted: bit(muted),
      loop: bit(loop),
      controls: bit(controls),
      playsinline: '1',
    };
    if (background) params.background = '1';
    if (config.privacy) params.dnt = '1';
    return createVimeoFrame(url, params, FRAME_CLASS, { title, start: config.start });
  }
  const poster = config.poster?.querySelector('img');
  return createVideoElement(url.href, {
    autoplay,
    background,
    muted,
    loop,
    controls,
    poster: poster?.currentSrc || poster?.src || '',
    start: config.start,
    end: config.end,
    title,
    tracks: config.tracks,
    // a player with controls keeps the browser's menu (picture-in-picture, loop)
    contextMenu: controls,
  });
}

/**
 * moves keyboard focus once the player shows (the focused Play button is gone): to the block's
 * pause / play button when the player has no controls of its own, else into the player
 */
function focusWhenLoaded(player, toggle) {
  if (toggle) {
    toggle.focus();
    return;
  }
  if (player.tagName === 'VIDEO') {
    player.addEventListener('canplay', () => player.focus(), { once: true });
    return;
  }
  const iframe = player.querySelector('iframe');
  iframe?.addEventListener('load', () => iframe.focus(), { once: true });
}

/**
 * Pause / play (a video file) or stop / play (a YouTube or Vimeo frame) for a player without
 * controls of its own (WCAG 1.4.2, 2.2.2).
 * @param {Element} container where the player is (the block's media area or the pop-up's)
 * @param {Element} player
 * @param {() => Element} rebuild a new player (frames restart when played again)
 * @param {Function} t placeholders
 * @returns {{ button: HTMLButtonElement, isPlaying: () => boolean }}
 */
function addPlaybackToggle(container, player, rebuild, t) {
  let current = player;
  let playing = true;
  const file = player.tagName === 'VIDEO';
  const button = createIconButton({ label: '', icon: 'pause', className: 'video-toggle' });
  button.dataset.cmpInteraction = 'playback';
  const update = () => {
    let label = t('playVideo', 'Play video');
    if (playing) label = file ? t('pauseVideo', 'Pause video') : t('stopVideo', 'Stop video');
    button.setAttribute('aria-label', label);
    decorateButton(button, {
      view: 'icon', type: 'secondary', icon: playing ? 'pause' : 'play', title: label,
    });
  };
  button.addEventListener('click', () => {
    playing = !playing;
    if (file) {
      if (playing) current.play().catch(() => {});
      else current.pause();
    } else if (playing) {
      current = rebuild();
      container.prepend(current);
    } else {
      current.remove();
    }
    update();
  });
  if (file) {
    current.addEventListener('pause', () => { playing = false; update(); });
    current.addEventListener('play', () => { playing = true; update(); });
    // the browser refused to start it: the button offers Play
    current.addEventListener('video:autoplayblocked', () => { playing = false; update(); });
    // the file doesn't load (e.g. a DAM video not published): nothing to pause or play
    current.querySelector('source')?.addEventListener('error', () => {
      playing = false;
      button.hidden = true;
    });
  }
  update();
  container.append(button);
  return { button, isPlaying: () => playing };
}

/** marks the block loaded once the player can play, so the poster gives way to it */
function whenLoaded(block, player) {
  const done = () => { block.dataset.embedLoaded = true; };
  if (player.tagName === 'VIDEO') player.addEventListener('canplay', done, { once: true });
  else player.querySelector('iframe')?.addEventListener('load', done, { once: true });
}

/**
 * Pauses a video playing on its own while it is off screen and resumes it when it is back: a
 * file unless the visitor paused it; a YouTube or Vimeo frame (their postMessage API) only when
 * the block's pause / play button knows it was playing (a frame's own controls don't tell).
 * @param {Element} media the block's media area (a stopped frame is replaced in it)
 * @param {{ isPlaying: () => boolean }} [toggle] the block's pause / play button
 */
function pauseOffscreen(media, toggle) {
  let pausedByScroll = false;
  watchVisibility(media, (visible) => {
    const video = media.querySelector(':scope > video');
    const frame = media.querySelector(':scope > .video-frame iframe');
    if (video) {
      if (!visible && !video.paused) {
        // an automatic pause, not a visitor's (decorators/data-layer-decorator.js)
        video.dataset.cmpAuto = 'true';
        pausedByScroll = true;
        video.pause();
      } else if (visible && pausedByScroll) {
        pausedByScroll = false;
        video.dataset.cmpAuto = 'true';
        video.play().catch(() => {});
      }
      return;
    }
    if (!frame) return;
    if (!visible) {
      pausedByScroll = !toggle || toggle.isPlaying();
      if (pausedByScroll) commandFrame(frame, 'pause');
    } else if (pausedByScroll) {
      pausedByScroll = false;
      if (toggle?.isPlaying()) commandFrame(frame, 'play');
    }
  });
}

/** plays the video in a dialog over the page */
async function playInModal(config, opener, { toggle: withToggle, t }) {
  // a double click opens one dialog
  if (opener?.dataset.opening) return;
  if (opener) opener.dataset.opening = 'true';
  try {
    const { createModal } = await import('../modal/modal.js');
    const wrapper = document.createElement('div');
    wrapper.className = 'video-modal-player';
    wrapper.style.setProperty('--video-aspect-ratio', config.aspectRatio);
    // the dialog's name: the video title (a heading screen reader users hear, hidden on screen)
    const heading = document.createElement('h2');
    heading.className = 'visually-hidden';
    heading.textContent = config.title;
    const build = () => buildPlayer(config, { autoplay: true, background: false, started: true });
    const player = build();
    wrapper.append(heading, player);
    // a player without controls: the block's pause / play button in the dialog
    if (withToggle) addPlaybackToggle(wrapper, player, build, t);
    const { showModal } = await createModal([wrapper]);
    // focus returns to the poster's play button (Safari doesn't focus clicked buttons)
    showModal(opener);
  } finally {
    if (opener) delete opener.dataset.opening;
  }
}

/** the poster with a play button */
function buildPoster(config, label, onPlay) {
  const wrapper = document.createElement('div');
  wrapper.className = 'video-placeholder';
  if (config.poster) wrapper.append(config.poster);
  if (onPlay) {
    wrapper.append(createIconButton({
      label,
      icon: 'play',
      type: 'primary',
      className: 'video-placeholder-play',
      onClick: onPlay,
    }));
  }
  return wrapper;
}

/**
 * A background video for visitors who prefer reduced motion: decorative and still, its poster
 * or else a file's first frame (at Start At); nothing plays
 */
function buildStill(block, media, config) {
  if (config.poster) {
    block.classList.add('placeholder');
    media.append(buildPoster(config, '', null));
    return;
  }
  onVisible(media, () => {
    const still = buildPlayer(config, { autoplay: false, background: true });
    still.setAttribute('aria-hidden', 'true');
    media.append(still);
  });
}

/**
 * loads and decorates the block
 * @param {Element} block The block element
 */
export default async function decorate(block) {
  const config = readConfig(block);
  const t = await getPlaceholders();
  const caption = config.caption ? fromCell(config.caption, 'div', 'video-caption') : null;
  block.textContent = '';
  block.dataset.embedLoaded = false;
  if (!config.link) return;

  block.classList.add(`video-size-${config.size}`, `video-align-${config.alignment}`);
  block.classList.toggle('video-rounded', config.rounded);
  block.style.setProperty('--video-aspect-ratio', config.aspectRatio);
  if (!config.title) config.title = t('video', 'Video');

  const media = document.createElement('div');
  media.className = 'video-media';
  block.append(media);
  if (caption) block.append(caption);
  if (config.transcript) {
    const transcript = config.transcript.cloneNode(false);
    transcript.className = 'video-transcript';
    const authored = config.transcript.textContent.trim();
    // a link showing its own URL gets a readable text
    transcript.textContent = authored && !/^(https?:|\/)/.test(authored)
      ? authored : t('readTheTranscript', 'Read the transcript');
    const p = document.createElement('p');
    p.append(transcript);
    block.append(p);
  }

  const playLabel = config.title === t('video', 'Video')
    ? t('playVideo', 'Play video') : t('playVideoTitle', 'Play video: {title}', { title: config.title });
  // visitors who prefer reduced motion start videos themselves; background videos stay still
  const playback = playbackFor(config.playback, {
    reducedMotion: prefersReducedMotion(),
    poster: !!config.poster,
    file: !isYoutube(config.link) && !isVimeo(config.link),
  });
  const controls = showsControls({
    playback, controls: config.controls, poster: !!config.poster, modal: config.modal,
  });
  const player = { ...config, controls };
  const withToggle = needsPlaybackToggle({ playback, controls });

  if (playback === 'still') {
    buildStill(block, media, player);
    return;
  }

  if (playback === 'click') {
    if (config.poster || config.modal) {
      block.classList.add('placeholder');
      const poster = buildPoster(config, playLabel, (e) => {
        if (config.modal) {
          playInModal(player, e?.currentTarget, { toggle: withToggle, t });
          return;
        }
        const build = () => buildPlayer(player, {
          autoplay: true, background: false, started: true,
        });
        const started = build();
        whenLoaded(block, started);
        media.append(started);
        // no controls of its own: the visitor can still pause it (and its sound)
        const toggle = withToggle ? addPlaybackToggle(media, started, build, t) : null;
        focusWhenLoaded(started, toggle?.button);
      });
      media.append(poster);
    } else {
      // no poster: the player shows its own first frame and play button; its controls are the
      // only way to start (and pause) it, so they stay even with Show Player Controls off
      // (showsControls)
      onVisible(media, () => {
        const started = buildPlayer(player, { autoplay: false, background: false });
        whenLoaded(block, started);
        media.append(started);
      });
    }
    return;
  }

  // autoplay / background: the poster (if any) shows until the video can play
  if (config.poster) {
    block.classList.add('placeholder');
    media.append(buildPoster(config, playLabel, null));
  }
  onVisible(media, () => {
    const background = playback === 'background';
    const build = () => buildPlayer(player, { autoplay: true, background });
    const started = build();
    whenLoaded(block, started);
    // a background video is decorative: not announced, not a stop for the keyboard
    if (background) {
      started.setAttribute('aria-hidden', 'true');
      started.querySelector('iframe')?.setAttribute('tabindex', '-1');
    }
    media.append(started);
    const toggle = withToggle ? addPlaybackToggle(media, started, build, t) : null;
    if (config.pauseOffscreen) pauseOffscreen(media, toggle);
  });
}
