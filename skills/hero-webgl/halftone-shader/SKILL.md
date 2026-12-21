---
name: halftone-shader
description: "Build a halftone shader hero \u2014 a photo or video redrawn live as a grid of variable-size dots by one WebGL fragment shader, with the pointer scrubbing the field (size scrub / focus lens / push). Use for ONE editorial hero or footer moment on print-adjacent, music or \"finance with something to prove\" brands. Cell pitch 8\u201314px (never below 4px \u2014 moir\u00e9), luminance sampled at the cell centre only, pointer smoothed, DPR capped at 1.5\u20131.75, text always in DOM above the canvas, and a static dot-pattern fallback for reduced motion, weak devices and no WebGL. Point-cloud relief variant (pack #10): the portrait becomes ~41k luminance-depth points that turn toward the pointer (yaw \u00b10.18\u20130.30 rad) \u2014 flat print field is the base mode, turning face is the variant."
---

# Halftone Shader

A WebGL canvas redraws a photo (or a playing video) as a print halftone: the image is divided into a rotated grid of cells, the brightness is sampled once at each cell's centre, and each cell gets one dot whose radius is proportional to that brightness. From a distance it reads as the picture; up close — and under the cursor, which scrubs dot size or opens a crisp focus lens — it reveals its printed-dot construction. There is no timeline: the field is a continuous render, and if the source is a video, the dots inherit the video's motion for free.

This skill is one effect only. For a full page, combine it with at most 3–4 other effects from the packs (one hero effect maximum) — and this one, when used, is usually that hero effect. One WebGL canvas per page.

## When to use

- A hero texture with a secret: editorial, finance-with-something-to-prove, music, print-adjacent brands — a portrait or product shot that rewards a closer look.
- A footer moment (the production write-up below ships it as a footer) where a still image gains a living surface.
- Video heroes where the dot grid is an advantage: the grid hides compression, so a ≤720p source is usually indistinguishable from 1080p after halftoning — an actual bandwidth saving.
- Monochrome or duotone art direction: the cool, editorial register comes from withholding colour.

## When NOT to use

- Behind long reading, forms, or anything informational. The dot field is texture, not a content container.
- When the source must be recognised in fine detail (faces at small sizes, product detail shots) — above ~20px pitch the source stops being recognisable, and below that the dots still soften detail.
- On pages that already have a WebGL hero (Fluid Sim, Liquid Metal, Ripple Distortion): one canvas, one heavy effect per page.
- With live text rendered into the canvas. Never. Headlines and CTAs are DOM above the canvas, always.
- If you cannot ship the fallback ladder (static halftone → plain image). A hero that is blank without WebGL is a failed build, not an effect.

## Reference examples (researched 2026-12-10)

