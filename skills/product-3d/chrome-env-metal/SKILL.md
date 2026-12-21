---
name: chrome-env-metal
description: ">-"
---

# Chrome Env Metal — the environment is the material

Chrome has almost no colour of its own. A conductor at `metalness: 1` has
essentially no diffuse response, so everything you see on the object is the
environment sampled along the reflection vector. That inverts the usual
workflow: you do not paint the object, you **light a room for it to mirror** —
and the craft detail that makes it read as chrome rather than grey plastic is
the *dark gaps between the lights*. A bright overhead softbox, one cool
vertical strip, one warm strip, a low horizon band, and black everywhere
else: as the form turns, those cards sweep across its curves as hard white
bands separated by near-black bands. That banding — not shininess, not a
gradient — is what the eye recognises as polished metal. A photo HDRI gives
you someone else's room; a custom PMREM studio scene gives you brand control:
card position, colour temperature and band width are design tokens.

## When to use

- A hero object that must feel expensive and physical: emblem, logo mark,
  trophy, jewellery, watch case, headphone, bottle, automotive trim.
- Brand moments where the reflection can carry identity — warm card on one
  side, cool card on the other, tint matched to the palette.
- A slow, premium hero: gentle rotation or pointer tilt where the moving
  reflection sweep *is* the animation, with editorial type around it.
- Material configurators: roughness (polished → satin), tint (silver → gold
  → copper → gunmetal) and shape swaps are cheap uniform/geometry changes on
  one mesh.
- Dark pages. Chrome bands need a dark ground to separate from; on white it
  washes into the background unless the room is redesigned brighter.

## When NOT to use

- **Flowing, merging, liquid metal** (blob, chrome wordmark over a banded
  ramp, gooey morph) → `05-liquid-metal`. That is a shader surface with no
  mesh, no PBR and no environment; it cannot put chrome on a product, and
  this skill cannot make metal flow. Router: *flowing/merging* →
  liquid-metal; *solid object reflecting a studio* → chrome-env-metal.
- **Glass, crystal, refraction, dispersion** → `prism-bolt`. Chrome reflects;
  it does not transmit. A transparent object in this material goes black.
- **Iridescent / oil-slick / holographic shells** → `holo-shader`. Tint here
  is a single F0 colour, not a view-dependent hue cycle.
- Flat UI chrome (buttons, borders, text) — use a CSS gradient; a WebGL
  canvas for a button is waste and a focus/contrast hazard.
- Scenes needing the metal to reflect *other moving objects* in real time.
  That requires a per-frame `CubeCamera` (six renders per frame); only pay
  for it when a neighbouring object must visibly appear in the surface.
  Static PMREM is the default.
- Photoreal product photography replacement where exact real-world
  reflections are legally/visually required — shoot it or use a captured HDRI
  of the real set.

## Reference examples

Honesty note: the Den Kravchu reel that seeded this pack was not inspected
frame-by-frame, and its internals are **not claimed** here. The mechanism is
rebuilt canonically from the snippet-level references below (search extracts
only, not full reads) plus standard Three.js PBR practice. Values marked
[S] are synthesis — chosen, tuned defaults, not quoted from a source.

- skillmd, "3D metal material" (snippet): dark room + bright cards, F0 tint
  carried in material `color`, roughness variation to break CG perfection,
  ACES tone mapping applied last.
  https://skillmd.com/skills/mengto/3d-metal-material
- What The Frontend, "environment-mapped mesh" (snippet): PMREM environment,
  metalness ~0.9 / roughness ~0.1 as a starting point.
  https://www.whatthefrontend.com/effects/environment-mesh/
- TutorialsCenter, "environment maps and PBR textures" (snippet):
  `RoomEnvironment` / PMREM workflow as the zero-asset fallback.
  https://tutorialscenter.com/threejs/environment-maps-and-pbr-textures

## Design tokens

