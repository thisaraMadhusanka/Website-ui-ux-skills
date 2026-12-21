---
name: scroll-globe
description: "Build a scroll-globe section \u2014 a real-geography Earth in Three.js with a custom day/night terminator shader (day map blended to warm city lights by sun direction), fresnel atmosphere rim, lat/lon markers with pulse rings and great-circle arcs, inside one pinned section where scroll flies the globe chapter to chapter. Each chapter is a quaternion orientation (north-up, facing that lat/lon) plus a camera zoom; scroll progress slerps between chapter quaternions so there are no euler gimbal flips, and DOM copy swaps per chapter. Ships with procedural equirectangular canvas textures (stylised landmass blobs + night-light dots) so the recipe runs with zero external texture files; swap in licence-checked NASA Visible Earth maps via marked URL constants for real geography. Router - real places, routes, global reach goes here; abstract particle planet mood goes to solar-swell; site-wide morphing particle formations go to scroll-driven-3d."
---

# Scroll Globe

An Earth you scroll around. The section pins, and each scroll chapter
flies the planet to face a real place: the globe rotates until that
lat/lon sits centre-frame, the camera pushes in, a marker ignites, an arc
draws on from the previous stop, and the copy swaps. Two craft details
carry the whole effect:

1. **The terminator.** One `ShaderMaterial` blends a day map and a
   night-lights map by `dot(normal, sunDir)`. The day side is blue and
   green; across a soft terminator band the surface falls to near-black
   and warm city lights bloom through. A plain textured sphere looks like
   a classroom model; the terminator makes it a planet at a moment in
   time. Keep the sun fixed in world space so places rotate *into* night
   as chapters turn them away from the light.
2. **Quaternion chapter slerp.** Each chapter stores an orientation
   quaternion (that lat/lon facing camera, north up) and a camera
   distance. Scroll progress slerps quaternion-to-quaternion and lerps
   zoom. Euler yaw/pitch interpolation between distant stops gimbal-flips
   and rolls the poles through frame; slerp takes the shortest great arc
   and never flips.

This is one effect, and it **consumes the page's main pin** (see
Combination). Combine with at most 3–4 other effects, one hero effect
per page — if the globe is the hero, it is the heavy one.

## When to use

- Global-reach stories: offices, routes, shipping, travel, climate,
  satellite/data coverage, "customers in 40 countries" with named places.
- Chaptered narratives where each beat *is* a location — scroll is the
  flight between stops, copy is the caption at each stop.
- Dark premium pages where a cinematic planet (low FOV, big in frame,
  night lights) sets the register and the copy stays short per chapter.

## When NOT to use

- **Abstract planet mood** (living star, energy, brand metaphor, no real
  places) → `solar-swell`. Do not fake geography on a particle planet,
  and do not use a mapped Earth when no place is ever named.
- **Site-wide morphing identity** (particles re-forming per section) →
  `scroll-driven-3d`. That system replaces other WebGL heroes; running
  both means two canvases fighting for the pin and the frame budget.
- Charts, choropleths, data-dense maps → `data-viz-motion` territory or a
  real map library. This globe shows 3–6 named stops, not a dataset; do
  not plot hundreds of points and call it analysis.
- Light backgrounds. Night lights and additive atmosphere only read on
  near-black; on white the terminator is mud.
- When accurate geography is a correctness requirement (navigation,
  borders, jurisdiction) and you cannot licence/source real maps — the
  procedural fallback below is stylised, explicitly not navigational.

## References (honesty note)

The Den Kravchu reel that seeded this pack shows the effect class; its
internals are **not claimed**. The mechanism below is synthesis from
these references, all **snippet only** (search-result excerpts, not
opened in full), with tuned values labelled synthesis in the research
notes:

- Award-style 3D earth scroll site — day/night/cloud shader, GSAP+Lenis,
  very low FOV (15) for a huge planet:
  https://dev.to/robinzon100/build-an-award-winning-3d-website-with-scroll-based-animations-nextjs-threejs-gsap-3630
- Globe day/night arcs — terminator blend, city lights, focus lat/lon
  with zoom: https://govindusasanka.github.io/opus-motion-library/motion/globe-3d/
