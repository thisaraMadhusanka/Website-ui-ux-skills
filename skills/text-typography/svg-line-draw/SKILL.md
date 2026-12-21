---
name: svg-line-draw
description: "Build an SVG line-draw illustration animation \u2014 monoline artwork strokes sketch themselves in with drawing-order choreography (outline before detail, hand order not DOM order), constant pen speed (duration proportional to real path length, clamped 0.3-2.5s per path, never normalised same-duration), 70-85% stroke overlap, colour fill fading in after the line over 300-600ms, total 1.5-3.5s hero or 0.6-1.2s icon. Triggers scroll-enter once, scroll-scrub, or hover/focus replay. Path budget 60 hero / 12 card, round caps, finished artwork under reduced motion and no-JS. Includes the route/map mode (pack #12): one section-scoped journey path draws under scroll over a faint ghost route, a marker rides the real geometry with heading, and arc-length-true waypoints ignite and swap panels from the same progress clock."
---

# SVG Line-Draw Illustration

An illustration draws itself stroke by stroke, then colours in — like a
hand sketching it live. The primitive is trivial (`pathLength="1"`,
dashoffset 1→0); the craft is choreography: which paths first, at what
pen speed, how much they overlap, and when fill arrives. Naive builds
give every path the same duration, so a 20-unit detail crawls while a
900-unit outline races. Constant pen speed is the quality lever.

## When to use

- Brand illustration, logo, mascot or icon set sketching itself in on
  scroll-enter — the reward for arriving at the section.
- Empty states, onboarding art, process diagrams with organic artwork.
- Hover/focus replay on cards and icons (draw on enter, hold on leave).
- Scroll-scrub only when the drawing *is* the scroll story (route, map).

## When NOT to use

- Dimensioned technical drawing with grid, ticks and annotations —
  that is `blueprint-line-draw` (same primitive, precision register).
- Filled-shape illustrations: re-author as monoline strokes or use a
  mask/clip reveal; never stroke filled shapes and call it drawing.
- Dashed-by-design strokes (dasharray is hijacked by the effect).
- Dense hatching beyond ~60 paths — merge paths or rasterise the layer.
- Two drawing illustrations competing in one viewport.

## Reference examples

- [opened] portalZINE — SVG line drawing solutions in 2026: modern
  baseline needs no library, `pathLength="1"` + dashoffset 1→0 (2s
  ease-in-out example); GSAP DrawSVG free since 3.13 for timelines/
  scrub; Motion `pathLength` props; Anime.js v4 `svg.createDrawable()`
  stagger 150ms; Vivus legacy (last commit 2022); CSS
  `animation-timeline: view()` scrubs backwards; reduced-motion =
  finished illustration.
  https://portalzine.de/svg-line-drawing-animation-solutions-vivus-js-alternatives-modern-approaches/
- [snippet] Codrops kinetic SVG typography: multi-path sequencing,
  dasharray = length+0.5, duration 1.2s `power3.out`, start offset
  `index*0.25 + jitter`; reverse a stroke via offset length→2·length.
  https://tympanus.net/codrops/2023/01/31/bringing-letters-to-life-coding-a-kinetic-svg-typography-animation/
- [snippet] CSS-Tricks how SVG line animation works: dash = length,
  offset hides, animate to 0, `getTotalLength()` for unknown lengths.
  https://css-tricks.com/svg-line-animation-works/
- [snippet] Adobe state of SVG animation: hover trigger pattern
  (`svg:hover #path { stroke-dashoffset: 0 }`, 2s), fill-after-line
  lineage. https://blog.adobe.com/en/publish/2015/06/05/the-state-of-svg-animation
- [snippet] Pitfalls: dashed strokes conflict, `non-scaling-stroke`
  changes effective lengths, iOS Safari `<rect>` stroke bug (convert
  to path), scrub via `animation-range: entry 0% cover 60%`.
  https://github.com/luthfierlmbang/fluke-motion/blob/HEAD/skills/fluke-motion/references/creative-effects.md

Spotted source: header.design free preview "Boxby" line-draw
illustration; internals never claimed.

## Design tokens

