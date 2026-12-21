---
name: skeletal-animation
description: "Build a rigged-character hero \u2014 a skinned glTF/GLB robot or mascot idling/hovering in a Three.js stage that blends into a wave on hover, tap or keyboard focus via AnimationMixer clip crossfades (never a cut), then blends back to idle. Use for mascots, robot/AI products, game and toy brands where the character itself is the greeting. Hard limits \u2014 needs a real rigged model with named Idle/Hover and Wave clips (no model, no effect; placeholder URL must be replaced), one character per hero, model \u22642\u20134MB compressed [S], decorative greeting only, never the sole carrier of information, and hover must always have tap + focus equivalents."
---

# Skeletal Animation (rigged character, idle → wave blend)

A skinned character — robot, mascot, creature — lives in the hero at a
gentle idle/hover loop. When the visitor's pointer reaches it (or they
tap it, or tab to its button) it **blends** into a wave and blends back:
two animation clips crossfaded by an `AnimationMixer`, never a cut,
never a sprite swap. The craft details AI usually skips: **clip
blending with time-warp** — `crossFadeTo(other, 0.3, true)` warps time
scales so the incoming clip doesn't lurch; **weights are not
auto-normalised** — if you layer an upper-body wave over a running idle
you must sum the weights deliberately or the pose doubles up; **raycast
an invisible hit-proxy box**, never the skinned mesh (cheap, stable, and
the target doesn't shrink when the arm raises); and **delta time,
clamped** — `mixer.update(min(dt, 0.05))` so returning from another tab
doesn't teleport the character mid-wave.

## When to use

- Mascot-led heroes: AI assistants, robots, toys, games, kids' products,
  companion apps — the character greeting the visitor *is* the pitch.
- A product with a real 3D asset pipeline (Blender → glTF) where Idle and
  Wave (or Hover / Greet / Jump) clips already exist or can be authored.
- Editorial split hero: copy left, character stage right, one clear
  call-to-action; the wave is a moment of life, not the navigation.
- Onboarding / empty-state / 404 moments where a character reaction
  (wave, shrug, celebrate) rewards an action — same state machine,
  different one-shot clip.

## When NOT to use

- No rigged model and no budget to make one. A procedural capsule with
  code-bobbing is not this skill and reads as a placeholder, not a
  mascot. Use a shader/particle hero instead.
- The 3D is a surface effect on a mesh (hologram scanlines, fresnel,
  glitch material) with no skeleton or clips → `holo-shader`.
- The 3D is points/particles morphing between formations on scroll →
  `scroll-driven-3d`. No rig, no clips, different system.
- Product configurators / turntables where the user orbits a hard-surface
  product — that's orbit controls + materials, not clip blending; a
  waving product usually undermines a spec-led page.
- Crowds, multiple characters, or gameplay: one character per hero. Each
  extra skinned mesh multiplies bone-matrix uploads and clip bookkeeping.
- Information must be read from the gesture (sign language, instructions,
  status). Clips are decoration; put meaning in DOM copy.

## Reference examples

- Den Kravchu reel (as briefed): a rigged 3D robot/character
  idling/hovering; on hover (or proximity) it blends into a wave gesture
  and back, smoothly — clip blending, not a cut. Reel internals and its
  model are NOT claimed; mechanism rebuilt below.
- OPENED in full: Three.js course ch.06 Animation —
  https://invokfung.github.io/blog/2025/08/02/threejs_06_animation/ —
  `AnimationMixer` per character, glTF clips via `GLTFLoader`,
  `clipAction`, `crossFadeTo(other, 0.3, warp=true)`, weight blending
  (0.7/0.3), `LoopOnce` + `clampWhenFinished`, the delta-time rule,
  `SkeletonHelper` for debug, pause off-screen (`mixer.timeScale = 0`),
  morph targets.
- SNIPPET: tutorialscenter AnimationMixer lesson — layered actions (walk
  + arm wave at weight 1 on different bones); warp matches time scales
  during a crossfade. Snippet-level only, not opened in full.
- SNIPPET: three-ws-retarget — overlay one-shots (wave/jump) over a base
  idle/walk, crossfade 0.25s. Snippet-level only. Three.js docs/manual
  were referenced by these sources but not opened for this skill.
- Synthesis values below are labelled [S]; reel timings/model unknown.

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Base clip | `Idle` or `Hover`, `LoopRepeat`, weight 1 | Bob/hover lives in the clip, never code-bobbed on top |
| One-shot clip | `Wave`, `LoopOnce`, `clampWhenFinished = true` | Holds last pose until the blend back starts |
| Crossfade in | 0.25–0.4s, warp `true` | Refs: 0.25s (snippet), 0.3s (opened) |
| Crossfade back | 0.35s [S], warp `true` | Slightly slower return reads as settling, not snapping |
| Wave timeScale | 0.9–1.1 | Tune to character size; big mascots wave slower |
| Layered route | Upper-body wave weight 0→1→0 over running idle | Only if the wave clip doesn't key the legs/root; weights NOT auto-normalised |
| Re-trigger guard | Ignore while waving/returning | Or queue exactly one; never stack crossfades |
| Hit target | Invisible box proxy around character bounds | Raycast the proxy, never the `SkinnedMesh` |
| Look-at (optional) | Head bone yaw ±0.35 rad, pitch ±0.2 rad [S], slerped | Applied after `mixer.update`, so it layers on clips |
| Delta clamp | `dt = min(clock.getDelta(), 0.05)` [S] | Tab-switch return must not jump the pose |
| Model budget | ≤2–4MB, Draco/meshopt compressed [S] | One character; cull unused bones at export |
| Stage | Editorial split, character ≈40–50% width desktop | Pedestal disc + soft shadow ground the hover |
| Palette [S] | Warm paper `#f4f1ea`, ink `#171512`, one accent `#ff4d2e` | Rebind to brand; character materials carry the colour |
| DPR cap | 1.75 desktop / 1.5 phone | Skinned mesh + shadows are the fill cost |
| Fallback | Status line + static stage if model/clips missing | Page copy and CTA must work with no model at all |

## Build recipe

Complete working page. Replace `MODEL_URL` (and the clip/bone names if
your rig differs) — everything else runs as-is. Two blend routes are
built in behind `LAYERED_WAVE`: `false` = full-body crossfade
(idle ⇄ wave, the reel register); `true` = additive-style layering for
an upper-body-only wave clip, where the idle hover bob never stops and
only the wave weight fades. Pick by inspecting what the wave clip keys:
if it keys root/legs, crossfade; if it keys only spine/arms/head, layer.

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Orbit — say hello</title>
<style>
  :root{
    --paper:#f4f1ea; --ink:#171512; --muted:#6b655a;
    --accent:#ff4d2e; --line:#ddd5c6;
    --serif:"Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif;
    --sans:-apple-system,"Segoe UI",Inter,Roboto,"Helvetica Neue",Arial,sans-serif;
    --mono:ui-monospace,"SF Mono",Menlo,Consolas,monospace;
  }
  *{box-sizing:border-box}
  body{margin:0;background:var(--paper);color:var(--ink);font-family:var(--sans)}
  .nav{display:flex;justify-content:space-between;align-items:center;
    padding:20px clamp(20px,5vw,56px);border-bottom:1px solid var(--line)}
  .brand{font-family:var(--serif);font-size:24px;letter-spacing:.02em}
  .brand em{color:var(--accent);font-style:normal}
  .nav nav{display:flex;gap:28px;font:12px var(--mono);
    letter-spacing:.14em;text-transform:uppercase}
  .nav a{color:var(--ink);text-decoration:none}
  .hero{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,.95fr);
    gap:clamp(24px,4vw,64px);align-items:center;
    padding:clamp(32px,6vh,72px) clamp(20px,5vw,56px);
    min-height:calc(100svh - 65px)}
  .kicker{font:12px var(--mono);letter-spacing:.18em;text-transform:uppercase;
    color:var(--accent);margin:0 0 20px}
  h1{font-family:var(--serif);font-weight:500;line-height:1.02;
    font-size:clamp(44px,6.2vw,84px);margin:0 0 24px}
  h1 em{font-style:italic;color:var(--accent)}
  .lede{font-size:clamp(16px,1.4vw,19px);line-height:1.6;color:var(--muted);
    max-width:46ch;margin:0 0 32px}
  .cta-row{display:flex;gap:14px;flex-wrap:wrap;align-items:center}
  .btn{appearance:none;border:1px solid var(--ink);border-radius:999px;
    padding:14px 26px;font:600 15px var(--sans);cursor:pointer;
    background:var(--ink);color:var(--paper);
    transition:transform .18s ease,background .18s ease}
  .btn:hover{background:var(--accent);border-color:var(--accent);
    transform:translateY(-1px)}
  .btn.ghost{background:transparent;color:var(--ink)}
  .btn.ghost:hover{color:var(--accent);border-color:var(--accent)}
  .btn:focus-visible,a:focus-visible{outline:3px solid var(--accent);
    outline-offset:3px}
  .hint{font:12px var(--mono);letter-spacing:.08em;color:var(--muted);
    text-transform:uppercase}
  .stage-wrap{position:relative}
  .stage{position:relative;aspect-ratio:4/5;max-height:78svh;width:100%;
    border:1px solid var(--line);border-radius:24px;overflow:hidden;
    background:radial-gradient(120% 90% at 50% 18%,#fffdf7 0%,#efe8da 55%,#e7ddcb 100%)}
  .stage canvas{display:block;width:100%;height:100%;touch-action:pan-y}
  .stage-tag{position:absolute;top:16px;left:16px;font:11px var(--mono);
    letter-spacing:.16em;text-transform:uppercase;color:var(--muted);
    pointer-events:none}
  .readout{display:flex;justify-content:space-between;gap:16px;
    padding:14px 4px 0;font:12px var(--mono);letter-spacing:.08em;
    text-transform:uppercase;color:var(--muted)}
  .readout button{appearance:none;background:none;border:0;padding:0;
    font:inherit;letter-spacing:inherit;text-transform:inherit;
    color:var(--ink);cursor:pointer;text-decoration:underline;
    text-underline-offset:3px}
  @media (max-width:820px){
    .hero{grid-template-columns:1fr;min-height:0}
    .stage{aspect-ratio:1/1;max-height:62svh}
    .nav nav{display:none}
  }
  @media (prefers-reduced-motion:reduce){
    .btn{transition:none}
    .btn:hover{transform:none}
  }
</style>
<script type="importmap">
{ "imports": {
    "three": "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js",
    "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/"
} }
</script>
</head>
<body>
<header class="nav">
  <div class="brand">Orbit<em>.</em></div>
  <nav aria-label="Primary">
    <a href="#features">Features</a><a href="#pricing">Pricing</a>
    <a href="#support">Support</a>
  </nav>
</header>

<main>
  <section class="hero">
    <div>
      <p class="kicker">Meet Orbit — your desk companion</p>
      <h1>It notices you.<br>It <em>waves</em> back.</h1>
      <p class="lede">Orbit idles on your desk, keeps an eye on your
        calendar, and greets you when you arrive. No screen to tap,
        no app to open — just a small robot that is glad you are here.</p>
      <div class="cta-row">
        <button class="btn" id="waveBtn" type="button">Say hello</button>
        <a class="btn ghost" href="#pricing">See pricing</a>
      </div>
      <p class="hint" style="margin-top:20px">
        Hover, tap, or tab to “Say hello”</p>
    </div>

    <div class="stage-wrap">
      <!-- Canvas is decorative: all meaning lives in the copy above.
           The button is the real control; the stage tap is a bonus. -->
      <div class="stage" id="stage">
        <span class="stage-tag">Live character — idle / wave</span>
      </div>
      <div class="readout">
        <span id="status" role="status" aria-live="polite">Loading character…</span>
        <button id="pauseBtn" type="button" aria-pressed="false">Pause motion</button>
      </div>
    </div>
  </section>
</main>

<script type="module">
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

/* ---- Replace these four values with your rig's -------------------- */
const MODEL_URL   = './models/robot.glb'; /* REPLACE: your rigged GLB */
const IDLE_CLIP   = 'Idle';               /* or 'Hover'               */
const WAVE_CLIP   = 'Wave';               /* one-shot greeting        */
const HEAD_BONE   = 'Head';               /* for optional look-at     */
const LAYERED_WAVE = false; /* true only if Wave keys upper body only */
const LOOK_AT      = true;  /* head follows pointer, capped         */
/* ------------------------------------------------------------------- */

const FADE_IN = 0.3;        /* refs: 0.25–0.3s                        */
const FADE_BACK = 0.35;     /* [S] slower settle                      */
const WAVE_SPEED = 1.0;     /* 0.9–1.1                                */
const MAX_YAW = 0.35, MAX_PITCH = 0.2;   /* rad caps [S]              */

const stage = document.getElementById('stage');
const statusEl = document.getElementById('status');
const waveBtn = document.getElementById('waveBtn');
const pauseBtn = document.getElementById('pauseBtn');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone = Math.min(window.innerWidth, window.innerHeight) < 720;

function setStatus(text) { statusEl.textContent = text; }

/* Renderer / scene / camera */
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, phone ? 1.5 : 1.75));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.domElement.setAttribute('aria-hidden', 'true');
stage.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(34, 4 / 5, 0.1, 60);
camera.position.set(0, 1.7, 7.2);
camera.lookAt(0, 1.35, 0);

