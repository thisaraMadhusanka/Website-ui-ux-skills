---
name: velocity-jelly-ribbon
description: "Add a scroll-velocity physicality layer to product and showcase pages \u2014 a horizontal card reel whose cards wobble and tilt by lag ((target \u2212 x) \u00d7 factor), marquee / offers bands whose speed follows scroll velocity with lean capped at about 16\u00b0, general velocity lean/skew for marquees, and a jelly ribbon (SVG point chain with sine sway, text on a path, pointer pulling points apart) that only runs while on screen. Layers on top of 18-horizontal-scroll, which owns the pinned track; this skill owns velocity response and the ribbon. Reduced motion removes lean, wobble and sway entirely."
---

# Velocity Jelly Ribbon (Scroll-Velocity Physicality)

Most scroll pages move at exactly the speed of the scrollbar, so they feel
pasted to the glass. This layer makes the page feel like it has mass: cards
lag a fraction behind their target and tilt by that lag, an offers band
hurries and leans when the visitor flings the page and settles back when
they stop, and a soft ribbon of text sways like jelly, stretching where the
pointer passes. One shared velocity signal drives everything, so the whole
page agrees about how fast it is moving.

This is a *response* layer, not a layout system. The pinned horizontal
track, its length and its end states belong to **18-horizontal-scroll**;
this skill can sit on top of that track, on a plain vertical page, or on
both. If there is no track, the reel below is driven by ordinary vertical
scroll progress through its section.

## When to use

- Product, drop, menu or lookbook pages where a horizontal card reel and an
  offers / marquee band already exist and feel dead.
- Playful, tactile brands — food, streetwear, toys, events, seasonal sales —
  where a little physical comedy matches the voice.
- As the connective tissue between heavier 3D chapters: velocity response
  keeps momentum readable while the visitor travels between set pieces.
- When a section divider needs life: the jelly ribbon replaces a static
  rule or a plain marquee between chapters.

## When NOT to use

- Checkout, forms, dashboards, documentation, or anything where leaning
  text could be mistaken for a rendering bug.
- As a substitute for a working horizontal section. If cards must be read
  in order and reached by keyboard, build that first (18-horizontal-scroll
  plus real links); velocity wobble is decoration on top.
- On pages already carrying two or more heavy motion systems. Velocity
  lean on every element at once reads as seasickness, not craft.
- Where the marquee carries legal, pricing or safety text that must stay
  perfectly legible at all times. Cap lean to 0 there, or don't lean it.

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Velocity signal | `v = scrollY − lastScrollY` per frame, smoothed `v += (raw − v) × 0.12` | One signal, shared. Never let each component measure scroll itself. |
| Velocity decay | Multiply by **0.92** per frame when no scroll input arrives | The settle is the effect. Without decay, lean sticks after a fling. |
| Reel lag | Card position lerps to target at **0.08–0.12** per frame, staggered **+0.008** per card index | Stagger makes the wobble ripple down the reel instead of moving as a slab. |
| Wobble / tilt | `tilt = clamp((targetX − x) × 0.045, −7°, 7°)`; skew at 40% of tilt | The core formula: tilt is proportional to lag, so it self-corrects to 0 at rest. |
| Marquee base speed | **40–70 px/s** idle drift | Slow enough to read a short offer while it passes. |
| Marquee velocity gain | `speed = base + clamp(v, −60, 60) × 6` px/s | Scrolling down hurries it forward; scrolling up can reverse it. Sign is a design choice — keep it consistent page-wide. |
| Marquee lean cap | **`clamp(v × 0.28, −16°, 16°)`** skewX | ~16° is the ceiling. Beyond it, letters shear into illegibility and the joke dies. |
| General marquee lean | Same signal, cap **8–12°** for text-heavy bands, 16° only for short offers | The longer the words, the smaller the cap. |
| Ribbon points | **24–40 points** across the width, rest spacing = width / (n − 1) | Fewer reads polygonal; more wastes frames on an invisible curve. |
| Ribbon sway | Sine offset per point: `sin(t × 1.6 + i × 0.55) × 6px` vertical | Idle breathing. Amplitude small — the pointer does the big moves. |
| Ribbon pointer pull | Points within **140px** of pointer are pulled toward it, falloff `(1 − d/140)²`, max pull **46px** | Pulls points *apart* from the chain, stretching the text — that stretch is the jelly. |
| Ribbon spring-back | Each point lerps home at **0.10** per frame when unpulled | Slightly under-damped feel without a physics engine. |
| Ribbon text | SVG `<textPath>`, `startOffset` animated or path length ≥ 2× width, duplicated string | Text must never run out mid-ribbon when stretched. |
| Run gating | `IntersectionObserver`, threshold **0.05**; rAF loop stops fully off screen | The ribbon runs only while visible. Same for reel and marquee updates. |
| Frame budget | Transform + path `d` attribute only; no layout reads inside the loop | Cache widths on resize. `getBoundingClientRect` per frame kills the effect it serves. |

