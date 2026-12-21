---
name: canvas-textures-3d
description: "Build a Three.js gallery whose surfaces are programs, not image files \u2014 each plane carries a seeded procedural CanvasTexture poster (type, gradient, pattern drawn in Canvas2D after fonts.ready), sRGB colour space and max anisotropy so oblique planes stay crisp, one live label canvas redrawn throttled with a single reused texture (needsUpdate = full re-upload, so budget it), VRAM counted, atlas + UV offsets past ~12 planes, dark editorial layout with pointer parallax, halved canvas resolution on phone, live canvas frozen at a composed frame under reduced motion. Zero image downloads."
---

# Canvas Textures 3D (procedural surfaces)

The texture is a **program, not a file**. Draw with ordinary Canvas2D —
`fillRect`, arcs, gradients, text, noise — into an offscreen canvas, wrap
it in `THREE.CanvasTexture`, assign it as `map` on plane/box/curved
geometry. Zero image downloads, resolution chosen at runtime, content
personalised from brand tokens or real data, and redrawn live when it
must move. The craft details AI usually skips: **sRGB + anisotropy** or
colours wash out and oblique planes dissolve into mush; **redraw =
re-upload** — every `needsUpdate = true` re-uploads the whole canvas, so
live canvases are throttled and small, and a new `CanvasTexture` per
frame (a known tutorial anti-pattern) is never created; and
**`document.fonts.ready` before drawing text**, or the texture bakes in
the fallback font forever.

## When to use

- Procedural gallery / signage planes: a wall of posters, cards, tickets
  or screens, each art-directed from a seed — no image assets to ship.
- Live labels and scoreboards in 3D: clock, ticker, price, status —
  redrawn at 4–10fps, text crisp because it is rasterised at texture
  resolution, ≥2× on-screen pixels.
- Data skins: chart, map or pattern drawn from real data onto a product,
  card or floor, brand tokens feeding the 2D drawing so 3D matches DOM.
- Texture-space effects: draw the effect in 2D (ripples, trails, mask,
  displacement/roughness from the same canvas) and let geometry present
  it — cheaper than simulating in 3D. Data maps get **no** sRGB.

## When NOT to use

- A photo on a plane → plain `TextureLoader`; no skill needed.
- Cubes/particles formed from a sampled word or image →
  `voxel-assembly` (it samples canvas; it does not author textures).
- Information that must be read, searched or announced: canvas text is
  invisible to assistive tech and search — keep a DOM twin, or keep it
  in DOM entirely.
- Per-frame full-screen redraws at 1024²+: the re-upload cost eats the
  frame. Shrink the canvas, throttle, or move the effect to a shader
  (`ambient-shader-background`, `fluid-sim`).
- Photoreal product surfaces needing authored PBR maps — procedural
  canvas is for graphic/data surfaces, not scanned realism.

## Reference examples

- Den Kravchu reel "9 web effects that make sites feel alive" (GetLayers
  templates, comment funnel) — slot: code-drawn 2D canvas mapped onto 3D
  planes. Reel internals NOT claimed; mechanism rebuilt below from
  canonical Three.js texture practice.
- SNIPPET: Three.js textures cheatsheet (hackuniversity.dev) —
  CanvasTexture dynamic pattern, needsUpdate re-upload warning, sRGB.
- SNIPPET: CodeHS Three.js textures — canvas→texture→plane model, UVs,
  offset scrolling.
- SNIPPET: MasterAllArts textures & colour — anisotropy max, power-of-two
  for repeat/mips, sRGB rule, procedural demo.
- SNIPPET: three.js forum, canvas redraw cost — redraw + needsUpdate per
  frame viable at small sizes; repeat/offset cheaper.
- SNIPPET: TheFrontDev realtime displacement CanvasTextures — same canvas
  feeding `map` + `displacementMap` (its new-texture-per-update pattern
  is the anti-pattern this skill avoids).