- Globe flight paths — sphere, atmosphere shell, lat/long conversion:
  https://neuraplus-ai.github.io/blog/how-three.js-globe-with-flight-paths-works.html

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Sphere | radius 1, 64×64 segments desktop / 48×48 phone | Smooth limb; more segments buy nothing under a texture |
| Camera | FOV 35–50 (recipe 38), `lookAt` origin | Low FOV = cinematic large planet; 15 is a special-case hero crop, not a default |
| Camera distance | 3.4 overview → 2.3–2.6 city chapters | Zoom is per-chapter data, lerped with the same eased factor as the slerp |
| Sun direction | fixed world-space, e.g. `normalize(-1.2, 0.4, 0.9)` | Sun from left-front: terminator crosses the right third, markers ignite into night as they rotate right |
| Terminator | `smoothstep(-0.12, 0.28, dot(normal, sunDir))` | Soft band, not a hard line; widen for dawn/dusk mood, narrow for graphic flatness |
| Night lights | warm `#ffd9a0`, multiplied by `(1 − dayFactor)`, boosted 1.2–2× | Lights must be *only* on the night side; any leak on the day side reads as dirt |
| Night ocean | dim blue `#0a1626`, never pure black | A pure-black hemisphere looks like a rendering hole, not night |
| Atmosphere | front-side shell scale 1.015, fresnel `pow(1 − dot(N,V), 3)`, additive blue `#4da6ff`, plus CSS radial halo behind canvas | Front rim falloff is reliable; backside-shell glow formulas invert their falloff at the limb and need per-project tuning |
| Textures | equirectangular 2:1, `colorSpace = SRGBColorSpace`, anisotropy = renderer max | 4K desktop / 2K phone for real maps; recipe generates 2048×1024 / 1024×512 procedural |
| Markers | at r = 1.01, dot radius ~0.012, pulse ring expanding + fading | Ignition intensity keyed to chapter proximity, dim (not hidden) at overview |
| Arcs | quadratic bezier, midpoint normalised ×1.15–1.35 by chord length, dashed, draw-on by progress | Lift scales with distance or short hops look like balloons |
| Chapters | 4–6 stops, one per ~100vh of pin travel | Fewer than 4 wastes the pin; more than 6 and flights blur together |
| Chapter timing | hold 0–0.3 of the segment, fly 0.3–0.95 (smoothstep) | Copy must be readable at rest; a globe that never settles is a screensaver |
| Idle motion | gentle ±0.03 rad sway only before first scroll, fading out as progress starts; optional 0.01–0.03 rad/s spin pre-chapter | Never idle-spin during chapters — it fights the slerp target |
| Background | near-black `#04070d`, faint starfield optional (CSS dots or points, keep sparse) | Stars are seasoning; a dense starfield dates the page instantly |

## Build recipe (complete page, no external texture files)

