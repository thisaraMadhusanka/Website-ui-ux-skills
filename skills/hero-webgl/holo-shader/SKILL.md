---
name: holo-shader
description: "Put an iridescent hologram shader material on a 3D model \u2014 custom Three.js ShaderMaterial with no UV dependence, Fresnel rim pow(1-N\u00b7V, 2.5-3.5) glowing at the silhouette, travelling colour waves in object space mapped through a cosine palette so hue rides the surface, optional screen-space scanlines and rim-only flicker for the projection register, dark editorial hero, procedural mesh (lathe figure / torus knot / icosahedron) so no external model is needed. One hero model per page; decorative only, never the sole carrier of product detail. Dark ground required for the additive read; flicker off entirely under reduced motion."
---

# Holo Shader (colour waves on a 3D model, glowing rim)

A custom `ShaderMaterial` that makes any mesh read as iridescent light
rather than a lit solid. Three ingredients, none of them UV-based, so the
same material drops onto a product scan, a bust, or a procedural blob:
**(1) Fresnel rim** — `pow(1 - dot(N, V), p)` with p ≈ 2.5–3.5, bright
exactly at the silhouette where the surface turns away from camera;
**(2) travelling colour waves** — sine bands in object-space Y (warped by
the normal so they bend around form) moving with time, mapped through a
cosine palette `a + b·cos(2π(c·t + d))` so hue cycles smoothly instead of
banding between hard stops; **(3) optional projection register** —
screen-space scanlines plus a hash flicker applied to the rim only.
The craft details AI usually skips: **a dark core mesh under the shell** —
a slightly smaller copy in near-background colour with depth-write on, so
the additive shell reads as a solid iridescent object instead of a
see-through ghost (hide the core and you get the hologram-projection
register); **flicker floor ≥ 0.85 and rim-only**, never full-frame
strobing; and **waves in object space, not screen space**, so colour is
glued to the surface and travels over it as the model turns, instead of
sliding across a static silhouette like a gradient overlay.

## When to use

- Hero object for AI, audio, fragrance, fashion-tech, Web3-adjacent or
  creative-studio brands — anything that should feel like light, foil or
  projection rather than photographed matter.
- A product/bust/emblem centrepiece where the real model is not ready:
  procedural lathe figure, torus knot or icosahedron carries the hero
  with zero asset pipeline, and the material later swaps onto the real
  GLTF unchanged (no UVs required).
- Dark editorial pages: near-black ground, serif italic accent, mono
  micro-labels, model right of copy or centred behind it.

## When NOT to use

- Flat card foil + pointer glare in the DOM → `01-holographic-card`
  (2D, no mesh, no shader).
- Glass emblem refracting the backdrop → `prism-bolt`; chrome liquid
  surface with no model → `05-liquid-metal`; DOM glass tiles →
  `frosted-glass-glow`.
- Product detail must be inspected (colourways, texture, fit) — the
  shader recolours everything it touches; use a lit PBR material and
  keep holo for a teaser/launch state.
- Light backgrounds: additive rim and waves wash out. On light ground
  use normal blending with a deep palette and accept a weaker glow, or
  pick another effect.
- More than one holo model per viewport — two glowing rims compete and
  the fill cost doubles for no gain.

## Reference examples

- Den Kravchu reel "9 web effects that make sites feel alive" (GetLayers
  templates, comment funnel) — colour waves riding a 3D model surface
  with a glowing rim. Reel internals NOT claimed; mechanism rebuilt
  canonically below.
- OPENED: Anderson Mancini, holographic material
  (andersonmancini.dev/blog/holographic-material) — MIT, ~50-line
  fragment shader; screen-space scanlines, Fresnel rim
  (fresnelAmount/Opacity), hash flicker on the rim only, additive
  blending, bloom better-but-not-required, works on any mesh with no
  UVs. This skill follows that architecture and adds the travelling
  cosine-palette waves + solid core.
