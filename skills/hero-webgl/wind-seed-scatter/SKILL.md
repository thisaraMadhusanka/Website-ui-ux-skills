---
name: wind-seed-scatter
description: "Build a dandelion-clock hero where a click or brush gust releases attached seeds in a wind-direction stagger and they drift off as parachutes \u2014 velocity relaxing toward a gust envelope plus turbulence and a slow sink, then the head regrows so it can be blown again. Use as a repeatable toy hero, 120 seeds small/button scale, 180\u2013240 hero clock, Canvas 2D by default (WebGL only inside a true 3D scene). Never a simultaneous particle explosion, never dots/sparkles instead of achene+beak+pappus anatomy, never autoplay a full scatter on load, never gate content or CTA behind it, and under reduced motion seeds fade in place with no flight."
---

# Wind Seed Scatter

The primary motion is seeds flying off a dandelion clock — any AI build spawns particles from a point and calls it wind. The secondary craft details it skips: **the seeds start attached and trembling, release in a stagger that sweeps across the head in the wind's direction, then fly like parachutes** — fast initial carry decaying into a slow sink with turbulence wander — and the bare head **regrows** so the visitor blows it again. The stagger-by-projection and the decay envelope are what sell "wind"; a simultaneous burst reads as an explosion, and generic dots read as confetti.

This is a hero-register toy, not a micro-interaction and not a celebration burst: `confetti-burst` is ballistic pieces settling on a button, `fluid-sim` is a GPU dye solver. Wind here is an analytic field (mean flow + gust envelope + noise turbulence) — no fluid solver, and Canvas 2D is the default renderer.

## When to use

- A single-screen hero with a natural, calm, playful brand register (wellness, garden, eco, kids, poetry, seasonal campaign).
- When repeatability is the point: blow → drift → regrow → blow again, with a hint that fades after the first gust.
- Golden-hour backlight look: warm rim light on white fluff against a mid-dark or warm sky gradient, dark stalk silhouette.

## When NOT to use

- As decoration behind dense copy or forms — flight crosses the whole viewport and competes with reading.
- White fluff on a white/very light page: invisible. The background must give the seeds contrast.
- Autoplaying a full scatter on load. The visitor causes the gust; at most a few seeds loosen idly.
- Microphone "blow" input based on the demo's marketing copy — no evidence the reference uses it; click/brush/button is the contract.
- Thousands of seeds or a field of clocks in Canvas 2D — that is the WebGL instancing case (see Performance).

## Reference examples (researched 2026-12-14)

Honesty note: Den Kravchu's reel shows a GetLayers demo; its internals are not observable and never claimed here. The catalogue page was opened (copy only); parameters come from these public equivalents.

- **GetLayers — Seed** (reel demo) — **opened, catalogue copy only**: "A dandelion clock glowing in golden-hour backlight — breathe on it and its seeds drift off on the wind." Verifies look and metaphor; no count, no tech. "Breathe on it" is marketing for a click/pointer gust: https://www.getlayers.ai/layer/seed
- **Animorio — The dandelion button** — **opened, code visible.** Best canonical parameter source: Canvas 2D, 120 seeds by phyllotaxis, achene+beak+pappus (~14 bristles), gust envelope, release stagger by wind projection, drag/turbulence/sink flight, regrow after a 2.6s hold, reduced-motion fade, aria-live label swap: https://animorio.com/en/animations/dandelion-button/
- **Emergent Mind Labs — Seed Dispersal** — **opened.** Physics-first Canvas version confirming the flight model: pappus sinks ~0.3 m/s and otherwise follows the air (gusty mean flow + curl-noise turbulence): https://www.emergentmind.com/visualizations/seed-dispersal
- **CodeTap — 3D Interactive Dandelion** — **snippet.** Three.js route: Fibonacci-sphere head, instancing, raycast gust, DPR capped at 2. Proves the WebGL option; parameters not exposed: https://codetap.org/project/3d-interactive-dandelion-threejs
- **Talizen Motion — Dandelion Hero** — **snippet.** Commercial hero block: brush to carry seeds, head refills after gust, static image fallback without WebGL2. Confirms hero placement, refill loop, poster fallback as production expectations: https://motion.talizen.com/blocks/dandelion-hero