The recipe **runs as-is with zero texture files**: day and night maps are
generated procedurally on canvases — seeded landmass blob clusters placed
at roughly continental lon/lat, and night-light dots sampled inside the
same blobs so lights sit on land. It is stylised, not accurate
geography. For real maps, set the two marked URL constants to
licence-checked equirectangular files (NASA Visible Earth is the usual
public-domain route — verify the specific file's licence); the loader
swaps them in on success and keeps the procedural maps on any error, so
the page never breaks on a missing texture.

Vanilla scroll progress + `position: sticky` — no GSAP required. If the
page already runs GSAP ScrollTrigger + Lenis, drive the same
`setProgress(p)` from ScrollTrigger's `onUpdate` instead; the globe code
does not change.

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Scroll Globe</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; background: #04070d; color: #eef3fa;
         font-family: system-ui, sans-serif; }
  .intro, .outro { min-height: 60vh; display: grid; place-items: center;
                   padding: 2rem; text-align: center; }

  /* The pin: tall wrap, sticky stage. Height = chapters × 100vh. */
  .globe-wrap { position: relative; height: 500vh; }
  .globe-stage { position: sticky; top: 0; height: 100vh; height: 100svh;
                 overflow: hidden; display: grid;
                 grid-template-columns: 1.2fr 1fr; align-items: center; }
  .globe-canvas-box { position: relative; height: 100%; }
  .globe-canvas-box::before { /* CSS halo behind the planet */
    content: ""; position: absolute; inset: 8%;
    background: radial-gradient(circle, rgba(77,166,255,.28), transparent 65%);
    pointer-events: none; }
  .globe-canvas-box canvas { position: absolute; inset: 0;
                             width: 100%; height: 100%; display: block; }
  .globe-copy { position: relative; padding: 2rem clamp(1.5rem, 5vw, 4rem); }
  .panel { position: absolute; inset: auto clamp(1.5rem, 5vw, 4rem);
           top: 50%; transform: translateY(-50%); opacity: 0;
           pointer-events: none; }
  .panel .kicker { font-family: ui-monospace, monospace; font-size: .75rem;
                   letter-spacing: .18em; text-transform: uppercase;
                   color: #8fc3ff; }
  .panel h2 { font-size: clamp(2rem, 4.5vw, 3.5rem); margin: .4rem 0; }
  .panel p { line-height: 1.6; color: #b9c6d8; max-width: 34ch; }
  .dots { position: absolute; left: 50%; bottom: 1.5rem;
          transform: translateX(-50%); display: flex; gap: .5rem; }
  .dots button { width: .55rem; height: .55rem; border-radius: 50%;
                 border: 1px solid #8fc3ff; background: transparent;
                 padding: 0; cursor: pointer; }
  .dots button[aria-current="true"] { background: #8fc3ff; }

  @media (max-width: 760px) {
    .globe-stage { grid-template-columns: 1fr; grid-template-rows: 55svh 1fr; }
    .panel { text-align: center; }
    .panel p { margin-inline: auto; }
  }
  /* No-WebGL / no-JS-globe fallback: unpin, stack the copy, keep reading. */
  .no-webgl .globe-wrap { height: auto; }
  .no-webgl .globe-stage { position: static; height: auto;
                           display: block; }
  .no-webgl .globe-canvas-box { display: none; }
  .no-webgl .panel { position: static; transform: none; opacity: 1;
                     pointer-events: auto; padding: 2rem 1.5rem; }
  .no-webgl .dots { display: none; }
  @media (prefers-reduced-motion: reduce) {
    .dots button { transition: none; }
  }
</style>
<script type="importmap">
{ "imports": {
  "three": "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js"
} }
</script>
</head>
<body>
<section class="intro"><h1>Scroll — the planet turns.</h1></section>

<section class="globe-wrap" id="globeWrap" aria-label="Places we work">
  <div class="globe-stage">
    <div class="globe-canvas-box" id="canvasBox" aria-hidden="true"></div>
    <div class="globe-copy" id="copyBox">
      <article class="panel"><p class="kicker">Overview</p>
        <h2>One team, four time zones</h2>
        <p>Scroll to fly the route. Every stop is a real place we ship from.</p></article>
      <article class="panel"><p class="kicker">06.93° N · 79.86° E</p>
        <h2>Colombo</h2><p>Where the work starts — design and build.</p></article>
      <article class="panel"><p class="kicker">25.20° N · 55.27° E</p>
        <h2>Dubai</h2><p>Regional delivery and client support.</p></article>
      <article class="panel"><p class="kicker">51.51° N · 0.13° W</p>
        <h2>London</h2><p>Strategy, and the night shift hands over here.</p></article>
      <article class="panel"><p class="kicker">40.71° N · 74.01° W</p>
        <h2>New York</h2><p>The last lights on. Then the route loops home.</p></article>
    </div>
    <nav class="dots" id="dots" aria-label="Globe chapters"></nav>
  </div>
</section>

<section class="outro"><p>End of route.</p></section>

<script type="module">
import * as THREE from 'three';

/* ===== Optional real maps ==============================================
   Leave empty to run fully procedural (no files needed). To use real
   geography, point these at licence-checked equirectangular 2:1 images
   (e.g. NASA Visible Earth day + night-lights). On load they replace the
   procedural maps; on error the procedural maps stay. */
const DAY_TEXTURE_URL = '';
const NIGHT_TEXTURE_URL = '';

/* Chapters: lat/lon faced at rest, camera distance, label for the dots. */
const CHAPTERS = [
  { lat: 18,   lon: 55,    zoom: 3.4,  label: 'Overview' },
  { lat: 6.93, lon: 79.86, zoom: 2.45, label: 'Colombo' },
  { lat: 25.2, lon: 55.27, zoom: 2.45, label: 'Dubai' },
  { lat: 51.5, lon: -0.13, zoom: 2.55, label: 'London' },
  { lat: 40.71, lon: -74.01, zoom: 2.45, label: 'New York' },
];

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone = matchMedia('(max-width: 760px)').matches;
const wrap = document.getElementById('globeWrap');
const box = document.getElementById('canvasBox');
const panels = [...document.querySelectorAll('.panel')];
const dotsBox = document.getElementById('dots');

/* ---------- procedural equirectangular textures ---------- */
function mulberry32(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/* Rough continental seed regions [lon, lat, lonSpread, latSpread].
   Stylised placement only — swap real maps in for true geography. */
const LAND_SEEDS = [
  [-102, 46, 34, 13], [-86, 36, 16, 8], [-96, 19, 10, 6],   // N. America
  [-61, -14, 12, 17], [-70, -32, 6, 12],                     // S. America
  [-42, 72, 11, 5],                                          // Greenland
  [14, 50, 20, 8], [32, 58, 26, 9],                          // Europe / W. Russia
  [19, 6, 17, 20], [24, -18, 13, 12],                        // Africa
  [58, 34, 16, 10], [82, 47, 34, 13], [108, 34, 20, 12],     // C./E. Asia
  [78, 21, 9, 10], [104, 16, 11, 10], [122, -2, 16, 6],      // India/SE Asia/Indonesia
  [134, -25, 15, 8], [172, -42, 5, 6],                       // Australia / NZ
];
function landBlobs(rand) {
  const blobs = [];
  for (const [lon, lat, sx, sy] of LAND_SEEDS) {
    const n = Math.round(sx * sy * 0.55);
    for (let i = 0; i < n; i++) {
      const g = () => (rand() + rand() + rand()) / 1.5 - 1; // ~gaussian -1..1
      blobs.push({
        lon: lon + g() * sx,
        lat: Math.max(-62, Math.min(80, lat + g() * sy)),
        r: 2.2 + rand() * 4.6,           // radius in degrees
        tone: rand(),
      });
    }
  }
  return blobs;
}
function makeTextures() {
  const W = phone ? 1024 : 2048, H = W / 2;
  const rand = mulberry32(20261221);
  const blobs = landBlobs(rand);
  const px = (lon) => ((lon + 180) / 360) * W;
  const py = (lat) => ((90 - lat) / 180) * H;
  const pr = (deg) => (deg / 360) * W;

  const day = document.createElement('canvas'); day.width = W; day.height = H;
  const d = day.getContext('2d');
  const ocean = d.createLinearGradient(0, 0, 0, H);
  ocean.addColorStop(0, '#123a5e'); ocean.addColorStop(0.5, '#17507e');
  ocean.addColorStop(1, '#123a5e');
  d.fillStyle = ocean; d.fillRect(0, 0, W, H);

  for (const b of blobs) {
    const a = Math.abs(b.lat);
    // latitude-keyed land colour: tropics green, arid belt tan, polar pale
    const hue = a > 55 ? 90 : a > 38 ? 105 : a > 16 ? 42 : 125;
    const light = a > 55 ? 62 : 30 + b.tone * 14;
    d.fillStyle = `hsl(${hue + b.tone * 24 - 12} 38% ${light}%)`;
    d.beginPath();
    d.ellipse(px(b.lon), py(b.lat), pr(b.r), pr(b.r) * 0.78, 0, 0, Math.PI * 2);
    d.fill();
  }
  // ice caps with a noisy edge
  d.fillStyle = 'rgba(238,246,252,0.95)';
  for (let x = 0; x < W; x += 6) {
    d.fillRect(x, 0, 6, H * 0.045 + rand() * H * 0.03);
    d.fillRect(x, H - H * 0.05 - rand() * H * 0.035, 6, H * 0.09);
  }

  const night = document.createElement('canvas');
  night.width = W; night.height = H;
  const n = night.getContext('2d');
  n.fillStyle = '#000'; n.fillRect(0, 0, W, H);
  // city lights sampled inside the same land blobs, denser mid-latitudes
  for (const b of blobs) {
    const a = Math.abs(b.lat);
    const density = a > 58 ? 0 : a > 14 ? 26 : 10;
    const count = Math.round(density * b.r * rand());
    for (let i = 0; i < count; i++) {
      const ang = rand() * Math.PI * 2, rr = Math.sqrt(rand()) * b.r * 0.9;
      const lon = b.lon + Math.cos(ang) * rr;
      const lat = b.lat + Math.sin(ang) * rr * 0.78;
      n.fillStyle = `rgba(255,${205 + rand() * 40 | 0},150,${0.5 + rand() * 0.5})`;
      const s = 0.7 + rand() * (phone ? 1.2 : 2.0);
      n.fillRect(px(lon), py(lat), s, s);
    }
  }
  return { day, night };
}

/* ---------- lat/lon helpers ---------- */
const D2R = Math.PI / 180;
function latLonToVec3(lat, lon, r = 1) {
  const phi = (90 - lat) * D2R, theta = (lon + 180) * D2R;
  return new THREE.Vector3(
    -r * Math.sin(phi) * Math.cos(theta),
     r * Math.cos(phi),
     r * Math.sin(phi) * Math.sin(theta));
}
/* Orientation that faces lat/lon to camera (+Z), north up:
   yaw about Y to bring the longitude front, then pitch about X by lat. */
function chapterQuaternion(lat, lon) {
  const qYaw = new THREE.Quaternion()
    .setFromAxisAngle(new THREE.Vector3(0, 1, 0), (-90 - lon) * D2R);
  const qPitch = new THREE.Quaternion()
    .setFromAxisAngle(new THREE.Vector3(1, 0, 0), lat * D2R);
  return qPitch.multiply(qYaw);
}

/* ---------- scene ---------- */
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
} catch {
  document.body.classList.add('no-webgl');
  throw new Error('WebGL unavailable — stacked-copy fallback shown');
}
renderer.setPixelRatio(Math.min(devicePixelRatio, phone ? 1.5 : 2));
box.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 50);
camera.position.set(0, 0, CHAPTERS[0].zoom);
camera.lookAt(0, 0, 0);

const globe = new THREE.Group();
scene.add(globe);

const { day: dayCanvas, night: nightCanvas } = makeTextures();
function canvasTexture(canvas) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return t;
}
const uniforms = {
  uDay: { value: canvasTexture(dayCanvas) },
  uNight: { value: canvasTexture(nightCanvas) },
  uSunDir: { value: new THREE.Vector3(-1.2, 0.4, 0.9).normalize() },
  uNightBoost: { value: 1.7 },
};
/* Optional real-map swap: procedural stays on error. */
for (const [url, key] of [[DAY_TEXTURE_URL, 'uDay'],
                          [NIGHT_TEXTURE_URL, 'uNight']]) {
  if (!url) continue;
  new THREE.TextureLoader().load(url, (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    uniforms[key].value = t;
  }, undefined, () => { /* keep procedural */ });
}

const earth = new THREE.Mesh(
  new THREE.SphereGeometry(1, phone ? 48 : 64, phone ? 48 : 64),
  new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */`
      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;
      void main() {
        vUv = uv;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */`
      uniform sampler2D uDay;
      uniform sampler2D uNight;
      uniform vec3 uSunDir;
      uniform float uNightBoost;
      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;
      void main() {
        vec3 N = normalize(vWorldNormal);
        float dayFactor = smoothstep(-0.12, 0.28, dot(N, uSunDir));
        vec3 dayCol = texture2D(uDay, vUv).rgb;
        vec3 lights = texture2D(uNight, vUv).rgb;
        vec3 nightCol = vec3(0.04, 0.09, 0.15)          // dim night ocean
                      + lights * uNightBoost;             // warm cities
        vec3 col = mix(nightCol, dayCol, dayFactor);
        // atmosphere fresnel rim baked into the surface pass
        vec3 V = normalize(cameraPosition - vWorldPos);
        float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0);
        col += vec3(0.30, 0.65, 1.0) * rim * (0.25 + 0.75 * dayFactor);
        gl_FragColor = vec4(col, 1.0);
      }`,
  }));
globe.add(earth);

/* Atmosphere shell: front-side fresnel, additive. */
const atmosphere = new THREE.Mesh(
  new THREE.SphereGeometry(1.015, 48, 48),
  new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */`
      varying vec3 vNormal; varying vec3 vWorldPos;
      void main() {
        vNormal = normalize(mat3(modelMatrix) * normal);
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */`
      varying vec3 vNormal; varying vec3 vWorldPos;
      void main() {
        vec3 V = normalize(cameraPosition - vWorldPos);
        float f = pow(1.0 - max(dot(normalize(vNormal), V), 0.0), 3.5);
        gl_FragColor = vec4(vec3(0.30, 0.65, 1.0) * f, f);
      }`,
  }));
