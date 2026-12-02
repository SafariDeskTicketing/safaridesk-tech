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

## Swapping the hero images

The images in `public/hero/` are **neutral grey placeholders**. To use the real ones:

1. Export each image as a transparent PNG at the size listed in `site.ts` → `props` (for example `mouse.png` is 248 × 394), with the same file name.
   The files are `mouse`, `plant`, `notebook`, `laptop`, `stylus`, `highlighter`, `coffee`, `clip-1` and `clip-2`.
2. Also save a `.webp` version next to each PNG. Browsers get the WebP and fall back to the PNG. For example, run `cwebp -q 86 -alpha_q 90 mouse.png -o mouse.webp`.
3. If an image needs a different size, change its `w`/`h` in `site.ts`. Nothing else needs to change.

`mouse`, `plant` and `laptop` are preloaded, because they're on screen first. The rest load lazily.

## Motion

- On page load, the hero fades in over 800ms. Three headlines flip in and out in 3D at the same spot and the last one stays. The tagline and button flip up, and the props fly in from off screen and rotate into place. Everything plays once.
- On scroll, each layer moves by `scrollY × level / 100` (text +15, button +20, props −10 to −30). Levels are in `site.ts`.
- With `prefers-reduced-motion` (or without JS), the hero renders straight in its final state: last headline, tagline, button and props in place, with no parallax.
