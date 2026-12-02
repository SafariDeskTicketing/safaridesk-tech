/**
 * Site-wide "lazy" smooth scroll (Lenis) driven by the GSAP ticker so it stays
 * in sync with ScrollTrigger. Wheel is smoothed; touch scrolling stays native.
 * prefers-reduced-motion: no Lenis, native scrolling (anchors use CSS
 * scroll-padding and instant jumps).
 */
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const HEADER_OFFSET = 80;
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const lenis: Lenis | null = reduced
  ? null
  : new Lenis({
      lerp: 0.09,
      smoothWheel: true,
      syncTouch: false, // touch scrolling stays native
      anchors: false, // anchor clicks handled below (with the header offset)
    });

if (lenis) {
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

/** Jump to the very top with no animation (used on load). */
export function jumpToTop() {
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
  else window.scrollTo(0, 0);
}

export function stopScroll() {
  lenis?.stop();
}
export function startScroll() {
  lenis?.start();
}

/** Smooth-scroll to "#id" (or "#top"), landing 80px below the top. */
export function scrollToHash(hash: string) {
  const isTop = hash === '#top';
  const target = isTop ? null : document.getElementById(decodeURIComponent(hash.slice(1)));
  if (!isTop && !target) return false;
  if (lenis) {
    lenis.scrollTo(isTop ? 0 : target!, { offset: isTop ? 0 : -HEADER_OFFSET });
  } else {
    const top = isTop ? 0 : target!.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET;
    window.scrollTo({ top, behavior: 'auto' });
  }
  history.replaceState(null, '', isTop ? location.pathname + location.search : hash);
  if (target) {
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  }
  return true;
}

// Nav links, menu links, the logo and the hero scroll cue.
document.addEventListener('click', (e) => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const link = (e.target as Element | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
  if (!link) return;
  const hash = link.getAttribute('href') ?? '';
  if (hash.length < 2 || hash === '#main') return; // skip link keeps native focus behaviour
  if (scrollToHash(hash)) e.preventDefault();
});
