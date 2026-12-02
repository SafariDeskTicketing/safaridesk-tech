/**
 * "What we do" statement, just under the hero. Words light up in order as you
 * scroll and grey back out in reverse on the way up.
 *  - from 768px the stage pins for "+=70%" while the last words light
 *  - phones: no pin, the words light as the paragraph scrolls through
 *   lit words = round(progress * count * lightAhead), clamped
 * prefers-reduced-motion / no JS: every word lit, no pin.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { site } from '../content/site';

gsap.registerPlugin(ScrollTrigger);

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

  const mm = gsap.matchMedia();
  mm.add('(min-width: 768px)', () => {
    section.classList.add('is-pinned');
    const pin = ScrollTrigger.create({ trigger: section, start: 'top top', end: '+=70%', pin: true, pinSpacing: true });
    // Lighting starts as the paragraph comes into view and ends with the pin.
    const light = ScrollTrigger.create({
      trigger: section,
      start: 'top 30%',
      end: () => pin.end,
      onUpdate: (self) => setProgress(self.progress),
      onRefresh: (self) => setProgress(self.progress),
    });
    return () => {
      pin.kill();
      light.kill();
      section.classList.remove('is-pinned');
    };
  });
  mm.add('(max-width: 767.98px)', () => {
    const light = ScrollTrigger.create({
      trigger: text,
      start: 'top 85%',
      end: 'bottom 35%',
      onUpdate: (self) => setProgress(self.progress),
      onRefresh: (self) => setProgress(self.progress),
    });
    return () => light.kill();
  });
}
