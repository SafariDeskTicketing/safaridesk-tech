/**
 * Motion for the sections after the hero (GSAP + ScrollTrigger, Lenis-synced):
 *  - reveal: header elements fade up 24px (0.08s stagger), cards 40px (0.06s),
 *    comparison rows top to bottom (0.05s). Plays once.
 *  - How we work (>= 1024px): pinned, green fill grows, steps light up. Reversible.
 *  - Results: numbers count up from 0 (1.2s) when they scroll into view.
 *  - FAQ accordion: one open at a time.
 * prefers-reduced-motion: no motion, no pin; everything visible.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const pinMq = window.matchMedia('(min-width: 1024px)');

/* ---------- Reveal (plays once) ---------- */
if (!reduced) {
  document.querySelectorAll<HTMLElement>('[data-reveal-group]').forEach((group) => {
    const isProcess = group.hasAttribute('data-process');
    const header = [...group.querySelectorAll<HTMLElement>('[data-reveal]')];
    const cards = [...group.querySelectorAll<HTMLElement>('[data-reveal-card]')].filter(
      // How we work steps are handled by the pin on wide screens.
      (c) => !(isProcess && pinMq.matches && c.hasAttribute('data-process-step')),
    );
    const rows = [...group.querySelectorAll<HTMLElement>('[data-cmp-row]')].filter((r) => r.offsetParent);
    if (header.length) {
      gsap.from(header, {
        y: 24, autoAlpha: 0, duration: 0.7, ease: 'power3.out', stagger: 0.08,
        scrollTrigger: { trigger: header[0], start: 'top 88%', once: true },
      });
    }
    if (cards.length) {
      ScrollTrigger.batch(cards, {
        start: 'top 90%',
        once: true,
        onEnter: (els) => gsap.from(els, { y: 40, autoAlpha: 0, duration: 0.8, ease: 'power3.out', stagger: 0.06, overwrite: true }),
      });
    }
    if (rows.length) {
      gsap.from(rows, {
        y: 12, autoAlpha: 0, duration: 0.5, ease: 'power2.out', stagger: 0.05,
        scrollTrigger: { trigger: rows[0], start: 'top 90%', once: true },
      });
    }
  });
}

/* ---------- How we work: pinned progress (>= 1024px) ---------- */
const proc = document.querySelector<HTMLElement>('[data-process]');
if (proc && !reduced) {
  const fill = proc.querySelector<HTMLElement>('[data-process-fill]')!;
  const steps = [...proc.querySelectorAll<HTMLElement>('[data-process-step]')];
  const mm = gsap.matchMedia();
  mm.add('(min-width: 1024px)', () => {
    proc.classList.add('is-pinned');
    const light = (p: number) => {
      gsap.set(fill, { scaleX: p });
      // A step lights once the fill reaches the start of its card (plus a little).
      steps.forEach((s, i) => s.classList.toggle('is-lit', p >= (i + 0.15) / steps.length * 0.92));
    };
    const st = ScrollTrigger.create({
      trigger: proc,
      start: 'top top',
      end: '+=120%',
      pin: true,
      pinSpacing: true,
      onUpdate: (self) => light(self.progress),
      onRefresh: (self) => light(self.progress),
    });
    return () => {
      st.kill();
      proc.classList.remove('is-pinned');
      steps.forEach((s) => s.classList.remove('is-lit'));
      gsap.set(fill, { clearProps: 'transform' });
    };
  });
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
  // With JS: all closed to start (without JS every answer stays visible).
  set(null);
  items.forEach(({ btn }, i) =>
    btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') === 'true' ? null : i)),
  );
  // Accordion height changes shift everything below: re-measure pins after.
  faq.addEventListener('transitionend', (e) => {
    if ((e as TransitionEvent).propertyName === 'grid-template-rows') ScrollTrigger.refresh();
  });
}

document.fonts?.ready.then(() => ScrollTrigger.refresh());
