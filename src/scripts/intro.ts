import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { $, $$, isRendered, markIntroSeen, root, type IntroMode } from './env';

gsap.registerPlugin(SplitText);

/** Where each hero card starts, partly off screen. */
const PROP_FROM: Record<string, { x: number; y: number; rotation: number }> = {
  tl: { x: -240, y: -150, rotation: -10 },
  tr: { x: 240, y: -150, rotation: 10 },
  bl: { x: -240, y: 170, rotation: 8 },
  br: { x: 240, y: 170, rotation: -8 },
  rm: { x: 260, y: 0, rotation: 6 },
};

const fadeTargets = () => $$('[data-intro-fade], [data-nav-item]').filter(isRendered);

function finish() {
  root.dataset.intro = 'done';
  gsap.set(fadeTargets(), { clearProps: 'opacity,visibility,transform' });
  gsap.set($$('[data-hero-cta], [data-prop]'), { clearProps: 'opacity,visibility,transform' });
  const preloader = $('[data-preloader]');
  if (preloader) preloader.style.display = 'none';
}

/**
 * Opening sequence. Resolves when the hero is fully interactive.
 *  full  ~2.2s master timeline (first visit per session)
 *  quick ~0.4s fade (repeat visits)
 *  none  nothing (reduced motion / failsafe)
 */
export function playIntro(mode: IntroMode): Promise<void> {
  if (mode === 'none') return Promise.resolve();
  if (mode === 'quick') return playQuick();
  return playFull();
}

function playQuick(): Promise<void> {
  return new Promise((resolve) => {
    const nav = $$('[data-nav-item]').filter(isRendered);
    const content = $$('[data-intro-fade]').filter(isRendered);
    gsap
      .timeline({
        onComplete: () => {
          finish();
          resolve();
        },
      })
      .fromTo(content, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.32, stagger: 0.012, ease: 'power2.out' }, 0)
      .fromTo(nav, { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.3, stagger: 0.02, ease: 'power2.out' }, 0.06);
  });
}

function playFull(): Promise<void> {
  markIntroSeen();

  const preloader = $('[data-preloader]');
  const logo = $('[data-preloader-logo]');
  const line = $('[data-preloader-line]');
  const phrases = $$('[data-phrase]');
  const first = phrases[0];
  const h1 = $('[data-hero-h1]');
  const sub = $('[data-hero-sub]');
  const tagline = $('[data-hero-tagline]');
  const trust = $('[data-hero-trust]');
  const cue = $('[data-scroll-cue]');
  const ctas = $$('[data-hero-cta]');
  const navItems = $$('[data-nav-item]').filter(isRendered);
  const props = $$('[data-prop]').filter(isRendered);
  const flowPaths = $$<SVGPathElement>('[data-flow-path]');

  const finalColor = getComputedStyle(first).color;
  const grey = getComputedStyle(root).getPropertyValue('--intro-grey').trim() || '#c3cdc8';

  const taglineSplit = SplitText.create($$('[data-split-chars]'), { type: 'words,chars' });
  const h1Split = h1 ? SplitText.create(h1, { type: 'words', mask: 'words' }) : null;

  gsap.set(phrases.slice(1), { autoAlpha: 0 });
  gsap.set(flowPaths, { attr: { 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 } });

  return new Promise((resolve) => {
    const tl = gsap.timeline({
      defaults: { ease: 'power3.out' },
      onComplete: () => {
        taglineSplit.revert();
        h1Split?.revert();
        finish();
        resolve();
      },
    });

    // a. 0–0.5s: wordmark fades in at the nav-logo position, progress line runs.
    tl.to(logo, { opacity: 1, duration: 0.35, ease: 'power2.out' }, 0)
      .fromTo(line, { scaleX: 0 }, { scaleX: 1, duration: 0.38, ease: 'power2.inOut' }, 0)

      // b. 0.35–0.85s: overlay lifts to reveal the page (the big, blurred grey
      //    phrase is visible for a beat before it starts to settle).
      .fromTo(
        preloader,
        { clipPath: 'inset(0% 0% 0% 0%)' },
        { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.5, ease: 'power3.inOut' },
        0.35,
      )

      // c. 0.72–1.62s: phrase 1 settles from oversized, skewed, blurred and grey.
      .fromTo(
        first,
        { scale: 1.6, skewX: -12, filter: 'blur(12px)', opacity: 0.25, color: grey },
        {
          scale: 1,
          skewX: 0,
          filter: 'blur(0px)',
          opacity: 1,
          color: finalColor,
          duration: 0.9,
          ease: 'expo.out',
          clearProps: 'filter,color,transform',
        },
        0.72,
      )

      // Flow lines draw on behind everything.
      .to(flowPaths, { attr: { 'stroke-dashoffset': 0 }, duration: 1.5, stagger: 0.06, ease: 'power2.inOut' }, 0.6)

      // e. 1.0–2.2s: cards slide in from their corners.
      .from(
        props,
        {
          x: (_, el: HTMLElement) => (getComputedStyle(el).position === 'absolute' ? PROP_FROM[el.dataset.prop!]?.x : 0),
          y: (_, el: HTMLElement) => (getComputedStyle(el).position === 'absolute' ? PROP_FROM[el.dataset.prop!]?.y : 24),
          rotation: (_, el: HTMLElement) =>
            getComputedStyle(el).position === 'absolute' ? PROP_FROM[el.dataset.prop!]?.rotation : 0,
          opacity: 0,
          duration: 0.9,
          stagger: 0.08,
        },
        1.0,
      )

      // Real H1 and subhead.
      .from(h1Split?.words ?? [], { yPercent: 110, duration: 0.8, ease: 'expo.out', stagger: 0.035 }, 1.1)
      .from(sub, { y: 18, opacity: 0, duration: 0.6 }, 1.3)

      // d. 1.2–1.8s: tagline fades up; CTAs come from 40% to full.
      .from(tagline, { opacity: 0, duration: 0.4 }, 1.15)
      .from(taglineSplit.chars, { yPercent: 60, opacity: 0, duration: 0.45, stagger: { amount: 0.3 } }, 1.2)
      .fromTo(ctas, { opacity: 0.4, y: 12 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.08 }, 1.2)
      .from(trust, { opacity: 0, y: 10, duration: 0.5 }, 1.4)

      // f. Nav items fade down in sequence at the end.
      .from(navItems, { y: -14, opacity: 0, duration: 0.45, stagger: 0.06 }, 1.7)
      .from(cue, { opacity: 0, duration: 0.5 }, 1.8);
  });
}
