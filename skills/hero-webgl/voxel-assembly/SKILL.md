---
name: voxel-assembly
description: "Build a voxel assembly hero \u2014 hundreds to two thousand solid cubes fly in from a spherical scatter and click into a logo, word or object in one InstancedMesh draw call, targets canvas-sampled from text or emitted by a procedural plan, spin decaying to axis-aligned as they land with an easeOutBack settle. Scroll scrub, timeline or tap drives one progress value; DOM text twin always present, assembled static frame under reduced motion. Glowing points morphing site-wide is scroll-driven-3d; product parts separating is exploded-view-scroll."
---

# Voxel Assembly

Hundreds of solid cubes hang scattered and tumbling, then stream inward
and click — audibly, almost — into a word, logo or object. The craft
detail AI usually skips is the **landing**: spin multiplied by
`(1 − assemble)` so cubes arrive axis-aligned, a layer ripple stagger so
the form builds bottom-first, and an easeOutBack overshoot that reads as
a settle click instead of a fade into place. Solid lit faces with a soft
ground shadow separate it from particle morphs — this is construction,
not stardust.

## When to use

- Logo/word reveal hero, product-object build moment, "we build things"
  brands — construction, games, dev tools, 3D printing, architecture.
- Scroll section where assembly scrubs with progress and reverses free
  on scroll-up; or load-in timeline, then idle drift.
- Morph variant — two target sets, same count, character → symbol.
- Tap/click shatter-and-rebuild as a playful brand moment.

## When NOT to use

- Site-wide morphing identity in glowing points — `scroll-driven-3d`.
- A real product model rotating/exploding — 3D product playbook /
  `exploded-view-scroll`.
- Words longer than ~6–8 characters, or any copy that must be read
  precisely — cube resolution eats letterforms; DOM twin carries text.
- As a second heavy WebGL hero. One heavy effect per page.
- Counts above ~2,000 on CPU matrix updates — switch to shader-side
  instancing (attribute targets + uniform progress) and say so.

## Reference examples

