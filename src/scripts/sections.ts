/**
 * Motion for the sections after the hero, in the hero's vocabulary
 * (GSAP + ScrollTrigger, Lenis-synced). See DESIGN.md.
 *  - H2: 3D flip in, like the hero headlines (once, at 75% into view)
 *  - tagline: flips up 0.15s after its H2
 *  - cards: dropped onto the desk (y -40, random ±3deg), 0.07s stagger, once
 *  - desk props: fly in from their edge, then drift with scroll (parallax)
 *  - How it works: the pencil travels along the track and the green line draws
 *    behind its tip; pinned with lighting steps from 1024px. Reversible.
 *  - Results numbers count up; FAQ accordion (one open at a time)
 * prefers-reduced-motion: no motion, no pin; everything in its final state.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const pinMq = window.matchMedia('(min-width: 1024px)');
const TP = 600; // transformPerspective, as in the hero
const settle = 'transform,translate,rotate,scale,opacity,visibility';

/* ---------- Headers ---------- */
if (!reduced) {
  document.querySelectorAll<HTMLElement>('[data-s-header]').forEach((header) => {
    const eyebrow = header.querySelector('[data-s-eyebrow]');
    const h2 = header.querySelector('[data-s-h2]');
    const taglines = header.querySelectorAll('[data-s-tagline]');
    gsap
      .timeline({ scrollTrigger: { trigger: header, start: 'top 75%', once: true } })
      .from(eyebrow, { y: -12, autoAlpha: 0, duration: 0.8, ease: 'power3.out' }, 0)
      .from(h2, { y: -30, scale: 1.4, rotationX: -45, autoAlpha: 0, transformPerspective: TP, duration: 1.2, ease: 'power4.out', clearProps: settle }, 0)
      .from(taglines, { y: 30, rotationX: 45, autoAlpha: 0, transformPerspective: TP, duration: 1.2, ease: 'power4.out', stagger: 0.1, clearProps: settle }, 0.15);
  });
}

/* ---------- Cards: dropped onto the desk ---------- */
if (!reduced) {
  const cards = [...document.querySelectorAll<HTMLElement>('[data-s-card]')].filter(
    // How it works steps are lit by the pin on wide screens instead.
    (c) => !(pinMq.matches && c.closest('[data-process]')),
  );
  // Steps on narrower screens drop like any card.
  if (!pinMq.matches) cards.push(...document.querySelectorAll<HTMLElement>('[data-process-step]'));
  ScrollTrigger.batch(cards, {
    start: 'top 88%',
    once: true,
    onEnter: (els) =>
      gsap.from(els, {
        y: -40,
        rotation: () => gsap.utils.random(-3, 3),
        autoAlpha: 0,
        duration: 0.9,
        ease: 'power4.out',
        stagger: 0.07,
        overwrite: true,
        clearProps: settle, // hand back to CSS so the hover lift works
      }),
  });
  // Comparison rows appear top to bottom inside their sheet.
  const rows = [...document.querySelectorAll<HTMLElement>('.cmp [data-cmp-row]')];
  if (rows.length && rows[0].offsetParent) {
    gsap.from(rows, {
      y: 10, autoAlpha: 0, duration: 0.5, ease: 'power2.out', stagger: 0.05, delay: 0.35,
      scrollTrigger: { trigger: rows[0], start: 'top 88%', once: true },
    });
  }
}

/* ---------- Desk props: fly in, then parallax ---------- */
document.querySelectorAll<HTMLElement>('[data-s-prop]').forEach((prop) => {
  if (reduced || !prop.getClientRects().length) return;
  const section = prop.closest<HTMLElement>('[data-s-section]') ?? prop.parentElement!;
  const img = prop.querySelector<HTMLElement>('[data-s-prop-img]')!;
  const pxl = prop.querySelector<HTMLElement>('[data-s-prop-pxl]')!;
  const rest = Number(prop.dataset.rotate) || 0;
  const r = prop.getBoundingClientRect();
  const from = prop.dataset.from;
  const x = from === 'left' ? -(r.right + 40) : from === 'right' ? window.innerWidth - r.left + 40 : 0;
  const y = from === 'bottom' ? 400 : 0;
  gsap.fromTo(
    img,
    { x, y, rotation: rest + (from === 'left' ? -35 : 35) },
    {
      x: 0, y: 0, rotation: rest, duration: 1.6, ease: 'power4.out',
      scrollTrigger: { trigger: section, start: 'top 80%', once: true },
    },
  );
  const level = Number(pxl.dataset.level) || 0;
  gsap.fromTo(
    pxl,
    { y: () => (-level / 100) * window.innerHeight * 0.5 },
    {
      y: () => (level / 100) * window.innerHeight * 0.5,
      ease: 'none',
      scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true },
    },
  );
});

