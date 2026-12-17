# The Celestial Engineering Studio: design system

This profile is a small generated site. Every SVG in `assets/` comes from a script in `scripts/`. All copy lives in `data/*.json`, and `README.md` is assembled from both. Change the data or a generator and rebuild; never edit SVGs by hand.

## Palette

| Token | Hex | Role |
| --- | --- | --- |
| Midnight | `#130D24` | page and card backgrounds |
| Cosmic | `#38204F` | panels, glows, chips |
| Lavender | `#B794F6` | primary accent, Lumi's fur, labels |
| Blush | `#F4A6D7` | secondary accent, highlights, flowers |
| Pearl | `#FCE4F3` | headline text, light details |

Every other colour is a blend of these five, optionally at reduced opacity. For example, `mist` = lavender→pearl 55% for body text, and `ink` = midnight→cosmic 45% for panels. `scripts/validate-assets.mjs` measures each colour's distance to the palette's colour hull and rejects anything further than 1.5/255. Green, cyan, orange, red, white, black and grey therefore cannot slip in. Text colours are contrast-tested in `tests/assets.test.mjs`: pearl ≥ 7:1, and mist, lavender and blush ≥ 4.5:1 on midnight.

## Typography

GitHub renders README SVGs as images, so they cannot load web fonts. All text is converted to outlines at build time with [opentype.js](https://github.com/opentypejs/opentype.js), from the OFL fonts in `fonts/`:

- **Cormorant Garamond** (500/600/700 + italics): display titles and headings.
- **Manrope** (500/600/700): body copy and numbers. It has lining figures, which read better than Cormorant's old-style digits.
- **JetBrains Mono** (500/700): overlines, labels, code-like chips.

Each glyph is defined once per file and reused with `<use>`. Gradient text is drawn as a single path. The typesetter (`scripts/lib/type.mjs`) measures, wraps and balances paragraphs, and **throws on any missing glyph**, so a character the font lacks fails the build instead of rendering as a blank box. Sizes are set in 1200-wide space: body text is at least 17 units, labels at least 12.5. Lab cards are 580 wide and shown at 49% width, so they render at the same scale as the full-width cards.

## Layout and components

- `scripts/lib/svg.mjs`: palette, `mix()`, contrast, element builder, deterministic PRNG, the `doc()` wrapper (role, title, desc, reduced-motion CSS), atomic writes.
- `scripts/lib/ornaments.mjs`: sparkles, crescents, starfields, shooting stars, flowers, vines, chips and the shared card frame.
- `scripts/lib/lumi.mjs`: **Lumi**, the original mascot. A lavender celestial cat with a pearl crescent on the forehead, a blush collar with a crescent charm, pearl paws and a star-tipped tail. States: `hello`, `coding`, `reading`, `celebrate`, `garden`, `inspect`, `stargaze`, `reach` (butterfly chase), `goodbye` and `sleeping`. Portraits of each are in `assets/mascot/`.
- `scripts/art/card.mjs`: the flagship card frame (info column, visualisation panel, facts row, stack chips). It throws if any text would overflow.
- `scripts/art/projects/<id>.mjs`: one visualisation per flagship, each with its own motion:

| Card | Motion |
| --- | --- |
| Lenny | Ingestion → pgvector → skill router → providers with fallback → chat with citations |
| Purplle | Store floor with abstract tracked dots, breathing zone heatmap, an event belt into Redis Streams, live funnel |
| EVE | Booking capsule stepping through the state machine; duplicate webhooks bouncing off the `UNIQUE(event_id)` gate |
| Real-Time Orders | Stroke-sweep CDC pulse from table → trigger → `LISTEN` → broadcast waves to three clients |
| Mini Design Canvas | A cursor-driven editing session: add, drag, resize, rotate, recolour, reorder, save |
| Carbonflow | Conveyor of CSV rows into a normalisation scanner, then into the pending review table |
| Resume OpenEnv | reset/step loop arcs, a grader scale and the reward |

## Motion and reduced motion

Animation uses CSS keyframes, plus SMIL only for motion along paths. Every file includes:

```css
@media (prefers-reduced-motion: reduce) { * { animation: none !important } .rm-hide { display: none !important } .rm-show { display: inline !important } }
```

CSS cannot pause SMIL, so every SMIL element sits inside an `.rm-hide` group, and the validator enforces this. Where a moving element carries meaning, an `.rm-show` stand-in shows its resting state.

Browsers don't reliably pass the visitor's motion preference into an SVG loaded as an `<img>`; Playwright and DevTools emulation never reach it. So the README doesn't rely on the internal rule alone. Every animated image has a **static twin** in `assets/static/`: the same file with animation forced off, exactly as reduced motion shows it. Each image is served through `<picture><source media="(prefers-reduced-motion: reduce)">`, and the page evaluates that query itself. The external contribution snake has no static form, so reduced-motion visitors see a short note instead. `tests/assets.test.mjs` fails if any animated README image lacks a reduced-motion source.

## Light and dark

Section headings and dividers have `-dark`/`-light` variants and are switched with `prefers-color-scheme`. Cards and scenes carry their own midnight backgrounds, so they read the same in both GitHub themes.

## Accessibility

- Every SVG has `role="img"`, a `<title>` and a `<desc>` that spells out the information drawn in it.
- Every `<img>` in the README has meaningful alt text generated from the same data.
- Every card is followed by plain text links: repository, live demo and architecture notes.

## Accuracy rules

- Every claim on a card traces back to a file in its repository. `data/projects.json` records `evidence` and `factsSource` per project.
- Numbers that the code contradicts or that were never measured are left out. Examples: test counts that don't match the test files, a POS window that differs between README and code, unmeasured latency.
- Spring Boot appears in the Skill Atlas because the GitHub bio lists it. It is marked with an asterisk and a note, because no public repository uses it yet.
- Live telemetry uses public data only (see `MAINTENANCE.md`). Third-party repositories are never named in the generated cards.
