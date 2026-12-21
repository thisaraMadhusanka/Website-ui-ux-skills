---
name: card-at-sea
description: "Build a card-at-sea hero \u2014 a debit/product card surfaces through a Gerstner-wave ocean, half-submerged, bobbing and rolling on the same wave function the eye sees (buoyancy coupling), tilting to pointer/touch with a wet glare and foam at the waterline. Hard limits \u2014 environment is the hero (card alone is holographic-card), steepness sum under 1 or the surface folds, one heavy hero, no planar reflection pass, static half-surfaced frame under reduced motion."
---

# Card at Sea

A fintech scene, not a card component. The craft is **buoyancy coupling**:
the card's bob, roll and pitch are sampled from the *same* Gerstner wave
sum that displaces the ocean, so the card rides the swell the eye sees
instead of floating on an unrelated sine. Add a load-in emergence through
the waterline, foam where card meets sea, and a wet (not foil) glare.
One effect only; combine with at most 3–4 others, one hero effect max.

## When to use

- Fintech/banking/travel-money heroes where "money that moves with you"
  wants a place, not a pedestal.
- Any product that can plausibly surface from water: card, bottle,
  watch, phone — the environment is the hero, the product rides it.
- A horizon composition: headline in the sky, product in the lower half.

## When NOT to use

- The card alone on a surface/grid — that is `01-holographic-card`
  (tilt + foil, no environment). Router: card alone → holographic;
  environment is the hero → card-at-sea.
- Calm-lake or pool reflections (planar reflection territory) — this is
  open-sea swell; flat water with a reflection pass is a different build.
- Copy-heavy heroes. Waves + foam behind paragraphs kill readability;
  keep text in the sky band above the horizon.
- Anything needing the card fully readable at all times — it is
  half-submerged and moving by design. Put the details below the fold.

## Reference examples

- Den Kravchu reel "10 effects you have to ask AI for" (GetLayers
  template demo): a card surfaces from the sea, tilting to touch.
  Observed behaviour only — internals not inspected, nothing copied.
- MasterAllArts, Ocean & Water [opened 2026-12-15]
  https://www.masterallarts.com/learn/threejs-from-zero/s4-08-ocean-water/
  — Gerstner 4–8 waves for ocean, analytic normals, Fresnel F0 0.02,
  crest foam; FFT (Tessendorf) is the AAA upgrade, overkill here.
- Tidewater, Gerstner waves guide [snippet]
  https://gettidewater.com/guides/gerstner-waves.html — k=2π/L,
  ω=√(g·k), steepness s→1 crowds points at crest, s>1 self-intersects.
- Three.js shader guide [snippet]
  https://www.nihalsailor.com/learning/webgl-threejs-shaders-guide.html
  — 3-wave Gerstner set, 128×128 plane, fresnel pow3.
- Design Lounge, fintech landing [snippet]
  https://www.designlounge.live/p/landing-fintech-light — resting pose
  rotateX(8°) rotateY(−16°) rotateZ(−4°), idle float, pointer tilt
  ±14°Y/±11°X with tracking glare.
- Framer, 3D Hover Credit Card [snippet]
  https://www.framer.com/marketplace/components/3d-hover-credit-card/ —
  spring tilt + sliding glare.

## Design tokens

| Token | Value |
|---|---|
| Waves | 4–6 Gerstner [opened band 4–8]; wavelengths ratio ~×0.55 steps, headings spread ±40° |
| Steepness | ΣQ ≤ 0.8, hard cap <1 or surface folds/self-intersects [snippet] |
| Plane | 128×128 segments desktop, 64×64 mobile; horizon fades to sky colour |
| Fresnel | Schlick F0 0.02 [opened]; deep teal-navy vs pale sky reflection |
| Foam | Crest mask + waterline foam ring around card, noise-broken (synthesis) |
| Emergence | Card rises from below waterline ~1.6–2.2s ease-out, settles half-submerged (synthesis); scroll-scrub variant allowed |
| Buoyancy | y = waveHeight(card.xz, t) × 0.7 (damped — card is heavy); roll/pitch from wave gradient × 0.5; lagged lerp (synthesis) |
| Pointer tilt | ±10–14°Y / ±8–11°X on top of buoyancy [snippet band]; glare opacity ≤0.35 — wet card, not foil |
| Wet look | Darkened lower third + specular streak below waterline (synthesis) |
| Resting pose | rotateX(8°) rotateY(−16°) rotateZ(−4°) [snippet], adjusted to scene |

