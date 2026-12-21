---
name: bloom-glow
description: "Build a dark hero where one emissive orb/core bleeds real light into the surrounding darkness \u2014 halo spilling over nearby edges and type \u2014 using a Three.js EffectComposer chain (RenderPass \u2192 UnrealBloomPass \u2192 OutputPass) with HDR threshold discipline so only the orb blooms. Use when a glowing object must light its scene, not merely sit on a backdrop. Limits \u2014 one composer per page, fill-bound on phones, headline kept outside the halo or strength capped; a backdrop-only ambience is ambient-shader-background, an additive sprite sun is solar-swell."
---

# Bloom Glow

A glowing orb whose light **bleeds** — the halo is not painted on, it is
computed from the rendered frame: bright pixels are extracted, blurred
through five mip levels, and added back over the scene, so the glow
spills across whatever is near it (a ring, an edge, the shoulder of a
letterform) and occludes correctly. That is the difference from a CSS
blur or a radial-gradient sticker.

The craft detail AI usually skips is **HDR threshold discipline**.
Bloom selectivity is not a mask you draw; it is a luminance budget you
enforce across the whole scene:

- The composer renders into a **HalfFloat** target, so the scene lives
  in linear HDR and values above 1.0 survive until `OutputPass` does
  tone mapping + sRGB conversion at the very end. Put `OutputPass`
  last, always — tone-map earlier and there is nothing >1 left to bloom.
- `UnrealBloomPass` high-passes by luminance
  (`0.2126R + 0.7152G + 0.0722B`) above a threshold, blurs the result
  through 5 mip levels starting at half resolution, and composites it
  back additively.
- So: **orb emissive intensity 2–4** (luminance comfortably >1),
  **everything else below 1.0**, **threshold ≈ 0.85–1.0**. Only the orb
  crosses the line, only the orb blooms. If a lit surface, a white
  headline rendered in-scene, or a specular highlight crosses the
  threshold, it will bloom too — that is a lighting bug, not a bloom
  bug. Fix the budget first.
- Only when the budget genuinely cannot hold (bright product surfaces
  that must stay bright *and* not glow) reach for the heavier selective
  routes: darken non-bloom meshes / use layers with a second render, or
  an emissive MRT pass. Do not start there.
- Pulse = breathing light: modulate `emissiveIntensity` ±15% on a slow
  sine and drive bloom `strength` on the **same phase**, so core and
  halo swell together. Check headline contrast at the pulse peak, not
  at rest.

Parameter feel (synthesis, tuned — see source note): `strength`
0.6–1.5 for a hero (2+ turns into dreamy haze and washes type),
`radius` 0.4–0.8 for a wide soft halo (low radius = tight neon edge),
`threshold` 0.85–1.0.

## When to use

- A dark hero/product moment where one object is the light source: an
  orb, core, lamp, reactor, glowing product detail — and its light must
  spill over neighbouring geometry or type.
- Launch/AI/audio pages where "energy" is the brand register and a flat
  gradient reads as dead.