- Synthesis values below are labelled [S]; reel counts/sizes unknown.

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Poster canvas | 512×768 desktop / 256×384 phone [S] | NPOT fine clamped in WebGL2; POT (256/512/1024) when tiling |
| Live canvas | 1024×256 desktop / 512×128 phone | = 512² pixel count; ≤512² budget for frequent redraw |
| Colour space | `SRGBColorSpace` on every colour map | Canvas pixels are sRGB; skip it and colours wash out. Data maps: linear |
| Anisotropy | `getMaxAnisotropy()`, cap 8 phone | Near-free; without it oblique planes go to mush |
| Live redraw | 8fps desktop / 4fps phone, on-change preferred | Each redraw + needsUpdate = full GPU re-upload |
| Text supersample | Draw at ~2× displayed size | Crisp type at texture resolution |
| Seeding | mulberry32, one seed per poster | Art-directed set, reproducible; shuffle = new seed base |
| Atlas threshold | >~12 planes → one atlas canvas + UV offset | One upload, one material family (see recipe note) |
| Wrap | `RepeatWrapping` only POT + tileable drawing | Wrap-draw shapes at edges if repeat > 1 |
| VRAM budget | Σ w×h×4×1.33 (mips); 8× 1024² ≈ 44MB | Count it; recipe readout shows live total [S] |
| Layout | Dark editorial #0b0b10, Fraunces + IBM Plex Mono | Gallery wall right, copy left; DOM index of poster titles |
| Parallax | Pointer → group rot ±0.06/±0.10 rad, lerped | Hovered plane lifts z +0.18 [S] |
| DPR cap | 1.75 desktop / 1.5 phone | Fill lever |

## Build recipe

