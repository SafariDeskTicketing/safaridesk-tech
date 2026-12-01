/**
 * Client entry. Astro bundles this into a deferred module, so GSAP and Lenis
 * only ever load in the browser.
 */
import { $, getIntroMode, reducedMotion, root } from './env';
import { initSmoothScroll } from './smooth-scroll';
import { initNav } from './nav';
import { initMobileMenu } from './mobile-menu';
import { playIntro } from './intro';
import { startHeadlineCycle } from './headline-cycle';
import { initHeroMotion, initMagnetic } from './hero-props';

declare global {
  interface Window {
    __sdIntroStarted?: boolean;
  }
}

window.__sdIntroStarted = true;

const reduced = reducedMotion.matches;
// The failsafe in Base.astro may already have switched to "none" on a very slow load.
const mode = getIntroMode();

initSmoothScroll(reduced);
initNav();
initMobileMenu();

const afterIntro = () => {
  if (reduced) return; // static: final phrase, no cycle, no parallax or float
  if (mode === 'none') root.dataset.intro = 'done';
  startHeadlineCycle(mode === 'none' ? 'last' : 'first');
  initHeroMotion();
  initMagnetic();
};

playIntro(mode)
  .catch((error) => {
    console.error('[intro]', error);
    root.dataset.intro = 'none';
    const preloader = $('[data-preloader]');
    if (preloader) preloader.style.display = 'none';
  })
  .then(afterIntro);
