---
name: orbit-debris
description: "Build an orbit-debris hero \u2014 solid instanced rocks circle a central subject (statue, product, monument) with real front/back depth occlusion, and part around the cursor, healing behind it. Kepler-ish speed (inner debris faster), elliptical tilted ring, spring-home repulsion. Hard limits \u2014 subject must be a mesh or alpha-tested cutout in the same 3D scene (a flat photo cannot occlude), 120\u2013420 solid instances (thousands becomes dust, a different effect), one heavy hero per page, canvas never blocks CTA taps."
---

# Orbit Debris

Solid debris orbiting a hero subject. The craft detail is **occlusion**:
rocks pass *in front of* and *behind* the subject, so the subject sits
inside a real 3D field rather than in front of a particle backdrop. The
second detail is **parting** — the field opens a hole around the cursor
and heals, which makes the debris feel physical instead of decorative.
One effect only; combine with at most 3–4 others, one hero effect max.

## When to use

- Monumental/statue/product heroes: museums, temples, watches, spirits,
  games, space or geology brands — anything that reads as "ancient object
  with matter circling it".
- A subject with a strong silhouette (statue, bottle, helmet, crystal)
  that benefits from depth without a full 3D scene around it.
- Meditative pacing: full revolution 60–120s. This is atmosphere, not a
  carousel.

## When NOT to use

- The subject only exists as a rectangular photo with no cutout — debris
  cannot pass behind it convincingly. Get a cutout or a mesh first, or
  use `scroll-driven-3d` (points behind content).
- You want thousands of specks/stars — that is dust; use
  `scroll-driven-3d` or `wind-seed-scatter`. Solid rocks read at low
  counts precisely because each one is an object.
- Product grids, cards, or anything the user must compare — orbiting
  matter fights reading.
- Fast/spinny energy. If it needs to feel like a turntable, use
  `3d-carousel-cylinder`.

## Reference examples

- Den Kravchu reel "10 effects you have to ask AI for" (GetLayers
  template demo): debris circles a stone monk and parts around the
  cursor. Observed behaviour only — GetLayers internals not inspected,
  nothing copied.
- WebDevPuneet, Three.js Magnetic Particles [opened 2026-12-15]
  https://webdevpuneet.com/ui-snippets/three-magnetic-particles/ —
  raycast pick-plane, spring-home + `(1-d/R)` repulsion, unconditional
  damping. Flat grid there; the force model transfers directly.
- InstancedMesh asteroid orbit [snippet]
  calculator-toolbox.com/apps/learn/threejs/instancing/ — icosahedron
  rocks, `speed: 0.6/√radius`, per-instance colour, DynamicDrawUsage;
  CPU matrix loop is the bottleneck at 10k, fine at hero counts.
- Varun Vachhar, three particle techniques [snippet]
  varun.ca/writing/three-js-particles/ — instanced dodecahedron dust
  oscillating around a point.
- @newkrok/three-particles [snippet] — mesh-particle renderer with
  orbital velocity + force fields; confirms instanced-mesh debris (not
  Points) is the canonical route.

## Design tokens

| Token | Value |
|---|---|
| Instance count | 220–420 desktop hero / 120–200 phone |
| Geometry | Icosahedron detail 0–1, vertices displaced 15–30%, flat-shaded; 2–3 variants max (2–3 draw calls) |
| Orbit radius | 1.15–1.9× subject half-width, elliptical (z squash 0.55–0.75) so front/back pass reads |
| Height band | ±35% subject height, ring tilt 8–14° |
| Angular speed | base 0.05–0.12 rad/s × `1/√(r/r0)`; full revolution 60–120s |
| Rock scale | 0.02–0.09× subject height, power-law (few large, many small) |
| Tumble | 0.1–0.6 rad/s per axis, per-instance |
| Cursor repel radius | 18–26% of viewport min dimension, measured at subject plane |
| Repel strength | displacement ≤ 0.6× repel radius, falloff `(1-d/R)²` |
| Spring / damping | spring k 18–30/s², damping ratio ~0.85 (settle ~0.8s, slight overshoot) |
| Lighting | 1 key directional + hemisphere fill + rim light (sells front/back separation); fog dims far side |
| Subject | GLTF mesh OR alpha cutout plane (`alphaTest 0.5`, `depthWrite true`) — hard limit |
| Shadows | Off; fake AO gradient disc under subject |

