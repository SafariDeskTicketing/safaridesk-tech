# SafaDesk Tech website

Marketing site for SafaDesk Tech, an on-demand software team for small and mid-sized businesses.

Built with **Astro 7**, **Tailwind CSS v4**, **GSAP** (with SplitText) and **Lenis**, in TypeScript.
Phase 1 covers the opening animation, the sticky nav (with the mobile menu) and the hero.
The other sections are anchored stubs for now.

## Run it

You need **Node 22.23.4 or newer**, because Astro 7 requires it. `.nvmrc` pins a version. With nvm, run `nvm use`.

```bash
npm install
npm run dev       # http://localhost:4321
```

## Build

```bash
npm run build     # static output in dist/
npm run preview   # serve dist/ locally on http://localhost:4321
```

`dist/` is plain static files, so you can deploy it to any static host (Netlify, Vercel, Cloudflare Pages, S3 and so on).
Before launch, set the real domain so the canonical and Open Graph URLs are correct:

```bash
SITE_URL=https://your-domain.com npm run build
```

You can also edit the `site` fallback in `astro.config.mjs`.

## Where to edit things

| What | Where |
| --- | --- |
| **All copy**: nav links, status pill, hero phrases and colours, tagline, H1, subhead, CTAs, trust line, text in the hero cards, SEO title and description | `src/content/site.ts` |
| **Colours, radius, shadows, easing** | `src/styles/tokens.css` (CSS variables, also exposed to Tailwind as `bg-ink`, `text-forest`, `rounded-card`, `shadow-soft` and so on) |
| Global styles: buttons, pills, glass cards, focus rings | `src/styles/global.css` |
| Fonts (self-hosted, preloaded, metric-matched fallbacks) | files in `src/assets/fonts/`, config in `astro.config.mjs` |
| Logo placeholder | `src/components/Wordmark.astro`, `public/favicon.svg` |
| Social image placeholder (1200 × 630) | `public/og-image.png` |

### Components

```
src/
  components/
    Preloader.astro     opening overlay (wordmark + progress line)
    Nav.astro           sticky header, sliding active pill, CTA
    MobileMenu.astro    full-screen menu below 1024px
    Hero.astro          location pill, cycling headline, H1, CTAs, scroll cue
    HeroProps.astro     the five glass cards around the hero
    FlowLines.astro     green SVG strokes in the background
    ArrowButton.astro   pill button with the sliding arrow and magnetic hover
    Wordmark.astro      text and SVG logo placeholder
  layouts/Base.astro    <head>, SEO and OG tags, fonts, skip link, intro-mode boot script
  pages/index.astro     page and section stubs (#services #work #process #pricing #faq #contact)
  scripts/              client-side code; GSAP and Lenis load only in the browser
    main.ts             entry point
    intro.ts            GSAP master timeline (full / quick)
    headline-cycle.ts   cycles the display phrases
    hero-props.ts       mouse parallax, idle float, flow-line drift, magnetic buttons
    nav.ts              scroll states and the active-section pill
    mobile-menu.ts      open and close, scroll lock, focus trap
    smooth-scroll.ts    Lenis setup and anchor scrolling with the header offset
```

## Motion behaviour

- **First visit in a browser session:** the full opening sequence plays (about 2.2s). The choice is stored in `sessionStorage` under `sd-intro-seen`.
- **Later visits, deep links (`/#pricing`), or when storage is blocked:** a 0.4s fade-in plays instead.
- **`prefers-reduced-motion`:** there's no preloader, no headline cycling (the final phrase shows), no parallax or float, and no smooth-scroll takeover.
- **Fallback:** if the script bundle hasn't started after 4.5s, a failsafe in `Base.astro` shows the static page.

To see the full intro again, run `sessionStorage.clear()` in the console and reload.

## Accessibility notes

- There's exactly one `<h1>`. The big cycling headline is decorative (`aria-hidden`).
- Green CTAs use ink text (7.4:1). Green is never used for small text on light backgrounds.
  The green headline phrase uses `--green-hover` so large text keeps at least 3:1 contrast.
- The page has a skip link, landmarks, green focus rings, and `aria-current` on the active nav link.
  The mobile menu has `aria-expanded`, a focus trap, closes on Esc, and makes the background inert while open.
