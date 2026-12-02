/**
 * Header: transparent over the hero, white with a soft shadow once the hero
 * has scrolled past. Active link follows the section in view.
 * Mobile menu (< 1025px): full-screen white overlay with staggered links,
 * scroll lock, focus trap, Esc / link click to close.
 */
import { gsap } from 'gsap';
import { jumpToTop, startScroll, stopScroll } from './smooth-scroll';

const root = document.documentElement;
const header = document.querySelector<HTMLElement>('[data-header]');
const hero = document.querySelector<HTMLElement>('[data-hero]');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Open at the top ---------- */
// Scroll restoration is off (inline script in Base.astro). Unless the URL
// points at a real section, make sure the page starts at the very top, also
// after late layout (fonts, images) and when restored from the bfcache.
function sectionFromHash() {
  const id = decodeURIComponent(location.hash.slice(1));
  return id && id !== 'top' ? document.getElementById(id) : null;
}
function openAtTop() {
  if (sectionFromHash()) return;
  if (location.hash === '#top') history.replaceState(null, '', location.pathname + location.search);
  const prev = root.style.scrollBehavior;
  root.style.scrollBehavior = 'auto'; // jump, don't smooth-scroll
  jumpToTop(); // Lenis: scrollTo(0, { immediate: true }); otherwise native
  root.style.scrollBehavior = prev;
}
openAtTop();
window.addEventListener('load', openAtTop, { once: true });
window.addEventListener('pageshow', (e) => e.persisted && openAtTop());

/* ---------- Header state ---------- */
if (header && hero) {
  new IntersectionObserver(
    ([entry]) => header.classList.toggle('is-solid', !entry.isIntersecting),
    { rootMargin: `-${header.offsetHeight}px 0px 0px 0px`, threshold: 0 },
  ).observe(hero);
}

/* ---------- Active link ---------- */
const links = [...document.querySelectorAll<HTMLAnchorElement>('[data-nav-link], [data-menu-link]')];
const ids = new Set(links.map((l) => l.getAttribute('href')!.slice(1)));
const sections = [...document.querySelectorAll<HTMLElement>('main section[id]')].filter((s) => ids.has(s.id));
const visible = new Map<Element, boolean>();
const setActive = (id: string | null) =>
  links.forEach((l) => {
    if (l.getAttribute('href') === `#${id}`) l.setAttribute('aria-current', 'location');
    else l.removeAttribute('aria-current');
  });
const spy = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => visible.set(e.target, e.isIntersecting));
    const current = sections.find((s) => visible.get(s));
    setActive(current ? current.id : null);
  },
  { rootMargin: '-40% 0px -55% 0px' },
);
sections.forEach((s) => spy.observe(s));

/* ---------- Mobile menu ---------- */
const toggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
const menu = document.querySelector<HTMLElement>('[data-mobile-menu]');
const label = document.querySelector<HTMLElement>('[data-menu-label]');

if (toggle && menu) {
  const menuLinks = [...menu.querySelectorAll<HTMLElement>('[data-menu-link]')];
  const outside = [...document.querySelectorAll<HTMLElement>('main, .skip-link, .logo')];
  let open = false;
  let tl: gsap.core.Timeline | null = null;

  const setOpen = (next: boolean, returnFocus = true) => {
    if (next === open) return;
    open = next;
    toggle.setAttribute('aria-expanded', String(open));
    if (label) label.textContent = open ? 'Close menu' : 'Open menu';
    root.classList.toggle('menu-open', open);
    root.classList.toggle('scroll-locked', open);
    outside.forEach((el) => el.toggleAttribute('inert', open));
    tl?.kill();

    if (open) {
      stopScroll();
      menu.hidden = false;
      if (!reduced) {
        tl = gsap
          .timeline()
          .fromTo(menu, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'power1.out' })
          .fromTo(
            menuLinks,
            { opacity: 0, y: 24 },
            { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out', stagger: 0.06 },
            0.1,
          );
      }
      menuLinks[0]?.focus({ preventScroll: true });
    } else {
      startScroll();
      const done = () => {
        menu.hidden = true;
        gsap.set([menu, ...menuLinks], { clearProps: 'opacity,transform' });
      };
      if (reduced) done();
      else tl = gsap.timeline({ onComplete: done }).to(menu, { opacity: 0, duration: 0.25, ease: 'power1.in' });
      if (returnFocus) toggle.focus({ preventScroll: true });
    }
  };

  toggle.addEventListener('click', () => setOpen(!open));
  // Close first (unlocks scroll), then the anchor handler scrolls.
  menuLinks.forEach((l) => l.addEventListener('click', () => setOpen(false, false)));

  document.addEventListener('keydown', (e) => {
    if (!open) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
      return;
    }
    if (e.key !== 'Tab') return;
    const items = [toggle, ...menuLinks];
    const active = document.activeElement as HTMLElement | null;
    const i = active ? items.indexOf(active) : -1;
    if (e.shiftKey && i <= 0) {
      e.preventDefault();
      items[items.length - 1].focus();
    } else if (!e.shiftKey && (i === -1 || i === items.length - 1)) {
      e.preventDefault();
      items[0].focus();
    }
  });

  window.matchMedia('(min-width: 1025px)').addEventListener('change', (e) => {
    if (e.matches) setOpen(false, false);
  });
}
