# Digital Intimacy — pre-launch site

A pre-launch site and interactive feed prototype for a mobile-first vertical
video platform in the adult creator economy. Two audiences, in order: a
merchant underwriter deciding whether this is a real, compliant operation, and
an established creator deciding whether the platform is serious. The site is a
working argument for both.

**Every image on the site is procedural** — a parametric field shader, not
footage. No performers, no likenesses, no uploads.

## Creative direction

A private gallery with a screening room at the back: paper-and-ink editorial
front-of-house, a velvet-dark feed behind it, and *the door* as the single
recurring motif — beginning with the age gate itself.

- **Palette** — bone paper, iron-gall ink, International Klein Blue for
  doors/choice, and a restrained gilt used only for money.
- **Type** — Fraunces variable (display and body, all optical axes) with
  IBM Plex Mono for labels, tags, and prices.
- **Motion** — one shared WebGL context, one über-shader; every scene is a
  point in its parameter space and every transition a CPU-side morph, so scene
  changes cost the GPU nothing extra.

## Stack

Vite + vanilla TypeScript. No framework, no three.js — the WebGL engine is
~250 lines (`src/gl/engine.ts`). Hash-routed SPA so the age gate blocks every
route from a single entry point, with state held in memory only. Runtime
payload is ~20 KB gzipped JS plus fonts.

```
npm install
npm run dev        # local dev server
npm run build      # type-check + production build to dist/
npm run preview    # serve dist/ on :4173
CHROMIUM_PATH=... npm run audit   # headless audit (see below)
```

## The rules the site keeps

- **Age gate** — genuinely blocking: gated content is not in the DOM until the
  attestation, deep links included, and the attestation does not survive a
  reload. The paperwork routes (`#/terms`, `#/privacy`, `#/2257`, `#/dmca`,
  `#/billing`) stay readable *outside* the gate: a regulator should never have
  to attest an age to read the terms.
- **No dark patterns** — no countdowns, no scarcity, no exit guilt, no hidden
  prices. Every door shows its tags and its price before it costs anything.
  Craft is the retention mechanism.
- **Accessibility** — keyboard-navigable throughout (the gate, the feed, the
  doors, the map), visible focus, `aria-live` announcements for wallet events,
  and a designed `prefers-reduced-motion` experience: composed stills with
  crossfades rather than a stripped page, and press-to-unlock instead of
  hold-to-unlock.
- **Performance** — adaptive resolution: the engine starts at a modest buffer
  scale, steps down when the measured frame EMA slips past budget (dropping
  noise octaves as it goes), and earns sharpness back on fast devices. In
  software-rendered headless Chromium under 4× CPU throttle — far below a
  mid-range phone's real GPU — the feed holds 60 fps.

## Audit

`scripts/audit.mjs` drives the built site in headless Chromium and checks:
gate blocking and re-blocking, keyboard entry, every route and footer link,
the full door → unlock → end-card flow with wallet arithmetic, overlay focus
traps, horizontal overflow at 320 px, reduced-motion rendering, and FPS under
CPU throttle. It exits non-zero on any failure.

## Structure

```
src/
  gl/        engine.ts (WebGL), scenes.ts (every film as parameters)
  lib/       dom.ts, motion.ts, router.ts
  state/     store.ts — wallet, entitlements, attestation (memory only)
  content/   series.ts — the “Low Light” branching graph
  ui/        gate.ts, shell.ts (header/footer)
  pages/     home, watch (feed + doors + map), creators, doc, legal
  styles/    main.css (tokens/base), pages.css
```