- SNIPPET: MasterAllArts hologram shader
  (masterallarts.com/learn/threejs-from-zero/s0-06-hologram-shader) —
  scan step `fract((y - t*0.5) * 20)`, stripes `pow(..., 3)`, fresnel
  `pow(..., 3)`, alpha = stripes*0.6 + fresnel + scan*0.1, glitch strip
  `step(0.97, ...)`. Cross-check only.
- SNIPPET: threejsdemos hologram
  (threejsdemos.com/demos/shaders/hologram) — `(1 - |N·V|)^p` rim,
  sweep band, glitch slices. Cross-check only.
- Synthesis values below are labelled [S]; reel parameters unknown.

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Fresnel power | 3.0 default, range 2.5–3.5 | 5 = thin crisp edge; below 2 the whole face glows |
| Rim weight | 1.4 (range 1.0–2.0) | Multiplies rim colour before additive composite |
| Rim colour | palette at wave phase + 0.35 | Rim hue leads the waves, never flat white [S] |
| Wave bands | freq 9 over model height (range 6–14) | Object-space Y, warped by normal.x/z [S] |
| Wave speed | 0.22 cycles/s (range 0.15–0.4) | Hue rides upward; reverse sign to sink |
| Wave alpha | 0.55 (range 0.35–0.7) | Over dark core; higher = foil, lower = ghost |
| Palette | cosine a .5/.5/.5 b .5/.5/.5 c 1/1/1 d .00/.10/.20 | Cyan → violet → magenta cycle; retint d for brand [S] |
| Base fill | deep indigo #101a3a at 0.5 alpha | Keeps faces present between wave bands [S] |
| Core mesh | scale 0.985, colour #070b18, depthWrite on | Solid register; hide for projection register |
| Shell blending | Additive, transparent, depthWrite off, FrontSide | DoubleSide only for ghost register on light geometry |
| Scanlines | 8px screen-space period (range 6–10px), strength 0.35 | Projection register; toggle, default off |
| Scan travel | signal speed ≈ 0.45 | Mancini default (snippet-sourced) |
| Flicker | hash(time) remapped to 0.85–1.0, rim only | Floor ≥ 0.85 always; off under reduced motion |
| Rotation | 0.18 rad/s idle (range 0.1–0.3) + damped pointer tilt ±0.35 rad | Tilt eases back; never snaps |
| Background | #05070f void, radial indigo glow behind model | Additive read needs the dark ground |
| Type | Fraunces italic accent + IBM Plex Mono labels | Editorial register, matches pack |
| DPR cap | 1.75 desktop / 1.5 phone | Shader is cheap; fill is the cost |
| Geometry | lathe 96 seg / torus knot 220×32 / icosahedron detail 5 | Moderate tris; model cost, not shader cost |

## Build recipe