| Token | Value |
|---|---|
| primitive | `pathLength="1"`, dasharray 1, dashoffset 1→0 |
| per-path duration | ∝ real length at constant pen speed, clamp 0.3–2.5s |
| overlap | next stroke starts at 70–85% of previous |
| total | 1.5–3.5s hero illustration / 0.6–1.2s icon-card |
| easing | ease-in-out long strokes, near-linear short hatching |
| fill-in | after line, 300–600ms fade (colouring-in) |
| order | outline → detail → hatching, reading direction |
| artwork | monoline, round caps/joins, ≥1.25px rendered stroke |
| path budget | ≤60 hero / ≤12 card-icon |
| triggers | scroll-enter once (`top 75%`) / scrub cover 0–60% / hover+focus replay |

## Build recipe

Complete section: a monoline flower-in-vase illustration (swap paths
for your artwork, keep `data-order`), constant pen speed from real
lengths, overlap scheduling, fill shapes fading in after their stroke,
scroll-enter once, replay button, finished art under reduced motion /
no-JS (hidden state is added by JS only).

```html
<section class="draw" id="drawSec">
  <svg viewBox="0 0 400 320" role="img" aria-label="Line illustration of a flower in a vase">
    <g fill="none" stroke="#1d1a16" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <path data-order="1" pathLength="1" d="M150 190 L168 292 Q200 306 232 292 L250 190"/>
      <path data-order="2" pathLength="1" d="M146 190 Q200 206 254 190"/>
      <path data-order="3" pathLength="1" d="M200 190 C196 150 204 120 200 88"/>
      <path data-order="4" pathLength="1" d="M200 150 C170 138 152 118 150 96 C176 100 196 120 200 150"/>
      <path data-order="5" pathLength="1" d="M201 132 C228 118 244 100 247 78 C222 84 205 104 201 132"/>
      <circle data-order="6" pathLength="1" cx="200" cy="62" r="14"/>
      <path data-order="7" pathLength="1" d="M200 48 C186 30 186 14 200 4 C214 14 214 30 200 48"/>
      <path data-order="8" pathLength="1" d="M214 56 C234 46 248 48 258 58 C246 72 228 70 214 56"/>
      <path data-order="9" pathLength="1" d="M186 56 C166 46 152 48 142 58 C154 72 172 70 186 56"/>
      <path data-order="10" pathLength="1" d="M192 76 C180 92 164 98 150 94 C158 78 176 70 192 76"/>
      <path data-order="11" pathLength="1" d="M208 76 C220 92 236 98 250 94 C242 78 224 70 208 76"/>
    </g>
    <g class="fills" opacity="0">
      <circle cx="200" cy="62" r="13" fill="#e8b34b"/>
      <path d="M150 96 C176 100 196 120 200 150 C170 138 152 118 150 96" fill="#7fae6e"/>
      <path d="M247 78 C222 84 205 104 201 132 C228 118 244 100 247 78" fill="#7fae6e"/>
      <path d="M150 190 L168 292 Q200 306 232 292 L250 190 Q200 206 150 190" fill="#d96f4e" opacity=".85"/>
    </g>
  </svg>
  <div>
    <h2>Drawn, not placed.</h2>
    <p>Outline first, detail next, colour last — the order a hand would use.</p>
    <button id="replay">Replay drawing</button>
  </div>
</section>
<style>
  .draw{display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:4vw;
    padding:12vh 6vw;background:#f6f1e7;color:#1d1a16}
  .draw svg{width:100%;max-width:520px;height:auto}
  .draw h2{font:300 clamp(36px,5vw,64px)/1.05 Georgia,serif}
  .draw button{background:none;border:1px solid #1d1a16;border-radius:999px;
    padding:10px 18px;cursor:pointer}
  .draw button:focus-visible{outline:2px solid #d96f4e;outline-offset:3px}
  @media(max-width:720px){.draw{grid-template-columns:1fr}}
</style>
<script>
  const sec=document.getElementById('drawSec');
  const paths=[...sec.querySelectorAll('[data-order]')]
    .sort((a,b)=>a.dataset.order-b.dataset.order);
  const fills=sec.querySelector('.fills');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PEN=420; // viewBox units per second — one pen speed for every stroke
  let anims=[];
  function play(){
    anims.forEach(a=>a.cancel());anims=[];
    if(reduced){fills.setAttribute('opacity',1);return;}
    let t=0;
    for(const p of paths){
      const len=p.getTotalLength();
      const dur=Math.min(2500,Math.max(300,len/PEN*1000));
      p.style.strokeDasharray='1';p.style.strokeDashoffset='1';
      anims.push(p.animate(
        [{strokeDashoffset:1},{strokeDashoffset:0}],
        {duration:dur,delay:t,easing:'ease-in-out',fill:'forwards'}));
      t+=dur*0.78; // 78% overlap — next stroke before this one lands
    }
    fills.setAttribute('opacity',0);
    anims.push(fills.animate([{opacity:0},{opacity:1}],
      {duration:520,delay:Math.max(0,t-260),easing:'ease-out',fill:'forwards'}));
  }
  if(reduced){fills.setAttribute('opacity',1);}
  else{
    paths.forEach(p=>{p.style.strokeDasharray='1';p.style.strokeDashoffset='1';});
    fills.setAttribute('opacity',0);
    const io=new IntersectionObserver(es=>{if(es[0].isIntersecting){play();io.disconnect();}},
      {threshold:.35});
    io.observe(sec);
  }
  document.getElementById('replay').addEventListener('click',play);
</script>
```

