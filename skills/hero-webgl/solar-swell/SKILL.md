---
name: solar-swell
description: "Build a solar-swell hero \u2014 a living amber particle planet whose surface swells and ripples in the vertex shader (uniform sphere sampling, low-frequency noise displacement plus travelling latitude bands, colour keyed to displacement height so crests glow pale gold over ember troughs), wrapped in a sparse corona shell and 2\u20134 faint tilted orbit rings on near-black. Positions uploaded once, only uTime per frame; additive soft sprites, per-particle alpha dimmed as count rises so the core never clips to white. One heavy hero per page; the planet is the subject, decorative, never information."
---

# Solar Swell

An amber planet made of 14k–22k particles, and the surface is *alive*:
low-frequency noise pushes particles along their normals so continents of
light swell and subside, a latitude sine sends ripple bands travelling
pole to pole, and colour is keyed to displacement height — troughs deep
ember, crests pale gold. That height-keyed ramp is the craft detail:
without it you get a generic dot globe; with it, a sun. A sparse corona
shell and faint tilted orbit rings complete the composition. One effect
only — combine with at most 3–4 others, one hero effect per page, this is
the heavy one.

## When to use

- Energy, climate, space, fintech-growth, AI-infrastructure heroes where
  "a living star / planet" is the brand metaphor.
- Dark editorial heroes: planet offset into the open half, headline in
  the other, mono micro-labels (coordinates, temperature, orbit data)
  selling the instrument-panel register.
- Launch/countdown pages — the swell reads as building energy without
  flashing.

## When NOT to use

- Light backgrounds. Additive blending only glows on dark; on white it
  washes to nothing. Dark scene is a requirement.
- When the page already has a heavy hero (fluid-sim, reaction-diffusion,
  scroll-driven-3d). Router: site-wide morphing identity →
  `scroll-driven-3d`; single living planet hero → solar-swell; calm
  backdrop → `ambient-shader-background`.
- Data globes (real geography, markers, arcs) — that is a map product,
  not this effect; do not fake data on it.
- Copy-heavy heroes on small phones unless the planet is dimmed behind a
  scrim — crest brightness kills text contrast.

## Reference examples

