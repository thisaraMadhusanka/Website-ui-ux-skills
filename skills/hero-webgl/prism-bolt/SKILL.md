---
name: prism-bolt
description: "Build a prism-bolt hero \u2014 a black-glass extruded emblem (lightning bolt, logo, letterform) floating over flowing WebGL waves, refracting that live backdrop through bevel normals with dispersion so edges split into violet and amber fringes. Custom-shader route recommended (backdrop rendered to a target, screen UV bent by view normal, backdrop sampled 3\u00d7 per channel, Fresnel rim, dual speculars, two-hue split art-directed); MeshPhysicalMaterial transmission route documented. Dark scene required or it stops reading as black glass. One heavy hero, never with liquid-metal in the same viewport."
---

# Prism Bolt

A black glass bolt hangs over dark flowing waves, and where the waves
pass behind its bevelled edges they split — violet on one side, amber on
the other. Two layers must agree: an animated backdrop, and a glass
object that refracts *that* backdrop, re-sampled every frame. The craft
details AI usually skips: **the bevel** (a flat extrusion has no normal
variation across the face, so nothing bends and no fringe appears except
at the silhouette), and **the backdrop contract** (if the waves are
DOM/CSS, the bolt cannot refract them; waves must live in WebGL and in
the same render target the bolt samples, or the mismatch is instantly
visible). Generalises to any extruded emblem — logo, letterform, shard.
One effect only — combine with at most 3–4 others, one hero per page.

## When to use

- Energy, EV, audio, gaming, fintech-speed brands whose mark is a bolt
  or sharp emblem and who want "glass object" premium without a product
  photo.
- Dark heroes where the emblem is the identity: bolt offset into the
  open half, headline clear of the refracted area.
- Product-teaser pages: swap the bolt polygon for the product silhouette
  or logo shape.

## When NOT to use

- Bright backdrops. The body stays near-black because the backdrop is
  dark plus attenuation; on bright waves it reads as grey plastic. Dark
  scene is a requirement, not a preference.
- Pointer-lens over a photograph → `cursor-lens-refraction`. Chrome
  object → `05-liquid-metal`. Calm waves alone →
  `ambient-shader-background` (here waves are the refracted medium, not
  the effect).
- When copy must sit over the object — refracted text is illegible by
  design. Heading lives outside the refracted area.
- Two glass/metal objects in one viewport; never with liquid-metal.

## Reference examples