- **GetLayers — Stackside** (the reel's reference; the template's own catalogue description: *"A grayscale portrait dissolves into halftone dots and turns beneath your pointer — a cool, editorial hero for a finance product"*): https://getlayers.ai/layer/stackside — ⚠️ honesty notes: GetLayers layer pages expose catalogue copy only to a fetch; the live shader does not render, so Stackside's cell size, grid angle and interaction radius were **not observable**. Also, the reel describes a *video* redrawn as dots while GetLayers' own copy describes a *grayscale portrait* — the technique is identical for both (a video is just a texture that changes every frame), and this skill supports both. All parameters below come from the canonical implementations that follow.
- **Ivan Rey Tagalicud — "How I built the halftone footer"** (production write-up with full GLSL: 45° grid, cell-centre sampling, pointer smoothed with GSAP `quickTo` 0.5s `power3`, DPR cap, fallback ladder): https://ivanreytagalicud.dev/notes/halftone-footer
- **Goodhandover — Halftone & Bayer Dither Shader playground** (live controls; the focus-lens pointer pattern; documents the 4px moiré floor and the 1.75 DPR cap): https://goodhandover.co.uk/web-effects/halftone-dither-shader/
- **`<fk-shader>` web component** (ships image *or video* as a live dot field; dots default pitch 10; ink/ground as two CSS variables): https://shaders.fedekotek.design/docs
- **Ema Pop / Anam AI — "The halftone shader"** (production npm package; per-cell seed "sparkle"; why WebGL is enough): https://www.emapop.com/writing/2026/03/25/the-halftone-shader
- **The Fürst Lab — "From video to dots"** (a homepage video background replaced by a dot grid; the GPU-or-nothing performance evidence): https://www.fuerstlab.com/post/new-background/

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Renderer | **Raw WebGL, one fullscreen triangle/quad, one fragment shader (~5 KB)** | Do not ship Three.js solely for one halftone quad unless it is already on the page. A tiny component (fk-shader, 11 KB gz) is the alternative. |
| Cell pitch | **8–14px** hero band; **10px** default | Hard floor **4px** — below it the grid moirés on non-Retina screens. Above ~20px the source becomes abstract dot art, not a halftone image. |
| Grid angle | **45°** shipped default; classic band 15°–45° | Rotation keeps dots off the pixel rows and image edges. 0° is a deliberate "digital/LED" look, not a default. |
| Brightness sample | **Luminance at the cell centre only** (Rec. 601 `0.299/0.587/0.114` or Rec. 709 — pick one, stay consistent) | Centre sampling is what makes each dot a clean, uniform circle instead of a smear. |
| Dot radius | **`r = 0.5 × cell × (1 − lum)`** for dark dots on light ground; **`r = 0.5 × cell × lum`** for light dots on dark | The recipe below uses light-on-dark (Stackside's register). A contrast/gamma curve on `lum` before this step is the "contrast" control. Cap radius deliberately near where neighbours merge (~0.5·cell·√2) — merging at the darkest tones is authentic print behaviour. |
| Dot edge | **`smoothstep` anti-aliasing ~1–1.5px** (or `fwidth`-based) | Never hard `step()` edges — they shimmer, and with a video source everything always moves. |
| Pointer smoothing | **Mandatory.** GSAP `quickTo` **0.5s, `power3`** on the mouse uniform (or the equivalent exponential damp in the recipe) | Raw pointer input makes the field twitchy; the smoothed trail is what feels premium. |
| Pointer channel | One of: **size/density scrub** (the reel's Stackside pattern) · **focus lens** (crisp original inside the radius, dots outside) · **push/swell** (offset < **0.5 cell** — a dot never leaves its cell) | The recipe implements the focus lens + a gentle radius swell; all three share the same smoothed uniform. |
| Entrance | **Dissolve**: a global uniform mixes clean sample → dot rendering, 0 → 1 | This is Stackside's "dissolves into halftone dots" — the one authored transition; after it, the field is live. |
| Source texture | Image, or video (muted, loop, `playsinline`, **≤720p** usually sufficient) | Texture must be same-origin or CORS-clean, or WebGL cannot use it. |
| DPR cap | **1.5–1.75**, never native 2–3× | Ivan caps 1.5; Goodhandover caps 1.75 for 4K. |
| Colour tokens | Two variables: **ground + ink** (mono default) | Duotone/riso (map `lum` between two inks) and full-colour dots (tint from the centre sample's RGB) are variants. CMYK 4-grid is authentic print and rarely worth 4× sampling. |
| Lifecycle | Lazy chunk; mount when the section is within ~300px of the viewport; **pause the loop completely off-screen**; one canvas per page | Phone GPUs also lose precision in cheap `sin()` hash/noise — prefer sin-free hash / gradient noise, and test on a real phone early. |
| Bayer dither ≠ halftone | Bayer = per-pixel threshold against a 4×4 matrix, 1-bit speckle, no cells, no circles | Demos bundle them; keep them distinct. This skill is cells + variable-size dots only. |

## Build recipe

Structure: a hero figure holds the plain `<img>` (the fallback and the still state) with the canvas laid over it; all text is DOM siblings above both. If WebGL or motion is unavailable, the script exits and the image simply remains.

```html
<figure class="halftone-hero">
  <img class="ht-source" src="https://picsum.photos/seed/stackside/1200/1400?grayscale"
       alt="Editorial portrait" crossorigin="anonymous">
  <canvas class="ht-canvas" aria-hidden="true"></canvas>
  <figcaption class="ht-copy">
    <h1>Finance, printed honestly.</h1>
    <p>DOM text — always above the canvas, never inside it.</p>
  </figcaption>
</figure>
```

```css
.halftone-hero { position: relative; aspect-ratio: 6 / 7; overflow: hidden; background: #101010; }
.ht-source, .ht-canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.ht-source { object-fit: cover; }
.ht-copy { position: absolute; left: 24px; bottom: 24px; color: #f4f2ed; max-width: 34ch; }
/* Reduced-motion / no-JS still: a static CSS dot pattern over the image.
   The script adds .ht-live to <figure> only when the live field is running. */
.halftone-hero:not(.ht-live)::after {
  content: ""; position: absolute; inset: 0; pointer-events: none;
  background-image: radial-gradient(circle, rgba(244,242,237,.85) 1.6px, transparent 1.7px);
  background-size: 14px 14px; mix-blend-mode: overlay; opacity: .35;
}
```

```js
const fig = document.querySelector('.halftone-hero');
const img = fig.querySelector('.ht-source');
const canvas = fig.querySelector('.ht-canvas');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const weakDevice = (navigator.hardwareConcurrency || 4) < 4;

function initHalftone() {
  if (reduced || weakDevice) return; // still version (CSS pattern) stays
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
  if (!gl) return; // plain image stays — the fallback ladder's bottom rung

  const VS = `
    attribute vec2 aPos; varying vec2 vUv;
    void main(){ vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`;

  const FS = `
    precision highp float;
    varying vec2 vUv;
    uniform sampler2D uTex;
    uniform vec2 uRes;        // drawing-buffer pixels
    uniform float uCell;      // cell pitch, device px (8-14 CSS px * DPR)
    uniform float uAngle;     // grid angle, radians (45 deg default)
    uniform vec2 uMouse;      // smoothed pointer, device px, bottom-left origin
    uniform float uLens;      // focus-lens radius, device px
    uniform float uMix;       // entrance dissolve: 0 = clean image, 1 = dot field
    uniform vec3 uInk; uniform vec3 uBg;
    float lum(vec3 c){ return dot(c, vec3(0.299, 0.587, 0.114)); }
    void main(){
      vec2 px = gl_FragCoord.xy;
      float ca = cos(uAngle), sa = sin(uAngle);
      mat2 rot = mat2(ca, -sa, sa, ca);          // into grid space
      mat2 unrot = mat2(ca, sa, -sa, ca);        // back to pixel space
      vec2 g = rot * px / uCell;
      vec2 cellId = floor(g);
      vec2 centerPx = unrot * ((cellId + 0.5) * uCell);
      vec2 centerUv = centerPx / uRes;
      vec3 sampleC = texture2D(uTex, centerUv).rgb;
      float L = lum(sampleC);
      float r = 0.5 * uCell * L;                 // light dots on dark ground
      float d = length(px - centerPx);
      float dotA = 1.0 - smoothstep(r - 1.2, r, d);   // AA edge, never step()
      vec3 field = mix(uBg, uInk, dotA);
      vec3 clean = texture2D(uTex, vUv).rgb;
      // Focus lens: inside the smoothed pointer radius, show the clean source.
      float lensMix = 1.0 - smoothstep(uLens * 0.7, uLens, length(px - uMouse));
      vec3 col = mix(field, clean, lensMix);
      col = mix(clean, col, uMix);               // entrance dissolve
      gl_FragColor = vec4(col, 1.0);
    }`;

  function shader(type, src) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  const prog = gl.createProgram();
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, VS));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog); gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(aPos); gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);

  const U = {};
  ['uTex','uRes','uCell','uAngle','uMouse','uLens','uMix','uInk','uBg']
    .forEach((n) => { U[n] = gl.getUniformLocation(prog, n); });
  gl.uniform1i(U.uTex, 0);
  gl.uniform1f(U.uAngle, Math.PI / 4);            // 45 degrees
  gl.uniform3f(U.uInk, 0.957, 0.949, 0.929);      // off-white ink
  gl.uniform3f(U.uBg, 0.063, 0.063, 0.063);       // near-black ground

  const DPR = Math.min(window.devicePixelRatio || 1, 1.5); // cap 1.5-1.75
  let W = 0, H = 0;
  function resize() {
    const r = canvas.getBoundingClientRect();
    W = Math.max(1, Math.round(r.width * DPR));
    H = Math.max(1, Math.round(r.height * DPR));
    canvas.width = W; canvas.height = H;
    gl.viewport(0, 0, W, H);
    gl.uniform2f(U.uRes, W, H);
    gl.uniform1f(U.uCell, 10 * DPR);              // pitch default 10 CSS px
    gl.uniform1f(U.uLens, 140 * DPR);
  }
  resize(); window.addEventListener('resize', resize);

  // Pointer: target set raw, current smoothed every frame (quickTo 0.5s power3 equivalent).
  const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999 };
  fig.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.tx = (e.clientX - r.left) * DPR;
    mouse.ty = (r.height - (e.clientY - r.top)) * DPR; // flip to GL origin
  });
  fig.addEventListener('pointerleave', () => { mouse.tx = -9999; mouse.ty = -9999; });

  let running = false, raf = 0; const t0 = performance.now();
  function frame(now) {
    if (!running) return;
    const k = 0.09; // exponential damp ≈ GSAP quickTo 0.5s power3 trail
    mouse.x += (mouse.tx - mouse.x) * k;
    mouse.y += (mouse.ty - mouse.y) * k;
    gl.uniform2f(U.uMouse, mouse.x, mouse.y);
    gl.uniform1f(U.uMix, Math.min(1, (now - t0) / 1200)); // dissolve in over 1.2s
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    raf = requestAnimationFrame(frame);
  }
  new IntersectionObserver(([entry]) => {
    running = entry.isIntersecting;
    if (running) { fig.classList.add('ht-live'); raf = requestAnimationFrame(frame); }
    else cancelAnimationFrame(raf);
  }, { rootMargin: '300px' }).observe(fig);
}

if (img.complete && img.naturalWidth) initHalftone();
else img.addEventListener('load', initHalftone);
```

Notes on the recipe:

- **Size-scrub variant (the reel's exact channel):** instead of the lens mix, scale the radius near the pointer — e.g. multiply `r` by `1.0 + 0.6 * (1.0 - smoothstep(0.0, uLens, length(px - uMouse)))` so dots swell under the cursor. Pick one channel; stacking lens + swell + push reads as three effects.
- **Push variant:** offset `centerPx` away from the pointer by up to **0.4 cell** within the lens radius before sampling distance — never a full cell, or dots visibly leave their grid.
- **Video source:** replace the one-off `texImage2D` with the same call every frame from a muted, looping `<video>` (≤720p), and keep the `<img>` poster as the fallback/still. Everything else is unchanged — the texture is the only difference.
- **Full-colour / duotone variants:** tint each dot with the centre sample's RGB (`field = mix(uBg, sampleC, dotA)`), or map `L` between two ink colours for the riso/duotone register.
- **Entrance:** `uMix` is the dissolve Stackside's copy describes ("dissolves into halftone dots"). After ~1.2s the field is simply live; do not loop the dissolve.

## Mobile / touch replacement

- No hover on touch: the interaction becomes **touch-drag** — the lens follows the finger while it is down and dragging.
- Non-negotiable: the canvas must not trap scrolling — keep `touch-action: pan-y` behaviour (do not `preventDefault` vertical gestures); the page scroll always wins.
- On small screens keep the same pitch band (8–14 CSS px); the DPR cap does the performance work, not a coarser grid.
- Weak devices (<4 cores) never mount the live field at all: they get the still version, exactly as under reduced motion.

## Accessibility

- `prefers-reduced-motion: reduce` = **no live field.** Show a static rendering instead: the CSS dot-pattern still in the recipe, or one pre-rendered halftone frame. A *video*-sourced halftone under reduced motion shows a poster frame's halftone — never the moving field.
- The canvas is `aria-hidden`; the source image keeps its real `alt`, and all readable content is DOM text above the canvas — selectable, zoomable, translatable.
- Contrast: dot fields are mid-tone noisy by construction. Put overlaid type over a dark/quiet region of the source, or add a scrim behind the copy block — never rely on the field being calm behind a headline.
- The still version is also the loading state: build and ship it first, then enhance.

## Performance

- GPU-or-nothing: this is per-pixel maths over the full canvas every frame. In a fragment shader it is trivially 60fps; the same maths in Canvas2D per-dot JS **drops frames on anything but a fast desktop** (measured, Fürst Lab). Raw WebGL (~5 KB renderer) — not Three.js for one quad.
- DPR cap 1.5–1.75 is a hard token, not a suggestion: native 2–3× multiplies the fragment cost for zero visible gain at 10px pitch.
- Lifecycle discipline: lazy-load the shader code, mount within ~300px of the viewport, **pause the loop completely when off-screen** (the recipe's IntersectionObserver), one WebGL canvas per page, and consider pausing on sustained frame drops.
- Video textures add a per-frame upload cost on top of the shader; keep the source short, muted, looped and small — the grid hides compression.

## Do / Don't

- ✅ Do sample luminance at the cell centre only, and anti-alias every dot edge with `smoothstep`.
- ✅ Do smooth the pointer uniform — the trail is the difference between premium and twitchy.
- ✅ Do ship the fallback ladder in order: live WebGL → static halftone → plain source image.
- ✅ Do keep all text in the DOM, above the canvas, with a scrim or a quiet source region behind it.
- ❌ Don't go below 4px pitch (moiré), or above ~20px and still call it a halftone image.
- ❌ Don't render Bayer dither and call it halftone — per-pixel threshold speckle is a different effect.
- ❌ Don't use a CORS-tainted image as the texture — WebGL will refuse it and the hero breaks.
- ❌ Don't run the loop off-screen, at native Retina DPR, or as a second WebGL effect in the same viewport.

## Combination notes

- Pairs well with: Text Scramble (a decode headline over a dot-field portrait is one coherent "print + terminal" register), Scroll Text Reveal and Stacking Cards below the hero (quiet scroll effects that don't touch the canvas), Magnetic Button as the single CTA in the DOM copy layer.
- Clashes with: Fluid Sim, Ripple Distortion and Liquid Metal — all are the page's one heavy WebGL effect; pick exactly one. Also clashes with CRT Effect (two competing screen-texture systems) and with Image Trail in the same viewport (a second pointer-reactive layer over a pointer-reactive field).
- Page budget: this **is** a hero effect. Everything else on the page stays supporting.

## Variant — Point-cloud relief / turning portrait (added 2026-12-15, pack #10)

The base mode is a flat print field: dots scrub, lens and push, but the
portrait never *turns*. When the face must turn under the pointer, switch
the renderer to a point-cloud relief — same halftone register, real
depth. Canonical recipe opened: MKS Creatives image→interactive particles
in three.js (https://mkscreatives.com/tutorials/threejs-image-to-particles/).

**Mechanism.** Downsample the portrait to a grid (~230×180 = 41,400
points desktop; portrait crop ~180×230; phone ~120×150 ≈ 18k
[synthesis tier]) — paint at 4× then downsample with smoothing high for
averaged colour. Per point: home xy, colour, luminance
(0.299/0.587/0.114), random seed; y-flip (canvas down vs GL up). Vertex
shader lifts depth from luminance: `home.z = (L − 0.42) × uDepth`, dot
size ∝ (0.7 + 0.6L) with size attenuation, round dots via
`gl_PointCoord` corner discard + slight radial shading. One
`THREE.Points` draw call; CPU writes uniforms only; DPR cap 1.5–2.

**The turn** [synthesis]: group/camera yaw ±0.18–0.30 rad, pitch
±0.10–0.16 rad toward the smoothed pointer (lerp ~0.05/frame or exp
damping tau ~180ms). Relief only reads while turning — front-on it is
wasted, which is why the canonical recipe orbits the camera. Idle slow
sway ±0.06 rad with no pointer. Optional craft from the same source:
assemble-from-noise on load (random shell, delay = random +
centre-distance, 1.5s cubic ease-out, stateless time function);
cursor dodge via 32-sample history (40ms taps, damped-spring kernel
w0=11, zeta=0.3, no CPU per-particle physics); curl drift uCurl ≈ 0.028.

**Halftone register** [synthesis]: monochrome/duotone dot colour from a
luminance ramp + size-by-luminance instead of photo colour reads as
print; drop points below a luminance threshold so the face floats on
the ground colour.

**Honest limits.** Luminance is NOT true depth — dark hair sinks, a
bright background lifts. Needs a portrait on dark/removed background,
contrast prepped, `uDepth` tuned so nose/forehead relief reads at
±0.25 rad without going spiky. Relief breaks past ~30° of turn; a true
profile turn needs a mesh-sampled head (photo→3D model→
MeshSurfaceSampler ~66k dots + normals, cursor as light — snippet-level
reference, heavy asset pipeline, award tier only, not a drop-in recipe).

**Mobile / reduced motion.** Touch drag turns (touch-action pan-y,
horizontal drag = yaw); deviceorientation only behind an explicit
button (iOS permission + HTTPS); no hover dodge on touch. Reduced
motion: fully formed still — no assemble, drift or turn; plain portrait
fallback without WebGL; headline in DOM, canvas aria-hidden. Pause
off-screen (IntersectionObserver + visibilitychange).

**Router:** flat print dot field over photo/video → base mode; face
turns toward pointer → this variant; image-sampled particle formations
site-wide → scroll-driven-3d (cross-ref only).

## What changed from the reel's description

The reel's core claim holds — the source is redrawn live as dots and the cursor scrubs the field — but research corrected and completed it in four places. (1) **Source:** GetLayers' own Stackside copy describes a grayscale *portrait* that "turns beneath your pointer", not a video; the skill supports both textures and says so, rather than baking the reel's version in as fact. (2) **No parameters were observable from GetLayers** (catalogue copy only) — every number here (pitch 8–14px with a 4px moiré floor, 45° grid, centre sampling, `r = 0.5 × cell × lum`, DPR 1.5–1.75, pointer smoothing 0.5s) comes from shipped implementations, chiefly Ivan Rey Tagalicud's production footer and the fk-shader component. (3) The reel shows one pointer behaviour; production uses **three distinct channels** (size scrub, focus lens, push) — the skill makes you pick one. (4) The reel never mentions the parts that decide whether this ships: the static-fallback ladder, off-screen pausing, the sin-free-hash phone-GPU caveat, and the rule that text never enters the canvas.
- **Pack #10 update (2026-12-15) — Halftone face:** verdict **variant** — Den's reel portrait "breaks into halftone dots and turns under your pointer"; the dots are this skill, the turn is new. Point-cloud relief mode (luminance depth, ±0.18–0.30 rad yaw, ~41k points) folded in above; true-3D mesh route documented as award tier with the ~30° relief limit stated. Evidence in pack #10 research `03-halftone-face.md` (~/workspace/den-10-effects-pack-10/research/). Reel internals not claimed.
