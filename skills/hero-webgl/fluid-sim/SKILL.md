---
name: fluid-sim
description: "Build a fluid simulation hero \u2014 a real-time GPU fluid solver (stable fluids) runs over the hero media and the cursor stirs it, injecting velocity and dye so the image underneath bends and ripples like water or ink. Use for ONE premium hero moment (travel, hospitality, creative brands) on desktop-class hardware with a full fallback ladder. Heavy WebGL \u2014 never over forms, pricing or reading content, never a second heavy effect on the same page, and never create the WebGL context at all under prefers-reduced-motion. Cursor trail mode (pack #8) runs the same solver as a transparent dye-only overlay above the page with faster dissipation. Ink-sky night preset (pack #10) tunes the hero mode for a night-sky substrate: longer-lived ink, slower celestial drift, idle autonomous splats and a star-luminance dye mask."
---

# Fluid Sim

A real fluid solver — not a CSS trick — running live over the hero. The fluid lives in GPU textures; every frame the solver advects velocity and dye, enforces incompressibility with a pressure solve, and adds vorticity so the flow curls like liquid instead of smearing like smoke. The cursor is a stirrer: each pointer move injects a Gaussian splat of force (and usually a little dye), and the resulting flow field is shown two ways at once — faint coloured ink advected through the scene, and the flow used as a distortion field that bends the hero photo or video underneath, like dragging a finger through water.

This skill is one effect only. For a full page, combine it with at most 3–4 other effects from the packs (one hero effect maximum) — and because this *is* a heavy hero effect, everything else on the page must be light and quiet.

## When to use

- A single hero whose whole job is atmosphere: a destination, a hotel, a perfume, a creative studio's first five seconds of "this site is alive".
- A dark, image-led hero where the media can carry faint ink and visible refraction without losing its subject.
- Desktop-first showcase pages where a static poster fallback on weaker hardware is acceptable.

## When NOT to use

- Over forms, pricing, dashboards, article text, or anything the visitor must read or complete — a churning background taxes attention and GPU for the whole session.
- As a full-page fixed background behind a long page. Scope it to the hero section and pause it off-screen.
- On a page that already has a heavy effect (Liquid Metal, Image Sequence on Scroll, Scroll-Driven 3D). One heavy effect per page.
- When the hero must be pixel-perfect brand photography — the distortion field will bend it.
- Under `prefers-reduced-motion`, on no-WebGL devices, or where half-float linear filtering is unsupported without the step-down ladder (see Mobile) — show the poster instead.

## Reference examples (researched 2026-12-10)

