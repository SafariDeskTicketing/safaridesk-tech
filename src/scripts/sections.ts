/**
 * Motion for the sections after the hero, in the hero's vocabulary
 * (GSAP + ScrollTrigger, Lenis-synced). See DESIGN.md.
 *  - H2: word-by-word mask reveal (each word slides up out of its own clip),
 *    once, at 80% into view; the hero keeps its 3D flip
 *  - tagline: flips up 0.15s after its H2
 *  - What we build: rows darken and expand as they cross 70% of the viewport;
 *    each row's photo slides in 40px (CSS) and drifts ±12px with scroll
 *  - Selected work: the black panel scales 0.94 to 1 and its corners ease
 *    48 to 24 as it comes up; a "View" bubble follows the pointer on tiles
 *  - cards: dropped onto the desk (y -40, random ±3deg), 0.07s stagger, once
 *  - desk props: fly in from their edge, then drift with scroll (parallax)
 *  - How it works: the pencil travels along the track and the green line draws
 *    behind its tip; pinned with lighting steps from 1024px. Reversible.
 *  - FAQ accordion (one open at a time)
 * prefers-reduced-motion: no motion, no pin; everything in its final state.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const pinMq = window.matchMedia('(min-width: 1024px)');
const TP = 600; // transformPerspective, as in the hero
const settle = 'transform,translate,rotate,scale,opacity,visibility';

/* ---------- Headings: word mask reveal ---------- */
if (!reduced) {
  document.querySelectorAll<HTMLElement>('[data-s-h2]').forEach((h2) => {
    const header = h2.closest<HTMLElement>('[data-s-header]');
    const tl = gsap
      .timeline({ scrollTrigger: { trigger: h2, start: 'top 80%', once: true } })
      .from(h2.querySelectorAll('[data-wm]'), { yPercent: 110, duration: 0.9, ease: 'power4.out', stagger: 0.06, clearProps: 'transform' }, 0);
    if (header) {
      tl.from(header.querySelector('[data-s-eyebrow]'), { y: -12, autoAlpha: 0, duration: 0.8, ease: 'power3.out' }, 0).from(
        header.querySelectorAll('[data-s-tagline]'),
        { y: 30, rotationX: 45, autoAlpha: 0, transformPerspective: TP, duration: 1.2, ease: 'power4.out', stagger: 0.1, clearProps: settle },
        0.15,
      );
    }
  });
}

/* ---------- What we build: the stack ---------- */
const stack = document.querySelector<HTMLElement>('[data-stack]');
let reserveStack = () => {};
if (stack) {
  const rows = [...stack.querySelectorAll<HTMLElement>('[data-srow]')];
  if (reduced) {
    rows.forEach((r) => r.classList.add('is-active')); // expanded (CSS default) and dark
  } else {
    const desk = window.matchMedia('(min-width: 768px)'); // phones: always expanded
    const state = new Map<HTMLElement, boolean>();
    const body = (r: HTMLElement) => r.querySelector<HTMLElement>('[data-srow-body]')!;

    // Height of a row when open (works whether it is open or not right now).
    // Phones keep every row open (the photo sits in the flow under the text).
    const openHeight = (r: HTMLElement) => {
      if (!desk.matches) return r.offsetHeight;
      const b = body(r);
      return r.offsetHeight - b.offsetHeight + (b.firstElementChild as HTMLElement).offsetHeight;
    };
    const gap = () => parseFloat(getComputedStyle(stack).rowGap) || 0;

    // The stack always reserves its fully expanded height, so rows opening
    // and closing never move anything below it (no layout jump, and the
    // ScrollTriggers further down keep their positions).
    reserveStack = () => {
      if (!desk.matches) {
        stack.style.minHeight = '';
        return;
      }
      const total = rows.reduce((t, r) => t + openHeight(r), gap() * (rows.length - 1));
      stack.style.minHeight = `${Math.ceil(total)}px`;
    };

    const set = (r: HTMLElement, on: boolean, instant: boolean) => {
      if (state.get(r) === on) return;
      state.set(r, on);
      r.classList.toggle('is-active', on);
      if (!desk.matches) return;
      gsap.to(body(r), { height: on ? 'auto' : 0, duration: instant ? 0 : 0.7, ease: 'power3.out', overwrite: true });
    };
    // A row is active once its top is above 70% of the viewport. Its top is
    // taken from where it sits once every row above it is open (they are, if
    // it is active), not from the live layout: after a jump (nav link, fast
    // fling) the live layout still has the rows above collapsed and would
    // open everything at once.
    const check = (instant = false) => {
      const line = window.innerHeight * 0.7;
      const g = gap();
      let top = stack.getBoundingClientRect().top;
      rows.forEach((r) => {
        set(r, top < line, instant);
        top += openHeight(r) + g;
      });
    };
    const layout = () => {
      rows.forEach((r) => {
        gsap.killTweensOf(body(r));
        gsap.set(body(r), { height: desk.matches && !state.get(r) ? 0 : 'auto' });
      });
      reserveStack();
    };

    check(true);
    layout();
    let raf = 0;
    window.addEventListener(
      'scroll',
      () => {
        if (!raf) raf = requestAnimationFrame(() => ((raf = 0), check()));
      },
      { passive: true },
    );
    desk.addEventListener('change', () => {
      layout();
      ScrollTrigger.refresh();
    });
    window.addEventListener('resize', () => reserveStack());
  }
}

/* ---------- What we build: photo parallax (±12px while the row is in view) ---------- */
if (!reduced) {
  document.querySelectorAll<HTMLElement>('[data-srow-img]').forEach((img) => {
    gsap.fromTo(
      img,
      { y: 12 },
      { y: -12, ease: 'none', scrollTrigger: { trigger: img.closest('[data-srow]'), start: 'top bottom', end: 'bottom top', scrub: true } },
    );
  });
}

/* ---------- Selected work: the panel rises ---------- */
const panel = document.querySelector<HTMLElement>('[data-work-panel]');
if (panel && !reduced) {
  const r0 = () => (window.innerWidth < 768 ? 28 : 48);
  const r1 = () => (window.innerWidth < 768 ? 16 : 24);
  gsap.fromTo(
    panel,
    { scale: 0.94, borderTopLeftRadius: r0, borderTopRightRadius: r0 },
    {
      scale: 1, borderTopLeftRadius: r1, borderTopRightRadius: r1, ease: 'none',
      scrollTrigger: { trigger: panel, start: 'top bottom', end: 'top 15%', scrub: true, invalidateOnRefresh: true },
    },
  );
}
const cursor = document.querySelector<HTMLElement>('[data-work-cursor]');
if (cursor && !reduced && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const xTo = gsap.quickTo(cursor, 'x', { duration: 0.45, ease: 'power3' });
  const yTo = gsap.quickTo(cursor, 'y', { duration: 0.45, ease: 'power3' });
  let over = false;
  document.querySelectorAll<HTMLElement>('[data-work-tile]').forEach((tile) => {
    tile.addEventListener('pointerenter', (e) => {
      if (!cursor.classList.contains('is-on')) gsap.set(cursor, { x: e.clientX, y: e.clientY });
      over = true;
      cursor.classList.add('is-on');
    });
    tile.addEventListener('pointerleave', () => {
      over = false;
      cursor.classList.remove('is-on');
    });
  });
  window.addEventListener(
    'pointermove',
    (e) => {
      if (!over) return;
      xTo(e.clientX);
      yTo(e.clientY);
    },
    { passive: true },
  );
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

document.fonts?.ready.then(() => {
  reserveStack();
  ScrollTrigger.refresh();
});
