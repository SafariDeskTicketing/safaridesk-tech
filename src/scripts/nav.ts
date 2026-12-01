import { $, $$, root } from './env';

/**
 * Sticky header:
 *  - transparent at the top, frosted + compact after 24px
 *  - hides on scroll down, reveals on scroll up
 *  - active section link gets the sliding mint pill (IntersectionObserver)
 */
export function initNav() {
  const header = $('[data-header]');
  if (!header) return;

  /* ---------- Scroll states ---------- */
  let lastY = window.scrollY;
  let ticking = false;

  const update = () => {
    ticking = false;
    const y = Math.max(0, window.scrollY);
    header.classList.toggle('is-scrolled', y > 24);

    const menuOpen = root.classList.contains('menu-open');
    const focusInside = header.contains(document.activeElement);
    const delta = y - lastY;
    if (menuOpen || focusInside || y < 120) {
      header.classList.remove('is-hidden');
    } else if (delta > 6) {
      header.classList.add('is-hidden');
    } else if (delta < -6) {
      header.classList.remove('is-hidden');
    }
    if (Math.abs(delta) > 6) lastY = y;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true },
  );
  header.addEventListener('focusin', () => header.classList.remove('is-hidden'));
  update();

  /* ---------- Active link indicator ---------- */
  const track = $('[data-nav-track]');
  const indicator = $('[data-nav-indicator]');
  const links = $$<HTMLAnchorElement>('[data-nav-link]');
  if (!track || !indicator || !links.length) return;

  let current: string | null = null;

  const place = (id: string | null) => {
    if (id === current) return;
    const link = id ? links.find((l) => l.dataset.navLink === id) : undefined;
    links.forEach((l) => l.removeAttribute('aria-current'));

    if (!link) {
      indicator.style.opacity = '0';
      current = null;
      return;
    }
    link.setAttribute('aria-current', 'location');
    const left = link.offsetLeft;
    const right = track.clientWidth - (link.offsetLeft + link.offsetWidth);
    const clip = `inset(0 ${right}px 0 ${left}px round 999px)`;

    if (current === null) {
      // First appearance: jump into place, then fade in.
      indicator.style.transition = 'none';
      indicator.style.clipPath = clip;
      void indicator.offsetWidth;
      indicator.style.transition = '';
    } else {
      indicator.style.clipPath = clip;
    }
    indicator.style.opacity = '1';
    current = id;
  };

  const linkIds = new Set(links.map((l) => l.dataset.navLink));
  const sections = $$('[data-section], [data-hero]');
  const visible = new Map<Element, boolean>();

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => visible.set(e.target, e.isIntersecting));
      // First section (in DOM order) crossing the reading line wins.
      const active = sections.find((s) => visible.get(s));
      const id = active && linkIds.has(active.id) ? active.id : null;
      place(id);
    },
    { rootMargin: '-35% 0px -60% 0px', threshold: 0 },
  );
  sections.forEach((s) => observer.observe(s));

  // Keep the pill aligned if fonts load late or the window resizes.
  const realign = () => {
    const id = current;
    current = '__force__';
    place(id);
  };
  window.addEventListener('resize', realign);
  document.fonts?.ready.then(realign);
}