Values are synthesis defaults unless a reference is cited; tune per subject.

## Build recipe

Complete hero: procedural stone subject (swap for GLTF/cutout), instanced
rocks, cursor parting, editorial headline over the scene. Three.js via
import map; no build step.

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Orbit Debris — hero</title>
<style>
  * { box-sizing: border-box; margin: 0; }
  body { background: #0a0c10; color: #ece5d8; font-family: Georgia, serif; }
  .hero { position: relative; min-height: 100svh; overflow: hidden; }
  #scene { position: absolute; inset: 0; width: 100%; height: 100%;
           display: block; pointer-events: none; }
  .copy { position: absolute; left: clamp(1.2rem, 6vw, 5rem); bottom: 12vh;
          max-width: 30rem; pointer-events: none; }
  .kicker { font-family: ui-monospace, monospace; letter-spacing: .35em;
            font-size: .7rem; text-transform: uppercase; color: #c9a86a; }
  h1 { font-size: clamp(2.6rem, 7vw, 5.2rem); font-weight: 400; line-height: 1.02; }
  h1 em { color: #c9a86a; }
  .copy p { margin-top: 1rem; line-height: 1.55; opacity: .85; max-width: 24rem; }
  .cta { position: absolute; right: clamp(1.2rem, 6vw, 5rem); bottom: 12vh;
         font-family: ui-monospace, monospace; font-size: .78rem;
         letter-spacing: .15em; text-transform: uppercase; color: #0a0c10;
         background: #ece5d8; border: 0; border-radius: 999px;
         padding: .9rem 1.6rem; cursor: pointer; }
  .hint { position: absolute; top: 1.4rem; left: 50%; transform: translateX(-50%);
          font-family: ui-monospace, monospace; font-size: .68rem;
          letter-spacing: .25em; text-transform: uppercase; opacity: .6; }
</style>
</head>
<body>
<section class="hero">
  <canvas id="scene" aria-hidden="true"></canvas>
  <p class="hint">Move — the field parts</p>
  <div class="copy">
    <p class="kicker">Est. 1347 · Stone &amp; orbit</p>
    <h1>Stillness,<br><em>circled.</em></h1>
    <p>Seven centuries seated. The mountain it came from still turns
       around it, one stone at a time.</p>
  </div>
  <button class="cta" type="button">Visit the hall</button>
</section>

<script type="importmap">
{ "imports": { "three": "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js" } }
</script>
<script type="module">
import * as THREE from 'three';

const canvas = document.getElementById('scene');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone = innerWidth < 768;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, phone ? 1.5 : 1.75));
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x0a0c10, 9, 16);
const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 60);
camera.position.set(0, 0.4, 9.5);

/* Lights: key + hemisphere + rim for front/back separation */
scene.add(new THREE.HemisphereLight(0x8fa3bf, 0x1a140d, 0.55));
const key = new THREE.DirectionalLight(0xffe3b3, 2.2);
key.position.set(4, 6, 5); scene.add(key);
const rim = new THREE.DirectionalLight(0x7fb4ff, 1.4);
rim.position.set(-5, 2, -6); scene.add(rim);

/* Subject: procedural stone figure — swap for GLTF or alpha cutout plane.
   It MUST live in the same scene so debris occludes correctly. */
function displaced(geo, amt, seed) {
  const pos = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const n = Math.sin(v.x * 12.9 + seed) * Math.cos(v.y * 7.7 + seed * 2)
            * Math.sin(v.z * 9.1 + seed * 3);
    v.multiplyScalar(1 + n * amt);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}
const stone = new THREE.MeshStandardMaterial({
  color: 0x9a917f, roughness: 0.95, flatShading: true });
const subject = new THREE.Group();
const robe = new THREE.Mesh(
  displaced(new THREE.ConeGeometry(1.05, 2.6, 24, 6), 0.06, 1.7), stone);
robe.position.y = -0.7;
const head = new THREE.Mesh(
  displaced(new THREE.IcosahedronGeometry(0.42, 2), 0.08, 4.2), stone);
