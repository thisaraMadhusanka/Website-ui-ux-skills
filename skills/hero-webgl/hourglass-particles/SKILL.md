---
name: hourglass-particles
description: "Build an hourglass hero \u2014 thousands of grains pour through a neck, pile with a real angle of repose, ignite ember-bright in the stream and cool in the pile, and the glass flips (click, tap, or auto when empty) to pour again. Cellular-automaton grains with neck flow-rate gating and knight-move relaxation for a 30\u201335\u00b0 pile. Hard limits \u2014 one heavy hero, smooth heat ramp only (never strobing ignite), any timer meaning lives in DOM text, static filled glass under reduced motion."
---

# Hourglass Particles

Falling-sand physics in a glass. The craft details are the ones fake
versions skip: the pile forms a real **angle of repose** (30–35°, not a
45° pyramid), the **neck meters the flow** (a thin stream, not a dump),
and grains **ignite** — heating ember-orange to near-white while falling
through the neck, cooling as they land in the pile. One effect only;
combine with at most 3–4 others, one hero effect max.

## When to use

- Time, patience, craft, fermentation, ageing, savings, "slow made"
  brands — anywhere the pour itself is the metaphor.
- A centred, symmetrical hero object with copy around it; the glass is
  the composition.
- A living timer visual (countdown, brewing, session length) where the
  DOM text carries the actual number and the glass carries the feeling.

## When NOT to use

- Liquid filling a product silhouette — that is `product-pour` (surface
  physics, no grains, no pile, no flip).
- Precise timekeeping UI. The pour is gated theatre, not a clock; never
  let users read seconds off the pile.
- Background texture behind text. A moving stream behind copy destroys
  readability; the glass needs its own stage.
- Dust/ember ambience without a container — use `wind-seed-scatter` or
  `ambient-shader-background` (flame).

## Reference examples

- Den Kravchu reel "10 effects you have to ask AI for" (GetLayers
  template demo): particle fields ignite and pour through an hourglass.
  Observed behaviour only — internals not inspected, nothing copied.
- Pedram Ramezani, hourglass write-up [opened 2026-12-15]
  https://www.pedramramezani.de/posts/hourglass/ — per-grain velocity,
  downhill-only 45° slide, knight's-move relaxation → 30–35° repose
  (plain CA piles at 45°), funnel walls must widen <1 cell/row or grains
  glue forever, neck flow-rate gating (bank ≤2s), drag/phone tilt.
- jborza, M5Stick hourglass [snippet]
  https://jborza.com/post/2020-09-06-m5stick-hourglass/ — classic CA
  fall / fall-left / fall-right, ~4,800 grains, cone + inverse cone.
- ForeverComponents, Sandfall Hourglass [snippet]
  https://forevercomponents.com/components/particles-physics/sandfall-hourglass/
  — neck width COLS×0.05, bulge COLS×0.40, grain S/110, tick ~33ms,
  click reverses gravity, pre-baked background canvas.
- Tweakorb, sand grids [snippet]
  https://tweakorb.com/articles/chunk-dirty-rectangles-and-checkerboard-cellular-automata/
  — flat Uint8Array state, serpentine scan parity vs diagonal asymmetry,
  ImageData Uint32 blit.

The ignite/heat layer is synthesis over the canonical CA mechanics,
labelled as such; the reel's "ignite" wording suggests glowing grains,
not literal sand.

## Design tokens

| Token | Value |
|---|---|
| Engine | Cellular automaton grid, flat `Uint8Array` state (0 empty, 1 grain, 2 wall) |
| Grid | ~150×220 cells desktop hero, ~110×165 phone; cell renders 3–5px |
| Grains | 4k–10k in the glass; top bulb starts ~55% full |
| Neck width | ~5% of grid width; bulge ~40% [snippet proportions] |
| Funnel slope | Widens <1 cell/row near neck or grains glue and top never empties [opened] |
| Repose | Knight-move relaxation → 30–35° pile [opened]; plain diag-slide piles at 45° |
| Flow gate | Neck metering: token bucket, ~90–160 grains/s hero pour (30–60s full pour); bank ≤2s [opened pattern] |
| Tick | 30–60 steps/s, substeps over bigger cells; alternate scan direction per frame |
| Heat | Grain heats while moving near neck/stream (ember `#ff7a2a` → near-white `#fff3d6`), cools in pile to resting gold; smooth ramp only |
| Glass | Pre-baked offscreen outline + caps; grains drawn under a soft glow pass, additive, brightness capped |
| Flip | Click/tap or auto when top empties; 0.9s rotate, grid mirrors at the turn |
| DPR | Cap 1.5–2; pause off-screen |

## Build recipe