Complete working page: dark editorial hero, procedural lathe figure
(bust-like abstract — no external model, no texture, no UVs), shape
switcher proving the material is mesh-agnostic, rim/wave controls,
scanline + flicker toggles for the projection register, pause button.
Three.js via importmap; the only network dependency besides fonts.

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Holo Shader — colour waves on a 3D model</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..700;1,9..144,300..700&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>
  :root{
    --void:#05070f; --ink:#eef1ff; --muted:#9aa3c7;
    --cyan:#57e6ff; --violet:#8b7bff; --magenta:#ff6ad5;
    --panel:rgba(10,14,30,.62); --line:rgba(150,165,255,.22);
  }
  *{box-sizing:border-box;margin:0}
  html,body{background:var(--void);color:var(--ink)}
  body{font-family:"IBM Plex Mono",monospace;overflow-x:hidden}
  #stage{position:fixed;inset:0;touch-action:pan-y}
  #stage canvas{display:block}
  .glow{position:fixed;inset:0;pointer-events:none;
    background:radial-gradient(ellipse 55% 60% at 68% 46%,
      rgba(64,72,190,.34), rgba(20,26,70,.12) 55%, transparent 75%)}
  .fallback{position:fixed;inset:0;display:none;place-items:center;pointer-events:none}
  .fallback i{width:min(46vmin,420px);aspect-ratio:.72;border-radius:50% 50% 46% 46%/58% 58% 42% 42%;
    background:conic-gradient(from 210deg,var(--cyan),var(--violet),var(--magenta),var(--cyan));
    filter:blur(2px) saturate(1.2);opacity:.75;
    -webkit-mask:radial-gradient(closest-side,#000 62%,transparent 100%);
            mask:radial-gradient(closest-side,#000 62%,transparent 100%)}
  nav{position:fixed;top:0;left:0;right:0;z-index:5;display:flex;
    justify-content:space-between;align-items:center;padding:20px clamp(20px,4vw,48px);
    font-size:11px;letter-spacing:.22em;text-transform:uppercase;color:var(--muted)}
  nav b{color:var(--ink);font-weight:500}
  nav .links{display:flex;gap:26px}
  nav a{color:inherit;text-decoration:none}
  nav a:hover{color:var(--cyan)}
  main{position:relative;z-index:4;pointer-events:none}
  section{min-height:100svh;display:flex;flex-direction:column;justify-content:center;
    padding:110px clamp(20px,6vw,84px) 130px;max-width:760px}
  .kicker{font-size:11px;letter-spacing:.3em;text-transform:uppercase;color:var(--cyan)}
  .kicker::before{content:"";display:inline-block;width:34px;height:1px;
    background:var(--cyan);vertical-align:middle;margin-right:14px}
  h1{font-family:Fraunces,serif;font-weight:340;font-size:clamp(44px,7.2vw,96px);
    line-height:1.02;letter-spacing:-.01em;margin:22px 0 24px}
  h1 em{font-style:italic;background:linear-gradient(92deg,var(--cyan),var(--violet) 55%,var(--magenta));
    -webkit-background-clip:text;background-clip:text;color:transparent}
  .lede{font-size:14px;line-height:1.75;color:var(--muted);max-width:46ch}
  .stats{display:flex;gap:38px;margin-top:42px;flex-wrap:wrap}
  .stats div b{display:block;font-family:Fraunces,serif;font-weight:400;
    font-size:30px;color:var(--ink)}
  .stats div span{font-size:10px;letter-spacing:.2em;text-transform:uppercase;color:var(--muted)}
  .readout{position:fixed;left:clamp(20px,4vw,48px);bottom:26px;z-index:5;
    font-size:10px;letter-spacing:.24em;text-transform:uppercase;color:var(--muted)}
  .panel{position:fixed;right:clamp(16px,3vw,36px);bottom:22px;z-index:6;
    display:flex;align-items:center;gap:18px;flex-wrap:wrap;justify-content:flex-end;
    background:var(--panel);border:1px solid var(--line);border-radius:14px;
    padding:12px 16px;backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);
    font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:var(--muted)}
  .panel label{display:flex;align-items:center;gap:8px}
  .panel input[type=range]{width:86px;accent-color:var(--violet)}
  .panel input[type=checkbox]{accent-color:var(--cyan);width:15px;height:15px}
  .panel select,.panel button{background:rgba(24,32,68,.8);color:var(--ink);
    border:1px solid var(--line);border-radius:8px;padding:6px 10px;
    font:inherit;letter-spacing:.12em;text-transform:uppercase;cursor:pointer}
  .panel button:hover,.panel select:hover{border-color:var(--cyan)}
  .panel :focus-visible{outline:2px solid var(--cyan);outline-offset:2px}
  @media (max-width:720px){
    nav .links{display:none}
    section{padding-bottom:190px;justify-content:flex-end}
    .readout{display:none}
    .panel{left:12px;right:12px;bottom:12px;justify-content:center;gap:12px}
    .panel input[type=range]{width:64px}
  }
</style>
<script type="importmap">
{ "imports": { "three": "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js" } }
</script>
</head>
<body>
<div id="stage" aria-hidden="true"></div>
<div class="glow" aria-hidden="true"></div>
<div class="fallback" id="fallback" aria-hidden="true"><i></i></div>

<nav>
  <b>IRIS&nbsp;ATELIER</b>
  <div class="links"><a href="#">Objects</a><a href="#">Material</a><a href="#">Studio</a></div>
  <span>EST. 2026</span>
</nav>

<main>
  <section>
    <p class="kicker">Holo shader · 02 / 09</p>
    <h1>Colour that rides<br>the <em>surface.</em></h1>
    <p class="lede">No texture, no UV map, no photograph. A Fresnel rim
      catches the silhouette while iridescent waves travel over the form —
      the same material drops onto any mesh you hand it.</p>
    <div class="stats">
      <div><b id="statTris">—</b><span>triangles</span></div>
      <div><b>0</b><span>textures</span></div>
      <div><b>1</b><span>draw call*</span></div>
    </div>
  </section>
</main>

<p class="readout" id="readout">register · iridescent product</p>

<div class="panel">
  <label>Shape
    <select id="shape">
      <option value="lathe" selected>Lathe figure</option>
      <option value="knot">Torus knot</option>
      <option value="ico">Icosahedron</option>
    </select>
  </label>
  <label>Rim <input id="rim" type="range" min="20" max="50" value="30"></label>
  <label>Waves <input id="waves" type="range" min="0" max="200" value="100"></label>
  <label><input id="scan" type="checkbox"> Scanlines</label>
  <label><input id="flicker" type="checkbox"> Flicker</label>
  <button id="pauseBtn" aria-pressed="false">Pause</button>
</div>

<script type="module">
import * as THREE from 'three';

const stage = document.getElementById('stage');
const readout = document.getElementById('readout');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone = Math.min(window.innerWidth, window.innerHeight) < 720;

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
} catch (e) {
  document.getElementById('fallback').style.display = 'grid';
  throw e;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, phone ? 1.5 : 1.75));
