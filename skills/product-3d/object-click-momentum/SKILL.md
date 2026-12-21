---
name: object-click-momentum
description: "Build an object click momentum toy \u2014 one hero object on a visible tether you grab, throw, and watch get yanked home with elastic recoil and overshoot. Use for a playable hero/mascot moment that manufactures dwell time. One object, one anchor, one stage; hand-rolled spring + Verlet rope; reduced motion = static composed pose with no recoil oscillation and no idle bob."
---

# Object Click Momentum

You throw the astronaut, and the tether yanks him back. A spring is a second-order system: force grows with extension, so the further you throw, the harder the yank — the body overshoots home and oscillates with decaying amplitude until it finds equilibrium. That stored-and-returned energy is the whole effect, and the guarantee is the emotional point: the tether always wins, he always comes home.

This skill is one effect only. For a full page, combine it with at most 3–4 other effects from the pack (one hero effect maximum); this is a supporting hero toy, so keep the rest of the viewport quiet.

## When to use

- A playable hero toy / brand mascot moment: one character, product, or logo object on a stage (hero band or full viewport).
- Pages that want dwell time and screenshots without carrying essential content in the toy.
- Zero-gravity metaphors (space, underwater, floating product) — the most forgiving physics: no floor, no stacking, slow drift.

## When NOT to use

- Essential content or navigation inside the object — it tumbles; nothing on it may need reading or clicking precisely.
- A board of many throwable items that land scattered: that is draggable-stickers (see Combination notes).
- Dense layouts where the throw radius overlaps copy or CTAs — keep copy out of the radius.
- Reduced motion users get no autonomous physics at all (see Accessibility); if the static pose doesn't look finished, fix the composition first.

## Reference examples (researched 2026-12-11)

The SmartDuke "Drift" demo is not directly linked and its internals were not observed; these are equivalent real implementations.

- **Physics-based document wall (Matter.js)** — closest mechanic equivalent: DOM cards each tethered to a home anchor by a zero-length spring constraint (`stiffness: 0.1, damping: 0.05, length: 0`), zero-gravity world (`frictionAir 0.05`): https://deepwiki.com/inventcures/fda_crl_analysis/4.7.2-physics-based-document-wall
- **Bits Lab — GravityBox** (opened in full; the production-hygiene template: grab spring `0.08/0.08` at the exact grab point so off-centre grabs torque, sleep/settle loop-stop, off-screen pause, reduced-motion gate, DOM bodies in reading order): https://bits-lab.vercel.app/playful/gravity-box
- **Verlet rope family** — Greathouse Games mechanics lab (22 segments, 10 iterations, fixed step 1/120s, drag ×0.995) https://www.greathousegames.com/game-mechanics · WebDevPuneet Canvas Rope https://webdevpuneet.com/ui-snippets/canvas-rope-physics/ · Aduok Letter Strings (reduced-motion freeze into a readable static pose) https://www.aduok.in/blog/how-to-build-letter-strings

## Design tokens