scene.add(new THREE.HemisphereLight(0xfff6e8, 0x8a7f6d, 1.15));
const key = new THREE.DirectionalLight(0xffffff, 2.4);
key.position.set(3.5, 6, 4);
key.castShadow = true;
key.shadow.mapSize.set(1024, 1024);
key.shadow.camera.left = key.shadow.camera.bottom = -3;
key.shadow.camera.right = key.shadow.camera.top = 3;
key.shadow.radius = 6;
scene.add(key);
const rim = new THREE.DirectionalLight(0xffd9c9, 1.1);
rim.position.set(-4, 3, -3.5);
scene.add(rim);

/* Pedestal disc + shadow catcher ground the hover. */
const disc = new THREE.Mesh(
  new THREE.CylinderGeometry(1.35, 1.45, 0.09, 48),
  new THREE.MeshStandardMaterial({ color: 0xe2d7c3, roughness: 0.85 })
);
disc.position.y = -0.045;
disc.receiveShadow = true;
scene.add(disc);
const shadowCatcher = new THREE.Mesh(
  new THREE.PlaneGeometry(9, 9),
  new THREE.ShadowMaterial({ opacity: 0.18 })
);
shadowCatcher.rotation.x = -Math.PI / 2;
shadowCatcher.position.y = 0.001;
shadowCatcher.receiveShadow = true;
scene.add(shadowCatcher);

