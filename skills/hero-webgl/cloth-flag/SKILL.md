---
name: cloth-flag
description: "Build a cloth flag or banner \u2014 a verlet particle mesh with distance constraints, a pinned edge, layered wind and gravity, textured with brand artwork and shaded per-quad so folds read as fabric. Use for ONE hero flag, banner or product-fabric moment. Hard limits \u2014 grid \u2264 32\u00d720 (640 particles), no self-collision (never promise draping over objects), text on the cloth is artwork only with meaning repeated in DOM, and reduced motion gets a static draped or flat frame with no wind loop."
---

# Cloth Flag

A connected mesh of particles held together by distance constraints, pinned
along one edge, pushed by layered wind. The craft details are the **wind
layers** (a breathing base push, a wave that grows from pole to tip, and a
per-face facing force) and **fold shading** — flat unlit cloth reads as
jelly, shaded quads read as fabric.

One effect only. Combine with at most 3–4 others per page, one hero effect max.

## When to use

- Hero flag/banner carrying brand artwork, a logo or a campaign graphic.
- Product-fabric moment (apparel, sail, curtain) where material is the story.
- A draggable/tuggable delight on an otherwise calm hero.

## When NOT to use

- Draping over objects, wrapping, collisions — there is no self-collision.
- Legible body text on the cloth; artwork only, meaning repeated in DOM.
- Loose particles leaving a source (`wind-seed-scatter`) or instanced
  ground cover (`gpu-grass`) — different mechanisms, different skills.
- More than one cloth on a page; it is a hero-cost effect.

## Reference examples

Honesty labels: opened = read in full; snippet = search extract only.
SmartDuke's internals are never claimed.

- Shane Brumback verlet flag (opened): 32×20 = 640 particles, 2,406
  structural+diagonal constraints, fixed 60 steps/s, 14 passes, damping
  0.985, tear at 2.6× rest, 3-layer wind, raycast pull, no self-collision —
  https://www.shanebrumback.com/articles/threejs-cloth-simulation-verlet-flag.html
- Slicker cloth config (snippet): 30×22 segments, damping 0.985, 6 iterations —
  https://slicker.me/javascript/cloth/cloth_simulation.htm
- GoodHandover interactive cloth (snippet): 28×20 = 560 verts, ~1,600
  constraints, < 1.5ms mobile CPU, 5 passes default —
  https://goodhandover.co.uk/web-effects/interactive-cloth-physics/
- Framescript flag (snippet): left column pinned, damping 0.994, 6 iterations,
  gust parameter — https://framescript.ai/docs/framework/animation/flag-cloth/

## Design tokens

| Token | Value |
|---|---|
| Grid | 24×16 phone – 32×20 desktop (≤ 640 particles) |
| Constraints | structural + shear diagonals (~4× particles) |
| Relaxation passes | 5–8 banner, up to 14 stiff flag |
| Damping | 0.985–0.994 (velocity kept per step) |
| Step | fixed 60Hz accumulator, frame dt clamped |
| Wind | breathing sines + gust; amplitude grows pin → free edge |
| Gravity | gentle sag, tuned so cloth streams not droops |
| Tear (optional) | snap constraint > 2.6× rest length |
| Material | double-sided, artwork texture, per-quad fold shading |

Colour comes from the artwork; shading multiplies it. A deep ground behind
the flag makes folds read; busy photo backgrounds fight the silhouette.

## Build recipe

Canvas 2D verlet mesh with fold-shaded quads. Pin the left column (flag)
or top row (banner). Pointer drag tugs the nearest particle. For photographic
artwork, keep the same simulation and swap the draw for the WebGL route in
the production note below the recipe.