/* ---------- How it works: pencil draws the line ---------- */
const proc = document.querySelector<HTMLElement>('[data-process]');
if (proc) {
  const track = proc.querySelector<HTMLElement>('[data-process-track]')!;
  const fill = proc.querySelector<HTMLElement>('[data-process-fill]')!;
  const pencil = proc.querySelector<HTMLElement>('[data-process-pencil]')!;
  const steps = [...proc.querySelectorAll<HTMLElement>('[data-process-step]')];
  const TIP = 0.973; // tip position within the pencil image

  const draw = (p: number) => {
    const w = track.clientWidth;
    gsap.set(fill, { scaleX: p });
    gsap.set(pencil, { x: p * w - pencil.offsetWidth * TIP });
  };

  if (reduced) {
    draw(1);
    window.addEventListener('resize', () => draw(1));
  } else {
    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px)', () => {
      proc.classList.add('is-pinned');
      const update = (p: number) => {
        draw(p);
        steps.forEach((s, i) => s.classList.toggle('is-lit', p >= ((i + 0.15) / steps.length) * 0.92));
      };
      const st = ScrollTrigger.create({
        trigger: proc,
        start: 'top top',
        end: '+=120%',
        pin: true,
        pinSpacing: true,
        onUpdate: (self) => update(self.progress),
        onRefresh: (self) => update(self.progress),
      });
      return () => {
        st.kill();
        proc.classList.remove('is-pinned');
        steps.forEach((s) => s.classList.remove('is-lit'));
      };
    });
    mm.add('(max-width: 1023.98px)', () => {
      // No pin: the pencil follows the section through the viewport.
      const st = ScrollTrigger.create({
        trigger: track,
        start: 'top 85%',
        end: () => `+=${Math.max(proc.offsetHeight * 0.6, window.innerHeight * 0.6)}`,
        onUpdate: (self) => draw(self.progress),
        onRefresh: (self) => draw(self.progress),
      });
      return () => st.kill();
    });
  }
}

/* ---------- Results: count-up ---------- */
document.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
  const target = Number(el.dataset.count);
  if (!Number.isFinite(target) || reduced) return;
  const decimals = (el.dataset.count!.split('.')[1] ?? '').length;
  const obj = { v: 0 };
  el.textContent = (0).toFixed(decimals);
  gsap.to(obj, {
    v: target,
    duration: 1.2,
    ease: 'power2.out',
    onUpdate: () => (el.textContent = obj.v.toFixed(decimals)),
    scrollTrigger: { trigger: el, start: 'top 90%', once: true },
  });
});

/* ---------- FAQ accordion ---------- */
const faq = document.querySelector<HTMLElement>('[data-faq]');
if (faq) {
  const items = [...faq.querySelectorAll<HTMLElement>('[data-faq-item]')].map((item) => ({
    btn: item.querySelector<HTMLButtonElement>('[data-faq-btn]')!,
    panel: item.querySelector<HTMLElement>('[data-faq-panel]')!,
  }));
  const set = (i: number | null) =>
    items.forEach(({ btn, panel }, j) => {
      const open = j === i;
      btn.setAttribute('aria-expanded', String(open));
      panel.toggleAttribute('data-closed', !open);
    });
  set(null); // with JS: all closed to start (without JS every answer is visible)
  items.forEach(({ btn }, i) =>
    btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') === 'true' ? null : i)),
  );
  faq.addEventListener('transitionend', (e) => {
    if ((e as TransitionEvent).propertyName === 'grid-template-rows') ScrollTrigger.refresh();
  });
}

document.fonts?.ready.then(() => ScrollTrigger.refresh());
