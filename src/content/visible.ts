/**
 * What actually ships. "Selected work" and the client logos only appear in
 * production once at least one item is published (real client, real numbers,
 * permission). In dev every item shows so the layout can be judged.
 */
import { site } from './site';

export const isDev = import.meta.env.DEV;

export const workItems = site.work.items.filter((i) => isDev || i.published);
export const showWork = workItems.length > 0;

export const clientLogos = site.clients.logos.filter((l) => isDev || l.published);
export const showClients = clientLogos.length > 0;

/** Nav links; "Our work" only when the Selected work section is rendered. */
export const navLinks = site.nav.links.filter((l) => l.href !== '#work' || showWork);

/** Footer "Company" links (Selected work only when it ships). */
export const companyLinks = [
  { label: 'Services', href: '#services' },
  ...(showWork ? [{ label: 'Selected work', href: '#work' }] : []),
  { label: 'How we work', href: '#process' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'FAQ', href: '#faq' },
  { label: 'Contact', href: '#contact' },
];

/** Booking + form endpoints from env (see .env.example). */
export const formEndpoint = (import.meta.env.PUBLIC_FORM_ENDPOINT ?? '').trim();
export const bookingUrl = (import.meta.env.PUBLIC_BOOKING_URL ?? '').trim();