| Token | Value | Notes |
|---|---|---|
| `--bg` | `#0a0a0c` | Page ground; keep separate from the env so the room is felt, not seen |
| `--ink` | `#f2f1ec` | Editorial type on dark |
| `--muted` | `#9b9a94` | Meta labels, captions |
| `--line` | `rgba(242,241,236,.16)` | Hairlines, control panel border |
| Room colour | `#050506` [S] | Near-black, not pure black — pure black bands look like holes |
| Card: overhead softbox | radiance `5.0`, neutral white [S] | The big top band; widest card |
| Card: left strip | radiance `3.4`, cool `#bfd4ff` direction [S] | Vertical edge light, defines silhouette |
| Card: right strip | radiance `2.6`, warm `#ffd9b0` direction [S] | Warm/cool opposition is the premium cue |
| Card: horizon band | radiance `1.8`, low + wide [S] | Sweeps across lower curves as it tilts |
| Card: rear rim | radiance `4.0`, narrow [S] | Thin hot edge separating object from ground |
| Card count | 3–6 total | More cards = busier, cheaper-looking reflections |
| `metalness` | `1.0` | Conductors only; 0.9 is a compromise for dirty metal |
| `roughness` | `0.05–0.15` polished, `0.2–0.35` brushed/satin | Below 0.03 reads as a mirror with aliasing sparkle |
| Tint (F0 in `color`) | silver `#f4f4f6`, gold `#e8b873`, copper `#e08a5f`, rose `#e8a7a0`, gunmetal `#8b9096` [S] | Tint multiplies reflections; white ≈ silver |
| `envMapIntensity` | `0.9–1.6` [S] | Raise before raising card radiance — cheaper to reason about |
| Tone mapping | `ACESFilmic`, exposure `0.9–1.2` | HDR card values >1 clip to white slabs without it |
| Output | `outputColorSpace = SRGBColorSpace` | Set explicitly; do not rely on defaults across versions |
| Tilt | `±8–14°`, damped lerp `0.06–0.10` [S] | Reflection sweep should lag the pointer slightly |
| Idle rotation | `0.05–0.15 rad/s` [S] | Slow enough to read as object, not turntable demo |
| DPR cap | `1.75` desktop / `1.5` phone | Fill cost is the whole performance story |
| Geometry | bevelled, smooth normals, generous segments | Flat face = one env sample = flat grey |

## Build recipe

One self-contained page: editorial nav and headline over a full-bleed canvas,
a chrome torus knot (swappable to an extruded emblem or an orb), a PMREM
studio built from emissive cards in a dark room, damped pointer tilt, and a
small control panel for roughness, tint and shape. Save as `index.html` and
serve over HTTP (ES modules + importmap do not run from `file://` in all
browsers).

Key decisions baked in:

- **Custom studio scene, not an HDRI file** — zero assets, full brand
  control, baked once with `PMREMGenerator.fromScene`. `RoomEnvironment`
  would work as a fallback but its generic bright room kills the black
  bands.
- **`scene.environment` set, `scene.background` left as CSS** — the room
  lights the metal but is never seen; the page ground stays a flat brand
  colour the type can sit on.
- **Card colours above 1.0** via `new THREE.Color(r, g, b)` with
  `toneMapped: false` on the card material — that HDR headroom is what ACES
  rolls off into a soft hot band instead of a clipped slab.
- **Emblem geometry is extruded with bevels** — the bevel is where the
  reflection bends and the chrome reads; an unbevelled extrusion is grey
  cardboard.