Variants: scrub mode with CSS `animation-timeline: view()` +
`animation-range: entry 0% cover 60%` (progressive enhancement) or
GSAP DrawSVG + ScrollTrigger scrub cross-browser; hover replay on
cards must also fire on `:focus-visible` and become scroll-enter on
coarse pointers. Reverse a stroke by animating offset 1→2 or flipping
path direction in the vector tool.

## Mobile / touch

- No hover: play once on scroll-enter; never require hover to see the
  finished artwork.
- Scrub range short (cover 0–60%) so a half-drawn illustration never
  parks mid-screen on phone scroll.
- Stroke survives downscale: ≥1.25px rendered at 360px wide — raise
  stroke-width responsively or accept `vector-effect` length caveats.

## Accessibility / reduced motion

- Reduced motion: finished illustration immediately, fills at final
  opacity, no draw/scrub. Never blank or half-drawn.
- Decorative → `aria-hidden="true"`; informative → `role="img"` +
  `aria-label`, and the information exists in text too.
- No-JS shows complete artwork: hidden state added by JS only.
- Replay is a real button; hover replay has focus parity.

## Performance

- Cheap: dashoffset repaints the stroke region; ≤60 paths fine.
- No filters/shadows on drawing paths (per-frame repaint cost).
- Once-mode triggers remove themselves after playing; scrub only
  while in view.

## Do / Don't

- Do order strokes like a hand: outline, detail, hatching.
- Do constant pen speed; clamp per-path duration 0.3–2.5s.
- Do overlap 70–85% and colour in after the line.
- Don't normalise every path to the same duration (the naive tell).
- Don't fake it on filled artwork or dashed-by-design strokes.
- Don't bake the hidden state into markup.

## Variant — route / map mode (pack #12)