## Design tokens

| Token | Value |
|---|---|
| Seed count | ~120 small/button · 180–240 hero clock (size token, not a spec) |
| Head placement | Phyllotaxis / Fibonacci sphere cap (golden angle 2.39996 rad) facing viewer |
| Seed anatomy | Achene (body) + beak (stalk) + pappus umbrella, 12–18 drawn bristles (real ~100) |
| Idle breeze | Attached seeds lean/tremble on a spring (ω≈15 rad/s, ζ≈0.3); head sway ±1–2% |
| Gust envelope | Peak ≈250·GUST px/s, attack τ≈0.07s, decay τ≈1.0s; GUST 0.5 (sigh) – 2 (gale) |
| Release stagger | Delay by projection onto wind direction, spread 0.5–0.8s + ≤0.05s jitter; windward seeds first |
| Wind direction | Up-and-sideways, 30–75° above horizontal, randomised ±10° per gust |
| Flight model | Velocity relaxes toward (wind + turbulence), drag rate ~3.2/s; sink 25–50 px/s at hero scale |
| Turbulence | Curl/value noise, amplitude ~30–45 px/s, decorrelated per seed |
| Seed life | 4.5–7s, fade over last ~1.5s or on leaving viewport + 60px |
| Orientation | Pendulum nod toward flight direction (±0.4 rad), slow spin — never rigid dots |
| Regrow | Hold bare head 2–3s, regrow staggered ~1.1s with small spring overshoot |
| Pointer breeze | Hover lean; a fast stroke releases 1–3 seeds (velocity threshold) |
| Palette | Golden-hour: amber/cream highlights on white fluff, warm sky gradient, dark stalk |
| Reduced motion | No flight, no tremble, no regrow spring — 0.6s fade out/in place |

## Build recipe

Self-contained Canvas 2D hero: phyllotaxis head, three-state machine (breathe → gust/drift → regrow), gust button for keyboard users, headline in DOM above the canvas. No assets, no library.

