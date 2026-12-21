---
name: cursor-mist-reveal
description: "Build a hold-to-spray mist intro/footer \u2014 GPU/canvas particles emitted at a nozzle or cursor with noise advection, growing and fading, a fill-ring progress indicator, mist blooming to cover the screen then fading to reveal the site, an idle-timer fallback so nobody is trapped, a cursor mist trail in the footer, and a magnetic orb that sprays on click. MUST include a visible skip control, a hard timeout, and prefers-reduced-motion instant reveal; never gate content behind holding, spraying, or any press-and-hold interaction."
---

# Cursor Mist Reveal

The visitor holds, and mist sprays. A nozzle — or the cursor itself — emits a
soft plume that curls on noise, swells, and blooms until it covers the screen;
then the mist thins and the site is simply *there*, revealed rather than
loaded. In the footer the same system relaxes into play: the cursor trails a
faint mist, and a magnetic orb, when clicked, sprays a celebratory puff.

This effect lives or dies on one rule, stated before any technique: **the
mist is a curtain, never a lock.** Content is rendered, readable and
interactive underneath from the first paint. Holding is an invitation with a
visible skip, a hard timeout and an idle fallback — three independent exits —
so no visitor, on any device, with any input method, is ever trapped behind
spraying. If a design cannot honour that, it does not get this effect.

This is one effect. The intro version counts as the page's hero moment;
combine with at most 3–4 other effects from the packs, none of them another
intro gate.

## When to use

- Fragrance, skincare, spa, beverage, cleaning, weather, atmosphere and
  "freshness" brands where mist/spray is literally the product story.
- A short brand intro (2–4 seconds of play) before a hero, where the reveal
  itself is the memorable moment and the hero is already rendered beneath.
- A footer playground: cursor mist trail + click-to-spray orb as a final
  brand signature after the content has done its work.
- Launch/teaser pages where a moment of ceremony is the point — still with
  skip, timeout and instant-reveal paths fully working.

## When NOT to use

- As a loading screen that hides real waiting. If content is not ready, fix
  the loading; mist over a spinner is two apologies at once.
- On conversion-first, emergency, medical, financial or accessibility-critical
  pages where any curtain between visitor and content is a cost with no gain.
- When the only way in would be press-and-hold — keyboard, switch, voice and
  many touch users cannot "hold to spray" reliably. No skip = no ship.
- Repeated on every page or every visit. Once per session at most; returning
  visitors get the site, not the ceremony again.
