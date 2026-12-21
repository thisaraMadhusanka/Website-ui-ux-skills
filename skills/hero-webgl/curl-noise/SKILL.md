---
name: curl-noise
description: "Build a curl-noise particle-ribbon hero \u2014 tens of thousands of GPU particles advected through a divergence-free curl-noise field (velocity = rotated gradient of a simplex potential) so pink/white streams braid and swirl without clumping or vanishing, trail feedback buffer turning points into ribbons, scroll velocity dragging the field and streams, pointer stirring a local vortex. GPGPU ping-pong state texture (65k desktop / 16k phone), pre-rolled so ribbons are braided on first paint, editorial serif + mono micro-labels over a fixed canvas, static pre-rolled frame under reduced motion. One heavy hero per page; decorative only, never information."
---

# Curl Noise (particle ribbons)

Particles advected through a **divergence-free** velocity field: velocity is
the curl of a noise potential — the gradient of simplex noise rotated 90° —
so the flow has no sources and no sinks. Streams braid around each other
instead of clumping into blobs or draining away, which is exactly what
plain noise-offset particles do wrong. The craft details AI usually skips:
**trails, not dots** — each frame is faded toward the background instead of
cleared, so points print silk ribbons; **pre-roll** — the simulation runs
~200 steps before first paint so the hero opens braided, never as bare
speckle; and **scroll drag** — scroll velocity offsets the field and pulls
every stream with it, clamped, decaying back to a slow idle drift so the
field never freezes and never tears.

## When to use

- Atmospheric hero/background for sound, fragrance, AI, wellness, creative
  studios — anything that should feel like air, smoke, silk or current.
- A fixed-canvas living backdrop behind scroll chapters; scroll itself
  becomes the interaction (drag coupling), no buttons required.
- Brand register: dark void + one luminous hue family (reel register:
  pink → white on near-black plum).

## When NOT to use

- Particles must form authored shapes/words/logos → `scroll-driven-3d`
  (formation morphs; no noise field).
- Dye/smoke flowing over a photo or video → `fluid-sim` (stable-fluids
  solver; its curl is vorticity confinement, a different thing).
- Product must stay legible/sharp in the hero — ribbons behind a cut-out
  product compete; use `ambient-shader-background` instead.
- Light backgrounds: additive ribbons need a dark void to glow. On light
  ground use normal blending + deep hue, or pick another effect.
- Content-first pages where motion behind text hurts reading; if used,
  keep the text-side scrim and low alpha.

## Reference examples

- Den Kravchu reel "9 web effects that make sites feel alive" (GetLayers
  templates, comment funnel) — slot 1: pink/white particle ribbons swirling
  on a dark page, narration "scroll drags the particles through a swirling
  noise field". Reel internals NOT claimed; mechanism rebuilt below.
- OPENED: Fragments — flow field shader in Three.js/TSL
  (fragments.supply/writing/42-flow-field-shader-three-js): 131,072
  particles, Halton seeding, colour-by-speed ramp, feedback-trail note.
  WebGPU/TSL route; this skill uses the portable WebGL2 GPGPU route.
- SNIPPET: claudecode.directory particle-system skill summary (curl
  finite-difference formula, eps 1e-2) — formula cross-check only.
- SNIPPET: origingame.ai GPU particle field (curl-noise compute, additive,
  no readback) — architecture cross-check only.