## Build recipe

Complete hero: Gerstner ocean shader, extruded card slab with canvas
face texture, buoyancy sampled from the same wave constants in JS,
emergence, pointer tilt + wet glare, waterline foam. Three.js via
import map; sky is a CSS gradient behind a transparent canvas.

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Card at Sea — hero</title>
<style>
  * { box-sizing: border-box; margin: 0; }
  body { font-family: Georgia, serif; color: #eef6f4; }
  .hero { position: relative; min-height: 100svh; overflow: hidden;
          background: linear-gradient(#0d2b3a 0%, #17506b 42%, #7fb6c4 58%, #0a3548 62%); }
  #sea { position: absolute; inset: 0; width: 100%; height: 100%;
         display: block; touch-action: pan-y; }
  .copy { position: absolute; top: 11vh; left: 50%; transform: translateX(-50%);
          text-align: center; width: min(90vw, 44rem); pointer-events: none; }
  .kicker { font-family: ui-monospace, monospace; letter-spacing: .35em;
            font-size: .7rem; text-transform: uppercase; color: #ffd9a0; }
  h1 { font-size: clamp(2.6rem, 7vw, 5rem); font-weight: 400; line-height: 1.03;
       text-shadow: 0 2px 30px rgba(4,30,44,.45); }
  h1 em { color: #ffd9a0; }
  .copy p { margin: .9rem auto 0; max-width: 26rem; line-height: 1.55; opacity: .92; }
  .cta { position: absolute; bottom: 6vh; left: 50%; transform: translateX(-50%);
         font-family: ui-monospace, monospace; font-size: .78rem;
         letter-spacing: .15em; text-transform: uppercase; color: #06222f;
         background: #ffd9a0; border: 0; border-radius: 999px;
         padding: .9rem 1.7rem; cursor: pointer; }
</style>
</head>
<body>
<section class="hero">
  <canvas id="sea" aria-hidden="true"></canvas>
  <div class="copy">
    <p class="kicker">Tidebank · Travel money</p>
    <h1>Money that<br><em>moves with you.</em></h1>
    <p>One card, every currency, no shore required. It surfaces
       wherever you do.</p>
  </div>
  <button class="cta" type="button">Get the card</button>
</section>

<script type="importmap">
{ "imports": { "three": "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js" } }
</script>
<script type="module">
import * as THREE from 'three';

const canvas = document.getElementById('sea');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone = innerWidth < 768;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, phone ? 1.5 : 1.75));
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 120);
camera.position.set(0, 2.6, 11);
camera.lookAt(0, 0.2, 0);
scene.add(new THREE.HemisphereLight(0xbfe3ee, 0x0a2e3d, 0.9));
const sun = new THREE.DirectionalLight(0xffe0b0, 2.0);
sun.position.set(-6, 8, 4); scene.add(sun);

/* One wave table, used by BOTH the ocean shader and the buoyancy query.
   dirX, dirZ, wavelength, amplitude, steepness Q. Sum of Q stays < 1. */
const WAVES = [
  [ 1.00,  0.25, 14.0, 0.30, 0.28],
  [ 0.72, -0.69,  7.7, 0.19, 0.24],
  [-0.45,  0.89,  4.2, 0.11, 0.18],
  [ 0.94,  0.34,  2.3, 0.055, 0.10]
];
const G = 9.8;
function waveHeight(x, z, t) {
  let y = 0;
  for (const [dx, dz, len, amp] of WAVES) {
    const k = Math.PI * 2 / len, c = Math.sqrt(G / k);
    const il = 1 / Math.hypot(dx, dz);
    y += amp * Math.sin(k * ((dx * il) * x + (dz * il) * z - c * t));
  }
  return y;
}

/* Ocean: Gerstner displacement in the vertex shader, Fresnel + foam
   in the fragment shader, waterline foam ring around the card. */
const oceanUniforms = {
  uTime: { value: 0 },
  uCardXZ: { value: new THREE.Vector2(0, 0.6) },
  uDeep: { value: new THREE.Color(0x07384c) },
  uShallow: { value: new THREE.Color(0x17708c) },
  uSky: { value: new THREE.Color(0x9fd0dc) },
  uSunDir: { value: new THREE.Vector3(-0.5, 0.65, 0.35).normalize() }
};
const waveGLSL = WAVES.map(([dx, dz, len, amp, q]) => {
  const il = 1 / Math.hypot(dx, dz);
  return `gerstner(vec2(${(dx * il).toFixed(3)}, ${(dz * il).toFixed(3)}),
    ${len.toFixed(2)}, ${amp.toFixed(3)}, ${q.toFixed(2)}, p, nrm, crest);`;
}).join('\n');
const ocean = new THREE.Mesh(
  new THREE.PlaneGeometry(90, 60, phone ? 64 : 128, phone ? 64 : 128)
    .rotateX(-Math.PI / 2),
  new THREE.ShaderMaterial({
    uniforms: oceanUniforms,
    vertexShader: `
      uniform float uTime;
      varying vec3 vWorld; varying vec3 vNormal; varying float vCrest;
      void gerstner(vec2 dir, float len, float amp, float q,
                    inout vec3 p, inout vec3 nrm, inout float crest) {
        float k = 6.28318 / len;
        float c = sqrt(9.8 / k);
        float f = k * (dot(dir, p.xz) - c * uTime);
        float s = sin(f), co = cos(f);
        p.x += q * amp * dir.x * co;
        p.z += q * amp * dir.y * co;
        p.y += amp * s;
        float wa = k * amp;
        nrm.x -= dir.x * wa * co;
        nrm.z -= dir.y * wa * co;
        nrm.y -= q * wa * s;
        crest += s * amp;
      }
      void main() {
        vec3 p = position;
        vec3 nrm = vec3(0.0, 1.0, 0.0);
        float crest = 0.0;
        ${waveGLSL}
        vCrest = crest;
        vNormal = normalize(nrm);
        vec4 wp = modelMatrix * vec4(p, 1.0);
        vWorld = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: `
      uniform vec3 uDeep, uShallow, uSky, uSunDir;
      uniform vec2 uCardXZ;
      uniform float uTime;
      varying vec3 vWorld; varying vec3 vNormal; varying float vCrest;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      void main() {
        vec3 V = normalize(cameraPosition - vWorld);
        vec3 N = normalize(vNormal);
        float fres = 0.02 + 0.98 * pow(1.0 - max(dot(V, N), 0.0), 5.0);
        vec3 col = mix(uDeep, uShallow, smoothstep(-0.35, 0.55, vCrest));
        col = mix(col, uSky, fres);
        vec3 H = normalize(V + uSunDir);
        col += pow(max(dot(N, H), 0.0), 180.0) * vec3(1.0, 0.88, 0.7) * 0.9;
        // Crest foam, noise-broken
        float n = hash(floor(vWorld.xz * 6.0) + floor(uTime * 2.0));
        float foam = smoothstep(0.42, 0.62, vCrest + n * 0.12) * 0.55;
        // Waterline foam ring where sea meets card
        float dCard = length((vWorld.xz - uCardXZ) * vec2(0.55, 1.0));
        foam += smoothstep(2.5, 1.55, dCard) * smoothstep(1.1, 1.7, dCard)
              * (0.45 + 0.35 * sin(uTime * 1.6 - dCard * 4.0)) * step(0.35, n);
        col = mix(col, vec3(0.94, 0.98, 0.98), clamp(foam, 0.0, 0.85));
        // Horizon fade into sky
        float dist = length(cameraPosition - vWorld);
        col = mix(col, uSky, smoothstep(26.0, 55.0, dist));
        gl_FragColor = vec4(col, 1.0);
      }`
  })
);
ocean.position.z = -6;
scene.add(ocean);

/* Card: extruded rounded-rect slab, canvas-painted face */
function cardTexture() {
  const c = document.createElement('canvas'); c.width = 680; c.height = 430;
  const x = c.getContext('2d');
  const grad = x.createLinearGradient(0, 0, 680, 430);
  grad.addColorStop(0, '#0e4a63'); grad.addColorStop(0.55, '#12809e');
  grad.addColorStop(1, '#0a3548');
  x.fillStyle = grad; x.fillRect(0, 0, 680, 430);
  x.strokeStyle = 'rgba(255,217,160,0.55)'; x.lineWidth = 3;
  x.beginPath();
  for (let i = 0; i < 4; i++) {           // tide lines
    x.moveTo(0, 300 + i * 34);
    x.bezierCurveTo(200, 262 + i * 34, 460, 338 + i * 34, 680, 296 + i * 34);
  }
  x.stroke();
  x.fillStyle = '#ffd9a0';
  x.font = '600 34px Georgia, serif'; x.fillText('TIDEBANK', 44, 76);
  x.fillStyle = 'rgba(238,246,244,0.92)';
  x.font = '30px ui-monospace, monospace';
  x.fillText('5312  ••••  ••••  2026', 44, 356);
  x.font = '22px ui-monospace, monospace';
  x.fillText('M. PERERA', 44, 398);
  x.fillStyle = '#e8c476'; x.fillRect(44, 130, 74, 54);   // chip
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.repeat.set(1 / 3.4, 1 / 2.15); tex.offset.set(0.5, 0.5);
  return tex;
}
const shape = new THREE.Shape();
{
  const w = 1.7, h = 1.075, r = 0.16;
  shape.moveTo(-w + r, -h);
  shape.lineTo(w - r, -h); shape.quadraticCurveTo(w, -h, w, -h + r);
  shape.lineTo(w, h - r); shape.quadraticCurveTo(w, h, w - r, h);
  shape.lineTo(-w + r, h); shape.quadraticCurveTo(-w, h, -w, h - r);
  shape.lineTo(-w, -h + r); shape.quadraticCurveTo(-w, -h, -w + r, -h);
}
const cardGeo = new THREE.ExtrudeGeometry(shape,
  { depth: 0.07, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2 });
cardGeo.translate(0, 0, -0.035);
const card = new THREE.Mesh(cardGeo, [
  new THREE.MeshStandardMaterial({ map: cardTexture(), roughness: 0.32, metalness: 0.08 }),
  new THREE.MeshStandardMaterial({ color: 0x0a3548, roughness: 0.4 })
]);
/* Wet glare: radial-gradient plane hugging the face, opacity ≤ 0.35 */
const glareTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(128, 128, 8, 128, 128, 128);
  g.addColorStop(0, 'rgba(255,244,220,0.9)'); g.addColorStop(1, 'rgba(255,244,220,0)');
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
})();
const glare = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6),
  new THREE.MeshBasicMaterial({ map: glareTex, transparent: true, opacity: 0,
    depthWrite: false, blending: THREE.AdditiveBlending }));
glare.position.z = 0.075;
const cardGroup = new THREE.Group();
cardGroup.add(card, glare);
cardGroup.position.set(0, -2.4, 0.6);        // starts submerged: emergence
scene.add(cardGroup);

/* Pointer tilt on top of buoyancy */
let tiltX = 0, tiltY = 0, targetX = 0, targetY = 0, glareTarget = 0;
addEventListener('pointermove', e => {
  const nx = e.clientX / innerWidth * 2 - 1;
  const ny = e.clientY / innerHeight * 2 - 1;
  targetY = nx * 0.22;                        // ±12.5°
  targetX = ny * 0.16;                        // ±9°
  glare.position.x = nx * 1.1; glare.position.y = -ny * 0.7;
  glareTarget = 0.3;
}, { passive: true });
addEventListener('pointerleave', () => { targetX = targetY = 0; glareTarget = 0; });

const BASE_Y = 0.42;                          // settled half-submerged height
let buoyY = 0, roll = 0, pitch = 0;
function frame(t, elapsed) {
  oceanUniforms.uTime.value = t;
  // Emergence: rise through the waterline, ease-out, settle half-submerged
  const rise = reduced ? 1 : Math.min(elapsed / 2.0, 1);
  const eased = 1 - Math.pow(1 - rise, 3);
  // Buoyancy: sample the SAME wave sum at the card, damped + lagged
  const h = waveHeight(0, 0.6, t);
  const gx = waveHeight(0.9, 0.6, t) - waveHeight(-0.9, 0.6, t);
  const gz = waveHeight(0, 1.5, t) - waveHeight(0, -0.3, t);
  buoyY += (h * 0.7 - buoyY) * 0.06;
  roll += (gx * 0.28 - roll) * 0.05;
  pitch += (gz * 0.28 - pitch) * 0.05;
  tiltX += (targetX - tiltX) * 0.07;
  tiltY += (targetY - tiltY) * 0.07;
  glare.material.opacity += (glareTarget - glare.material.opacity) * 0.08;
  cardGroup.position.y = -2.4 + (BASE_Y + buoyY + 2.4) * eased;
  cardGroup.rotation.set(
    0.14 + pitch + tiltX,                     // resting rotateX 8° + pitch + pointer
    -0.28 + tiltY,                            // resting rotateY −16°
    -0.07 + roll);                            // resting rotateZ −4° + roll
  renderer.render(scene, camera);
}
function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.position.z = camera.aspect < 0.8 ? 15 : 11;
  camera.updateProjectionMatrix();
  if (reduced) frame(6, 99);                  // static half-surfaced frame
}
addEventListener('resize', resize);
resize();

let running = true; const start = performance.now();
function loop(now) {
  if (!running) return;
  frame(now / 1000, (now - start) / 1000);
  requestAnimationFrame(loop);
}
if (reduced) frame(6, 99); else requestAnimationFrame(loop);
new IntersectionObserver(es => {
  const vis = es[0].isIntersecting;
  if (vis && !running && !reduced) { running = true; requestAnimationFrame(loop); }
  if (!vis) running = false;
}).observe(canvas);
</script>
</body>
</html>
```

Swap points: card face texture (brand, number, name — never a real card
number), `WAVES` table for sea state (keep ΣQ < 1), `BASE_Y` for how
deep the product sits, sky gradient + `uDeep/uSky` rebound to DESIGN.md
tokens. A CSS-3D card composited over the canvas avoids modelling the
slab, but waterline foam/occlusion then needs a mask trick — the WebGL
slab is preferred for true wave occlusion of the lower edge.

## Mobile / touch

- Touch drag tilts the card; canvas keeps `touch-action: pan-y` so
  vertical scroll survives. No hover: idle buoyancy + slow auto-sway
  (add a gentle sine to `targetY` when no pointer has moved) carries it.
- Plane 64×64, DPR cap 1.5, 4 waves; headline above the horizon, card
  in the lower half, camera pulled back in portrait.
- `deviceorientation` tilt is optional, permission-gated, never required.

## Accessibility / reduced motion

- Canvas `aria-hidden`; headline/copy/CTA carry the meaning. Card face
  text is decorative — never the only place terms or numbers appear.
- `prefers-reduced-motion`: one static composed frame — card already
  half-surfaced at resting pose on a still wave field, no emergence, no
  tilt, no loop. Never a blank sea.
- Motion is slow swell; no flashing. Foam/sparkle brightness is capped.

## Performance

- Vertex displacement is cheap; cost is fragment Fresnel/foam × pixels.
  DPR ≤1.75 desktop / 1.5 mobile, pause off-screen and tab-hidden.
- No planar reflection pass (sky-gradient Fresnel only), no FFT ocean.
- One heavy hero: do not stack with `fluid-sim`, `ripple-distortion`, or
  `ambient-shader-background` caustics in the same viewport.

## Do / Don't

- Do share one wave table between shader and buoyancy query — that
  coupling is the whole effect.
- Do damp and lag the buoyancy (×0.7, lerp ~0.05); a card glued rigidly
  to the surface reads as a sticker.
- Do keep glare ≤0.35 opacity: wet, not holographic foil.
- Don't let ΣQ reach 1 — crests fold and the surface self-intersects.
- Don't raise the card fully out of the water at rest; half-submerged
  with foam at the waterline is the read.
- Don't put body copy over the waves.

## Combination notes

One heavy hero with a horizon. Pairs with micro-interactions and a
calm scroll section below. Router: card alone → `01-holographic-card`;
flat caustic backdrop → `ambient-shader-background`; image ripple →
`ripple-distortion`; solver ink → `fluid-sim`. Product flip →
`3d-product-flip` (binary front/back, unrelated motion).

## What changed / spotted-source note

Pack #10, from Den Kravchu's reel "10 effects you have to ask AI for"
(GetLayers template demos, comment-PROMPT funnel). Only the observed
behaviour (card surfaces from the sea, tilts to touch) was taken;
mechanism rebuilt from the canonical references above, synthesis values
labelled, no GetLayers prompt/code/internals copied.
