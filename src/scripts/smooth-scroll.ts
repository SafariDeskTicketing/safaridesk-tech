import Lenis from 'lenis';
import { gsap } from 'gsap';
import { root } from './env';

let lenis: Lenis | null = null;

function headerOffset() {
  return parseFloat(getComputedStyle(root).getPropertyValue('--header-h-compact')) || 64;
}

/** Smooth-scroll to an in-page hash, landing below the fixed header. */
export function scrollToHash(hash: string) {
  const isTop = hash === '#top';
  const target = isTop ? null : document.getElementById(decodeURIComponent(hash.slice(1)));
  if (!isTop && !target) return false;

  if (lenis) {
    // Lenis already subtracts html's scroll-padding-top (= compact header height).
    lenis.scrollTo(isTop ? 0 : target!, { duration: 1.2 });
  } else {
    const offset = isTop ? 0 : -headerOffset();
    const top = isTop ? 0 : target!.getBoundingClientRect().top + window.scrollY + offset;
    window.scrollTo({ top, behavior: 'auto' });
  }

  if (history.replaceState) history.replaceState(null, '', isTop ? location.pathname : hash);

  // Move keyboard focus to the destination without a second jump.
  if (target) {
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  }
  return true;
}

function onClick(event: MouseEvent) {
  if (event.defaultPrevented || event.button !== 0) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = (event.target as Element | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
  if (!link) return;
  const hash = link.getAttribute('href') ?? '';
  if (hash.length < 2 || hash === '#main') return; // skip link keeps native behaviour
  if (scrollToHash(hash)) event.preventDefault();
}

export function initSmoothScroll(reduced: boolean) {
  if (!reduced) {
    lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });
    gsap.ticker.add((time) => lenis?.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  document.addEventListener('click', onClick);
}

export function lockScroll() {
  lenis?.stop();
  root.classList.add('scroll-locked');
}

export function unlockScroll() {
  root.classList.remove('scroll-locked');
  lenis?.start();
}