- Synthesis values below are labelled [S]; reel counts/speeds unknown.

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Particle count | 65,536 desktop (256²) / 16,384 phone (128²) | State texture size²; density control draws a subset |
| State | RGBA16F ping-pong, xy=pos(uv) z=age01 w=seed | Needs EXT_color_buffer_float/half; else static gradient fallback |
| Potential | `snoise(p*2.3+off) + 0.45*snoise(p*5.1-off*1.7)` | Two octaves; second adds fine braid [S] |
| Curl | finite diff eps 0.012, `vec2(dy,-dx)` | Divergence-free by construction |
| Speed | curl × 0.028 uv/s × flow (0.2–2.2) | Streams cross screen in ~8–15s [S] |
| Field drift | offset += (0.018, 0.011)/s idle | Never frozen [S] |
| Scroll drag | fieldOff.y += scrollVel·dt·0.35; dragY clamp ±0.14 uv/s | Decays exp; flick bends, never tears [S] |
| Pointer vortex | tangential, 0.05·exp(-4.5d) | Stir, don't repel — keeps braid intact [S] |
| Life | 2.5–5.0s per particle, staggered ages | Fade sin(π·age); respawn at hashed position |
| Trail fade | 0.94/frame desktop, 0.90 phone | Feedback buffer at 0.75× / 0.55× res |
| Colour | deep magenta → pink → white by seed | Additive ONE,ONE; per-point alpha ~0.16·falloff |
| Point size | 2.0px desktop / 1.6px phone × (0.6–1.7 seed) | Soft disc, discard outside r=0.5 |
| Background | #0a0612 void, text-side scrim gradient | Editorial serif italic accent + mono labels |
| Pre-roll | 200 sim steps, trail renders last 80 | Braided on first paint |
| DPR cap | 1.75 desktop / 1.5 phone | Trail buffer is the fill lever |

## Build recipe