- **Damped tilt, not direct mapping** — target angles from the pointer,
  current angles lerped toward them; the lag is what makes it feel heavy.

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>MERIDIAN — Chrome, lit by a room</title>
<style>
  :root{
    --bg:#0a0a0c; --ink:#f2f1ec; --muted:#9b9a94;
    --line:rgba(242,241,236,.16);
    --serif:"Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif;
    --sans:-apple-system,"Segoe UI",Inter,Helvetica,Arial,sans-serif;
    --mono:ui-monospace,"SF Mono",Menlo,Consolas,monospace;
  }
  *{box-sizing:border-box;margin:0}
  html,body{height:100%}
  body{background:var(--bg);color:var(--ink);font-family:var(--sans);
    overflow:hidden;-webkit-font-smoothing:antialiased}
  /* soft pool of light under the object, pure CSS */
  .glow{position:fixed;inset:0;pointer-events:none;
    background:radial-gradient(52% 38% at 50% 62%,rgba(190,205,235,.14),transparent 70%)}
  #stage{position:fixed;inset:0}
  #stage canvas{display:block;width:100%;height:100%;touch-action:none}
  header{position:fixed;inset:0 0 auto 0;display:flex;justify-content:space-between;
    align-items:center;padding:20px clamp(20px,4vw,48px);z-index:3}
  .brand{font-family:var(--mono);font-size:13px;letter-spacing:.34em}
  nav{display:flex;gap:28px}
  nav a{color:var(--muted);text-decoration:none;font-size:13px;letter-spacing:.08em}
  nav a:hover,nav a:focus-visible{color:var(--ink)}
  .headline{position:fixed;left:clamp(20px,4vw,48px);top:16vh;z-index:2;
    pointer-events:none;max-width:min(620px,86vw)}
  .kicker{font-family:var(--mono);font-size:11px;letter-spacing:.3em;
    color:var(--muted);text-transform:uppercase;margin-bottom:14px}
  h1{font-family:var(--serif);font-weight:500;line-height:.98;
    font-size:clamp(44px,7.2vw,96px);letter-spacing:-.01em}
  h1 em{font-style:italic;color:#cfd8ea}
  .sub{margin-top:18px;color:var(--muted);font-size:15px;line-height:1.55;max-width:42ch}
  .meta{position:fixed;left:clamp(20px,4vw,48px);bottom:26px;z-index:2;
    display:flex;gap:36px;font-family:var(--mono);font-size:11px;
    letter-spacing:.14em;color:var(--muted);text-transform:uppercase;pointer-events:none}
  .panel{position:fixed;right:clamp(16px,3vw,40px);bottom:26px;z-index:4;
    width:248px;padding:16px;border:1px solid var(--line);border-radius:14px;
    background:rgba(16,16,19,.72);backdrop-filter:blur(14px)}
  .panel h2{font-family:var(--mono);font-size:11px;letter-spacing:.26em;
    text-transform:uppercase;color:var(--muted);margin-bottom:12px;font-weight:500}
  .row{margin-bottom:14px}
  .row label{display:flex;justify-content:space-between;font-size:12px;
    color:var(--muted);margin-bottom:7px}
  .row output{color:var(--ink);font-family:var(--mono)}
  input[type=range]{width:100%;accent-color:#cfd8ea}
  .swatches,.shapes{display:flex;gap:8px}
  .swatches button{width:32px;height:32px;border-radius:50%;cursor:pointer;
    border:1px solid var(--line);padding:0}
  .swatches button[aria-pressed=true]{outline:2px solid var(--ink);outline-offset:2px}
  .shapes button{flex:1;padding:8px 0;background:transparent;color:var(--muted);
    border:1px solid var(--line);border-radius:8px;cursor:pointer;font-size:12px}
  .shapes button[aria-pressed=true]{color:var(--ink);border-color:var(--ink)}
  button:focus-visible,input:focus-visible,a:focus-visible{
    outline:2px solid #cfd8ea;outline-offset:3px}
  .fallback{position:fixed;inset:auto 20px 96px 20px;z-index:5;display:none;
    padding:14px 16px;border:1px solid var(--line);border-radius:12px;
    background:#141417;color:var(--muted);font-size:14px;line-height:1.5}
  @media (max-width:720px){
    .headline{top:11vh}.sub{display:none}.meta{display:none}
    .panel{left:16px;right:16px;width:auto;bottom:16px}
    nav a:not(:last-child){display:none}
  }
</style>
<script type="importmap">
{ "imports": { "three": "https://unpkg.com/three@0.160.0/build/three.module.js" } }
</script>
</head>
<body>
<div class="glow" aria-hidden="true"></div>
<div id="stage" role="img"
  aria-label="A polished chrome sculpture reflecting a dark studio with bright softbox lights. Drag to tilt it."></div>

<header>
  <div class="brand">MERIDIAN</div>
  <nav aria-label="Primary">
    <a href="#object">Object</a><a href="#material">Material</a><a href="#studio">Studio</a>
  </nav>
</header>

<section class="headline">
  <p class="kicker">Material study — N° 11</p>
  <h1>Chrome is<br>a <em>room,</em><br>remembered.</h1>
  <p class="sub">The metal has no colour of its own. Five lights in a black
    room, baked once, are everything you see sweeping across the form.</p>
</section>

<div class="meta" aria-hidden="true">
  <span>Metalness 1.0</span><span>PMREM studio</span><span>ACES</span>
</div>

<form class="panel" id="controls">
  <h2>Finish</h2>
  <div class="row">
    <label for="rough">Roughness <output id="roughOut">0.08</output></label>
    <input id="rough" type="range" min="0.03" max="0.4" step="0.01" value="0.08">
  </div>
  <div class="row">
    <label id="tintLabel">Tint</label>
    <div class="swatches" role="group" aria-labelledby="tintLabel">
      <button type="button" data-tint="#f4f4f6" aria-pressed="true"  aria-label="Silver"   style="background:linear-gradient(135deg,#fff,#8b9096)"></button>
      <button type="button" data-tint="#e8b873" aria-pressed="false" aria-label="Gold"     style="background:linear-gradient(135deg,#ffe3ae,#b07f3a)"></button>
      <button type="button" data-tint="#e08a5f" aria-pressed="false" aria-label="Copper"   style="background:linear-gradient(135deg,#ffc4a3,#9c5535)"></button>
      <button type="button" data-tint="#e8a7a0" aria-pressed="false" aria-label="Rose"     style="background:linear-gradient(135deg,#ffd9d4,#b0766e)"></button>
      <button type="button" data-tint="#8b9096" aria-pressed="false" aria-label="Gunmetal" style="background:linear-gradient(135deg,#c9ced6,#4c5057)"></button>
    </div>
  </div>
  <div class="row" style="margin-bottom:0">
    <label id="shapeLabel">Form</label>
    <div class="shapes" role="group" aria-labelledby="shapeLabel">
      <button type="button" data-shape="knot"   aria-pressed="true">Knot</button>
      <button type="button" data-shape="emblem" aria-pressed="false">Emblem</button>
      <button type="button" data-shape="orb"    aria-pressed="false">Orb</button>
    </div>
  </div>
</form>

<p class="fallback" id="fallback">WebGL is unavailable, so the chrome object
  cannot render. The finish is polished metal reflecting a dark studio —
  silver, gold, copper, rose or gunmetal over a near-black ground.</p>

<script type="module">
import * as THREE from 'three';

const stage = document.getElementById('stage');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse = matchMedia('(pointer: coarse)').matches;

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
} catch (e) {
  document.getElementById('fallback').style.display = 'block';
  throw e;
}
renderer.toneMapping = THREE.ACESFilmicToneMapping;   // HDR cards roll off, not clip
renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;
stage.appendChild(renderer.domElement);

const scene = new THREE.Scene();                       // background stays CSS
const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 60);
camera.position.set(0, 0.35, 7.2);
camera.lookAt(0, 0, 0);

/* ---- The studio: a dark room + emissive cards, baked once with PMREM ---- */
function buildStudioEnv() {
  const env = new THREE.Scene();
  const room = new THREE.Mesh(
    new THREE.BoxGeometry(30, 30, 30),
    new THREE.MeshBasicMaterial({ side: THREE.BackSide, toneMapped: false })
  );
  room.material.color.setRGB(0.02, 0.02, 0.022);       // near-black, not a hole
  env.add(room);

  // [width, height, position, lookAt origin?, rgb radiance] — radiance > 1 is HDR
  const cards = [
    [10, 4.5, [0, 7, 2],    [5.0, 5.0, 5.0]],          // overhead softbox
    [2.2, 11, [-8, 1, 1],   [1.9, 2.5, 3.6]],          // left strip, cool
    [2.6, 9,  [8, 0.5, 0],  [3.2, 2.2, 1.4]],          // right strip, warm
    [16, 1.6, [0, -5.5, 4], [1.7, 1.75, 1.9]],         // low horizon band
    [7, 1.2,  [0, 3.5, -9], [4.0, 4.0, 4.2]]           // rear rim
  ];
  for (const [w, h, pos, rgb] of cards) {
    const card = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ toneMapped: false })
    );
    card.material.color.setRGB(rgb[0], rgb[1], rgb[2]);
    card.position.set(pos[0], pos[1], pos[2]);
    card.lookAt(0, 0, 0);
    env.add(card);
  }
  const pmrem = new THREE.PMREMGenerator(renderer);
  const tex = pmrem.fromScene(env, 0.04).texture;      // slight blur = softbox edge
  pmrem.dispose();
  return tex;
}
scene.environment = buildStudioEnv();                  // IBL for every PBR surface

