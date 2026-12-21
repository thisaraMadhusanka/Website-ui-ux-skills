---
name: particle-wave
description: "Build a particle-wave hero \u2014 a flat sea/field of ~21k desktop / ~7.7k phone points on a plane, displaced entirely in the vertex shader by 2-octave simplex noise so crests glow bright over dim troughs (height-keyed colour and size, soft round sprites, additive, distance fade to a horizon), shot from a low oblique camera. Scroll streams the noise coordinate so hills travel toward the viewer while vertices stay static; the pointer raises a local gaussian swell. Positions uploaded once, only uTime/uStream/uPointer per frame, DPR caps 1.75/1.5, pause off-screen, one static displaced frame under reduced motion. One heavy hero per page; decorative, never information."
---

# Particle Wave

A sea made of points: a regular grid laid on a flat plane, and every
vertex lifted in the GPU by two octaves of simplex noise —
`h = A1·snoise(p·f1 + t·s1) + A2·snoise(p·f2 − t·s2)` — so broad swells
carry finer chop on top. Colour and size are keyed to that same height:
troughs sink dim and deep, crests catch light. That height-keying is the
craft detail; without it you get a dotted carpet wobbling, with it you get
water. The second craft detail is the **camera**: low and oblique, looking
*across* the field to a faded horizon, never top-down. Top-down reads as a
data plot; horizon reads as a sea. Scroll does not move the camera or the
vertices — it streams the noise coordinate (`uStream`, added before
sampling), so the hills themselves travel toward the viewer while the grid
never leaves the GPU. One effect only — combine with at most 3–4 others,
one hero effect per page, this is the heavy one.

## When to use

- Ocean, climate, energy, travel, audio/signal and calm-tech heroes where
  "a living surface / field / sea" is the brand metaphor.
- Dark editorial heroes: horizon in the lower two-thirds, headline in the
  quiet sky above it, mono micro-labels (coordinates, swell height, Hz)
  selling the instrument register.
- Scroll chapters where travelling *over* the field is the journey — the
  stream uniform makes scroll feel like forward flight with zero geometry
  cost.
- Terrain/data-field backdrops (elevation, heat, demand) where the shape is
  evocative, not read off — the moment values must be legible, it is a
  chart, not this.

## When NOT to use

- A planet/star is the subject → `solar-swell` (sphere sampling, corona,
  orbit rings). Router: **planet → solar-swell · streams/ribbons →
  curl-noise · flat sea/terrain field with a horizon → particle-wave**.
- Particles must braid, flow or advect (smoke, silk, current) →
  `curl-noise` (GPGPU advection through a divergence-free field; here
  nothing advects, points only rise and fall in place).
- Particles must form authored shapes/words/logos on scroll →
  `scroll-driven-3d` (formation morphs).
- Light backgrounds. Additive sprites only glow on dark; on white the sea
  washes to nothing. Dark scene is a requirement, or rework to normal
  blending with a deep hue and accept a different, flatter effect.
- Copy-heavy heroes on small phones unless the sea sits below the copy or
  behind a scrim — bright crests behind body text kill contrast.
- When the page already has a heavy hero (fluid-sim, solar-swell,
  curl-noise, scroll-driven-3d). One heavy hero per page.

## Reference examples (researched 2026-12-21)

- **Den / GetLayers reel slot** (the source this pack was researched from:
  a sea/field of particles undulating as waves) — ⚠️ honesty note: the
  reel's internals were **not observable**; no grid size, shader, library
  or parameter below is claimed from it. The mechanism is corroborated by
  the canonical implementations under it, and every number is from those
  references plus the synthesis marked [S] in the research notes.
- **CodePen particle waves** (snippet-level: PlaneGeometry-style grid,
  150×100 points, simplex `noise3d`, `z = 0.5·noise(x/2, y/2, t/2000)`):
  https://codepen.io/boytchev/embed/preview/OJYGqMP?default-tabs=js%2Cresult&
- **Daniel Morris — wireframe ocean** (snippet-level: 120×120 grid,
  layered sines + fbm, height colour bands — proof height-keyed colour is
  what sells the surface): https://danieljohnmorris.com/writing/threejs-wireframe-waves/
