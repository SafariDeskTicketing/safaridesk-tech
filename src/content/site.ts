/**
 * Everything editable lives here: copy, colours, image paths, timings and
 * hero layer geometry. Components and scripts only read from this file.
 *
 * Hero geometry follows a 4-level responsive grid (like the reference):
 *   level 0: width >= 1024   grid 1240 x 868
 *   level 1: 778 – 1023      grid 1024 x 768
 *   level 2: 480 – 777       grid  778 x 960
 *   level 3: < 480           grid  480 x 720
 * Every size/offset below is in grid pixels and is multiplied by
 *   u = min(1, viewportWidth / gridWidth, viewportHeight / gridHeight)
 * Arrays of four values are per level: [L0, L1, L2, L3].
 */

type Quad = [number, number, number, number];

export const site = {
  name: 'SafariDesk Tech',
  location: 'Washington, D.C.',

  seo: {
    title: 'SafariDesk Tech | Outsourced Software Development for Small Businesses',
    description:
      'Your software team without hiring in-house. Websites, custom software, workflow automation and AI for small and mid-sized businesses. Book a free call.',
  },

  colors: {
    heroBg: '#F9F9F9',
    text: '#333333',
    navHover: '#151515',
    /** Active nav link. The reference fades it to 50% grey; this is the
     *  lightest grey that still passes AA (4.5:1) on #F9F9F9 and white. */
    navActive: '#707070',
    blue: '#007AFF',
    /** Headline C. Darker than the brand #17C964 (2.1:1 on #F9F9F9) so the
     *  large text passes 3:1; this is 3.2:1. */
    green: '#12A150',
    greenHover: '#2BD97A',
    /** Button fill. White on #17C964 is 2.2:1 and on #12A150 is 3.4:1, both
     *  below AA for 14px text. These two pass AA with white text. */
    buttonBg: '#0B7A3B', // 5.4:1 with white
    buttonHover: '#0D8540', // lighter on hover, 4.7:1 with white
    headerScrolledBg: '#FFFFFF',
    /** "What we do" statement: words light up as you scroll. */
    statementUnlit: 'rgba(51, 51, 51, 0.22)',
    statementLit: '#333333',
    statementAccent: '#12A150',
  },

  nav: {
    links: [
      { label: 'Home', href: '#top' },
      { label: 'Services', href: '#services' },
      // '#work' resolves to #results, else #clients; the link is dropped in
      // production while neither has published items (see src/content/visible.ts).
      { label: 'Our Work', href: '#work' },
      { label: 'Process', href: '#process' },
      { label: 'Contact', href: '#contact' },
    ],
    // PLACEHOLDER: replace with the real LinkedIn profile and inbox before launch.
    linkedin: 'https://www.linkedin.com/',
    email: 'hello@example.com',
  },

  /** "What we do" statement section, right after the hero. */
  about: {
    id: 'about',
    eyebrow: 'WHAT WE DO',
    text: "Hiring a developer means a full salary. We're the software team you call instead, building the websites, apps, automations and AI agents that win customers and give your team hours back.",
    /** Words in this phrase light up in the accent colour. */
    accent: 'software team',
    /** How early the last word lights (lit = round(progress * words * lightAhead)). */
    lightAhead: 1.15,
  },

  hero: {
    /** Visually hidden H1 text (the animated words are aria-hidden). */
    h1: 'SafariDesk Tech: your software team, without hiring in-house.',
    headlines: [
      { text: 'YOUR TECH TEAM.', color: 'var(--c-text)' },
      { text: 'BUILT ON DEMAND.', color: 'var(--c-blue)' },
      { text: 'SAFARIDESK TECH.', color: 'var(--c-green)' },
    ],
    tagline: 'DESIGN · BUILD · SUPPORT',
    button: { label: 'BOOK A FREE CALL', href: '#contact' },
    scrollCue: { label: 'Scroll to what we do', href: '#about' },
  },

  /** Responsive grid (see top of file). */
  grid: {
    breakpoints: [1024, 778, 480], // level boundaries (min widths for L0, L1, L2)
    widths: [1240, 1024, 778, 480] as Quad,
    heights: [868, 768, 960, 720] as Quad,
  },

  /** Text layer typography, in grid px per level. */
  type: {
    headline: {
      /** Headlines never wrap. Sizes are set so the longest phrase
       *  ("SAFARIDESK TECH.") uses at most ~88% of the grid width.
       *  (The reference used 125/100/80/47 for shorter phrases.) If you change
       *  the phrases, check they still fit at 1100px and 480px wide. */
      size: [110, 92, 68, 42] as Quad,
      lineHeight: [110, 92, 68, 46] as Quad,
      letterSpacing: [-5, -4, -2, -1] as Quad,
      y: [-80, -70, -80, -80] as Quad,
    },
    tagline: {
      size: [20, 20, 20, 17] as Quad,
      lineHeight: [30, 30, 30, 30] as Quad,
      letterSpacing: [5, 5, 5, 2] as Quad,
      y: [15, 10, -10, -25] as Quad,
    },
    button: {
      size: 14,
      letterSpacing: 2,
      padY: [15, 15, 10, 10] as Quad,
      padX: [40, 40, 30, 30] as Quad,
      y: [80, 75, 55, 35] as Quad,
    },
  },

  /**
   * Hero image props. Files live in /public/hero/ as <name>.webp + <name>.png.
   * anchor: which slide corner xo/yo are measured from. x/y offsets move
   * inward from that corner (for right/bottom anchors, positive = inward).
   * from: where the prop starts ('left' | 'right' | 'bottom' = fully off that edge).
   * rotate: [start, end] in degrees. start/duration in ms. show: per level.
   * parallax: scroll parallax level (% of scroll distance; negative = moves up faster).
   * Images are 2x the slot size (see scripts/hero-images/).
   * Sizes: the reference (codefusion) slot sizes +15%, same anchor offsets,
   * except where noted below. keyboard and glasses replace the reference's
   * notebook and two paperclips and have their own placement.
   * Deviations from the reference offsets:
   *  - plant: pulled in so ~70% of it shows in the top-right corner (all levels)
   *  - keyboard / glasses: placed so nothing sits behind the hero text
   *  - stylus: rests on the laptop, clear of the mug, glasses and text
   *  - plant on phones (level 3): further up/right so the logo is clear
   */
  props: [
    { name: 'mouse', w: 285, h: 453, anchor: 'top-left', xo: [-35, -101, -140, -229], yo: [-25, -20, 34, -38], from: 'left', fromY: 0, rotate: [-90, 53], start: 500, duration: 2500, show: [true, true, true, true], parallax: -10, preload: true },
    { name: 'plant', w: 805, h: 690, anchor: 'top-right', xo: [-140, -140, -140, -300], yo: [0, 0, 0, -90], from: 'right', fromY: -500, rotate: [90, 0], start: 500, duration: 2500, show: [true, true, true, true], parallax: -15, preload: true },
    { name: 'keyboard', w: 715, h: 532, anchor: 'bottom-left', xo: [-190, -190, -230, -230], yo: [-110, -110, -60, -60], from: 'left', fromY: 0, rotate: [45, 22], start: 650, duration: 2500, show: [true, true, true, false], parallax: -20, preload: false },
    { name: 'laptop', w: 840, h: 598, anchor: 'bottom-right', xo: [-364, -383, -479, -553], yo: [-155, -174, -180, -202], from: 'right', fromY: 0, rotate: [-65, 0], start: 700, duration: 1500, show: [true, true, true, false], parallax: -15, preload: true },
    { name: 'stylus', w: 345, h: 575, anchor: 'bottom-right', xo: [20, -40, -60, 8], yo: [-100, -110, -20, -10], from: 'right', fromY: 0, rotate: [90, 0], start: 500, duration: 1500, show: [true, true, true, false], parallax: -25, preload: false },
    { name: 'phone', w: 230, h: 345, anchor: 'bottom-left', xo: [134, 134, -2, -57], yo: [67, 67, 50, 6], from: 'bottom', fromY: 0, rotate: [90, 0], start: 1050, duration: 1500, show: [true, true, true, false], parallax: -30, preload: false },
    { name: 'coffee', w: 345, h: 460, anchor: 'bottom-left', xo: [181, 181, 30, -39], yo: [-170, -170, -190, -212], from: 'bottom', fromY: 0, rotate: [-90, 0], start: 1250, duration: 1500, show: [true, true, false, false], parallax: -25, preload: false },
    { name: 'glasses', w: 480, h: 180, anchor: 'bottom-left', xo: [380, 380, 130, 81], yo: [90, 90, 50, 191], from: 'bottom', fromY: 0, rotate: [-90, -15], start: 500, duration: 1500, show: [true, true, true, false], parallax: -30, preload: false },
  ] as const satisfies readonly HeroProp[],

  /** Hero timeline (ms from page start). Eases are GSAP names. */
  timing: {
    stageFade: { duration: 800 },
    headlineIn: { from: { y: -50, scale: 2, rotationX: -45 }, duration: 1500, ease: 'power4.out' },
    headlineOut: { to: { y: 30, scale: 0.8, rotationX: 45 }, duration: 600, ease: 'power2.inOut' },
    /** Each headline: [in start, out start | null = stays]. */
    headlines: [
      [510, 2650],
      [2940, 5100],
      [5390, null],
    ] as [number, number | null][],
    tagline: { from: { y: 50, scale: 2, rotationX: 45 }, start: 600, duration: 1500, ease: 'power4.out' },
    button: { from: { y: 100, rotationX: 90 }, start: 700, duration: 1500, ease: 'power4.out' },
    propEase: 'power4.out',
    perspective: 600,
    /** Scroll parallax levels for the text layers. */
    parallax: { text: 15, button: 20 },
  },

  /* ------------------------------------------------------------------
   * Sections after the hero. Copy from "SafaDesk Tech Positioning & Website
   * Brief" (1 Dec 2026). Lines marked CONFIRM or PLACEHOLDER need Dev's input.
   * ------------------------------------------------------------------ */

  services: {
    id: 'services',
    eyebrow: 'Services',
    title: { before: 'What we ', accent: 'build', after: '.' },
    tagline: 'WEBSITES · SOFTWARE · AUTOMATION · AI',
    items: [
      { label: '01 / build', icon: 'monitor', title: 'Websites & redesigns', text: 'New websites, revamps and redesigns of sites and apps that look modern, load fast and bring in customers.', tags: ['Company website rebuild', 'Booking site', 'E-commerce refresh'] },
      { label: '02 / build', icon: 'code-xml', title: 'Custom software', text: 'Web apps, client portals and internal tools built from scratch around how you work.', tags: ['Client portal', 'Inventory tracker', 'Field-service app'] },
      { label: '03 / automate', icon: 'workflow', title: 'Workflow automation', text: 'Remove manual data entry and connect your CRM, accounting, e-commerce and email.', tags: ['Lead intake and follow-up', 'Shopify to QuickBooks', 'Automated reports'] },
      { label: '04 / automate', icon: 'bot', title: 'Custom AI agents', text: 'AI assistants and AI workflows that answer customers, qualify leads, read documents and save staff hours.', tags: ['Website chat assistant', 'Document processing', 'Knowledge assistant'] },
      // CONFIRM: which open source platforms we support (brief lists Odoo, Nextcloud, n8n, Metabase).
      { label: '05 / host', icon: 'server', title: 'Open-source setup & hosting', text: 'Proven open source tools set up, customized and hosted for you as a lower-cost alternative to expensive subscriptions.', tags: ['Odoo', 'Nextcloud', 'n8n'] },
      { label: '06 / support', icon: 'life-buoy', title: 'Training & support', text: 'We train your team on what we build and stay on for updates, fixes and improvements.', tags: ['Admin training', 'Monthly support plan', 'Written guides'] },
    ],
  },

  /** Results: hidden in production until at least one item is published
   *  (real client, real number, permission to name or describe them). */
  results: {
    id: 'results',
    eyebrow: 'Results',
    title: { before: 'Work that ', accent: 'pays off', after: '.' },
    tagline: 'REAL PROJECTS · REAL NUMBERS',
    subline: 'A few projects and what changed for the business.',
    items: [
      // PLACEHOLDER: needs real client data. Never publish invented numbers.
      { published: false, industry: '[Industry]', headline: 'Cut CRM costs [X]%', before: '[Company], a [industry] firm, was paying $[X] a month for a CRM.', did: 'We moved them to a customized CRM we host.', after: 'They now pay $[Y] a month with the same features.' },
      { published: false, industry: 'Landscaping', headline: 'Stopped missing leads', before: '[Landscaping company] was losing jobs to missed calls and slow replies.', did: 'Our AI assistant now answers calls and texts 24/7 and books estimates.', after: 'Result: [X]% more leads converted / [X] more jobs a month.' },
      { published: false, industry: '[Industry]', headline: 'Saved [X] hours a week', before: '[Company] was re-typing orders into their accounting system by hand.', did: 'We automated it end to end.', after: 'The team got [X] hours back every week.' },
    ],
  },

  process: {
    id: 'process',
    eyebrow: 'How we work',
    title: { before: 'How it ', accent: 'works', after: '.' },
    tagline: 'CALL · PLAN · BUILD · LAUNCH',
    steps: [
      { icon: 'message-square', title: 'Tell us the project', text: 'Book a free intro call and walk us through what you need.' },
      { icon: 'clipboard-list', title: 'Get a clear plan', text: 'We send a scope, timeline and quote. No surprises.' },
      { icon: 'hammer', title: 'We build it', text: 'Regular check-ins and demos so you see progress as it happens.' },
      { icon: 'rocket', title: 'Launch and support', text: 'We launch, train your team and stay on for support.' },
    ],
  },

  why: {
    id: 'why',
    eyebrow: 'Why us',
    title: { before: 'Why ', accent: 'SafariDesk', after: '.' },
    tagline: 'ONE TEAM · NO SALARY · NO DISAPPEARING',
    values: [
      { icon: 'piggy-bank', title: 'Costs less than a hire', text: 'Pay for projects, not a full-time salary, benefits and recruiting.' },
      { icon: 'users', title: 'A full team of skills', text: 'Web, software, automation and AI from one place.' },
      { icon: 'trending-up', title: 'Scales with you', text: 'Bring one project, or keep us on monthly as your go-to tech team.' },
      { icon: 'shield-check', title: "We don't disappear", text: 'Clear updates during the build, support and training after launch.' },
    ],
    table: {
      columns: ['Hire in-house', 'Freelancer', 'SafariDesk Tech'],
      rows: [
        { label: 'Cost', cells: ['Full salary, benefits, equipment', 'Hourly, varies', 'Per project or flat monthly plan'] },
        { label: 'Time to start', cells: ['Months of recruiting', 'Days to weeks', 'Days after the intro call'] },
        { label: 'Skills', cells: ["One person's skill set", "One person's skill set", 'Web, software, automation and AI'] },
        { label: 'Reliability', cells: ['Depends on retention', 'Hit-or-miss', 'Dedicated partner with support after launch'] },
        { label: 'When work slows down', cells: ['Still paying', 'Gone', 'Pause or scale down'] },
      ],
    },
  },

  pricing: {
    id: 'pricing',
    eyebrow: 'Ways to work with us',
    title: { before: 'Ways to ', accent: 'work', after: ' with us.' },
    tagline: 'SPRINT · PARTNER · PROJECT',
    // Included items are split from the brief's one-line "What's included".
    offers: [
      { label: 'Sprint', title: 'Quick-win sprint', text: 'One automation or AI workflow, live fast, to prove value.', items: ['One automation or AI workflow', 'Live fast, to prove the value', 'Scoped and quoted after the intro call', 'Support after launch'], timeline: '2 to 4 weeks', featured: false, badge: '' },
      { label: 'Monthly plan', title: 'Ongoing tech partner', text: 'The replacement for an in-house developer, on a monthly plan.', items: ['Updates and fixes', 'New features', 'Hosting', 'Training for your team', 'Web, software, automation and AI from one place'], timeline: 'Monthly', featured: true, badge: 'Replaces a full-time hire' },
      { label: 'Project', title: 'One-off project', text: 'A website, redesign, app, integration, automation or AI agent.', items: ['Scoped and quoted up front', 'Websites, redesigns and apps', 'Integrations, automations and AI agents', 'Delivered and launched', 'Support after launch'], timeline: '2 to 12 weeks', featured: false, badge: '' },
    ],
    cta: { label: 'Book an intro call', href: '#contact' },
    note: 'Every project is scoped and priced after a free introductory call.',
  },

  /** Clients: hidden in production until at least one logo or project is
   *  published (with the client's permission). Never ship invented clients. */
  clients: {
    id: 'clients',
    eyebrow: 'Clients',
    title: { before: "Who we've ", accent: 'worked with', after: '.' },
    tagline: 'D.C. · ACROSS THE US · WORLDWIDE',
    subline: 'SafariDesk Tech is a Washington, D.C.-based software partner serving teams locally, across the US and worldwide.',
    // PLACEHOLDER: Dev to supply names and logo permission (logo files in /public/clients/).
    logos: [
      { published: false, name: 'Client 1', initials: 'C1', src: '' },
      { published: false, name: 'Client 2', initials: 'C2', src: '' },
      { published: false, name: 'Client 3', initials: 'C3', src: '' },
      { published: false, name: 'Client 4', initials: 'C4', src: '' },
      { published: false, name: 'Client 5', initials: 'C5', src: '' },
      { published: false, name: 'Client 6', initials: 'C6', src: '' },
    ],
    // PLACEHOLDER: Dev to supply projects 1 to 6.
    projects: [
      { published: false, industry: '[Industry]', name: 'Client portal for a [industry] firm', problem: 'Intake ran on email and spreadsheets.', built: 'A self-service portal connected to their CRM.', tech: ['[Platform]', '[CRM]'], result: '' },
      { published: false, industry: '[Industry]', name: '[Project name]', problem: '[One-line problem]', built: '[What we built]', tech: ['[Tech]', '[Platform]'], result: '[Result, if available]' },
      { published: false, industry: '[Industry]', name: '[Project name]', problem: '[One-line problem]', built: '[What we built]', tech: ['[Tech]', '[Platform]'], result: '' },
    ],
  },

  faq: {
    id: 'faq',
    eyebrow: 'FAQ',
    title: { before: 'Good ', accent: 'questions', after: '.' },
    tagline: 'STRAIGHT ANSWERS',
    items: [
      { q: 'What kinds of projects do you take on?', a: 'Anything software: websites and redesigns, custom apps and portals, automations, integrations, AI agents, and setting up or hosting tools.' },
      { q: 'Why not just hire a developer?', a: "A full-time hire costs a salary and benefits even when there's no project. With us you pay for the work you need and get a wider range of skills." },
      { q: 'What size businesses do you work with?', a: 'Small and mid-sized teams, in the D.C. area, across the US and worldwide.' },
      { q: 'How much does a project cost?', a: 'It depends on scope. After a free intro call we send a clear quote before any work starts.' },
      // CONFIRM: timelines (the brief marks this answer [confirm]).
      { q: 'How fast can we start?', a: 'Usually within days of the intro call. Small projects take 2 to 4 weeks; larger builds 4 to 12 weeks.' },
      { q: 'Do we own what you build?', a: 'Yes. The code, content and data are yours.' },
      { q: 'What happens after launch?', a: 'You can run it yourselves, or keep us on a monthly plan for updates, hosting, fixes and new features.' },
    ],
    more: { label: 'Still unsure? Book a free call', href: '#contact' },
  },

  contact: {
    id: 'contact',
    line: 'Your software team, without hiring in-house.',
    reach: 'Washington, D.C. · US-wide · remote',
    eyebrow: 'Get started',
    title: { before: "Let's find the hours you're ", accent: 'losing', after: '.' },
    tagline: 'FREE 30-MINUTE CALL',
    text: "Tell us what you'd like to fix, then pick a time for a free 30-minute call.",
    teamSizes: ['1–10', '11–50', '51–250', '250+'],
    submit: 'Send and book a call',
    success: 'Thanks, we have your message. Pick a time for your free 30-minute call below.',
    bookingPending: "Booking link coming soon. We'll email you to set a time.",
  },

  footer: {
    chips: ['Taking new projects', 'Free intro call', 'Washington, D.C. / US / remote'],
    legal: [
      { label: 'Privacy policy', href: '/privacy' },
      { label: 'Terms', href: '/terms' },
    ],
    // Black strip at the very bottom of every page.
    strip: {
      legalName: 'SafariDesk LLC',
      credit: 'Designed & built by',
      brand: 'SafariDesk Tech',
    },
  },
};

export type HeroProp = {
  name: string;
  w: number;
  h: number;
  anchor: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  xo: readonly number[];
  yo: readonly number[];
  from: 'left' | 'right' | 'bottom';
  fromY: number;
  rotate: readonly [number, number];
  start: number;
  duration: number;
  show: readonly boolean[];
  parallax: number;
  preload: boolean;
};