Complete working page: Three.js via importmap, a gallery of 8 planes
each carrying its own seeded procedural poster (gradient + pattern +
type), one wide live-label plane underneath (clock + tick bars) redrawn
throttled on a single reused canvas/texture, pointer parallax + hover
lift, shuffle-seeds and pause-live controls, VRAM readout. No external
images; fonts are the only external request besides Three.js itself.
Static posters are drawn **once** after `fonts.ready` and uploaded once;
only the live label ever sets `needsUpdate` again.

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Canvas Textures — Procedural Gallery</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..700;1,9..144,300..700&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>
  :root { --bg:#0b0b10; --ink:#f2efe9; --muted:#9a97a3; --line:rgba(242,239,233,.14); --accent:#ffb454; }
  * { box-sizing:border-box; margin:0; }
  body { background:var(--bg); color:var(--ink); font-family:"IBM Plex Mono",monospace; overflow-x:hidden; }
  #stage { position:fixed; inset:0; }
  #stage canvas { display:block; touch-action:pan-y; }
  .scrim { position:fixed; inset:0; pointer-events:none;
    background:linear-gradient(90deg, rgba(11,11,16,.88) 0%, rgba(11,11,16,.45) 34%, transparent 58%); }
  nav { position:fixed; top:0; left:0; right:0; display:flex; justify-content:space-between;
    padding:20px 28px; font-size:11px; letter-spacing:.18em; text-transform:uppercase; z-index:3; }
  nav a { color:var(--muted); text-decoration:none; margin-left:22px; }
  main { position:relative; z-index:2; pointer-events:none; }
  section { min-height:100svh; display:flex; flex-direction:column; justify-content:center;
    padding:96px 28px 120px; max-width:560px; }
  .kicker { font-size:11px; letter-spacing:.22em; text-transform:uppercase; color:var(--accent); margin-bottom:18px; }
  h1 { font-family:Fraunces,Georgia,serif; font-weight:340; font-size:clamp(44px,7vw,84px); line-height:.98; }
  h1 em { font-style:italic; color:var(--accent); }
  .lede { margin-top:22px; font-size:13px; line-height:1.75; color:var(--muted); max-width:42ch; }
  .stats { display:flex; gap:34px; margin-top:36px; }
  .stats b { display:block; font-family:Fraunces,Georgia,serif; font-weight:400; font-size:30px; }
  .stats span { font-size:10px; letter-spacing:.16em; text-transform:uppercase; color:var(--muted); }
  .index { margin-top:40px; border-top:1px solid var(--line); }
  .index li { list-style:none; display:flex; justify-content:space-between; padding:9px 0;
    border-bottom:1px solid var(--line); font-size:11px; letter-spacing:.14em; text-transform:uppercase; color:var(--muted); }
  .index li b { color:var(--ink); font-weight:500; }
  .panel { position:fixed; right:20px; bottom:20px; z-index:4; display:flex; gap:10px; align-items:center;
    background:rgba(16,16,22,.66); border:1px solid var(--line); border-radius:14px; padding:12px 14px;
    backdrop-filter:blur(14px); font-size:11px; }
  .panel button { font:inherit; color:var(--ink); background:transparent; border:1px solid var(--line);
    border-radius:999px; padding:8px 14px; cursor:pointer; }
  .panel button:hover { border-color:var(--accent); color:var(--accent); }
  .readout { position:fixed; left:28px; bottom:24px; z-index:3; font-size:11px;
    letter-spacing:.14em; text-transform:uppercase; color:var(--muted); }
  @media (max-width:720px) {
    .scrim { background:linear-gradient(180deg, rgba(11,11,16,.72), transparent 42%, rgba(11,11,16,.55)); }
    section { justify-content:flex-start; padding:104px 20px 150px; }
    .index { display:none; }
    .panel { left:12px; right:12px; bottom:12px; justify-content:center; }
    .readout { display:none; }
  }
</style>
<script type="importmap">
{ "imports": { "three": "https://unpkg.com/three@0.160.0/build/three.module.js" } }
</script>
</head>
<body>
<div id="stage" aria-hidden="true"></div>
<div class="scrim"></div>
<nav><span>Atelier&nbsp;—&nbsp;Surfaces</span><span><a href="#index">Index</a><a href="#live">Live label</a></span></nav>
<main>
  <section>
    <p class="kicker">Procedural gallery · zero image files</p>
    <h1>Every poster is a <em>program.</em></h1>
    <p class="lede">Eight planes, eight seeded Canvas2D drawings — gradient,
      pattern and type composed in code, mapped as textures. One label below
      the wall redraws live; everything else uploads exactly once.</p>
    <div class="stats">
      <div><b id="statPlanes">8</b><span>planes</span></div>
      <div><b>0</b><span>image downloads</span></div>
      <div><b id="statVram">–</b><span>texture VRAM</span></div>
    </div>
    <ul class="index" id="index"></ul>
  </section>
</main>
<p class="readout" id="readout">seed base · 1103</p>
<div class="panel">
  <button id="shuffleBtn" type="button">Shuffle seeds</button>
  <button id="pauseBtn" type="button" aria-pressed="false">Pause live label</button>
</div>

<script type="module">
import * as THREE from 'three';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone = Math.min(innerWidth, innerHeight) < 720;
const stage = document.getElementById('stage');

/* ---------- seeded RNG: the set is art-directed, not random soup ---------- */
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------- poster content: words + palettes, chosen by seed ---------- */
const WORDS = ['SIGNAL', 'ORBIT', 'VELVET', 'STATIC', 'MARROW', 'LUMEN',
               'TIDAL', 'FABLE', 'CINDER', 'HALO', 'PRISM', 'ECHO'];
const PALETTES = [
  ['#1b1035', '#7b2ff7', '#ffb454'], ['#06231f', '#0e7c66', '#d8f3dc'],
  ['#2b0a12', '#c9184a', '#ffd6a5'], ['#0a1a33', '#4361ee', '#caf0f8'],
  ['#241505', '#e07a1f', '#ffe8c2'], ['#101014', '#3a3a46', '#f2efe9'],
  ['#12082b', '#5a189a', '#ff8fab'], ['#04202b', '#118ab2', '#ffd166'],
];
const PATTERNS = ['rings', 'stripes', 'dots', 'sun', 'bars'];

/* Phone tier: halve canvas resolution — static procedural art is the
   cheapest rich surface on mobile (no network, one upload). */
const PW = phone ? 256 : 512, PH = phone ? 384 : 768;

function drawPoster(ctx, w, h, seed, index) {
  const rnd = mulberry32(seed);
  const pal = PALETTES[Math.floor(rnd() * PALETTES.length)];
  const word = WORDS[Math.floor(rnd() * WORDS.length)];
  const pattern = PATTERNS[Math.floor(rnd() * PATTERNS.length)];
  const u = w / 512; /* unit scale so phone tier draws the same art */

  const g = ctx.createLinearGradient(0, 0, w * (0.3 + rnd() * 0.7), h);
  g.addColorStop(0, pal[0]); g.addColorStop(1, pal[1]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);

  ctx.save();
  if (pattern === 'rings') {
    const cx = w * (0.25 + rnd() * 0.5), cy = h * (0.22 + rnd() * 0.3);
    for (let r = 26 * u; r < w * 0.85; r += 26 * u) {
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = pal[2]; ctx.globalAlpha = Math.max(0.06, 0.55 - r / w);
      ctx.lineWidth = 3 * u; ctx.stroke();
    }
  } else if (pattern === 'stripes') {
    ctx.translate(w / 2, h / 2); ctx.rotate(-0.5 + rnd() * 0.35);
    ctx.fillStyle = pal[2];
    for (let x = -w; x < w; x += 34 * u) {
      ctx.globalAlpha = 0.08 + rnd() * 0.3;
      ctx.fillRect(x, -h, (6 + rnd() * 14) * u, h * 2);
    }
  } else if (pattern === 'dots') {
    ctx.fillStyle = pal[2];
    const step = 34 * u;
    for (let y = step; y < h * 0.72; y += step)
      for (let x = step; x < w; x += step) {
        const r = (2 + 9 * Math.abs(Math.sin(x * 0.012 + y * 0.017 + seed))) * u;
        ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      }
  } else if (pattern === 'sun') {
    const cx = w * (0.3 + rnd() * 0.4), cy = h * 0.34, r = w * (0.2 + rnd() * 0.12);
    const rg = ctx.createRadialGradient(cx, cy, r * 0.1, cx, cy, r * 2.1);
    rg.addColorStop(0, pal[2]); rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.9; ctx.fillStyle = rg;
    ctx.beginPath(); ctx.arc(cx, cy, r * 2.1, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = pal[2]; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 0.35; ctx.fillStyle = pal[0];
    for (let i = 0; i < 5; i++) ctx.fillRect(0, cy + r * 0.25 + i * 16 * u, w, 5 * u);
  } else { /* bars */
    ctx.fillStyle = pal[2];
    const n = 14, bw = w / n;
    for (let i = 0; i < n; i++) {
      const bh = h * (0.15 + rnd() * 0.5);
      ctx.globalAlpha = 0.16 + rnd() * 0.5;
      ctx.fillRect(i * bw + 3 * u, h * 0.68 - bh, bw - 6 * u, bh);
    }
  }
  ctx.restore();
  ctx.globalAlpha = 1;

  /* grain: cheap noise speckle, seeded so shuffles are reproducible */
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 900; i++) {
    ctx.globalAlpha = rnd() * 0.07;
    ctx.fillRect(rnd() * w, rnd() * h, 1.4 * u, 1.4 * u);
  }
  ctx.globalAlpha = 1;

  /* type block — drawn at texture res (~2x on-screen), after fonts.ready */
  ctx.fillStyle = pal[2];
  ctx.font = `500 ${21 * u}px "IBM Plex Mono", monospace`;
  ctx.fillText('Nº ' + String(index + 1).padStart(2, '0') + ' — SEED ' + seed, 36 * u, 58 * u);
  ctx.font = `340 ${104 * u}px Fraunces, Georgia, serif`;
  ctx.fillText(word, 32 * u, h - 128 * u);
  ctx.font = `italic 340 ${40 * u}px Fraunces, Georgia, serif`;
  ctx.globalAlpha = 0.85;
  ctx.fillText('drawn, not loaded', 36 * u, h - 72 * u);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = pal[2]; ctx.globalAlpha = 0.5; ctx.lineWidth = 2 * u;
  ctx.strokeRect(18 * u, 18 * u, w - 36 * u, h - 36 * u);
  ctx.globalAlpha = 1;
  return word;
}

/* ---------- renderer / scene ---------- */
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, phone ? 1.5 : 1.75));
renderer.outputColorSpace = THREE.SRGBColorSpace;
stage.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b0b10);
scene.fog = new THREE.Fog(0x0b0b10, 9, 16);
const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 60);
camera.position.set(0, 0.1, 8.6);

