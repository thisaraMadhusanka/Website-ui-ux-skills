---
name: reaction-diffusion
description: "Build a Gray-Scott reaction-diffusion living site background \u2014 two virtual chemicals in ping-pong GPU textures grow glossy coral, mitosis spots, worms or labyrinth Turing patterns by themselves on a fixed full-viewport canvas, lit wet/glossy from the v-field gradient over a deep-teal void, pointer seeding new growth where touched, scroll chapters lerping feed/kill rates so the structure morphs between regimes without a cut. Preset feed/kill pairs only (free sliders mostly go extinct), seeded and pre-rolled so it never opens empty, editorial serif + mono micro-labels, static pre-grown frame under reduced motion. One heavy effect per page; pattern is decorative, never information."
---

# Reaction-Diffusion (Gray-Scott)

Two chemicals live in a GPU texture: food `u` and organism `v`. Where `v`
exists it converts `u` into more `v`; `u` is fed at rate **f**, `v` is
removed at **f + k**, and `u` diffuses twice as fast as `v`. From a few seed
dots, coral branches, dividing spots or fingerprint labyrinths grow
autonomously and never exactly repeat. The craft detail AI usually skips:
**it grows, it does not smear** — pointer stamps seed chemical and the
pattern colonises from there; and the hero is seeded + pre-rolled so it
never opens as an empty gradient. Reference-grade version (pack #9 pilot
upgrade, 2026-12-14): the flat palette ramp becomes **glossy lighting** —
normal derived from the v-field gradient, diffuse + specular so coral
looks wet on a deep-teal void — and the canvas is fixed behind **scroll
chapters that lerp f/k** between presets, so one organism morphs
coral → mitosis → worms → spots as the reader scrolls.

## When to use

- Hero/background for science, biotech, ocean/coral, skincare, generative
  art, research brands — anything "living system" coded.
- A quiet living texture behind a headline where a video loop would feel
  canned; palette ramp makes it brandable without touching the pattern.
- Interactive moment: visitors seed growth with pointer/tap.

## When NOT to use

- Behind dense body copy or data — contrast churn tires reading; scrim or
  pick spots preset at low contrast, or don't.
- When the pattern must match a logo/brand mark exactly — it is stochastic.
- As a second heavy WebGL hero beside fluid-sim / raymarched fractals /
  gpu-grass. One heavy effect per page.
- Free f/k sliders as a user control: most of the parameter map is
  extinction. Ship presets, not sliders.

## Reference examples