- Den Kravchu reel "10 effects you have to ask AI for" (pack #10 source):
  black glass bolt, violet/amber split, flowing waves. Source internals
  unknown; mechanism rebuilt below, synthesis labelled.
- Goodhandover, Refractive 3D Crystal Glass Shader
  (https://goodhandover.co.uk/web-effects/refractive-crystal-prism/) —
  **opened in full** (MIT). Screen-space backdrop sampled 3× with
  normal-bent UVs; strength default 0.19 (ceiling 0.35), dispersion
  default 0.68 (>1.1 = rainbow ghosts), Fresnel pow 2.8, DPR 1.75.
- Bouthouri, Glass Refraction and Dispersion Shaders
  (https://www.bouthouri.co/en/blog/refraction-and-dispersion-shaders) —
  **snippet only**. Render scene without glass to target; Snell
  `refract()`, ior 1.5; one bend, one backdrop read — nothing traces
  light.
- Bakery3, glass material in Three.js
  (https://bakery3.com/articles/three-js-glass-material/) — **snippet
  only** (r187). Route A tokens: transmission 1, thickness ≈ depth,
  ior 1.5–2.333, dispersion 0–1, envMap required,
  `transmissionResolutionScale = 0.5` perf lever.
- Codrops, transparent glass and plastic
  (https://tympanus.net/codrops/2021/10/27/creating-the-effect-of-transparent-glass-and-plastic-in-three-js/)
  — **snippet only**. Thickness is the magic parameter; physical
  material per-pixel cost warning.

## Design tokens

| Token | Value |
|---|---|
| Bolt size | height 55–75% of viewport, offset into open half |
| Extrude | depth 0.4, bevel 0.09, bevelSegments 6 (bolt ~2.4 units tall) |
| Bend strength (Route B) | 0.14–0.24; default 0.19, ceiling 0.35 (opened ref) |
| Dispersion (Route B) | 0.5–0.9; anchor 0.68, >1.1 ghosts (opened ref) |
| Fringe hues | violet #8b5cf6 / amber #f59e0b on opposite bend sides |
| Fresnel | Schlick pow 2.5–3.5, rim tint violet |
| Speculars | 2 directional, pow 36 + 64 |
| Waves | 3–5 fbm/sine layers, full cycle 12–20s, low crest alpha |
| Backdrop target | 0.5× drawing buffer; DPR cap 1.5–1.75 |
| Idle motion | float ±0.05 units over 4–6s, sway ±8°, pointer tilt ±14° damped |
| Route A (alt) | transmission 1, roughness 0.04, ior 1.8–2.2, dispersion 0.35–0.6, thickness = depth, RoomEnvironment PMREM |

## Build recipe

Route B (recommended): waves shader → render target; bolt shader bends
screen UV by view normal and samples the target 3×. Editorial hero
markup included; headline outside the refracted area.

```html
<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Prism Bolt Hero</title>
<style>
  *{box-sizing:border-box;margin:0}
  body{background:#07050d;color:#efe9ff;font-family:Georgia,serif}
  .hero{position:relative;min-height:100svh;overflow:hidden;display:flex;align-items:center}
  #prism{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y}
  .copy{position:relative;max-width:32rem;padding:2rem clamp(1.25rem,6vw,5rem);pointer-events:none}
  .kicker{font-family:ui-monospace,monospace;letter-spacing:.35em;font-size:.7rem;
    text-transform:uppercase;color:#f59e0b}
  h1{font-size:clamp(2.8rem,7vw,5.5rem);font-weight:400;line-height:1.02;margin:.8rem 0 1rem}
  h1 em{color:#a78bfa}
  p{line-height:1.6;opacity:.9;max-width:27rem}
  .data{position:absolute;left:clamp(1.25rem,6vw,5rem);bottom:1.5rem;
    font-family:ui-monospace,monospace;font-size:.68rem;letter-spacing:.18em;
    text-transform:uppercase;opacity:.7}
</style>
<script type="importmap">{"imports":{"three":"https://unpkg.com/three@0.160.0/build/three.module.js"}}</script>
</head><body>
<section class="hero">
  <canvas id="prism" aria-hidden="true"></canvas>
  <div class="copy">
    <p class="kicker">Volt Audio · Series 9</p>
    <h1>Sound, split <em>like light.</em></h1>
    <p>One driver, two voices. The Series 9 separates sub-bass weight from
       treble detail the way glass separates colour — cleanly, at the edge.</p>
  </div>
  <p class="data">Dispersion 0.68 · IOR 1.9 · Bevel 6 seg</p>
</section>
<script type="module">
import * as THREE from 'three';
const canvas = document.getElementById('prism');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone = innerWidth < 768;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, phone ? 1.5 : 1.75));
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50);
camera.position.set(0, 0, 6);

// --- waves backdrop: own scene, rendered to target the bolt samples ---
const waveScene = new THREE.Scene();
const waveCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const waveUniforms = { uTime: { value: 0 }, uAspect: { value: 1 } };
const waves = new THREE.Mesh(
  new THREE.PlaneGeometry(2, 2),
  new THREE.ShaderMaterial({
    uniforms: waveUniforms,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy,0.0,1.0); }',
    fragmentShader: `
      varying vec2 vUv; uniform float uTime, uAspect;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
      float noise(vec2 p){
        vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
                   mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y);
      }
      float fbm(vec2 p){ float v=0.0,a=0.5;
        for(int i=0;i<4;i++){ v+=a*noise(p); p*=2.03; a*=0.5; } return v; }
      void main(){
        vec2 p = vec2(vUv.x * uAspect, vUv.y);
        float t = uTime * 0.045;
        float warp = fbm(p * 2.2 + vec2(t, -t * 0.6));
        float bands = fbm(p * 3.0 + warp * 1.6 + vec2(-t * 1.4, t * 0.3));
        vec3 base = vec3(0.027, 0.02, 0.051);              // near-black violet
        vec3 violet = vec3(0.35, 0.16, 0.75);
        vec3 amber  = vec3(0.85, 0.45, 0.08);
        vec3 col = base + violet * pow(bands, 2.4) * 0.85;
        col += amber * pow(max(bands - 0.62, 0.0) * 2.6, 2.0) * 0.55;
        col *= 0.75 + 0.45 * vUv.y;
        gl_FragColor = vec4(col, 1.0);
      }`
  })
);
waveScene.add(waves);
const target = new THREE.WebGLRenderTarget(2, 2);
// backdrop also drawn to screen behind the bolt
const backdropMesh = new THREE.Mesh(
  new THREE.PlaneGeometry(2, 2),
  new THREE.MeshBasicMaterial({ map: target.texture, depthTest: false, depthWrite: false })
);
backdropMesh.renderOrder = -1;
const backdropScene = new THREE.Scene();
backdropScene.add(backdropMesh);

// --- bolt: hand-authored polygon, extruded WITH bevel ---
const s = new THREE.Shape();
const pts = [[0.28,1.2],[-0.42,0.08],[-0.05,0.08],[-0.28,-1.2],[0.48,0.22],[0.08,0.22]];
s.moveTo(pts[0][0], pts[0][1]);
pts.slice(1).forEach(p => s.lineTo(p[0], p[1]));
s.closePath();
const geo = new THREE.ExtrudeGeometry(s, {
  depth: 0.4, bevelEnabled: true, bevelThickness: 0.09,
  bevelSize: 0.09, bevelSegments: phone ? 3 : 6, curveSegments: 4
});
geo.center();

const boltUniforms = {
  uBackdrop: { value: target.texture },
  uStrength: { value: 0.19 },
  uDispersion: { value: 0.68 }
};
const bolt = new THREE.Mesh(geo, new THREE.ShaderMaterial({
  uniforms: boltUniforms,
  vertexShader: `
    varying vec3 vNormal; varying vec4 vClip;
    void main(){
      vNormal = normalize(normalMatrix * normal);
      vClip = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      gl_Position = vClip;
    }`,
  fragmentShader: `
    varying vec3 vNormal; varying vec4 vClip;
    uniform sampler2D uBackdrop;
    uniform float uStrength, uDispersion;
    void main(){
      vec3 n = normalize(vNormal);
      vec2 uv = vClip.xy / vClip.w * 0.5 + 0.5;
      float ndv = clamp(n.z, 0.0, 1.0);
      vec2 bend = n.xy * uStrength * (1.15 - ndv * 0.35);
      float d = uDispersion * 0.042;
      vec3 col;
      col.r = texture2D(uBackdrop, uv + bend * (1.0 + d * 8.0)).r;
      col.g = texture2D(uBackdrop, uv + bend).g;
      col.b = texture2D(uBackdrop, uv + bend * (1.0 - d * 8.0)).b;
      col *= 0.42;                                        // smoked black glass
      // two-hue fringe: violet one bend side, amber the other (art direction)
      float fringe = pow(1.0 - ndv, 2.0);
      vec3 fringeCol = mix(vec3(0.55,0.36,0.96), vec3(0.96,0.62,0.04),
                           step(0.0, bend.x + bend.y));
      col += fringeCol * fringe * 0.38;
      float fres = pow(1.0 - ndv, 2.8);
      col += vec3(0.45, 0.32, 0.85) * fres * 0.55;        // violet rim
      vec3 L1 = normalize(vec3(-0.5, 0.8, 0.6));
      vec3 L2 = normalize(vec3(0.7, -0.3, 0.5));
      col += pow(max(dot(n, L1), 0.0), 64.0) * 0.9;
      col += pow(max(dot(n, L2), 0.0), 36.0) * vec3(0.96, 0.62, 0.04) * 0.5;
      gl_FragColor = vec4(col, 1.0);
    }`
}));
bolt.position.x = phone ? 0 : 1.35;
bolt.position.y = phone ? 0.95 : 0;
scene.add(bolt);

let goalX = 0, goalY = 0;
addEventListener('pointermove', e => {
  if (reduced || e.pointerType === 'touch') return;
  goalY = (e.clientX / innerWidth - 0.5) * 0.48;   // ±14° approx
  goalX = (e.clientY / innerHeight - 0.5) * 0.30;
});

function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  waveUniforms.uAspect.value = w / h;
  const pr = renderer.getPixelRatio();
  target.setSize(Math.round(w * pr * 0.5), Math.round(h * pr * 0.5));
}
addEventListener('resize', resize); resize();

let running = true, raf = 0;
const clock = new THREE.Clock();
function renderOnce(t) {
  waveUniforms.uTime.value = t;
  bolt.position.y = (phone ? 0.95 : 0) + Math.sin(t * 1.25) * 0.05;
  bolt.rotation.y += ((goalY + Math.sin(t * 0.5) * 0.14) - bolt.rotation.y) * 0.05;
  bolt.rotation.x += ((goalX + Math.cos(t * 0.4) * 0.06) - bolt.rotation.x) * 0.05;
  renderer.setRenderTarget(target);
  renderer.render(waveScene, waveCam);
  renderer.setRenderTarget(null);
  renderer.autoClear = true;
  renderer.render(backdropScene, waveCam);
  renderer.autoClear = false;
  renderer.render(scene, camera);
  renderer.autoClear = true;
}
function frame() {
  if (!running) return;
  renderOnce(clock.getElapsedTime());
  raf = requestAnimationFrame(frame);
}
if (reduced) { bolt.rotation.y = 0.18; renderOnce(9); }
else frame();
new IntersectionObserver(es => {
  const vis = es[0].isIntersecting;
  if (vis && !running && !reduced) { running = true; frame(); }
  if (!vis) { running = false; cancelAnimationFrame(raf); }
}).observe(canvas);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { running = false; cancelAnimationFrame(raf); }
  else if (!reduced && !running) { running = true; frame(); }
});
</script>
</body></html>
```

Route A alternative: `MeshPhysicalMaterial` transmission 1, roughness
0.04, ior 1.8–2.2, dispersion 0.35–0.6, thickness = depth, dark
attenuation, procedural `RoomEnvironment` PMREM (no HDRI download),
waves as opaque scene geometry, `renderer.transmissionResolutionScale
= 0.5`. Physical dispersion is full-spectrum; the reel's two-hue split
is art direction Route B does better and cheaper. Optional synthesis:
dispersion breathes subtly or spikes with pointer speed — cap and smooth
it, never strobe.

## Mobile / touch

- Backdrop target 0.4–0.5×, DPR cap 1.5, bevel segments halved. Route B
  strongly preferred on phone; Route A is the expensive path.
- Pointer tilt → gentle auto-sway (device-orientation only behind
  permission); touch drag may tilt but `touch-action: pan-y` keeps
  scroll. Never require interaction to read the hero.
- Bolt shrinks/raises so headline + CTA clear it; waves dim behind copy.

## Accessibility / reduced motion

- `prefers-reduced-motion`: waves frozen at a composed phase, bolt at
  hero angle, one static render. Dispersion stays visible — it is
  material, not motion. No loop.
- Canvas `aria-hidden`; real DOM heading outside the refracted area.
  Contrast vs brightest wave crest + fringe.
- Lightning theme must not become flashing: cap/smooth any dispersion
  spike; no strobe, ever.

## Performance

- Cost = backdrop pass + bolt fill with 3 texture reads. Backdrop res
  scale first lever, then DPR, then wave octaves.
- Route A adds a transmission pass + physical-shader per-pixel cost.
- Pause off-screen/hidden; lazy-init after first paint; static poster
  (dark waves + bolt silhouette gradient) as no-WebGL fallback.

## Do / Don't

- Do bevel. No bevel = no bend = no fringe.
- Do keep waves in the render target the bolt samples, every frame.
- Don't exceed strength 0.35 / dispersion 1.1 — rainbow ghosts destroy
  legibility (opened reference limit).
- Don't put text behind the bolt expecting it to be read through glass.
- Don't brighten the backdrop to "show the glass" — black glass needs
  dark; the read is rim + specular + fringe.

## Combination notes

- Pairs with `micro-interactions` and mono spec labels; a
  `colour-flood-transition` in violet/amber can carry the identity into
  section two.
- Never with `05-liquid-metal`, `cursor-lens-refraction`, or
  `frosted-glass-glow` as a second glass story in the same viewport.
- Wave shader may borrow `ambient-shader-background` chassis tokens
  (DPR/grain/scrim); identity hues rebind via `color-palette-system`.

## What changed / spotted-source note

Pack #10 (Den Kravchu "10 effects you have to ask AI for", 2026-12-15).
Reel internals unknown; mechanism rebuilt from canonical references
above, no prompts or code copied. Bolt polygon, fringe tinting and idle
motion values are synthesis; strength/dispersion anchors are from the
opened Goodhandover reference.
