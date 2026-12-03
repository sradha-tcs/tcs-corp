import { decorateButton } from '../../decorators/button-decorator.js';
import { createIconButton } from '../../decorators/icon-button-decorator.js';
import { pushComponentEvent } from '../../utils/analytics.js';
import {
  isEditing, isInEditor, prefersReducedMotion, scrollBehavior,
} from '../../utils/environment.js';
import { pauseMedia } from '../../utils/media.js';
import { watchVisibility } from '../../utils/viewport.js';
import { uniqueId } from '../../utils/ids.js';
import { getPlaceholders } from '../../utils/placeholders.js';
import {
  STICKY_SCROLL, STICKY_SCROLL_MEDIA, scrollDrivenAllowed, slideScrollTop, stepIndex,
} from './gen-carousel-scroll.js';
import {
  ARROW_STYLES, controlsLayout, readArrowStyle, readControlBars,
} from './gen-carousel-controls.js';

/*
 * Gen Carousel: built by scripts.js from a Gen Carousel section. Every child of the block is a
 * slide, whatever it contains (a Hero, a Teaser or any other block the section allows), so the
 * carousel never depends on the markup of its slides.
 *
 * Style Sticky Scroll Teaser (class sticky-scroll): on desktop the block is a scroll runway with
 * one step per slide; its stage (slides and controls) is pinned below the header while the page
 * scrolls through the runway, the step under the middle of the viewport is the current slide
 * (forwards and backwards), and after the last step the page scrolls on. On tablet and mobile,
 * for reduced motion, in Universal Editor and when hidden it is the standard carousel.
 */

/* Navigation block options: manual | auto | manual-auto */
const NAVIGATION_MODES = ['manual', 'auto', 'manual-auto'];
const DEFAULT_INTERVAL = 5; // seconds
const MIN_INTERVAL = 2; // seconds

function readNavigation(block) {
  const mode = NAVIGATION_MODES.find((name) => block.classList.contains(name)) || 'manual';
  return { manual: mode !== 'auto', auto: mode !== 'manual' };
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
  if (!block.hasAttribute('aria-label')) block.setAttribute('aria-label', t('carousel', 'Carousel'));

  // slides are groups (WAI-ARIA carousel pattern), so the track isn't a list
  const track = document.createElement('div');
  track.className = 'gen-carousel-slides';
  track.id = `${id}-slides`;
  // a scrolling region keyboard users can focus (arrow keys scroll it)
  track.tabIndex = 0;
  track.setAttribute('aria-live', 'polite');

  const contents = [...block.children];
  const slides = contents.map((content, i) => {
    const slide = document.createElement('div');
    slide.className = 'gen-carousel-slide';
    slide.id = `${id}-slide-${i + 1}`;
    slide.dataset.cmpId = slide.id;
    slide.setAttribute('role', 'group');
    slide.setAttribute('aria-roledescription', t('slideRole', 'slide'));
    slide.setAttribute('aria-label', t('slideOf', '{n} of {total}', { n: i + 1, total: contents.length }));
    slide.append(content);
    track.append(slide);
    return slide;
  });
  // the slides and controls; pinned while the page scrolls through a Sticky Scroll runway
  const stage = document.createElement('div');
  stage.className = 'gen-carousel-stage';
  stage.append(track);
  block.replaceChildren(stage);

  if (slides.length < 2) {
    slides[0]?.classList.add('gen-carousel-slide-active');
    return;
  }

  let current = 0;
  // Navigation arrow style and Pagination & pause bar position (gen-carousel-controls.js);
  // carousels authored before them: the arrows inline with the dots, the bar below the slides
  const arrowStyle = readArrowStyle(block.classList);
  const layout = controlsLayout({ nav, arrowStyle, bars: readControlBars(block.classList) });
  // every bar has its own dots; they all show the current slide
  const dotSets = [];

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
    if (!scrollDriven) return goTo(index);
    const i = Math.max(0, Math.min(slides.length - 1, index));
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

  // the controls: built per bar / placement, all kept in step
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

  // a bar: pause / play (Auto modes), then the dots, with the arrows beside them when inline
  const createBar = (where) => {
    const bar = document.createElement('div');
    bar.className = `gen-carousel-controls gen-carousel-controls-${where}`;
    if (nav.auto) bar.append(createToggle());
    const dots = layout.dots ? [createDots()] : [];
    if (layout.arrows === 'inline') {
      const [prev, next] = createArrows();
      bar.append(prev, ...dots, next);
    } else {
      bar.append(...dots);
    }
    return bar;
  };

  // the arrows on, beside or above the slides; a frame around the track positions them
  let frame = null;
  if (['overlay', 'outside'].includes(layout.arrows) || layout.floatingToggle) {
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
  if (layout.floatingToggle) {
    // no bar: moving content keeps its pause button (WCAG 2.2.2), on the slides
    const floating = document.createElement('div');
    floating.className = 'gen-carousel-controls gen-carousel-controls-floating';
    floating.append(createToggle());
    frame.append(floating);
  }
  const body = frame || track;
  if (layout.arrows === 'header') {
    const header = document.createElement('div');
    header.className = 'gen-carousel-header';
    header.append(...createArrows());
    stage.prepend(header);
  }
  if (layout.bars.includes('top')) body.before(createBar('top'));
  if (layout.bars.includes('bottom')) stage.append(createBar('bottom'));
  if (toggles.length) updateToggle();

  if (nav.manual) {
    block.addEventListener('keydown', (e) => {
      // the arrow keys belong to the controls; widgets inside slides keep theirs
      const controls = e.target.closest('.gen-carousel-controls, .gen-carousel-arrows, .gen-carousel-header');
      if (!['ArrowLeft', 'ArrowRight'].includes(e.key) || !controls) return;
      e.preventDefault();
      const index = navigate(position() + (e.key === 'ArrowLeft' ? -1 : 1));
      // focus moves to the current dot of the bar, if it has dots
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
    const updateMode = () => {
      const on = scrollDrivenAllowed({
        slides: slides.length,
        desktop: desktop.matches,
        reducedMotion: reducedMotion.matches,
        // Universal Editor: the instrumented section, or edit mode (its class on <html>)
        editor: isEditing() || isInEditor(block),
        hidden: block.classList.contains('hideblock'),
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
    desktop.addEventListener('change', updateMode);
    reducedMotion.addEventListener('change', updateMode);
    // the editor sets its edit mode class after the page has loaded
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