renderer.setSize(window.innerWidth, window.innerHeight);
stage.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 50);
camera.position.set(0, 0.15, 7.2);

/* ---- procedural geometries: no external model, no UV dependence ---- */
function latheFigure() {
  // Bust-like abstract profile: plinth, stem, shoulder swell, neck, head.
  const pts = [];
  const profile = [
    [0.00, -1.85], [0.78, -1.85], [0.82, -1.72], [0.46, -1.58],
    [0.40, -1.10], [0.52, -0.55], [0.92, -0.12], [1.02, 0.28],
    [0.78, 0.62], [0.42, 0.82], [0.36, 1.02], [0.55, 1.22],
    [0.62, 1.52], [0.50, 1.84], [0.22, 2.02], [0.00, 2.06]
  ];
  for (const [x, y] of profile) pts.push(new THREE.Vector2(x, y));
  return new THREE.LatheGeometry(pts, phone ? 64 : 96);
}
const GEOMETRIES = {
  lathe: () => latheFigure(),
  knot: () => new THREE.TorusKnotGeometry(1.05, 0.34, phone ? 160 : 220, 32),
  ico: () => new THREE.IcosahedronGeometry(1.45, phone ? 4 : 5)
};

/* ---- holo ShaderMaterial: Fresnel rim + travelling cosine waves ---- */
const uniforms = {
  uTime:      { value: 0 },
  uRimPower:  { value: 3.0 },   // 2.5-3.5 sweet spot; 5 = thin crisp edge
  uRimWeight: { value: 1.4 },
  uWaveFreq:  { value: 9.0 },   // bands over model height
  uWaveSpeed: { value: 0.22 },  // cycles per second, upward
  uWaveAlpha: { value: 0.55 },
  uScan:      { value: 0 },     // 0 iridescent product, 1 projection
  uFlicker:   { value: 0 },
  uPixelRatio:{ value: renderer.getPixelRatio() }
};

