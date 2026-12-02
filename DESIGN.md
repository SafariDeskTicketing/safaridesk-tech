# Design language

**One desk.** The hero is a desk seen from above; every section after it is
paper and objects lying on that same desk. Tokens live in
`src/styles/sections.css`; motion in `src/scripts/sections.ts`.

## Colour

| Token | Value | Use |
| --- | --- | --- |
| `--s-bg` | `#F9F9F9` | The desk: page background everywhere |
| `--s-paper` | `#FFFFFF` | Cards, table, form (no border, no tint) |
| `--s-ink` | `#333333` | Headings, item titles, labels |
| `--s-body` | `#5B6662` | Body copy |
| `--s-eyebrow` | `rgba(51,51,51,.5)` | Eyebrows (nav-link style) |
| `--s-green` | `#12A150` | Heading accent word, checks, the pencil line, icon hover |
| `--s-blue` | `#007AFF` | Optional accent, **at most one section** |
| `--s-button` | `#0B7A3B` | Primary button fill (AA with white text) |
| `--s-rule` | `rgba(51,51,51,.12)` | Hairlines *inside* paper only |

## Type

| Role | Font | Size | Other |
| --- | --- | --- | --- |
| Section H2 | Montserrat 800 | `clamp(32px, 4.2vw, 52px)` | -0.05em, line-height 1.05, centred, ends with a full stop, one accent word |
| Tagline | Poppins 500 | 14px (12px phone) | uppercase, letter-spacing 4px (2px phone), `·` separators, centred |
| Eyebrow | Poppins 600 | 12px | uppercase, letter-spacing .6px |
| Item title | Poppins 600 | 18px | `--s-ink` |
| Body | Poppins 400 | 15px / 1.7 | `--s-body` |
| "What we do" | Montserrat 700 | as hero sub | -0.03em, words darken as you scroll |
| Button | Poppins 600 | 14px | uppercase, letter-spacing 2px, pill, padding 15px 40px |

No serif, no italics.

## Surface

- Paper: white, radius 6px, shadow `0 12px 24px rgba(0,0,0,.18)` (the same
  shadow baked into the hero props).
- Hover: lift 4px, shadow `0 18px 32px rgba(0,0,0,.2)`.
- Section padding-block 140px (desktop) / 90px (phone); container max 1240px;
  grids centred.
- Icons: Lucide, stroke 1.5, `#333`, no chips; green only on hover.
- Featured card / our table column: 4px green top edge.
- Inputs: bottom rule only; focus turns it green.

## Desk props

Cut-outs from the hero pipeline (`scripts/hero-images/process.py`), same baked
shadow. `SectionProp.astro` places them; at most two per section, never over
text or cards (checked by an overlap diff at 1920–768). Hidden below 768px,
except the pencil, which shrinks.

| Section | Prop | Shown from |
| --- | --- | --- |
| What we build | plant, peeking from the right edge | 1360px |
| How it works | pencil on the progress track | always |
| Why SafariDesk | coffee cup, left of the table | 1440px |
| Contact | phone, right of the form | 1440px |
| Footer | keyboard corner, bottom-left | 768px |

## Motion

All GSAP + ScrollTrigger on Lenis. `prefers-reduced-motion`: nothing moves,
everything is in its final state.

| What | From | Timing |
| --- | --- | --- |
| H2 | `y:-30, scale:1.4, rotationX:-45, opacity:0, transformPerspective:600` | 1.2s `power4.out`, at 75% into view, once |
| Tagline | `y:30, rotationX:45, opacity:0` | 1.2s, 0.15s after the H2 |
| Cards | `y:-40, rotation: random ±3°, opacity:0` | 0.9s `power4.out`, stagger 0.07 |
| Props | fly in from their edge (±35° turn), then scroll parallax | 1.6s `power4.out` |
| Pencil | travels the track left → right, green line draws behind the tip | scrubbed, reversible; pinned with lit steps from 1024px |
