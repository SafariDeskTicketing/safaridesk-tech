/**
 * What actually ships. Results and Clients only appear in production once at
 * least one item is published (real client, real numbers, permission). In dev
 * every item shows, unpublished ones with a PLACEHOLDER badge.
 */
import { site } from './site';

export const isDev = import.meta.env.DEV;

export const resultItems = site.results.items.filter((i) => isDev || i.published);
export const showResults = resultItems.length > 0;

export const clientLogos = site.clients.logos.filter((l) => isDev || l.published);
export const clientProjects = site.clients.projects.filter((p) => isDev || p.published);
export const showClients = clientLogos.length > 0 || clientProjects.length > 0;

/** Nav links with "#work" resolved to a section that exists in this build. */
export const navLinks = site.nav.links.flatMap((l) => {
  if (l.href !== '#work') return [l];
  if (showResults) return [{ ...l, href: '#results' }];
  if (showClients) return [{ ...l, href: '#clients' }];
  return [];
});

/** Footer "Company" links (Results only when it ships). */
export const companyLinks = [
  { label: 'Services', href: '#services' },
  ...(showResults ? [{ label: 'Results', href: '#results' }] : []),
  { label: 'How we work', href: '#process' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'FAQ', href: '#faq' },
  { label: 'Contact', href: '#contact' },
];

/** Booking + form endpoints from env (see .env.example). */
export const formEndpoint = (import.meta.env.PUBLIC_FORM_ENDPOINT ?? '').trim();
export const bookingUrl = (import.meta.env.PUBLIC_BOOKING_URL ?? '').trim();