/* Invisible hit-proxy: raycast THIS, never the skinned mesh.
   Material invisible, mesh visible, so raycast still hits it. */
const hitProxy = new THREE.Mesh(
  new THREE.BoxGeometry(1.9, 2.9, 1.4),
  new THREE.MeshBasicMaterial({ visible: false })
);
hitProxy.position.y = 1.45;
scene.add(hitProxy);

/* Character + mixer state */
let mixer = null, idleAction = null, waveAction = null, headBone = null;
let state = 'idle';            /* idle | waving | returning          */
let returnEndsAt = 0;          /* clock time the blend-back completes */
let waveWeightTarget = 0;      /* layered route only                 */
let userPaused = false, onScreen = true, raf = 0, running = false;
const clock = new THREE.Clock();
const raycaster = new THREE.Raycaster();
const pointerNdc = new THREE.Vector2(0, 0);
let pointerDirty = false, hovering = false, pointerInStage = false;
const lookTarget = new THREE.Quaternion();
const lookCurrent = new THREE.Quaternion();
const tmpEuler = new THREE.Euler();
const tmpQuat = new THREE.Quaternion();

function findClip(clips, exact, pattern) {
  return clips.find((c) => c.name === exact)
      || clips.find((c) => pattern.test(c.name))
      || null;
}

