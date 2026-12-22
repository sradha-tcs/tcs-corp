/*
 * Audio Clip (blocks/audio-clip/_audio-clip.json, TCS DS Figma "Audio Clip" 13561:42527): a
 * title, a description, an audio player and tabs (e.g. Transcript, Summary).
 *
 * Properties (key-value): Select audio (one of the site's own files in media/, PRESET_AUDIO; it
 * wins over the Audio file), Audio file (a DAM file, delivered as a link), Audio label (the
 * player's accessible name, else the Title), Title and its Heading level, Description; Skip
 * seconds (10, 15, 20 by default, 30), Show download (on: downloads the audio file), Show share
 * (on: a static icon, no action until the design team confirms one). Items: Audio Clip Tab (Tab
 * label, Content), any number, a tab each; authored text (no transcript is generated from the
 * audio).
 *
 * The player is a native <audio preload="metadata"> (only its length is fetched before Play) with
 * the block's own controls: Play / Pause, Back / Forward by the Skip seconds, Mute, a decorative
 * waveform that shows the progress (a range input over it seeks, also with the keyboard), the
 * time, Download and Share. One Audio Clip plays at a time. The data layer records the audio's
 * play, pause, ended and progress centrally (decorators/data-layer-decorator.js).
 */
import { moveInstrumentation } from '../../scripts/scripts.js';
import { createButton } from '../../decorators/button-decorator.js';
import { buildEditorItems, editorItemHint } from '../../decorators/editor-item-decorator.js';
import { buildHeading } from '../../decorators/heading-decorator.js';
import { createIconButton } from '../../decorators/icon-button-decorator.js';
import { KEY_VALUE_ITEM, itemRows, withoutTabCells } from '../../utils/cells.js';
import { uniqueId } from '../../utils/ids.js';
import { isSafeUrl, linkOf } from '../../utils/links.js';
import { getPlaceholders } from '../../utils/placeholders.js';
import {
  isOnByDefault, readProperties, textOf,
} from '../../utils/properties.js';
import {
  BARS, fileNameOf, formatTime, jumpTo, lengthOf, presetAudio, progressOf, skipSeconds,
} from './audio-clip-data.js';

const TAB_MODEL = 'audio-clip-tab';
// the item's fields and its dialog tab (an empty cell), in model order
const TAB_LAYOUT = [null, 'tabLabel', 'tabContent'];

/** the URL of the authored audio file (a DAM link, or a path typed in) */
function audioUrl(cell) {
  const href = linkOf(cell)?.getAttribute('href') || textOf(cell);
  return href && isSafeUrl(href) ? href : '';
}

/** a decorative divider line of the player */
function divider() {
  const line = document.createElement('span');
  line.className = 'audio-clip-divider';
  line.setAttribute('aria-hidden', 'true');
  return line;
}

/** Back / Forward: the icon with the Skip seconds under it */
function skipButton({
  label, icon, seconds, className,
}) {
  const button = createIconButton({
    label, icon, type: 'tertiary', className: `audio-clip-control ${className}`,
  });
  const number = document.createElement('span');
  number.className = 'audio-clip-skip-seconds';
  number.setAttribute('aria-hidden', 'true');
  number.textContent = seconds;
  // the decorator hides the button's spans (icon buttons): this one is shown by the block's CSS
  button.append(number);
  return button;
}

/**
 * The decorative waveform: a bar per BARS height. Two layers: the bars at 40% white and the same
 * bars in white over them, cut at the played share (--audio-clip-progress), so the white fill
 * follows the time to the pixel, also inside a bar.
 */
function buildBars(className = '') {
  const bars = document.createElement('div');
  bars.className = `audio-clip-bars ${className}`.trim();
  bars.setAttribute('aria-hidden', 'true');
  bars.append(...BARS.map((height) => {
    const bar = document.createElement('span');
    bar.className = 'audio-clip-bar';
    bar.style.setProperty('--bar-height', height);
    return bar;
  }));
  return bars;
}

/**
 * The player.
 * @param {Object} options
 * @param {string} options.src the audio file
 * @param {number} [options.duration] its known length (a Select audio file), for streams that
 *   don't tell the browser theirs
 * @param {string} options.name the player's accessible name
 * @param {number} options.skip seconds Back / Forward jump
 * @param {boolean} options.download show Download
 * @param {boolean} options.share show the (static) share icon
 * @param {Function} options.t placeholders
 * @returns {HTMLElement}
 */
