export const root = document.documentElement;

export type IntroMode = 'full' | 'quick' | 'none';

/** Set by the inline script in Base.astro before first paint. */
export function getIntroMode(): IntroMode {
  const mode = root.dataset.intro;
  return mode === 'full' || mode === 'quick' ? mode : 'none';
}

export const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
export const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
export const desktopNav = window.matchMedia('(min-width: 1024px)');

export const $ = <T extends Element = HTMLElement>(sel: string, scope: ParentNode = document) =>
  scope.querySelector<T>(sel);
export const $$ = <T extends Element = HTMLElement>(sel: string, scope: ParentNode = document) =>
  Array.from(scope.querySelectorAll<T>(sel));

/** Visible = rendered (not display:none). */
export const isRendered = (el: Element) => (el as HTMLElement).getClientRects().length > 0;

export function markIntroSeen() {
  try {
    sessionStorage.setItem('sd-intro-seen', '1');
  } catch {
    /* storage blocked: the inline script falls back to the quick intro */
  }
}