- Over text that must be read during the intro. Mist above copy is fog over
  a signpost.

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Hard timeout | **6s maximum** from intro start to full reveal, whatever the visitor does | The guarantee. Holding can finish sooner; nothing can finish later. |
| Idle fallback | Reveal begins after **2.5s** with no pointer press | Nobody is trapped for not understanding the invitation. |
| Hold-to-fill | **1.6s** of accumulated holding fills the ring and triggers bloom | Accumulated, not continuous — releasing pauses progress, never resets it. |
| Skip control | Visible from frame one, ≥44px target, labelled "Skip intro" | Real `<button>`, keyboard-focusable, first in tab order during intro. |
| Reduced motion | **Instant reveal, no particles, no curtain** | `prefers-reduced-motion: reduce` skips the system entirely, not a slower version. |
| Particle count | **900 desktop / 420 phone** alive at once (pool, recycled) | Soft sprites overdraw fast; count is a fill-rate budget, not a quality dial. |
| Emission rate | **~240/s** while holding, cone spread **±18°** from nozzle direction | Cursor-as-nozzle emits along recent pointer velocity; fixed nozzle aims into frame. |
| Particle life | **1.4–2.6s**, randomised | Long enough to bloom, short enough to clear for the reveal. |
| Growth | Radius **6px → 90–160px** over life (ease-out) | Mist expands as it slows. Linear growth reads as bubbles. |
| Fade | Alpha in over first **12%** of life, out over last **55%**; peak alpha **0.10–0.16** per sprite | Density comes from overlap. High per-sprite alpha reads as smoke/steam. |
| Advection | Curl-ish noise field, strength **14–26 px/s**, scale ~0.0016/px, time drift 0.05/s | Particles curl and billow instead of flying straight. Cheap value-noise is enough. |
| Initial velocity | **140–320 px/s** along cone, drag **0.92/frame** (60fps-normalised) | Fast at the nozzle, drifting within half a second. |
| Sprite | One radial-gradient soft disc, generated in code (no image asset) | Hard-edged or textured sprites read as snow/dust. |
| Fill ring | SVG/canvas ring around nozzle or cursor, stroke fills with hold progress | The contract made visible: hold this long, then it blooms. |
| Bloom | On fill: emission burst **×3 for 0.5s**, curtain opacity to **1.0**, hold **0.35s** | Screen fully misted for a breath — the reveal needs a covered moment. |
| Reveal | Curtain + particles fade over **0.9s**, canvas removed from DOM after | Removal, not `display:none` forever: free the pool, end the loop. |
| Footer trail | Emission **~40/s** while pointer moves, life 0.9s, peak alpha **0.07** | A whisper of the intro. Never over footer links' hit areas visually. |
| Magnetic orb | Orb lerps toward cursor within **140px** radius (pull 0.18), click sprays **160 particles** burst | Click is a bonus; orb is decorative and never the only way to anything. |
| Session rule | Intro plays **once per session** (`sessionStorage` flag) | Repeat visits and back-navigation go straight to content. |
| Canvas | Fixed, `pointer-events: none` except the skip button; DPR cap **1.5** | The curtain never intercepts clicks meant for content or skip. |

## Build recipe

Canvas 2D with a recycled particle pool is sufficient and dependency-free;
the same tokens port directly to a GPU points shader if the page already runs
WebGL. Content renders first; the curtain is an overlay added after.

```html
<main id="site"><!-- full hero/content, rendered and interactive --></main>

<div class="mist-intro" id="mistIntro">
  <canvas id="mistCanvas" aria-hidden="true"></canvas>
  <div class="mist-prompt">
    <svg class="mist-ring" viewBox="0 0 64 64" aria-hidden="true">
      <circle class="ring-track" cx="32" cy="32" r="28"></circle>
      <circle class="ring-fill" id="ringFill" cx="32" cy="32" r="28"></circle>
    </svg>
    <p>Hold to spray</p>
  </div>
  <button class="mist-skip" id="mistSkip" type="button">Skip intro</button>
</div>

<footer id="siteFooter">
  <canvas id="mistFooterCanvas" aria-hidden="true"></canvas>
  <button class="mist-orb" id="mistOrb" type="button"
          aria-label="Spray a puff of mist"></button>
  <!-- ordinary footer links/content -->
</footer>
```

```css
.mist-intro { position: fixed; inset: 0; z-index: 60; }
#mistCanvas { position: absolute; inset: 0; width: 100%; height: 100%;
  pointer-events: none; }
.mist-prompt { position: absolute; left: 50%; top: 58%;
  transform: translate(-50%, -50%); text-align: center; pointer-events: none; }
.mist-ring { width: 72px; height: 72px; transform: rotate(-90deg); }
.mist-ring circle { fill: none; stroke-width: 3; }
.ring-track { stroke: rgba(255,255,255,.25); }
.ring-fill { stroke: #fff; stroke-dasharray: 176; stroke-dashoffset: 176; }
.mist-skip { position: absolute; right: 20px; bottom: 20px;
  min-height: 44px; padding: 10px 18px; z-index: 1; }
.mist-intro.is-revealing { opacity: 0; transition: opacity .9s ease;
  pointer-events: none; }
#siteFooter { position: relative; overflow: hidden; }
#mistFooterCanvas { position: absolute; inset: 0; width: 100%; height: 100%;
  pointer-events: none; }
.mist-orb { width: 56px; height: 56px; border-radius: 50%; }
```

