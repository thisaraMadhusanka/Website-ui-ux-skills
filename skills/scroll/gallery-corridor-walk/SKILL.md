---
name: gallery-corridor-walk
description: "Build a scroll-driven walk through a 3D corridor or gallery \u2014 scrolling walks the visitor along a centre-line path (heading function integrated in small steps into a position table), walls/photos/plinth items placed by (s, side) with bend stretch factor and facing inward, items turning toward the visitor capped ~60 degrees, precomputed gaze from a bell weight ~3m ahead times importance, Gaussian-blurred into turn/nod/side lists, critically-damped spring on walked distance with speed cap, eye height 1.62m, lean into bends, cursor look-around, room plates with click-to-scroll by distance, half-resolution floor reflection. Leaning-doors variant noted. Distinct from 3d-page-flythrough (authored camera route) and endless-panels (recycling pool)."
---

# Gallery Corridor Walk

Scrolling is walking. The visitor does not fly a camera route and does not watch panels recycle past — they stroll a
bent corridor at eye height, past walls hung with work and plinths standing in the room, and the room politely notices
them: pieces turn a little toward the passer-by, the head turns toward whatever matters next, and the body leans
almost imperceptibly into each bend. Everything is placed by one coordinate — distance along the centre line, `s` — so
the whole building is a function of how far you have walked.

That single-coordinate discipline is the skill. Define a heading function, integrate it into a position table once,
place every wall segment, photograph, plinth and door by `(s, side)`, precompute where the visitor will look, and
drive walked distance with a spring. The corridor can bend left, right, open into rooms and narrow again, and none of
the placement code changes.

This is one effect, and a heavy one: it is the page's hero and its spatial metaphor. Combine with at most 2–3 light
DOM effects from the packs.

## When to use
- A gallery, exhibition, showroom, hotel, studio or product line that is genuinely a sequence of rooms or bays — 6 to
  20 featured pieces.
- Portfolios and case-study indexes where "walk past the work" beats a grid and each piece deserves a moment of facing
  the visitor.
- Pages where a flat list/grid fallback can carry the same content for reduced-motion, no-WebGL and search — the walk
  is presentation, not access.

## When NOT to use
- Content people compare side by side, filter, or jump around in. A corridor enforces sequence and hides everything
  not near the visitor.
- Fewer than ~6 pieces (a corridor with three pictures is a hallway to nowhere) or more than ~20 (the walk becomes a
  commute).
- When text must be read at length inside the scene. Captions yes, essays no — put long copy in flat sections
  before/after, or behind a click.
- If you cannot ship the flat fallback. A corridor that fails to load must still leave a complete, navigable page.

## How this differs from its neighbours
- **`3d-page-flythrough`** flies an authored camera route through a scene — the path is a cinematography decision,
  often with roll, dives and reveals. Here the path is a floor plan: constant eye height, walking pace, head turns.
  Flythrough is a film; corridor walk is a visit.
- **`endless-panels`** recycles a small pool of panels forever — no fixed building, no rooms, no end. Here the
  corridor is finite, authored and mappable: room plates name where you are, and clicking one walks you there. If the
  content has no end, it is panels, not a corridor.

