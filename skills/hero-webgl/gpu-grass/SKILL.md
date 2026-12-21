---
name: gpu-grass
description: "Build an interactive GPU grass hero \u2014 tens to hundreds of thousands of instanced tapered blades bent in the vertex shader by a downwind noise field, dented radially where the cursor combs through (push + flatten + colour shift) and springing back with a wobble when it leaves. Use as a single-screen hero surface, tiered budgets 25k phone to 350k desktop-high, stateless smoothed-pointer dent by default, poster fallback without WebGL2. This is the page's one heavy effect \u2014 never combine with another WebGL hero, never put reading copy or form fields over the dent zone, never quote a blade count without its tier, and under reduced motion freeze the wind and disable the dent."
---

# GPU Grass

The primary motion is a field of grass swaying in wind — any AI build reaches for a shader plane or a few hundred DOM blades and calls it a meadow. The secondary craft details it skips: **the cursor combs the grass** — blades inside the pointer radius push away, flatten and lighten, then **spring back with an overshoot wobble** when the cursor leaves — and the density is real geometry: instanced tapered blades bent by `tipness²` so roots stay planted while tips travel, with arc-length droop so bent blades keep their length. Instant snap-back reads as a mask, not grass; flat-colour blades read as plastic.

This is a hero-surface effect and the page's one heavy effect. It is not `scroll-driven-3d` particle morphing (points vs geometry), not `fluid-sim` (a solver vs an analytic wind field), and not a micro-interaction. Grass colour is a palette token — the reference demo is a **blue** meadow, not green.

## When to use

- A single-screen hero where the meadow is the interactive surface and headline/CTA float above in DOM (agency, game, festival, eco, playful product).
- When cursor combing can be discovered without instruction: grass reacts on first move, optional hint pill fades.
- Stylised palettes: blue/cyan meadow, sunset amber, monochrome ink — root→tip gradient + patch noise does the depth work.

## When NOT to use

- Behind reading copy, forms, or checkout — never put text or fields over the dent zone, and canvas must never eat CTA clicks.
- As a background texture on a content page; the fill-rate cost only earns its place as the hero.
- Alongside another WebGL/cursor hero in the same viewport (one heavy effect per page).
- Without the fallback ladder: poster without WebGL2, frozen still under reduced motion, tiered counts by device.
- Quoting "320,000 blades" as a universal target — that number lives only in the desktop-high tier (see What changed).

## Reference examples (researched 2026-12-14)

Honesty note: Den Kravchu's reel shows a GetLayers demo; its internals are not observable and never claimed here. The catalogue page was opened (copy only); parameters come from these public equivalents, mostly snippet-level.

- **GetLayers — Longplay** (reel demo) — **opened, catalogue copy only**: "A single screen of blue meadow you can comb with your cursor… cyan motes rising through a cumulus sky… frosted pills and hairlines… around a script headline." Verifies single-screen hero, blue stylised meadow, combing as headline interaction. No blade count, no tech: https://www.getlayers.ai/layer/longplay
- **SimonDev Quick_Grass** (DeepWiki summary) — **snippet.** 300,000+ blades, instanced plane expanded in vertex shader, radial player push with falloff radius 2.5 world units, LOD fade. Existence proof ~300k interactive blades run in browser WebGL: https://deepwiki.com/simondevyoutube/Quick_Grass/4-grass-rendering-system
- **Codrops — How to Make the Fluffiest Grass With Three.js** — **snippet** (via summary). Alpha-card clumps hit trouble before 500k on one mesh; chunking into 16×16 InstancedMeshes for frustum culling reached 1M on a MacBook. Lesson: chunking + culling + LOD, not raw count, is the performance story: https://idevie.com/web-development/how-to-make-the-fluffiest-grass-with-three-js
- **Alvaro Sabu — Animating Grass with Wind in TSL** — **snippet** (open failed; search extract only). 10,000 instanced blades, `tipness` attribute weighting bend, Bruno Simon wind field (angle π·0.6, position frequency 0.5, strength 0.45), arc droop ≈ |w|²/2h capped 0.35h: https://alvarosabu.dev/blog/animating-grass-with-wind-in-tsl/
- **threejs-field-grass** (GitHub) — **snippet.** 18,000 tufts / 126,000 blades in one draw (7 blades per authored tuft), quality tiers, settling wake. Shows the counting ambiguity: "blades" can be geometry-multiplied, not instances.
- **Living Grass Field template** — **snippet.** Tens of thousands of instanced Bezier blades, per-blade GPU springs, adaptive quality, static illustration fallback without WebGL2, checked at 390px. Closest to the hero use-case: https://skillbay.dev/skills/living-grass-field
- **Grass interaction canon** — **snippets.** ZLZ Env Shader: bend away + spring back, push + flatten strengths, up to 8 interactors: https://zlz-studio.github.io/env/grass/grass-interaction/ · Fyn engine: 9 verts/4 segments per blade, 32 bytes/instance, bend ∝ t², chunked LOD shrink-fade: https://www.drifffyns.com/research/fyn-engine.pdf

