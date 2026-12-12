# DESIGN.md

The visual system for Udit Singh's portfolio. Tokens live in `src/app/globals.css`; components use role names, never raw values. The colour-role table in `tests/e2e/support/routes.ts` enforces the roles below in both themes.

## Direction: quiet precision

Swiss, typography-led minimalism on neutral, Apple-like surfaces: one grotesk, a monochrome base, one blue accent, soft rounded cards for the work, and motion that only confirms what the reader did.

**Why this, for this audience.** A founder or hiring manager spends under a minute here and is judging engineering taste, not decoration. Typography-led minimalism puts the proof (shipped systems, merged PRs, a security advisory) first and reads as confident; it also ages well and stays fast. Glassmorphism, aurora gradients, neo-brutalism and dark-cinematic styles were rejected: they signal trend-following, cost contrast and performance, and pull attention from the work. Bento cards are used for one job only: giving each project's real screenshot the space a scanning reader needs.

References: apple.com (surfaces, pill controls, translucent sticky nav), rauno.me and joshpuckett.me (restraint, type-first personal sites), linear.app (card rhythm on neutral grey).

## Colour roles

Neutral greys, no warm tint: it reads as product, not paper. Every text role passes WCAG AA (4.5:1) on paper, surface and card in both themes.

| Role        | Light     | Dark      | Use                                                              |
| ----------- | --------- | --------- | ---------------------------------------------------------------- |
| `paper`     | `#fbfbfc` | `#0b0b0c` | Page background                                                  |
| `surface`   | `#f2f2f4` | `#151517` | Cards, the contact panel, secondary buttons, image wells         |
| `card`      | `#ffffff` | `#1c1c1f` | Raised layer inside a surface (status pills, screenshot frames)  |
| `ink`       | `#111114` | `#f4f4f5` | Headings, names, primary text                                    |
| `ink-2`     | `#46464e` | `#b6b6bd` | Supporting text, summaries, nav                                  |
| `ink-3`     | `#6a6a73` | `#8e8e97` | Metadata: dates, stacks, captions                                |
| `rule`      | `#e4e4e8` | `#26262a` | Hairlines and card borders                                       |
| `accent`    | `#0a5bd6` | `#73a7ff` | Primary button, current nav item, focus ring, the monogram dot   |
| `on-accent` | `#ffffff` | `#0b0b0c` | Text on the accent                                               |
| `live`      | `#1f9d55` | `#3ccf7c` | The availability dot only (never text)                           |

Contrast (light / dark), on paper: ink 18.2 / 17.9, ink-2 9.0 / 9.8, ink-3 5.2 / 6.1, accent 5.8 / 8.2; on-accent on accent 6.0 / 8.2. Lowest pair: ink-3 on surface, 4.8 / 5.6.

The accent stays rare: the seven allowed uses are listed in `accentAllowed` and the audit fails on any other.

## Typography

One family, Schibsted Grotesk (400, 600), with JetBrains Mono for code only. A grotesk with some character reads as chosen; Inter or the system stack reads as a default.

| Token       | Size (360 → 1440 px)  | Line height | Tracking | Use                     |
| ----------- | --------------------- | ----------- | -------- | ----------------------- |
| `display`   | 44 → 80 px            | 0.98        | -0.045em | The name, once          |
| `title`     | 36 → 56 px            | 1.02        | -0.035em | Inner page titles       |
| `h2`        | 28 → 44 px            | 1.08        | -0.03em  | Section headings        |
| `statement` | 22 → 32 px            | 1.25        | -0.015em | Positioning, card names |
| `body`      | 17 → 19 px            | 1.6         | 0        | Reading text            |
| `small`     | 15 px                 | 1.5         | 0        | Metadata, controls      |
| `eyebrow`   | 13 px, 600            | 1.3         | 0.01em   | Status pill, labels     |

Headings balance, paragraphs wrap `pretty`; numbers in tables and counts are tabular.

## Space and layout

- Frame: 1200 px measure, gutters 16 → 48 px (`container-page`), 12-column grid with 24 px gaps on desktop.
- Section rhythm: 96 → 160 px between sections (`section-gap`), always larger than any gap inside a section.
- Base step 4 px; component padding uses 16, 24, 32, 40, 56.
- Sticky header, 64 px tall on desktop; anchors scroll clear of it (`scroll-padding-top`).

## Radius and depth

| Token            | Value  | Use                                   |
| ---------------- | ------ | ------------------------------------- |
| `radius-control` | 999 px | Buttons and the theme toggle          |
| `radius-card`    | 24 px  | Cards, panels, the desktop portrait   |
| `radius-media`   | 14 px  | Screenshots and case-study figures    |