const maxAniso = renderer.capabilities.getMaxAnisotropy();
const aniso = phone ? Math.min(8, maxAniso) : maxAniso;

/* The two rules on every colour texture: sRGB (canvas pixels are sRGB —
   skip it and colours wash out) + anisotropy (oblique planes stay crisp). */
function makeTexture(canvas) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = aniso;
  return tex;
}

/* ---------- gallery: 8 planes, each its own canvas + texture ---------- */
const COUNT = 8;
let seedBase = 1103;
const gallery = new THREE.Group();
gallery.position.set(phone ? 0 : 1.55, 0.55, 0);
scene.add(gallery);

const posters = []; /* { canvas, ctx, tex, mesh, lift } — reused on shuffle */
const planeGeo = new THREE.PlaneGeometry(1.18, 1.77);
const indexEl = document.getElementById('index');

for (let i = 0; i < COUNT; i++) {
  const canvas = document.createElement('canvas');
  canvas.width = PW; canvas.height = PH;
  const tex = makeTexture(canvas);
  const mesh = new THREE.Mesh(planeGeo,
    new THREE.MeshBasicMaterial({ map: tex }));
  const col = i % 4, row = Math.floor(i / 4);
  mesh.position.set((col - 1.5) * 1.34, (0.5 - row) * 1.98, -Math.abs(col - 1.5) * 0.22);
  mesh.rotation.y = (col - 1.5) * -0.13;
  mesh.userData.baseZ = mesh.position.z;
  mesh.userData.baseY = mesh.position.y;
  mesh.userData.phase = i * 0.7;
  gallery.add(mesh);
  posters.push({ canvas, ctx: canvas.getContext('2d'), tex, mesh, lift: 0 });
  const li = document.createElement('li');
  li.innerHTML = '<span>Nº ' + String(i + 1).padStart(2, '0') + '</span><b></b>';
  indexEl.appendChild(li);
}