## Design tokens

| Token | Value |
|---|---|
| Blade geometry | Tapered strip, 3–5 segments (7–11 verts); 3 verts far LOD; opaque, not alpha cards |
| Instance data | Anchor XZ + rotation + height/width scale + colour variation + phase, packed 2×vec4 (32B) |
| Placement | Jittered grid / Poisson-ish scatter + density mask, prefix-stable ordering (tier cut = count cut) |
| Wind field | 2-octave noise scrolled downwind; strength ~0.45, position freq ~0.5, time freq ~0.5 (world-unit dependent) |
| Bend weighting | Displacement × tipness² (0 root → 1 tip); droop ≈ min(|w|²/2h, 0.35h) |
| Dent radius | 1.2–2.5 world units at hero scale (≈120–220px screen), falloff (1−d/r)² smoothstep |
| Dent push/flatten | Tip push 0.5–1.0× blade height at centre, biased by pointer velocity; flatten lowers tip 30–60% |
| Dent colour | Flattened blades lighten +5–10% or the dent is invisible at glancing angles |
| Spring-back | Stateless: smoothed pointer uniform lerp 0.12–0.2/frame + decaying wobble; stateful variant: spring ω≈8–12, ζ≈0.25–0.4, settle 0.6–1.0s |
| Colour | Root dark/AO → tip light gradient (pow ~1.35) + patch-noise hue shift; palette token, not "green" |
| Chunking | 4×4 to 16×16 chunks, frustum-culled, LOD shrink-fade by distance/rank (production >150k) |
| DPR cap | 1.5–1.75 desktop, 1.25–1.5 phone — fill rate is the real cost |
| Budgets | 200–350k desktop high · 80–150k desktop mid · 25–60k phone · poster low/no-WebGL2 |

**Dent architecture — the key decision.** *Stateless* (default, recipe below): bend = f(distance to a smoothed pointer ground-position uniform). Spring-back is faked by lerping the uniform plus a decaying wobble term; zero per-blade state, plain WebGL2 vertex shader, one uniform update per frame, limited trail memory. *Stateful* (advanced variant): a dent/trail texture stamped by the pointer and decayed per frame, or per-blade GPU springs (WebGPU compute) — true combing trails and wobble, at the cost of complexity and a fallback path. Teach stateless first.

## Build recipe

Three.js instanced blades, stateless dent, tiered counts with prefix-stable scatter, adaptive step-down, poster fallback. Headline/CTA are DOM above the canvas; the canvas listens on window so UI clicks are never eaten.