Spotted in prompt-library free previews (AnimatedWebs set, pack #9);
mechanism rebuilt from canonical sources, no prompts/code copied.
All references snippet-level (search extracts), checked 2026-12-14.

- Karl Sims — Reaction-Diffusion Tutorial, karlsims.com/rd.html [snippet] —
  canonical Du/Dv, Laplacian weights, preset lineage.
- X9M8 — Reaction-Diffusion Simulator, x9m8.com [snippet] — 8 presets,
  10 passes/frame, float ping-pong.
- MasterAllArts — Three.js reaction-diffusion, 512x320, 12 steps [snippet].
- MySimulator — Turing Patterns on the GPU [snippet] — ping-pong FBOs,
  parameter zoo.

## Design tokens

| Token | Value |
|---|---|
| Equations | `u += Du*lap(u) - u*v*v + f*(1-u)`; `v += Dv*lap(v) + u*v*v - (f+k)*v`, dt 1.0 |
| Du / Dv | 1.0 / 0.5 (ratio 2:1; alternate 0.21/0.105 scaling exists — never mix) |
| Laplacian | 3x3: centre -1, orthogonal 0.20, diagonal 0.05 |
| Preset coral | f 0.0545, k 0.0620 (default hero) |
| Preset mitosis | f 0.0367, k 0.0649 (dividing spots) |
| Preset spots | f 0.0300, k 0.0620 (calmest, text-safe) |
| Preset worms | f 0.0250, k 0.0600 (stripes/labyrinth) |
| More presets | holes 0.078/0.061, solitons 0.062/0.0609, chaos 0.022/0.051 (never behind text) |
| Sim resolution | 512x288-768x432 desktop, 320x180-512x288 phone; Nearest filtering |
| Steps/frame | 8-16 desktop (12 typical), 4-8 phone |
| Seed | u=1, v=0 + 20-80 soft blobs v=1 (recipe: 46) |
| Pre-roll | 300-1,500 steps before first paint (recipe: 900) |
| Brush | radius ~3.5% of height, soft edge; seed v=1, Shift erases v=0 |
| Palette (glossy coral) | void deep teal #02252a → teal #0a4a52 → cyan #2fb7b2 → coral #ff6a4d → pale ember #ffd9a8, stops at v 0.015/0.10/0.20/0.38; signal-red accent sparingly in DOM only |
| Glossy lighting | normal = normalize(-grad(v)*14, 1); light dir (-0.45,0.65,0.75); diffuse shade 0.72+0.55*diff; specular pow42 * mask(smoothstep .06-.22) * 0.85 warm white; cyan rim from gradient magnitude; vignette |
| Scroll chapters | fixed canvas; IntersectionObserver threshold ~0.55 sets target preset; cur f/k exponential-lerp a=1-exp(-dt*1.6) (~2.5s settle); mono chapter indicator + live f/k readout |
| Typography | editorial serif display (Fraunces/Newsreader) italic accent word in coral, IBM Plex Mono micro-labels, left-asymmetric layout, scrim gradient from text side |
| State textures | RGBA16F ping-pong (R=u, G=v), clamp 0-1; RGBA8 fallback |

## Build recipe

Complete working hero: canvas + scrim + DOM headline + preset buttons.
Raw WebGL2, no library. HalfFloat state with byte fallback, seed blobs,
900-step pre-roll, pointer seed/erase brush, palette-ramp display pass,
IntersectionObserver pause, reduced-motion static frame.

```html
<section class="hero">
  <canvas id="rd" aria-hidden="true"></canvas>
  <div class="scrim"></div>
  <div class="copy"><h1>Alive, by arithmetic.</h1></div>
  <nav class="bar" aria-label="Pattern preset">
    <button data-preset="coral" aria-pressed="true">Coral</button>
    <button data-preset="mitosis" aria-pressed="false">Mitosis</button>
    <button data-preset="spots" aria-pressed="false">Spots</button>
    <button data-preset="worms" aria-pressed="false">Worms</button>
  </nav>
</section>
<style>
  .hero{position:relative;min-height:100svh;overflow:hidden;display:grid;place-items:center;background:#0b0e13;color:#f3ead9}
  #rd{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y}
  .scrim{position:absolute;inset:0;background:radial-gradient(ellipse at center,rgba(11,14,19,.18),rgba(11,14,19,.55) 78%);pointer-events:none}
  .copy{position:relative;text-align:center;padding:2rem;pointer-events:none}
  .bar{position:absolute;left:50%;bottom:1.4rem;transform:translateX(-50%);display:flex;gap:.5rem}
</style>
<script>
(function () {
  'use strict';
  var canvas = document.getElementById('rd');
  var gl = canvas.getContext('webgl2', { antialias: false, depth: false, stencil: false });
  var PRESETS = {
    coral:   { f: 0.0545, k: 0.0620 },
    mitosis: { f: 0.0367, k: 0.0649 },
    spots:   { f: 0.0300, k: 0.0620 },
    worms:   { f: 0.0250, k: 0.0600 }
  };
  var preset = PRESETS.coral;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!gl) { canvas.style.background = 'radial-gradient(circle at 30% 40%, #274b5c, #0b0e13 70%)'; return; }

  var floatExt = gl.getExtension('EXT_color_buffer_float');
  var halfExt = gl.getExtension('EXT_color_buffer_half_float');
  var useFloat = !!(floatExt || halfExt);

  var VERT = '#version 300 es\nlayout(location=0) in vec2 aPos; out vec2 vUv;' +
    'void main(){ vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }';
  var SIM = '#version 300 es\nprecision highp float; in vec2 vUv; out vec4 o;' +
    'uniform sampler2D uState; uniform vec2 uTexel; uniform float uF; uniform float uK;' +
    'uniform vec2 uBrush; uniform float uBrushR; uniform float uBrushV;' +
    'vec2 lap(vec2 uv){ vec2 c = texture(uState, uv).rg;' +
    ' vec2 s = texture(uState, uv + vec2(uTexel.x,0.)).rg + texture(uState, uv - vec2(uTexel.x,0.)).rg' +
    '        + texture(uState, uv + vec2(0.,uTexel.y)).rg + texture(uState, uv - vec2(0.,uTexel.y)).rg;' +
    ' vec2 d = texture(uState, uv + uTexel).rg + texture(uState, uv - uTexel).rg' +
    '        + texture(uState, uv + vec2(uTexel.x,-uTexel.y)).rg + texture(uState, uv + vec2(-uTexel.x,uTexel.y)).rg;' +
    ' return -c + 0.20 * s + 0.05 * d; }' +
    'void main(){ vec2 uv = vUv; vec2 st = texture(uState, uv).rg; float u = st.r; float v = st.g;' +
    ' vec2 L = lap(uv); float uvv = u * v * v;' +
    ' u += 1.0 * L.r - uvv + uF * (1.0 - u);' +
    ' v += 0.5 * L.g + uvv - (uF + uK) * v;' +
    ' float dist = distance(uv * vec2(uTexel.y / uTexel.x, 1.0), uBrush * vec2(uTexel.y / uTexel.x, 1.0));' +
    ' float m = smoothstep(uBrushR, uBrushR * 0.35, dist);' +
    ' v = mix(v, uBrushV, m); if (uBrushV > 0.5) u = mix(u, 0.5, m);' +
    ' o = vec4(clamp(u, 0.0, 1.0), clamp(v, 0.0, 1.0), 0.0, 1.0); }';
  /* glossy coral display: v-field gradient -> normal -> diffuse + specular */
  var SHOW = '#version 300 es\nprecision highp float; in vec2 vUv; out vec4 o;' +
    'uniform sampler2D uState; uniform vec2 uTexel;' +
    'float V(vec2 uv){ return texture(uState, uv).g; }' +
    'vec3 ramp(float t){' +
    ' vec3 voidc = vec3(0.008,0.145,0.165);' +          /* deep teal void */
    ' vec3 teal  = vec3(0.039,0.290,0.322);' +
    ' vec3 cyan  = vec3(0.184,0.718,0.698);' +
    ' vec3 coral = vec3(1.000,0.416,0.302);' +
    ' vec3 ember = vec3(1.000,0.851,0.659);' +
    ' vec3 col = mix(voidc, teal,  smoothstep(0.015, 0.10, t));' +
    ' col = mix(col, cyan,  smoothstep(0.10, 0.20, t));' +
    ' col = mix(col, coral, smoothstep(0.20, 0.34, t));' +
    ' col = mix(col, ember, smoothstep(0.38, 0.52, t)); return col; }' +
    'void main(){' +
    ' float v  = V(vUv);' +
    ' float gx = V(vUv + vec2(uTexel.x,0.)) - V(vUv - vec2(uTexel.x,0.));' +
    ' float gy = V(vUv + vec2(0.,uTexel.y)) - V(vUv - vec2(0.,uTexel.y));' +
    ' vec3 N = normalize(vec3(-gx * 14.0, -gy * 14.0, 1.0));' +
    ' vec3 L = normalize(vec3(-0.45, 0.65, 0.75));' +
    ' vec3 Hv = normalize(L + vec3(0.0, 0.0, 1.0));' +
    ' float diff = clamp(dot(N, L), 0.0, 1.0);' +
    ' float spec = pow(clamp(dot(N, Hv), 0.0, 1.0), 42.0);' +
    ' float mask = smoothstep(0.06, 0.22, v);' +          /* gloss only on coral */
    ' vec3 col = ramp(v);' +
    ' col *= 0.72 + 0.55 * diff;' +                       /* wet shading */
    ' col += spec * mask * vec3(1.0, 0.92, 0.80) * 0.85;' + /* specular kiss */
    ' float edge = clamp(length(vec2(gx, gy)) * 9.0, 0.0, 1.0);' +
    ' col += edge * mask * vec3(0.10, 0.35, 0.34);' +     /* cyan rim light */
    ' float vig = smoothstep(1.25, 0.45, length(vUv - 0.5) * 1.6);' +
    ' col *= mix(0.72, 1.0, vig);' +
    ' o = vec4(col, 1.0); }';

  function compile(type, src) {
    var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  function program(frag) {
    var p = gl.createProgram();
    gl.attachShader(p, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(p, compile(gl.FRAGMENT_SHADER, frag));
    gl.linkProgram(p); return p;
  }
  var simProg = program(SIM), showProg = program(SHOW);
  var vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  var W = 0, H = 0, targets = [], read = 0;
  function makeTarget() {
    var tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (useFloat) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, W, H, 0, gl.RGBA, gl.HALF_FLOAT, null);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    var fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    return { tex: tex, fbo: fbo };
  }
  function seed() {
    var data = new Uint8Array(W * H * 4);
    for (var i = 0; i < W * H; i++) { data[i*4] = 255; data[i*4+3] = 255; }
    var blobs = 46;
    for (var b = 0; b < blobs; b++) {
      var cx = Math.random() * W, cy = Math.random() * H, r = 3 + Math.random() * 9;
      for (var y = Math.max(0, cy - r | 0); y < Math.min(H, cy + r); y++)
        for (var x = Math.max(0, cx - r | 0); x < Math.min(W, cx + r); x++) {
          var dx = x - cx, dy = y - cy;
          if (dx*dx + dy*dy < r*r) { var j = (y * W + x) * 4; data[j] = 128; data[j+1] = 255; }
        }
    }
    targets.forEach(function (t) {
      gl.bindTexture(gl.TEXTURE_2D, t.tex);
      if (useFloat) {
        var f = new Float32Array(W * H * 4);
        for (var i = 0; i < W * H * 4; i++) f[i] = data[i] / 255;
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, W, H, 0, gl.RGBA, gl.FLOAT, f);
      } else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    });
  }
  var brush = { x: -10, y: -10, v: 1, active: false };
  function step() {
    gl.useProgram(simProg);
    gl.viewport(0, 0, W, H);
    gl.uniform1f(gl.getUniformLocation(simProg, 'uF'), preset.f);
    gl.uniform1f(gl.getUniformLocation(simProg, 'uK'), preset.k);
    gl.uniform2f(gl.getUniformLocation(simProg, 'uTexel'), 1 / W, 1 / H);
    gl.uniform2f(gl.getUniformLocation(simProg, 'uBrush'), brush.x, brush.y);
    gl.uniform1f(gl.getUniformLocation(simProg, 'uBrushR'), brush.active ? 0.035 : 0.0);
    gl.uniform1f(gl.getUniformLocation(simProg, 'uBrushV'), brush.v);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, targets[read].tex);
    gl.uniform1i(gl.getUniformLocation(simProg, 'uState'), 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, targets[1 - read].fbo);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    read = 1 - read;
    brush.active = false;
  }
  function show() {
    gl.useProgram(showProg);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, targets[read].tex);
    gl.uniform1i(gl.getUniformLocation(showProg, 'uState'), 0);
    gl.uniform2f(gl.getUniformLocation(showProg, 'uTexel'), 1 / W, 1 / H);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
    var scale = window.innerWidth < 768 ? 0.5 : 0.66;
    W = Math.max(256, Math.min(768, Math.round(canvas.clientWidth * scale)));
    H = Math.max(160, Math.min(512, Math.round(canvas.clientHeight * scale)));
    targets = [makeTarget(), makeTarget()]; read = 0;
    seed();
    for (var i = 0; i < 900; i++) step(); /* pre-roll: never open empty */
    show();
  }
  var stepsPerFrame = window.innerWidth < 768 ? 6 : 12;
  var running = true, raf = 0;
  function frame() {
    if (!running) return;
    for (var i = 0; i < stepsPerFrame; i++) step();
    show();
    raf = requestAnimationFrame(frame);
  }
  resize();
  if (!reduced) frame(); /* reduced motion: one pre-grown static frame */

  canvas.addEventListener('pointermove', function (e) {
    if (reduced) return;
    var r = canvas.getBoundingClientRect();
    brush.x = (e.clientX - r.left) / r.width;
    brush.y = 1 - (e.clientY - r.top) / r.height;
    brush.v = e.shiftKey ? 0 : 1;
    brush.active = true;
  });
  document.querySelectorAll('[data-preset]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('[data-preset]').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
      btn.setAttribute('aria-pressed', 'true');
      preset = PRESETS[btn.dataset.preset];
      seed();
      for (var i = 0; i < 900; i++) step();
      show();
    });
  });
  new IntersectionObserver(function (es) {
    var vis = es[0].isIntersecting;
    if (vis && !running && !reduced) { running = true; frame(); }
    if (!vis) { running = false; cancelAnimationFrame(raf); }
  }).observe(canvas);
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(resize, 250); });
})();
</script>
```

Palette is yours: edit the ramp stops in the SHOW shader to brand
colours — pattern and palette are independent by design. The SHOW pass
above is the glossy version: gradient-of-v normal, diffuse + specular +
cyan rim, so branches read as wet coral on the teal void instead of a
flat heat map. Keep specular masked to the coral (smoothstep on v) or
the void sparkles.

### Scroll-chapter morph (full-site version)

Fixed canvas behind the whole page; each chapter declares a preset and
the chemistry lerps to it — same organism, new regime, no reseed, no cut.
Preset buttons become lab controls that set the same target.

```js
var cur = { f: PRESETS.coral.f, k: PRESETS.coral.k }, target = PRESETS.coral;
// in frame(): exponential approach, ~2.5s settle
var a = 1 - Math.exp(-dt * 1.6);
cur.f += (target.f - cur.f) * a;
cur.k += (target.k - cur.k) * a;
// step() reads cur.f/cur.k instead of a fixed preset
new IntersectionObserver(function (es) {
  es.forEach(function (e) {
    if (e.isIntersecting) target = PRESETS[e.target.dataset.preset];
  });
}, { threshold: 0.55 }).observe(/* each section[data-chapter] */);
```

Chapter order that morphs cleanly: coral → mitosis → worms → spots
(adjacent regimes; jumping coral → chaos can go extinct mid-morph).
Show a mono chapter indicator + live f/k readout — the numbers changing
is the tell that scroll is driving chemistry, not a video. Reduced
motion: chapters set f/k instantly + 600 steps + one static frame.
Full worked page: pack demo `demo-reaction-diffusion.html` (fictional
"Saltwork" biomaterials lab, editorial serif/mono, stats, footer).

## Mobile / touch

- Sim resolution and steps drop (recipe: 0.5 scale, 6 steps); pattern cells
  grow larger, which reads fine.
- `touch-action: pan-y` — vertical scroll always wins; seeding happens on
  pointermove/drag inside the hero, never blocks the page.
- Fixed chrome must stack, not collide, on phones: chapter indicator and
  hint hide under 640px, the f/k readout sits above the lab-control pills
  (which span the full width), and sections get extra bottom padding so
  stats never slide under the controls. Ignore height-only resizes
  (mobile URL bar) or the sim reseeds and the organism restarts mid-scroll.
- HalfFloat linear filtering is not universal on old Android: state uses
  Nearest (sampling needs no linear), values clamped 0-1, RGBA8 fallback
  when float colour buffers are missing (pattern still grows, slightly
  quantised).

## Accessibility / reduced motion

- Canvas `aria-hidden="true"`; headline, copy and preset buttons are real
  DOM above a scrim. Never encode information in the pattern.
- `prefers-reduced-motion`: run seed + pre-roll once, paint one pre-grown
  static frame, no loop, no pointer seeding. Preset buttons still work
  (instant grown frame swap).
- Growth is slow by construction (no flashing), but avoid chaos preset /
  high-contrast ramps behind text.
- Preset buttons are real buttons with `aria-pressed`; visible focus ring.

## Performance

- Cost = sim pixels x steps/frame x 9 taps. 512x288x12 is trivial on
  desktop, fine on mid phones.
- Pause off-screen (IntersectionObserver) and on hidden tab (rAF stops);
  display DPR capped 1.75.
- Adaptive guard for weak devices: if frame time stays above ~24ms, halve
  steps first, then sim resolution — pattern survives both.
- Pre-roll 900 steps is a one-off ~50-150ms; do it before reveal or fade
  the canvas in over 1-2s while it grows.

## Do / Don't

- Do seed generously and pre-roll — an empty first paint reads as broken.
- Do keep presets curated; do rebrand via palette ramp only.
- Do let pointer seed (and Shift-erase) — growth continuing after touch
  is the signature.
- Don't expose f/k sliders to visitors; extinction is the likely result.
- Don't mix diffusion scalings (1.0/0.5 with 0.21/0.105 presets).
- Don't run it as ambient wallpaper on every section; one living hero.

## Combination notes

Counts as the page's one heavy effect when fullscreen + interactive.
As a quiet low-step background (spots, 4-6 steps, low contrast) it can
pair with light micro-interactions. Router: *ink stirred by cursor =
fluid-sim - blobs merge = metaball-lava - pattern grows itself =
reaction-diffusion.* Never stack with another pointer-chasing hero.

## What changed / spotted-source note

Spotted as a template category in prompt-library previews; no prompt,
code or preset values copied from any library — parameters are the
canonical Sims-lineage values from public references above, synthesis
(seed count, brush radius, ramp stops, pre-roll length) chosen for hero
use and labelled as recipe defaults, not library specs.