- **Univeil — flow wave** (snippet-level: 2-octave simplex particle sea,
  scroll camera, stream uniform — the scroll-travels-the-field pattern):
  https://www.univeil.ai/catalogue/scroll-driven-terrain
- **Anti-pattern warning:** several references displace on the CPU every
  frame (rewriting the position attribute). That is the thing *not* to
  copy — this skill teaches GPU vertex displacement: positions uploaded
  once, three uniforms per frame.

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Grid (desktop) | **180×120 ≈ 21.6k points** | On a 24×16 world-unit plane. Denser reads as fog, sparser reads as polka dots. |
| Grid (phone) | **110×70 ≈ 7.7k points** | Coarse pointer or width < 768px. Same plane, same shader — only density and DPR change. |
| Plane | **24 wide × 16 deep**, z from +2 (foreground) to −14 (horizon) | Offset so the near edge sits below the copy and the far edge fades out. |
| Displacement | **2-octave simplex, vertex shader only** | `h = 0.45·snoise(p·0.16 + t·0.12) + 0.18·snoise(p·0.38 − t·0.19)`; total amplitude ≈ 0.63, inside the 0.35–0.7 band [S]. One octave looks like jelly; three-plus looks like static. |
| Frequencies | **0.16 / 0.38** [S] | Broad swell + fine chop. Raise both for a storm, lower both for glassy calm — keep the ~2.4× ratio. |
| Speed | **0.12–0.25** [S], octaves counter-drifting | Slow. A sea that hurries reads as boiling. |
| Height colour | Trough **deep blue-teal `#0d3a5c`** → crest **pale cyan-white `#b8ecff`**, keyed to normalised height | The single most important token. Colour must come from the *same* `h` that displaced the point, computed in the same shader pass. |
| Height size | Crest points up to ~1.6× trough size | Reinforces the light-catching read; size attenuation by depth on top. |
| Sprite | **Soft round**: inscribed-circle falloff `1.0 − smoothstep(0.08, 0.5, length(gl_PointCoord − 0.5))` | Hard square points = confetti. No texture needed; the falloff is the sprite. |
| Blending | **Additive, `depthWrite: false`, transparent** | Overlaps bloom into foam on crests. Per-point alpha **dimmed as count rises** (desktop 0.5, phone 0.72) so dense areas never clip to white. |
| Horizon fade | Alpha → 0 by view depth (~12 → 24 world units), plus a near fade so foreground points never become blobs | This fade *is* the horizon. Without it the plane's far edge is a visible cliff of dots. |
| Camera | **Low oblique: fov 52, position (0, 3.4, 8), lookAt (0, 0, −6)** | Fov band 45–60. Higher camera = map; lower = dots merge into a line. Tune height before touching the shader. |
| Scroll stream | `uStream` added to the sample coordinate **pre-sample**; target = hero scroll progress × ~14 world units, damped (lerp 0.06/frame) | Hills travel toward the viewer; vertices never move. Damping is non-negotiable — raw scroll wired to the uniform judders. |
| Pointer swell | Uniform `uPointer` (xz + strength), **gaussian falloff** `exp(−d²/2σ²)`, σ ≈ 1.6, amplitude ≈ 0.55, strength eased in/out | A local hill rises under the cursor and feeds the height colour, so it glows like a real crest. Raycast to the y=0 plane mathematically — no raycaster objects needed. |
| DPR caps | **1.75 desktop / 1.5 phone** | Points are soft sprites; full retina DPR buys nothing and costs fill rate. |
| Background | Near-black blue `#04070d`, clear colour = page colour | The sea glows out of darkness; match the clear colour to the section so the canvas edge is invisible. |
| Bloom | **None** | Additive overlap already blooms. Post-processing is how this effect dies on phones. |

## Build recipe

Structure: a full-viewport hero section, canvas absolutely filled behind
the copy, a scrim only if copy overlaps the sea. The canvas is decorative
(`aria-hidden`), the copy is real DOM above it, and a CSS gradient sea
sits under the canvas as the no-WebGL fallback — the hero must still look
composed if the module fails to load.