```html
<section class="hero">
  <div class="poster" aria-hidden="true"></div>
  <canvas id="grass" aria-hidden="true"></canvas>
  <div class="hero-copy">
    <h1>Comb the meadow.</h1>
    <a class="cta" href="#start">Start</a>
  </div>
</section>

<style>
  .hero { position: relative; min-height: 100svh; overflow: hidden; touch-action: pan-y;
    background: linear-gradient(180deg, #bfe3ff 0%, #7fb6e8 45%, #2e6fb7 100%); }
  .poster { position: absolute; inset: 0;
    background: linear-gradient(180deg, transparent 40%, #1d4e89 78%, #123a6b 100%); }
  #grass { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
  .hero-copy { position: relative; z-index: 1; padding: 14vh 8vw; color: #fff;
    font-family: Georgia, serif; pointer-events: none; }
  .hero-copy .cta { pointer-events: auto; }
</style>

<script type="importmap">
{ "imports": { "three": "https://unpkg.com/three@0.160.0/build/three.module.js" } }
</script>
<script type="module">
import * as THREE from 'three';

const canvas = document.getElementById('grass');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Tiered budgets: the reel's 320k lives only in desktop-high.
function pickTier() {
  const mobile = matchMedia('(pointer: coarse)').matches || innerWidth < 768;
  const cores = navigator.hardwareConcurrency || 4;
  const mem = navigator.deviceMemory || 4;
  if (mobile) return { count: 40000, dpr: 1.5 };
  if (cores >= 8 && mem >= 8) return { count: 320000, dpr: 1.75 };
  if (cores >= 4) return { count: 120000, dpr: 1.5 };
  return { count: 60000, dpr: 1.25 };
}
const MAX = 350000;
const tier = pickTier();
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  if (!renderer.capabilities.isWebGL2) throw new Error('no webgl2');
} catch (e) {
  canvas.remove(); // poster fallback stays, layout identical
  throw e;
}
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, tier.dpr));

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8fc3ee);
const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 120);
camera.position.set(0, 5.5, 15);
camera.lookAt(0, 1.2, -8);

// Blade: tapered strip, 4 segments, position.x = width offset, position.y = tipness
function bladeGeometry() {
  const rows = 5, pos = [], idx = [];
  for (let i = 0; i < rows; i++) {
    const t = i / (rows - 1), w = 0.5 * Math.pow(1 - t, 0.7);
    pos.push(-w, t, 0, w, t, 0);
    if (i < rows - 1) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  return g;
}
// Prefix-stable jittered scatter: tier cut / adaptive step-down = count cut
const data = new Float32Array(MAX * 4); // x, z, scale, rotation
const vars = new Float32Array(MAX * 2); // colour variation, phase
let seed = 42;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const cols = Math.ceil(Math.sqrt(MAX * 1.6)), rowsN = Math.ceil(MAX / cols);
for (let i = 0; i < MAX; i++) {
  const gx = i % cols, gz = Math.floor(i / cols);
  data[i * 4] = -32 + (gx / cols) * 64 + (rand() - 0.5) * 0.35;
  data[i * 4 + 1] = -34 + (gz / rowsN) * 46 + (rand() - 0.5) * 0.35;
  data[i * 4 + 2] = 0.8 + rand() * 0.7;          // height scale
  data[i * 4 + 3] = rand() * Math.PI;            // rotation
  vars[i * 2] = rand(); vars[i * 2 + 1] = rand() * 6.283;
}
const geo = bladeGeometry();
geo.setAttribute('iData', new THREE.InstancedBufferAttribute(data, 4));
geo.setAttribute('iVar', new THREE.InstancedBufferAttribute(vars, 2));
geo.instanceCount = tier.count;

const uniforms = {
  uTime: { value: 0 },
  uPointer: { value: new THREE.Vector3(999, 999, 2.0) }, // x, z, radius
  uPointerVel: { value: new THREE.Vector2(0, 0) },
  uDent: { value: 0 },    // smoothed dent strength 0..1
  uWobble: { value: 0 },  // decaying spring-back wobble amplitude
  uRoot: { value: new THREE.Color(0x14406e) },
  uTip: { value: new THREE.Color(0x7fd4ff) }
};
const mat = new THREE.ShaderMaterial({
  uniforms, side: THREE.DoubleSide,
  vertexShader: `
    attribute vec4 iData; attribute vec2 iVar;
    uniform float uTime, uDent, uWobble;
    uniform vec3 uPointer; uniform vec2 uPointerVel;
    varying float vTip; varying float vVar; varying float vDent; varying float vPatch;
    float noise(vec2 p){ return sin(p.x*1.7+sin(p.y*2.3))*0.5
                               + sin(p.y*1.3+sin(p.x*1.9))*0.5; }
    void main(){
      float tip = position.y; vTip = tip; vVar = iVar.x;
      float h = 1.5 * iData.z;
      float c = cos(iData.w), s = sin(iData.w);
      vec3 p = vec3(position.x * 0.09 * iData.z, tip * h, 0.0);
      p = vec3(p.x * c, p.y, -p.x * s);
      vec2 anchor = iData.xy;
      vPatch = noise(anchor * 0.08);
      float bendW = tip * tip; // tipness^2: roots planted, tips travel
      // ambient wind: 2-octave noise scrolled downwind
      vec2 windDir = vec2(0.83, 0.55);
      float gust = noise(anchor * 0.5 - windDir * uTime * 0.9)
                 + 0.5 * noise(anchor * 1.1 - windDir * uTime * 1.7);
      vec2 bend = windDir * (0.16 + 0.22 * gust) * h;
      // stateless dent: radial push + flatten around smoothed pointer
      vec2 toBlade = anchor - uPointer.xy;
      float d = length(toBlade);
      float fall = pow(clamp(1.0 - d / uPointer.z, 0.0, 1.0), 2.0) * uDent;
      vDent = fall;
      vec2 pushDir = d > 0.001 ? toBlade / d : vec2(0.0, 1.0);
      pushDir = normalize(pushDir + uPointerVel * 0.35); // combing bias
      bend += pushDir * fall * 0.85 * h;
      // spring-back wobble after the cursor leaves
      bend += pushDir * sin(uTime * 11.0 + iVar.y) * uWobble * fall * 0.4 * h;
      vec2 disp = bend * bendW;
      p.xz += disp;
      p.y -= min(dot(disp, disp) / (2.0 * h), 0.35 * h); // arc-length droop
      p.y *= 1.0 - fall * 0.45 * tip;                    // flatten
      vec3 world = vec3(anchor.x + p.x, p.y, anchor.y + p.z);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(world, 1.0);
    }`,
  fragmentShader: `
    uniform vec3 uRoot, uTip;
    varying float vTip; varying float vVar; varying float vDent; varying float vPatch;
    void main(){
      vec3 col = mix(uRoot, uTip, pow(vTip, 1.35));
      col *= 0.85 + vVar * 0.3 + vPatch * 0.08;  // per-blade + patch variation
      col *= 1.0 + vDent * 0.09;                // flattened blades catch light
      gl_FragColor = vec4(col, 1.0);
    }`
});
scene.add(new THREE.Mesh(geo, mat));

function resize() {
  const w = canvas.clientWidth, hgt = canvas.clientHeight;
  renderer.setSize(w, hgt, false);
  camera.aspect = w / hgt; camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

// Pointer → ground-plane position; smoothed uniform fakes the spring
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
const target = new THREE.Vector2(999, 999), smooth = new THREE.Vector2(999, 999);
let dentTarget = 0, lastPointer = performance.now();
addEventListener('pointermove', (e) => {
  if (reduced) return;
  ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const t = -ray.ray.origin.y / ray.ray.direction.y;
  if (t > 0) {
    const hit = ray.ray.origin.clone().addScaledVector(ray.ray.direction, t);
    target.set(hit.x, hit.z); dentTarget = 1; lastPointer = performance.now();
  }
}, { passive: true });

const steps = [350000, 320000, 200000, 120000, 80000, 50000, 30000];
let ema = 16, raf = 0, last = performance.now();
function frame(now) {
  raf = requestAnimationFrame(frame);
  const dt = Math.min((now - last) / 1000, 0.05); last = now;
  uniforms.uTime.value += dt;
  if (now - lastPointer > 900) dentTarget = 0; // cursor gone: spring back
  const prevDent = uniforms.uDent.value;
  uniforms.uDent.value += (dentTarget - prevDent) * Math.min(1, dt * 7);
  if (dentTarget === 0 && prevDent > 0.05 && uniforms.uDent.value <= 0.05)
    uniforms.uWobble.value = 1; // release triggers wobble
  uniforms.uWobble.value *= Math.exp(-dt * 3.2);
  const vel = target.clone().sub(smooth);
  smooth.lerp(target, Math.min(1, dt * 9)); // lerp ~0.15/frame at 60fps
  uniforms.uPointer.value.set(smooth.x, smooth.y, 2.0);
  uniforms.uPointerVel.value.copy(vel.multiplyScalar(0.08));
  renderer.render(scene, camera);
  // adaptive quality: step density down, never hitch mid-interaction
  ema = ema * 0.95 + (dt * 1000) * 0.05;
  if (ema > 24 && geo.instanceCount > steps[steps.length - 1]) {
    const next = steps.find(s => s < geo.instanceCount);
    if (next) { geo.instanceCount = next; ema = 16; }
  }
}
if (reduced) {
  uniforms.uTime.value = 0; // frozen still, no wind, no dent
  renderer.render(scene, camera);
} else {
  raf = requestAnimationFrame(frame);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else { last = performance.now(); raf = requestAnimationFrame(frame); }
  });
}
</script>
```