- **GetLayers — Altitude** (the reel's reference): https://getlayers.ai/layer/altitude — opened 2026-12-10. Honesty note: the live WebGL canvas does not render in a text fetch, so the solver could not be inspected; only the page's own copy is verified. That copy describes **a still mountain-night photograph** — "warm and cool ink swirls through the dark and bends the starlit sky" — i.e. ink dye *plus* a distortion field over a still, in a Hospitality/Travel template. **No parameters are published on the page**; every number in this skill comes from the canonical implementations below.
- **PavelDoGreat — WebGL-Fluid-Simulation** (Pavel Dobryakov, MIT — the canonical browser solver; almost every "fluid cursor" site is this solver or a port): https://github.com/PavelDoGreat/WebGL-Fluid-Simulation · ports confirming the same config: https://npm.io/package/webgl-fluid · tuning breakdown: https://rationalgo.ai/resources/app-builder/ui-and-motion/webgl-fluid-simulation-effect-with-ai
- **Codrops — Mouse Flowmap Deformation with OGL** (the cheap imitation model many production heroes actually run — no Navier–Stokes, a decaying flowmap texture warping the media): https://tympanus.net/codrops/2019/09/25/mouse-flowmap-deformation-with-ogl/
- **Codrops — Atelier UI: Fluid Distortion** (the full solver packaged as a distortion-only post layer — at intensity 0 it adds no colour and only bends what's under it; the closest documented analogue to Altitude): https://tympanus.net/codrops/2026/10/21/atelier-ui-webgl-dom/

## Design tokens

Full solver — Pavel defaults, tuned for websites (this is the recipe below):

| Token | Value | Notes |
|---|---|---|
| Sim resolution | **128** (64 on weak mobile) | Velocity/pressure grid. |
| Dye resolution | **1024** desktop / **512** mobile | Ink sharpness. Mobile step-down is Pavel's own code. |
| Density dissipation | **3** (subtle trail, fades ≈1.6s) | Demo default 1 = ink lingers ≈4.6s. Lower = longer-lived ink. |
| Velocity dissipation | **0.5–1** | Demo 0.2 leaves ≈37% velocity after 5s. Higher = calmer water. |
| Pressure | **0.8**, **20** Jacobi iterations | Incompressibility quality — the "water" feel. (One CodePen port runs 10, softer.) |
| Curl (vorticity) | **10–15** subtle / 30 demo-turbulent | Puts back the swirl detail advection smears out. Without it you get smoke, not liquid. |
| Splat radius | **0.1–0.2** | Demo 0.25. The stirrer's brush size. |
| Splat force | **3000–4000** | Demo 6000. Pointer delta → force multiplier. |
| Dye colour | `COLORFUL` **off**; one brand colour at low strength (~0.15), or **two hues** (warm + cool) for the Altitude look | Demo rainbow cycling ~10 hues/sec is never shipped. |
| Bloom / sunrays | **Off** for website heroes | First passes to cut for performance; first thing that dates the look. |
| Frame delta cap | **dt ≤ 0.016666s** | Solver stability. |
| Input | `pointermove` on window = stir; click/tap = burst splats | Canvas itself is `pointer-events: none`. |
| Composite | Media in DOM/canvas below; dye shown faint + velocity field offsets the media's UV lookup | Both output modes at low strength is the hero pattern. |

Flowmap imitation (when distortion is all you need): FBO **128px** (512 in one variant), stamp `falloff` **0.3**, `dissipation` **0.98** (0.9 = faster fade), media shader `uv += flow.xy * 0.05`, mouse smoothing spring 0.02 / friction 0.85. ~10× cheaper; swirls don't curl back on themselves, but over a photo it is nearly indistinguishable for short interactions.

## Build recipe

The recipe is a compact stable-fluids solver (advect → curl → vorticity → divergence → pressure → gradient-subtract), with the hero image composited in the display pass: the image is sampled with its UV offset by the velocity field (distortion mode), and dye is added over it (ink mode). DOM headline and CTA sit above the canvas. If all you need is the bend, stop after the notes and use the flowmap variant instead.

```html
<section class="fluid-hero">
  <img class="fluid-poster" src="https://picsum.photos/seed/altitude-night/1600/1000" alt="" aria-hidden="true">
  <canvas id="fluid-canvas" aria-hidden="true"></canvas>
  <div class="fluid-copy">
    <h1>Past the end of the road</h1>
    <p>Stays where the night is still dark.</p>
    <a class="fluid-cta" href="#book">Book a stay</a>
  </div>
</section>
```

```css
.fluid-hero { position: relative; min-height: 100svh; overflow: hidden; background: #070b16; }
.fluid-poster { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
#fluid-canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; pointer-events: none; }
.fluid-copy { position: relative; z-index: 1; max-width: 1100px; margin: 0 auto; padding: 18svh 24px 0; color: #f4f2ed; pointer-events: none; }
.fluid-copy h1 { font: 600 clamp(44px, 8vw, 104px)/1.02 "Space Grotesk", sans-serif; margin: 0 0 16px; }
.fluid-copy p { font: 400 18px/1.5 "Inter", sans-serif; max-width: 46ch; }
.fluid-cta { pointer-events: auto; display: inline-block; margin-top: 28px; padding: 14px 26px; border-radius: 999px; background: #f4f2ed; color: #0a0a0a; text-decoration: none; font: 500 16px/1 "Inter", sans-serif; }
.fluid-cta:focus-visible { outline: 2px solid #d4ff3f; outline-offset: 3px; }
```

```js
// FLUID SIM — compact stable-fluids solver over a hero image.
// Gates first: reduced motion or no WebGL support = poster only, no context created.
const canvas = document.getElementById('fluid-canvas');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const IMG_SRC = 'https://picsum.photos/seed/altitude-night/1600/1000'; // replace with the real hero image

const CONFIG = {
  SIM_RESOLUTION: 128,
  DYE_RESOLUTION: window.matchMedia('(pointer: coarse)').matches ? 512 : 1024,
  DENSITY_DISSIPATION: 3,
  VELOCITY_DISSIPATION: 0.8,
  PRESSURE: 0.8,
  PRESSURE_ITERATIONS: 20,
  CURL: 12,
  SPLAT_RADIUS: 0.15,
  SPLAT_FORCE: 3500,
  DISTORTION: 0.0035 // velocity -> UV offset strength in the display pass
};

let gl, ext;
function getWebGLContext(c) {
  const params = { alpha: false, depth: false, stencil: false, antialias: false, preserveDrawingBuffer: false };
  gl = c.getContext('webgl2', params);
  const isWebGL2 = !!gl;
  if (!isWebGL2) gl = c.getContext('webgl', params) || c.getContext('experimental-webgl', params);
  if (!gl) return null;
  let halfFloat, supportLinearFiltering;
  if (isWebGL2) {
    gl.getExtension('EXT_color_buffer_float');
    supportLinearFiltering = gl.getExtension('OES_texture_float_linear');
  } else {
    halfFloat = gl.getExtension('OES_texture_half_float');
    supportLinearFiltering = gl.getExtension('OES_texture_half_float_linear');
  }
  gl.clearColor(0, 0, 0, 1);
  const halfFloatTexType = isWebGL2 ? gl.HALF_FLOAT : (halfFloat && halfFloat.HALF_FLOAT_OES);
  let formatRGBA, formatRG, formatR;
  if (isWebGL2) {
    formatRGBA = getSupportedFormat(gl, gl.RGBA16F, gl.RGBA, halfFloatTexType);
    formatRG = getSupportedFormat(gl, gl.RG16F, gl.RG, halfFloatTexType);
    formatR = getSupportedFormat(gl, gl.R16F, gl.RED, halfFloatTexType);
  } else {
    formatRGBA = getSupportedFormat(gl, gl.RGBA, gl.RGBA, halfFloatTexType);
    formatRG = formatRGBA; formatR = formatRGBA;
  }
  if (!formatRGBA) return null;
  return { gl, ext: { formatRGBA, formatRG, formatR, halfFloatTexType, supportLinearFiltering: !!supportLinearFiltering } };
}
function getSupportedFormat(gl, internalFormat, format, type) {
  if (!supportRenderTextureFormat(gl, internalFormat, format, type)) {
    switch (internalFormat) {
      case gl.R16F: return getSupportedFormat(gl, gl.RG16F, gl.RG, type);
      case gl.RG16F: return getSupportedFormat(gl, gl.RGBA16F, gl.RGBA, type);
      default: return null;
    }
  }
  return { internalFormat, format };
}
function supportRenderTextureFormat(gl, internalFormat, format, type) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, 4, 4, 0, format, type, null);
  const fbo = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  return gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
}

// Create the context BEFORE compiling any program. No context (or reduced motion) = stop here, poster stays.
const ctx = reduced ? null : getWebGLContext(canvas);
if (ctx) {
ext = ctx.ext;

function compileShader(type, source, keywords) {
  let src = source;
  if (keywords) src = keywords.map((k) => '#define ' + k + '\n').join('') + src;
  const shader = gl.createShader(type);
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(shader));
  return shader;
}
function createProgram(vs, fs) {
  const program = gl.createProgram();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(program));
  const uniforms = {};
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < count; i++) uniforms[gl.getActiveUniform(program, i).name] = gl.getUniformLocation(program, gl.getActiveUniform(program, i).name);
  return { program, uniforms };
}
function blit(target) {
  if (target == null) {
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  } else {
    gl.viewport(0, 0, target.width, target.height);
    gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
  }
  gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
}

const baseVertex = compileShader(gl.VERTEX_SHADER, `
  precision highp float;
  attribute vec2 aPosition;
  varying vec2 vUv; varying vec2 vL; varying vec2 vR; varying vec2 vT; varying vec2 vB;
  uniform vec2 texelSize;
  void main () {
    vUv = aPosition * 0.5 + 0.5;
    vL = vUv - vec2(texelSize.x, 0.0); vR = vUv + vec2(texelSize.x, 0.0);
    vT = vUv + vec2(0.0, texelSize.y); vB = vUv - vec2(0.0, texelSize.y);
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }`);

const copyProgram = createProgram(baseVertex, compileShader(gl.FRAGMENT_SHADER, `
  precision mediump float; precision mediump sampler2D;
  varying highp vec2 vUv; uniform sampler2D uTexture;
  void main () { gl_FragColor = texture2D(uTexture, vUv); }`));

const splatProgram = createProgram(baseVertex, compileShader(gl.FRAGMENT_SHADER, `
  precision highp float; precision highp sampler2D;
  varying vec2 vUv; uniform sampler2D uTarget; uniform float aspectRatio;
  uniform vec3 color; uniform vec2 point; uniform float radius;
  void main () {
    vec2 p = vUv - point; p.x *= aspectRatio;
    vec3 base = texture2D(uTarget, vUv).xyz;
    vec3 splat = exp(-dot(p, p) / radius) * color;
    gl_FragColor = vec4(base + splat, 1.0);
  }`));

const advectionProgram = createProgram(baseVertex, compileShader(gl.FRAGMENT_SHADER, `
  precision highp float; precision highp sampler2D;
  varying vec2 vUv; uniform sampler2D uVelocity; uniform sampler2D uSource;
  uniform vec2 texelSize; uniform vec2 dyeTexelSize; uniform float dt; uniform float dissipation;
  vec4 bilerp (sampler2D sam, vec2 uv, vec2 tsize) {
    vec2 st = uv / tsize - 0.5;
    vec2 iuv = floor(st); vec2 fuv = fract(st);
    vec4 a = texture2D(sam, (iuv + vec2(0.5, 0.5)) * tsize);
    vec4 b = texture2D(sam, (iuv + vec2(1.5, 0.5)) * tsize);
    vec4 c = texture2D(sam, (iuv + vec2(0.5, 1.5)) * tsize);
    vec4 d = texture2D(sam, (iuv + vec2(1.5, 1.5)) * tsize);
    return mix(mix(a, b, fuv.x), mix(c, d, fuv.x), fuv.y);
  }
  void main () {
    #ifdef MANUAL_FILTERING
      vec2 coord = vUv - dt * bilerp(uVelocity, vUv, texelSize).xy * texelSize;
      vec4 result = bilerp(uSource, coord, dyeTexelSize);
    #else
      vec2 coord = vUv - dt * texture2D(uVelocity, vUv).xy * texelSize;
      vec4 result = texture2D(uSource, coord);
    #endif
    float decay = 1.0 + dissipation * dt;
    gl_FragColor = result / decay;
  }`, ext.supportLinearFiltering ? null : ['MANUAL_FILTERING']));

const divergenceProgram = createProgram(baseVertex, compileShader(gl.FRAGMENT_SHADER, `
  precision mediump float; precision mediump sampler2D;
  varying highp vec2 vUv; varying highp vec2 vL; varying highp vec2 vR; varying highp vec2 vT; varying highp vec2 vB;
  uniform sampler2D uVelocity;
  void main () {
    float L = texture2D(uVelocity, vL).x; float R = texture2D(uVelocity, vR).x;
    float B = texture2D(uVelocity, vB).y; float T = texture2D(uVelocity, vT).y;
    vec2 C = texture2D(uVelocity, vUv).xy;
    if (vL.x < 0.0) { L = -C.x; } if (vR.x > 1.0) { R = -C.x; }
    if (vB.y < 0.0) { B = -C.y; } if (vT.y > 1.0) { T = -C.y; }
    float div = 0.5 * (R - L + T - B);
    gl_FragColor = vec4(div, 0.0, 0.0, 1.0);
  }`));

const curlProgram = createProgram(baseVertex, compileShader(gl.FRAGMENT_SHADER, `
  precision mediump float; precision mediump sampler2D;
  varying highp vec2 vUv; varying highp vec2 vL; varying highp vec2 vR; varying highp vec2 vT; varying highp vec2 vB;
  uniform sampler2D uVelocity;
  void main () {
    float L = texture2D(uVelocity, vL).y; float R = texture2D(uVelocity, vR).y;
    float B = texture2D(uVelocity, vB).x; float T = texture2D(uVelocity, vT).x;
    float vorticity = R - L - (T - B);
    gl_FragColor = vec4(0.5 * vorticity, 0.0, 0.0, 1.0);
  }`));

const vorticityProgram = createProgram(baseVertex, compileShader(gl.FRAGMENT_SHADER, `
  precision highp float; precision highp sampler2D;
  varying vec2 vUv; varying vec2 vL; varying vec2 vR; varying vec2 vT; varying vec2 vB;
  uniform sampler2D uVelocity; uniform sampler2D uCurl; uniform float curl; uniform float dt;
  void main () {
    float L = texture2D(uCurl, vL).x; float R = texture2D(uCurl, vR).x;
    float B = texture2D(uCurl, vB).x; float T = texture2D(uCurl, vT).x;
    float C = texture2D(uCurl, vUv).x;
    vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
    force /= length(force) + 0.0001;
    force *= curl * C;
    force.y *= -1.0;
    vec2 velocity = texture2D(uVelocity, vUv).xy;
    velocity += force * dt;
    velocity = min(max(velocity, -1000.0), 1000.0);
    gl_FragColor = vec4(velocity, 0.0, 1.0);
  }`));

const pressureProgram = createProgram(baseVertex, compileShader(gl.FRAGMENT_SHADER, `
  precision mediump float; precision mediump sampler2D;
  varying highp vec2 vUv; varying highp vec2 vL; varying highp vec2 vR; varying highp vec2 vT; varying highp vec2 vB;
  uniform sampler2D uPressure; uniform sampler2D uDivergence;
  void main () {
    float L = texture2D(uPressure, vL).x; float R = texture2D(uPressure, vR).x;
    float B = texture2D(uPressure, vB).x; float T = texture2D(uPressure, vT).x;
    float divergence = texture2D(uDivergence, vUv).x;
    float pressure = (L + R + B + T - divergence) * 0.25;
    gl_FragColor = vec4(pressure, 0.0, 0.0, 1.0);
  }`));

const clearProgram = createProgram(baseVertex, compileShader(gl.FRAGMENT_SHADER, `
  precision mediump float; precision mediump sampler2D;
  varying highp vec2 vUv; uniform sampler2D uTexture; uniform float value;
  void main () { gl_FragColor = value * texture2D(uTexture, vUv); }`));

const gradientSubtractProgram = createProgram(baseVertex, compileShader(gl.FRAGMENT_SHADER, `
  precision mediump float; precision mediump sampler2D;
  varying highp vec2 vUv; varying highp vec2 vL; varying highp vec2 vR; varying highp vec2 vT; varying highp vec2 vB;
  uniform sampler2D uPressure; uniform sampler2D uVelocity;
  void main () {
    float L = texture2D(uPressure, vL).x; float R = texture2D(uPressure, vR).x;
    float B = texture2D(uPressure, vB).x; float T = texture2D(uPressure, vT).x;
    vec2 velocity = texture2D(uVelocity, vUv).xy;
    velocity.xy -= vec2(R - L, T - B);
    gl_FragColor = vec4(velocity, 0.0, 1.0);
  }`));

const displayProgram = createProgram(baseVertex, compileShader(gl.FRAGMENT_SHADER, `
  precision highp float; precision highp sampler2D;
  varying vec2 vUv; uniform sampler2D uTexture; uniform sampler2D uDye; uniform sampler2D uVelocity;
  uniform vec2 texelSize; uniform float distortion;
  void main () {
    vec2 vel = texture2D(uVelocity, vUv).xy;
    vec3 base = texture2D(uTexture, vUv - vel * distortion).rgb;
    vec3 dye = texture2D(uDye, vUv).rgb;
    gl_FragColor = vec4(base + dye, 1.0);
  }`));

function createFBO(w, h, internalFormat, format, type, param) {
  gl.activeTexture(gl.TEXTURE0);
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, param);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, param);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, w, h, 0, format, type, null);
  const fbo = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
  gl.viewport(0, 0, w, h);
  gl.clear(gl.COLOR_BUFFER_BIT);
  return { texture, fbo, width: w, height: h, texelSizeX: 1 / w, texelSizeY: 1 / h,
    attach(id) { gl.activeTexture(gl.TEXTURE0 + id); gl.bindTexture(gl.TEXTURE_2D, texture); return id; } };
}
function createDoubleFBO(w, h, internalFormat, format, type, param) {
  let fbo1 = createFBO(w, h, internalFormat, format, type, param);
  let fbo2 = createFBO(w, h, internalFormat, format, type, param);
  return { width: w, height: h, texelSizeX: fbo1.texelSizeX, texelSizeY: fbo1.texelSizeY,
    get read() { return fbo1; }, set read(v) { fbo1 = v; },
    get write() { return fbo2; }, set write(v) { fbo2 = v; },
    swap() { const t = fbo1; fbo1 = fbo2; fbo2 = t; } };
}
function getResolution(resolution) {
  let aspectRatio = gl.drawingBufferWidth / gl.drawingBufferHeight;
  if (aspectRatio < 1) aspectRatio = 1 / aspectRatio;
  const min = Math.round(resolution), max = Math.round(resolution * aspectRatio);
  return gl.drawingBufferWidth > gl.drawingBufferHeight ? { width: max, height: min } : { width: min, height: max };
}

let dye, velocity, divergence, curl, pressure, heroTexture;
function initFramebuffers() {
  const simRes = getResolution(CONFIG.SIM_RESOLUTION);
  const dyeRes = getResolution(CONFIG.DYE_RESOLUTION);
  const texType = ext.halfFloatTexType;
  const rgba = ext.formatRGBA, rg = ext.formatRG, r = ext.formatR;
  const filtering = ext.supportLinearFiltering ? gl.LINEAR : gl.NEAREST;
  gl.disable(gl.BLEND);
  dye = createDoubleFBO(dyeRes.width, dyeRes.height, rgba.internalFormat, rgba.format, texType, filtering);
  velocity = createDoubleFBO(simRes.width, simRes.height, rg.internalFormat, rg.format, texType, filtering);
  divergence = createFBO(simRes.width, simRes.height, r.internalFormat, r.format, texType, gl.NEAREST);
  curl = createFBO(simRes.width, simRes.height, r.internalFormat, r.format, texType, gl.NEAREST);
  pressure = createDoubleFBO(simRes.width, simRes.height, r.internalFormat, r.format, texType, gl.NEAREST);
}

const pointer = { x: 0, y: 0, dx: 0, dy: 0, moved: false, color: [0.02, 0.05, 0.08] };
const WARM = [0.30, 0.12, 0.0], COOL = [0.0, 0.10, 0.22]; // Altitude-style two-hue dye, scaled low
let warmNext = true;
function splat(x, y, dx, dy, color) {
  gl.useProgram(splatProgram.program);
  gl.uniform1i(splatProgram.uniforms.uTarget, velocity.read.attach(0));
  gl.uniform1f(splatProgram.uniforms.aspectRatio, canvas.width / canvas.height);
  gl.uniform2f(splatProgram.uniforms.point, x, y);
  gl.uniform3f(splatProgram.uniforms.color, dx, dy, 0.0);
  gl.uniform1f(splatProgram.uniforms.radius, correctRadius(CONFIG.SPLAT_RADIUS / 100));
  blit(velocity.write); velocity.swap();
  gl.uniform1i(splatProgram.uniforms.uTarget, dye.read.attach(0));
  gl.uniform3f(splatProgram.uniforms.color, color[0], color[1], color[2]);
  blit(dye.write); dye.swap();
}
function correctRadius(radius) {
  const aspectRatio = canvas.width / canvas.height;
  return aspectRatio > 1 ? radius * aspectRatio : radius;
}
function correctDeltaX(delta) {
  const aspectRatio = canvas.width / canvas.height;
  return aspectRatio < 1 ? delta * aspectRatio : delta;
}
function correctDeltaY(delta) {
  const aspectRatio = canvas.width / canvas.height;
  return aspectRatio > 1 ? delta / aspectRatio : delta;
}

function step(dt) {
  gl.disable(gl.BLEND);
  gl.useProgram(curlProgram.program);
  gl.uniform2f(curlProgram.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
  gl.uniform1i(curlProgram.uniforms.uVelocity, velocity.read.attach(0));
  blit(curl);

  gl.useProgram(vorticityProgram.program);
  gl.uniform2f(vorticityProgram.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
  gl.uniform1i(vorticityProgram.uniforms.uVelocity, velocity.read.attach(0));
  gl.uniform1i(vorticityProgram.uniforms.uCurl, curl.attach(1));
  gl.uniform1f(vorticityProgram.uniforms.curl, CONFIG.CURL);
  gl.uniform1f(vorticityProgram.uniforms.dt, dt);
  blit(velocity.write); velocity.swap();

  gl.useProgram(divergenceProgram.program);
  gl.uniform2f(divergenceProgram.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
  gl.uniform1i(divergenceProgram.uniforms.uVelocity, velocity.read.attach(0));
  blit(divergence);

  gl.useProgram(clearProgram.program);
  gl.uniform1i(clearProgram.uniforms.uTexture, pressure.read.attach(0));
  gl.uniform1f(clearProgram.uniforms.value, CONFIG.PRESSURE);
  blit(pressure.write); pressure.swap();

  gl.useProgram(pressureProgram.program);
  gl.uniform2f(pressureProgram.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
  gl.uniform1i(pressureProgram.uniforms.uDivergence, divergence.attach(0));
  for (let i = 0; i < CONFIG.PRESSURE_ITERATIONS; i++) {
    gl.uniform1i(pressureProgram.uniforms.uPressure, pressure.read.attach(1));
    blit(pressure.write); pressure.swap();
  }

  gl.useProgram(gradientSubtractProgram.program);
  gl.uniform2f(gradientSubtractProgram.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
  gl.uniform1i(gradientSubtractProgram.uniforms.uPressure, pressure.read.attach(0));
  gl.uniform1i(gradientSubtractProgram.uniforms.uVelocity, velocity.read.attach(1));
  blit(velocity.write); velocity.swap();

  gl.useProgram(advectionProgram.program);
  gl.uniform2f(advectionProgram.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
  if (!ext.supportLinearFiltering) gl.uniform2f(advectionProgram.uniforms.dyeTexelSize, velocity.texelSizeX, velocity.texelSizeY);
  const velocityId = velocity.read.attach(0);
  gl.uniform1i(advectionProgram.uniforms.uVelocity, velocityId);
  gl.uniform1i(advectionProgram.uniforms.uSource, velocityId);
  gl.uniform1f(advectionProgram.uniforms.dt, dt);
  gl.uniform1f(advectionProgram.uniforms.dissipation, CONFIG.VELOCITY_DISSIPATION);
  blit(velocity.write); velocity.swap();

  if (!ext.supportLinearFiltering) gl.uniform2f(advectionProgram.uniforms.dyeTexelSize, dye.texelSizeX, dye.texelSizeY);
  gl.uniform1i(advectionProgram.uniforms.uVelocity, velocity.read.attach(0));
  gl.uniform1i(advectionProgram.uniforms.uSource, dye.read.attach(1));
  gl.uniform1f(advectionProgram.uniforms.dissipation, CONFIG.DENSITY_DISSIPATION);
  blit(dye.write); dye.swap();
}

function render() {
  gl.useProgram(displayProgram.program);
  gl.uniform1i(displayProgram.uniforms.uTexture, 0);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, heroTexture);
  gl.uniform1i(displayProgram.uniforms.uDye, dye.read.attach(1));
  gl.uniform1i(displayProgram.uniforms.uVelocity, velocity.read.attach(2));
  gl.uniform2f(displayProgram.uniforms.texelSize, 1 / canvas.width, 1 / canvas.height);
  gl.uniform1f(displayProgram.uniforms.distortion, CONFIG.DISTORTION);
  blit(null);
}

let lastTime = performance.now(), running = true, heroInView = true;
function frame(now) {
  if (running) requestAnimationFrame(frame);
  if (!heroInView) return;
  const dt = Math.min((now - lastTime) / 1000, 0.016666);
  lastTime = now;
  if (pointer.moved) {
    pointer.moved = false;
    splat(pointer.x, pointer.y, pointer.dx * CONFIG.SPLAT_FORCE, pointer.dy * CONFIG.SPLAT_FORCE, warmNext ? WARM : COOL);
    warmNext = !warmNext;
  }
  step(dt);
  render();
}

function resizeCanvas() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; initFramebuffers(); }
}

function start() {
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), gl.STATIC_DRAW);
  const indices = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(0);
  // NOTE: shader programs above are compiled at module level in Pavel's structure;
  // in this single-file recipe they are created after the context exists — see notes.
  resizeCanvas();
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    heroTexture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, heroTexture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    requestAnimationFrame(frame);
  };
  img.src = IMG_SRC;

  window.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width, y = 1 - (e.clientY - rect.top) / rect.height;
    if (pointer.x === 0 && pointer.y === 0) { pointer.x = x; pointer.y = y; return; }
    pointer.dx = correctDeltaX(x - pointer.x) || 0;
    pointer.dy = correctDeltaY(y - pointer.y) || 0;
    pointer.x = x; pointer.y = y;
    pointer.moved = Math.abs(pointer.dx) > 0 || Math.abs(pointer.dy) > 0;
  }, { passive: true });
  window.addEventListener('resize', resizeCanvas);
  document.addEventListener('visibilitychange', () => { running = !document.hidden; if (running) { lastTime = performance.now(); requestAnimationFrame(frame); } });
  new IntersectionObserver((entries) => { heroInView = entries[0].isIntersecting; }, { threshold: 0 }).observe(canvas);
}
start();
} // end if (ctx)
```

Notes on the recipe:

- **Ordering is load-bearing:** the context is created before any program compiles, and the solver's pass order (curl → vorticity → divergence → pressure → gradient-subtract → advect) must not be rearranged — each pass consumes the previous pass's output.
- **The poster is the fallback:** put a plain `<img>` of the hero behind/inside the hero markup and only replace it visually once the first fluid frame renders. No WebGL, no half-float support, or reduced motion ⇒ the poster simply stays. Lazy-init the solver *after* first paint so LCP (hero image + headline) never waits for shader compilation.
- **Flowmap variant (distortion only, ~10× cheaper):** skip the solver entirely. One 128px ping-pong FBO stores velocity in RG and speed in B; each frame multiply by dissipation 0.98 and stamp the pointer's velocity in a soft disc (falloff 0.3); the media shader samples `uv += flow.xy * 0.05`. Use this when the brief is "the photo bends" with no ink.
- **Initial splats:** Pavel's demo seeds a few splats so first paint already moves. For an Altitude-style still scene, seed *nothing* — the scene is still until stirred; that stillness is the invitation.
- **Bloom/sunrays:** deliberately absent. If a brief demands glowing dye, add Pavel's bloom pass back and re-budget performance — do not sneak it in.

## Mobile / touch replacement

- The solver *works* with touch drag (Pavel's demo is famous on mobile), but on a page the canvas must never block scrolling: keep `pointer-events: none` and passive listeners, splat from touch only inside a non-scrolling hero, and always let vertical scroll win.
- Mobile config step-down (Pavel's own pattern): dye resolution **512**, sim 64–128; where linear filtering of half-float textures is unsupported, drop shading-class extras and consider the flowmap variant or the poster.
- Most production heroes reduce or disable the effect on coarse pointers. That is an acceptable, honest default: poster + full content.
- `prefers-reduced-motion`: create **no WebGL context at all** (see Accessibility). The poster is the mobile/reduced-motion experience, not a degraded sim.

## Accessibility

- `prefers-reduced-motion: reduce` = **no WebGL context, no simulation, static poster.** A fluid that only moves when stirred is still continuous ambient motion once stirred; do not ship a "gentler fluid".
- The canvas is decorative: `aria-hidden="true"`, `pointer-events: none`. Headline, copy and CTA are real DOM above it — readable with the sim frozen, with JS off, and with WebGL missing. The headline must read perfectly against the *unstirred* image; test contrast in that state, because that is also the fallback state.
- Clicks and text selection pass straight through the canvas. The CTA keeps a visible `:focus-visible` ring that does not depend on the canvas.
- Never put information in the dye or the distortion — colour and bend are weather, not content.

## Performance

- Cost is per-frame full-screen shader passes: at sim 128 the pressure solve alone is 20 Jacobi iterations over the sim grid; dye at 1024 is the other big term. Budgets: sim 128 / dye 1024 desktop, sim 64–128 / dye 512 mobile, bloom and sunrays off.
- The flowmap imitation is ~10× cheaper (one small FBO update + the media shader you already run). For distortion-only heroes it is the recommended build.
- Fixed costs regardless of model: cap DPR on the composite, pause when the hero is off-screen (IntersectionObserver) and when the tab is hidden, lazy-init after first paint. A permanently running full-screen solver behind a long page is wasted battery.
- If the device can't hold frame rate, step down in this order: dye 1024→512, sim 128→64, then flowmap, then poster. Never step down by removing the fallback states.

## Do / Don't

- ✅ Do scope the canvas to the hero, keep DOM text above it, and test the frozen/poster state first.
- ✅ Do tune dye to one brand colour (or the warm/cool pair) at low strength, with `COLORFUL` off.
- ✅ Do pause off-screen and hidden, and lazy-init after first paint.
- ✅ Do choose the flowmap when the brief is distortion-only.
- ❌ Don't ship Pavel's rainbow demo defaults, bloom or sunrays on a marketing hero.
- ❌ Don't run the solver over forms, pricing or reading content, or behind a whole long page.
- ❌ Don't block scroll or clicks with the canvas, and don't create the context under reduced motion.
- ❌ Don't present reel claims as the page's facts — Altitude's own copy describes a still photo; this skill's numbers come from the canonical solver, not from GetLayers.

## Combination notes

- Pairs well with: Magnetic Button (one quiet CTA above the canvas), Text Roll on Hover in the nav, Scroll Text Reveal and Stacking Cards *below* the hero (scroll effects don't fight a pointer hero).
- Clashes with: Liquid Metal (two fluid/material heroes — pick one), Image Sequence on Scroll and Scroll-Driven 3D (second heavy WebGL effect), Image Trail (two cursor-reactive layers is the documented maximum — Dantora stacks trail *over* a hero like this; never add a third), Halftone Shader or Ripple Distortion over the same media (two distortion fields on one image).
- Page budget: this is the page's **one hero effect and one heavy effect**. Everything else stays light.

## Mode — Cursor trail (dye overlay, added 2026-12-14)

Pack #8 verdict: **variant, not a new skill** — a fluid cursor is this
skill's stable-fluids solver in a different register: a transparent fixed
overlay above the whole page, dye-only trail dissipating in ~1.5s,
`pointer-events: none` so clicks and scroll pass through, and **no
hero-media distortion**. The delta is deployment + tuning, not mechanism.

| Token | Hero mode (above) | Cursor trail mode |
|---|---|---|
| SIM / DYE resolution | 128 / 1024 | 128 (96 coarse pointer) / 1024 (512 coarse) |
| DENSITY_DISSIPATION | ~1 | 3 (≈1.6s fade) |
| VELOCITY_DISSIPATION | 0.2 | 0.5–1 |
| CURL | 30 | 10–15 |
| SPLAT_RADIUS / SPLAT_FORCE | 0.25 / 6000 | 0.1–0.2 / 3000–4000 |
| PRESSURE / ITERATIONS | 0.8 / 20 | same |
| dt cap | 0.0167s | same |

**Overlay contract.** Canvas fixed, inset 0, `aria-hidden`,
`pointer-events: none`, dye alpha kept low and palette from the brand so
text stays readable — never over forms or pricing. Touch splats on drag
only, never blocking scroll. Half-float WebGL2 required; fallback is
nothing (the page must work bare). Reduced motion: never create the
context. Pause on blur/offscreen. **One fluid context per page total.**

**Router:** fluid bends hero media = hero mode; dye trail floats over the
page = cursor trail mode; never both on one page.

## Preset — Ink-sky / night (added 2026-12-15, pack #10)

Den Kravchu's pack #10 reel re-showed this skill's own reference
composition (GetLayers Altitude: warm and cool ink swirling through a
starlit mountain-night sky). Same solver, same substrate, same gesture —
so it lands as a preset, not a new skill. What changes is tuning and two
small behaviours:

| Token | Ink-sky value | vs hero default |
|---|---|---|
| Density dissipation | 1.2–1.8 (ink lingers ~3s) | default 3 (~1.6s trail) |
| Velocity dissipation | 0.35–0.6 (slow celestial drift) | 0.5–1 |
| Curl | 14–20 (visible nebula curls) | 10–15 subtle |
| Splat radius / force | 0.18–0.25 / 2500–3500 (broad soft stir) | 0.1–0.2 / 3000–4000 |
| Dye | two hues only, warm amber + cool cyan, strength ~0.12–0.18, alternate by stroke direction/position [synthesis] | two-hue rule already applies |
| Substrate distortion | UV offset 0.02–0.04 (stars bend, horizon stays) [synthesis] | flowmap 0.05 |

**Idle autonomous splats** [synthesis]: one slow splat every 4–7s at a
random sky point, ~30% of pointer strength, so the sky breathes before
first touch. Off under reduced motion (context never created anyway),
battery-saver and `Save-Data`. **Star-luminance dye mask** [synthesis]:
mask dye by substrate luminance in the composite so bright stars punch
through the ink instead of being painted over. **Optional bloom**:
quarter-res, threshold high so only ink cores glow. Touch: `touch-action:
pan-y`, splat on move only when the drag is horizontally dominant —
never block vertical scroll. Everything else (dye 512 coarse pointer,
sim 64 weak mobile, poster fallback, pause off-screen, one heavy hero)
is the hero mode's existing ladder.

Router: ink over typography on paper → liquid-ink-reveal; autonomous
aurora shader, no solver → ambient-shader-background; cursor stirring a
night sky → this preset.

## What changed from the reel's description

The reel said the cursor "stirs a fluid solver that warps the hero video underneath". Research corrected three things (full evidence in the pack's research file `d1-fluid-sim.md`): (1) Altitude's own page copy describes a **still mountain-night photograph**, not a hero video — the skill therefore treats the substrate as an image (a video texture can be substituted, but that is not what the reference shows). (2) The page frames the fluid as **ink swirls that bend the image** — dye *and* distortion field together, which is why the recipe composites both modes instead of showing dye on black. (3) **No parameters are published by GetLayers** — every token above comes from the canonical PavelDoGreat solver and its documented website tuning, plus the Codrops flowmap model; nothing was taken from the reel's narration as fact.
- **Pack #8 update (2026-12-14) — Fluid cursor:** verdict **variant/mode** — identical solver and pass graph; transparent overlay register and trail tuning table folded in as the Cursor trail mode section above. Evidence in pack #8 research `02-fluid-cursor.md` (~/workspace/smartduke-components-pack-8/research/). SmartDuke internals not claimed; "300 components / Fable 5.2" is marketing.
- **Pack #10 update (2026-12-15) — Ink sky:** verdict **variant/preset** — the reel effect is this skill's own Altitude reference composition reappearing; night-sky token preset, idle autonomous splats, star-luminance dye mask and optional bloom folded in as the Ink-sky preset section above. Evidence in pack #10 research `02-ink-sky.md` (~/workspace/den-10-effects-pack-10/research/). GetLayers internals not claimed; synthesis values labelled.