- As a finishing layer over an existing dark Three.js hero that already
  has an emissive focal object (the composer chain is the reusable
  part; keep the scene's own skill for the object).

## When NOT to use

- **Backdrop ambience only** — aurora, caustics, a calm living field
  behind the headline with no focal object: `ambient-shader-background`.
  Router: *backdrop ambience → ambient; an object's light bleeding over
  the scene/type → bloom-glow.*
- **A stylised sun/disc with additive sprite rays** as a graphic motif:
  `solar-swell` (and holo-style additive sprites generally). Those fake
  glow with sprites; they do not teach or need a composer.
- Light theme, or a scene where everything is bright — bloom needs
  darkness to read; on a bright page it is invisible cost.
- Behind dense body copy, or stacked with another heavy WebGL hero.
  One composer per page.
- If a CSS radial gradient honestly sells it (small card, icon glow,
  no occlusion) — use the cheap tier below and skip the pipeline.

## Reference examples

Honesty note: these are **snippet-level** references — search-result
descriptions were read, not the full pages, and the originating reel's
internals are not claimed. The mechanism below is standard
`UnrealBloomPass` practice; the parameter ranges are synthesis, tuned,
not quoted from a source.

- Selective bloom, measured — HDR threshold ≈1, four methods compared:
  https://www.3d-asset.com/guides/threejs-selective-bloom-glowing-windows/
- Bloom demo — threshold/strength/radius controls, emissive >1:
  https://threejsdemos.com/demos/postfx/bloom
- Bloom and glow — luminance weights, 5 blur levels:
  https://hectal.in/3d-web/topic/phase-15/bloom-and-glow

## Design tokens

Rebind to the project palette (`design-md` colours) — the discipline
(luminance budget) is fixed, the hues are not.

| Token | Value | Notes |
|---|---|---|
| `--bg` | `#05060a` | Near-black blue; pure `#000` makes the halo edge harsh |
| `--ink` | `#f4f1ea` | Headline, DOM-side (never in-scene, never blooms) |
| `--muted` | `#9aa0b4` | Body copy; verify contrast at pulse peak |
| `--orb` | `#ffb347` | Emissive colour; luminance ≈0.73 before intensity |
| `--orb-intensity` | `3.0` (pulse 2.55–3.45) | ×emissive → luminance ≈2.2, safely >1 |
| `--bloom-threshold` | `0.9` | Range 0.85–1.0; below every non-orb surface's peak |
| `--bloom-strength` | `0.9` (pulse ±15%) | Hero range 0.6–1.5; 2+ = haze, washes type |
| `--bloom-radius` | `0.65` | 0.4–0.8 wide halo; lower = tight neon |
| `--surface` | `#1a1d2e` | Ring/geometry albedo — dark enough to stay <1 lit |
| `--dpr-cap` | `1.5` phone / `1.75` desktop | Bloom is fill-bound; see Performance |
| `--pulse-period` | `~5.2s` | Slow sine; never a flicker (see Accessibility) |

Layout rule that is really a token: the headline sits **outside the
halo radius** (orb offset to one side on desktop, above the copy on
mobile), or strength is capped until contrast passes at pulse peak.
Type under the halo core is unreadable by construction.

## Build recipe

Complete working page. Three.js via importmap; composer chain
`RenderPass → UnrealBloomPass → OutputPass` from `examples/jsm`;
emissive orb with luminance >1 in a dark scene; DOM type outside the
halo; same-phase pulse; strength/radius controls. The render target is
created explicitly — HalfFloat for HDR, `samples: 4` to restore the
MSAA the composer otherwise loses (WebGL2).

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Bloom Glow — hero</title>
<style>
  :root{
    --bg:#05060a; --ink:#f4f1ea; --muted:#9aa0b4; --orb:#ffb347;
  }
  *{box-sizing:border-box}
  html,body{margin:0;height:100%}
  body{background:var(--bg);color:var(--ink);
       font-family:system-ui,-apple-system,"Segoe UI",sans-serif;
       overflow:hidden}
  #stage{position:fixed;inset:0}
  #stage canvas{display:block;width:100%;height:100%}
  .copy{position:fixed;left:clamp(20px,6vw,84px);top:50%;
        transform:translateY(-50%);max-width:min(34rem,80vw);
        pointer-events:none}
  .copy h1{font-size:clamp(2.4rem,6vw,4.6rem);line-height:1.02;
           margin:0 0 1rem;letter-spacing:-.02em}
  .copy p{color:var(--muted);font-size:1.05rem;line-height:1.55;margin:0}
  .controls{position:fixed;right:clamp(16px,4vw,40px);
            bottom:clamp(16px,4vh,36px);display:grid;gap:.7rem;
            background:rgba(10,12,20,.62);border:1px solid #23273d;
            border-radius:14px;padding:14px 16px;backdrop-filter:blur(8px)}
  .controls label{display:grid;gap:.3rem;font-size:.8rem;
                  letter-spacing:.06em;text-transform:uppercase;
                  color:var(--muted)}
  .controls input[type="range"]{width:180px;accent-color:var(--orb)}
  .controls input:focus-visible{outline:2px solid var(--orb);
                               outline-offset:3px}
  @media (max-width:720px){
    .copy{top:auto;bottom:118px;transform:none;left:20px;right:20px}
    .controls{left:20px;right:20px}
    .controls input[type="range"]{width:100%}
  }
</style>
<script type="importmap">
{
  "imports": {
    "three": "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js",
    "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/"
  }
}
</script>
</head>
<body>
<div id="stage" aria-hidden="true"></div>

<main class="copy">
  <h1>Light you can<br>feel in the room.</h1>
  <p>One emissive core, a real post-process halo, and type kept
     outside the bleed — checked at the pulse peak.</p>
</main>

<div class="controls" role="group" aria-label="Bloom controls">
  <label>Strength
    <input id="strength" type="range" min="0" max="1.8" step="0.01" value="0.9">
  </label>
  <label>Radius
    <input id="radius" type="range" min="0" max="1" step="0.01" value="0.65">
  </label>
</div>

<script type="module">
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const stage = document.getElementById('stage');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const coarse = matchMedia('(pointer: coarse)').matches;
const DPR_CAP = coarse ? 1.5 : 1.75;          // bloom is fill-bound

const renderer = new THREE.WebGLRenderer({ antialias: false });
renderer.setClearColor(0x05060a, 1);
stage.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x05060a);

