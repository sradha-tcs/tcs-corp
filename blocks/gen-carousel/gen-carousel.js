import { createButton, decorateButton } from '../../decorators/button-decorator.js';
import { createIconButton } from '../../decorators/icon-button-decorator.js';
import { pushComponentEvent } from '../../utils/analytics.js';
import {
  isAuthor, isEditing, prefersReducedMotion, scrollBehavior,
} from '../../utils/environment.js';
import { isSafeUrl } from '../../utils/links.js';
import { pauseMedia } from '../../utils/media.js';
import { watchVisibility } from '../../utils/viewport.js';
import { uniqueId } from '../../utils/ids.js';
import { getPlaceholders } from '../../utils/placeholders.js';
import {
  STICKY_SCROLL, STICKY_SCROLL_MEDIA, scrollDrivenAllowed, slideScrollTop, slidesFit, stepIndex,
} from './gen-carousel-scroll.js';
import {
  ARROW_STYLES, controlsExtras, controlsLayout, readArrowStyle,
} from './gen-carousel-controls.js';
import {
  CTA_STYLES, INTRO_KEYS, headerCount, readIntro,
} from './gen-carousel-intro.js';

/*
 * Gen Carousel: built by scripts.js from a Gen Carousel section. Every child of the block is a
 * slide, whatever it contains (a Hero, a Teaser or any other block the section allows), so the
 * carousel never depends on the markup of its slides; only Title, Text and Button Blocks before
 * the first slide are the header instead (authored, in the delivered HTML, which crawlers read),
 * else the header comes from the section's Title, Description and CTA fields.
 *
 * Style Sticky Scroll Teaser (class sticky-scroll): on desktop the block is a scroll runway with
 * one step per slide; its stage (slides and controls) is pinned below the header while the page
 * scrolls through the runway, the step under the middle of the viewport is the current slide
 * (forwards and backwards), and after the last step the page scrolls on. On tablet and mobile,
 * for reduced motion, in Universal Editor's Edit mode and when hidden it is the standard
 * carousel; the editor's Preview mode plays it.
 */

/* Navigation block options: manual | auto | manual-auto */
const NAVIGATION_MODES = ['manual', 'auto', 'manual-auto'];
const DEFAULT_INTERVAL = 5; // seconds
const MIN_INTERVAL = 2; // seconds

function readNavigation(block) {
  const mode = NAVIGATION_MODES.find((name) => block.classList.contains(name)) || 'manual';
  return { manual: mode !== 'auto', auto: mode !== 'manual' };
}

/* the formatting a header Description keeps (the Universal Editor rich text toolbar's) */
const DESCRIPTION_TAGS = ['P', 'BR', 'STRONG', 'B', 'EM', 'I', 'U', 'SUB', 'SUP', 'A', 'UL', 'OL', 'LI'];
const DESCRIPTION_BLOCKS = ['P', 'UL', 'OL'];
/* elements left out with their content (code, not text) */
const DESCRIPTION_DROPPED = ['SCRIPT', 'STYLE', 'TEMPLATE', 'NOSCRIPT', 'IFRAME', 'OBJECT', 'EMBED', 'SVG', 'MATH'];

/**
 * The Description's nodes: AEM delivers the section's rich text as the HTML of a data attribute,
 * parsed in an inert document and rebuilt with the formatting tags only (no attributes but a
 * safe link href), so nothing authored can run; text outside paragraphs and lists becomes a
 * paragraph.
 * @param {string} value
 * @returns {Node[]}
 */
function descriptionNodes(value) {
  const { body } = new DOMParser().parseFromString(value, 'text/html');
  const clean = (node) => [...node.childNodes].flatMap((child) => {
    if (child.nodeType === Node.TEXT_NODE) return [document.createTextNode(child.textContent)];
    if (child.nodeType !== Node.ELEMENT_NODE) return [];
    if (DESCRIPTION_DROPPED.includes(child.tagName.toUpperCase())) return [];
    const children = clean(child);
    if (!DESCRIPTION_TAGS.includes(child.tagName)) return children;
    const href = child.getAttribute('href');
    if (child.tagName === 'A' && !isSafeUrl(href)) return children;
    const el = document.createElement(child.tagName.toLowerCase());
    if (child.tagName === 'A') el.setAttribute('href', href);
    el.append(...children);
    return [el];
  });
  // runs of inline nodes between paragraphs and lists become paragraphs
  const nodes = [];
  let run = null;
  clean(body).forEach((node) => {
    if (DESCRIPTION_BLOCKS.includes(node.tagName)) {
      run = null;
      nodes.push(node);
      return;
    }
    if (!run) {
      run = document.createElement('p');
      nodes.push(run);
    }
    run.append(node);
  });
  return nodes.filter((node) => node.textContent.trim());
}