const holoMaterial = new THREE.ShaderMaterial({
  uniforms,
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  side: THREE.FrontSide,
  vertexShader: /* glsl */`
    varying vec3 vNormalW;
    varying vec3 vViewW;
    varying vec3 vObj;
    void main() {
      vObj = position;
      vec4 world = modelMatrix * vec4(position, 1.0);
      vNormalW = normalize(mat3(modelMatrix) * normal);
      vViewW = normalize(cameraPosition - world.xyz);
      gl_Position = projectionMatrix * viewMatrix * world;
    }`,
  fragmentShader: /* glsl */`
    precision highp float;
    uniform float uTime, uRimPower, uRimWeight;
    uniform float uWaveFreq, uWaveSpeed, uWaveAlpha;
    uniform float uScan, uFlicker, uPixelRatio;
    varying vec3 vNormalW;
    varying vec3 vViewW;
    varying vec3 vObj;

    // Cosine palette (Inigo Quilez form): smooth hue cycling, no banding.
    vec3 palette(float t) {
      vec3 a = vec3(0.50, 0.50, 0.50);
      vec3 b = vec3(0.50, 0.50, 0.50);
      vec3 c = vec3(1.00, 1.00, 1.00);
      vec3 d = vec3(0.00, 0.10, 0.20);   // retint d to rebrand the cycle
      return a + b * cos(6.28318 * (c * t + d));
    }
    float hash(float n) { return fract(sin(n) * 43758.5453123); }

    void main() {
      vec3 N = normalize(vNormalW);
      vec3 V = normalize(vViewW);
      float ndv = clamp(dot(N, V), 0.0, 1.0);

      // 1) Fresnel rim: bright at the silhouette, gone face-on.
      float rim = pow(1.0 - ndv, uRimPower);

      // 2) Travelling waves in object space, warped by the normal so
      //    bands bend around form instead of slicing through it.
      float phase = vObj.y * 0.25
                  + (N.x + N.z) * 0.18
                  - uTime * uWaveSpeed;
      float band = 0.5 + 0.5 * sin(phase * 6.28318 * (uWaveFreq / 9.0) * 2.2);
      band = pow(band, 1.6);
      vec3 waveCol = palette(phase * 1.4);
      vec3 rimCol  = palette(phase * 1.4 + 0.35);  // rim hue leads waves

      // 3) Projection register: screen-space scanlines + rim-only flicker.
      float scanLine = 0.5 + 0.5 * sin(
        (gl_FragCoord.y / uPixelRatio) * 6.28318 / 8.0
        - uTime * 0.45 * 6.28318);
      float scan = mix(1.0, 0.65 + 0.35 * scanLine, uScan);
      float flick = mix(1.0, 0.85 + 0.15 * hash(floor(uTime * 24.0)), uFlicker);

      vec3 base = vec3(0.06, 0.10, 0.23);            // deep indigo fill
      vec3 col = base * 0.5
               + waveCol * band * uWaveAlpha
               + rimCol * rim * uRimWeight * flick;
      col *= scan;
      float alpha = clamp(0.45 + band * uWaveAlpha * 0.6 + rim, 0.0, 1.0);
      gl_FragColor = vec4(col, alpha);
    }`
});

/* Dark core under the shell: additive shell alone is a see-through ghost;
   the core (depth-write on, slightly smaller) makes it a solid object.
   Projection register fades the core out. */
const coreMaterial = new THREE.MeshBasicMaterial({
  color: 0x070b18, transparent: true, opacity: 1
});
const group = new THREE.Group();
const core = new THREE.Mesh(GEOMETRIES.lathe(), coreMaterial);
core.scale.setScalar(0.985);
const shell = new THREE.Mesh(core.geometry, holoMaterial);
shell.renderOrder = 2;
group.add(core, shell);
scene.add(group);

function frameModel() {
  // Model right of copy on desktop, centred behind copy on phone.
  const wide = window.innerWidth > 900;
  group.position.x = wide ? 1.55 : 0;
  group.position.y = wide ? -0.1 : 0.55;
  const s = window.innerWidth < 560 ? 0.72 : 0.92;
  group.scale.setScalar(s);
}
function updateTris() {
  const g = shell.geometry;
  const tris = (g.index ? g.index.count : g.attributes.position.count) / 3;
  document.getElementById('statTris').textContent =
    tris >= 1000 ? Math.round(tris / 1000) + 'k' : String(Math.round(tris));
}
frameModel();
updateTris();

