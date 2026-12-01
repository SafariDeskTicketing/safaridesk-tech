/**
 * All site copy lives here. Edit text in this file; components read from it.
 * Voice: plain English, short sentences, outcome-first, no hype.
 * Never add invented clients, stats or testimonials.
 */

export type Link = { label: string; href: string };

export type HeroPhrase = {
  text: string;
  /** Any CSS colour. Use the tokens from src/styles/tokens.css. */
  color: string;
};

export const site = {
  name: 'SafaDesk Tech',
  shortName: 'SafaDesk',
  location: 'Washington, D.C.',

  seo: {
    title: 'SafaDesk Tech | Outsourced Software Development for Small Businesses',
    description:
      'Your software team without hiring in-house. Websites, custom software, workflow automation and AI for small and mid-sized businesses. Book a free call.',
    /** Placeholder until the real social image is designed (1200 × 630). */
    ogImage: '/og-image.png',
    ogImageAlt: 'SafaDesk Tech: your software team, without hiring in-house.',
  },

  /** Primary call to action, used across the site. */
  cta: { label: 'Book a free call', href: '#contact' },

  nav: {
    links: [
      { label: 'Services', href: '#services' },
      { label: 'Work', href: '#work' },
      { label: 'Process', href: '#process' },
      { label: 'Pricing', href: '#pricing' },
      { label: 'FAQ', href: '#faq' },
    ],
    status: 'Taking new projects',
    menuLabel: 'Menu',
  },

  hero: {
    /** Small letter-spaced line in the pill above the headline. */
    tagline: {
      place: 'Washington, D.C.',
      line: 'Software for small & mid-sized businesses',
    },
    /** Big cycling display headline. Decorative (aria-hidden); the H1 carries the meaning. */
    phrases: [
      { text: 'BRING US THE PROJECT.', color: 'var(--ink)' },
      // --green-hover (not --green) so the text passes AA contrast for large type on --bg.
      { text: "WE'LL BUILD IT.", color: 'var(--green-hover)' },
      { text: 'SAFADESK TECH.', color: 'var(--forest)' },
    ],
    /** Seconds each phrase stays on screen. */
    cycleSeconds: 3.2,
    h1: {
      before: 'Your software team, without hiring ',
      emphasis: 'in-house',
      after: '.',
    },
    subhead:
      'Websites, custom software, workflow automation and AI. You bring the project; we build it, launch it and support it.',
    primaryCta: { label: 'Book a free call', href: '#contact' },
    secondaryCta: { label: 'See what we do', href: '#services' },
    trust: ['No full-time salary', 'Clear quotes', 'Support after launch'],
    scrollCue: 'Scroll',
  },

  /** Text inside the decorative cards around the hero. */
  heroProps: {
    browserUrl: 'yourbusiness.com',
    codeFile: 'automate.ts',
    workflow: ['Lead', 'Reply', 'Booked'],
    chatName: 'Assistant',
    chatStatus: 'online',
    chatMessage: 'Hi! Want to book an estimate?',
    deploy: { label: 'deploy', status: 'live' },
  },

  /** Page sections. Ids are the nav anchors. Phase 1 renders them as stubs. */
  sections: [
    { id: 'services', label: 'Services' },
    { id: 'work', label: 'Work' },
    { id: 'process', label: 'Process' },
    { id: 'pricing', label: 'Pricing' },
    { id: 'faq', label: 'FAQ' },
    { id: 'contact', label: 'Contact' },
  ],
  sectionStubNote: 'This section is coming in the next phase.',
} as const;

export type Site = typeof site;