/**
 * The header above the slides: the Title (as the Heading type) and Description on the left, the
 * CTA (CTA style) on the right; only what is authored (gen-carousel-intro.js readIntro).
 * @param {Element} block
 * @param {Function} t placeholders
 * @param {string} id the carousel id
 * @returns {Element | null}
 */
function buildIntro(block, t, id) {
  const intro = readIntro(block.dataset, { author: isAuthor(), ctaFallback: t('viewAll', 'View all') });
  INTRO_KEYS.forEach((key) => delete block.dataset[key]);
  if (!intro) return null;
  const header = document.createElement('div');
  header.className = 'gen-carousel-intro';
  const text = document.createElement('div');
  text.className = 'gen-carousel-intro-text';
  if (intro.title) {
    const heading = document.createElement(intro.level);
    heading.className = 'gen-carousel-title';
    heading.id = `${id}-title`;
    heading.textContent = intro.title;
    text.append(heading);
  }
  const description = intro.description ? descriptionNodes(intro.description) : [];
  if (description.length) {
    const wrapper = document.createElement('div');
    wrapper.className = 'gen-carousel-description';
    wrapper.append(...description);
    text.append(wrapper);
  }
  if (text.children.length) header.append(text);
  if (intro.cta) {
    const cta = document.createElement('div');
    cta.className = 'gen-carousel-intro-cta';
    const { href, text: label, style } = intro.cta;
    cta.append(createButton({ href, text: label, ...CTA_STYLES[style] }));
    header.append(cta);
  }
  return header.children.length ? header : null;
}

/**
 * The header from authored blocks before the first slide (Title, Text and Button Blocks): the
 * title and text blocks on the left, the buttons on the right, as the fields' header. The blocks
 * keep their content and editor instrumentation (they're decorated where they are now).
 * @param {Element[]} wrappers the header blocks' wrappers, in order
 * @param {string} id the carousel id
 * @returns {Element}
 */
function buildAuthoredIntro(wrappers, id) {
  const header = document.createElement('div');
  header.className = 'gen-carousel-intro gen-carousel-intro-authored';
  const text = document.createElement('div');
  text.className = 'gen-carousel-intro-text';
  const cta = document.createElement('div');
  cta.className = 'gen-carousel-intro-cta';
  wrappers.forEach((wrapper) => {
    const isButton = wrapper.firstElementChild?.classList.contains('button-block');
    (isButton ? cta : text).append(wrapper);
  });
  // the region's name: the first title block (its heading, and an eyebrow if any)
  const title = text.querySelector(':scope > .title-block-wrapper');
  if (title) title.id = `${id}-title`;
  header.append(...[text, cta].filter((part) => part.children.length));
  return header;
}

/** @returns {number} the autoplay interval in milliseconds */
function readInterval(block) {
  const seconds = Number(block.dataset.interval) || DEFAULT_INTERVAL;
  return Math.max(MIN_INTERVAL, seconds) * 1000;
}

/**
 * loads and decorates the block
 * @param {Element} block The block element
 */