Production notes: above ~150k blades, split the field into 4×4–16×16 chunk meshes (same material, per-chunk instance ranges) for frustum culling, and add LOD shrink-fade for distant chunks — chunking, not raw count, is what makes 300k+ survivable. For true combing trails, upgrade to the stateful dent texture (stamp pointer into a field texture, decay per frame, sample in the vertex shader). Swap `uRoot`/`uTip` for the brand palette; add cyan motes or a script headline in DOM, not in the shader.

## Mobile / touch

- Touch drag combs, but must not hijack scroll: `touch-action: pan-y` on the hero, vertical scroll wins; a tap creates a brief dent pulse.
- Budgets drop hard (25–60k phone, DPR ≤1.5, 3-segment blades, no stateful trail).
- Portrait FOV shows less field — reduce field depth/radius before reducing density, so near grass stays lush.
- Static meadow poster without WebGL2 or on very low tier; headline/CTA identical over it.

## Accessibility

- Canvas is `aria-hidden`; all copy and CTA are DOM above it. Grass is decoration, never a control — keyboard users lose nothing and no information lives in dent state.
- Pointer-events discipline: canvas listens on window, UI above receives its own clicks.
- `prefers-reduced-motion`: freeze wind time, disable dent response, render one still frame or the poster. Ambient full-screen sway is precisely what the preference targets.
- Keep gust frequency low; no high-frequency flutter or strobing colour bands at field scale (photosensitivity-adjacent).

