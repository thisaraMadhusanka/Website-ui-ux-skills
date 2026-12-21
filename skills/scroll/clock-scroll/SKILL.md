---
name: clock-scroll
description: "Build a clock-scroll product day-arc \u2014 a pinned clock dial where the product itself is the hand, orbiting the rim upright as scroll advances, hour markers igniting as it passes, a stepped HH:MM readout ticking, chapter copy swapping per hour and the daypart palette morphing dawn to dusk from one progress number. Consumes the page's main pin (max 2 per page, never beside another pin); mobile defaults to stacked hour chapters with static mini dials; reduced motion gets the same stacked chapters, no pin, no scrub."
---

# Clock Scroll

Time is the story. A pinned stage holds a large clock dial — hour markers,
minute ticks, numerals around the rim — and the product is the clock hand:
an iced latte, a serum bottle, a lamp orbits the dial as scroll advances,
staying perfectly upright, while each hour it passes swaps the chapter
copy ("7:00 first pour", "12:00 midday ice", "18:00 golden hour"), the
palette morphs through the dayparts, and a mono readout ticks. Scroll back
and time rewinds. The metaphor is earned only when the product genuinely
has a day arc: coffee, skincare AM/PM, lighting, fragrance, food and
drink occasions, "a day with…" stories.

Two forms: **orbit hand** (the reel form — product travels the rim like an
hour-hand tip, counter-rotated upright, slim hand line centre → product)
and **dial turntable** (product centre, dial rotates around it — cheaper,
safer for tall products, less distinctive). Teach orbit hand as primary.

The craft details: the product never tips (counter-rotation is exact);
motion is smooth but narrative is stepped (copy/readout change at hour
boundaries, not continuously); one progress number drives angle, ignition,
readout, chapter and palette, so they can never desync.

## When to use

- Products with a real day arc and 4–8 hour chapters worth telling.
- One hero section mid-page, with page budget for the main pin.
- A single strong product cut-out (transparent PNG/WebP) that reads at
  34–46% of dial diameter.

## When NOT to use

- Products with no time story — a clock dial as decoration is a gimmick
  that dates instantly. Use orbit-statement for statement diagrams.
- When the product must show all sides turning: that's image-sequence
  scroll or 3D, a different pipeline (can layer, but budget both).
- Pages already carrying two pins, or a pin adjacent to horizontal-scroll
  / image-sequence pins.
- Catalogues/pickers: choosing from a ring is radial-product-table.

## Reference examples

Researched 2026-12-15 for pack #10 (Den Kravchu reel, GetLayers templates;
reel internals not inspected — exact staging beyond "product turns on a
clock face as you scroll" is unknown and not claimed).

- GSAP ScrollTrigger docs — **opened**: pin + scrub catch-up, snap to
  labels with velocity-aware duration, `anticipatePin`, `matchMedia()`.
  https://www.gsap.com/docs/v3/Plugins/ScrollTrigger/
- KineticForm "Scroll dial" — **opened**: closest production analogue;
  titles on dial spokes, active one level, step angles 45°/30°/20°
  (airier→denser), settles to nearest, transform/opacity only, reduced
  motion = plain list. https://www.kineticform.dev/en/experiments/scroll-dial
- Elegant Themes animated clock tutorial — **opened**: time mapping
  (hour hand 30°/hour, minute 360°/hour), transform-origin construction.
  https://www.elegantthemes.com/blog/divi-resources/how-to-design-an-animated-clock-with-divis-scroll-effects
- Snippet-level (not opened): MotionPrompts rotating-hand hero (paid
  prompt, description only), webdevpuneet scroll safe-dial, OverC Soft
  Hours case (hour-per-flavour, page recolours per hour).
- Synthesis: orbit-hand vs turntable variants, sweep/pin defaults, dial
  sizing, readout stepping, per-hour product-state crossfades, mobile
  stacked fallback, palette-lerp discipline.

## Design tokens

| Token | Default | Notes |
|---|---|---|
| Pin distance | +=300% (4 chapters) → +=500% (8h) | ~75–100vh scroll per hour; this is THE pin |
| Scrub | 0.6–1 | 1 = GSAP docs / KineticForm feel |
| Sweep | 270° (6:00→18:00) or full 360° | partial sweep reads as a day; full circle seams |
| Chapters | 4–8 stops | 30°/hour literal, or sweep/(stops−1) compressed |
| Dial size | min(78vmin, 720px) desktop | product height 34–46% of diameter |
| Orbit radius R | 0.38 × dial diameter | product centre on rim ring, markers outside |
| Markers | 12 hour + 60 minute ticks, one SVG | ignite ≤ current hour |
| Palette stops | per chapter, lerp in oklch | bg + ring + accent move together |
| Readout | mono HH:MM, 5-min steps | aria-hidden; heading carries meaning |
| Snap (optional) | labels, delay 0.2, duration 0.2–3 | ScrollTrigger docs values |

## Build recipe

Pinned stage, scrubbed progress, everything derived. Dial ticks generated
into one SVG; product positioned by wrapper transform
`rotate(θ) translateY(−R) rotate(−θ)` so it orbits upright; chapter panels
absolutely stacked, active index = `floor(progress × chapters)`.

