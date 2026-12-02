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
    statementUnlit: 'rgba(21, 21, 21, 0.24)',
    statementLit: '#151515',
    statementAccent: '#12A150',
  },

  nav: {
    links: [
      { label: 'Home', href: '#top' },
      { label: 'Services', href: '#services' },
      { label: 'Our Work', href: '#work' },
      { label: 'Process', href: '#process' },
      { label: 'Contact', href: '#contact' },
    ],
    // TODO: replace with the real profile and inbox before launch.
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
    /** Desktop pin length (ScrollTrigger end) and how early the last word lights. */
    pinEnd: '+=110%',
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

  sections: [
    { id: 'services', label: 'Services' },
    { id: 'work', label: 'Our work' },
    { id: 'process', label: 'Process' },
    { id: 'pricing', label: 'Pricing' },
    { id: 'faq', label: 'FAQ' },
    { id: 'contact', label: 'Contact' },
  ],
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