function frameCharacter(root) {
  const box = new THREE.Box3().setFromObject(root);
  const size = box.getSize(new THREE.Vector3());
  const centre = box.getCenter(new THREE.Vector3());
  const scale = 2.7 / Math.max(size.y, 0.001);   /* target height [S] */
  root.scale.setScalar(scale);
  root.position.set(-centre.x * scale, -box.min.y * scale, -centre.z * scale);
  hitProxy.scale.set(
    Math.max(size.x * scale, 1.2) / 1.9, 2.9 / 2.9, 1);
}

const draco = new DRACOLoader();
draco.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/libs/draco/');
const loader = new GLTFLoader();
loader.setDRACOLoader(draco);

loader.load(MODEL_URL, (gltf) => {
  const root = gltf.scene;
  root.traverse((node) => {
    if (node.isMesh) {
      node.castShadow = true;
      /* Skinned bounds go stale as bones move: never frustum-cull. */
      if (node.isSkinnedMesh) node.frustumCulled = false;
    }
    if (node.isBone && node.name === HEAD_BONE) headBone = node;
  });
  frameCharacter(root);
  scene.add(root);

  const idleClip = findClip(gltf.animations, IDLE_CLIP, /idle|hover/i)
                || gltf.animations[0] || null;
  const waveClip = findClip(gltf.animations, WAVE_CLIP, /wave|hello|greet/i)
                || gltf.animations[1] || null;
  if (!idleClip) { setStatus('Model loaded — no animation clips found'); renderOnce(); return; }

  mixer = new THREE.AnimationMixer(root);
  idleAction = mixer.clipAction(idleClip);
  idleAction.setLoop(THREE.LoopRepeat, Infinity);
  idleAction.setEffectiveWeight(1);
  idleAction.play();

  if (waveClip) {
    waveAction = mixer.clipAction(waveClip);
    waveAction.setLoop(THREE.LoopOnce, 1);
    waveAction.clampWhenFinished = true;
    waveAction.setEffectiveTimeScale(WAVE_SPEED);
    if (LAYERED_WAVE) {
      /* Layered: idle keeps running; only wave weight fades.
         Weights are NOT auto-normalised — this sum is deliberate. */
      waveAction.setEffectiveWeight(0);
      waveAction.play();
    }
    mixer.addEventListener('finished', (e) => {
      if (e.action === waveAction && state === 'waving') returnToIdle();
    });
    setStatus(reduced ? 'Character ready — tap “Say hello”' : 'Idle — say hello');
  } else {
    setStatus('Idle only — no Wave clip in this model');
  }

  if (reduced) {
    /* Static posed frame: sample idle mid-cycle, render once. */
    idleAction.time = idleClip.duration * 0.25;
    mixer.update(0);
    renderOnce();
  } else {
    startLoop();
  }
}, undefined, () => {
  /* Placeholder URL / missing model: page must stay complete. */
  setStatus('Character model not loaded — replace MODEL_URL');
  renderOnce();
});