/* Draw (or redraw on shuffle) every poster into its EXISTING canvas and
   flag the EXISTING texture — never a new CanvasTexture per redraw. */
function paintPosters() {
  posters.forEach((p, i) => {
    const word = drawPoster(p.ctx, PW, PH, seedBase + i * 131, i);
    p.tex.needsUpdate = true; /* one full re-upload per poster, on demand */
    indexEl.children[i].querySelector('b').textContent = word;
  });
  document.getElementById('readout').textContent = 'seed base · ' + seedBase;
}

/* ---------- one live label: throttled redraw, single reused texture ---------- */
const LW = phone ? 512 : 1024, LH = phone ? 128 : 256;
const liveCanvas = document.createElement('canvas');
liveCanvas.width = LW; liveCanvas.height = LH;
const liveCtx = liveCanvas.getContext('2d');
const liveTex = makeTexture(liveCanvas);
const liveMesh = new THREE.Mesh(
  new THREE.PlaneGeometry(5.3, 1.325),
  new THREE.MeshBasicMaterial({ map: liveTex }));
liveMesh.position.set(phone ? 0 : 1.55, -2.35, -0.35);
scene.add(liveMesh);

let tick = 0;
function drawLive(frozen) {
  const ctx = liveCtx, w = LW, h = LH, u = w / 1024;
  ctx.fillStyle = '#101016'; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(242,239,233,.25)'; ctx.lineWidth = 2 * u;
  ctx.strokeRect(10 * u, 10 * u, w - 20 * u, h - 20 * u);
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  ctx.fillStyle = '#ffb454';
  ctx.font = `500 ${30 * u}px "IBM Plex Mono", monospace`;
  ctx.fillText(frozen ? 'LIVE LABEL — HELD' : 'LIVE LABEL — REDRAWN IN PLACE', 44 * u, 66 * u);
  ctx.fillStyle = '#f2efe9';
  ctx.font = `340 ${108 * u}px Fraunces, Georgia, serif`;
  ctx.fillText(hh + ':' + mm + ':' + ss, 40 * u, 190 * u);
  /* tick bars: visible proof of redraw, seeded by tick so it reads as data */
  const rnd = mulberry32(7000 + tick);
  ctx.fillStyle = '#ffb454';
  for (let i = 0; i < 24; i++) {
    const bh = (18 + rnd() * 96) * u;
    ctx.globalAlpha = 0.35 + rnd() * 0.65;
    ctx.fillRect(w - 460 * u + i * 17 * u, 200 * u - bh, 9 * u, bh);
  }
  ctx.globalAlpha = 1;
  liveTex.needsUpdate = true; /* full re-upload of 1024x256 — hence the throttle */
}