## Design tokens
| Token | Value | Notes |
|---|---|---|
| Path definition | Heading function `heading(s)` (radians vs metres), integrated in **0.1m steps** into a position table | Table stores `{x, z, heading}` per step; everything else interpolates it. Integrate once at build/load, never per frame. |
| Placement | Every item addressed by **`(s, side)`**: distance along centre line + lateral offset | Walls at `side = ±halfWidth`, photos hung on walls, plinths at `side = ±(halfWidth - 0.9)`. |
| Bend stretch | Outer wall segments scaled by **`1 + side * curvature`** (inner wall compresses, outer stretches) | Without it, bends gap on the outside and overlap on the inside. Curvature = d(heading)/ds. |
| Corridor width | **3.6–5m**; ceiling 3–3.6m | Narrower feels like a service corridor; wider loses the "pieces notice you" intimacy. |
| Eye height | **1.62m**, constant | Average standing eye height. Bobbing is a game tell — at most ±0.01m, better none. |
| Walk mapping | Scroll progress → target distance `sTarget` over total path length; section height ≈ **`length * 55vh` per metre** capped sensibly | ~14m corridor ≈ 770vh is too much; tune so a full walk is 6–10 viewport scrolls. |
| Spring | **Critically-damped spring** on walked distance, stiffness ≈ 28, damping `2*sqrt(stiffness)` | No overshoot, no oscillation. The visitor glides to a stop like a person, not a camera dolly. |
| Speed cap | **1.6 m/s** maximum walked speed regardless of scroll violence | Fast flicks queue distance; the spring + cap turn them into a brisk walk, never a teleport. |
| Item facing | Wall pieces face inward (normal toward centre line); plinth items **turn toward visitor, capped ~60°** | Cap is the politeness: pieces acknowledge you, they do not track you like turrets. |
| Gaze precompute | For each sample `s`, weight = **bell centred ~3m ahead × item importance**, summed over nearby items | Bell σ ≈ 1.2m. Importance is authored per piece (hero piece 1.0, filler 0.2). |
| Gaze smoothing | **Gaussian blur** (σ ≈ 0.8m) over the turn/nod/side sample lists | Raw gaze snaps between pieces; blurred gaze drifts like attention. Precompute, then just sample. |
| Head turn / nod | Turn ≤ **±38°**, nod −6°…+10°, side-step (lateral drift toward interest) ≤ **0.35m** | Beyond these the neck feels broken. Side drift sells "stepping closer". |
| Lean into bends | Camera roll = `curvature * speed * 0.6`, capped **±2.5°** | Felt, not seen. If a visitor can point at it, halve it. |
| Cursor look-around | Pointer offset adds **±14° yaw, ±7° pitch**, lerped at 0.06/frame, recentres on leave | Precise pointers only. The head still belongs to the walk; cursor is a glance. |
| Room plates | One plate per room/bay at its `s`; click **scrolls to that distance** | Plates are DOM buttons over the canvas; active plate follows walked distance. |
| Floor reflection | Mirrored render at **half resolution**, blurred/dimmed by floor material | Full-res reflection doubles the scene cost for a floor. Half-res + roughness hides everything. |
| Variant: leaning doors | Doors along the corridor lean/ajar by proximity — angle peaks as you pass | Same `(s, side)` placement; door pivot at hinge, angle = bell(s − doorS) × 24°. |

## Build recipe
Three.js scene, path table, `(s, side)` placement, precomputed gaze, spring walk. Textures are the artwork; keep
geometry to boxes and planes.

```html
<section class="walk-section" id="gallery">
  <div class="walk-stage">
    <canvas id="walk-canvas" aria-hidden="true"></canvas>
    <nav class="room-plates" aria-label="Rooms"><!-- buttons injected --></nav>
    <p class="walk-hint">Scroll to walk the gallery</p>
  </div>
</section>
<!-- Flat fallback / full content list follows in normal flow. -->
```

```css
.walk-section { position: relative; } /* height set by JS from path length */
.walk-stage { position: sticky; top: 0; height: 100svh; overflow: hidden; }
#walk-canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.room-plates { position: absolute; left: 20px; bottom: 20px; display: flex; gap: 8px; z-index: 2; }
.room-plates button[aria-current="true"] { font-weight: 700; text-decoration: underline; }
.walk-hint { position: absolute; right: 20px; bottom: 20px; z-index: 2; }
```