function buildPlayer({
  src, duration = 0, name, skip, download, share, t,
}) {
  const player = document.createElement('div');
  player.className = 'audio-clip-player';
  player.setAttribute('role', 'group');
  player.setAttribute('aria-label', name);

  const audio = document.createElement('audio');
  audio.preload = 'metadata';
  audio.src = src;

  const labels = {
    play: t('audioPlay', 'Play audio'),
    pause: t('audioPause', 'Pause audio'),
  };
  const play = createIconButton({
    label: labels.play, icon: 'play', type: 'primary', className: 'audio-clip-play',
  });
  const back = skipButton({
    label: t('audioBack', 'Back {seconds} seconds', { seconds: skip }),
    icon: 'audio-back',
    seconds: skip,
    className: 'audio-clip-back',
  });
  const forward = skipButton({
    label: t('audioForward', 'Forward {seconds} seconds', { seconds: skip }),
    icon: 'audio-forward',
    seconds: skip,
    className: 'audio-clip-forward',
  });
  const mute = createIconButton({
    label: t('audioMute', 'Mute'), icon: 'volume', type: 'tertiary', className: 'audio-clip-control audio-clip-mute',
  });
  mute.setAttribute('aria-pressed', 'false');

  const controls = document.createElement('div');
  controls.className = 'audio-clip-controls';
  controls.append(back, forward, divider(), mute);

  // the waveform; the range input over it is the seek slider (pointer and keyboard)
  const wave = document.createElement('div');
  wave.className = 'audio-clip-wave';
  const bars = buildBars();
  const playedLayer = buildBars('audio-clip-bars-played');
  const seek = document.createElement('input');
  seek.type = 'range';
  seek.className = 'audio-clip-seek';
  seek.min = '0';
  seek.max = '0';
  seek.step = '1';
  seek.value = '0';
  seek.disabled = true;
  seek.setAttribute('aria-label', t('audioSeek', 'Audio position'));
  wave.append(bars, playedLayer, seek);

  const time = document.createElement('p');
  time.className = 'audio-clip-time';
  const current = document.createElement('span');
  const total = document.createElement('span');
  current.textContent = formatTime(0);
  total.textContent = '–';
  time.append(current, ' / ', total);

  const actions = document.createElement('div');
  actions.className = 'audio-clip-actions';
  if (download || share) actions.append(divider());
  let downloadLink = null;
  if (download) {
    downloadLink = createButton({
      href: src,
      text: t('audioDownload', 'Download audio'),
      view: 'icon',
      type: 'tertiary',
      icon: 'download',
    });
    downloadLink.classList.add('audio-clip-control', 'audio-clip-download');
    downloadLink.setAttribute('download', fileNameOf(src));
    downloadLink.dataset.cmpInteraction = 'download';
    actions.append(downloadLink);
  }
  if (share) {
    // static until the design team confirms what Share does: not a control, so it isn't
    // announced or focusable (WCAG 4.1.2)
    const icon = document.createElement('span');
    icon.className = 'audio-clip-share';
    icon.setAttribute('aria-hidden', 'true');
    icon.style.setProperty('--icon-url', `url('${window.hlx.codeBasePath}/icons/share-arrow.svg')`);
    actions.append(icon);
  }

  const status = document.createElement('p');
  status.className = 'audio-clip-status';
  status.setAttribute('role', 'status');

  player.append(audio, play, controls, wave, time);
  if (actions.children.length) player.append(actions);
  player.append(status);

  // state
  // the length: the browser's, else the known one (a stream may not tell the browser its length)
  const length = () => lengthOf(audio.duration, duration);
  const setDuration = () => {
    if (!length()) return;
    seek.max = String(Math.floor(length()));
    total.textContent = formatTime(length());
    seek.disabled = false;
  };
  const update = () => {
    setDuration();
    const now = audio.currentTime;
    current.textContent = formatTime(now);
    seek.value = String(Math.floor(now));
    seek.setAttribute('aria-valuetext', t('audioPosition', '{current} of {total}', {
      current: formatTime(now), total: length() ? formatTime(length()) : '–',
    }));
    wave.style.setProperty('--audio-clip-progress', `${(progressOf(now, length()) * 100).toFixed(3)}%`);
  };
  const setPlaying = (playing) => {
    player.classList.toggle('is-playing', playing);
    const label = playing ? labels.pause : labels.play;
    play.setAttribute('aria-label', label);
    play.title = label;
    play.style.setProperty('--icon-url', `url('${window.hlx.codeBasePath}/icons/${playing ? 'pause' : 'play'}.svg')`);
  };
  const unavailable = () => {
    player.classList.add('is-unavailable');
    [play, back, forward, mute, seek].forEach((control) => { control.disabled = true; });
    if (downloadLink) {
      downloadLink.setAttribute('aria-disabled', 'true');
      downloadLink.tabIndex = -1;
    }
    status.textContent = t('audioUnavailable', 'Audio unavailable');
    setPlaying(false);
  };

  // the length: from the metadata, else as soon as the browser knows it (durationchange)
  audio.addEventListener('loadedmetadata', () => {
    seek.disabled = false;
    update();
  });
  audio.addEventListener('durationchange', update);
  audio.addEventListener('timeupdate', update);
  audio.addEventListener('play', () => {
    // one Audio Clip at a time
    document.querySelectorAll('.audio-clip audio').forEach((other) => {
      if (other !== audio) other.pause();
    });
    setPlaying(true);
  });
  audio.addEventListener('pause', () => setPlaying(false));
  audio.addEventListener('ended', () => setPlaying(false));
  audio.addEventListener('error', unavailable);

  play.addEventListener('click', () => {
    if (audio.paused) audio.play().catch(() => setPlaying(false));
    else audio.pause();
  });
  back.addEventListener('click', () => {
    audio.currentTime = jumpTo(audio.currentTime, -skip, length());
    update();
  });
  forward.addEventListener('click', () => {
    audio.currentTime = jumpTo(audio.currentTime, skip, length());
    update();
  });
  mute.addEventListener('click', () => {
    audio.muted = !audio.muted;
    mute.setAttribute('aria-pressed', String(audio.muted));
    player.classList.toggle('is-muted', audio.muted);
  });
  seek.addEventListener('input', () => {
    audio.currentTime = Number(seek.value);
    update();
  });
  return player;
}