## Build recipe

Three pieces sharing one velocity tracker: the lagging card reel, the
velocity marquee, and the jelly ribbon. Each piece works alone; together
they read as one material.

```html
<section class="reel-wrap" aria-label="Featured products">
  <div class="reel" id="reel">
    <article class="reel-card"><h3>Card one</h3><p>…</p></article>
    <article class="reel-card"><h3>Card two</h3><p>…</p></article>
    <article class="reel-card"><h3>Card three</h3><p>…</p></article>
    <article class="reel-card"><h3>Card four</h3><p>…</p></article>
  </div>
</section>

<div class="offers" aria-hidden="true">
  <div class="offers-track" id="offersTrack">
    <span>Free delivery over a threshold · New drop Friday · </span>
    <span>Free delivery over a threshold · New drop Friday · </span>
  </div>
</div>

<svg class="ribbon" id="ribbon" viewBox="0 0 1200 160" aria-hidden="true">
  <defs><path id="ribbonPath" d="M0,80 L1200,80" fill="none"/></defs>
  <text class="ribbon-text"><textPath href="#ribbonPath" id="ribbonText"></textPath></text>
</svg>
```

```css
.reel-wrap { overflow: hidden; padding: 8vh 0; }
.reel { display: flex; gap: 24px; padding: 0 6vw; will-change: transform; }
.reel-card {
  flex: 0 0 min(340px, 78vw); aspect-ratio: 4 / 5; border-radius: 20px;
  padding: 24px; background: #141414; color: #f4f1ea;
  transform-origin: 50% 85%; /* tilt pivots low, like a card swinging */
  will-change: transform;
}
.offers { overflow: hidden; padding: 14px 0; }
.offers-track {
  display: flex; white-space: nowrap; width: max-content;
  font: 700 clamp(18px, 3vw, 30px)/1.1 system-ui, sans-serif;
  will-change: transform;
}
.ribbon { display: block; width: 100%; height: auto; }
.ribbon-text {
  font: 800 clamp(28px, 5vw, 54px)/1 system-ui, sans-serif;
  letter-spacing: 0.02em; fill: currentColor;
}
```