head.position.y = 0.95; head.scale.y = 1.18;
subject.add(robe, head);
scene.add(subject);

/* Fake AO disc under subject (no shadow maps) */
const ao = new THREE.Mesh(new THREE.CircleGeometry(1.7, 40),
  new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.45 }));
ao.rotation.x = -Math.PI / 2; ao.position.y = -2.02; scene.add(ao);

/* Debris: instanced displaced icosahedra, power-law scale */
const COUNT = phone ? 150 : 320;
const rockGeo = displaced(new THREE.IcosahedronGeometry(1, 0), 0.24, 8.3);
const rockMat = new THREE.MeshStandardMaterial({ roughness: 0.9, flatShading: true });
const rocks = new THREE.InstancedMesh(rockGeo, rockMat, COUNT);
rocks.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
scene.add(rocks);

const TILT = 0.19;                 // ring tilt ~11°
const parts = [];
const col = new THREE.Color();
for (let i = 0; i < COUNT; i++) {
  const r = 1.7 + Math.pow(Math.random(), 1.4) * 1.6;      // 1.15–1.9× half-width band
  parts.push({
    r, angle: Math.random() * Math.PI * 2,
    y: (Math.random() * 2 - 1) * 1.05,                      // ±35% subject height
    speed: 0.085 / Math.sqrt(r / 1.7),                      // Kepler-ish: inner faster
    scale: 0.035 + Math.pow(Math.random(), 3) * 0.16,       // few large, many small
    tumble: new THREE.Euler(Math.random() * 6.28, Math.random() * 6.28, 0),
    tumbleSpeed: new THREE.Vector3(
      (Math.random() - .5) * 1.1, (Math.random() - .5) * 1.1, (Math.random() - .5) * 1.1),
    offset: new THREE.Vector3(), vel: new THREE.Vector3()
  });
  col.setHSL(0.09 + Math.random() * 0.04, 0.12 + Math.random() * 0.15,
             0.32 + Math.random() * 0.3);
  rocks.setColorAt(i, col);
}
if (rocks.instanceColor) rocks.instanceColor.needsUpdate = true;

/* Cursor parting: raycast onto plane at subject depth (z = 0) */
const pointer = new THREE.Vector3(999, 999, 0);
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
addEventListener('pointermove', e => {
  ndc.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  ray.ray.intersectPlane(plane, pointer);
}, { passive: true });
addEventListener('pointerleave', () => pointer.set(999, 999, 0));

const dummy = new THREE.Object3D();
const home = new THREE.Vector3(), push = new THREE.Vector3();
const REPEL_R = 1.55, SPRING = 24, DAMP = 7.2;   // settle ~0.8s, slight overshoot

function frame(dt, t) {
  for (let i = 0; i < COUNT; i++) {
    const p = parts[i];
    if (!reduced) {
      p.angle += p.speed * dt;
      p.tumble.x += p.tumbleSpeed.x * dt;
      p.tumble.y += p.tumbleSpeed.y * dt;
      p.tumble.z += p.tumbleSpeed.z * dt;
    }
    // Elliptical orbit (z squash 0.65), tilted ring
    home.set(Math.cos(p.angle) * p.r,
             p.y + Math.sin(p.angle) * p.r * Math.sin(TILT),
             Math.sin(p.angle) * p.r * 0.65);
    if (!reduced) {
      // Spring home + distance-scaled repulsion; offset only, orbit params untouched
      push.copy(home).add(p.offset).sub(pointer);
      const d = push.length();
      if (d < REPEL_R && d > 0.001) {
        push.normalize().multiplyScalar(Math.pow(1 - d / REPEL_R, 2) * 26);
        p.vel.addScaledVector(push, dt);
      }
      p.vel.addScaledVector(p.offset, -SPRING * dt);
      p.vel.multiplyScalar(Math.exp(-DAMP * dt));
      p.offset.addScaledVector(p.vel, dt);
      if (p.offset.length() > REPEL_R * 0.6) p.offset.setLength(REPEL_R * 0.6);
    }
    dummy.position.copy(home).add(p.offset);
    dummy.rotation.copy(p.tumble);
    dummy.scale.setScalar(p.scale);
    dummy.updateMatrix();
    rocks.setMatrixAt(i, dummy.matrix);
  }
  rocks.instanceMatrix.needsUpdate = true;
  subject.position.y = reduced ? 0 : Math.sin(t * 0.4) * 0.03;  // barely-there breath
  renderer.render(scene, camera);
}