Complete working page (same core as `demo-curl-noise.html` in pack #11):
fixed canvas, editorial chapters, density/flow controls, pause button.
Three passes per frame: sim (state ping-pong) → fade+points into trail
buffer → blit. The trail ping-pong shares the state `read` index — it
flips every step, which keeps fade source/destination alternating
correctly; do not "fix" that into a second index without re-checking.

```html
<canvas id="cn" aria-hidden="true"></canvas>
<div class="scrim"></div>
<nav>…brand + links…</nav>
<main>
  <section> kicker / h1 with <em>italic accent</em> / lede / stats </section>
  <section class="right"> chapter… </section>
</main>
<p class="readout" id="readout">field drift · idle</p>
<div class="panel">
  <label>Density <input id="density" type="range" min="15" max="100" value="100"></label>
  <label>Flow <input id="flow" type="range" min="20" max="220" value="100"></label>
  <button id="pauseBtn" aria-pressed="false">Pause field</button>
</div>
```

CSS essentials: canvas `position:fixed; inset:0; touch-action:pan-y`;
scrim fixed gradient darkening the text side; sections `min-height:100svh`,
`pointer-events:none` so pointer stirring works over copy (controls panel
keeps its own events); Fraunces/Fraunces-italic display + IBM Plex Mono
micro-labels; panel glass `rgba(16,9,26,.62)` + blur, bottom-right,
full-width bottom bar under 720px with extra section bottom padding so
copy never slides under it.

```js
(function () {
  'use strict';
  var canvas = document.getElementById('cn');
  var gl = canvas.getContext('webgl2', { antialias: false, depth: false, stencil: false, alpha: false });
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var phone = Math.min(window.innerWidth, window.innerHeight) < 720;
  if (!gl) { canvas.style.background = 'radial-gradient(ellipse at 70% 40%, #4a1e3e, #0a0612 70%)'; return; }
  var floatOK = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
  if (!floatOK) { canvas.style.background = 'radial-gradient(ellipse at 70% 40%, #4a1e3e, #0a0612 70%)'; return; }

  var SIZE = phone ? 128 : 256;              /* 16k phone / 65k desktop particles */
  var COUNT = SIZE * SIZE;
  document.getElementById('statCount').textContent = Math.round(COUNT / 1000) + 'k';

  var VERT = '#version 300 es\nlayout(location=0) in vec2 aPos; out vec2 vUv;' +
    'void main(){ vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }';
  var NOISE =
    'vec3 permute(vec3 x){ return mod(((x*34.0)+1.0)*x, 289.0); }' +
    'float snoise(vec2 v){ const vec4 C = vec4(0.211324865405187, 0.366025403784439,' +
    ' -0.577350269189626, 0.024390243902439);' +
    ' vec2 i = floor(v + dot(v, C.yy)); vec2 x0 = v - i + dot(i, C.xx);' +
    ' vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);' +
    ' vec4 x12 = x0.xyxy + C.xxzz; x12.xy -= i1; i = mod(i, 289.0);' +
    ' vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));' +
    ' vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);' +
    ' m = m*m; m = m*m;' +
    ' vec3 x = 2.0 * fract(p * C.www) - 1.0; vec3 h = abs(x) - 0.5;' +
    ' vec3 ox = floor(x + 0.5); vec3 a0 = x - ox;' +
    ' m *= 1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h);' +
    ' vec3 g; g.x = a0.x*x0.x + h.x*x0.y; g.yz = a0.yz*x12.xz + h.yz*x12.yw;' +
    ' return 130.0 * dot(m, g); }' +
    'float hash(float n){ return fract(sin(n) * 43758.5453123); }';

  /* Simulation: state texture xy=pos(uv) z=age01 w=seed. Velocity = curl of
     a simplex potential: rotate its gradient 90 degrees. Divergence-free,
     so streams braid instead of clumping at sinks. */
  var SIM = '#version 300 es\nprecision highp float; in vec2 vUv; out vec4 o;' +
    'uniform sampler2D uState; uniform float uDt; uniform float uTime;' +
    'uniform float uAspect; uniform float uSpeed; uniform vec2 uFieldOff;' +
    'uniform vec2 uDrag; uniform vec2 uPointer; uniform float uPointerOn;' + NOISE +
    'float potential(vec2 p){ return snoise(p * 2.3 + uFieldOff) + 0.45 * snoise(p * 5.1 - uFieldOff * 1.7); }' +
    'vec2 curl(vec2 p){ float e = 0.012;' +
    ' float dx = potential(p + vec2(e,0.)) - potential(p - vec2(e,0.));' +
    ' float dy = potential(p + vec2(0.,e)) - potential(p - vec2(0.,e));' +
    ' return vec2(dy, -dx) / (2.0 * e); }' +
    'void main(){ vec4 st = texture(uState, vUv); vec2 pos = st.xy; float age = st.z; float seed = st.w;' +
    ' vec2 p = vec2(pos.x * uAspect, pos.y);' +
    ' vec2 vel = curl(p) * uSpeed * 0.028 + uDrag;' +
    ' vec2 toP = vec2(uPointer.x * uAspect, uPointer.y) - p;' +
    ' float d = length(toP);' +
    ' vel += uPointerOn * vec2(-toP.y, toP.x) / max(d, 0.05) * 0.05 * exp(-d * 4.5);' +
    ' pos += vel * uDt; pos = fract(pos);' +
    ' float life = mix(2.5, 5.0, hash(seed * 13.7));' +
    ' age += uDt / life;' +
    ' if (age >= 1.0) { seed = fract(seed * 7.13 + 0.371);' +
    '   pos = vec2(hash(seed * 91.7), hash(seed * 47.3)); age = 0.0; }' +
    ' o = vec4(pos, age, seed); }';

  var POINTS_VERT = '#version 300 es\nprecision highp float;' +
    'uniform sampler2D uState; uniform int uSize; uniform float uPx;' +
    'out float vAge; out float vSeed;' +
    'void main(){ int id = gl_VertexID;' +
    ' vec4 st = texelFetch(uState, ivec2(id % uSize, id / uSize), 0);' +
    ' vAge = st.z; vSeed = st.w;' +
    ' gl_Position = vec4(st.xy * 2.0 - 1.0, 0.0, 1.0);' +
    ' gl_PointSize = uPx * (0.6 + fract(st.w * 5.3) * 1.1); }';
  var POINTS_FRAG = '#version 300 es\nprecision highp float;' +
    'in float vAge; in float vSeed; out vec4 o;' +
    'void main(){ vec2 c = gl_PointCoord - 0.5; float r2 = dot(c, c);' +
    ' if (r2 > 0.25) discard;' +
    ' float fall = smoothstep(0.25, 0.0, r2);' +
    ' float lifeFade = sin(3.14159 * clamp(vAge, 0.0, 1.0));' +
    ' vec3 deep = vec3(0.85, 0.20, 0.48); vec3 pink = vec3(1.0, 0.48, 0.72);' +
    ' vec3 white = vec3(1.0, 0.96, 0.98);' +
    ' vec3 col = mix(deep, pink, fract(vSeed * 3.1));' +
    ' col = mix(col, white, smoothstep(0.75, 1.0, fract(vSeed * 7.7)) * 0.85);' +
    ' o = vec4(col * fall * lifeFade * 0.16, 1.0); }';

  var FADE = '#version 300 es\nprecision highp float; in vec2 vUv; out vec4 o;' +
    'uniform sampler2D uTex; uniform float uFade;' +
    'void main(){ vec3 prev = texture(uTex, vUv).rgb;' +
    ' vec3 bg = vec3(0.039, 0.024, 0.071);' +
    ' o = vec4(mix(bg, prev, uFade), 1.0); }';
  var BLIT = '#version 300 es\nprecision highp float; in vec2 vUv; out vec4 o;' +
    'uniform sampler2D uTex; void main(){ o = vec4(texture(uTex, vUv).rgb, 1.0); }';

  function compile(type, src) {
    var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  function program(vert, frag) {
    var p = gl.createProgram();
    gl.attachShader(p, compile(gl.VERTEX_SHADER, vert));
    gl.attachShader(p, compile(gl.FRAGMENT_SHADER, frag));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    return p;
  }
  var simProg = program(VERT, SIM), fadeProg = program(VERT, FADE),
      blitProg = program(VERT, BLIT), pointsProg = program(POINTS_VERT, POINTS_FRAG);
  var vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  var emptyVao = gl.createVertexArray();
  function U(p, n) { return gl.getUniformLocation(p, n); }

  function makeTex(w, h, internal, type, data) {
    var tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, gl.RGBA, type, data || null);
    var fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    return { tex: tex, fbo: fbo };
  }
  var seedData = new Float32Array(COUNT * 4);
  for (var i = 0; i < COUNT; i++) {
    seedData[i*4] = Math.random(); seedData[i*4+1] = Math.random();
    seedData[i*4+2] = Math.random();               /* staggered ages */
    seedData[i*4+3] = Math.random();
  }
  var state = [makeTex(SIZE, SIZE, gl.RGBA16F, gl.FLOAT, seedData),
               makeTex(SIZE, SIZE, gl.RGBA16F, gl.FLOAT, seedData)];
  var read = 0, trail = [], trailW = 0, trailH = 0;

  var fieldOff = { x: 0, y: 0 }, dragY = 0, scrollVel = 0, lastScroll = window.scrollY;
  var pointer = { x: 0.5, y: 0.5, on: 0 };
  var density = 1, flow = 1, paused = false;

  function step(dt, time) {
    gl.useProgram(simProg); gl.bindVertexArray(vao);
    gl.viewport(0, 0, SIZE, SIZE);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, state[read].tex);
    gl.uniform1i(U(simProg, 'uState'), 0);
    gl.uniform1f(U(simProg, 'uDt'), dt);
    gl.uniform1f(U(simProg, 'uTime'), time);
    gl.uniform1f(U(simProg, 'uAspect'), canvas.clientWidth / Math.max(canvas.clientHeight, 1));
    gl.uniform1f(U(simProg, 'uSpeed'), flow);
    gl.uniform2f(U(simProg, 'uFieldOff'), fieldOff.x, fieldOff.y);
    gl.uniform2f(U(simProg, 'uDrag'), 0, dragY);
    gl.uniform2f(U(simProg, 'uPointer'), pointer.x, pointer.y);
    gl.uniform1f(U(simProg, 'uPointerOn'), pointer.on);
    gl.bindFramebuffer(gl.FRAMEBUFFER, state[1 - read].fbo);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    read = 1 - read;
  }
  function renderTrail(fade) {
    gl.bindVertexArray(vao);
    gl.useProgram(fadeProg); gl.viewport(0, 0, trailW, trailH);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, trail[read].tex);
    gl.uniform1i(U(fadeProg, 'uTex'), 0);
    gl.uniform1f(U(fadeProg, 'uFade'), fade);
    gl.bindFramebuffer(gl.FRAMEBUFFER, trail[1 - read].fbo);
    gl.disable(gl.BLEND); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.useProgram(pointsProg); gl.bindVertexArray(emptyVao);
    gl.bindTexture(gl.TEXTURE_2D, state[read].tex);
    gl.uniform1i(U(pointsProg, 'uState'), 0);
    gl.uniform1i(U(pointsProg, 'uSize'), SIZE);
    gl.uniform1f(U(pointsProg, 'uPx'), (phone ? 1.6 : 2.0) * (trailW / Math.max(canvas.clientWidth, 1)));
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    gl.drawArrays(gl.POINTS, 0, Math.floor(COUNT * density));
    gl.disable(gl.BLEND);
    gl.useProgram(blitProg); gl.bindVertexArray(vao);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.bindTexture(gl.TEXTURE_2D, trail[1 - read].tex);
    gl.uniform1i(U(blitProg, 'uTex'), 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, phone ? 1.5 : 1.75);
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
    var scale = phone ? 0.55 : 0.75;               /* trail buffer below full res */
    trailW = Math.max(2, Math.round(canvas.width * scale));
    trailH = Math.max(2, Math.round(canvas.height * scale));
    trail = [makeTex(trailW, trailH, gl.RGBA8, gl.UNSIGNED_BYTE),
             makeTex(trailW, trailH, gl.RGBA8, gl.UNSIGNED_BYTE)];
  }
  resize();
  /* Pre-roll: ribbons already braided on first paint, never bare dots. */
  for (var p = 0; p < 200; p++) { step(1 / 60, p / 60); if (p > 120) renderTrail(0.94); }
  renderTrail(0.94);

  var readout = document.getElementById('readout');
  var last = performance.now(), raf = 0, running = false;
  function frame(now) {
    if (!running) return;
    var dt = Math.min((now - last) / 1000, 1 / 30); last = now;
    /* Idle drift + scroll coupling: field offset and drag follow scroll
       velocity, both clamped, decaying back to idle. */
    fieldOff.x += dt * 0.018; fieldOff.y += dt * 0.011 + scrollVel * dt * 0.35;
    dragY += ((-Math.max(-0.14, Math.min(0.14, scrollVel * 0.10))) - dragY) * Math.min(1, dt * 6);
    scrollVel *= Math.pow(0.02, dt);
    if (readout) readout.textContent = Math.abs(scrollVel) > 0.25
      ? 'field drift · scroll drag' : 'field drift · idle';
    step(dt, now / 1000);
    renderTrail(phone ? 0.90 : 0.94);
    raf = requestAnimationFrame(frame);
  }
  function start() { if (!running && !reduced && !paused) { running = true; last = performance.now(); raf = requestAnimationFrame(frame); } }
  function stop() { running = false; cancelAnimationFrame(raf); }
  start();

  window.addEventListener('scroll', function () {
    var y = window.scrollY;
    scrollVel = Math.max(-2.5, Math.min(2.5, (y - lastScroll) / Math.max(window.innerHeight, 1) * 3));
    lastScroll = y;
  }, { passive: true });
  window.addEventListener('pointermove', function (e) {
    pointer.x = e.clientX / window.innerWidth;
    pointer.y = 1 - e.clientY / window.innerHeight;
    pointer.on = 1;
  }, { passive: true });
  document.addEventListener('pointerleave', function () { pointer.on = 0; });
  document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });

  document.getElementById('density').addEventListener('input', function (e) { density = e.target.value / 100; });
  document.getElementById('flow').addEventListener('input', function (e) { flow = e.target.value / 100; });
  var pauseBtn = document.getElementById('pauseBtn');
  pauseBtn.addEventListener('click', function () {
    paused = !paused;
    pauseBtn.setAttribute('aria-pressed', String(paused));
    pauseBtn.textContent = paused ? 'Resume field' : 'Pause field';
    paused ? stop() : start();
  });

  var lastW = window.innerWidth, lastH = window.innerHeight, rt;
  window.addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(function () {
      /* Ignore mobile URL-bar height-only resizes: rebuilding the trail
         buffer mid-scroll would wipe the ribbons. */
      if (window.innerWidth === lastW && Math.abs(window.innerHeight - lastH) < 140) return;
      lastW = window.innerWidth; lastH = window.innerHeight;
      resize(); renderTrail(0.94);
    }, 200);
  });
})();
```

Variants: colour-by-speed (pass speed via a second state channel or
recompute curl in the points vertex shader; ramp deep→pink→white as speed
rises — Fragments route); emitter band respawn (hash position into a band
instead of full-screen for a rising-smoke register); WebGPU compute tier
(131k+, Fragments) where available, WebGL2 recipe as fallback; CPU
Canvas2D tier only ≤3k particles with `fillRect` fade — ribbons survive,
density does not.

## Mobile / touch

- 128² = 16k particles, DPR 1.5, trail buffer 0.55×, fade 0.90 (shorter
  ribbons, less fill), point 1.6px.
- `touch-action: pan-y`: vertical scroll stays native and still drags the
  field; pointer vortex follows touch drags harmlessly.
- Controls panel becomes a full-width bottom bar; readout hidden; sections
  get bottom padding so stats clear the panel.
- Resize guard: ignore height-only changes <140px (mobile URL bar) —
  rebuilding the trail buffer mid-scroll wipes the ribbons.
- No float colour buffer → static radial-gradient fallback, page intact.

## Accessibility / reduced motion

- Canvas `aria-hidden`; all meaning in DOM copy. Pattern is decorative.
- `prefers-reduced-motion`: pre-rolled static frame only — no loop, no
  scroll coupling, no pointer vortex. Controls still present but inert
  for motion; pause button state stays truthful.
- Pause button (aria-pressed) + auto-pause on hidden tab.
- Keep headline contrast on the scrim, never on raw ribbons; pink accent
  is decoration, body text stays off-white on void.

## Performance

Lever order: particle count → trail buffer resolution → DPR → fade.
Sim pass is 256² fragment work (cheap); the fill cost is trail fade +
additive points at trail res. Density slider only cuts draw count (sim
still runs full) — for a real perf tier, shrink the state texture.
dt clamped to 1/30 so tab-switch returns don't teleport streams.
Pause on `visibilitychange`; fixed canvas needs no IntersectionObserver.

## Do / Don't

- Do rotate the gradient (true curl). Sampling noise directly as velocity
  gives sinks and clumps — the exact failure this effect exists to avoid.
- Do pre-roll and stagger ages; synchronized respawn pulses visibly.
- Do clamp scroll drag and decay it; unclamped, a flick empties the field.
- Don't clear the trail buffer per frame (dots) or fade ≥0.98 (smear fog
  that never clears and lifts the background).
- Don't put essential text over un-scrimmed ribbons.
- Don't run a second pointer-chaser or heavy shader in the same viewport.

## Combination notes

One heavy hero per page. Pairs with: `micro-interactions` layer,
`text-reveal`/`shimmer-text` headlines, `design-md` identity tokens
(rebind void/pink to brand), `curved-wipe` page transitions. Router:
authored formations = `scroll-driven-3d`; dye over media = `fluid-sim`;
free swirling streams = curl-noise; flat ambient backdrop =
`ambient-shader-background`. Scroll chapters over the fixed canvas are
the intended composition — chapters change copy, field keeps flowing.

## What changed / spotted-source note

Pack #11 pilot (2026-12-17), from Den Kravchu's "9 web effects that make
sites feel alive" reel slot 1 (GetLayers auralis demo). No prompts, code
or assets copied; GetLayers internals unknown and not claimed. Mechanism
rebuilt from the canonical references above; counts, speeds, drag and
palette values are synthesis [S] tuned for the reel's pink/white-on-dark
register. Dedup: NEW — no library skill does curl-noise advection +
trail ribbons + scroll drag (checked scroll-driven-3d, fluid-sim,
solar-swell, orbit-debris, wind-seed-scatter).