globe.add(atmosphere);

/* ---------- markers + arcs (city chapters only) ---------- */
const cities = CHAPTERS.slice(1);
const markers = cities.map((c, i) => {
  const pos = latLonToVec3(c.lat, c.lon, 1.01);
  const dot = new THREE.Mesh(
    new THREE.SphereGeometry(0.012, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xffd9a0, transparent: true }));
  dot.position.copy(pos);
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.02, 0.024, 40),
    new THREE.MeshBasicMaterial({ color: 0xffd9a0, transparent: true,
                                  side: THREE.DoubleSide, depthWrite: false }));
  ring.position.copy(pos);
  ring.lookAt(pos.clone().multiplyScalar(2));
  globe.add(dot, ring);
  return { dot, ring, phase: i * 0.27, chapter: i + 1 };
});

const arcs = [];
for (let i = 0; i < cities.length - 1; i++) {
  const a = latLonToVec3(cities[i].lat, cities[i].lon, 1.01);
  const b = latLonToVec3(cities[i + 1].lat, cities[i + 1].lon, 1.01);
  const chord = a.distanceTo(b);
  const lift = Math.min(1.35, Math.max(1.15, 1 + chord * 0.22));
  const mid = a.clone().add(b).normalize().multiplyScalar(lift);
  const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
  const geo = new THREE.BufferGeometry()
    .setFromPoints(curve.getPoints(72));
  const line = new THREE.Line(geo, new THREE.LineDashedMaterial({
    color: 0x8fc3ff, dashSize: 0.035, gapSize: 0.025,
    transparent: true, opacity: 0.9 }));
  line.computeLineDistances();
  globe.add(line);
  arcs.push({ line, total: 73, fromChapter: i + 1 });
}