/* VRAM budget, shown not guessed: sum w*h*4 bytes, x1.33 for mip chain. */
function reportVram() {
  const bytes = (COUNT * PW * PH + LW * LH) * 4 * 1.33;
  document.getElementById('statVram').textContent =
    (bytes / 1048576).toFixed(1) + ' MB';
  document.getElementById('statPlanes').textContent = String(COUNT);
}

/* ---------- interaction: pointer parallax + hover lift ---------- */
const pointer = { x: 0, y: 0 };
const raycaster = new THREE.Raycaster();
let hovered = null;
addEventListener('pointermove', (e) => {
  pointer.x = (e.clientX / innerWidth) * 2 - 1;
  pointer.y = (e.clientY / innerHeight) * 2 - 1;
  raycaster.setFromCamera(
    new THREE.Vector2(pointer.x, -pointer.y), camera);
  const hit = raycaster.intersectObjects(posters.map((p) => p.mesh))[0];
  hovered = hit ? hit.object : null;
}, { passive: true });

let livePaused = false;
document.getElementById('shuffleBtn').addEventListener('click', () => {
  seedBase = 1000 + Math.floor(Math.random() * 9000);
  paintPosters();
  if (reduced) renderOnce();
});
const pauseBtn = document.getElementById('pauseBtn');
pauseBtn.addEventListener('click', () => {
  livePaused = !livePaused;
  pauseBtn.setAttribute('aria-pressed', String(livePaused));
  pauseBtn.textContent = livePaused ? 'Resume live label' : 'Pause live label';
  if (livePaused) drawLive(true);
});

/* ---------- resize / render loop ---------- */
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h);
  camera.aspect = w / h;
  /* Pull back on narrow screens so the wall never crops. */
  camera.position.z = camera.aspect < 0.8 ? 12.5 : camera.aspect < 1.2 ? 10.2 : 8.6;
  camera.updateProjectionMatrix();
  if (reduced) renderOnce();
}
addEventListener('resize', resize);

function renderOnce() { renderer.render(scene, camera); }