Spotted in prompt-library free previews (pack #9); mechanism rebuilt
from canonical sources, no prompts/code copied. Checked 2026-12-14.

- webdevpuneet "Scroll Typography Shatter",
  webdevpuneet.com/ui-snippets/three-scroll-typo-shatter/ [opened] —
  canvas-sampled word, InstancedMesh, scrubbed 45/15/40 phases, spherical
  scatter radius 26–40, stride 3 sampling.
- VOXELWERK guide [snippet] — ~2,000 cubes one InstancedMesh, bottom-first
  ripple, decaying tumble, matrices never rewritten after assembly,
  sprite shadow.
- BrandMotion Voxel Coder [snippet] — ~1,500 cubes, per-cube springs,
  two-target morph, click shatter.
- webdevpuneet voxel tower [snippet] — plan-as-data courses, per-block
  scroll slices, easeOutBack landing, crane camera.

## Design tokens

| Token | Value |
|---|---|
| Engine | One `THREE.InstancedMesh`, shared BoxGeometry + material, one draw call; per-frame dummy Object3D → `setMatrixAt` |
| Target routes | Canvas sampling (word/logo, alpha > threshold, stride 3) · procedural plan (object, grid coords + palette) · voxelised model (advanced, skip v1) |
| Count tiers | Word/logo 300–800 · object 1,200–2,000 desktop · phone ≤800 (raise stride/coarsen grid) |
| Cube size | Grid pitch × 0.92–0.98 — hairline gaps read as voxels, 1.0 merges into blob |
| Scatter | Spherical shell, radius 1.5–2.5× form width (26–40 units typical), radial debris not box clump |
| Spin | Stored random axis/angle × (1 − assemble); assembled = axis-aligned flat |
| Phases (scrub) | Assemble 0–45%, hold 15%, shatter 40% mirrored; scroll-up reverses |
| Stagger | Layer/ripple bottom-first or outward, window 30–50% of assemble phase |
| Landing ease | easeOutBack s≈1.2–1.7 (settle click); cubic-out for pure scrub |
| Colour | `instanceColor` palette per cube; matte standard material + hemi/dir light, or emissive + FogExp2 on dark |
| Shadow | Blurred radial sprite under form, never a shadow map |
| Camera | Slight orbit/drift + cursor tilt on whole group; scroll orbits OR scrubs assembly — pick one driver |
| After assembly | Stop writing matrices; render on demand / idle drift only |

## Build recipe

Complete live-site hero — word sampled from canvas, cubes assemble on
scroll through a pinned-height section, DOM headline twin, tap to
shatter/rebuild, static assembled frame under reduced motion. Three.js
via import map; everything else hand-rolled.

```html
<section class="vox" id="voxSection">
  <div class="vox-sticky">
    <canvas id="vox" aria-hidden="true"></canvas>
    <div class="vox-copy">
      <p class="vox-eyebrow">Voxelworks Studio</p>
      <h1 class="vox-sr">BUILD</h1>
      <p>Scroll — the mark builds itself. Tap the cubes to scatter them.</p>
    </div>
  </div>
</section>
<style>
  .vox{height:260vh;background:#0b0f16;color:#eef2f7}
  .vox-sticky{position:sticky;top:0;height:100svh;overflow:hidden}
  #vox{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y}
  .vox-copy{position:absolute;left:clamp(1.25rem,6vw,5rem);bottom:8vh;max-width:22rem;
    pointer-events:none}
  .vox-eyebrow{font:600 .72rem ui-monospace,monospace;letter-spacing:.22em;
    text-transform:uppercase;color:#ffb454}
  .vox-sr{font-size:clamp(2.4rem,7vw,5rem);line-height:.95;margin:.5rem 0}
</style>
<script type="importmap">
{"imports":{"three":"https://unpkg.com/three@0.160.0/build/three.module.js"}}
</script>
<script type="module">
import * as THREE from 'three';

const WORD = 'BUILD';
const section = document.getElementById('voxSection');
const canvas = document.getElementById('vox');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone = matchMedia('(max-width: 760px)').matches;

/* --- targets: sample the word off an offscreen canvas --- */
function sampleWord(word) {
  const c = document.createElement('canvas'); c.width = 220; c.height = 60;
  const x = c.getContext('2d');
  x.font = '900 52px Arial, sans-serif'; x.textAlign = 'center';
  x.textBaseline = 'middle'; x.fillStyle = '#fff';
  x.fillText(word, 110, 32);
  const data = x.getImageData(0, 0, 220, 60).data;
  const stride = phone ? 4 : 3, pts = [];
  for (let j = 0; j < 60; j += stride)
    for (let i = 0; i < 220; i += stride)
      if (data[(j * 220 + i) * 4 + 3] > 128)
        pts.push([(i - 110) / 9, (30 - j) / 9, 0]);
  return pts;
}

const targets = sampleWord(WORD);
const N = targets.length;
const palette = ['#ffb454', '#ff7a59', '#ffd9a8', '#7fd4ff', '#eef2f7']
  .map(h => new THREE.Color(h));

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, phone ? 1.5 : 2));
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x0b0f16, 0.012);
const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
camera.position.set(0, 2.5, 34);
scene.add(new THREE.HemisphereLight(0xdfeaff, 0x1a2233, 1.1));
const sun = new THREE.DirectionalLight(0xffffff, 2.2);
sun.position.set(6, 10, 8); scene.add(sun);

const pitch = 0.34;
const mesh = new THREE.InstancedMesh(
  new THREE.BoxGeometry(pitch * 0.95, pitch * 0.95, pitch * 0.95),
  new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0.05 }), N);
mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
scene.add(mesh);

/* soft sprite shadow */
const shC = document.createElement('canvas'); shC.width = shC.height = 128;
const shX = shC.getContext('2d');
const grad = shX.createRadialGradient(64, 64, 4, 64, 64, 62);
grad.addColorStop(0, 'rgba(0,0,0,.5)'); grad.addColorStop(1, 'rgba(0,0,0,0)');
shX.fillStyle = grad; shX.fillRect(0, 0, 128, 128);
const shadow = new THREE.Mesh(
  new THREE.PlaneGeometry(30, 7),
  new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(shC),
    transparent: true, depthWrite: false }));
shadow.rotation.x = -Math.PI / 2; shadow.position.y = -4.6;
scene.add(shadow);

/* per-cube scatter + spin + stagger (bottom layers land first) */
const cubes = targets.map((t, i) => {
  const th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
  const r = 26 + Math.random() * 14;
  mesh.setColorAt(i, palette[(Math.random() * palette.length) | 0]);
  return {
    t, s: [r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph) * 0.6, r * Math.sin(ph) * Math.sin(th)],
    axis: new THREE.Vector3(Math.random() - .5, Math.random() - .5, Math.random() - .5).normalize(),
    spin: (Math.random() - .5) * Math.PI * 2,
    delay: THREE.MathUtils.clamp((t[1] + 3.4) / 6.8, 0, 1) * 0.4
  };
});
if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;

const dummy = new THREE.Object3D();
const easeOutBack = x => { const s = 1.4; return 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); };
let progress = reduced ? 1 : 0, target = progress, shattered = false;

function layout(p) {
  for (let i = 0; i < N; i++) {
    const c = cubes[i];
    const local = THREE.MathUtils.clamp((p - c.delay) / 0.6, 0, 1);
    const e = easeOutBack(local);
    dummy.position.set(
      c.s[0] + (c.t[0] - c.s[0]) * e,
      c.s[1] + (c.t[1] - c.s[1]) * e,
      c.s[2] + (c.t[2] - c.s[2]) * e);
    dummy.quaternion.setFromAxisAngle(c.axis, c.spin * (1 - local));
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
}

function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.position.z = camera.aspect < 0.8 ? 48 : 34; /* portrait pull-back */
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

let visible = true;
new IntersectionObserver(es => { visible = es[0].isIntersecting; })
  .observe(section);

canvas.addEventListener('pointerdown', () => {
  if (reduced) return;
  shattered = !shattered;
});

let t0 = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  if (!visible) return;
  const dt = Math.min(0.05, (now - t0) / 1000); t0 = now;
  if (!reduced) {
    /* scroll scrub: assemble 0-45%, hold, shatter mirrored */
    const r = section.getBoundingClientRect();
    const scrub = THREE.MathUtils.clamp(-r.top / (r.height - innerHeight), 0, 1);
    const phased = scrub < 0.45 ? scrub / 0.45
      : scrub < 0.6 ? 1 : 1 - (scrub - 0.6) / 0.4;
    target = shattered ? 0 : phased;
    progress += (target - progress) * (1 - Math.exp(-dt * 5));
    mesh.rotation.y = Math.sin(now * 0.00012) * 0.14; /* idle drift */
  }
  layout(reduced ? 1 : progress);
  renderer.render(scene, camera);
}
requestAnimationFrame(frame);
</script>
```

Procedural-plan variant: replace `sampleWord` with a generator emitting
grid coords + palette (tower courses, island, character) — same engine,
1,200–2,000 cubes. Morph variant: second target array, blend
`t = mix(tA, tB, morph)` before the scatter lerp. Hover-repel variant:
per-cube springs, pointer pushes cubes within radius — costlier, desktop
only, never the only interaction.

## Mobile / touch

Count via stride (phone ≤800 cubes), DPR cap 1.5, no hover repel —
tap toggles shatter/rebuild. Pinned scroll ≤200–300vh and content
readable without the canvas; never trap scroll. Portrait: camera pulls
back, word ≤6–8 chars stays legible. `touch-action: pan-y` so vertical
scroll always wins.

## Accessibility / reduced motion

Canvas `aria-hidden`; the assembled word exists as real DOM headline —
never the only copy. Reduced motion: assembled form as a single static
frame, no scatter/shatter, no pin scrub, tap does nothing. Click-to-
shatter, if it matters, is a real labelled button beside the canvas.
No strobe colour cycling.

## Performance

One draw call; CPU cost is O(n) matrix compose per frame — 2,000 fine,
10k needs shader-side instancing. `instanceColor` static. Pause rAF
off-screen (IntersectionObserver) and on hidden tab; dispose geometry,
material and renderer on teardown. Counts as the page's one heavy
WebGL hero; after assembly in load-variant, stop writing matrices.

## Do / Don't

- Do stagger by layer/ripple so the form visibly builds, not pops.
- Do keep cube pitch ×0.92–0.98 — the hairline gap is the voxel read.
- Do decay spin to exactly zero at assembly; a 3°-off cube ruins the grid.
- Don't scatter from a box clump — spherical shell, radial debris.
- Don't exceed ~2,000 cubes with CPU updates or sample tiny text.
- Don't let scroll both orbit the camera and scrub assembly.

## Combination notes

The page's one heavy hero. Pairs with micro-interactions and one
supporting scroll effect; never beside fluid-sim, gpu-grass or
raymarched fractals. Router: glowing points morph site-wide =
`scroll-driven-3d`; solid cubes build a form = this; product parts
explode along axes = `exploded-view-scroll`; 2D shards =
`voronoi-shatter`.

## What changed / spotted-source note

Spotted in prompt-library free previews (pack #9); no prompts/code
copied — word, palette and layout above are original, parameters from
the opened canvas-sampling reference and snippet-level guides. Paid
fixed-geometry voxel routes exist; this skill teaches the data-driven
engine instead so any word/logo/object works.