```html
<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Clock scroll</title>
<style>
  :root{--bg:#f4e9d8;--ink:#2a1c10;--accent:#c96f2e}
  body{margin:0;background:var(--bg);color:var(--ink);font-family:Georgia,serif}
  #stage{min-height:100svh;display:grid;place-items:center;position:relative;overflow:hidden}
  #dial{width:min(78vmin,720px);height:min(78vmin,720px);position:relative}
  #dial svg{position:absolute;inset:0;width:100%;height:100%}
  #orbit{position:absolute;inset:0;will-change:transform}
  #product{position:absolute;left:50%;top:50%;width:22%;aspect-ratio:3/4;
    transform:translate(-50%,-50%);border-radius:12px;
    background:linear-gradient(180deg,#e8dcc8,#b97f4a 55%,#6b3f1d);
    box-shadow:0 24px 48px rgba(42,28,16,.35)}
  #readout{position:absolute;top:6svh;left:50%;transform:translateX(-50%);
    font-family:ui-monospace,monospace;letter-spacing:.3em;font-size:.85rem}
  .chapter{position:absolute;bottom:7svh;left:50%;transform:translate(-50%,12px);
    text-align:center;opacity:0;transition:opacity .45s,transform .45s;pointer-events:none}
  .chapter.on{opacity:1;transform:translate(-50%,0)}
  .chapter h2{font-size:clamp(1.8rem,4.5vw,3rem);font-weight:400;margin:.2rem 0}
  .chapter p{font-family:ui-monospace,monospace;letter-spacing:.25em;font-size:.7rem;
    text-transform:uppercase;color:var(--accent)}
  .tick{stroke:var(--ink);stroke-opacity:.25}
  .tick.lit{stroke:var(--accent);stroke-opacity:1}
</style></head>
<body>
<section id="stage">
  <div id="readout" aria-hidden="true">06:00</div>
  <div id="dial" aria-hidden="true">
    <svg id="ticks" viewBox="0 0 100 100"></svg>
    <div id="orbit"><div id="product"></div></div>
  </div>
  <div class="chapter"><p>06:00</p><h2>First pour</h2></div>
  <div class="chapter"><p>09:00</p><h2>Morning ice</h2></div>
  <div class="chapter"><p>12:00</p><h2>Midday melt</h2></div>
  <div class="chapter"><p>15:00</p><h2>Afternoon refill</h2></div>
  <div class="chapter"><p>18:00</p><h2>Golden hour</h2></div>
</section>

<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js"></script>
<script>
(function () {
  'use strict';
  var START_HOUR = 6, SPAN_HOURS = 12, SWEEP = 270; /* 6:00 -> 18:00 */
  var chapters = Array.prototype.slice.call(document.querySelectorAll('.chapter'));
  var readout = document.getElementById('readout');
  var orbit = document.getElementById('orbit');
  var product = document.getElementById('product');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ticks: 12 hour + 60 minute, one SVG */
  var svg = document.getElementById('ticks'), NS = 'http://www.w3.org/2000/svg';
  var hourTicks = [];
  for (var i = 0; i < 60; i++) {
    var hour = i % 5 === 0, a = i * 6 * Math.PI / 180;
    var r1 = hour ? 42 : 45, r2 = 48;
    var line = document.createElementNS(NS, 'line');
    line.setAttribute('x1', 50 + r1 * Math.sin(a)); line.setAttribute('y1', 50 - r1 * Math.cos(a));
    line.setAttribute('x2', 50 + r2 * Math.sin(a)); line.setAttribute('y2', 50 - r2 * Math.cos(a));
    line.setAttribute('class', 'tick');
    line.setAttribute('stroke-width', hour ? 1.1 : 0.4);
    svg.appendChild(line);
    if (hour) hourTicks.push(line);
  }
  /* hand line centre -> product, inside the rotating orbit wrapper */
  var hand = document.createElementNS(NS, 'line');
  hand.setAttribute('x1', 50); hand.setAttribute('y1', 50);
  hand.setAttribute('x2', 50); hand.setAttribute('y2', 12);
  hand.setAttribute('class', 'tick lit'); hand.setAttribute('stroke-width', 0.5);
  /* (place hand in its own svg layered with #orbit in production) */

  /* daypart palette stops [bg, accent] per chapter, lerped */
  var PALETTE = [
    ['#f4e9d8', '#c96f2e'], ['#f7efdd', '#d98a3a'], ['#fdf6e3', '#e0a83c'],
    ['#f3e2c8', '#c96f2e'], ['#e8c9a8', '#a84e24']
  ];
  function hexRgb(h) {
    return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  }
  function mix(a, b, t) {
    var A = hexRgb(a), B = hexRgb(b);
    return 'rgb(' + A.map(function (v, i) { return Math.round(v + (B[i] - v) * t); }).join(',') + ')';
  }

  function render(progress) {
    var angle = -SWEEP / 2 + progress * SWEEP;
    var R = document.getElementById('dial').clientWidth * 0.38;
    orbit.style.transform = 'rotate(' + angle + 'deg)';
    product.style.transform =
      'translate(-50%,-50%) translateY(' + (-R) + 'px) rotate(' + (-angle) + 'deg)';
    var hourFloat = START_HOUR + progress * SPAN_HOURS;
    var hh = Math.floor(hourFloat);
    var mm = Math.floor((hourFloat - hh) * 12) * 5; /* 5-min steps */
    readout.textContent =
      String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0');
    var idx = Math.min(chapters.length - 1, Math.floor(progress * chapters.length));
    chapters.forEach(function (c, i) { c.classList.toggle('on', i === idx); });
    hourTicks.forEach(function (t, i) {
      t.classList.toggle('lit', i <= (hh % 12));
    });
    var seg = progress * (PALETTE.length - 1);
    var s0 = Math.min(PALETTE.length - 2, Math.floor(seg)), st = seg - s0;
    document.documentElement.style.setProperty('--bg', mix(PALETTE[s0][0], PALETTE[s0 + 1][0], st));
    document.documentElement.style.setProperty('--accent', mix(PALETTE[s0][1], PALETTE[s0 + 1][1], st));
  }

  if (reduced || window.innerWidth < 768) {
    /* stacked chapters: static dial state per chapter, no pin */
    chapters.forEach(function (c) {
      c.style.position = 'static'; c.style.opacity = 1;
      c.style.transform = 'none'; c.style.padding = '2rem';
    });
    render(0.5);
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.create({
    trigger: '#stage', start: 'top top', end: '+=400%',
    pin: true, scrub: 0.8, anticipatePin: 1,
    snap: { snapTo: 1 / (chapters.length - 1),
            duration: { min: 0.2, max: 3 }, delay: 0.2, ease: 'power1.inOut' },
    onUpdate: function (self) { render(self.progress); }
  });
  render(0);
})();
</script>
</body></html>
```