```js
// GALLERY CORRIDOR WALK — scroll walks a bent corridor at eye height.
import * as THREE from 'three';
const EYE = 1.62, STEP = 0.1, MAX_SPEED = 1.6;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
// 1. Heading function -> position table (integrated once, in small steps).
//    Author the floor plan as curvature over distance: straight, bend, room...
const LENGTH = 42; // metres of corridor
function curvature(s) {
  if (s < 10) return 0;                    // entry straight
  if (s < 16) return 0.11;                 // gentle left bend
  if (s < 26) return 0;                    // main room
  if (s < 31) return -0.14;                // right bend
  return 0;                                // final bay
}
const table = [];
{
  let x = 0, z = 0, heading = 0;
  for (let s = 0; s <= LENGTH; s += STEP) {
    table.push({ s, x, z, heading, curve: curvature(s) });
    heading += curvature(s) * STEP;
    x += Math.sin(heading) * STEP;
    z -= Math.cos(heading) * STEP;
  }
}
function at(s) { // interpolate the table at any distance
  const i = Math.min(table.length - 2, Math.max(0, Math.floor(s / STEP)));
  const f = Math.min(1, Math.max(0, s / STEP - i));
  const a = table[i], b = table[i + 1];
  return {
    x: a.x + (b.x - a.x) * f, z: a.z + (b.z - a.z) * f,
    heading: a.heading + (b.heading - a.heading) * f, curve: a.curve
  };
}
function place(obj, s, side) { // (s, side) -> world transform, facing inward
  const p = at(s);
  const rx = Math.cos(p.heading), rz = Math.sin(p.heading); // right vector
  obj.position.set(p.x + rx * side, obj.position.y, p.z + rz * side);
  obj.rotation.y = p.heading + (side > 0 ? -Math.PI / 2 : Math.PI / 2);
  return p;
}
// 2. Scene, walls with bend stretch, pieces on plinths.
const canvas = document.getElementById('walk-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x14120f);
const camera = new THREE.PerspectiveCamera(58, 1, 0.1, 80);
scene.add(new THREE.HemisphereLight(0xfff4e0, 0x2a241c, 1.1));
const HALF_W = 2.2;
const wallMat = new THREE.MeshStandardMaterial({ color: 0xe8e0d0, roughness: 0.95 });
for (let s = 0.5; s < LENGTH; s += 1) {
  for (const side of [-HALF_W, HALF_W]) {
    const seg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3.3, 1), wallMat);
    seg.position.y = 1.65;
    const p = place(seg, s, side);
    seg.scale.z = 1 + side * p.curve; // bend stretch: outer wall longer
    scene.add(seg);
  }
}
// Pieces: authored list — distance, side, importance, height on plinth/wall.
const pieces = [
  { s: 6,  side: -1.5, importance: 0.7, title: 'Entry piece' },
  { s: 13, side:  1.5, importance: 1.0, title: 'Bend hero' },
  { s: 21, side: -1.5, importance: 0.9, title: 'Main room left' },
  { s: 24, side:  1.5, importance: 0.5, title: 'Main room right' },
  { s: 35, side: -1.5, importance: 0.8, title: 'Final bay' }
];
const pieceMeshes = pieces.map((piece) => {
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.05, 0.55),
    new THREE.MeshStandardMaterial({ color: 0x2b2721, roughness: 0.8 }));
  plinth.position.y = 0.525;
  place(plinth, piece.s, piece.side);
  scene.add(plinth);
  const art = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.9, 0.06),
    new THREE.MeshStandardMaterial({ color: 0xc8b28a, roughness: 0.6 }));
  art.position.y = 1.55;
  place(art, piece.s, piece.side);
  art.userData = { ...piece, baseYaw: art.rotation.y };
  scene.add(art);
  return art;
});
// Floor: dark, slightly reflective material. True mirrored reflection, if
// used, renders at HALF resolution and is dimmed/roughened — never full-res.
const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 80),
  new THREE.MeshStandardMaterial({ color: 0x1c1915, roughness: 0.35, metalness: 0.1 }));
floor.rotation.x = -Math.PI / 2;
floor.position.set(4, 0, -18);
scene.add(floor);
// 3. Precomputed gaze: bell ~3m ahead x importance, Gaussian-blurred.
function bell(d, sigma = 1.2) { return Math.exp(-(d * d) / (2 * sigma * sigma)); }
function blur(list, sigmaSamples = 8) {
  const out = new Array(list.length).fill(0);
  for (let i = 0; i < list.length; i++) {
    let sum = 0, wsum = 0;
    for (let j = -24; j <= 24; j++) {
      const k = i + j;
      if (k < 0 || k >= list.length) continue;
      const w = bell(j, sigmaSamples);
      sum += list[k] * w; wsum += w;
    }
    out[i] = sum / wsum;
  }
  return out;
}
const samples = table.length;
const gazeTurn = new Array(samples).fill(0);
const gazeSide = new Array(samples).fill(0);
for (let i = 0; i < samples; i++) {
  const s = i * STEP;
  let wsum = 0, turn = 0, side = 0;
  for (const piece of pieces) {
    const w = bell(piece.s - (s + 3)) * piece.importance; // look ~3m ahead
    wsum += w;
    turn += w * Math.sign(piece.side) * 0.5;   // radians toward the piece
    side += w * Math.sign(piece.side) * 0.3;   // drift toward it, metres
  }
  if (wsum > 0.001) { gazeTurn[i] = turn / Math.max(1, wsum); gazeSide[i] = side / Math.max(1, wsum); }
}
const turnList = blur(gazeTurn), sideList = blur(gazeSide);
const nodList = blur(gazeTurn.map((v) => Math.abs(v) * 0.12)); // slight nod to interest
function sampleGaze(list, s) {
  const i = Math.min(list.length - 1, Math.max(0, Math.round(s / STEP)));
  return list[i];
}
// 4. Scroll -> target distance; critically-damped spring walks there.
const section = document.querySelector('.walk-section');
section.style.height = `${window.innerHeight * 8}px`; // tune: 6-10 viewports
let sTarget = 0, sWalk = 0, sVel = 0;
function readScroll() {
  const rect = section.getBoundingClientRect();
  const travel = section.offsetHeight - window.innerHeight;
  const p = Math.min(1, Math.max(0, -rect.top / Math.max(1, travel)));
  sTarget = p * (LENGTH - 4); // stop before the end wall
}
addEventListener('scroll', readScroll, { passive: true });
readScroll(); sWalk = sTarget;
// Room plates: click-to-scroll by distance.
const rooms = [
  { name: 'Entry', s: 2 }, { name: 'Bend', s: 13 },
  { name: 'Main room', s: 21 }, { name: 'Final bay', s: 34 }
];
const nav = document.querySelector('.room-plates');
const plateBtns = rooms.map((room) => {
  const b = document.createElement('button');
  b.textContent = room.name;
  b.addEventListener('click', () => {
    const travel = section.offsetHeight - window.innerHeight;
    const top = section.offsetTop + travel * (room.s / (LENGTH - 4));
    scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
  });
  nav.appendChild(b);
  return b;
});
// Cursor look-around (glance), precise pointers only.
let glanceYaw = 0, glancePitch = 0, glanceTX = 0, glanceTY = 0;
if (matchMedia('(pointer: fine)').matches && !reduced) {
  addEventListener('pointermove', (e) => {
    glanceTX = (e.clientX / innerWidth - 0.5) * 2 * THREE.MathUtils.degToRad(14);
    glanceTY = (e.clientY / innerHeight - 0.5) * 2 * THREE.MathUtils.degToRad(7);
  });
}
function resize() {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();
let last = performance.now();
renderer.setAnimationLoop((now) => {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (reduced) { sWalk = sTarget; sVel = 0; }
  else {
    const stiffness = 28, damping = 2 * Math.sqrt(stiffness); // critical
    const accel = stiffness * (sTarget - sWalk) - damping * sVel;
    sVel += accel * dt;
    sVel = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, sVel)); // speed cap
    sWalk += sVel * dt;
  }
  const p = at(sWalk);
  const drift = sampleGaze(sideList, sWalk);
  const rx = Math.cos(p.heading), rz = Math.sin(p.heading);
  camera.position.set(p.x + rx * drift, EYE, p.z + rz * drift);
  glanceYaw += (glanceTX - glanceYaw) * 0.06;
  glancePitch += (glanceTY - glancePitch) * 0.06;
  const turn = THREE.MathUtils.clamp(sampleGaze(turnList, sWalk), -0.66, 0.66);
  camera.rotation.order = 'YXZ';
  camera.rotation.y = -p.heading - turn - glanceYaw;
  camera.rotation.x = -sampleGaze(nodList, sWalk) - glancePitch;
  camera.rotation.z = THREE.MathUtils.clamp(p.curve * sVel * 0.6, -0.044, 0.044);
  // Pieces turn toward the visitor, capped ~60 degrees.
  for (const art of pieceMeshes) {
    const dx = camera.position.x - art.position.x;
    const dz = camera.position.z - art.position.z;
    const toVisitor = Math.atan2(dx, dz);
    let delta = toVisitor - art.userData.baseYaw;
    delta = Math.atan2(Math.sin(delta), Math.cos(delta));
    const cap = THREE.MathUtils.degToRad(60);
    art.rotation.y = art.userData.baseYaw +
      THREE.MathUtils.clamp(delta, -cap, cap) * bell(art.userData.s - sWalk, 4);
  }
  rooms.forEach((room, i) => {
    const active = Math.abs(room.s - sWalk) < 5;
    plateBtns[i].toggleAttribute('aria-current', active);
  });
  renderer.render(scene, camera);
});
```

