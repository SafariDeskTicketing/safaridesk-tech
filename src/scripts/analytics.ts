/**
 * Tiny analytics wrapper. No-op until Plausible or Umami is added to the page;
 * then events go to whichever one is present. No cookies, no other trackers.
 *   track('cta_click', { label: 'pricing: Quick-win sprint' })
 * Any element with data-track="cta" is tracked on click automatically.
 */
type Props = Record<string, string | number | boolean>;

declare global {
  interface Window {
    plausible?: (event: string, opts?: { props?: Props }) => void;
    umami?: { track: (event: string, data?: Props) => void };
  }
}

export function track(event: string, props: Props = {}) {
  try {
    if (window.plausible) window.plausible(event, { props });
    else if (window.umami) window.umami.track(event, props);
  } catch {
    /* analytics must never break the page */
  }
}

document.addEventListener('click', (e) => {
  const el = (e.target as Element | null)?.closest<HTMLElement>('[data-track="cta"]');
  if (el) track('cta_click', { label: el.dataset.trackLabel ?? el.textContent?.trim() ?? '' });
});
