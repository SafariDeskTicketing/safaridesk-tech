import { gsap } from 'gsap';
import { $, $$, finePointer, isRendered } from './env';

/**
 * After the intro: gentle mouse parallax (max ~12px, deeper cards move more),
 * a slow idle float on each card, and a slow drift on the flow lines.
 * Everything is transform-only and pauses while the hero is off screen.
 */
export function initHeroMotion() {
  const hero = $('[data-hero]');
  if (!hero) return;

  const props = $$('[data-prop]').filter(isRendered);
  const absolute = props.filter((p) => getComputedStyle(p).position === 'absolute');
  const loops: gsap.core.Tween[] = [];

  // Idle float (only for the edge cards; the small mobile cards stay still).
  absolute.forEach((prop, i) => {
    const float = $('[data-prop-float]', prop);
    if (!float) return;
    loops.push(
      gsap.to(float, {
        y: i % 2 ? -8 : 8,
        rotation: i % 2 ? 0.6 : -0.6,
        duration: 3.4 + i * 0.45,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
        delay: i * 0.2,
      }),
    );
  });

  // Flow lines: two layers drifting slightly out of phase.
  $$('[data-flow-group]').forEach((group, i) => {
    loops.push(
      gsap.to(group, {
        x: i ? -18 : -10,
        y: i ? 10 : 6,
        rotation: i ? 0.8 : -0.5,
        duration: 9 + i * 3,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
      }),
    );
  });

  // Mouse parallax on desktop pointers only.
  if (finePointer.matches && absolute.length) {
    const MAX = 12;
    const movers = absolute.map((prop) => {
      const el = $('[data-prop-parallax]', prop)!;
      const depth = Number(prop.dataset.depth) || 0.6;
      return {
        depth,
        x: gsap.quickTo(el, 'x', { duration: 0.9, ease: 'power3.out' }),
        y: gsap.quickTo(el, 'y', { duration: 0.9, ease: 'power3.out' }),
      };
    });
    hero.addEventListener('pointermove', (e) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      movers.forEach((m) => {
        m.x(-nx * MAX * m.depth);
        m.y(-ny * MAX * m.depth);
      });
    });
    hero.addEventListener('pointerleave', () => movers.forEach((m) => (m.x(0), m.y(0))));
  }

  new IntersectionObserver(([entry]) => {
    loops.forEach((t) => (entry.isIntersecting ? t.resume() : t.pause()));
  }).observe(hero);
}

/** Buttons drift toward the cursor a little, then spring back. */
export function initMagnetic() {
  if (!finePointer.matches) return;
  $$('[data-magnetic]').forEach((btn) => {
    const inner = $$('[data-magnetic-inner]', btn);
    btn.addEventListener('pointermove', (e) => {
      const r = btn.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      gsap.to(btn, {
        x: gsap.utils.clamp(-10, 10, dx * 0.25),
        y: gsap.utils.clamp(-8, 8, dy * 0.35),
        duration: 0.5,
        ease: 'power3.out',
        overwrite: 'auto',
      });
      gsap.to(inner, { x: dx * 0.08, y: dy * 0.1, duration: 0.5, ease: 'power3.out', overwrite: 'auto' });
    });
    btn.addEventListener('pointerleave', () => {
      gsap.to(btn, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1, 0.45)', overwrite: 'auto' });
      gsap.to(inner, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1, 0.45)', overwrite: 'auto' });
    });
  });
}