/* ---- interaction: slow idle rotation + damped pointer tilt ---- */
let tiltX = 0, tiltY = 0, targetX = 0, targetY = 0, spin = 0.4;
let paused = false, coreTarget = 1;
window.addEventListener('pointermove', (e) => {
  targetY = (e.clientX / window.innerWidth - 0.5) * 0.7;
  targetX = (e.clientY / window.innerHeight - 0.5) * 0.45;
}, { passive: true });

const clock = new THREE.Clock();
let elapsed = reduced ? 2.4 : 0;   // composed static phase for reduced motion
let raf = 0, running = false;
function render() {
  uniforms.uTime.value = elapsed;
  group.rotation.y = spin + tiltY;
  group.rotation.x = tiltX;
  coreMaterial.opacity += (coreTarget - coreMaterial.opacity) * 0.08;
  core.visible = coreMaterial.opacity > 0.02;
  renderer.render(scene, camera);
}
function frame() {
  if (!running) return;
  const dt = Math.min(clock.getDelta(), 1 / 30);
  elapsed += dt;
  spin += dt * 0.18;                                  // idle rotation rad/s
  tiltY += (targetY - tiltY) * Math.min(1, dt * 4);   // damped, never snaps
  tiltX += (targetX - tiltX) * Math.min(1, dt * 4);
  render();
  raf = requestAnimationFrame(frame);
}
function start() {
  if (!running && !reduced && !paused) {
    running = true; clock.getDelta(); raf = requestAnimationFrame(frame);
  }
}
function stop() { running = false; cancelAnimationFrame(raf); }
render();   // first paint composed even before the loop / under reduced motion
start();
document.addEventListener('visibilitychange', () => {
  document.hidden ? stop() : start();
});

/* ---- controls ---- */
document.getElementById('shape').addEventListener('change', (e) => {
  const next = GEOMETRIES[e.target.value]();
  shell.geometry.dispose();
  core.geometry = next;
  shell.geometry = next;
  updateTris();
  if (reduced || paused) render();
});
document.getElementById('rim').addEventListener('input', (e) => {
  uniforms.uRimPower.value = e.target.value / 10;    // 2.0 - 5.0
  if (reduced || paused) render();
});
document.getElementById('waves').addEventListener('input', (e) => {
  uniforms.uWaveSpeed.value = 0.22 * (e.target.value / 100);
  if (reduced || paused) render();
});
function register() {
  const scan = document.getElementById('scan').checked;
  const flick = document.getElementById('flicker').checked && !reduced;
  uniforms.uScan.value = scan ? 1 : 0;
  uniforms.uFlicker.value = flick ? 1 : 0;
  coreTarget = scan ? 0.12 : 1;    // projection register = ghost, no solid core
  readout.textContent = scan
    ? 'register · hologram projection'
    : 'register · iridescent product';
  if (reduced || paused) { coreMaterial.opacity = coreTarget; render(); }
}
document.getElementById('scan').addEventListener('change', register);
document.getElementById('flicker').addEventListener('change', register);
const pauseBtn = document.getElementById('pauseBtn');
pauseBtn.addEventListener('click', () => {
  paused = !paused;
  pauseBtn.setAttribute('aria-pressed', String(paused));
  pauseBtn.textContent = paused ? 'Resume' : 'Pause';
  paused ? stop() : start();
});

