/**
 * "What we do" statement, a compact block just under the hero (no pin).
 * Words light up in order as the paragraph scrolls through the viewport and
 * grey back out in reverse on the way up:
 *   progress = clamp((vh*0.85 - rect.top) / (rect.height + vh*0.5), 0, 1)
 *   lit words = round(progress * count * 1.15), clamped
 * Updated on scroll via requestAnimationFrame (Lenis drives window scroll, so
 * the native scroll event still fires).
 * prefers-reduced-motion / no JS: every word lit.
 */
import { site } from '../content/site';

const section = document.querySelector<HTMLElement>('[data-statement]');
const text = section?.querySelector<HTMLElement>('[data-statement-text]');
const words = section ? [...section.querySelectorAll<HTMLElement>('[data-sw]')] : [];
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (section && text && words.length && !reduced) {
  section.classList.add('is-animated');
  const N = words.length;
  const ahead = site.about.lightAhead;
  let lit = 0;

  const setProgress = (p: number) => {
    const next = Math.max(0, Math.min(N, Math.round(p * N * ahead)));
    if (next === lit) return;
    // Only touch the words that change.
    const [from, to, on] = next > lit ? [lit, next, true] : [next, lit, false];
    for (let i = from; i < to; i++) words[i].classList.toggle('is-lit', on);
    lit = next;
  };

  let raf = 0;
  const update = () => {
    raf = 0;
    const r = text.getBoundingClientRect();
    const vh = window.innerHeight;
    setProgress(Math.max(0, Math.min(1, (vh * 0.85 - r.top) / (r.height + vh * 0.5))));
  };
  const schedule = () => {
    if (!raf) raf = requestAnimationFrame(update);
  };
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  document.fonts?.ready.then(schedule);
  update();
}