/* ---- Blend state machine ------------------------------------------ */
function triggerWave() {
  if (!mixer || !waveAction || userPaused) return;
  if (state !== 'idle') return;          /* re-trigger guard */
  state = 'waving';
  setStatus('Waving hello');
  waveAction.reset();
  waveAction.setEffectiveTimeScale(WAVE_SPEED);
  if (LAYERED_WAVE) {
    waveAction.setEffectiveWeight(0);
    waveAction.play();
    waveWeightTarget = 1;                /* faded in tick() */
  } else {
    waveAction.setEffectiveWeight(1);
    waveAction.play();
    idleAction.crossFadeTo(waveAction, FADE_IN, true);  /* warp=true */
  }
  startLoop();                           /* reduced-motion one-shot */
}

function returnToIdle() {
  state = 'returning';
  returnEndsAt = clock.elapsedTime + FADE_BACK;
  if (LAYERED_WAVE) {
    waveWeightTarget = 0;                /* faded out in tick() */
  } else {
    idleAction.enabled = true;
    idleAction.setEffectiveWeight(1);
    idleAction.play();                   /* no reset: bob continues */
    waveAction.crossFadeTo(idleAction, FADE_BACK, true);
  }
}

function finishReturn() {
  state = 'idle';
  if (LAYERED_WAVE && waveAction) waveAction.setEffectiveWeight(0);
  setStatus(reduced ? 'Character ready — tap “Say hello”' : 'Idle — say hello');
  if (reduced) {                         /* back to the posed frame */
    stopLoop();
    if (idleAction) idleAction.time = idleAction.getClip().duration * 0.25;
    if (mixer) mixer.update(0);
    renderOnce();
  }
}