| Token | Value | Notes |
|---|---|---|
| World | **Zero gravity**; `frictionAir` **0.01–0.05** | Document wall 0.05, Bits Lab 0.012. Enough drag to settle, little enough that a hard throw crosses the stage. |
| Tether spring (hand-rolled, primary) | Hooke `a = (-k·x − c·v)/m`, **k 40–180 /s²**, damping ratio **ζ ≈ 0.1–0.25**, semi-implicit Euler, fixed dt | Underdamped on purpose — overshoot is the effect. Published tuning: stiffness 180 / damping 12 / mass 1. |
| Tether rest length | **> 0 — a slack radius** | Free drift inside the radius, elastic yank only when the line goes taut. That taut moment is the money shot; zero-length pulls to the exact home point. |
| Tether (Matter variant) | Constraint to home anchor, stiffness **0.02–0.1**, damping **0.03–0.08** | Wall's 0.1/0.05 is the tight end; an astronaut wants the loose end. |
| Grab spring | Stiffness **0.06–0.16**, damping **0.05–0.08**, attached **at the grab point** | Bits Lab 0.08/0.08, falling tags 0.16, Sweet Tape 0.06/0.08. Off-centre grab → torque/tumble, not just translation. Body lags and stretches behind the pointer. |
| Visible rope | **12–24 Verlet points**, **3–6 iterations** (elastic cord) to 10 (near-rigid cable), drag **×0.995**, step **1/120s** | 1 iteration = stretchy/rubbery, ~10 = stiff. A straight spring line reads as a UI connector; a sagging swinging rope reads as a tether. |
| Throw capture | Release velocity from **last 50–100ms** of pointer; cap **~1500–2500px/s** | Cap so he can't be fired off-stage faster than the tether can answer. |
| Settle target | **2–4 visible overshoots, rest in 1.5–2.5s**; sleep when speed < 0.05 sustained → stop rAF | Bits Lab settle rule. The loop stops entirely until touched. |
| Click vs drag | **6px threshold** | Below it: click impulse (or link activation). Above: drag-throw. Cursor `grab`/`grabbing`. |
| Bounds | Thick invisible walls (**≥120px**, Bits Lab uses 200px) as safety net only | Anti-tunnelling. Ideally rarely touched — the tether, not the wall, stops him. |
| Attach point | Backpack, **not centre of mass**; cap angular velocity; slow self-righting torque | Recoil produces a readable swing; ending upside-down forever reads as a bug, gentle righting reads as character. |
| Colour | Near-black ground, **one accent** shared by suit stripe / tether / anchor glow; tether 1.5–2.5px, slack = dim, taut = bright | Tension feedback teaches the mechanic without words. Stars/dust near-static. |
| Copy | One headline + one instruction line ("Throw him. The tether always wins.") | HUD micro-labels (tension %) only if derived from real sim state — never fake numbers. |

## Build recipe

Three coupled parts: the body (position, velocity, angle), the tether (spring force for recoil + Verlet rope for looks), the throw (pointer velocity becomes body velocity). Hand-rolled is primary — ~100 lines, dependency-free; Matter.js (~90KB class) only if you need collisions/multiple bodies. Replace the SVG mascot with your object; keep a bold silhouette, no fine detail, legible while tumbling.

```html
<section class="drift" id="drift">
  <canvas class="drift-rope" aria-hidden="true"></canvas>
  <div class="drift-anchor" aria-hidden="true"></div>
  <div class="drift-body" role="img" aria-label="Astronaut mascot on a tether — drag and throw him">
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="38" r="24" fill="#f4f2ed"/>
      <rect x="34" y="30" width="32" height="20" rx="10" fill="#16232e"/>
      <rect x="36" y="62" width="28" height="26" rx="9" fill="#f4f2ed"/>
      <rect x="36" y="72" width="28" height="6" fill="#ffb454"/>
    </svg>
  </div>
  <p class="drift-hint">Throw him. The tether always wins.</p>
</section>
```

```css
.drift { position: relative; height: min(88vh, 720px); overflow: hidden;
  background: #070b12; color: #f4f2ed; }
.drift-rope { position: absolute; inset: 0; width: 100%; height: 100%; }
.drift-anchor { position: absolute; width: 14px; height: 14px; border-radius: 50%;
  background: #ffb454; box-shadow: 0 0 18px #ffb454; transform: translate(-50%, -50%); }
.drift-body { position: absolute; width: 120px; height: 120px; left: 0; top: 0;
  cursor: grab; touch-action: none; will-change: transform; user-select: none; }
.drift-body:active { cursor: grabbing; }
.drift-hint { position: absolute; left: 6vw; bottom: 6vh; font: 500 14px/1.4 monospace;
  letter-spacing: .06em; pointer-events: none; }
@media (prefers-reduced-motion: reduce) { .drift-body { cursor: default; } }
```