```js
// VELOCITY JELLY RIBBON — one velocity signal, three responders.
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

// --- Shared velocity tracker -------------------------------------------------
let lastY = window.scrollY, velocity = 0;
function sampleVelocity() {
  const y = window.scrollY;
  const raw = y - lastY;
  lastY = y;
  velocity += (raw - velocity) * 0.12;   // smooth the signal
  velocity *= 0.92;                       // decay so lean settles after a fling
  return velocity;
}

// --- 1. Card reel: wobble/tilt = (target − x) × factor ----------------------
const reel = document.getElementById('reel');
const cards = [...reel.children];
let reelX = 0, reelTarget = 0, reelTravel = 0;
function measureReel() {
  reelTravel = Math.max(0, reel.scrollWidth - window.innerWidth);
}
function reelTargetFromScroll() {
  // Plain vertical page: progress through the reel's section drives the reel.
  // Layered on 18-horizontal-scroll: read that track's progress instead.
  const r = reel.parentElement.getBoundingClientRect();
  const total = r.height + window.innerHeight;
  const p = clamp((window.innerHeight - r.top) / total, 0, 1);
  reelTarget = -reelTravel * p;
}
function stepReel() {
  reelTargetFromScroll();
  reelX += (reelTarget - reelX) * 0.10;
  reel.style.transform = `translate3d(${reelX.toFixed(1)}px,0,0)`;
  cards.forEach((card, i) => {
    // Per-card lag: each card chases the reel with its own delay, so the
    // tilt ripples. lag = target − current, tilt proportional to lag.
    const lag = (reelTarget - reelX) * (1 - i * 0.06);
    const tilt = clamp(lag * 0.045, -7, 7);
    card.style.transform =
      `rotate(${tilt.toFixed(2)}deg) skewX(${(tilt * 0.4).toFixed(2)}deg)`;
  });
}

// --- 2. Offers marquee: speed follows velocity, lean capped ~16° -------------
const offersTrack = document.getElementById('offersTrack');
let offersX = 0, offersHalf = 0;
function measureOffers() { offersHalf = offersTrack.scrollWidth / 2; }
function stepOffers(dt, v) {
  const speed = 55 + clamp(v, -60, 60) * 6;      // px/s, hurries with scroll
  offersX -= speed * dt;
  if (offersHalf > 0) offersX = ((offersX % offersHalf) + offersHalf) % offersHalf - offersHalf;
  const lean = clamp(v * 0.28, -16, 16);          // the ~16° cap
  offersTrack.style.transform =
    `translate3d(${offersX.toFixed(1)}px,0,0) skewX(${lean.toFixed(2)}deg)`;
}

// --- 3. Jelly ribbon: point chain, sine sway, text on path, pointer pull -----
const ribbonSvg = document.getElementById('ribbon');
const ribbonPath = document.getElementById('ribbonPath');
const ribbonText = document.getElementById('ribbonText');
ribbonText.textContent = 'TASTE THE SEASON · '.repeat(6);
const RIB_W = 1200, RIB_Y = 80, N = 32;
const points = Array.from({ length: N }, (_, i) => ({
  homeX: (RIB_W / (N - 1)) * i, homeY: RIB_Y, x: 0, y: RIB_Y
}));
points.forEach((p) => { p.x = p.homeX; });
let pointer = null;
ribbonSvg.addEventListener('pointermove', (e) => {
  const r = ribbonSvg.getBoundingClientRect();
  pointer = {
    x: ((e.clientX - r.left) / r.width) * RIB_W,
    y: ((e.clientY - r.top) / r.height) * 160
  };
});
ribbonSvg.addEventListener('pointerleave', () => { pointer = null; });

function stepRibbon(t) {
  points.forEach((p, i) => {
    const swayY = p.homeY + Math.sin(t * 1.6 + i * 0.55) * 6;
    let tx = p.homeX, ty = swayY;
    if (pointer) {
      const dx = pointer.x - p.homeX, dy = pointer.y - swayY;
      const d = Math.hypot(dx, dy);
      if (d < 140 && d > 0.001) {
        const pull = Math.pow(1 - d / 140, 2) * 46; // points pulled apart
        tx += (dx / d) * pull;
        ty += (dy / d) * pull;
      }
    }
    p.x += (tx - p.x) * 0.10;   // spring home
    p.y += (ty - p.y) * 0.10;
  });
  // Smooth path through the chain (midpoint quadratic technique).
  let d = `M${points[0].x.toFixed(1)},${points[0].y.toFixed(1)}`;
  for (let i = 1; i < N - 1; i++) {
    const mx = (points[i].x + points[i + 1].x) / 2;
    const my = (points[i].y + points[i + 1].y) / 2;
    d += ` Q${points[i].x.toFixed(1)},${points[i].y.toFixed(1)} ${mx.toFixed(1)},${my.toFixed(1)}`;
  }
  d += ` L${points[N - 1].x.toFixed(1)},${points[N - 1].y.toFixed(1)}`;
  ribbonPath.setAttribute('d', d);
}

// --- One loop, gated by visibility -------------------------------------------
let running = false, lastT = 0;
function loop(now) {
  if (!running) return;
  const dt = Math.min(0.05, (now - lastT) / 1000 || 0.016);
  lastT = now;
  const v = sampleVelocity();
  stepReel();
  stepOffers(dt, v);
  stepRibbon(now / 1000);
  requestAnimationFrame(loop);
}
function setRunning(on) {
  if (on === running) return;
  running = on;
  if (running) { lastT = performance.now(); requestAnimationFrame(loop); }
}
if (!reduced) {
  measureReel(); measureOffers();
  window.addEventListener('resize', () => { measureReel(); measureOffers(); });
  // Runs only on screen: observe the three responders' common ancestor,
  // or observe each and OR the results for spread-out placement.
  const io = new IntersectionObserver(
    (entries) => setRunning(entries.some((e) => e.isIntersecting)),
    { threshold: 0.05 }
  );
  io.observe(reel.parentElement);
  io.observe(offersTrack.parentElement);
  io.observe(ribbonSvg);
}
```

Notes on the recipe:

- **Layering on 18-horizontal-scroll:** keep that skill's pinned track and
  its progress value; feed the same progress into `reelTarget` instead of
  `reelTargetFromScroll()`. The lag/tilt math is unchanged — this skill
  owns the response, the sibling owns the journey.
- **General marquee lean:** any existing marquee can take the lean alone —
  `skewX(clamp(v × 0.28, −cap, cap))` with cap 8–12° for longer text, 16°
  only for short offers. Don't also change its speed unless it is meant to
  feel physical; lean-only is the quieter option.
- **Direction sign:** scrolling down hurrying the band forward is the
  common choice; reversing on scroll-up (as coded, via signed `v`) makes
  the band feel dragged by the page. Pick one behaviour per site.