let rt;
window.addEventListener('resize', () => {
  clearTimeout(rt);
  rt = setTimeout(() => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, phone ? 1.5 : 1.75));
    renderer.setSize(window.innerWidth, window.innerHeight);
    uniforms.uPixelRatio.value = renderer.getPixelRatio();
    frameModel();
    if (reduced || paused) render();
  }, 160);
});
</script>
</body>
</html>
```

\* Shell is one draw call; the dark core is a second trivial one. Bloom is
optional garnish (Mancini: better, not required) — if added, threshold it
so only rim peaks bloom, and drop it on phone.

Variants: real GLTF product (swap geometry source; material unchanged —
that is the point of no-UV); ghost register as default (`uScan=1`, core
hidden, `side: DoubleSide` so the far shell shows through — only on
light geometry); glitch slices (step-hash horizontal displacement in the
vertex shader, MasterAllArts/threejsdemos register — keep amplitude
≤ 0.03 world units and gate behind the flicker toggle); scroll-scrubbed
rotation (map scroll progress to `spin` instead of idle time for chapter
pages); brand palette (retint cosine `d` offsets and base fill from
`design-md` tokens).

## Mobile / touch

- DPR 1.5, lathe 64 segments / knot 160×32 / icosahedron detail 4, no
  bloom. The shader itself is identical — fill rate is the only lever.
- `touch-action: pan-y` on the stage: vertical scroll stays native;
  pointer tilt follows touch drags harmlessly and eases back.
- Model centres behind copy under 900px and scales to 0.72 under 560px;
  copy bottom-anchors with clearance above the full-width control bar.
- Scanline period divides by pixel ratio, so lines stay 8 CSS px on
  retina phones instead of shrinking to mush.
- WebGL unavailable → CSS conic-gradient orb fallback, page intact.

## Accessibility / reduced motion

- Stage `aria-hidden`; all meaning in DOM copy. The model is decoration.
- `prefers-reduced-motion`: one composed static frame (rim + waves at a
  fixed phase), no rotation, no wave travel, no scan travel, and
  **flicker forced off entirely** — photosensitivity, not just comfort.
  Controls still re-render the static frame so state stays truthful.
- Flicker even when enabled: floor 0.85, rim only, 24Hz hash — a shimmer,
  never a strobe. Never flicker full-frame or below the floor.
- Pause button (`aria-pressed`) + auto-pause on hidden tab.
- Headline gradient text is decoration over the void; body copy stays
  muted-ink on near-black at AA contrast, never over the bright rim.

## Performance

One shell draw call (+ trivial core); fragment cost is a handful of
trig calls per covered pixel. Lever order: DPR → model screen area →
geometry segments → bloom (off by default). Avoid `DoubleSide` on heavy
models — it doubles shell fill and sorting artefacts. `depthWrite:false`
on the shell prevents self-occlusion banding; the core supplies the
occlusion. dt clamped to 1/30 so tab-switch returns don't jump the
waves. Pause on `visibilitychange`; fixed stage needs no
IntersectionObserver unless the hero scrolls away permanently.

## Do / Don't

- Do keep waves in object space, warped by the normal. Screen-space
  waves slide over a turning model and read as a cheap overlay.
- Do ship the dark core for the product register. Additive shell alone
  is a ghost; ghost is a deliberate register, not the default.
- Do retint via the cosine palette `d` offsets — one vec3 rebrands the
  whole cycle coherently. Hard colour stops band and clash with the rim.
- Don't raise rim power past ~3.5 for hero use; the glow collapses to a
  hairline and the waves carry the whole effect.
- Don't flicker below a 0.85 floor, full-frame, or under reduced motion.
- Don't put essential product colour/detail under this material, and
  don't run a second glowing model or heavy shader in the same viewport.

## Combination notes

One hero model per page. Pairs with: `micro-interactions` layer,
`text-reveal`/`shimmer-text` headlines, `design-md` identity tokens
(rebind palette `d`, base fill and void to brand), `curved-wipe` page
transitions, scroll chapters scrubbing `spin`. Router: flat DOM card
foil = `01-holographic-card`; glass emblem refracting backdrop =
`prism-bolt`; chrome surface, no model = `05-liquid-metal`; colour
waves + glowing rim on a 3D model = holo-shader.

## What changed / spotted-source note

Pack #11 (2026-12-17), from Den Kravchu's "9 web effects that make sites
feel alive" reel (GetLayers) — colour waves on a 3D model, glowing rim.
No prompts, code or assets copied; GetLayers internals unknown and not
claimed. Mechanism rebuilt from the canonical references above
(Mancini opened; MasterAllArts and threejsdemos snippet-level); wave
frequency/speed, palette offsets, core-mesh trick and layout values are
synthesis [S]. Dedup: NEW — no library skill puts an iridescent/hologram
shader material on a 3D model (checked 01-holographic-card, prism-bolt,
05-liquid-metal, frosted-glass-glow).
