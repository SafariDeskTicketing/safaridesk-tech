/**
 * Hero entrance timeline + scroll parallax (GSAP + ScrollTrigger).
 * All timings come from src/content/site.ts. The slide plays once and holds
 * on the final headline. Skipped entirely for prefers-reduced-motion.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { site } from '../content/site';

declare global {
  interface Window {
    __heroStarted?: boolean;
  }
}

gsap.registerPlugin(ScrollTrigger);

const root = document.documentElement;
const hero = document.querySelector<HTMLElement>('[data-hero]');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Size of one grid pixel in CSS px (the --u variable). */
function gridUnit(el: HTMLElement) {
  const probe = document.createElement('div');
  probe.style.cssText = 'position:absolute;visibility:hidden;width:calc(1000 * var(--u));height:0';
  el.appendChild(probe);
  const u = probe.getBoundingClientRect().width / 1000;
  probe.remove();
  return u || 1;
}

const isShown = (el: Element) => el.getClientRects().length > 0;
const s = (ms: number) => ms / 1000;

function playIntro(hero: HTMLElement) {
  const T = site.timing;
  const u = gridUnit(hero);
  const W = hero.clientWidth;
  const H = hero.clientHeight;
  const tp = T.perspective;

  const stage = hero.querySelector<HTMLElement>('[data-stage]')!;
  const headlines = [...hero.querySelectorAll<HTMLElement>('[data-headline]')];
  const tagline = hero.querySelector<HTMLElement>('[data-tagline]')!;
  const button = hero.querySelector<HTMLElement>('[data-button]')!;
  const props = [...hero.querySelectorAll<HTMLElement>('[data-prop-anim]')].filter(isShown);
  const animated = [stage, ...headlines, tagline, button, ...props];

  gsap.set(animated, { willChange: 'transform, opacity' });

  const tl = gsap.timeline({
    onComplete: () => gsap.set(animated, { willChange: 'auto' }),
  });

  // Whole slide fades in.
  tl.fromTo(stage, { opacity: 0 }, { opacity: 1, duration: s(T.stageFade.duration), ease: 'none' }, 0);
  root.classList.remove('hero-motion');

  // Three 3D headline flips, stacked in one spot. The last one stays.
  const hin = T.headlineIn;
  const hout = T.headlineOut;
  headlines.forEach((el, i) => {
    const [inAt, outAt] = T.headlines[i];
    tl.fromTo(
      el,
      { y: hin.from.y * u, scale: hin.from.scale, rotationX: hin.from.rotationX, autoAlpha: 0, transformPerspective: tp },
      { y: 0, scale: 1, rotationX: 0, autoAlpha: 1, duration: s(hin.duration), ease: hin.ease },
      s(inAt),
    );
    if (outAt !== null) {
      tl.to(
        el,
        {
          y: hout.to.y * u,
          scale: hout.to.scale,
          rotationX: hout.to.rotationX,
          autoAlpha: 0,
          duration: s(hout.duration),
          ease: hout.ease,
        },
        s(outAt),
      );
    }
  });

  const tg = T.tagline;
  tl.fromTo(
    tagline,
    { y: tg.from.y * u, scale: tg.from.scale, rotationX: tg.from.rotationX, autoAlpha: 0, transformPerspective: tp },
    { y: 0, scale: 1, rotationX: 0, autoAlpha: 1, duration: s(tg.duration), ease: tg.ease },
    s(tg.start),
  );

  const bt = T.button;
  tl.fromTo(
    button,
    { y: bt.from.y * u, rotationX: bt.from.rotationX, autoAlpha: 0, transformPerspective: tp },
    { y: 0, rotationX: 0, autoAlpha: 1, duration: s(bt.duration), ease: bt.ease },
    s(bt.start),
  );

  // Props fly in from fully off screen and rotate into place.
  props.forEach((img) => {
    const box = img.closest<HTMLElement>('[data-prop]')!;
    const left = box.offsetLeft;
    const top = box.offsetTop;
    const d = img.dataset;
    let x = 0;
    let y = Number(d.fromY) * u;
    if (d.from === 'left') x = -(left + box.offsetWidth);
    if (d.from === 'right') x = W - left;
    if (d.from === 'bottom') y = H - top;
    tl.fromTo(
      img,
      { x, y, rotation: Number(d.rotateFrom), transformPerspective: tp },
      { x: 0, y: 0, rotation: Number(d.rotateTo), duration: s(Number(d.duration)), ease: T.propEase },
      s(Number(d.start)),
    );
  });

  return tl;
}

/** Each layer moves scrollY * level / 100 as the hero scrolls out. */
function scrollParallax(hero: HTMLElement) {
  const layers = [...hero.querySelectorAll<HTMLElement>('[data-pxl]')];
  gsap.to(layers, {
    y: (_: number, el: HTMLElement) => (hero.offsetHeight * Number(el.dataset.pxl)) / 100,
    ease: 'none',
    scrollTrigger: {
      trigger: hero,
      start: 'top top',
      end: 'bottom top',
      scrub: true,
      invalidateOnRefresh: true,
      onToggle: (self) => gsap.set(layers, { willChange: self.isActive ? 'transform' : 'auto' }),
    },
  });
}

if (hero && !reduced) {
  window.__heroStarted = true;
  try {
    playIntro(hero);
    scrollParallax(hero);
  } catch (err) {
    console.error('[hero]', err);
    root.classList.remove('hero-motion');
  }
} else {
  root.classList.remove('hero-motion');
}