```html
<section class="hero">
  <canvas id="air" aria-hidden="true"></canvas>
  <div class="hero-copy">
    <h1>Make a wish.</h1>
    <button id="blow" type="button">Blow the seeds</button>
    <p class="hint" id="hint">…or brush across the clock</p>
  </div>
  <p class="sr-only" aria-live="polite" id="seedLive"></p>
</section>

<style>
  .hero { position: relative; min-height: 100svh; overflow: hidden;
    background: linear-gradient(180deg, #2b3a55 0%, #7a5a44 55%, #d99a5b 100%);
    touch-action: pan-y; }
  #air { position: absolute; inset: 0; width: 100%; height: 100%; }
  .hero-copy { position: relative; z-index: 1; padding: 12vh 8vw; color: #fff7ea;
    font-family: Georgia, serif; pointer-events: none; }
  .hero-copy button { pointer-events: auto; }
  .hint { opacity: .75; transition: opacity .6s; }
  .hint.gone { opacity: 0; }
  .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden;
    clip-path: inset(50%); white-space: nowrap; }
</style>

<script>
(() => {
  const canvas = document.getElementById('air');
  const ctx = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const GOLDEN = 2.399963229728653;
  let W = 0, H = 0, DPR = 1, head = { x: 0, y: 0, r: 90 };
  let seeds = [], state = 'breathe', gustT = 0, wind = { x: 1, y: -0.6 },
      regrowAt = 0, pointer = { x: -999, y: -999, vx: 0, vy: 0 }, raf = 0, last = 0;

  function seedCount() {
    const small = Math.min(innerWidth, innerHeight) < 640;
    return small ? 140 : 210; // size token: 120 small / 180–240 hero
  }
  function buildHead() {
    const n = seedCount(); seeds = [];
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, phi = Math.acos(1 - t * 0.92), th = i * GOLDEN;
      const dx = Math.sin(phi) * Math.cos(th), dy = Math.cos(phi) * 0.82 - 0.12,
            dz = Math.sin(phi) * Math.sin(th);
      seeds.push({ dx, dy, dz, lean: 0, leanV: 0, phase: Math.random() * 6.28,
        mode: 'attached', x: 0, y: 0, vx: 0, vy: 0, delay: 0, life: 0,
        maxLife: 4.6 + Math.random() * 2.4, sink: 36 * (0.7 + Math.random() * 0.6),
        nod: 0, spin: (Math.random() - 0.5) * 0.6, grow: 1 });
    }
  }
  function resize() {
    DPR = Math.min(devicePixelRatio || 1, innerWidth < 640 ? 1.5 : 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * DPR; canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    head = { x: W * (W < H ? 0.38 : 0.3), y: H * 0.68, r: Math.min(W, H) * 0.16 };
  }
  function gust(gx, gy, strength = 1) {
    if (state === 'gusting') return;
    const len = Math.hypot(gx, gy) || 1;
    wind = { x: gx / len, y: gy / len };
    if (reduced) { // fade in place, no flight
      state = 'faded';
      document.getElementById('seedLive').textContent = 'The seeds drift away.';
      setTimeout(() => { state = 'breathe'; }, 1600);
      return;
    }
    state = 'gusting'; gustT = 0;
    for (const s of seeds) {
      const proj = (s.dx * wind.x + s.dy * wind.y + 1) / 2; // 0 windward → 1 lee
      s.delay = proj * (0.7 / Math.sqrt(strength)) + Math.random() * 0.05;
      s.mode = 'waiting';
    }
    document.getElementById('hint').classList.add('gone');
    document.getElementById('seedLive').textContent = 'The seeds drift away on the wind.';
  }
  function drawSeed(x, y, scale, angle, alpha) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.scale(scale, scale);
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = 'rgba(255,244,220,0.9)'; ctx.lineWidth = 1;
    ctx.beginPath(); // pappus umbrella
    const bristles = 14;
    for (let i = 0; i < bristles; i++) {
      const a = -Math.PI / 2 + (i / (bristles - 1) - 0.5) * 1.9;
      ctx.moveTo(0, -10); ctx.lineTo(Math.cos(a) * 13, -10 + Math.sin(a) * 13);
    }
    ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(0, 4); ctx.stroke(); // beak
    ctx.fillStyle = 'rgba(90,60,35,0.95)';
    ctx.beginPath(); ctx.ellipse(0, 7, 2.2, 4, 0, 0, 6.29); ctx.fill(); // achene
    ctx.restore();
  }
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000 || 0.016, 0.05); last = now;
    const t = now / 1000;
    ctx.clearRect(0, 0, W, H);
    // stalk
    ctx.strokeStyle = 'rgba(40,32,24,0.9)'; ctx.lineWidth = 5; ctx.beginPath();
    ctx.moveTo(head.x, H); ctx.quadraticCurveTo(head.x - 14, head.y + head.r, head.x, head.y);
    ctx.stroke();
    const gustSpeed = state === 'gusting'
      ? 250 * (1 - Math.exp(-gustT / 0.07)) * Math.exp(-gustT / 1.05) : 0;
    if (state === 'gusting') gustT += dt;
    let flying = 0, attached = 0;
    for (const s of seeds) {
      if (s.mode === 'attached' || s.mode === 'waiting') {
        attached++;
        if (s.mode === 'waiting' && gustT >= s.delay) {
          s.mode = 'flying'; s.life = 0;
          s.x = head.x + s.dx * head.r; s.y = head.y + s.dy * head.r;
          s.vx = wind.x * 40; s.vy = wind.y * 40;
        } else {
          // breathe: spring lean toward breeze + tremble (ω≈15, ζ≈0.3)
          const breeze = reduced ? 0 : Math.sin(t * 1.3 + s.phase) * 0.05
            + Math.max(-0.3, Math.min(0.3, pointer.vx * 0.0006));
          s.leanV += ((breeze - s.lean) * 225 - s.leanV * 9) * dt;
          s.lean += s.leanV * dt;
          const fade = state === 'faded' ? 0.15 : 1;
          drawSeed(head.x + s.dx * head.r, head.y + s.dy * head.r,
            (0.75 + s.dz * 0.25) * s.grow, s.dx * 0.5 + s.lean, fade);
          continue;
        }
      }
      if (s.mode === 'flying') {
        flying++; s.life += dt;
        // parachute flight: relax velocity toward wind + turbulence, plus sink
        const turbX = Math.sin(s.y * 0.012 + t * 1.7 + s.phase) * 38;
        const turbY = Math.cos(s.x * 0.01 + t * 1.3 + s.phase) * 26;
        const tx = wind.x * (26 + gustSpeed) + turbX;
        const ty = wind.y * (26 + gustSpeed) + turbY + s.sink;
        const k = 1 - Math.exp(-3.2 * dt); // drag rate ~3.2/s
        s.vx += (tx - s.vx) * k; s.vy += (ty - s.vy) * k;
        s.x += s.vx * dt; s.y += s.vy * dt;
        s.nod += ((Math.atan2(s.vx, -s.vy) * 0.5) - s.nod) * Math.min(1, dt * 4);
        const fade = Math.min(1, (s.maxLife - s.life) / 1.5);
        if (s.life > s.maxLife || s.x > W + 60 || s.y < -60) { s.mode = 'gone'; continue; }
        drawSeed(s.x, s.y, 0.9, s.nod + Math.sin(t * 2 + s.phase) * 0.18, fade);
      }
    }
    if (state === 'gusting' && attached === 0 && flying === 0) {
      state = 'regrow'; regrowAt = t + 2.6; // hold bare head, then regrow
    }
    if (state === 'regrow' && t >= regrowAt) {
      buildHead();
      for (const s of seeds) s.grow = 0.01;
      state = 'growing';
    }
    if (state === 'growing') {
      let done = true;
      for (const s of seeds) { s.grow = Math.min(1, s.grow + dt / 1.1); if (s.grow < 1) done = false; }
      if (done) state = 'breathe';
    }
    pointer.vx *= 0.85; pointer.vy *= 0.85;
  }
  document.getElementById('blow').addEventListener('click', () => {
    const a = -(30 + Math.random() * 45) * Math.PI / 180; // 30–75° above horizontal
    gust(Math.cos(a), Math.sin(a), 1);
  });
  canvas.parentElement.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    pointer.vx = (x - pointer.x) * 8; pointer.vy = (y - pointer.y) * 8;
    pointer.x = x; pointer.y = y;
    // fast brush across the head releases a gust in the stroke direction
    const near = Math.hypot(x - head.x, y - head.y) < head.r * 1.6;
    if (near && Math.hypot(pointer.vx, pointer.vy) > 900 && state === 'breathe')
      gust(pointer.vx, Math.min(pointer.vy, -120), 1.2);
  });
  addEventListener('resize', resize);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else { last = performance.now(); raf = requestAnimationFrame(frame); }
  });
  resize(); buildHead(); raf = requestAnimationFrame(frame);
})();
</script>
```