## Performance

| Tier | Blades (instances) | Notes |
|---|---|---|
| Desktop high (discrete / Apple silicon) | 200,000–350,000 | The 320k claim lives here only; DPR ≤1.75, chunked |
| Desktop mid / integrated | 80,000–150,000 | DPR ≤1.5 |
| Phone | 25,000–60,000 | DPR ≤1.5, fewer segments, no stateful trail |
| Low / no WebGL2 | 0 — poster | Static illustration, same layout |

- One instanced draw per chunk/layer; per-frame CPU cost is a few uniforms (time, pointer, dent). Vertex cost scales with blades×verts (320k × 9 verts ≈ 2.9M verts, 2.24M triangles); fragment overdraw of overlapping blades usually dominates — opaque tapered blades are cheaper than alpha cards.
- Shadows double the cost: skip them, fake depth with the root AO gradient.
- Adaptive quality: measure frame time, step density down via prefix-stable scatter (a count change, no rebuild), never hitch mid-interaction. Pause off-screen and on hidden tab.

## Do / Don't

- Do bend by tipness² with arc droop; roots planted, length preserved.
- Do push + flatten + lighten in the dent, biased by pointer velocity — that trio is "combing".
- Do spring back with a decaying wobble; instant snap-back reads as a mask.
- Do treat colour as a brand token (blue meadow) with root→tip gradient and patch noise.
- Don't quote a blade count without its tier, or ship desktop counts to phones.
- Don't use flat-colour blades, alpha-card overdraw, or real shadow maps for the field.
- Don't put reading copy or form fields over the dent zone, or let the canvas eat CTA clicks.
- Don't combine with another WebGL hero in the same viewport.

## Combination notes

- This is the page's hero effect and its one heavy effect; combine with light DOM only — `text-reveal` headline, frosted-pill UI, a `micro-interactions` CTA layer.
- Counts as the hero in the 3–5 effects-per-page budget; no second cursor-chaser (image trail, fluid, ripple) shares the viewport — the dent already owns the cursor.
- Identity comes from `design-md` + `color-palette-system`: meadow root/tip, sky and UI pills are palette tokens, and the script/display headline pairing comes from `font-pairing-system`.

## What changed from the reel claim

- **"320,000 blades" is unverified reel narration** — the GetLayers catalogue page for the Longplay demo states no count, and Den's/GetLayers' internals were never observable. The arithmetic (320k × 7 triangles ≈ 2.24M triangles/frame before overdraw) makes it realistic **only as a desktop-high tier** with chunking/LOD; integrated GPUs and phones cannot hold it at full-screen DPR. Independent snippet support: SimonDev runs 300k+, the Codrops author hit trouble before 500k unchunked and reached 1M chunked on a MacBook, foliage guidelines put desktop-mid ~200k and mobile ~50k (one author's targets, not measurements).
- **Counting ambiguity:** tuft geometry multiplies "blades" without instances (18k tufts = 126k blades in one reference), so a reel number may count either. This skill teaches tiered instance budgets (25k–350k) and never states 320,000 as the demo's spec or a target for all devices.
- The demo's meadow is **blue** with cyan motes and a script headline per catalogue copy — colour is taught as a brand token, not natural green. All shader parameters come from the public equivalents above, not from the reel.