- **Ribbon text length:** repeat the string until the path is covered at
  maximum stretch (points pulled 46px apart adds real length). Test by
  dragging the pointer along the whole ribbon — a gap at the end is the
  tell.
- The reel cards above tilt around a low pivot (`transform-origin: 50%
  85%`). Centre pivot reads as spinning; low pivot reads as swinging.

## Mobile / touch replacement

- Touch scroll produces larger, spikier velocity. Keep the same smoothing
  (0.12) and decay (0.92), but halve the tilt factor (0.045 → 0.022) and
  cap marquee lean at **10°** under `(pointer: coarse)` so flings don't
  shear text.
- The ribbon has no hover on touch: pointer pull still works during a
  drag across it (`pointermove` fires), but never require it. The sine
  sway alone must carry the effect on phones, and `touch-action: pan-y`
  on the SVG keeps vertical scrolling unblocked.
- Cards at `78vw` show a peek of the next card — keep that peek; it is the
  affordance that the reel moves. Wobble must never push a card's text
  outside the viewport edge.
- If the reel is the only way to reach products on mobile, add native
  horizontal swipe (`overflow-x: auto` with snap) and drop the
  scroll-driven target there. Velocity tilt can still layer on the swipe's
  own scrollLeft delta.

## Accessibility

- **`prefers-reduced-motion: reduce` is mandatory and total:** no lean, no
  wobble, no sway, no velocity speed-up. The recipe does not start the
  loop at all; the reel rests at its first cards (make the rest state
  scrollable or fully visible), the marquee is static text, the ribbon is
  a straight line of text. Nothing moves on its own.
- Marquee and ribbon are decorative duplicates: `aria-hidden="true"`, and
  the same offers must exist once as real, static text elsewhere on the
  page. Never let a screen reader chase a moving band.
- Reel cards are real content: headings, links and focus order must work
  with the transform at rest. Tilt is visual only — it must never be the
  sole indicator of selection or state.
- Leaning text is a vestibular and legibility risk at the cap. 16° is a
  ceiling for short, large, bold offers only; body-size text stays ≤8°.

## Performance

- One rAF loop, transform-and-attribute writes only. The expensive mistake
  is measuring layout inside the loop — all widths are cached on resize.
- Visibility gating is not optional: three responders idling off screen
  still burn battery on every scroll frame. IntersectionObserver stops
  the loop entirely; restart cost is one frame.
- `will-change: transform` on the reel, cards and marquee track only —
  promoting every element on the page costs more memory than it saves.
- The ribbon rewrites one path `d` per frame (32 points). That is cheap;
  doubling points for smoothness is not where frames go — text-on-path
  layout is. Keep the string short and the font weight single.

## Do / Don't

- ✅ Do derive every tilt from lag — `(target − x) × factor` — so motion
  self-corrects to stillness at rest.
- ✅ Do share one smoothed, decaying velocity signal across reel, marquee
  and ribbon so the page agrees with itself.
- ✅ Do cap lean (~16° offers, less for longer text) and gate all loops
  on visibility.
- ✅ Do layer on 18-horizontal-scroll for the pinned journey instead of
  rebuilding a track here.
- ❌ Don't measure scroll separately per component; unsynchronised signals
  make elements lean against each other.
- ❌ Don't let lean persist after scrolling stops — missing decay is the
  most common tell of a cheap implementation.
- ❌ Don't pull ribbon points with a hard radius cutoff; the squared
  falloff is what makes it jelly instead of a dent.
- ❌ Don't put prices, legal text or the only copy of an offer in a
  leaning, moving band.

## Combination notes

- **3d-product-site-playbook** (router): pick this skill when the page
  already has its 3D chapter and needs physical connective tissue between
  chapters, or when the product story is told by cards and offers rather
  than a model.
- **18-horizontal-scroll**: the natural partner — it owns the pinned
  track, section length and end states; this skill owns velocity response
  and the ribbon. Layer, don't duplicate.
- **exploded-view-scroll**: velocity lean on its chapter captions can
  work, but keep the product and labels dead steady — precision is that
  skill's whole point.
- **seat-picker-3d**: do not lean seat maps, prices or the booking flow.
  At most, the marketing hero above the picker may use the marquee.
- Clashes with heavy ambient systems (scroll-driven-3d particles, fluid
  sim): pick one source of page-wide motion. Velocity physicality plus a
  particle field is two weathers at once.

## Source note

Mechanisms inspired by the public showcase repositories of alagappan567
(@genz.webdeveloper) — velocity-reactive offers bands, lagging card reels
and text ribbons observed as behaviours. The source repositories are
private; no code or text was copied. This skill is an original
implementation written from the observed mechanisms, with no brand
defaults.