```html
<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Particle Wave</title>
<style>
  * { margin: 0; box-sizing: border-box; }
  body { background: #04070d; color: #eaf6ff; font-family: Georgia, serif; }
  .hero { position: relative; height: 100svh; overflow: hidden;
    /* no-WebGL fallback: a composed gradient sea, copy still readable */
    background: linear-gradient(#04070d 55%, #0a2c47 78%, #0d3a5c); }
  .hero canvas { position: absolute; inset: 0; width: 100%; height: 100%;
    display: block; touch-action: pan-y; }
  .copy { position: relative; z-index: 1; padding: 12vh 8vw; pointer-events: none; }
  .kicker { font-family: ui-monospace, monospace; font-size: 12px;
    letter-spacing: .35em; text-transform: uppercase; color: #7fd4f2; }
  h1 { font-size: clamp(44px, 8vw, 104px); font-weight: 400; line-height: 1.02; }
  h1 em { font-style: italic; color: #b8ecff; }
</style>
<script type="importmap">{"imports":{"three":"https://unpkg.com/three@0.160.0/build/three.module.js"}}</script>
</head><body>
<section class="hero" id="hero">
  <canvas id="sea" aria-hidden="true"></canvas>
  <div class="copy">
    <p class="kicker">Swell 0.63 m · Period 8 s</p>
    <h1>The sea, <em>breathing.</em></h1>
  </div>
</section>
<script type="module">
import * as THREE from 'three';

const hero = document.getElementById('hero');
const canvas = document.getElementById('sea');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone = matchMedia('(pointer: coarse)').matches || innerWidth < 768;

// Tiers: 180x120 = 21.6k desktop / 110x70 = 7.7k phone; DPR caps 1.75 / 1.5.
const COLS = phone ? 110 : 180, ROWS = phone ? 70 : 120;
const DPR_CAP = phone ? 1.5 : 1.75;
const PLANE_W = 24, PLANE_D = 16, Z_NEAR = 2; // z runs +2 (front) to -14 (horizon)

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
} catch (e) { /* gradient fallback stays; copy is real DOM */ }
if (renderer) init();

function init() {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 60);
  camera.position.set(0, 3.4, 8);            // low, oblique — the horizon shot
  camera.lookAt(0, 0, -6);

  // Grid positions uploaded ONCE. y is always 0 here; the vertex shader lifts it.
  const pos = new Float32Array(COLS * ROWS * 3);
  let i = 0;
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    pos[i++] = (c / (COLS - 1) - 0.5) * PLANE_W;
    pos[i++] = 0;
    pos[i++] = Z_NEAR - (r / (ROWS - 1)) * PLANE_D;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));

  const uniforms = {
    uTime:    { value: 0 },
    uStream:  { value: 0 },                       // scroll travel, world units
    uPointer: { value: new THREE.Vector3(0, 0, 0) }, // xz + strength 0..1
    uPixelRatio: { value: 1 },
    uSize:    { value: phone ? 30 : 26 },
    uAlpha:   { value: phone ? 0.72 : 0.5 },      // dimmer as count rises
    uTrough:  { value: new THREE.Color('#0d3a5c') },
    uCrest:   { value: new THREE.Color('#b8ecff') },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */`
      uniform float uTime, uStream, uPixelRatio, uSize, uAlpha;
      uniform vec3 uPointer;
      uniform vec3 uTrough, uCrest;
      varying vec3 vColor;
      varying float vAlpha;

      // Ashima / Ian McEwan 2D simplex noise (snoise), MIT.
      vec3 permute(vec3 x) { return mod(((x*34.0)+1.0)*x, 289.0); }
      float snoise(vec2 v) {
        const vec4 C = vec4(0.211324865405187, 0.366025403784439,
                           -0.577350269189626, 0.024390243902439);
        vec2 i  = floor(v + dot(v, C.yy));
        vec2 x0 = v - i + dot(i, C.xx);
        vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
        vec4 x12 = x0.xyxy + C.xxzz;
        x12.xy -= i1;
        i = mod(i, 289.0);
        vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0))
                               + i.x + vec3(0.0, i1.x, 1.0));
        vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy),
                                dot(x12.zw, x12.zw)), 0.0);
        m = m*m; m = m*m;
        vec3 x = 2.0 * fract(p * C.www) - 1.0;
        vec3 h = abs(x) - 0.5;
        vec3 ox = floor(x + 0.5);
        vec3 a0 = x - ox;
        m *= 1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h);
        vec3 g;
        g.x  = a0.x  * x0.x  + h.x  * x0.y;
        g.yz = a0.yz * x12.xz + h.yz * x12.yw;
        return 130.0 * dot(m, g);
      }

      void main() {
        vec2 p = position.xz;
        // Stream BEFORE sampling: hills travel, vertices never move.
        vec2 sp = p + vec2(0.0, uStream);
        float h = 0.45 * snoise(sp * 0.16 + vec2(0.0, uTime * 0.12))
                + 0.18 * snoise(sp * 0.38 - vec2(uTime * 0.07, uTime * 0.19));
        // Pointer swell: gaussian hill, feeds height so it glows as a crest.
        vec2 pd = p - uPointer.xy;
        h += 0.55 * uPointer.z * exp(-dot(pd, pd) / (2.0 * 1.6 * 1.6));

        vec3 lifted = vec3(position.x, h, position.z);
        vec4 mv = modelViewMatrix * vec4(lifted, 1.0);
        float depth = -mv.z;

        float t = clamp(h / 0.63 * 0.5 + 0.5, 0.0, 1.0); // normalised height
        vColor = mix(uTrough, uCrest, pow(t, 1.6));
        // Horizon fade + near fade: the far edge dissolves, the front
        // never becomes blobs.
        vAlpha = uAlpha * (0.35 + 0.65 * t)
               * (1.0 - smoothstep(12.0, 24.0, depth))
               * smoothstep(2.5, 5.0, depth);

        float size = uSize * (0.7 + 0.6 * t) * uPixelRatio / depth;
        gl_PointSize = clamp(size, 1.0, 30.0 * uPixelRatio);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = (1.0 - smoothstep(0.08, 0.5, d)) * vAlpha; // soft round sprite
        if (a < 0.003) discard;
        gl_FragColor = vec4(vColor, a);
      }`,
  });
  scene.add(new THREE.Points(geo, material));

  // --- sizing -------------------------------------------------------------
  function resize() {
    const w = hero.clientWidth, hgt = hero.clientHeight;
    const pr = Math.min(devicePixelRatio || 1, DPR_CAP);
    renderer.setPixelRatio(pr);
    renderer.setSize(w, hgt, false);
    uniforms.uPixelRatio.value = pr;
    camera.aspect = w / hgt;
    camera.updateProjectionMatrix();
    if (reduced) renderOnce();
  }

  // --- scroll stream --------------------------------------------------------
  let streamTarget = 0, stream = 0;
  function onScroll() {
    const r = hero.getBoundingClientRect();
    const progress = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height)));
    streamTarget = progress * 14; // ~one plane-depth of travel per hero height
  }

  // --- pointer swell --------------------------------------------------------
  const pointerTarget = new THREE.Vector3(0, 0, 0);
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  hero.addEventListener('pointermove', (e) => {
    const r = hero.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1,
            -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const o = ray.ray.origin, d = ray.ray.direction;
    if (Math.abs(d.y) < 1e-4) return;
    const t = -o.y / d.y;                       // intersect the y = 0 plane
    if (t < 0) return;
    pointerTarget.set(o.x + d.x * t, o.z + d.z * t, 1);
  }, { passive: true });
  hero.addEventListener('pointerleave', () => { pointerTarget.z = 0; });

  // --- loop, paused off-screen ---------------------------------------------
  const clock = new THREE.Clock();
  let running = false, visible = true, onScreen = true;
  function frame() {
    if (!running) return;
    requestAnimationFrame(frame);
    uniforms.uTime.value = clock.getElapsedTime();
    stream += (streamTarget - stream) * 0.06;   // damped, never raw scroll
    uniforms.uStream.value = stream;
    const u = uniforms.uPointer.value;
    u.x += (pointerTarget.x - u.x) * 0.08;
    u.y += (pointerTarget.y - u.y) * 0.08;
    u.z += (pointerTarget.z - u.z) * 0.05;      // swell eases in and out
    renderer.render(scene, camera);
  }
  function sync() {
    const should = visible && onScreen && !reduced;
    if (should && !running) { running = true; clock.start(); frame(); }
    if (!should) running = false;
  }
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; sync(); })
    .observe(hero);
  document.addEventListener('visibilitychange', () => {
    visible = !document.hidden; sync();
  });
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', resize);

  function renderOnce() { // reduced motion: one composed, static displaced frame
    uniforms.uTime.value = 12;                  // frozen at a good-looking sea
    uniforms.uStream.value = 0;
    uniforms.uPointer.value.set(0, 0, 0);
    renderer.render(scene, camera);
  }

  onScroll();
  resize();
  if (reduced) renderOnce(); else sync();
}
</script>
</body></html>
```

