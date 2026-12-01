import { gsap } from 'gsap';
import { $, $$, desktopNav, reducedMotion, root } from './env';
import { lockScroll, unlockScroll } from './smooth-scroll';

/**
 * Full-screen mobile menu (< 1024px).
 * Locks scroll, traps focus, closes on link click / Esc / resize to desktop.
 */
export function initMobileMenu() {
  const toggle = $<HTMLButtonElement>('[data-menu-toggle]');
  const menu = $('[data-mobile-menu]');
  const label = $('[data-menu-toggle-label]');
  if (!toggle || !menu) return;

  const linkTexts = $$('.mobile-menu__link > *', menu);
  const footer = $('[data-menu-footer]', menu);
  const outside = $$('main, footer, .skip-link, [data-nav-logo], .site-header__cta');
  let open = false;
  let tl: gsap.core.Timeline | null = null;

  const focusables = () =>
    [toggle, ...$$<HTMLElement>('a[href], button:not([disabled])', menu)].filter(
      (el) => !el.hasAttribute('inert'),
    );

  const setOpen = (next: boolean, { returnFocus = true } = {}) => {
    if (next === open) return;
    open = next;
    toggle.setAttribute('aria-expanded', String(open));
    if (label) label.textContent = open ? 'Close menu' : 'Open menu';
    root.classList.toggle('menu-open', open);
    outside.forEach((el) => el.toggleAttribute('inert', open));
    tl?.kill();

    if (open) {
      menu.hidden = false;
      lockScroll();
      if (reducedMotion.matches) {
        gsap.set(menu, { clipPath: 'inset(0% 0% 0% 0%)' });
        gsap.set([...linkTexts, footer], { clearProps: 'all' });
      } else {
        tl = gsap
          .timeline()
          .fromTo(
            menu,
            { clipPath: 'inset(0% 0% 100% 0%)' },
            { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.65, ease: 'power4.inOut' },
          )
          .fromTo(
            linkTexts,
            { yPercent: 115 },
            { yPercent: 0, duration: 0.8, ease: 'expo.out', stagger: 0.05 },
            0.3,
          )
          .fromTo(footer, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power3.out' }, 0.5);
      }
      // Focus the first link once it is on screen.
      window.setTimeout(() => {
        if (open) $<HTMLElement>('[data-menu-link]', menu)?.focus({ preventScroll: true });
      }, reducedMotion.matches ? 0 : 350);
    } else {
      unlockScroll();
      const finish = () => {
        menu.hidden = true;
      };
      if (reducedMotion.matches) {
        finish();
      } else {
        tl = gsap
          .timeline({ onComplete: finish })
          .to([footer, ...linkTexts], { autoAlpha: 0, duration: 0.2, ease: 'power1.out' })
          .to(menu, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.55, ease: 'power4.inOut' }, 0.05)
          .set([footer, ...linkTexts], { clearProps: 'opacity,visibility' });
      }
      if (returnFocus) toggle.focus({ preventScroll: true });
    }
  };

  toggle.addEventListener('click', () => setOpen(!open));

  // Links: close first (unlocks scroll), then the global anchor handler scrolls.
  $$('[data-menu-link]', menu).forEach((link) =>
    link.addEventListener('click', () => setOpen(false, { returnFocus: false })),
  );

  document.addEventListener('keydown', (e) => {
    if (!open) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
      return;
    }
    if (e.key !== 'Tab') return;
    const items = focusables();
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement as HTMLElement | null;
    const inside = active && items.includes(active);
    if (e.shiftKey && (active === first || !inside)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (active === last || !inside)) {
      e.preventDefault();
      first.focus();
    }
  });

  desktopNav.addEventListener('change', (e) => {
    if (e.matches) setOpen(false, { returnFocus: false });
  });
}