```js
const stage = document.querySelector('.drift');
const bodyEl = stage.querySelector('.drift-body');
const anchorEl = stage.querySelector('.drift-anchor');
const canvas = stage.querySelector('.drift-rope');
const ctx = canvas.getContext('2d');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let W = 0, H = 0, anchor = { x: 0, y: 0 }, rest = 160; // slack radius, scaled on resize
const body = { x: 0, y: 0, vx: 0, vy: 0, angle: 0, av: 0 };
const K = 70, ZETA = 0.16, C = 2 * ZETA * Math.sqrt(K); // tether spring, underdamped
const GRAB_K = 160;                                      // grab spring (per-second units)
let dragging = false, grabDX = 0, grabDY = 0, pointer = { x: 0, y: 0 };
let samples = [], raf = 0, touched = false, idleT = 0;

// Verlet rope: points with implied velocity, distance constraints solved iteratively.
const N = 16, rope = Array.from({ length: N }, () => ({ x: 0, y: 0, px: 0, py: 0 }));
function layout() {
  W = stage.clientWidth; H = stage.clientHeight;
  canvas.width = W; canvas.height = H;
  anchor = { x: W * 0.28, y: H * 0.42 };
  rest = Math.min(220, W * 0.22);
  anchorEl.style.left = anchor.x + 'px'; anchorEl.style.top = anchor.y + 'px';
  if (!touched) { body.x = anchor.x + rest * 0.75; body.y = anchor.y + 30; }
  rope.forEach((p, i) => { const t = i / (N - 1);
    p.x = p.px = anchor.x + (body.x - anchor.x) * t;
    p.y = p.py = anchor.y + (body.y - anchor.y) * t + Math.sin(t * Math.PI) * 26; });
  draw();
}
function step(dt) {
  // Tether: spring force only beyond the slack radius (the taut-moment yank).
  const dx = body.x - anchor.x, dy = body.y - anchor.y;
  const dist = Math.hypot(dx, dy) || 0.001;
  if (dist > rest) {
    const ext = dist - rest, ux = dx / dist, uy = dy / dist;
    body.vx += (-K * ext * ux - C * body.vx) * dt;
    body.vy += (-K * ext * uy - C * body.vy) * dt;
  }
  if (dragging) { // grab spring at the grab point: lag + stretch behind the pointer
    body.vx += GRAB_K * (pointer.x - grabDX - body.x) * dt;
    body.vy += GRAB_K * (pointer.y - grabDY - body.y) * dt;
    body.av += ((pointer.x - body.x) * 0.0006 - body.av * 2) * dt; // off-centre torque
  } else if (!touched && !reduced) { // gentle idle bob until first touch
    idleT += dt;
    body.vy += Math.sin(idleT * 1.4) * 14 * dt;
  }
  const drag = Math.exp(-0.55 * dt); // space drag (frictionAir band)
  body.vx *= drag; body.vy *= drag;
  body.x += body.vx * dt; body.y += body.vy * dt;
  body.av += (-body.angle * 6 - body.av * 2.2) * dt; // slow self-righting
  body.angle += body.av * dt;
  // Safety bounds only — the tether should be what stops him.
  body.x = Math.max(70, Math.min(W - 70, body.x));
  body.y = Math.max(70, Math.min(H - 70, body.y));
  // Rope: integrate, pin ends, solve constraints (4 iterations = elastic cord).
  const seg = (rest * 1.15) / (N - 1);
  for (let i = 1; i < N - 1; i++) { const p = rope[i];
    const vx = (p.x - p.px) * 0.995, vy = (p.y - p.py) * 0.995;
    p.px = p.x; p.py = p.y; p.x += vx; p.y += vy; }
  rope[0].x = anchor.x; rope[0].y = anchor.y;
  rope[N - 1].x = body.x; rope[N - 1].y = body.y - 34; // backpack attach point
  for (let it = 0; it < 4; it++) for (let i = 0; i < N - 1; i++) {
    const a = rope[i], b = rope[i + 1];
    let ddx = b.x - a.x, ddy = b.y - a.y;
    const d = Math.hypot(ddx, ddy) || 0.001, diff = (d - seg) / d;
    const wa = i === 0 ? 0 : 0.5, wb = i + 1 === N - 1 ? 0 : 0.5;
    a.x += ddx * diff * wa * 2 * 0.5; a.y += ddy * diff * wa * 2 * 0.5;
    b.x -= ddx * diff * wb * 2 * 0.5; b.y -= ddy * diff * wb * 2 * 0.5;
  }
}
function draw() {
  bodyEl.style.transform =
    `translate(${body.x - 60}px, ${body.y - 60}px) rotate(${body.angle}rad)`;
  const taut = Math.hypot(body.x - anchor.x, body.y - anchor.y) > rest;
  ctx.clearRect(0, 0, W, H);
  ctx.beginPath(); ctx.moveTo(rope[0].x, rope[0].y);
  for (let i = 1; i < N; i++) ctx.lineTo(rope[i].x, rope[i].y);
  ctx.strokeStyle = taut ? '#ffb454' : 'rgba(255,180,84,.45)';
  ctx.lineWidth = taut ? 2.5 : 1.5; ctx.stroke();
}
let last = 0, acc = 0;
function loop(now) {
  raf = requestAnimationFrame(loop);
  const frame = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
  acc += frame;
  while (acc >= 1 / 120) { step(1 / 120); acc -= 1 / 120; } // fixed timestep
  draw();
  const speed = Math.hypot(body.vx, body.vy);
  if (touched && !dragging && speed < 4 && Math.abs(body.av) < 0.02) {
    cancelAnimationFrame(raf); raf = 0; // settled: sleep until touched again
  }
}
function wake() { if (!raf && !reduced) { last = performance.now(); raf = requestAnimationFrame(loop); } }

bodyEl.addEventListener('pointerdown', (e) => {
  if (reduced) return;
  bodyEl.setPointerCapture(e.pointerId);
  dragging = true; touched = true;
  const r = stage.getBoundingClientRect();
  pointer = { x: e.clientX - r.left, y: e.clientY - r.top };
  grabDX = pointer.x - body.x; grabDY = pointer.y - body.y;
  samples = [{ ...pointer, t: performance.now() }];
  wake();
});
bodyEl.addEventListener('pointermove', (e) => {
  if (!dragging) return;
  const r = stage.getBoundingClientRect();
  pointer = { x: e.clientX - r.left, y: e.clientY - r.top };
  samples.push({ ...pointer, t: performance.now() });
  samples = samples.filter((s) => performance.now() - s.t < 100);
});
bodyEl.addEventListener('pointerup', (e) => {
  if (!dragging) return;
  dragging = false;
  const first = samples[0], lastS = samples[samples.length - 1];
  const moved = Math.hypot(lastS.x - first.x, lastS.y - first.y);
  if (moved < 6) { // click impulse: shove away from the click point
    body.vx += (body.x - pointer.x) * 6; body.vy += (body.y - pointer.y) * 6 - 160;
  } else {         // throw: release velocity from the last 50–100ms, capped
    const dt = Math.max(16, lastS.t - first.t) / 1000;
    let vx = (lastS.x - first.x) / dt, vy = (lastS.y - first.y) / dt;
    const sp = Math.hypot(vx, vy), cap = 2000;
    if (sp > cap) { vx *= cap / sp; vy *= cap / sp; }
    body.vx = vx; body.vy = vy;
  }
  wake();
});
layout(); window.addEventListener('resize', layout);
if (!reduced) wake(); // idle bob; reduced motion stays a static composed pose
new IntersectionObserver(([e]) => {
  if (!e.isIntersecting && raf) { cancelAnimationFrame(raf); raf = 0; }
  else if (e.isIntersecting) wake();
}).observe(stage);
```