/* ---------- scroll progress -> chapters ---------- */
const quats = CHAPTERS.map((c) => chapterQuaternion(c.lat, c.lon));
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
let progress = 0, nearest = -1;

const dots = CHAPTERS.map((c, i) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.setAttribute('aria-label', `Go to ${c.label}`);
  btn.addEventListener('click', () => {
    const travel = wrap.offsetHeight - innerHeight;
    scrollTo({ top: wrap.offsetTop + (i / (CHAPTERS.length - 1)) * travel,
               behavior: reduced ? 'auto' : 'smooth' });
  });
  dotsBox.appendChild(btn);
  return btn;
});

function setProgress(p, time) {
  progress = clamp01(p);
  const cf = progress * (CHAPTERS.length - 1);      // chapter float
  const i = Math.min(CHAPTERS.length - 2, Math.floor(cf));
  const f = cf - i;
  // hold, then fly: copy readable at rest, flight in the back of the segment
  const fly = reduced ? (f < 0.5 ? 0 : 1) : smooth(0.3, 0.95, f);

  globe.quaternion.slerpQuaternions(quats[i], quats[i + 1], fly);
  if (!reduced && progress < 0.02) {                // idle sway pre-scroll
    const sway = Math.sin(time * 0.0004) * 0.03 * (1 - progress / 0.02);
    globe.quaternion.premultiply(new THREE.Quaternion()
      .setFromAxisAngle(new THREE.Vector3(0, 1, 0), sway));
  }
  camera.position.z = THREE.MathUtils.lerp(
    CHAPTERS[i].zoom, CHAPTERS[i + 1].zoom, fly);

  // copy swap + dots + aria, keyed to chapter proximity
  const near = Math.round(cf);
  panels.forEach((panel, k) => {
    const d = Math.abs(cf - k);
    panel.style.opacity = reduced
      ? (k === near ? '1' : '0')
      : String(clamp01(1 - d * 1.7));
    panel.style.transform =
      `translateY(calc(-50% + ${(cf - k) * 28}px))`;
    panel.style.pointerEvents = k === near ? 'auto' : 'none';
  });
  if (near !== nearest) {
    nearest = near;
    panels.forEach((panel, k) =>
      panel.setAttribute('aria-hidden', String(k !== near)));
    dots.forEach((dot, k) =>
      dot.setAttribute('aria-current', String(k === near)));
  }

  // marker ignition + pulse
  for (const m of markers) {
    const glow = 0.35 + 0.65 * clamp01(1 - Math.abs(cf - m.chapter));
    m.dot.material.opacity = glow;
    const pulse = reduced ? 0 : (time * 0.00045 + m.phase) % 1;
    m.ring.scale.setScalar(1 + pulse * 1.8);
    m.ring.material.opacity = glow * (reduced ? 0.7 : (1 - pulse) * 0.8);
  }
  // arcs draw on during the flight that creates them, then stay
  for (const arc of arcs) {
    const reveal = smooth(0.3, 0.95, clamp01(cf - arc.fromChapter));
    arc.line.geometry.setDrawRange(0, Math.floor(arc.total * reveal));
  }
}