Notes on the recipe:

- **Why two octaves, counter-drifting:** the 0.16 octave is the swell
  (long hills), the 0.38 octave is chop riding on it; drifting them in
  opposite directions stops the whole field reading as one sheet sliding
  sideways. Amplitudes 0.45 + 0.18 keep the total inside the researched
  0.35–0.7 band [S].
- **Stream vs camera:** moving the camera forward also "travels", but then
  the near edge rushes under you and the horizon geometry changes. The
  stream uniform keeps framing identical and only the hills move — for a
  pinned hero, raise the multiplier (14 → 30+) and the sea flows for the
  whole pin. Never wire `uStream` to raw `scrollY`; progress × constant,
  damped, is the discipline.
- **Pointer plane:** the swell is placed by intersecting the pointer ray
  with y = 0, so the hill sits under the cursor at any depth. Because the
  swell adds into `h` before colour/size are derived, it automatically
  glows and grows like a natural crest — do not bolt on a separate
  highlight.
- **Alpha discipline:** additive points stack. Desktop runs ~2.8× the
  phone's points into the same pixels, so its per-point alpha is lower
  (0.5 vs 0.72). If crests clip to flat white, lower `uAlpha` before
  touching colours.
- **Palette swaps:** keep the *structure* (dim saturated trough → pale
  near-white crest) and swap hues: ember sea (`#3a1408` → `#ffd9a8`),
  violet field (`#1c0f3a` → `#e3d4ff`), signal green (`#06301e` →
  `#c8ffe2`). A trough that is merely "darker crest" looks flat; shift hue
  as well as lightness.