/* ---- The metal ---- */
const chrome = new THREE.MeshPhysicalMaterial({
  color: new THREE.Color('#f4f4f6'),                   // F0 tint; white ≈ silver
  metalness: 1.0,
  roughness: 0.08,
  envMapIntensity: 1.25
});

function emblemGeometry() {
  // Abstract chevron-diamond mark. The bevel is where the reflection bends.
  const s = new THREE.Shape();
  s.moveTo(0, 1.55); s.lineTo(1.15, 0.35); s.lineTo(0.42, 0.35);
  s.lineTo(0.42, -1.35); s.lineTo(-0.42, -1.35); s.lineTo(-0.42, 0.35);
  s.lineTo(-1.15, 0.35); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.55, bevelEnabled: true, bevelThickness: 0.22,
    bevelSize: 0.18, bevelSegments: 6, curveSegments: 24
  });
  geo.center();
  return geo;
}

const seg = coarse ? 0.55 : 1;                          // lighter tessellation on phones
const geometries = {
  knot:   new THREE.TorusKnotGeometry(1.05, 0.34, Math.round(240 * seg), Math.round(40 * seg)),
  emblem: emblemGeometry(),
  orb:    new THREE.SphereGeometry(1.35, Math.round(96 * seg), Math.round(64 * seg))
};
const mesh = new THREE.Mesh(geometries.knot, chrome);
const group = new THREE.Group();
group.add(mesh);
group.position.x = 1.15;                                 // sit right of the headline
scene.add(group);