/* ---- Render loop: runs only when visible / needed ------------------ */
function renderOnce() { renderer.render(scene, camera); }

function tick() {
  if (!running) return;
  raf = requestAnimationFrame(tick);
  const dt = Math.min(clock.getDelta(), 0.05);   /* clamp tab-switch */
  if (mixer && !userPaused) mixer.update(dt);

  if (LAYERED_WAVE && waveAction && state !== 'idle') {
    const w = waveAction.getEffectiveWeight();
    const next = THREE.MathUtils.damp(w, waveWeightTarget, 10, dt);
    waveAction.setEffectiveWeight(next);
  }
  if (state === 'returning' && clock.elapsedTime >= returnEndsAt) finishReturn();

  /* Hover: raycast the proxy once per frame, only when pointer moved. */
  if (pointerDirty && pointerInStage) {
    pointerDirty = false;
    raycaster.setFromCamera(pointerNdc, camera);
    const hit = raycaster.intersectObject(hitProxy, false).length > 0;
    if (hit && !hovering) triggerWave();   /* pointerenter equivalent */
    hovering = hit;
  }

  /* Look-at AFTER mixer.update so it layers on the clips.
     Bone local axes vary by rig — swap Euler order/axes if the
     head turns the wrong way on your model. */
  if (LOOK_AT && headBone && !reduced && !userPaused) {
    const yaw = pointerInStage
      ? THREE.MathUtils.clamp(pointerNdc.x * MAX_YAW, -MAX_YAW, MAX_YAW) : 0;
    const pitch = pointerInStage
      ? THREE.MathUtils.clamp(-pointerNdc.y * MAX_PITCH, -MAX_PITCH, MAX_PITCH) : 0;
    tmpEuler.set(pitch, yaw, 0, 'YXZ');
    lookTarget.setFromEuler(tmpEuler);
    lookCurrent.slerp(lookTarget, 1 - Math.exp(-dt * 6));
    tmpQuat.copy(headBone.quaternion).multiply(lookCurrent);
    headBone.quaternion.copy(tmpQuat);
  }
  renderOnce();
}

function startLoop() {
  if (running || !onScreen || document.hidden) return;
  if (reduced && state === 'idle') return;   /* static frame instead */
  running = true;
  clock.getDelta();                          /* discard paused gap */
  raf = requestAnimationFrame(tick);
}
function stopLoop() { running = false; cancelAnimationFrame(raf); }

/* ---- Triggers: hover (raycast), tap (click), focus (button) ------- */
stage.addEventListener('pointermove', (e) => {
  const r = stage.getBoundingClientRect();
  pointerNdc.set(((e.clientX - r.left) / r.width) * 2 - 1,
                 -((e.clientY - r.top) / r.height) * 2 + 1);
  pointerInStage = true;
  pointerDirty = true;
  if (!running && !reduced) startLoop();
}, { passive: true });
stage.addEventListener('pointerleave', () => {
  pointerInStage = false; hovering = false;
  /* Leaving never cancels a wave mid-gesture; it finishes + blends back. */
});
stage.addEventListener('click', () => triggerWave());       /* tap */
waveBtn.addEventListener('click', () => triggerWave());
waveBtn.addEventListener('focus', () => triggerWave());      /* keyboard */

pauseBtn.addEventListener('click', () => {
  userPaused = !userPaused;
  pauseBtn.setAttribute('aria-pressed', String(userPaused));
  pauseBtn.textContent = userPaused ? 'Resume motion' : 'Pause motion';
  if (mixer) mixer.timeScale = userPaused ? 0 : 1;
  setStatus(userPaused ? 'Motion paused' : 'Idle — say hello');
  if (!userPaused) startLoop();
});