The status pill uses 16 px (a pill that holds a dot and a sentence reads better softened than fully round), and the portrait drops to 12 px on phones, where it is narrow.

Depth is a hairline, not a shadow: cards sit on `surface` with a 1 px `rule` ring; a soft shadow appears only on hover (light theme) so the lift reads. Images keep a 10 % ink hairline (`image-edge`) so screenshots hold their edge on any background.

## Motion

Motion confirms an action; it never performs. All of it is CSS, so it adds no JavaScript.

| Interaction          | Motion                                                        | Duration / easing      |
| -------------------- | ------------------------------------------------------------- | ---------------------- |
| Press (any control)  | scale 0.97                                                    | 120 ms, `ease-out`     |
| Card hover / focus   | card lifts 2 px, screenshot rises 6 px, arrow nudges 3 px     | 320 ms, `ease-spring`  |
| Header on scroll     | hairline and translucency fade in (scroll-driven)             | tied to first 64 px    |
| Section reveal       | rises 16 px into place as it enters (scroll-driven, transform only) | tied to view     |
| Availability dot     | a soft ring pulses every 2.4 s                                | 2.4 s, `ease-out`      |

`ease-out` is `cubic-bezier(0.22, 1, 0.36, 1)`; `ease-spring` is `cubic-bezier(0.2, 0.9, 0.25, 1.05)`. Reveals animate transform only, never opacity, so text never paints at reduced contrast (axe and Lighthouse stay at 100) and the LCP element is never delayed. Everything is off under `prefers-reduced-motion`, and scroll-driven effects only run where `animation-timeline` is supported.

## Components

- **Header:** monogram and name, nav (Work, Open source, About, Resume), theme toggle. Sticky, translucent paper with a backdrop blur that appears once the page scrolls. Current page: ink with a 2 px accent underline.
- **Status pill:** `card` background, `rule` ring, 16 px radius, eyebrow-size text at weight 600 in ink, the `live` dot. Used once, for availability, above the name; the location follows it in ink-3.
- **Buttons:** pill, 44 px tall. Primary is accent with on-accent text; secondary is surface with an ink label and a hairline ring. One primary per view.
- **Project card:** `surface`, 24 px radius, title (statement, ink) with an arrow when a case study is published, summary (ink-2), stack or status (ink-3), then the product screenshot in a `card` frame that bleeds to the card's bottom edge. The whole card is the link. A draft in a production build is not a link and shows its Code and Live demo links instead. Bento layout on desktop: 7 + 5 columns, then 5 + 7.
- **Stat strip:** three counts computed from the ledger (merged PRs, projects, advisories) in `surface` tiles: h2-size tabular figures in ink, each over an ink-2 label. Label first in the DOM so a figure never reads apart from its words. Never typed by hand.
- **Ledger rows:** date (ink-3), project and number (ink-2), title link (ink), status. "Found & fixed" is the one accent mark; "Proposed & built" stays ink-2.
- **Contact panel:** the footer's call to action in a `surface` card: heading, contact row, the ownership line. Colophon and last-updated line sit below it.
- **Links in prose:** ink or ink-2 text, a quiet underline at 40 % of ink-3 that takes the accent on hover.
- **Focus:** 2 px accent outline, 2 px offset, on everything.

## Case studies

The case-study components keep their existing rules and take the new radii: the TL;DR is a `card` with a hairline ring (what it is, the hard part, how to check it); prose holds a 41 rem text measure, with figures allowed wider; diagrams use 1.25 px currentColor strokes in ink-2 with labels in the interface face and one key node in accent; phones get a focusable scroll region for wide figures.

## Accent use

Accent appears only on: the current nav item's underline, the monogram dot, the "Found & fixed" ledger mark, the primary button, a link underline on hover, the one key node in each diagram, and focus outlines. The colour-role audit (`tests/e2e/support/routes.ts`) enforces this list.

## Light and dark

Both themes are first-class and share every rule above. Dark is near-black neutral, not blue-black; cards separate by a lighter surface plus a white 6 % ring instead of shadow. The theme follows the system until the reader chooses, and the choice persists.

## Don'ts

- No gradients behind text, no glass panels, no glow, no parallax, no cursor effects.
- No second accent colour, and no accent on body text.
- No animation on load for the hero: the name and photo are there at first paint.
- No stock icons for skills, no logo walls, no progress bars for "skill levels".