```js
// CURSOR MIST REVEAL — hold to spray; skip, idle and timeout always exit.
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const intro = document.getElementById('mistIntro');
const canvas = document.getElementById('mistCanvas');
const skipBtn = document.getElementById('mistSkip');
const ringFill = document.getElementById('ringFill');
const RING_LEN = 176; // 2*pi*28

// Instant reveal paths: reduced motion, repeat visit, or no canvas support.
if (reduced || sessionStorage.getItem('mistSeen') || !canvas.getContext) {
  intro.remove();
} else {
  sessionStorage.setItem('mistSeen', '1');
  const ctx = canvas.getContext('2d');
  const DPR = Math.min(devicePixelRatio || 1, 1.5);
  let W = 0, H = 0;
  function resize() {
    W = innerWidth; H = innerHeight;
    canvas.width = W * DPR; canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  resize(); addEventListener('resize', resize);

  // Soft disc sprite, generated in code — no image asset to load or fail.
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = 128;
  const sctx = sprite.getContext('2d');
  const grad = sctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255,255,255,0.85)');
  grad.addColorStop(0.55, 'rgba(255,255,255,0.32)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  sctx.fillStyle = grad; sctx.fillRect(0, 0, 128, 128);

  // Cheap value noise for advection (curl-ish billow, not straight flight).
  const perm = new Uint8Array(512);
  for (let i = 0; i < 256; i++) perm[i] = perm[i + 256] = (i * 73 + 41) & 255;
  function noise(x, y) {
    const xi = Math.floor(x) & 255, yi = Math.floor(y) & 255;
    const xf = x - Math.floor(x), yf = y - Math.floor(y);
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = perm[perm[xi] + yi] / 255, b = perm[perm[xi + 1] + yi] / 255;
    const c = perm[perm[xi] + yi + 1] / 255, d = perm[perm[xi + 1] + yi + 1] / 255;
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const POOL = innerWidth < 768 ? 420 : 900;
  const particles = Array.from({ length: POOL }, () => ({ alive: false }));
  let cursor = 0;
  function emit(x, y, angle, speed) {
    const p = particles[cursor]; cursor = (cursor + 1) % POOL;
    const a = angle + (Math.random() - 0.5) * 0.63; // ±18 degree cone
    const v = speed * (0.55 + Math.random() * 0.9);
    p.alive = true; p.x = x; p.y = y;
    p.vx = Math.cos(a) * v; p.vy = Math.sin(a) * v;
    p.age = 0; p.life = 1.4 + Math.random() * 1.2;
    p.r0 = 6; p.r1 = 90 + Math.random() * 70;
    p.seed = Math.random() * 100;
  }

  let holding = false, holdTime = 0, phase = 'invite'; // invite|bloom|reveal
  let pointer = { x: innerWidth / 2, y: innerHeight * 0.58, angle: -Math.PI / 2 };
  let lastPress = performance.now();
  const started = performance.now();

  addEventListener('pointermove', (e) => {
    const dx = e.clientX - pointer.x, dy = e.clientY - pointer.y;
    if (dx * dx + dy * dy > 16) pointer.angle = Math.atan2(dy, dx);
    pointer.x = e.clientX; pointer.y = e.clientY;
  }, { passive: true });
  addEventListener('pointerdown', (e) => {
    if (e.target === skipBtn) return;
    holding = true; lastPress = performance.now();
    pointer.x = e.clientX; pointer.y = e.clientY;
  });
  addEventListener('pointerup', () => { holding = false; });
  addEventListener('pointercancel', () => { holding = false; });

  function reveal() {
    if (phase === 'reveal') return;
    phase = 'reveal';
    intro.classList.add('is-revealing');
    setTimeout(() => intro.remove(), 950); // free pool, end loop, gone
  }
  skipBtn.addEventListener('click', reveal);
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') reveal();
  });

  let last = performance.now(), emitAcc = 0;
  function frame(now) {
    if (phase === 'reveal' && !document.body.contains(intro)) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const elapsed = (now - started) / 1000;

    // Three independent exits: filled ring, idle fallback, hard timeout.
    if (phase === 'invite') {
      if (holding) holdTime += dt;
      const fill = Math.min(1, holdTime / 1.6);
      ringFill.style.strokeDashoffset = String(RING_LEN * (1 - fill));
      if (fill >= 1) { phase = 'bloom'; setTimeout(reveal, 850); }
      else if (now - lastPress > 2500 && holdTime === 0) reveal(); // idle
      else if (elapsed > 6) reveal();                              // timeout
    }

    const rate = phase === 'bloom' ? 720 : holding ? 240 : 0;
    emitAcc += rate * dt;
    while (emitAcc >= 1) { emitAcc -= 1; emit(pointer.x, pointer.y, pointer.angle, 230); }

    ctx.clearRect(0, 0, W, H);
    if (phase === 'bloom') { // curtain closes for the covered moment
      ctx.fillStyle = 'rgba(240,246,248,0.92)';
      ctx.fillRect(0, 0, W, H);
    }
    const t = now / 1000;
    for (const p of particles) {
      if (!p.alive) continue;
      p.age += dt;
      if (p.age >= p.life) { p.alive = false; continue; }
      const k = p.age / p.life;
      const n = noise(p.x * 0.0016 + p.seed, p.y * 0.0016 - t * 0.05);
      const na = n * Math.PI * 4;
      p.vx += Math.cos(na) * 20 * dt; p.vy += Math.sin(na) * 20 * dt;
      const drag = Math.pow(0.92, dt * 60);
      p.vx *= drag; p.vy *= drag;
      p.x += p.vx * dt; p.y += p.vy * dt;
      const r = p.r0 + (p.r1 - p.r0) * (1 - Math.pow(1 - k, 2));
      const alpha = 0.13 * Math.min(1, k / 0.12) * Math.min(1, (1 - k) / 0.55);
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.drawImage(sprite, p.x - r, p.y - r, r * 2, r * 2);
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  skipBtn.focus({ preventScroll: true }); // keyboard exit is one key away
}
```