function readScroll() {
  const travel = wrap.offsetHeight - innerHeight;
  const p = travel > 0 ? -wrap.getBoundingClientRect().top / travel : 0;
  setProgress(p, performance.now());
}

/* ---------- loop: only while the pin is on screen ---------- */
let running = false, raf = 0;
function frame(t) {
  readScroll();
  renderer.render(scene, camera);
  if (running) raf = requestAnimationFrame(frame);
}
new IntersectionObserver(([e]) => {
  if (e.isIntersecting && !running) {
    running = true; raf = requestAnimationFrame(frame);
  } else if (!e.isIntersecting && running) {
    running = false; cancelAnimationFrame(raf);
  }
}, { rootMargin: '20% 0px' }).observe(wrap);

function resize() {
  const w = box.clientWidth, h = box.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  readScroll();
  renderer.render(scene, camera);
}
addEventListener('resize', resize);
resize();
</script>
</body>
</html>
```

Notes on the recipe:

- **Procedural textures are the default, not a placeholder error state.**
  Seeded RNG (same planet every load), land blobs shared between the day
  canvas and the night canvas so lights only ever sit on land, land
  colour keyed by latitude (green tropics, tan arid belt, pale poles),
  noisy ice caps. It reads as "stylised Earth" at a glance and is honest
  about not being a map.
- **Real-map upgrade path** is the two URL constants. Equirectangular
  2:1, day + night-lights pair from the same source so coastlines align;
  4K desktop / 2K phone; licence-check the specific files (NASA Visible
  Earth route). The procedural maps remain the error fallback forever —
  never let a texture 404 take the section down.
- **Orientation math** is yaw-then-pitch as quaternions
  (`qPitch × qYaw`, yaw = −90° − lon, pitch = lat), which faces the
  lat/lon to camera with north up and gives slerp clean endpoints. Do
  not replace with `globe.rotation.set(...)` euler lerps.
- **One progress value drives everything** — slerp, zoom, copy opacity,
  marker ignition, arc draw-on. If GSAP/Lenis already own scroll on the
  page, feed `setProgress` from ScrollTrigger; never run two scroll
  systems over the same pin.
- Optional second layer: a cloud sphere at r = 1.008 rotating slightly
  faster than the surface, alpha from a procedural noise canvas. Desktop
  only; it is the first thing to cut on phone.

## Mobile

- Texture 1024×512 procedural (2K real maps), sphere 48×48, DPR cap 1.5,
  no cloud layer.
- Layout stacks: globe in the top ~55svh, chapter copy below it, centred.
  Copy never sits on top of the planet on a phone — the terminator and
  night lights destroy text contrast.
- Pin travel stays ~100vh per chapter; do not shorten below ~80vh per
  chapter or flights feel like flicks. Dots remain as tap targets
  (enlarge hit area with padding if the visual dot must stay small).
- Test the widest chapter (overview zoom 3.4) and the closest (2.45) on a
  narrow viewport: the planet should fill width without clipping markers
  at the limb.

## Accessibility / reduced motion

- Chapter copy is real DOM (`article` panels with headings), readable and
  indexable with no WebGL at all. Canvas container is `aria-hidden`;
  the globe is illustration, the copy is content.
- Only the nearest panel is exposed (`aria-hidden` on the rest, updated
  on chapter change, not per frame). Dots are real `<button>`s with
  labels, keyboard-focusable, and scroll to their chapter.
- `prefers-reduced-motion`: no scrub flight — orientation snaps to the
  nearest chapter, copy swaps instantly, pulse rings and idle sway stop,
  dot navigation jumps without smooth scroll. The pin still works; it
  becomes a stepped sequence instead of a flight.
- No scroll-jacking beyond the pin itself: native scroll drives
  progress, the page before/after scrolls normally, and nothing traps
  wheel, touch, or keyboard.
- No-WebGL fallback unpins the section and stacks all panels in order
  (`.no-webgl` class in the recipe) — a complete readable chapter list,
  not an error message.

## Performance

- Draw calls are trivial (earth, atmosphere, ~4 markers ×2, ~3 arcs ≈
  12). **Texture memory is the cost**: a 4K equirect pair is ~64 MB GPU
  memory uncompressed; that is why phone gets 2K/procedural-half and the
  cloud layer is desktop-only.
- rAF runs only while the pin is near the viewport
  (IntersectionObserver); scroll position is read inside the frame, not
  in a scroll listener.
- DPR capped 2 desktop / 1.5 phone. Anisotropy at renderer max is cheap
  and fixes grazing-angle texture smear at the limb.
- Lazy-load Three.js (dynamic `import()` when the section approaches)
  if the globe is below the fold; first paint must never wait for it —
  the copy and layout are complete without the canvas.
- Dispose geometries/materials/textures if the section is ever unmounted
  (SPA route change); a pinned WebGL section leaked per route adds up.

## Do / Don't

**Do**

- Name real places and face them exactly — lat/lon in the kicker sells
  the instrument-panel register and proves the globe is data, not decor.
- Keep the sun fixed and let chapters rotate through the terminator;
  schedule the most important stop near the terminator where lights and
  day colour coexist.
- Hold each chapter at rest (fly in the back of the segment) so copy is
  read on a settled planet.
- Draw arcs on during the flight that creates them, then leave them —
  the accumulated route is the story's residue.
- Ship procedural first, upgrade textures when licensed files exist.

**Don't**

- Don't lerp euler rotations between chapters (gimbal flips, pole roll).
- Don't spin the globe idly during chapters or auto-rotate against the
  scroll direction.
- Don't put body copy over the planet, and don't use a light background.
- Don't present procedural landmasses as accurate geography, and don't
  hotlink texture files you have not licence-checked.
- Don't add a second pin, a second canvas, or a bloom pass to fake glow
  the fresnel rim already provides.
- Don't exceed ~6 chapters or ~1 pin per page — the flight is the
  effect; repetition kills it.

## Combination

- **Consumes the main pin.** This section is the page's one pinned
  scroll sequence. If the page has a pinning system (GSAP ScrollTrigger
  or a `13-pinning` style sticky stack), register the globe as that
  system's single pinned section and feed it one progress value; never
  nest a second pin inside it or pin another section immediately after.
- Pairs well with: odometer/stat counters in chapter copy, SVG line-draw
  route maps in a later flat section, text-reveal headlines before the
  pin. Keep total effects ≤ 3–4, one hero maximum — the globe is it.
- Never combine with `solar-swell` or `scroll-driven-3d` on the same
  page: two planet/particle WebGL systems split the frame budget and
  the metaphor.

## What changed (Den pack #12)

New skill, researched 2026-12-17 for pack #12 (Den Kravchu reel set).
Dedup verdict: no existing globe/earth skill — `scroll-driven-3d` is
particle formations, `solar-swell` is an abstract particle planet with
no map, markers, or lat/lon, `data-viz-motion` covers charts. This skill
adds the geographic lane: terminator day/night shader, quaternion
chapter slerp, lat/lon markers and arcs, and a zero-file procedural
texture recipe with a marked real-map upgrade path. Router: abstract
planet mood → `solar-swell`; real places/routes/global reach →
`scroll-globe`; site-wide morphing particles → `scroll-driven-3d`.