- **Cleanup:** on SPA route change, cancel the loop (the `running` flag),
  disconnect the observer, and `geo.dispose()` / `material.dispose()` /
  `renderer.dispose()` — a leaked WebGL context per route is the classic
  crash after ~8 navigations.

## Mobile / touch replacement

- Tier switch is automatic: coarse pointer or width < 768px gets the
  110×70 ≈ 7.7k grid and the 1.5 DPR cap. Same plane, same shader, same
  composition — the sea must not change character between devices, only
  density.
- There is no hover to replace: the pointer swell simply also answers
  `pointermove` from a dragging finger, and `touch-action: pan-y` on the
  canvas guarantees vertical scroll is never hijacked. The swell is a
  bonus, never a requirement — the sea is complete without it.
- Scroll stream works unchanged on touch; damping (0.06) absorbs the
  momentum-scroll bursts.
- Keep copy in the sky band on phones: portrait aspect pushes the horizon
  up, so check the headline still clears the brightest crests at 390×844,
  and add the scrim if it does not.
- No bloom, no antialiasing (`antialias: false` — soft sprites have no
  hard edges to alias). Both are deliberate phone budgets, not omissions.

## Accessibility

- The canvas is decorative: `aria-hidden="true"`, no information lives in
  the sea, and all copy is real DOM text above it. Screen readers get the
  headline and nothing about waves.
- `prefers-reduced-motion: reduce` = **one static displaced frame**: the
  shader still runs once with `uTime` frozen at a composed value (t = 12),
  so the hero keeps its sea, horizon and crest glow — it simply never
  moves, streams or swells. Re-render that single frame on resize.
- No-JS / no-WebGL: the CSS gradient sea under the canvas keeps the hero
  composed and the copy readable. Never gate content on the canvas.
- Contrast: body copy belongs in the dark sky band or behind a scrim;
  bright crests (`#b8ecff`) behind small text fail contrast even though the
  *average* background is dark. Check against the brightest crest, not the
  average.