- Den Kravchu reel "10 effects you have to ask AI for" (pack #10 source):
  amber particle swell under faint orbits. Source internals unknown;
  mechanism rebuilt from references below, synthesis values labelled.
- Bouthouri, GPU Particles in Three.js with Shaders and FBOs
  (https://www.bouthouri.co/en/blog/particles-with-shaders) — **opened in
  full**. Uniform Archimedes sphere sampling, positions uploaded once,
  world-unit point sizing, soft sprite reaching zero on the inscribed
  circle, additive saturation warning, fill = particles × sprite area.
- Globe Particles skill, MengTo/nota-america
  (https://skillmd.com/skills/nota-america/globe-particles) — **snippet
  only**. Sphere + orbital ring populations, tilt x −0.42 / z 0.22,
  breathe ±1.2%. Scale anchor; hero counts here are higher (synthesis).
- TheFrontDev abstract blob particles
  (https://www.thefrontdev.co.uk/abstract-blob-shader-with-particles/) —
  **snippet only**. Noise displacement along sphere normal, supernova
  look — closest published analogue of the swell surface.
- CodePen particle sphere and orbits
  (https://codepen.io/VoXelo/embed/preview/qEWJvEr) — **snippet only**.
  25k points, ring/sphere ratio ~1.45. Count anchor only.

## Design tokens

| Token | Value |
|---|---|
| Surface particles | 14k–22k desktop, 7k–9k phone (synthesis) |
| Corona particles | 1.5k–2.5k at 1.05–1.25R, sprite 3–5×, alpha 15–25% |
| Ring particles | 1.5k–3k total, 2–4 rings at 1.5–2.2R, alpha 0.15–0.35 |
| Swell | amplitude 0.03–0.07R, noise freq ~1.6, speed 0.05–0.1 |
| Ripple bands | amplitude 0.01–0.025R, 6–10 bands, phase speed ~0.6 |
| Breathe | ±1.2% scale, ~0.65 rad/s (snippet anchor) |
| Palette | trough #7a2e0e → amber #f59e0b → crest #ffe9c4 |
| Background | near-black warm #0a0603–#120a05 |
| Sprite size | world 0.012–0.02 surface; alpha 0.5–0.8, dim as count rises |
| Rotation | 0.03–0.06 rad/s — planet, not loader |
| DPR cap | 1.75 desktop / 1.5 phone |

## Build recipe

Complete hero: editorial layout, planet offset right, mono data labels,
three populations, pointer parallax, reduced-motion static frame.

```html
<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Solar Swell Hero</title>
<style>
  *{box-sizing:border-box;margin:0}
  body{background:#0a0603;color:#f5e8d5;font-family:Georgia,serif}
  .hero{position:relative;min-height:100svh;overflow:hidden;display:flex;align-items:center}
  #swell{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y}
  .scrim{position:absolute;inset:0;pointer-events:none;
    background:linear-gradient(90deg,rgba(10,6,3,.82),rgba(10,6,3,.25) 55%,transparent)}
  .copy{position:relative;max-width:34rem;padding:2rem clamp(1.25rem,6vw,5rem)}
  .kicker{font-family:ui-monospace,monospace;letter-spacing:.35em;font-size:.7rem;
    text-transform:uppercase;color:#ffb347}
  h1{font-size:clamp(2.8rem,7vw,5.5rem);font-weight:400;line-height:1.02;margin:.8rem 0 1rem}
  h1 em{color:#ffb347}
  p{line-height:1.6;opacity:.9;max-width:28rem}
  .data{position:absolute;right:1.5rem;bottom:1.5rem;font-family:ui-monospace,monospace;
    font-size:.68rem;letter-spacing:.18em;text-transform:uppercase;opacity:.75;text-align:right}
  @media(max-width:767px){.scrim{background:linear-gradient(0deg,rgba(10,6,3,.85),rgba(10,6,3,.3) 60%,transparent)}}
</style>
<script type="importmap">{"imports":{"three":"https://unpkg.com/three@0.160.0/build/three.module.js"}}</script>
</head><body>
<section class="hero">
  <canvas id="swell" aria-hidden="true"></canvas>
  <div class="scrim"></div>
  <div class="copy">
    <p class="kicker">Helios Grid · Live Output</p>
    <h1>Power that <em>breathes</em> with the sun.</h1>
    <p>Every swell on this surface is a real dispatch event. We store the
       noon peak and release it through the evening — no two days alike.</p>
  </div>
  <p class="data">Core 5,778 K<br>Orbit 1.00 AU<br>Output 412 MW</p>
</section>
<script type="module">
import * as THREE from 'three';
const canvas = document.getElementById('swell');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone = innerWidth < 768;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, phone ? 1.5 : 1.75));
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 50);
camera.position.set(0, 0, 5.2);
const group = new THREE.Group();
group.position.x = phone ? 0 : 1.15;
group.position.y = phone ? 0.85 : 0;
scene.add(group);

const NOISE = `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`;

function spherePositions(count, rMin, rMax) {
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const y = Math.random() * 2 - 1;               // Archimedes: uniform height
    const a = Math.random() * Math.PI * 2;
    const s = Math.sqrt(1 - y * y);
    const r = rMin + Math.random() * (rMax - rMin);
    pos.set([Math.cos(a) * s * r, y * r, Math.sin(a) * s * r], i * 3);
  }
  return pos;
}

const uniforms = { uTime: { value: 0 }, uHeight: { value: 1 }, uPR: { value: renderer.getPixelRatio() } };
const FRAG = `
  varying vec3 vColor; varying float vAlpha;
  void main(){
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float glow = pow(max(1.0 - d, 0.0), 3.0);   // zero on inscribed circle
    if (glow < 0.003) discard;
    gl_FragColor = vec4(vColor, glow * vAlpha);
  }`;

function makePoints(positions, vertexShader, extraUniforms) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.ShaderMaterial({
    uniforms: { ...uniforms, ...extraUniforms },
    vertexShader, fragmentShader: FRAG,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  return pts;
}

// 1 — surface shell: noise swell + latitude ripple, height-keyed colour
const surface = makePoints(spherePositions(phone ? 8000 : 18000, 1, 1), NOISE + `
  uniform float uTime, uHeight, uPR;
  varying vec3 vColor; varying float vAlpha;
  void main(){
    vec3 dir = normalize(position);
    float swell = snoise(dir * 1.6 + vec3(0.0, 0.0, uTime * 0.07)) * 0.05;
    float ripple = sin(dir.y * 22.0 - uTime * 0.6) * 0.016;
    float h = swell + ripple;
    vec3 p = dir * (1.0 + h);
    float t = smoothstep(-0.055, 0.065, h);
    vColor = mix(vec3(0.48,0.18,0.05), vec3(0.96,0.62,0.04), smoothstep(0.0,0.55,t));
    vColor = mix(vColor, vec3(1.0,0.91,0.77), smoothstep(0.55,1.0,t));
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vAlpha = 0.62;
    gl_PointSize = 0.016 * projectionMatrix[1][1] * uHeight * 0.5 * uPR / -mv.z;
    gl_Position = projectionMatrix * mv;
  }`, {});
group.add(surface);

// 2 — corona: sparse, big, dim
const corona = makePoints(spherePositions(phone ? 900 : 2000, 1.05, 1.25), `
  uniform float uTime, uHeight, uPR;
  varying vec3 vColor; varying float vAlpha;
  void main(){
    vec3 p = position * (1.0 + sin(uTime * 0.4 + position.y * 4.0) * 0.012);
    vColor = vec3(0.96, 0.55, 0.12); vAlpha = 0.16;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = 0.07 * projectionMatrix[1][1] * uHeight * 0.5 * uPR / -mv.z;
    gl_Position = projectionMatrix * mv;
  }`, {});
group.add(corona);

// 3 — orbit rings: tilted group, alpha falls with radius
const ringGroup = new THREE.Group();
ringGroup.rotation.set(-0.42, 0, 0.22);
group.add(ringGroup);
[1.55, 1.85, 2.15].forEach((radius, ri) => {
  const count = phone ? 500 : 900;
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = radius + (Math.random() - 0.5) * 0.05;
    pos.set([Math.cos(a) * r, (Math.random() - 0.5) * 0.012, Math.sin(a) * r], i * 3);
  }
  const ring = makePoints(pos, `
    uniform float uHeight, uPR;
    varying vec3 vColor; varying float vAlpha;
    void main(){
      vColor = vec3(1.0, 0.75, 0.45); vAlpha = ${0.30 - ri * 0.07};
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      gl_PointSize = 0.010 * projectionMatrix[1][1] * uHeight * 0.5 * uPR / -mv.z;
      gl_Position = projectionMatrix * mv;
    }`, {});
  ringGroup.add(ring);
});

let tiltX = 0, tiltY = 0, goalX = 0, goalY = 0;
addEventListener('pointermove', e => {
  if (reduced || e.pointerType === 'touch') return;
  goalY = (e.clientX / innerWidth - 0.5) * 0.22;
  goalX = (e.clientY / innerHeight - 0.5) * 0.14;
});

function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  uniforms.uHeight.value = h;
}
addEventListener('resize', resize); resize();

let running = true, raf = 0;
const clock = new THREE.Clock();
function frame() {
  if (!running) return;
  const t = clock.getElapsedTime();
  uniforms.uTime.value = t;
  group.rotation.y = t * 0.045;
  const breathe = 1 + Math.sin(t * 0.65) * 0.012;
  group.scale.setScalar(breathe);
  ringGroup.rotation.y = t * 0.02;              // slow precession
  tiltX += (goalX - tiltX) * 0.04; tiltY += (goalY - tiltY) * 0.04;
  group.rotation.x = tiltX; group.rotation.z = tiltY * 0.4;
  renderer.render(scene, camera);
  raf = requestAnimationFrame(frame);
}
if (reduced) { uniforms.uTime.value = 14; renderer.render(scene, camera); }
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

Tuning: swell amplitude above 0.07R reads as boiling, not swelling;
ripple bands above ~10 look like a barcode. Pointer swell (particles near
the pointer ray bulge) is an optional synthesis extra — keep it subtle or
skip it; parallax alone is enough.

## Mobile / touch

- Count tier by width + `hardwareConcurrency`: phone ≈ ⅓–½ desktop.
- No pointer parallax on touch; optional slow auto-tilt. Canvas
  `touch-action: pan-y` — never trap scroll.
- Planet centred and raised, copy below over a bottom scrim; headline
  never over the bright crest zone without scrim.
- Pause off-screen (IntersectionObserver) and on `visibilitychange`.

## Accessibility / reduced motion

- `prefers-reduced-motion`: ONE composed static frame (swell frozen at a
  good phase, rings visible), no loop, no parallax. CSS radial-gradient
  amber disc + ring ellipse is the no-WebGL fallback.
- Decorative: canvas `aria-hidden`, headline/copy in DOM. Contrast
  checked against the brightest crest frame, not the average.
- No flashing: swell is slow by design; cap brightness oscillation —
  never sync alpha pulsing to a beat here (that is `audio-reactive`).

## Performance

- Positions uploaded once; only `uTime` per frame. Closed-form
  displacement — no FBO sim, pause/resume free.
- Fill-bound: sprite size is the first lever, then count, then DPR.
- Additive saturation: alpha 0.5–0.8, dim as count rises or the core
  clips to white and the amber hue is lost.
- Lazy-init after first paint/idle; the flat dark hero with copy is
  complete without the canvas.

## Do / Don't

- Do sample uniformly (Archimedes). Uniform latitude crowds the poles
  into bright caps.
- Do key colour to displacement height — it is the whole effect.
- Don't add a second heavy hero in the same viewport.
- Don't put essential text over the crest zone; scrim or offset.
- Don't spin it like a loader (0.12 rad/s is a spinner; 0.045 is a
  planet).

## Combination notes

- Pairs with `micro-interactions` layer and mono data labels; a
  `data-viz-motion` chart below the fold continues the instrument theme.
- Never with `scroll-driven-3d` (two particle identities fight) or
  `ambient-shader-background` flame variant (two suns).
- Identity tokens come from `design-md` / `color-palette-system`: rebind
  trough/amber/crest to brand hues, keep the height ramp logic.

## What changed / spotted-source note

Pack #10 (Den Kravchu "10 effects you have to ask AI for", 2026-12-15).
Reel internals unknown; mechanism rebuilt from canonical references
above, no prompts or code copied. Counts, amplitudes and palette are
synthesis defaults anchored to the opened/snippet references as labelled.