**Verdict (pack #12): variant of this skill, not a standalone skill.**
This skill already owns the dash-draw mechanics and already reserves
scroll-scrub for "the drawing is the scroll story (route, map)". What is
new is the section-scoped route register: a faint ghost route, a marker
riding the real path geometry with heading, and arc-length-true
waypoints whose ignition and panel swaps run off the same progress
clock. Router: **one section's journey (map, process, itinerary) → this
route mode**; a luminous route threading the *whole document* as an
identity layer (never pinned) → `light-stream-scroll`; dimensioned
technical drawing → `blueprint-line-draw`; artwork sketching itself in →
the base mode above.

### Mechanism

One authored route path (map / journey / process) draws itself under
scroll: `pathLength="1"`, `stroke-dasharray: 1 2` (the gap longer than
the path kills the round-cap dot that a `1 1` dash leaves at progress
0), and `stroke-dashoffset = 1 - progress`. A **marker rides the head**
via `getPointAtLength(progress * getTotalLength())` — real geometry, so
corners are not cut the way a CSS motion path approximation or a
straight-line lerp would cut them; its heading comes from two samples,
at `d` and `d + 2`, through `atan2`. **Waypoint stops carry
`data-progress`** equal to their true arc-length fraction along the
route; a stop ignites and the panel text swaps when progress passes it.
A **faint full route underneath** (ghost, ~0.12 opacity [synthesis])
promises the whole journey before it is travelled. Scrolling up
undraws and retraces exactly — progress is a pure function of scroll,
with no played-once state.

Craft rules: **one clock drives dash, marker, stops and panel** — two
animations on separate triggers drift. Segment colouring (zones,
legs) is stacked copies of the path revealed by a mask, never a
re-authored `d`. The dashed "planned route" register belongs on the
ghost only; the drawn line stays solid, so travelled vs remaining reads
at a glance.

### Parameters [synthesis unless noted]

| Token | Value |
|---|---|
| drawn path | `pathLength="1"`, dasharray `1 2`, dashoffset `1 - progress`, stroke 2–3px, round cap |
| ghost route | same `d`, opacity ~0.12, dashed if "planned" register wanted |
| marker | 10–14px + halo, drawn pointing +x in local coords, rotated by heading |
| waypoint stops | 6–10, `data-progress` = true arc-length fraction (measured, never eyeballed from x/y) |
| section runway | 150–300vh of scroll scrub, or a pinned stage (counts against the pin budget — see `13-pinning`) |
| progress mapping (unpinned) | 0 when section top hits 70% of viewport height → 1 when section bottom reaches 45% [reference]; pinned: `+=200%` |
| animated properties | dashoffset / transform / opacity only; never animate path `d` |

Authoring `data-progress`: measure the arc length from the route start
to each waypoint (split the path at the waypoint in the vector tool and
read the subpath length, or compute it once in a build script), divide
by total length. Position the stop markers in JS from
`getPointAtLength(fraction * total)` so they sit exactly on the route
even if the artwork is re-exported.

### Recipe delta

Markup: ghost + drawn copies of one `d`, an empty stops group JS fills,
a marker group, and one panel per stop as a plain list (complete with
no JS; JS enhances it into a swapping panel).

```html
<section class="route" id="routeSec">
  <svg viewBox="0 0 800 500" role="img" aria-label="Route map with five stops">
    <path d="M60 420 C220 420 240 300 380 300 S620 180 740 80"
          fill="none" stroke="#1d1a16" stroke-width="3" stroke-dasharray="2 7"
          stroke-linecap="round" opacity="0.12"/>
    <path id="routePath" d="M60 420 C220 420 240 300 380 300 S620 180 740 80"
          pathLength="1" fill="none" stroke="#d96f4e" stroke-width="3"
          stroke-linecap="round" stroke-dasharray="1 2" stroke-dashoffset="0"/>
    <g id="routeStops" fill="#f6f1e7" stroke="#1d1a16" stroke-width="2">
      <circle r="7" data-progress="0"/>
      <circle r="7" data-progress="0.34"/>
      <circle r="7" data-progress="0.62"/>
      <circle r="7" data-progress="0.85"/>
      <circle r="7" data-progress="1"/>
    </g>
    <g id="routeMarker">
      <circle r="12" fill="#d96f4e" opacity="0.25"/>
      <path d="M7 0 L-5 -5 L-2 0 L-5 5 Z" fill="#d96f4e"/>
    </g>
  </svg>
  <div class="route-panels">
    <article data-stop-panel><h3>Start</h3><p>First stop text.</p></article>
    <article data-stop-panel><h3>Second stop</h3><p>Panel swaps as the marker passes.</p></article>
    <article data-stop-panel><h3>Third stop</h3><p>One panel per waypoint, same order.</p></article>
    <article data-stop-panel><h3>Fourth stop</h3><p>Scrolling up retraces and swaps back.</p></article>
    <article data-stop-panel><h3>Destination</h3><p>Route fully drawn at progress 1.</p></article>
  </div>
</section>
```

```js
const routeSec = document.getElementById('routeSec');
const routePath = document.getElementById('routePath');
const routeMarker = document.getElementById('routeMarker');
const stops = [...routeSec.querySelectorAll('[data-progress]')];
const panels = [...routeSec.querySelectorAll('[data-stop-panel]')];
const routeReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const total = routePath.getTotalLength(); // cached once; geometry is static

// Stops sit exactly on the route, wherever their arc-length fraction is.
stops.forEach((stop) => {
  const p = routePath.getPointAtLength(parseFloat(stop.dataset.progress) * total);
  stop.setAttribute('cx', p.x);
  stop.setAttribute('cy', p.y);
});

function renderRoute(progress) {
  // One clock: dash, marker, stops and panel all read this number.
  routePath.style.strokeDashoffset = String(1 - progress);
  const d = progress * total;
  const head = routePath.getPointAtLength(d);
  const ahead = routePath.getPointAtLength(Math.min(total, d + 2));
  const heading = Math.atan2(ahead.y - head.y, ahead.x - head.x) * 180 / Math.PI;
  routeMarker.setAttribute('transform',
    'translate(' + head.x + ' ' + head.y + ') rotate(' + heading + ')');
  let active = 0;
  stops.forEach((stop, i) => {
    const lit = progress >= parseFloat(stop.dataset.progress) - 0.001;
    stop.classList.toggle('is-lit', lit);
    if (lit) active = i;
  });
  if (!routeReduced) {
    panels.forEach((panel, i) => panel.classList.toggle('is-active', i === active));
  }
}

if (routeReduced) {
  renderRoute(1); // fully drawn, marker at end, all stops lit, panels a list
} else {
  routeSec.classList.add('route-enhanced'); // CSS: only .is-active panel shows
  let ticking = false;
  const update = () => {
    ticking = false;
    const rect = routeSec.getBoundingClientRect();
    const start = window.innerHeight * 0.7;  // section top at 70% vh -> 0
    const travel = rect.height + window.innerHeight * 0.25;
    const progress = Math.min(1, Math.max(0, (start - rect.top) / travel));
    renderRoute(progress); // progress 1 when section bottom reaches 45% vh
  };
  const onScroll = () => {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
}
```

Notes:

- **Pinned alternative:** drive `renderRoute(self.progress)` from a
  ScrollTrigger `onUpdate` with `pin: true, end: '+=200%', scrub: 0.6–1`
  instead of the scroll listener — same one-clock rule, and it counts
  as one pin against the `13-pinning` budget. Never both drivers.
- **`.is-lit` / panel CSS** is presentation only (fill swap, scale,
  opacity crossfade); the un-enhanced page shows the full route, lit
  stops and every panel in order. The drawn path ships with
  `stroke-dashoffset="0"` in markup for the same reason — JS sets the
  scrubbed value, no-JS keeps the finished route.
- **Mobile:** simplify the route (fewer switchbacks) rather than
  shrinking a dense one; the viewBox scales for free. Panel goes below
  the map, not overlaid on it. Keep the runway at the short end
  (~150vh) so the journey does not park half-drawn on a phone.
- **Reduced motion / no-JS:** route fully drawn, marker at the end, all
  stops lit, panels read as a list — the journey's information never
  depends on scrubbing.
- **Performance:** `getPointAtLength` per frame is cheap for one path;
  cache the total length (done above), bound repaint to the SVG box,
  no filters on the drawn path. Many routes on one page is a design
  smell — one journey per section, and usually one per page.

## Combination notes

One hero/section effect; combine with at most 3–4 others, never two
drawing illustrations in one viewport. Router: dimensioned technical
drawing with annotations → `blueprint-line-draw`; artwork/logo/icon
sketching itself in then colouring → this. `checkbox-check` is the
micro primitive cousin (18–24px, one path, dozens per page).

## What changed / spotted-source note

Spotted in header.design's free "Boxby" preview; internals never
claimed. Primitive and library landscape from the opened portalZINE
survey; pen-speed/overlap/fill tokens are synthesis from the
sequencing references, marked as such in research.