```html
<canvas id="cloth" aria-hidden="true"></canvas>
<p class="sr-only">Brand flag artwork description for assistive tech.</p>

<style>
  #cloth { width: min(880px, 92vw); aspect-ratio: 8 / 5; display: block;
    margin: auto; touch-action: pan-y; cursor: grab; }
  .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden;
    clip-path: inset(50%); }
</style>

<script>
  const COLS = 28, ROWS = 18, PASSES = 7, DAMP = 0.99, GRAV = 900;
  const canvas = document.getElementById("cloth");
  const ctx = canvas.getContext("2d");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  let W, H, pts = [], cons = [], drag = null;
  function build() {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = canvas.width = r.width * dpr; H = canvas.height = r.height * dpr;
    const mx = W * 0.06, my = H * 0.08, cw = (W - mx * 2) / (COLS - 1),
          ch = (H - my * 2) / (ROWS - 1);
    pts = []; cons = [];
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const px = mx + x * cw, py = my + y * ch;
      pts.push({ x: px, y: py, px, py, pin: x === 0, u: x / (COLS - 1),
                 v: y / (ROWS - 1) });
    }
    const at = (x, y) => y * COLS + x;
    const link = (a, b) => cons.push({ a, b,
      rest: Math.hypot(pts[a].x - pts[b].x, pts[a].y - pts[b].y) });
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      if (x < COLS - 1) link(at(x, y), at(x + 1, y));
      if (y < ROWS - 1) link(at(x, y), at(x, y + 1));
      if (x < COLS - 1 && y < ROWS - 1) {
        link(at(x, y), at(x + 1, y + 1)); link(at(x + 1, y), at(x, y + 1));
      }
    }
  }

  function step(t, dt) {
    // 3-layer wind: breathing base + pole→tip wave + gust envelope.
    const gust = 0.6 + 0.4 * Math.sin(t * 0.37) * Math.sin(t * 0.13 + 1.7);
    for (const p of pts) {
      if (p.pin) continue;
      const vx = (p.x - p.px) * DAMP, vy = (p.y - p.py) * DAMP;
      p.px = p.x; p.py = p.y;
      const wave = Math.sin(t * 3.2 - p.u * 6.0 + p.v * 1.5);
      const wind = (140 + 260 * p.u) * gust + 90 * wave * p.u;
      p.x += vx + wind * dt * dt * 60;
      p.y += vy + (GRAV * 0.12 + 60 * Math.cos(t * 2.4 - p.u * 5.0)) * dt * dt * 60;
    }
    if (drag) { drag.p.x = drag.x; drag.p.y = drag.y; }
    for (let k = 0; k < PASSES; k++) for (const c of cons) {
      const a = pts[c.a], b = pts[c.b];
      let dx = b.x - a.x, dy = b.y - a.y;
      const d = Math.hypot(dx, dy) || 1e-6, diff = (d - c.rest) / d;
      const wa = a.pin ? 0 : 0.5, wb = b.pin ? 0 : 0.5, sum = wa + wb;
      if (!sum) continue;
      dx *= diff; dy *= diff;
      a.x += dx * (wa / sum) * 2 * 0.5; a.y += dy * (wa / sum);
      b.x -= dx * (wb / sum);           b.y -= dy * (wb / sum);
    }
  }

  // Canvas draw: fold-shaded brand-colour quads (reads as fabric).
  // Photographic artwork uses the WebGL route in the production note.
  function draw() {
    ctx.clearRect(0, 0, W, H);
    const at = (x, y) => pts[y * COLS + x];
    for (let y = 0; y < ROWS - 1; y++) for (let x = 0; x < COLS - 1; x++) {
      const a = at(x, y), b = at(x + 1, y), c = at(x + 1, y + 1), d = at(x, y + 1);
      const fold = ((b.x - a.x) + (c.x - d.x)) / 2; // horizontal compression
      const rest = (W * 0.88) / (COLS - 1);
      const shade = Math.max(-0.45, Math.min(0.35, (fold / rest - 1) * 0.9));
      const base = [196, 30, 42]; // brand red token
      const col = base.map(v => Math.round(v * (1 + shade)));
      ctx.fillStyle = `rgb(${col[0]},${col[1]},${col[2]})`;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
      ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.closePath(); ctx.fill();
    }
  }

  let acc = 0, last = performance.now(), running = false, raf = 0;
  function frame(now) {
    acc += Math.min(0.05, (now - last) / 1000); last = now;
    while (acc >= 1 / 60) { step(now / 1000, 1 / 60); acc -= 1 / 60; }
    draw();
    if (running) raf = requestAnimationFrame(frame);
  }
  function start() { if (!running && !reduced) {
    running = true; last = performance.now(); raf = requestAnimationFrame(frame); } }
  function stop() { running = false; cancelAnimationFrame(raf); }

  canvas.addEventListener("pointerdown", e => {
    const r = canvas.getBoundingClientRect(), dpr = W / r.width;
    const mx = (e.clientX - r.left) * dpr, my = (e.clientY - r.top) * dpr;
    let best = null, bd = 1e9;
    for (const p of pts) { if (p.pin) continue;
      const d = (p.x - mx) ** 2 + (p.y - my) ** 2;
      if (d < bd) { bd = d; best = p; } }
    drag = { p: best, x: mx, y: my }; canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", e => { if (!drag) return;
    const r = canvas.getBoundingClientRect(), dpr = W / r.width;
    drag.x = (e.clientX - r.left) * dpr; drag.y = (e.clientY - r.top) * dpr; });
  addEventListener("pointerup", () => drag = null);

  build();
  if (reduced) { for (let i = 0; i < 90; i++) step(i / 60, 1 / 60); draw(); }
  else start();
  new IntersectionObserver(([e]) => e.isIntersecting ? start() : stop())
    .observe(canvas);
  document.addEventListener("visibilitychange", () =>
    document.hidden ? stop() : start());
  let rt; addEventListener("resize", () => { clearTimeout(rt);
    rt = setTimeout(() => { build(); if (reduced) draw(); }, 150); });
</script>
```