Footer trail + magnetic orb reuse the same pool idea at whisper settings:
emit ~40/s at the pointer while it moves inside the footer (life 0.9s, peak
alpha 0.07, radius to 54px), and lerp the orb toward the cursor when within
140px (`orb += (target - orb) * 0.18` per frame, capped offset 26px). Orb
click emits a 160-particle burst in all directions. Both stop entirely under
reduced motion, and the footer canvas pauses when the footer is off-screen
(IntersectionObserver) — a trail nobody sees costs zero frames.

Notes on the recipe:

- **Fixed nozzle variant:** replace pointer emission with a nozzle element's
  position and a fixed aim angle; the ring sits on the nozzle. Cursor-as-nozzle
  (above) needs no artwork and teaches itself — prefer it unless the brand
  object (bottle, can, shower head) is the story.
- **GPU port:** if the page already runs WebGL, the same pool becomes a
  points shader with position/age attributes and noise in the vertex shader.
  Tokens do not change; do not add WebGL solely for mist.
- **Colour:** white/near-white mist on a mid or dark hero; on a light hero
  use a tinted mist (pale brand hue) with slightly higher peak alpha, and
  test that the bloom curtain still reads as cover, not dirt.

## Mobile / touch replacement

- Touch-and-hold is the spray input, with the same 1.6s accumulated fill —
  but the idle fallback shortens to **2s** and skip stays thumb-reachable at
  bottom-right, because hold gestures compete with scroll intent.
- Prevent scroll fighting only during the intro (`touch-action: none` on the
  intro layer) and remove that layer the moment reveal starts; the page
  beneath must scroll normally immediately after.