- No flashing: speeds stay in the 0.12–0.25 band and nothing strobes; if a
  brand variant raises speed or amplitude, re-check against
  photosensitivity guidance before shipping.

## Performance

- The honest cost: 21.6k vertex-shader invocations with two simplex
  evaluations each, plus additive overdraw where points overlap. That is
  cheap for any discrete/integrated GPU of the last decade — the budget
  risk is fill rate at high DPR, which the 1.75/1.5 caps exist to bound.
- Positions are uploaded **once**; per frame the CPU writes three uniforms
  (`uTime`, `uStream`, `uPointer`). If a profiler shows buffer uploads,
  someone reintroduced the CPU-displacement anti-pattern from the
  references.
- Pause discipline is part of the recipe, not an optimisation to add
  later: IntersectionObserver stops the loop off-screen,
  `visibilitychange` stops it in background tabs. A hero sea rendering
  under three screens of content is pure battery theft.
- Budget rules: one heavy hero per page; no bloom/post chain; no second
  points system "for sparkle" without re-measuring; grid density is the
  first knob to turn down, DPR cap the second, amplitude/frequency never
  (they are the look, not the cost).
- Resize only re-sizes the drawing buffer — geometry is never rebuilt, so
  rotation/resize cannot hitch or leak.

## Do / Don't

- ✅ Do displace in the vertex shader and key colour + size to the same
  height value, in the same pass.
- ✅ Do shoot low across the field and fade to a horizon; tune camera
  height before touching noise parameters.
- ✅ Do stream the noise coordinate for scroll travel, damped, with the
  grid and camera perfectly still.
- ✅ Do dim per-point alpha as grid density rises, and cap DPR at
  1.75/1.5.
- ✅ Do ship the static-frame reduced-motion path and the gradient
  no-WebGL fallback with the effect, not after it.
- ❌ Don't displace on the CPU per frame (the reference anti-pattern) or
  re-upload positions.
- ❌ Don't go top-down, raise the camera for a "better view", or skip the
  horizon fade — each one turns the sea into a dot plot.
- ❌ Don't add bloom, a second particle system, or full-retina DPR to
  "make it pop"; lower alpha and let additive overlap do the work.
- ❌ Don't wire scroll or pointer straight into uniforms without damping,
  and don't hijack touch scroll for the swell.

## Combination notes

- Pairs well with: pinned scroll chapters (the stream uniform is built for
  a pin — raise the travel multiplier), quiet text reveals in the sky
  band, mono micro-label HUD details, a second *cheap* section effect
  below the fold (mask-reveal cards, odometer stats).
- Router, once more: planet/star subject → `solar-swell`; braided
  advected streams → `curl-noise`; authored formation morphs →
  `scroll-driven-3d`; flat sea/terrain field with a horizon →
  **particle-wave**. Pick by the subject's shape, not by "particles".
- Clashes with: any other heavy hero in the same viewport (solar-swell,
  curl-noise, fluid-sim, bloom-glow) — two additive particle systems read
  as noise, and the frame budget halves. Also clashes with busy
  photographic heroes; the sea *is* the image.
- Page budget: this counts as the page's one heavy hero effect. Everything
  else on the page should be transform/opacity-class.

## What changed from the reel's description

The reel slot described only the visible result — a sea/field of particles
undulating as waves — and its internals were not observable, so nothing
below is claimed from it. What research added: the mechanism that produces
that look (flat grid, 2-octave simplex displacement, height-keyed colour,
soft sprite, horizon camera) corroborated across the CodePen particle
waves, Daniel Morris's wireframe ocean and Univeil's flow wave; the
parameter band (180×120 ≈ 21k desktop / 110×70 ≈ 7.7k phone, amplitude
0.35–0.7, frequencies 0.16/0.38, speeds 0.12–0.25, DPR caps 1.75/1.5);
the scroll-stream and pointer-swell interactions as uniforms rather than
geometry work; and the guards the reel never mentions — GPU displacement
instead of the references' CPU anti-pattern, alpha dimmed as count rises,
off-screen/background pausing, a static displaced frame under reduced
motion, and the router that keeps this sea distinct from solar-swell's
planet and curl-noise's streams.