Notes on the recipe:

- **Matter.js variant:** zero-gravity world, body + `Constraint` to the home anchor (stiffness 0.02–0.1, damping 0.03–0.08, rest length = slack radius), grab via constraint at the grab point (0.06–0.16 / 0.05–0.08). Remove Matter.Mouse's wheel handlers or page scroll dies — a documented trap. Choose Matter only for collisions or multiple bodies.
- **Click-impulse variant:** the recipe already contains it (sub-6px press). On small stages it can be the primary input if drag fights scroll.
- **Stability:** high stiffness + variable dt = explosions. Fixed 1/120s substeps with an accumulator keep slow frames from changing the physics.
- **Discoverability:** idle bob + slack tether + grab cursor + one instruction line. The first throw must succeed spectacularly — generous grab area, forgiving tether — or there is no second.

## Mobile / touch replacement

- Pointer Events unify mouse/touch/pen; `touch-action: none` on the **object only**, never the stage — vertical page scroll starting on the stage background must work.
- Enlarge the effective grab area for thumbs (padding/hit-area larger than the artwork); shrink stage height and scale rest length with stage width so throws still have room.
- If drag conflicts with scroll on a small stage, fall back to click/tap impulse as the primary input.

## Accessibility

- `prefers-reduced-motion: reduce` = **no autonomous physics**: static composed pose, tether slack curve drawn once, idle bob off, no recoil oscillation on release. The oscillation is exactly the motion being opted out of. If dragging is kept at all, it is 1:1 user-driven with place-and-stay or a gentle fade home.
- The toy is decorative: not a focus trap, not a required control; any CTA near it is reachable without playing. Give the object an accessible label; keep instruction copy as real text.