Production note: for photographic artwork, port the same verlet core to
WebGL — upload particle positions as a dynamic buffer, index the grid,
recompute normals per frame, texture with the artwork, double-sided. The
simulation numbers above carry over unchanged; only the draw changes. The
Canvas recipe's shaded-quad draw is the no-WebGL fallback and suits flat
brand-colour flags.

## Mobile / touch replacement

Reduce to 24×16 and 5 passes on coarse pointers, cap DPR at 2 (1.5 on
low-end). Drag tugs the cloth; `touch-action: pan-y` keeps vertical page
scroll working. Never trap scroll on the canvas.

## Accessibility

- Canvas `aria-hidden`; the artwork's meaning lives in DOM text nearby.
- `prefers-reduced-motion`: pre-settle the mesh for ~90 steps and draw one
  static draped frame; no wind loop, no drag response needed.
- The flag is never the only carrier of a CTA or message.

## Performance

- ≤ 640 particles, ~4× constraints, 5–14 passes ≈ 1.5ms/frame at 560 verts.
- Fixed 60Hz accumulator with clamped dt — tab-switch jumps never explode
  the mesh. Pause offscreen and on blur.
- One cloth per page; it counts as the heavy effect.

## Do / Don't

- Do layer the wind; single sine wind reads as a waving bedsheet in a void.
- Do shade folds; do pin a full edge, not two corners, for flags.
- Don't promise draping/collision; don't exceed the grid budget for detail.
- Don't put reading text on moving cloth.

## Combination notes

Hero effect; pair with quiet type and one CTA. Router: loose seeds leaving =
`wind-seed-scatter`; instanced blades denting = `gpu-grass`; connected
constrained mesh = this skill.

## What changed from the reel's description

The reel (SmartDuke, pack #8) presents cloth flag inside a "300 components /
Fable 5.2" pitch — marketing, never fact here; SmartDuke's internals are not
claimed. Parameters are from the opened Brumback build and snippet-labelled
equivalents. The Canvas shaded-quad draw is a labelled synthesis fallback;
the WebGL textured route is the production path.