const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 60);
camera.position.set(0, 0, 9);

// --- The orb: the ONLY thing allowed above luminance 1 -------------
const orbMat = new THREE.MeshStandardMaterial({
  color: 0x000000,                 // albedo black: it emits, not reflects
  emissive: new THREE.Color(0xffb347),
  emissiveIntensity: 3.0,          // luminance ~2.2 -> crosses threshold
  roughness: 1
});
const orb = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 64), orbMat);
scene.add(orb);

// A dark ring for the halo to spill over. Albedo stays near-black so
// even lit, its luminance remains < 1 and it never blooms itself.
const ring = new THREE.Mesh(
  new THREE.TorusGeometry(1.85, 0.055, 24, 160),
  new THREE.MeshStandardMaterial({
    color: 0x1a1d2e, roughness: 0.35, metalness: 0.2
  })
);
ring.rotation.x = Math.PI / 2.6;
scene.add(ring);
const group = new THREE.Group();
group.add(orb, ring);
scene.add(group);

// Gentle spill light so nearby geometry feels lit by the orb.
// Kept weak: surfaces must stay below the bloom threshold.
const spill = new THREE.PointLight(0xffb347, 14, 0, 2);
scene.add(spill);
scene.add(new THREE.AmbientLight(0x2a2f4a, 0.6));

// --- Composer: RenderPass -> UnrealBloomPass -> OutputPass ---------
// Explicit target: HalfFloat keeps HDR values >1 alive until
// OutputPass; samples:4 restores MSAA (composer loses the default
// canvas antialiasing — bloom hides most aliasing, not all).
const target = new THREE.WebGLRenderTarget(1, 1, {
  type: THREE.HalfFloatType,
  samples: 4
});
const composer = new EffectComposer(renderer, target);
composer.addPass(new RenderPass(scene, camera));

const bloom = new UnrealBloomPass(
  new THREE.Vector2(innerWidth, innerHeight),
  0.9,    // strength — hero range 0.6-1.5
  0.65,   // radius   — 0.4-0.8 wide halo
  0.9     // threshold — only the orb (luminance ~2.2) crosses it
);
composer.addPass(bloom);
composer.addPass(new OutputPass());   // tone map + sRGB, LAST, always

// --- Controls --------------------------------------------------------
const strengthInput = document.getElementById('strength');
const radiusInput = document.getElementById('radius');
let baseStrength = parseFloat(strengthInput.value);
strengthInput.addEventListener('input', () => {
  baseStrength = parseFloat(strengthInput.value);
  if (reduced.matches) renderOnce();
});
radiusInput.addEventListener('input', () => {
  bloom.radius = parseFloat(radiusInput.value);
  if (reduced.matches) renderOnce();
});

// --- Layout: type outside the halo -----------------------------------
function resize() {
  const w = innerWidth, h = innerHeight;
  const dpr = Math.min(devicePixelRatio || 1, DPR_CAP);
  renderer.setPixelRatio(dpr);
  renderer.setSize(w, h);
  composer.setPixelRatio(dpr);
  composer.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  // Desktop: orb right, copy left. Portrait: orb up, copy below.
  if (camera.aspect > 1.05) group.position.set(2.1, 0.1, 0);
  else group.position.set(0, 1.55, 0);
  spill.position.copy(group.position);
  if (reduced.matches) renderOnce();
}
addEventListener('resize', resize);