## Performance

- One body + one rope is nearly free; the cost is discipline: settle detection stops rAF entirely at rest, pause off-screen and on tab blur, fixed-timestep accumulator.
- DOM transform writes only (`translate/rotate`), `will-change: transform` on the object; rope on one canvas (or one SVG path rebuilt per frame, ≤24 points is cheap).
- Zero dependencies hand-rolled vs ~90KB-class Matter.js for one toy — hand-rolled is primary here (contrast draggable-stickers, where the plugin is the point).

## Do / Don't

- ✅ Do tune for 2–4 overshoots settling in 1.5–2.5s, and test the hardest possible throw.
- ✅ Do attach the tether off-centre (backpack) and let tension brighten the rope.
- ✅ Do design the resting composition to look finished before anyone touches it.
- ❌ Don't use a zero-length tether by default — no slack, no taut-moment yank.
- ❌ Don't let walls do the stopping, and don't cap the throw so low it feels dead.
- ❌ Don't hijack page scroll (wheel handlers, stage-wide `touch-action: none`).
- ❌ Don't fake HUD numbers; derive tension/velocity from real sim state or omit them.

## Combination notes

- **Router rule:** *throw it and it lands where it lands = draggable-stickers; throw it and something yanks it home = object-click-momentum.* Stickers is a solved-endpoint glide with no home and no restoring force; this is a simulated spring system that must overshoot. Opposite UX contracts — never both in one viewport.
- Pairs well with: text-scramble headline above the stage, mask-reveal sections below, one magnetic CTA outside the throw radius.
- Clashes with: fluid-sim / image-trail in the same viewport (competing pointer toys), anything else moving in the stage.

## What changed from the original reel claim

The reel's framing — "physics-based click interaction with momentum and elastic recoil, not a simple drag" — survives research intact; it is precisely what separates this from a drag glide. What research adds: the Drift demo's internals were never observed, so the engine choice is argued, not assumed — hand-rolled spring + Verlet rope primary (~100 lines), Matter.js as the collisions variant, with grab/tether numbers clustered from shipped references (grab 0.06–0.16, tether 0.02–0.1 in Matter units). The slack rest length, settle-and-sleep loop, 6px click/drag split, and the reduced-motion static pose are production requirements the reel never shows.