const LIVE_MS = phone ? 250 : 125; /* 4fps phone / 8fps desktop cap */
let lastLive = 0, raf = 0, running = false;
function frame(now) {
  if (!running) return;
  const t = now / 1000;
  /* Parallax: group eases toward pointer; planes idle-float on phase. */
  gallery.rotation.y += ((pointer.x * 0.10) - gallery.rotation.y) * 0.045;
  gallery.rotation.x += ((pointer.y * 0.06) - gallery.rotation.x) * 0.045;
  liveMesh.rotation.y = gallery.rotation.y * 0.6;
  posters.forEach((p) => {
    const target = p.mesh === hovered ? 0.18 : 0;
    p.lift += (target - p.lift) * 0.12;
    p.mesh.position.z = p.mesh.userData.baseZ + p.lift;
    p.mesh.position.y = p.mesh.userData.baseY +
      Math.sin(t * 0.7 + p.mesh.userData.phase) * 0.03;
  });
  /* Live label: redraw only on the throttle tick — never per frame. */
  if (!livePaused && now - lastLive >= LIVE_MS) {
    lastLive = now; tick++; drawLive(false);
  }
  renderer.render(scene, camera);
  raf = requestAnimationFrame(frame);
}
function start() {
  if (!running && !reduced) { running = true; raf = requestAnimationFrame(frame); }
}
function stop() { running = false; cancelAnimationFrame(raf); }
document.addEventListener('visibilitychange', () => {
  document.hidden ? stop() : start();
});

/* Wait for fonts before ANY text is baked into a texture — otherwise the
   fallback font is permanent. Then paint once, report VRAM, start. */
Promise.all([
  document.fonts.load('340 104px Fraunces'),
  document.fonts.load('italic 340 40px Fraunces'),
  document.fonts.load('500 21px "IBM Plex Mono"'),
]).then(() => document.fonts.ready).then(() => {
  paintPosters();
  drawLive(reduced); /* reduced motion: one composed frame, then frozen */
  reportVram();
  resize();
  if (reduced) renderOnce(); else start();
});