function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.position.z = camera.aspect < 0.8 ? 13 : 9.5;   // portrait: pull back
  camera.updateProjectionMatrix();
  if (reduced) frame(0, 0);
}
addEventListener('resize', resize);
resize();

let running = true, last = performance.now();
function loop(now) {
  if (!running) return;
  const dt = Math.min((now - last) / 1000, 0.05); last = now;
  frame(dt, now / 1000);
  requestAnimationFrame(loop);
}
if (reduced) frame(0, 0);                    // static composed frame, pre-spread angles
else requestAnimationFrame(loop);

new IntersectionObserver(es => {
  const vis = es[0].isIntersecting;
  if (vis && !running && !reduced) { running = true; last = performance.now(); requestAnimationFrame(loop); }
  if (!vis) running = false;
}).observe(canvas);
</script>
</body>
</html>
```

Swap points: replace the procedural `subject` group with a GLTF load or an
alpha-tested cutout plane; rebind stone/rock colours and fog to the
project's DESIGN.md surface tokens; move the ring centre (`home` origin)
if the subject sits off-centre in the composition.

## Mobile / touch

- No cursor: the slow autonomous orbit carries it; touch-drag parts the
  field through the same raycast plane. Canvas is `pointer-events: none`
  and listening happens on `window`, so scroll and CTA taps are never
  blocked — keep it that way.
- Count halved (120–200), DPR cap 1.5, camera pulled back in portrait so
  the ring fits the narrow viewport.
- Headline sits low-left; keep the subject clear of the CTA corner.

## Accessibility / reduced motion

- Canvas is `aria-hidden`; the headline and copy carry the meaning. The
  debris is decorative, never information.
- `prefers-reduced-motion`: one static composed frame — debris frozen
  mid-orbit at pre-spread angles, no tumble, no parting, no subject
  breath. Subject + headline carry the hero alone.
- No flashing or fast motion at any tier; revolution is 60–120s.

## Performance

- High: 420 instances, 3 geometry variants, DPR ≤ 2. Mid: 260, 2
  variants, DPR ≤ 1.75. Low/phone: 140, 1 variant, DPR ≤ 1.5.
- CPU matrix writes are fine at these counts; only move the orbit into a
  vertex shader above ~2k instances (at which point reconsider whether
  you wanted dust instead).
- No shadow maps — fake AO disc + rim light. Pause off-screen via
  IntersectionObserver; lazy-init after first paint if the hero is below
  other content.

## Do / Don't

- Do keep displacement as an *offset* from the orbit slot — never mutate
  radius/angle for parting, or the field never heals cleanly.
- Do squash z (0.55–0.75) and tilt the ring; a circular flat ring reads
  as a hula hoop, not a debris field.
- Do use power-law scale: a few hero rocks, many small ones.
- Don't put the subject in DOM over the canvas — occlusion dies and the
  effect becomes a backdrop.
- Don't speed it up for "energy"; meditative is the register.
- Don't let the canvas intercept taps (`pointer-events: none`, listen on
  window).

## Combination notes

One heavy hero. Pairs with `micro-interactions` layer freely. Router:
points/dust formations → `scroll-driven-3d`; cubes assembling into a
word → `voxel-assembly`; DOM labels on a drawn circle →
`orbit-statement`; products on a ring → `3d-carousel-cylinder`. Never
run orbit-debris and `solar-swell`/`scroll-driven-3d` in the same
viewport — two orbiting fields cancel each other.

## What changed / spotted-source note

Pack #10, from Den Kravchu's reel "10 effects you have to ask AI for"
(GetLayers template demos, comment-PROMPT funnel). Only the observed
behaviour (debris circles subject, parts around cursor) was taken;
mechanism rebuilt from the canonical references above, no GetLayers
prompt/code/internals copied. Synthesis defaults are labelled as such.