Notes on the recipe:

- **Leaning-doors variant:** replace plinth pieces with doors hinged at one edge, placed by the same `(s, side)`. Door
  angle = `bell(sWalk - doorS, 2.2) * 24°`, so each door leans/ajars as you pass and settles behind you. Gaze
  importance still applies — a door can be a room reveal. Keep the 60° politeness cap on anything that turns.
- **Artwork textures** load lazily by distance: start loading a piece's texture when `|piece.s - sWalk| < 14`, dispose
  or downgrade far behind. Colour placeholder material (as above) is the pre-load state, never a broken-image hole.
- **Reflection:** if a true mirror is wanted, render the scene mirrored into a half-resolution target and blend it
  into the floor with roughness. The recipe's dark semi-gloss floor is the budget version and usually enough.
- **Ceiling and end walls** matter more than detail: an open void above the walls breaks the room instantly. Close the
  box, then decorate.

## Mobile / touch replacement
- Scroll is the walk input on touch too — no virtual joystick, no drag-look. Reduce section height so the full walk is
  ~5–7 thumb-scroll viewports.
- Narrow the field of view slightly (52–55°) and pull pieces closer to the centre line (`side ±1.2`) so work is not
  cropped by a portrait screen.
- Cursor glance is disabled; gaze precompute does all the looking, which is exactly what it was built for.
- Room plates become a bottom scrollable row, ≥44px targets; they are the primary navigation on a phone, not a
  decoration.