/* Teardown: textures hold GPU memory until disposed. */
addEventListener('pagehide', () => {
  posters.forEach((p) => { p.tex.dispose(); p.mesh.material.dispose(); });
  liveTex.dispose(); liveMesh.material.dispose();
  planeGeo.dispose(); renderer.dispose();
});
</script>
</body>
</html>
```

Atlas note (past ~12 planes): stop giving every plane its own canvas.
Draw all posters into ONE atlas canvas (e.g. 2048×2048, 4×4 cells of
512×512), create one `CanvasTexture` and one material family, and give
each plane geometry UVs offset into its cell (`geometry.attributes.uv`
scaled by cell fraction + offset; or `tex.clone()` with `repeat`/`offset`
per plane — clones share the image, so still one upload). Trade-offs:
one upload and far fewer texture binds, but a redraw of one cell
re-uploads the whole atlas, and mip bleeding between cells needs padding
gutters (draw each poster inset ~8px, clamp UVs inside the cell). Live
labels never go in the atlas — they keep their own small canvas so their
throttled re-upload stays cheap.

Variants: curved signage (same texture on `CylinderGeometry` open-ended
segment — anisotropy earns its keep); data skin (feed real values into
`drawPoster` instead of the seed for bars/words; brand tokens as palette);
same canvas as `map` + `displacementMap`/`roughnessMap` (data maps:
linear colour space, no sRGB); tiling floor/wall (POT canvas,
`RepeatWrapping`, wrap-draw shapes at edges, scroll via `tex.offset` —
cheaper than redraw); offset-scrolled ticker (draw once, animate
`offset.x`, zero re-uploads).

## Mobile / touch

- Phone tier halves every canvas (posters 256×384, live 512×128),
  anisotropy capped at 8, DPR 1.5, live redraw 4fps. Static procedural
  textures are the cheapest rich surface on mobile — no network, one
  upload each.
- Camera pulls back by aspect (z 12.5 under 0.8) so the wall never crops;
  gallery recentres, scrim flips to top/bottom, DOM index hides, control
  panel becomes a bottom bar.
- `touch-action: pan-y` keeps vertical scroll native; parallax follows
  touch drags harmlessly, hover lift simply never triggers.
- Stagger first uploads across frames behind a preloader if plane count
  grows — eight 512×768 uploads in one frame can hitch on low-end GPUs.

## Accessibility / reduced motion

- Canvas stage `aria-hidden`; poster titles live in the DOM index list
  (the DOM twin) — canvas text is invisible to AT and search, so anything
  that matters is duplicated in DOM or not drawn at all.
- `prefers-reduced-motion`: live canvas drawn once at a composed frame
  and frozen (label reads HELD), no parallax, no float, no loop — a
  single render, re-rendered only on resize/shuffle.
- Pause button (`aria-pressed`) holds the live label; auto-pause of the
  render loop on hidden tab.
- Headline contrast sits on the scrim, never on raw poster art.

## Performance

Lever order: canvas resolution → live redraw rate → plane count/atlas →
DPR. Static posters cost one upload and then behave like loaded images.
The live label is the only recurring cost: 1024×256×4 ≈ 1MB re-upload
per redraw, capped at 8fps (4fps phone) — keep live canvases ≤512²
pixel count for frequent redraw, ≤1024² for occasional. VRAM is counted
in the readout (Σ w×h×4×1.33 for mips; recipe ≈ 8×512×768 + live ≈
18MB desktop, ~4.5MB phone [S]) — eight 1024² hero textures would be
≈44MB, so hero size is for one plane, not the wall. Reuse canvas +
texture objects on every redraw; dispose textures/materials on teardown.

## Do / Don't

- Do set `colorSpace = SRGBColorSpace` and max anisotropy on every
  colour CanvasTexture; leave data maps (displacement/roughness) linear.
- Do wait for `document.fonts.ready` (and `fonts.load` the exact
  weights) before drawing text — baked fallback type is forever.
- Do seed the drawing; reproducible art direction beats random soup,
  and shuffle becomes a feature instead of a bug.
- Do throttle live redraws and redraw on change only where possible.
- Don't create a new `CanvasTexture` per frame/redraw — reuse one canvas
  + one texture, set `needsUpdate = true`.
- Don't redraw a 1024² canvas every frame; shrink it, throttle it, or
  scroll `tex.offset` instead.
- Don't tile a non-power-of-two or non-tileable drawing with
  `RepeatWrapping`; POT + wrap-drawn edges, or clamp.
- Don't put essential information only inside a texture — DOM twin it.

## Combination notes

Pairs with: `design-md` identity tokens (palettes/type feed the 2D
drawing so 3D matches DOM), `micro-interactions` layer, `text-reveal`
headlines over the scrim, `curved-wipe` transitions. Router: surface art
generated in code = canvas-textures-3d; cubes from a sampled word =
`voxel-assembly`; one painted card face inside another effect =
`card-at-sea`; word texture for shader inversion = `liquid-ink-reveal`;
photo on a plane = plain texture load. One gallery wall per page; a
second live canvas doubles the re-upload budget — share one ticker
canvas across planes via atlas/offset instead.

## What changed / spotted-source note

Pack #11 (2026-12-17), from Den Kravchu's "9 web effects that make sites
feel alive" reel slot: code-drawn 2D canvas mapped onto 3D planes. No
prompts, code or assets copied; GetLayers internals unknown and not
claimed. Mechanism rebuilt from the canonical references above; sizes,
rates, palette and layout values are synthesis [S]. Dedup: NEW —
CanvasTexture appears in the library only incidentally (`voxel-assembly`
samples canvas, `card-at-sea` paints one card face, `liquid-ink-reveal`
renders one word for a shader); none teaches procedural drawing recipes,
atlas/UV-offset galleries, live-redraw budgeting, or the
sRGB/anisotropy/POT rules. Foundational technique skill other skills
consume, same class as `fixed-webgl-dom-sync`.
