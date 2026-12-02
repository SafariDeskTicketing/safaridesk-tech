/**
 * "What we do" statement: words light up in order as you scroll, and grey
 * back out in reverse when you scroll up.
 *  - >= 768px: the section is pinned (ScrollTrigger, start "top top",
 *    end "+=110%"); lit words = round(progress * count * 1.15), clamped.
 *  - < 768px: no pin; progress = clamp((vh*0.85 - rect.top) / (rect.height + vh*0.5), 0, 1),
 *    updated on scroll via requestAnimationFrame.
 *  - prefers-reduced-motion: all words lit, no pin.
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
    const st = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: site.about.pinEnd,
      pin: true,
      pinSpacing: true,
      onUpdate: (self) => setProgress(self.progress),
      onRefresh: (self) => setProgress(self.progress),
    });
    return () => st.kill();
  });

  mm.add('(max-width: 767.98px)', () => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = text.getBoundingClientRect();
      const vh = window.innerHeight;
      setProgress(Math.max(0, Math.min(1, (vh * 0.85 - r.top) / (r.height + vh * 0.5))));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
    };
  });

  // Fonts change the paragraph's height: re-measure pins once they're in.
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}