/**
 * The tabs of the Audio Clip Tab items (WAI-ARIA tabs: arrow keys, Home and End move between
 * them); items without label and content aren't shown (in the editor, a placeholder).
 * @returns {HTMLElement|null}
 */
function buildTabs(rows, { name, hint, t }) {
  const items = rows.map((row) => {
    const [label, content] = withoutTabCells([...row.children], TAB_LAYOUT).slice(-2);
    return {
      row, label: textOf(label), content: content?.textContent.trim() ? content : null,
    };
  });
  const shown = items.filter(({ label, content }) => label || content);
  const placeholders = buildEditorItems(items.filter((item) => !shown.includes(item))
    .map(({ row }) => row), hint);
  if (!shown.length && !placeholders.length) return null;

  const wrapper = document.createElement('div');
  wrapper.className = 'audio-clip-tabs';
  const list = document.createElement('div');
  list.className = 'audio-clip-tablist';
  list.setAttribute('role', 'tablist');
  list.setAttribute('aria-label', name);
  const id = uniqueId('audio-clip-tab');
  const tabs = [];
  const panels = [];

  const select = (index, focus = false) => {
    tabs.forEach((tab, i) => {
      const selected = i === index;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[i].hidden = !selected;
    });
    if (focus) tabs[index].focus();
  };

  shown.forEach(({ row, label, content }, i) => {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.className = 'audio-clip-tab';
    tab.id = `${id}-${i}`;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', `${id}-panel-${i}`);
    tab.textContent = label || t('audioTab', 'Tab {n}', { n: i + 1 });
    tab.addEventListener('click', () => select(i));

    const panel = document.createElement('div');
    panel.className = 'audio-clip-panel';
    panel.id = `${id}-panel-${i}`;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    panel.tabIndex = 0;
    if (content) {
      panel.append(...content.childNodes);
      moveInstrumentation(content, panel);
    }
    moveInstrumentation(row, panel);
    tabs.push(tab);
    panels.push(panel);
  });

  list.addEventListener('keydown', (e) => {
    const at = tabs.indexOf(document.activeElement);
    if (at < 0) return;
    const next = {
      ArrowRight: (at + 1) % tabs.length,
      ArrowLeft: (at - 1 + tabs.length) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    select(next, true);
  });

  list.append(...tabs);
  if (tabs.length) wrapper.append(list, ...panels);
  wrapper.append(...placeholders);
  if (tabs.length) select(0);
  return wrapper;
}

/**
 * loads and decorates the block
 * @param {Element} block The block element
 */
export default async function decorate(block) {
  const tabRows = itemRows(block, [TAB_MODEL], KEY_VALUE_ITEM);
  const props = readProperties(block);
  const [t, hint] = await Promise.all([getPlaceholders(), editorItemHint(tabRows)]);

  const title = buildHeading(props.title, props.titletype, 'audio-clip-title', 'h2');
  const name = textOf(props.audioname) || title?.textContent.trim() || t('audioPlayer', 'Audio player');

  const header = document.createElement('div');
  header.className = 'audio-clip-header';
  if (title) header.append(title);
  if (props.description?.textContent.trim()) {
    const description = document.createElement('div');
    description.className = 'audio-clip-description';
    description.append(...props.description.childNodes);
    moveInstrumentation(props.description, description);
    header.append(description);
  }

  // a Select audio option (the site's own file) wins over the Audio file
  const preset = presetAudio(textOf(props.audiopreset));
  const src = preset ? `${window.hlx.codeBasePath}${preset.path}` : audioUrl(props.audio);
  const player = src ? buildPlayer({
    src,
    duration: preset?.duration,
    name,
    skip: skipSeconds(textOf(props.skip)),
    download: isOnByDefault(props.download),
    share: isOnByDefault(props.share),
    t,
  }) : null;
  // in Universal Editor, an Audio Clip without its file shows where the player goes
  const missing = !src && block.hasAttribute('data-aue-resource')
    ? Object.assign(document.createElement('p'), {
      className: 'audio-clip-missing',
      textContent: t('audioMissing', 'Choose an audio in Select audio or an Audio file to show the player.'),
    })
    : null;

  const tabs = buildTabs(tabRows, { name, hint, t });
  block.replaceChildren(...[header.children.length ? header : null, player || missing, tabs]
    .filter(Boolean));
}