Complete hero: CA grains, repose pile, neck gating, ignite heat, flip.
Canvas 2D, no library. The grid is the simulation; rendering blits an
`ImageData` scaled up with smoothing for the glow register (use
`image-rendering: pixelated` + smoothing off for a crisp-sand register).

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Hourglass — hero</title>
<style>
  * { box-sizing: border-box; margin: 0; }
  body { background: #0b0906; color: #f2e7d3; font-family: Georgia, serif; }
  .hero { position: relative; min-height: 100svh; display: grid;
          grid-template-columns: 1fr auto 1fr; align-items: center;
          padding: 0 clamp(1.2rem, 6vw, 5rem); gap: 2rem; overflow: hidden; }
  .copy .kicker { font-family: ui-monospace, monospace; letter-spacing: .35em;
                  font-size: .7rem; text-transform: uppercase; color: #e0a458; }
  h1 { font-size: clamp(2.6rem, 6vw, 4.6rem); font-weight: 400; line-height: 1.04; }
  h1 em { color: #e0a458; }
  .copy p { margin-top: 1rem; line-height: 1.55; opacity: .85; max-width: 22rem; }
  .stage { position: relative; width: min(38vh, 78vw); aspect-ratio: 150 / 220; }
  .glass { position: absolute; inset: 0; transition: transform .9s cubic-bezier(.6,.05,.2,1); }
  .glass canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
  .meta { font-family: ui-monospace, monospace; font-size: .72rem;
          letter-spacing: .2em; text-transform: uppercase; opacity: .75;
          text-align: right; align-self: end; padding-bottom: 12vh; }
  .flip { margin-top: 1.4rem; font-family: ui-monospace, monospace; font-size: .78rem;
          letter-spacing: .15em; text-transform: uppercase; color: #0b0906;
          background: #f2e7d3; border: 0; border-radius: 999px;
          padding: .85rem 1.5rem; cursor: pointer; }
  @media (max-width: 760px) {
    .hero { grid-template-columns: 1fr; justify-items: center; text-align: center;
            padding-top: 4rem; }
    .copy p { margin-inline: auto; } .meta { display: none; }
  }
</style>
</head>
<body>
<section class="hero">
  <div class="copy">
    <p class="kicker">Slow, on purpose</p>
    <h1>Time,<br><em>poured.</em></h1>
    <p>Every grain falls once, glows on the way through, and rests.
       Then the glass turns, and it begins again.</p>
    <button class="flip" id="flipBtn" type="button">Turn the glass</button>
  </div>
  <div class="stage">
    <div class="glass" id="glass">
      <canvas id="sand" aria-hidden="true"></canvas>
      <canvas id="frame" aria-hidden="true"></canvas>
    </div>
  </div>
  <p class="meta">One pour ≈ 45 seconds<br>Tap the glass to turn it</p>
</section>

<script>
(function () {
  'use strict';
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var phone = innerWidth < 768;
  var COLS = phone ? 110 : 150, ROWS = phone ? 165 : 220;
  var CX = COLS / 2, NECK_Y = ROWS / 2;
  var state = new Uint8Array(COLS * ROWS);        // 0 empty 1 grain 2 wall
  var heat = new Float32Array(COLS * ROWS);       // ignite temperature 0..1
  var moved = new Uint8Array(COLS * ROWS);

  /* Hourglass cavity: half-width per row. Funnel widens <1 cell/row near
     the neck or grains glue to the wall and the top never empties. */
  function halfWidth(y) {
    var t = Math.abs(y - NECK_Y) / NECK_Y;               // 0 neck → 1 cap
    var bulb = Math.sin(Math.min(t * 1.25, 1) * Math.PI * 0.5);
    return 2 + bulb * COLS * 0.40;                       // neck ~5%, bulge ~40%
  }
  function buildGlass() {
    for (var y = 0; y < ROWS; y++) {
      var hw = halfWidth(y);
      for (var x = 0; x < COLS; x++) {
        if (Math.abs(x - CX) > hw || y < 3 || y > ROWS - 4)
          state[y * COLS + x] = 2;
      }
    }
  }
  function fillTop() {
    for (var y = 4; y < NECK_Y - ROWS * 0.16; y++) {
      var hw = halfWidth(y) - 1;
      for (var x = Math.ceil(CX - hw); x < CX + hw; x++) {
        if (Math.random() < 0.92) state[y * COLS + x] = 1;
      }
    }
  }
  buildGlass(); fillTop();

  /* Neck flow gate: token bucket, grains/second through the neck row */
  var FLOW = 130, bank = 0, lastGate = performance.now();
  function gateOpen() {
    var now = performance.now();
    bank = Math.min(bank + (now - lastGate) / 1000 * FLOW, FLOW * 2);
    lastGate = now;
    if (bank >= 1) { bank -= 1; return true; }
    return false;
  }

  var scanDir = 1;
  function step() {
    moved.fill(0);
    scanDir = -scanDir;                       // serpentine: no diagonal bias
    for (var y = ROWS - 2; y >= 1; y--) {     // bottom-up (gravity down)
      var x0 = scanDir > 0 ? 1 : COLS - 2;
      var x1 = scanDir > 0 ? COLS - 1 : 0;
      for (var x = x0; x !== x1; x += scanDir) {
        var i = y * COLS + x;
        if (state[i] !== 1 || moved[i]) continue;
        var below = i + COLS;
        var crossesNeck = y < NECK_Y && y + 1 >= NECK_Y;
        if (state[below] === 0) {
          if (crossesNeck && !gateOpen()) continue;
          move(i, below);
        } else {
          var dir = Math.random() < 0.5 ? 1 : -1;
          var diag = below + dir, diag2 = below - dir;
          if (state[diag] === 0 && state[i + dir] === 0) move(i, diag);
          else if (state[diag2] === 0 && state[i - dir] === 0) move(i, diag2);
          else {
            /* Knight-move relaxation: two over, one down — this is what
               drops the pile from 45° to a natural 30–35° repose. */
            var k = below + dir * 2, k2 = below - dir * 2;
            if (state[k] === 0 && state[i + dir] === 0 && state[i + dir * 2] === 0)
              move(i, k);
            else if (state[k2] === 0 && state[i - dir] === 0 && state[i - dir * 2] === 0)
              move(i, k2);
          }
        }
      }
    }
    /* Heat: moving grains near the neck/stream ignite; resting grains cool.
       Smooth ramp only — never strobe. */
    for (var j = 0; j < state.length; j++) {
      if (state[j] !== 1) { heat[j] = 0; continue; }
      var row = (j / COLS) | 0;
      var inStream = Math.abs(row - NECK_Y) < ROWS * 0.22 && moved[j];
      heat[j] += ((inStream ? 1 : 0) - heat[j]) * (inStream ? 0.25 : 0.02);
    }
  }
  function move(from, to) {
    state[to] = 1; state[from] = 0;
    heat[to] = heat[from]; moved[to] = 1;
  }
  function topCount() {
    var n = 0;
    for (var y = 0; y < NECK_Y - 2; y++)
      for (var x = 0; x < COLS; x++) if (state[y * COLS + x] === 1) n++;
    return n;
  }

  /* Render: ImageData blit, scaled up smooth for glow */
  var sand = document.getElementById('sand');
  sand.width = COLS; sand.height = ROWS;
  var sctx = sand.getContext('2d');
  var img = sctx.createImageData(COLS, ROWS);
  var buf = new Uint32Array(img.data.buffer);
  // ABGR packed: resting gold → ember → near-white
  function grainColour(h) {
    var r = 214 + h * 41, g = 164 + h * 79, b = 88 + h * 126;
    return (255 << 24) | (b << 16) | (g << 8) | r;
  }
  function draw() {
    for (var i = 0; i < state.length; i++)
      buf[i] = state[i] === 1 ? grainColour(heat[i]) : 0;
    sctx.putImageData(img, 0, 0);
  }

  /* Glass outline + caps, pre-baked once */
  var frame = document.getElementById('frame');
  function bakeFrame() {
    var dpr = Math.min(devicePixelRatio || 1, 2);
    frame.width = frame.clientWidth * dpr;
    frame.height = frame.clientHeight * dpr;
    var c = frame.getContext('2d');
    c.scale(frame.width / COLS, frame.height / ROWS);
    c.strokeStyle = 'rgba(242,231,211,0.5)';
    c.lineWidth = 0.7;
    c.beginPath();
    for (var y = 3; y <= ROWS - 4; y += 2) {
      var hw = halfWidth(y) + 1.5;
      if (y === 3) c.moveTo(CX - hw, y); else c.lineTo(CX - hw, y);
    }
    for (var y2 = ROWS - 4; y2 >= 3; y2 -= 2) c.lineTo(CX + halfWidth(y2) + 1.5, y2);
    c.closePath(); c.stroke();
    c.fillStyle = '#2a1f12';
    c.fillRect(CX - COLS * 0.46, 0, COLS * 0.92, 3.4);
    c.fillRect(CX - COLS * 0.46, ROWS - 3.4, COLS * 0.92, 3.4);
    c.fillStyle = 'rgba(255,255,255,0.06)';           // glass sheen
    c.beginPath();
    c.ellipse(CX - COLS * 0.2, ROWS * 0.26, COLS * 0.07, ROWS * 0.16, 0.25, 0, 6.29);
    c.fill();
  }
  bakeFrame();
  addEventListener('resize', bakeFrame);

  /* Flip: rotate the glass, mirror the grid at the turn, gravity stays down */
  var glass = document.getElementById('glass'), flipping = false, turns = 0;
  function flip() {
    if (flipping || reduced) return;
    flipping = true; turns++;
    glass.style.transform = 'rotate(' + turns * 180 + 'deg)';
    setTimeout(function () {
      var next = new Uint8Array(state.length);
      var nextHeat = new Float32Array(heat.length);
      for (var y = 0; y < ROWS; y++)
        for (var x = 0; x < COLS; x++) {
          var from = y * COLS + x, to = (ROWS - 1 - y) * COLS + (COLS - 1 - x);
          next[to] = state[from]; nextHeat[to] = heat[from];
        }
      state.set(next); heat.set(nextHeat);
      glass.style.transition = 'none';
      glass.style.transform = 'rotate(0deg)';
      turns = 0;
      requestAnimationFrame(function () {
        glass.style.transition = '';
        flipping = false;
      });
    }, 920);
  }
  document.getElementById('flipBtn').addEventListener('click', flip);
  glass.addEventListener('click', flip);

  if (reduced) {
    for (var s = 0; s < 400; s++) step();   // settled still: stream + pile composed
    draw();
    return;
  }
  var running = true, acc = 0, last = performance.now(), emptyFrames = 0;
  function loop(now) {
    if (!running) return;
    acc += Math.min(now - last, 100); last = now;
    while (acc > 16.7) { if (!flipping) step(); acc -= 16.7; }
    draw();
    if (!flipping && topCount() < 12) {      // auto-flip when the top empties
      if (++emptyFrames > 90) { emptyFrames = 0; flip(); }
    } else emptyFrames = 0;
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  new IntersectionObserver(function (es) {
    var vis = es[0].isIntersecting;
    if (vis && !running) { running = true; last = performance.now(); requestAnimationFrame(loop); }
    if (!vis) running = false;
  }).observe(sand);
})();
</script>
</body>
</html>
```

Tuning: `FLOW` sets pour duration (grains ÷ FLOW ≈ seconds); `halfWidth`
sets the silhouette — keep the <1 cell/row widening near the neck whatever
shape you choose. For a crisp-sand register, add
`image-rendering: pixelated` to `#sand` and drop the heat glow.

## Mobile / touch

- Tap the glass (or the button) to flip; drag-tilt and
  `deviceorientation` are optional extras — orientation only behind an
  explicit button (permission + HTTPS), never required.
- Grid shrinks (110×165), grains fewer; the stage is sized in `vh` so the
  glass never crowds the headline. Layout stacks: copy, then glass.
- The flip button is a real ≥44px target; the canvas itself is not the
  only route.

## Accessibility / reduced motion

- Both canvases `aria-hidden`; headline, copy, and any timer value live
  in DOM text. The pour never carries information alone.
- `prefers-reduced-motion`: one settled still frame (pre-stepped stream
  and pile), no pour loop, no auto-flip, flip button inert.
- Ignite is a smooth heat ramp with capped brightness — no strobing, no
  flashing stream (photosensitivity).

## Performance

- Full-grid scan is O(COLS×ROWS) per tick — cap grid resolution and
  scale up; never size the grid to viewport pixels.
- Flat typed arrays, one `ImageData` blit per frame, glass pre-baked to
  its own canvas. DPR cap 1.5–2 on the frame layer only.
- Pause off-screen (IntersectionObserver) and when tab hidden (rAF
  does this). Free-particle + heightfield-pile is the cheaper alternative
  engine if grains must glow individually at larger counts — but the CA
  pile/crater reads more authentic.

## Do / Don't

- Do gate the neck. Ungated, the top dumps in seconds and the metaphor
  dies.
- Do keep the knight-move relaxation; without it every pile is a 45°
  pyramid and reads as fake.
- Do alternate scan direction per frame, or piles lean diagonally.
- Don't widen the funnel ≥1 cell/row near the neck — grains glue to the
  wall and the top never empties.
- Don't strobe the ignite or exceed comfortable brightness in the
  stream.
- Don't present the pour as an accurate timer.

## Combination notes

One heavy hero, centred stage. Pairs with the micro-interactions layer.
Router: liquid in a product → `product-pour`; ember ambience without a
container → `ambient-shader-background` flame / `wind-seed-scatter`;
shader formations → `scroll-driven-3d`. Never combine with
`product-pour` in one viewport — two pours, two metaphors, neither lands.

## What changed / spotted-source note

Pack #10, from Den Kravchu's reel "10 effects you have to ask AI for"
(GetLayers template demos, comment-PROMPT funnel). Only the observed
behaviour (particle fields ignite and pour through an hourglass) was
taken; CA mechanics rebuilt from the canonical references above, the
ignite heat layer is labelled synthesis, no GetLayers prompt/code/
internals copied.
