import { gsap } from 'gsap';
import { $, $$ } from './env';

/**
 * Cycles the decorative display headline every N seconds.
 * Outgoing line skews, blurs and fades; incoming line arrives oversized and
 * skewed from the left, then settles. Pauses when the tab is hidden or the
 * hero is off screen.
 */
export function startHeadlineCycle(start: 'first' | 'last' = 'first') {
  const block = $('[data-cycle]');
  const hero = $('[data-hero]');
  if (!block || !hero) return;
  const phrases = $$('[data-phrase]', block);
  if (phrases.length < 2) return;

  const seconds = Number(block.dataset.cycleSeconds) || 3.2;
  let index = start === 'first' ? 0 : phrases.length - 1;
  let call: gsap.core.Tween | null = null;
  let heroVisible = true;

  gsap.set(phrases, { autoAlpha: 0 });
  gsap.set(phrases[index], { autoAlpha: 1 });

  const next = () => {
    const out = phrases[index];
    index = (index + 1) % phrases.length;
    const incoming = phrases[index];

    gsap
      .timeline()
      .to(out, {
        skewX: -10,
        x: 24,
        filter: 'blur(10px)',
        autoAlpha: 0,
        duration: 0.35,
        ease: 'power2.in',
      })
      .set(out, { clearProps: 'transform,filter' })
      .fromTo(
        incoming,
        { autoAlpha: 0.4, scaleX: 1.25, skewX: -12, x: -48, filter: 'blur(6px)' },
        {
          autoAlpha: 1,
          scaleX: 1,
          skewX: 0,
          x: 0,
          filter: 'blur(0px)',
          duration: 0.7,
          ease: 'expo.out',
          clearProps: 'filter',
        },
        0.22,
      );
    schedule();
  };

  const schedule = () => {
    call?.kill();
    call = null;
    if (!document.hidden && heroVisible) call = gsap.delayedCall(seconds, next);
  };

  document.addEventListener('visibilitychange', schedule);
  new IntersectionObserver(
    ([entry]) => {
      heroVisible = entry.isIntersecting;
      schedule();
    },
    { threshold: 0.15 },
  ).observe(hero);

  schedule();
}