Production notes: replace the gradient `#product` with the cut-out image;
per-hour product variants (ice melt, fill level) crossfade opacity at
chapter boundaries — preload and decode before the pin, never swap `src`
mid-scrub. Palette lerp in oklch via CSS `color-mix` if available; the
recipe's rgb mix is the fallback. Snap only when chapters are discrete
stops; a continuous day-arc skips snap. Dial turntable variant: product
fixed centre, rotate the tick SVG + hand instead, same progress wiring.

## Mobile / touch

- Default below ~768px: **unpin**. Chapters become stacked cards, each
  with a mini dial showing its hour statically — narrative intact, no
  scroll-jacking. Pin-on-mobile only if dial `min(86vw, 52svh)` + copy
  genuinely fits 100svh.
- Product WebP ≤ ~120KB, `srcset` for DPR; per-hour variants desktop-tier
  only if heavy.
- `svh` units + `anticipatePin: 1`; ScrollTrigger refresh on width
  change only (URL-bar height resizes must not re-pin mid-scroll).

## Accessibility / reduced motion

- Reduced motion: no pin, no scrub — stacked chapters, each hour panel
  with static dial (product at that hour's angle) + copy. KineticForm
  precedent: same content as a plain list.
- Chapter headings are real headings in DOM order with the time in the
  text ("12:00 — Midday ice"); dial and readout `aria-hidden`; time never
  conveyed by product position alone.
- Palette morph keeps text contrast at every interpolated stop — check
  endpoints AND midpoints.
- No autoplay rotation; scroll owns time. No focus traps in the pinned
  stage; CTA after the pin reachable by keyboard scroll.

## Performance

- Transform/opacity only. Palette morph via CSS variables on the stage —
  one pinned layer repaint is acceptable; avoid animating large blurred
  shadows.
- Ticks in one SVG, not 72 DOM nodes. `will-change: transform` on the
  orbit wrapper during the pin only.
- Preload chapter product variants before pin start.

## Do / Don't

- Do earn the metaphor: real day arc or don't build it.
- Do counter-rotate exactly; a tipping product reads as a bug.
- Do step the narrative (copy/readout at boundaries) while motion stays
  smooth.
- Don't use a second hand at literal speed (21600°/hour is a blur);
  slow decorative or none.
- Don't place another pin adjacent; this section is the page's main pin.

## Combination notes

Consumes the main pin (library max 2/page). Router: statement diagram
with travelling labels → orbit-statement; drag ring picker →
radial-product-table (clock borrows only its counter-rotation discipline);
product spinning through frames → 08-image-sequence-scroll; sideways
pinned track → 18-horizontal-scroll. Composes with 06-scrolltelling /
13-pinning parent patterns. Pair with light-stream-scroll only if the
stream routes *around* the pinned stage, never through it.

## What changed / spotted-source note

Pack #10 slot 10 (Den Kravchu reel): iced latte turns on a clock face as
you scroll. Reel internals unknown — orbit vs dial-rotation staging and
hours shown are not claimed; orbit-hand taught as primary, turntable as
variant. Mechanism rebuilt from GSAP/KineticForm/Elegant Themes
references; defaults labelled synthesis in research. Dedup verdict NEW:
nearest skills share fragments (counter-rotation, pinned circle, scrub),
none teaches the time system.