- Particle pool drops to 420, DPR cap 1.5, sprite radius caps at 110px —
  fill rate is the whole budget on phones.
- Footer trail does not exist on touch (no hover): the orb remains, tap
  sprays the burst. Nothing in the footer requires the trail.
- Test with one hand, on a small screen, with the skip button — if skipping
  is not effortless, the intro is not shippable.

## Accessibility

- `prefers-reduced-motion: reduce` = **instant reveal**: no curtain, no
  particles, no prompt. This is mandatory, not a slower or gentler version.
- **Never gate content behind holding.** The site is rendered and interactive
  beneath the curtain from first paint; the intro is presentation only.
- Three exits, always: visible **skip button** (real button, focusable,
  labelled, ≥44px), **idle fallback** (2.5s), **hard timeout** (6s). Plus
  Escape/Enter/Space reveal, and once-per-session so nobody replays it.
- The canvas is `aria-hidden`; the prompt text is decorative invitation, and
  screen-reader users meet the actual content, not "hold to spray".
- Focus management: skip receives focus on intro start; after reveal, focus
  moves to the hero heading or returns to the body — never stranded on a
  removed element.
- No flashing: bloom and reveal are slow opacity changes (0.35s hold, 0.9s
  fade), well outside photosensitivity risk, and reduced-motion removes them.

## Performance

- One recycled pool, one generated sprite, no assets, no library. Per frame:
  update alive particles, `drawImage` soft discs. The cost is fill rate —
  pool size, sprite radius and DPR are the dials, in that order.
- The intro loop ends by removing the canvas from the DOM after reveal.
  Footer loop runs only while the footer is on-screen and the pointer is
  active or particles remain alive.
- Pause on `visibilitychange`; a hidden tab's timeout still reveals on
  return because exits are time-based, not frame-counted.
- Never run intro mist and another full-screen particle/shader system at the
  same time. Sequence them: mist reveals, then the page's own effect starts.

## Do / Don't

- ✅ Do ship all three exits — skip, idle fallback, hard timeout — plus
  reduced-motion instant reveal and once-per-session.
- ✅ Do accumulate hold progress (release pauses, never resets) and show it
  on the fill ring; the contract must be visible.
- ✅ Do grow + fade + noise-advect every particle; straight, constant-size
  sprites are snow, not mist.
- ✅ Do render the site fully beneath the curtain from first paint.
- ❌ Don't gate content, prices, booking or checkout behind holding,
  spraying, or finishing any press-and-hold.
- ❌ Don't hide or delay the skip control, shrink it below 44px, or make it
  pointer-only.
- ❌ Don't replay the intro every page/visit, extend the timeout for
  "ceremony", or use mist to mask slow loading.
- ❌ Don't raise per-sprite alpha to fake density — that is smoke; overlap
  is the density.

## Combination notes

- Start from the **3d-product-site-playbook** router to place the intro in
  the page budget and confirm nothing else gates entry.
- Pairs well with: `gallery-corridor-walk` (mist reveals the gallery entry),
  `scroll-menu-book` (mist clears to the closed cover), `magnetic-button`
  (the orb's sibling in the footer/CTA), `reveal-footer` (trail + orb as the
  footer's signature), `fluid-sim` only if sequenced, never simultaneous.
- Clashes with: any other intro/preloader gate, `crt-effect` boot sequences,
  `scroll-driven-3d` particles running during the intro (two particle
  systems, one screen), `halftone-shader` over the same hero.
- Page budget: intro mist is the hero moment; footer mist is a light echo.
  Everything between them should be calmer than both.

## Source note

Mechanism inspired by the alagappan567 showcase repositories (hold-to-spray
mist intro and footer orb concept); source is private. This skill is an
original implementation written from the observed behaviour — no source text,
assets or brand material copied, and no brand defaults baked in.