- Cap DPR at 1.5, halve texture sizes, drop the reflection pass entirely — the dark floor material carries the look
  alone.

## Accessibility
- `prefers-reduced-motion: reduce` is mandatory: no spring lag, no lean, no glance, no pieces turning. Walked distance
  equals scroll target directly, or — better for long corridors — the section is replaced by the flat room-by-room
  list with the same plates as anchor links.
- The canvas is `aria-hidden`. Every piece, caption and room name exists in the flat DOM list after the section, in
  walking order, with real links. Nothing is only visible inside the corridor.
- Room plates are real buttons; keyboard users can jump room to room without scrolling the whole walk, and a skip link
  before the section reaches the content after it.
- No information is conveyed by gaze, lean or a piece turning — those are atmosphere. If a piece matters, its caption
  says so in text.
- Motion sickness care: constant eye height, capped speed, capped lean and no head-bob are accessibility features, not
  just taste. Keep them.

## Performance
- Geometry is boxes and planes; the cost is textures and fill rate. Cap DPR (1.75 desktop / 1.5 phone), keep wall
  segments merged or instanced if the corridor grows, and never add dynamic shadows to the walk.
- Precompute everything that can be precomputed: path table, gaze lists, placement. Per frame the CPU does one spring
  step, three list samples and a handful of `atan2` calls.
- Reflection at half resolution or not at all. A full-res mirror doubles draw cost for the least-looked-at surface in
  the scene.
- Pause rendering when the stage is off-screen or the tab is hidden; a corridor nobody is walking through costs zero
  frames.
- Texture budget: artwork ≤1024px on the long edge desktop, ≤512px phone, loaded by distance so the entry view never
  waits for the final bay.

## Do / Don't
- ✅ Do author the floor plan as curvature over distance and place everything by `(s, side)`; bends then cost nothing
  extra.
- ✅ Do precompute gaze (bell ~3m ahead × importance, Gaussian-blurred) and let the head drift like attention instead
  of snapping between pieces.
- ✅ Do cap everything polite: piece turn ~60°, head turn ±38°, speed 1.6 m/s, lean ±2.5°.
- ✅ Do ship room plates and the flat list; the walk is presentation, the list is access.
- ❌ Don't add head-bob, FOV kicks, camera roll flourishes or flythrough dives — that is `3d-page-flythrough`'s job,
  and mixing them breaks both.
- ❌ Don't recycle pieces endlessly or hide the end of the corridor; a finite, mappable building is the difference from
  `endless-panels`.
- ❌ Don't let pieces track the visitor uncapped, and don't gate prices, booking or contact behind finishing the walk.
- ❌ Don't render full-resolution reflections or dynamic shadows for a floor and walls nobody inspects.

## Combination notes
- Start from the **3d-product-site-playbook** router to confirm the corridor is the hero and to budget what else may
  run beside a WebGL walk.
- Pairs well with: `cursor-mist-reveal` as a short intro before the entry (with its skip/timeout rules intact),
  `magnetic-button` for the one booking/visit CTA after the final bay, `scroll-text-reveal` in the flat section that
  follows, `reveal-footer` at the very end.
- Clashes with: `3d-page-flythrough` (two camera metaphors), `scroll-menu-book` (two sequential spatial objects),
  `endless-panels` (finite vs infinite corridor confusion), `scroll-driven-3d` particles (a second site-wide WebGL
  system).
- Page budget: this is the heavy hero effect. Everything else is light DOM, and the flat fallback list is part of the
  build, not an afterthought.

## Source note
Mechanism inspired by the alagappan567 showcase repositories (scroll-walked gallery corridor concept, including the
leaning-doors variant); source is private. This skill is an original implementation written from the observed
behaviour — no source text, assets or brand material copied, and no brand defaults baked in.