// --- Pulse: core and halo breathe on the same phase ------------------
const clock = new THREE.Clock();
let running = false, visible = true;

function frame() {
  if (!running) return;
  requestAnimationFrame(frame);
  const t = clock.getElapsedTime();
  const pulse = Math.sin(t * 1.2);            // ~5.2s period, no flicker
  orbMat.emissiveIntensity = 3.0 * (1 + 0.15 * pulse);
  bloom.strength = baseStrength * (1 + 0.15 * pulse);
  ring.rotation.z = t * 0.12;
  composer.render();
}

function renderOnce() {
  // Reduced motion: a composed still — fixed mid strength, no pulse.
  orbMat.emissiveIntensity = 3.0;
  bloom.strength = baseStrength;
  composer.render();
}

function syncPlayback() {
  const shouldRun = visible && !document.hidden && !reduced.matches;
  if (shouldRun && !running) { running = true; clock.start(); frame(); }
  else if (!shouldRun) {
    running = false;
    if (reduced.matches) renderOnce();
  }
}

new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  syncPlayback();
}).observe(stage);
document.addEventListener('visibilitychange', syncPlayback);
reduced.addEventListener('change', syncPlayback);

resize();
syncPlayback();
</script>
</body>
</html>
```

Recipe notes:

- **Fresnel core variant:** swap the orb material for a shader whose
  emissive falls off toward the rim (`pow(dot(normal, viewDir), k)`),
  so the centre is hottest and the edge melts into the halo. Same
  budget rule: centre luminance >1, rim may drop below threshold —
  that gradient is what makes it read as a light source, not a ball.
- **Selective bloom, only when needed:** if lit surfaces must cross
  the threshold without glowing, darken non-bloom meshes (swap to a
  black material), render the bloom pass, restore, and composite — or
  use layers / an emissive MRT. Heavier and fiddlier; the luminance
  budget solves most heroes.
- **Cheap tier (glow card):** no composer at all — an additive
  radial-gradient sprite/card behind the orb:
  `background: radial-gradient(circle, rgba(255,179,71,.55), transparent 65%)`
  with `mix-blend-mode: screen`, pulsed via opacity. Keeps default
  MSAA, costs almost nothing, and is the right phone fallback when fps
  sags. It looks stamped up close and wrong when geometry occludes the
  orb — that is the trade, stated plainly.
- Controls in the recipe are a tuning aid; ship them only if the page
  is a demo/configurator. Otherwise bake the tuned values as tokens.

## Mobile

- DPR cap **1.5** on coarse pointers (1.75 desktop). Bloom is
  fill-bound: every pixel pays for the mip chain, so resolution is the
  lever, not geometry.
- Portrait layout moves the orb above the copy — never leave the
  headline under the halo on a narrow screen, where "outside the halo"
  horizontally does not exist.
- If fps still sags on a low-end phone, drop to the glow-card tier
  (above) rather than shrinking the hero into mush. Decide by measured
  frame time, not by device sniffing alone.
- Pause off-screen (`IntersectionObserver`) and on `visibilitychange`
  — a hero composer running behind a scrolled-past page is pure
  battery cost. The recipe does both.
- Touch: the orb needs no pointer interaction; do not add drag-orbit
  that fights page scroll. Sliders, if shipped, are native range
  inputs — large enough targets, keyboard-operable for free.

## Accessibility / reduced motion

- `prefers-reduced-motion`: static orb at fixed mid strength, no
  pulse, no ring rotation — a composed still, not a black hole. The
  recipe renders once and re-renders on control input / resize.
- The canvas is decorative (`aria-hidden="true"`); all meaning lives
  in the DOM copy. Never convey information by glow colour/intensity
  alone.
- Pulse period ~5s, amplitude ±15%: a breath, nowhere near flashing
  thresholds. Never strobe bloom strength.
- Contrast: verify headline/body against the background **at pulse
  peak** with the halo at its widest — the frame the user actually
  reads through. If it fails, move the type or cap strength; do not
  add a text shadow and call it solved.
- Shipped controls get real `<label>`s and a visible focus ring
  (recipe included); range inputs keep native keyboard behaviour.

## Performance

- **Composer MSAA:** rendering through `EffectComposer` bypasses the
  canvas's default antialiasing. On WebGL2, pass a render target with
  `samples: 4` (recipe does) or accept aliasing on the orb's rim —
  bloom hides most of it, hard ring edges still crawl.
- **DPR caps** 1.5 phone / 1.75 desktop, applied to *both* renderer
  and composer (`composer.setPixelRatio` + `setSize`).
- **Half-res option:** `UnrealBloomPass` already starts its mip chain
  at half resolution; if more headroom is needed, render the composer
  at a lower pixel ratio (e.g. 1.0–1.25) — bloom softness hides the
  downscale better than almost any other effect. Measure before/after.
- One composer per page. A second bloom hero doubles the fill cost
  for a fraction of the impact; reuse the glow-card tier elsewhere.
- Dispose geometries/materials/targets when the hero unmounts in an
  SPA; a leaked HalfFloat target at capped DPR is still megabytes.
- Budget check: if the scene needs selective-bloom double renders to
  look right, the luminance budget was probably wrong — recheck
  emissive/lit values before paying for the second render.

## Do / Don't

**Do**

- Enforce the luminance budget: orb 2–4 emissive, everything else <1,
  threshold 0.85–1.0 — and recheck it whenever lighting changes.
- Keep `OutputPass` last; HalfFloat target; MSAA samples on WebGL2.
- Pulse core and halo on the same phase; check contrast at the peak.
- Keep type outside the halo radius (side on desktop, below on
  portrait) or cap strength until contrast passes.
- Pause off-screen/hidden; cap DPR; offer the glow-card tier as the
  honest low-end fallback.

**Don't**

- Don't raise strength to 2+ to "make it pop" — that is haze that
  washes type and flattens the scene. Raise emissive intensity or
  radius instead.
- Don't put the headline in-scene (text geometry/sprites) where it can
  cross the threshold and bloom into mush.
- Don't fake it with CSS blur on a bright div and call it bloom — no
  occlusion, no spill, stamped edges. Use the glow card knowingly or
  the real pipeline.
- Don't stack with another heavy WebGL hero / ambient shader at full
  strength; pick one light story per page.
- Don't strobe or fast-pulse the glow; breathing only.

## Combination

- **`design-md`** — orb colour, ink, and background come from the
  project identity tokens; this skill owns only the luminance budget.
- **Existing dark 3D heroes** (`liquid-metal`, product scenes): the
  composer chain bolts on as a finishing layer — give the focal object
  an emissive accent >1 and let the rest of the scene stay under
  threshold. Re-audit every lit surface after adding it.
- **`ambient-shader-background`** — alternatives, not layers: ambient
  for backdrop mood, bloom-glow for a focal light source. Running both
  at full cost is the classic way to cook a phone.
- **`solar-swell`** — the sprite-based sibling for graphic sun motifs;
  choose it when the glow is a flat design element, bloom-glow when
  light must interact with geometry.
- Scroll choreography (`pinned-timeline` / scroll skills) can ramp
  `strength` as the hero pins — drive it from scroll progress, keep
  the pulse phase separate, and keep the reduced-motion still.

## What changed / source note

New skill, Den pack 12 (research note `12-bloom-glow.md`). No
post-processing skill existed in the library: `ambient-shader-background`
fakes glow inside one backdrop shader and `solar-swell`/holo use
additive sprites — none taught the composer chain, HDR threshold
discipline, selective-bloom escalation, or `OutputPass` ordering, so
this skill owns the pipeline standalone (and doubles as the finishing
-layer note for other dark heroes). Reference material was
snippet-level only (URLs above); the originating reel's internals are
not claimed, and the parameter ranges (strength 0.6–1.5, radius
0.4–0.8, threshold 0.85–1.0, emissive 2–4) are synthesis, tuned —
re-tune per project and verify contrast at pulse peak on a real
device.