/* ---- Motion: damped pointer tilt + slow idle turn ---- */
let targetX = 0.18, targetY = -0.5;                      // composed resting angle
let curX = targetX, curY = targetY, dragging = false, lastPX = 0, lastPY = 0;

addEventListener('pointermove', (e) => {
  if (reduced) return;
  if (dragging) {
    targetY += (e.clientX - lastPX) * 0.006;
    targetX = THREE.MathUtils.clamp(targetX + (e.clientY - lastPY) * 0.004, -0.6, 0.7);
    lastPX = e.clientX; lastPY = e.clientY;
  } else if (!coarse) {
    targetY = -0.5 + (e.clientX / innerWidth - 0.5) * 0.5;   // ±~14°
    targetX = 0.18 + (e.clientY / innerHeight - 0.5) * 0.36;
  }
});
renderer.domElement.addEventListener('pointerdown', (e) => {
  dragging = true; lastPX = e.clientX; lastPY = e.clientY;
  renderer.domElement.setPointerCapture(e.pointerId);
});
addEventListener('pointerup', () => { dragging = false; });

/* ---- Controls ---- */
const rough = document.getElementById('rough');
const roughOut = document.getElementById('roughOut');
rough.addEventListener('input', () => {
  chrome.roughness = Number(rough.value);
  roughOut.textContent = Number(rough.value).toFixed(2);
});
document.querySelectorAll('[data-tint]').forEach((btn) => {
  btn.addEventListener('click', () => {
    chrome.color.set(btn.dataset.tint);
    document.querySelectorAll('[data-tint]').forEach((b) =>
      b.setAttribute('aria-pressed', String(b === btn)));
  });
});
document.querySelectorAll('[data-shape]').forEach((btn) => {
  btn.addEventListener('click', () => {
    mesh.geometry = geometries[btn.dataset.shape];
    document.querySelectorAll('[data-shape]').forEach((b) =>
      b.setAttribute('aria-pressed', String(b === btn)));
  });
});