/* ---- Sizing + visibility ------------------------------------------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h);
  camera.aspect = w / h;
  /* Pull back on narrow stages so the wave arm stays in frame. */
  camera.position.z = camera.aspect < 0.85 ? 8.6 : 7.2;
  camera.updateProjectionMatrix();
  if (!running) renderOnce();
}
new ResizeObserver(resize).observe(stage);
resize();

new IntersectionObserver((entries) => {
  onScreen = entries[0].isIntersecting;
  if (onScreen) startLoop(); else stopLoop();   /* pause off-screen */
}, { threshold: 0.05 }).observe(stage);

document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopLoop(); else startLoop();
});
</script>
</body>
</html>
```

Recipe notes:

- **Clip names are a contract.** Author/export clips named exactly
  `Idle` (or `Hover`) and `Wave`, head bone `Head`. The regex fallback
  rescues near-misses in dev; don't ship relying on it — a renamed clip
  silently demoting the hero to idle-only is the classic failure, which
  is why the status line names what's missing instead of failing mute.
- **Actions are cached once** (`clipAction` per clip at load). Creating
  actions per hover leaks bindings and resets weights unpredictably.
- **Crossfade vs layered** is decided by what the wave clip keys, not by
  taste. Full-body wave crossfaded over a running idle at partial weight
  = two roots fighting, feet skating. Upper-body wave crossfaded away
  from idle = hover bob stops dead for the whole greeting.
- **Proximity variant** [S]: instead of a binary hover trigger, drive a
  lean/look-at weight ∝ `1 − dist/radius` from pointer-to-character
  screen distance, and fire the wave only inside the inner radius.
  Keep the binary trigger for the wave itself; continuous weight on a
  one-shot clip scrubs the gesture, which reads broken.
- **Debug** with `SkeletonHelper` and a clip-name console dump in dev
  only; never ship the helper (opened ref).
- **Morph targets** (blink, smile) layer cleanly on this machine:
  tween `mesh.morphTargetInfluences[i]` on the same triggers — a blink
  loop plus smile-on-wave sells "alive" cheaper than extra clips.

## Mobile / touch

- Hover doesn't exist: **tap the stage or the button = wave**. The click
  handler is the tap path; `touch-action: pan-y` keeps vertical scroll
  native, and a scroll-drag doesn't fire click, so scrolling past the
  hero never triggers a wave by accident.
- No hover-only information, ever — the greeting is decoration, the
  button label and copy carry the meaning on every input type.
- DPR cap 1.5, shadow map 1024, one character: the skinned mesh plus
  soft shadow is the whole fill budget. Drop `antialias` before dropping
  the shadow if a low-end tier is needed — grounding beats edge polish.
- Narrow stages pull the camera back (`aspect < 0.85`) so the raised
  wave arm and head stay in frame; test the wave's widest pose, not the
  idle pose, when framing.
- Model ≤2–4MB compressed [S] (Draco wired in the recipe; meshopt
  equally fine) — a 15MB mascot on mobile data is a hero that arrives
  after the visitor leaves. Show the status line while loading; never a
  blank stage.
- Look-at follows touch drags harmlessly but adds nothing on touch;
  it recentres on `pointerleave` and is capped either way.

## Accessibility / reduced motion

- Canvas `aria-hidden`; the character is decoration. All meaning — what
  the product is, what the button does — is in DOM copy.
- The wave is reachable without a pointer: the **"Say hello" button
  triggers on focus** (tabbing to it waves) and on Enter/Space. Focus
  ring is a 3px accent outline, never removed. The stage itself is not
  a tab stop — one control, clearly labelled.
- `prefers-reduced-motion`: no idle loop. The character renders as a
  **static posed frame** (idle sampled at 25% of its cycle [S]); a wave
  plays only on explicit tap/click/focus, then returns to the posed
  frame and stops. Look-at is disabled entirely.
- Pause button (`aria-pressed`) freezes the mixer (`timeScale = 0`,
  opened ref) for anyone who finds ambient motion distracting; state
  text stays truthful when paused.
- Status readout is `aria-live="polite"` but only announces state
  changes (loading / waving / paused / model missing) — never per-frame
  or per-hover spam. If even that is noisy in context, drop the live
  region and keep it visual-only.
- Contrast lives on the paper background, not on the 3D stage; the
  stage gradient is behind the character only, never behind body text.

## Performance

Lever order: model size → DPR → shadow map → antialias. One skinned
mesh is cheap; the costs are download, bone-matrix upload per frame,
and shadow rendering.

- Pause everything off-screen: IntersectionObserver stops the RAF loop
  (mixer + render), `visibilitychange` does the same for hidden tabs.
  A hero character animating below the fold is pure battery.
- `dt` clamped to 0.05s [S]; delta-time always, never frame-count
  timing — a 120Hz display must not wave twice as fast.
- No per-frame allocation: raycaster, NDC vector, quaternions and Euler
  are module-level temps reused in `tick()`. Raycast runs only on
  frames where the pointer actually moved, against one box.
- Cull unused bones and shape keys at export; every bone in the
  skeleton is a matrix uploaded per frame whether it moves or not.
- `frustumCulled = false` on skinned meshes is correctness, not waste:
  the bind-pose bounding sphere doesn't follow bones, and a character
  vanishing mid-wave at the stage edge is worse than one always-drawn
  mesh. With one character the cost is nil.
- Reuse the two cached actions forever; `reset()` + crossfade, never
  new `clipAction` calls in the trigger path.
- `SkeletonHelper` is dev-only. If it's in the production bundle,
  someone shipped the debug build.

## Do / Don't

- Do blend, always: crossfade 0.25–0.4s with warp, or weight-fade the
  layered route. A cut or a 0.05s fade reads as a glitch, not a greeting.
- Do let the wave finish. Pointer leaving mid-wave must not cancel or
  reverse the gesture; blend back on the mixer's `finished` event.
- Do guard re-triggers: ignore (or queue one) while waving/returning.
  Stacked crossfades compound weights and the pose melts.
- Do raycast the hit-proxy. Raycasting the skinned mesh is slow and the
  target changes shape as limbs move — hover flickers at the edges.
- Do keep the idle bob in the clip. Code-bobbing the root on top of a
  clip that already bobs double-counts and the feet slide.
- Don't normalise layered weights by assumption — Three.js does not do
  it for you. Sum them deliberately (idle 1 + upper-body wave 0→1 works
  because the clips key disjoint bones; overlapping bones need the sum
  thought through).
- Don't reset the idle action on the way back; `enabled + play` resumes
  the bob where it left off. Resetting restarts the hover cycle visibly.
- Don't ship the placeholder model URL, a missing-clip status, or a
  `SkeletonHelper`. The fallback states are for development honesty.
- Don't add a second heavy hero (particle field, fluid sim) in the same
  viewport; the character is the motion budget.

## Combination notes

One heavy hero per page. Pairs with: `micro-interactions` (button
press/hover states around the stage), `text-reveal` headlines,
`design-md` identity tokens (rebind paper/ink/accent + character
materials to brand), `curved-wipe` page transitions. Router: rig +
clips + blend state machine = **skeletal-animation**; material/surface
effect on an unrigged mesh = `holo-shader`; points morphing between
formations on scroll = `scroll-driven-3d`. A holo material *on* the
rigged character is a legitimate combination (holo-shader supplies the
material, this skill supplies the rig/clips/triggers) — keep the
scanline/fresnel subtle enough that the wave silhouette stays readable.

## What changed / spotted-source note

Pack #12 (Den Kravchu 20-pack), slot 17: rigged robot idling/hovering,
hover blends into a wave and back. No prompts, code, model or assets
copied; reel internals and its model unknown and not claimed. Mechanism
rebuilt from the references above — opened Three.js animation course
chapter (mixer, crossFadeTo + warp, LoopOnce/clamp, delta rule,
off-screen pause) plus snippet-level layering/one-shot-overlay notes;
timings beyond the referenced 0.25–0.3s crossfade, look-at caps, model
budget, palette and framing values are synthesis [S]. Dedup: NEW — no
library skill does skeletal/clip blending (`AnimationMixer` absent from
the library); nearest neighbours `holo-shader` (material on a mesh, no
rig/clips) and `scroll-driven-3d` (points) are routed against above.
