# SafariDesk Tech website

Marketing site for SafariDesk Tech. Built with **Astro 7**, **Tailwind CSS v4** and **GSAP** (with ScrollTrigger), in TypeScript. It uses no jQuery and no slider plugin.

Phase 1 is the fixed header, the mobile menu and the full-screen hero. The other sections (`#services #work #process #pricing #faq #contact`) are empty anchored stubs for now.

## Run it

You need **Node 22.23.4 or newer** (Astro 7 requires it). `.nvmrc` pins a version; with nvm, run `nvm use`.

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # static site in dist/
npm run preview   # serve dist/ locally
npm run check     # type-check
```

Set the real domain at build time so canonical URLs are correct: `SITE_URL=https://your-domain.com npm run build`.

## Where things live

Copy, colours, image paths, timings and hero geometry are all in **`src/content/site.ts`**.

| What | Where in `site.ts` |
| --- | --- |
| SEO title and description | `seo` |
| Colours (set on `<html>` as `--c-*` variables) | `colors` |
| Nav links, LinkedIn URL, email | `nav` |
| Headlines, tagline, button, hidden H1 text | `hero` |
| Font sizes, letter-spacing and offsets per breakpoint | `type` |
| Each image prop: size, corner anchor, offsets, entry side, rotation, start, duration, visibility, parallax level | `props` |
| Entrance timings (ms), eases and text parallax levels | `timing` |

Other files:

```
src/components/Nav.astro         fixed header (transparent → white after the hero), hamburger
src/components/MobileMenu.astro  full-screen white menu below 1025px
src/components/Hero.astro        hero layout (pure CSS, final state)
src/scripts/hero.ts              GSAP entrance timeline + scroll parallax
src/scripts/nav.ts               header state, active link, mobile menu behaviour
src/assets/fonts/                Montserrat 800, Poppins 500/600 (self-hosted, OFL)
public/hero/                     hero images
```

## How the hero scales

The hero uses a four-level responsive grid, the same model as the reference design:

| Level | Viewport width | Grid |
| --- | --- | --- |
| 0 | 1024px and up | 1240 × 868 |
| 1 | 778–1023px | 1024 × 768 |
| 2 | 480–777px | 778 × 960 |
| 3 | under 480px | 480 × 720 |

Every size and offset in `site.ts` is in grid pixels. It's multiplied by `u = min(1, viewportWidth / gridWidth, viewportHeight / gridHeight)`, so the whole composition scales together.

Image props are positioned from a corner of the hero (`anchor`). For right and bottom anchors, a positive offset moves the prop inward.

## Hero images

The nine props in `public/hero/` are cut out of free Unsplash photos (commercial use OK, no attribution required). `scripts/hero-images/README.md` lists the sources and explains how to regenerate them.

To swap one for a different image:

1. Make a transparent PNG at **2× the slot size** listed in `site.ts` → `props`, using the same file name. For example, `mouse.png` is 496 × 788 for a 248 × 394 slot.
   The files are `mouse`, `plant`, `keyboard`, `laptop`, `stylus`, `phone`, `coffee` and `glasses`.
2. Save a `.webp` version next to it. Browsers get the WebP and fall back to the PNG. For example, run `cwebp -q 86 -alpha_q 90 mouse.png -o mouse.webp`.
3. If an item is cut off by its photo's frame, put the straight cut on the side that sits off-screen in the hero (for example, top and right for `plant`).

`mouse`, `plant` and `laptop` are preloaded, because they're on screen first. The rest load lazily.

## Motion

- On page load, the hero fades in over 800ms. Three headlines flip in and out in 3D at the same spot and the last one stays. The tagline and button flip up, and the props fly in from off screen and rotate into place. Everything plays once.
- On scroll, each layer moves by `scrollY × level / 100` (text +15, button +20, props −10 to −30). Levels are in `site.ts`.
- With `prefers-reduced-motion` (or without JS), the hero renders straight in its final state: last headline, tagline, button and props in place, with no parallax.

## Page sections

After the hero: **What we do** (`#about`, pinned briefly) · **Services** (`#services`, a scroll-driven stack) · **Trusted by** (`#clients`, logo rows) · **Selected work** (`#work`, black panel) · **How we work** (`#process`) · **Why us** (`#why`) · **Ways to work with us** (`#pricing`) · **FAQ** (`#faq`) · **Contact** (`#contact`) · footer. Copy for all of them lives in `src/content/site.ts`; the components are in `src/components/sections/`. Shared tokens are in `src/styles/sections.css`.

**Selected work and the client logos are not rendered in production** until at least one item has `published: true` (a real client, real numbers, and permission to show them). In `npm run dev` they show as grey tiles with `[Placeholder]` captions and grey name stand-ins. The nav's "Our Work" link points to `#work` and is left out while Selected work doesn't ship.

## Environment variables

Copy `.env.example` to `.env`:

| Variable | Used for |
| --- | --- |
| `PUBLIC_FORM_ENDPOINT` | Formspree endpoint for the contact form. While empty, the form says it isn't connected yet. |
| `PUBLIC_BOOKING_URL` | Calendly or Cal.com page embedded after the form is sent. While empty, a "booking link coming soon" note shows instead. |
| `SITE_URL` | Production domain, used for canonical URLs, Open Graph and JSON-LD. |

Analytics: `src/scripts/analytics.ts` sends CTA clicks (`cta_click`) and form submits (`form_submit`) to Plausible or Umami once either script is added to the page. Until then, it does nothing.

## Placeholders to replace before launch

Search `site.ts` for `PLACEHOLDER` and `CONFIRM`. These are the email and LinkedIn URL, the open-source platform list, the FAQ timelines, all Selected work projects and client logos, and the logo. The legal pages are in `src/pages/privacy.astro` and `src/pages/terms.astro`.