/* ---- Resize, DPR cap, render loop with visibility pause ---- */
function resize() {
  const dpr = Math.min(devicePixelRatio || 1, coarse ? 1.5 : 1.75);
  renderer.setPixelRatio(dpr);
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  group.position.x = innerWidth < 760 ? 0 : 1.15;
  group.position.y = innerWidth < 760 ? 0.55 : 0;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

let running = true, last = performance.now(), spin = 0;
document.addEventListener('visibilitychange', () => { running = !document.hidden; });
new IntersectionObserver(([e]) => { running = e.isIntersecting && !document.hidden; })
  .observe(stage);

function frame(now) {
  requestAnimationFrame(frame);
  if (!running) { last = now; return; }
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  if (!reduced && !dragging) spin += dt * 0.09;         // ~0.09 rad/s idle turn
  const k = reduced ? 1 : 1 - Math.pow(0.0015, dt);     // frame-rate independent damping
  curX += (targetX - curX) * k;
  curY += (targetY - curY) * k;
  group.rotation.set(curX, curY + spin, 0);
  renderer.render(scene, camera);
}
requestAnimationFrame(frame);
</script>
</body>
</html>
```

Tuning order when it looks wrong: (1) bands too weak → widen the dark gaps
(move cards apart / shrink them) before raising radiance; (2) object reads
grey, not chrome → roughness too high or room too bright; (3) white slabs →
lower card radiance or exposure, confirm ACES is on; (4) silhouette lost →
add/raise the rear rim card, not a scene light. A roughness-variation map
(faint smears/scratches as `roughnessMap`) is the optional last step that
breaks CG perfection on close-up product work.

## Mobile / touch

- PMREM bake happens once at startup and is cheap; the recurring cost is
  fragment fill, so cap DPR at **1.5** on coarse pointers and shrink
  geometry tessellation (recipe scales segment counts by 0.55).
- Tilt is **drag-only** on touch (`touch-action: none` on the canvas so the
  drag tilts instead of scrolling the hero). Never ask for gyroscope
  permission for a hero — the prompt costs more goodwill than the effect
  earns.
- Recompose, don't just shrink: under ~760px the object centres and rises,
  the sub-copy and meta row drop, and the control panel becomes a bottom
  sheet. Check the headline never sits on a bright card band at phone width.
- Test on a mid-range Android, not only a flagship: metalness-1 PBR is one
  env sample per fragment and should hold 60fps, but thermal throttling at
  DPR 1.5 with antialiasing is the usual failure.

## Accessibility / reduced motion

- `prefers-reduced-motion`: no idle rotation, no pointer tilt — the object
  rests at a **composed static angle chosen so a card edge crosses the
  form** (the best single reflection), not face-on flat. Controls still work;
  changing finish is user-initiated, not motion.
- The canvas is decorative-adjacent: give its container `role="img"` and an
  `aria-label` describing the object and finish, and keep all real content
  (headline, copy, controls) as DOM text — never bake words into the scene.
- Every control is a real `<button>`/`<input>` with a visible label,
  `aria-pressed` state on toggles, and a `:focus-visible` outline that
  survives on the dark ground.
- Contrast: muted meta text (`#9b9a94` on `#0a0a0c`) is for large/label use;
  body copy stays at full ink or is checked to 4.5:1. The chrome itself
  carries no information, so its contrast is exempt — but don't put text
  *over* the object where a white band can pass behind it.
- WebGL failure shows a text fallback describing the finish; a CSS chrome
  gradient shape is an acceptable visual fallback, a blank hero is not.

## Performance

- One mesh + one baked env texture is a light scene; budget goes to fill
  rate. DPR caps (1.75 / 1.5) matter more than any material tweak.
- Bake PMREM **once**. Re-baking per frame or per pointer move is the
  classic self-inflicted wound; only re-bake if the user edits the studio.
- No per-frame `CubeCamera` unless live inter-object reflection is a stated
  requirement (six scene renders per frame, plus mipmap generation).
- Pause rendering when the hero is off-screen (`IntersectionObserver`) or
  the tab is hidden; keep the rAF loop but skip the render.
- Reuse geometries across shape swaps (recipe pre-builds all three) and
  dispose the PMREM generator after baking. Dispose env texture and
  geometries on teardown in SPA contexts.
- Antialiasing on + DPR cap beats antialiasing off + full DPR for chrome:
  band edges alias visibly on curves, and MSAA cleans exactly those edges.

## Do / Don't

**Do**

- Design the room first: card count, size, temperature and gaps are the
  design tokens; the mesh is almost an afterthought.
- Keep the room near-black so black bands separate the white bands — that
  separation *is* chrome.
- Bevel every extruded edge and use smooth normals; curvature is what bends
  reflections into bands.
- Set ACES + sRGB explicitly, and give cards HDR radiance (>1) for soft
  roll-off.
- Damp the tilt; heavy objects lag.
- Compose the reduced-motion/resting angle so a card edge crosses the form.

**Don't**

- Don't fake chrome with a grey `MeshStandardMaterial` and a directional
  light — no env, no chrome, just plastic.
- Don't use a bright generic HDRI/RoomEnvironment and expect black bands;
  a bright room makes white metal.
- Don't add scene lights to "help" a metalness-1 surface — direct lights
  contribute almost nothing diffuse; fix the env instead.
- Don't raise roughness to hide aliasing; cap DPR sanely and keep MSAA.
- Don't put flat, unbevelled faces on the hero object.
- Don't run a second heavy hero (liquid metal, prism, holo) in the same
  viewport.

## Combination notes

- **One heavy hero per viewport.** Chrome-env-metal *is* the hero; pair it
  with quiet editorial type, hairlines and generous dark space, not another
  shader. `05-liquid-metal`, `prism-bolt` and `holo-shader` are alternative
  heroes for other pages/sections, never roommates.
- Pairs well with: oversized serif/mono editorial type, a CSS radial glow
  or contact shadow under the object, grain overlay at low opacity,
  scroll-triggered tint/roughness changes (uniform tweens, no re-bake).
- A second *small* chrome instance (nav mark, footer emblem) can share the
  same baked env texture in the same renderer — cheap and cohesive. A
  second renderer/canvas for it is not.
- If the page also needs a product grid, render stills from this scene
  (same studio) for the cards instead of running live chrome per card.

## What changed / spotted-source note

New skill from pack 12, seeded by a Den Kravchu reel on chrome reflections
(spotted source; reel internals not inspected and not claimed). Dedup
verdict against the existing library: `05-liquid-metal` is a flowing shader
blob/word over a banded chrome ramp — no mesh, no PBR, no environment — so
it cannot put chrome on a solid product or logo; `prism-bolt` covers glass
refraction and `holo-shader` iridescent shells. A material-system skill —
studio environment design plus PBR tokens — was uncovered, so
`chrome-env-metal` is added as NEW with the router: flowing/merging metal →
liquid-metal; solid object reflecting a studio → chrome-env-metal; never
both heroes in one viewport. Mechanism rebuilt canonically from the
snippet-level references above; synthesis values are marked [S].