export default async function decorate(block) {
  const t = await getPlaceholders();
  const id = uniqueId('gen-carousel');
  const nav = readNavigation(block);
  const interval = readInterval(block);

  block.setAttribute('role', 'region');
  block.setAttribute('aria-roledescription', t('carouselRole', 'carousel'));
  // the header above the slides, not a slide: the authored Title / Text / Button Blocks before the
  // first slide, else the section's Title, Description and CTA fields
  const contents = [...block.children];
  const blockClasses = contents.map((content) => [...(content.firstElementChild?.classList || [])]);
  const headerSize = headerCount(blockClasses);
  let intro;
  if (headerSize) {
    INTRO_KEYS.forEach((key) => delete block.dataset[key]);
    intro = buildAuthoredIntro(contents.slice(0, headerSize), id);
  } else intro = buildIntro(block, t, id);
  const slideContents = contents.slice(headerSize);
  // the region's name: the Accessible name, else the Title, else "Carousel"
  const title = intro?.querySelector(`#${id}-title`);
  if (!block.hasAttribute('aria-label')) {
    if (title) block.setAttribute('aria-labelledby', title.id);
    else block.setAttribute('aria-label', t('carousel', 'Carousel'));
  }

  // slides are groups (WAI-ARIA carousel pattern), so the track isn't a list
  const track = document.createElement('div');
  track.className = 'gen-carousel-slides';
  track.id = `${id}-slides`;
  // a scrolling region keyboard users can focus (arrow keys scroll it)
  track.tabIndex = 0;
  track.setAttribute('aria-live', 'polite');

  const slides = slideContents.map((content, i) => {
    const slide = document.createElement('div');
    slide.className = 'gen-carousel-slide';
    slide.id = `${id}-slide-${i + 1}`;
    slide.dataset.cmpId = slide.id;
    slide.setAttribute('role', 'group');
    slide.setAttribute('aria-roledescription', t('slideRole', 'slide'));
    slide.setAttribute('aria-label', t('slideOf', '{n} of {total}', { n: i + 1, total: slideContents.length }));
    slide.append(content);
    track.append(slide);
    return slide;
  });
  // the slides and controls; pinned while the page scrolls through a Sticky Scroll runway
  const stage = document.createElement('div');
  stage.className = 'gen-carousel-stage';
  stage.append(track);
  block.replaceChildren(...[intro, stage].filter(Boolean));

  if (slides.length < 2) {
    slides[0]?.classList.add('gen-carousel-slide-active');
    return;
  }

  let current = 0;
  // Arrow navigation style (gen-carousel-controls.js); carousels without a wired style: the
  // arrows inline with the dots in the bar below the slides
  const arrowStyle = readArrowStyle(block.classList);
  const layout = { ...controlsLayout({ nav, arrowStyle }), ...controlsExtras({ nav, arrowStyle }) };
  const dotSets = [];
  // the slide counter of the Counter with Arrows bar ("01 / 05")
  let counter = null;
  const twoDigits = (n) => String(n).padStart(2, '0');
  // previous / next buttons; without wrap-around (Overlay Circle Chevrons) disabled at the ends
  const arrowButtons = [];
  const clamp = (index) => Math.max(0, Math.min(slides.length - 1, index));

  const setCurrent = (index) => {
    // a change of slide in the data layer (not the first slide on load)
    if (index !== current && slides[index]) {
      pushComponentEvent('cmp:show', slides[index].dataset.cmpId, { position: index + 1 });
    }
    current = index;
    const editing = isEditing();
    slides.forEach((slide, i) => {
      const active = i === index;
      slide.classList.toggle('gen-carousel-slide-active', active);
      // keep keyboard focus out of slides that are scrolled out of view
      slide.inert = !active && !editing;
      // media of a slide that is no longer shown stops (videos, YouTube, Vimeo)
      if (!active) pauseMedia(slide);
    });
    dotSets.forEach((set) => set.forEach((dot, i) => dot.setAttribute('aria-current', i === index ? 'true' : 'false')));
    if (counter) counter.textContent = `${twoDigits(index + 1)} / ${twoDigits(slides.length)}`;
    if (!layout.loop) {
      // aria-disabled (not disabled): a focused arrow keeps the focus at the first / last slide
      arrowButtons.forEach((button) => {
        const end = button.classList.contains('gen-carousel-prev') ? 0 : slides.length - 1;
        if (index === end) button.setAttribute('aria-disabled', 'true');
        else button.removeAttribute('aria-disabled');
        // White Circle Arrows hide the end arrow: its focus moves to the other arrow
        if (layout.hideEnds && index === end && document.activeElement === button) {
          const sameBar = (other) => other.parentElement === button.parentElement;
          arrowButtons.find((other) => other !== button && sameBar(other))
            ?.focus({ preventScroll: true });
        }
      });
    }
  };

  // while a navigation scrolls to a slide, the slides passed on the way aren't "shown"
  let target = null;
  let targetTimer;
  const goTo = (index) => {
    const i = (index + slides.length) % slides.length;
    target = i;
    clearTimeout(targetTimer);
    targetTimer = setTimeout(() => { target = null; }, 1000);
    track.scrollTo({ left: slides[i].offsetLeft, behavior: scrollBehavior() });
    setCurrent(i);
    return i;
  };

  // Sticky Scroll Teaser: true while the page scroll drives the slides (see below)
  let scrollDriven = false;
  let scrollToSlide = null;
  // the controls: in scroll-driven mode they scroll the page to the slide's step, so the
  // slide, the dots and the scroll position stay in step (no wrap around: the runway has ends)
  // the slide a control scrolls to, until the page gets there (two quick clicks move two slides)
  let pending = null;
  let pendingTimer;
  const position = () => (scrollDriven && pending !== null ? pending : current);
  // returns the slide navigated to
  const navigate = (index) => {
    if (!scrollDriven) return goTo(layout.loop ? index : clamp(index));
    const i = clamp(index);
    pending = i;
    clearTimeout(pendingTimer);
    pendingTimer = setTimeout(() => { pending = null; }, 1500);
    scrollToSlide(i);
    return i;
  };

  // autoplay: runs for Auto and Manual and Auto, pauses while the pointer is over the
  // slides, while keyboard focus is inside, off screen, in a hidden tab and in the editor;
  // the scroll drives a Sticky Scroll carousel instead (no autoplay while it does)
  let timer;
  let userPaused = !nav.auto || prefersReducedMotion();
  let hovered = false;
  let focused = false;
  let onScreen = true;
  const toggles = [];

  const playing = () => nav.auto && !userPaused && !scrollDriven;
  const stop = () => {
    clearTimeout(timer);
    timer = null;
  };
  const schedule = () => {
    stop();
    if (!playing() || hovered || focused || !onScreen || document.hidden) return;
    if (isEditing() || !block.isConnected) return;
    timer = setTimeout(() => {
      if (!block.isConnected) return;
      goTo(current + 1);
      schedule();
    }, interval);
  };

  const updateToggle = () => {
    const label = playing() ? t('pauseSlides', 'Pause slides') : t('playSlides', 'Play slides');
    toggles.forEach((toggle) => {
      toggle.setAttribute('aria-label', label);
      decorateButton(toggle, {
        view: 'icon', type: 'secondary', icon: playing() ? 'pause' : 'play', title: label,
      });
      // the data layer reads the action a click takes (before the click handler runs)
      toggle.dataset.cmpInteraction = playing() ? 'pause' : 'play';
    });
    // announce slide changes only when they are made by the user
    track.setAttribute('aria-live', playing() ? 'off' : 'polite');
  };

  // the controls: the bar and the arrows of the style, kept in step
  const createToggle = () => {
    const toggle = createIconButton({ className: 'gen-carousel-toggle', label: t('pauseSlides', 'Pause slides'), icon: 'pause' });
    toggle.setAttribute('aria-controls', track.id);
    toggle.addEventListener('click', () => {
      userPaused = !userPaused;
      updateToggle();
      schedule();
    });
    toggles.push(toggle);
    return toggle;
  };

  const { prev: prevIcon, next: nextIcon, type: arrowType } = ARROW_STYLES[arrowStyle];
  const createArrows = () => {
    const prev = createIconButton({
      className: 'gen-carousel-prev', label: t('previousSlide', 'Previous slide'), icon: prevIcon, type: arrowType,
    });
    const next = createIconButton({
      className: 'gen-carousel-next', label: t('nextSlide', 'Next slide'), icon: nextIcon, type: arrowType,
    });
    prev.dataset.cmpInteraction = 'previous';
    next.dataset.cmpInteraction = 'next';
    prev.setAttribute('aria-controls', track.id);
    next.setAttribute('aria-controls', track.id);
    prev.addEventListener('click', () => { navigate(position() - 1); schedule(); });
    next.addEventListener('click', () => { navigate(position() + 1); schedule(); });
    arrowButtons.push(prev, next);
    return [prev, next];
  };

  const createDots = () => {
    const dots = document.createElement('ul');
    dots.className = 'gen-carousel-dots';
    const set = slides.map((slide, i) => {
      const li = document.createElement('li');
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'gen-carousel-dot';
      dot.setAttribute('aria-label', t('showSlide', 'Show slide {n} of {total}', { n: i + 1, total: slides.length }));
      dot.setAttribute('aria-controls', slide.id);
      dot.addEventListener('click', () => {
        navigate(i);
        schedule();
      });
      li.append(dot);
      dots.append(li);
      return dot;
    });
    dotSets.push(set);
    return dots;
  };

  // the bar below the slides: pause / play (Auto modes), the dots, the arrows beside them if inline
  const createBar = () => {
    const bar = document.createElement('div');
    bar.className = 'gen-carousel-controls gen-carousel-controls-bottom';
    if (nav.auto) bar.append(createToggle());
    if (layout.arrows === 'counter') {
      // Counter with Arrows: the counter on the left, the arrows on the right, no dots
      counter = document.createElement('p');
      counter.className = 'gen-carousel-counter';
      const arrows = document.createElement('div');
      arrows.className = 'gen-carousel-counter-arrows';
      arrows.append(...createArrows());
      bar.classList.add('gen-carousel-controls-counter');
      bar.append(counter, arrows);
    } else if (layout.arrows === 'inline') {
      const [prev, next] = createArrows();
      bar.append(prev, createDots(), next);
    } else if (layout.dots) {
      bar.append(createDots());
    }
    // a style without dots (White Circle Arrows) has a bar only for the pause / play button
    return bar.children.length ? bar : null;
  };

  // the arrows on, beside or above the slides; a frame around the track positions them
  let frame = null;
  if (['overlay', 'outside'].includes(layout.arrows)) {
    frame = document.createElement('div');
    frame.className = 'gen-carousel-frame';
    track.replaceWith(frame);
    frame.append(track);
  }
  if (['overlay', 'outside'].includes(layout.arrows)) {
    const arrows = document.createElement('div');
    arrows.className = `gen-carousel-arrows gen-carousel-arrows-${layout.arrows}`;
    arrows.append(...createArrows());
    frame.append(arrows);
  }
  if (layout.arrows === 'header') {
    const header = document.createElement('div');
    header.className = 'gen-carousel-header';
    header.append(...createArrows());
    stage.prepend(header);
  }
  const bar = createBar();
  if (bar) stage.append(bar);
  if (toggles.length) updateToggle();

  if (nav.manual) {
    block.addEventListener('keydown', (e) => {
      // the arrow keys belong to the controls; widgets inside slides keep theirs
      const controls = e.target.closest('.gen-carousel-controls, .gen-carousel-arrows, .gen-carousel-header');
      if (!['ArrowLeft', 'ArrowRight'].includes(e.key) || !controls) return;
      e.preventDefault();
      const index = navigate(position() + (e.key === 'ArrowLeft' ? -1 : 1));
      // focus moves to the current dot when the focus is in the bar
      controls.querySelectorAll('.gen-carousel-dot')[index]?.focus({ preventScroll: true });
    });
  }

  // follow swipes and scrolling: the slide that is mostly in view is the current one
  const slideObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const i = slides.indexOf(entry.target);
      if (target !== null && i !== target) return;
      if (i === target) target = null;
      setCurrent(i);
    });
  }, { root: track, threshold: 0.6 });
  slides.forEach((slide) => slideObserver.observe(slide));

  watchVisibility(block, (visible) => {
    onScreen = visible;
    schedule();
  }, { threshold: 0.25 });

  // the frame holds the arrows on the slides: hovering them also pauses the rotation
  const hoverArea = frame || track;
  hoverArea.addEventListener('pointerenter', () => { hovered = true; stop(); });
  hoverArea.addEventListener('pointerleave', () => { hovered = false; schedule(); });
  block.addEventListener('focusin', (e) => {
    // pointer clicks on controls and the pause / play button don't pause the rotation
    focused = !toggles.includes(e.target) && e.target.matches(':focus-visible');
    schedule();
  });
  block.addEventListener('focusout', (e) => {
    if (block.contains(e.relatedTarget)) return;
    focused = false;
    schedule();
  });
  document.addEventListener('visibilitychange', schedule);

  // Sticky Scroll Teaser: the stage is pinned (CSS position: sticky) in a runway as tall as the
  // stage plus one step per slide; an IntersectionObserver reports which step crosses the
  // middle of the viewport, so the page is never measured while it scrolls, and scrolling up
  // goes back through the slides. After the last step the runway ends and the page scrolls on.
  if (block.classList.contains(STICKY_SCROLL)) {
    const runway = document.createElement('div');
    runway.className = 'gen-carousel-runway';
    runway.style.setProperty('--gen-carousel-slides', slides.length);
    const steps = slides.map((slide, i) => {
      const step = document.createElement('div');
      step.className = 'gen-carousel-step';
      step.setAttribute('aria-hidden', 'true');
      step.style.setProperty('--gen-carousel-step-index', i);
      return step;
    });
    runway.append(stage, ...steps);
    block.append(runway);

    const inView = new Set();
    const stepObserver = new IntersectionObserver((entries) => {
      entries.forEach(({ target: step, isIntersecting }) => {
        const i = steps.indexOf(step);
        if (isIntersecting) inView.add(i);
        else inView.delete(i);
      });
      const index = stepIndex(inView, current);
      if (index === pending) pending = null;
      if (scrollDriven && index !== current) goTo(index);
    }, { rootMargin: '-50% 0px -50% 0px' });

    // a control scrolls the page to the middle of the slide's step (measured on the click only)
    scrollToSlide = (index) => {
      const stickyTop = parseFloat(getComputedStyle(stage).top) || 0;
      const step = (runway.offsetHeight - stage.offsetHeight) / slides.length;
      const pinStart = runway.getBoundingClientRect().top + window.scrollY - stickyTop;
      window.scrollTo({
        top: slideScrollTop({
          index, slides: slides.length, pinStart, step,
        }),
        behavior: scrollBehavior(),
      });
    };

    const desktop = window.matchMedia(STICKY_SCROLL_MEDIA);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    // a slide taller than the pinned stage (a long title on a short screen) would be cut off:
    // then it is the standard carousel until the window changes size
    let fits = true;
    let unfitSize = '';
    const windowSize = () => `${window.innerWidth}x${window.innerHeight}`;
    const updateMode = () => {
      const on = scrollDrivenAllowed({
        slides: slides.length,
        desktop: desktop.matches,
        reducedMotion: reducedMotion.matches,
        // Universal Editor: off in Edit mode (its class on <html>) so slides stay editable; the
        // editor's Preview mode plays it
        editor: isEditing(),
        hidden: block.classList.contains('hideblock'),
        fits,
      });
      if (on === scrollDriven) return;
      scrollDriven = on;
      block.classList.toggle('gen-carousel-scroll-driven', on);
      inView.clear();
      if (on) steps.forEach((step) => stepObserver.observe(step));
      else stepObserver.disconnect();
      // the scroll replaces autoplay: its pause / play button returns with the swipe carousel
      if (toggles.length) updateToggle();
      schedule();
    };
    // the fit check: the slides and their blocks report their size after layout (fonts, images,
    // the window, the header's space), never while the page scrolls; read only while pinned
    const fitObserver = new ResizeObserver(() => {
      if (!scrollDriven || slidesFit(slides)) return;
      fits = false;
      unfitSize = windowSize();
      updateMode();
    });
    slides.forEach((slide) => {
      fitObserver.observe(slide);
      [...slide.querySelectorAll(':scope > * > *')].forEach((el) => fitObserver.observe(el));
    });
    // another window size may fit: pinned again, and measured again by the observer
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (fits || windowSize() === unfitSize) return;
        fits = true;
        updateMode();
      }, 200);
    });
    desktop.addEventListener('change', updateMode);
    reducedMotion.addEventListener('change', updateMode);
    // the editor sets its Edit / Preview mode class after the page has loaded and on each switch
    new MutationObserver(updateMode).observe(document.documentElement, { attributeFilter: ['class'] });
    updateMode();
  }

  // Universal Editor: show the slide of the component selected in the editor
  block.addEventListener('aue:ui-select', (e) => {
    if (!e.detail?.selected) return;
    const index = slides.findIndex((slide) => slide.contains(e.target));
    if (index >= 0) goTo(index);
  });

  setCurrent(0);
  schedule();
}