Tuning notes: seeds fly up-and-sideways, so place the head in the lower-left third (portrait especially) to give flight room. For a button-scale clock, shrink `head.r`, use ~120 seeds, and let seeds fly on a fixed full-viewport overlay canvas so they cross DOM. Switch to Three.js instancing only when the head is a true 3D object in a 3D scene or counts reach thousands.

## Mobile / touch

- Tap on the button (or tap near the head) = gust; brush direction sets the wind vector.
- `touch-action: pan-y` on the hero so vertical scroll always wins; brush-gust only on fast strokes, never trap scroll.
- ~30% fewer seeds and 10–12 bristles on small screens; DPR cap 2 desktop, 1.5 low-end/phone.
- Static golden-hour poster behind the canvas as the no-JS/no-canvas fallback; headline and CTA identical over it.

## Accessibility

- Canvas is `aria-hidden`; the gust trigger is a real `<button>` — keyboard focus + Enter/Space blows the seeds. Pointer-only blowing is not acceptable for a hero's main interaction.
- State changes announced via a polite `aria-live` region when they carry meaning ("The seeds drift away on the wind.").
- Headline and CTA are DOM, readable and usable with the canvas removed; nothing is gated behind scattering.
- `prefers-reduced-motion`: no flight, no idle tremble, no regrow spring — seeds fade out/in place (0.6s) and content is unaffected. Full-screen drift is large-area motion, hence the fade replacement despite low vestibular risk.
- No flashing or strobing anywhere in the effect.

## Performance

| Tier | Seeds | Notes |
|---|---|---|
| Desktop hero | 180–240 | DPR ≤ 2 |
| Phone | 120–160 | DPR ≤ 1.5, 10–12 bristles |
| Button/small | ~120 | Overlay canvas for flight |
| Thousands / field of clocks | WebGL instancing | Only inside a 3D scene |

- Canvas 2D cost: ~210 seeds × ~15 strokes ≈ 3.2k strokes/frame worst case — fine if strokes are batched by style; pre-render a seed sprite if profiling demands it.
- Pause rAF when the tab is hidden or the hero is off-screen; idle breathe can drop to a cheap tremble-only redraw.
- Zero assets: head, stalk and seeds are procedural. The optional poster fallback is the only image.
- WebGL route: cost moves to soft-sprite overdraw — cap sprite size, additive blending only on dark sky.

## Do / Don't

- Do stagger release by wind projection — windward seeds leave first, the release sweeps across the head.
- Do draw real seed anatomy (achene, beak, pappus) with pendulum nod; anatomy is the craft.
- Do regrow the head after a 2–3s hold; repeatability is the point of the toy.
- Don't explode all seeds simultaneously or launch them ballistically — parachutes relax toward the wind and sink slowly.
- Don't use dots, sparkles or emoji-like glyphs; they read as confetti.
- Don't autoplay the scatter, gate the CTA behind it, or claim microphone blowing.
- Don't put white fluff on a white page.

## Combination notes

- This is the page's hero effect and its one heavy-ish motion moment; pair with light DOM only (a `text-reveal` headline, frosted-pill UI) — no second cursor-chaser or WebGL hero in the same viewport.
- Counts toward the 3–5 effects-per-page budget as the hero; micro-interactions on the CTA (e.g. `learn-more-hover`) are a separate, fine layer.
- Never combine with `confetti-burst` in the same flow — two kinds of flying pieces cancel each other's meaning.
- Colour comes from the identity layer (`design-md` / `color-palette-system`): golden-hour is one palette, not a requirement — a dusk-blue or dawn-pink sky works if seed contrast holds.

## What changed from the reel claim

- **"210 seeds" is unverified reel narration** — the GetLayers catalogue page for the Seed demo states no count, and Den's/GetLayers' internals were never observable. It is plausible, not inflated: real dandelion clocks average ~150 seeds with heads up to ~250+, and 210 seeds is computationally trivial. This skill therefore teaches seed count as a size-driven token (~120 small/button, 180–240 hero) and cites 210 only as narration, never as the demo's spec.
- **"Breathe on it" is catalogue marketing** for a click/pointer gust; there is no evidence of microphone input, so none is built or claimed.
- All parameters (gust envelope, stagger spread, drag rate, sink, regrow hold) come from the opened public equivalents above, not from the reel.
