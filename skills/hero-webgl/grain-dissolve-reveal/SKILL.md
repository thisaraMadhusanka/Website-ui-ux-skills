---
name: grain-dissolve-reveal
description: "Build a grain dissolve reveal \u2014 a portrait atomises into fine film grain, holds, then reforms from its own dust by reversing the same threshold field. One scalar (progress) is compared against a per-cell hash threshold in a WebGL fragment shader (cell 3 device px, feather \u00b10.13, progress overshoots both ends, same seed for the reform). Use for ONE editorial hero/feature portrait (magazine, fashion, music, film) triggered by scroll-into-view or tap. Never pointer-scrubbed, never auto-looping, never more than one per page; static clean portrait under reduced motion or without WebGL."
---

# Grain Dissolve Reveal

A face (or any subject) dissolves into film grain, holds as a field of dust, then reforms — the exact same grains reassembling in reverse order. The maths is one comparison: each tiny cell of the image gets a random threshold from a hash, and a single progress scalar sweeps past those thresholds. Cells switch between portrait and grain state as progress passes them; reversing progress with the same seed is the reform, for free.

This is **not** the Halftone Shader (luminance → dot radius on a rotated grid, a permanent dot-field surface the pointer scrubs) and **not** Pixelate on Move (UV quantise — the image is always wholly present, just coarse or sharp). Here the scalar is *existence*: at the midpoint the subject is gone, replaced by grain. The rest state is a clean portrait; the effect is purely the transition.

This skill is one effect only. For a full page, combine it with at most 3–4 other effects from the pack (one hero effect maximum) — and this one spends the page's heavy WebGL moment.

## When to use

- One editorial hero or feature portrait: magazine/fashion/music/film-adjacent brands, a founder or artist portrait, an album or issue cover.
- A watched moment with a legible arc: clean portrait → first specks → full grain (hold) → reform → clean portrait, with a caption or headline arriving after the reform. The reel's "wait for this one" is the register.
- A two-portrait handover (face → grain → different face) where the grain midpoint is a designed frame, not a gap.

## When NOT to use

- More than one per page, or in the same viewport as Halftone Shader or Pixelate on Move — three image-as-particles treatments cancel each other out.
- Pointer-scrubbed: scrubbing progress with the cursor turns it into a fiddlier effect and collides with the pointer-driven skills. Timed arc only.
- Auto-looping forever. Play once on scroll-into-view, or on tap/replay, then rest as a clean portrait.
- Content that must be read *during* the effect, product shots that must stay recognisable, or anywhere the midpoint grain field would read as a broken image rather than film grain.
- Full-colour portraits dissolving into coloured static — that reads as a broken signal. Monochrome/duotone subject, neutral silver grain.

## Reference examples (researched 2026-12-11)

Source reel: SmartDuke Technologies (@smartduketech), "10 website effects that don't feel like AI slop" — the "Alloy" grain dissolve. The demo is not directly linked (funnel to smartduke.studio templates), so nothing here claims the reel's internals; parameters come from these opened equivalents:

- **Alexander Smith — "Halftone" lab entry** (the grain dissolve itself, despite the title — no dots, no luminance, no radius): https://www.alexandersmith.dev/lab/halftone — cell 3 device px, feather ±0.13, random hash threshold (ordered Bayer "reads as printing", random "reads as a dissolve"), and the verified endpoint flaw this skill's overshoot fixes.
- **Alexander Smith — "Dissolve" lab entry** (organic-front variant): https://www.alexandersmith.dev/lab/dissolve — fbm warp 0.36, front sweeping −0.35 → 1.35, screen-blended grain at 0.022, sin-free hash, 75%-resolution rendering.
- **Codrops — Shader Based Reveal with React Three Fiber & GLSL** (editorial image-reveal framing, reversible 1.5s `easeInOut` progress): https://tympanus.net/codrops/2024/12/02/how-to-code-a-shader-based-reveal-effect-with-react-three-fiber-glsl/
- **Adam Bagus — Image Dissolve Scroll Animation** (scroll trigger at "top 80%", DOM `<img>` under a pointer-events-none canvas — the structure copied below): https://www.adambagusm.com/gsap-tutorials/image-dissolve.html
- **Codrops — Dissolve Effect with Shaders and Particles in Three.js** (edge-band maths; the particle/bloom apparatus is overkill here): https://tympanus.net/codrops/2025/02/17/implementing-a-dissolve-effect-with-shaders-and-particles-in-three-js/

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Threshold field | `hash(floor(gl_FragCoord.xy / cell))`, **sin-free hash** | The classic `fract(sin(dot(...)) * 43758.5453)` drew a diagonal precision seam on weak GPUs (verified). Hoskins-style hash only. |
| Grain cell | **3 device px** default; band 2–4 | 1px = per-pixel static with no structure; past ~12px the squares stop being texture and start being tiles — that is pixelate territory, fence it. Define in device px via `gl_FragCoord`. |
| Feather | **±0.13** smoothstep half-width; band 0.08–0.15 | The only softness in the effect. Below ±0.05 it aliases into stair-steps. |
| Progress sweep | **Overshoot both ends**: −(feather+warp) → 1+(feather+warp) | Sweeping exactly 0→1 leaves ~1 in 8 cells never fully arrived (verified flaw). |
| Reform | Reverse progress, **same seed/field** | Exact reassembly from its own dust — the signature. Re-seeding breaks it into two unrelated transitions. |
| Duration | **1.2–1.8s each way + 0.3–0.6s hold**, `easeInOut` / `power2.inOut` | Anchors: 1.5s Codrops reveal, 1.5s Adam Bagus autoplay. 330ms hover handovers are far too fast for a hero face. Linear progress reads mechanical; ends must linger. |
| Direction bias (optional) | Gradient term **0.2–0.35** of progress (vertical or radial) | Pure hash = uniform scatter. A gentle bias lets the eyes go last / return first. *(Synthesis from references.)* |
| Organic warp (optional) | `(fbm(uv * 4.0) − 0.5) × 0.36`; gentler **0.15–0.25** over a face | Clumps the grain organically. Noise must perturb the threshold field, or the edge stays a breathing circle. Above ~0.9 the front breaks into islands. |
| Edge glow (optional) | Band 0.04–0.18, **silver/warm-white luminance lift**, low amplitude — or none | Orange burn bands (0.04–0.06) read as game VFX. Alexander's grain dissolve ships with no edge treatment and works. |
| Overlay grain | 1px hash, screen/soft-light, **0.022** shipped; band 0.02–0.06, mid-tone weighted | Above ~0.06 reads as TV static. Peak at midpoint for A→B: `amp = base + peak × 4p(1−p)` *(synthesis)*. |
| Ground | Match page background, or deliberately frame the plate | At full dissolve what remains is grain over ground — the ground *is* the midpoint frame. |
| Trigger | Scroll-into-view once ("top 80%") / tap toggle / quiet replay control | Never pointer-scrub. Hover-replay must not be the only path. |
| DPR cap | **1.5** | Grain in device px means higher DPR makes grain finer, not sharper — no return on native 2–3×. Fbm-heavy variant: render at 75% CSS resolution, DPR ignored. |
| Texture | Portrait 1024–1600px long edge, CORS-clean, real `<img>` beneath | WebGL refuses cross-origin textures without CORS. |

## Build recipe

Structure: a real `<img>` in the DOM (the fallback and the accessible content), a WebGL canvas overlaid with `pointer-events: none`, caption/headline as DOM above both. Type never goes inside the shader. The canvas is decoration; with JS off, no WebGL, or reduced motion, the clean portrait simply remains.

```html
<figure class="grain-stage" id="grainStage">
  <img src="https://picsum.photos/seed/alloy-portrait/1200/1500" alt="Portrait" crossorigin="anonymous">
  <canvas aria-hidden="true"></canvas>
  <figcaption>ALLoy — 01 · The reform</figcaption>
</figure>
<button class="grain-replay" type="button">Replay</button>
```

```css
.grain-stage { position: relative; margin: 0; aspect-ratio: 4 / 5; background: #101010; overflow: hidden; }
.grain-stage img, .grain-stage canvas {
  position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block;
}
.grain-stage canvas { pointer-events: none; opacity: 0; } /* shown only while the arc plays */
.grain-stage figcaption {
  position: absolute; left: 20px; bottom: 16px; color: #f2ede4;
  font: 500 12px/1.4 "Inter", sans-serif; letter-spacing: .14em; text-transform: uppercase;
}
```

```js
const stage = document.getElementById('grainStage');
const img = stage.querySelector('img');
const canvas = stage.querySelector('canvas');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

const FEATHER = 0.13, BIAS = 0.28;                 // tokens
const P_MIN = -(FEATHER + BIAS / 2), P_MAX = 1 + FEATHER + BIAS / 2; // overshoot both ends
let gl, prog, uProgress, uTime, uCell, raf = 0, playing = false;

const VERT = 'attribute vec2 p; varying vec2 vUv;' +
  'void main(){ vUv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }';
const FRAG = [
  'precision highp float;',
  'varying vec2 vUv;',
  'uniform sampler2D uTex; uniform float uProgress; uniform float uTime;',
  'uniform float uCell; uniform vec3 uGround;',
  // sin-free hash (Hoskins) — sin() hashes seam on weak GPUs
  'float hash(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031);',
  '  p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }',
  'void main(){',
  '  vec2 cell = floor(gl_FragCoord.xy / uCell);',
  '  float threshold = hash(cell) + (vUv.y - 0.5) * ' + BIAS.toFixed(2) + ';', // direction bias
  '  float mask = smoothstep(uProgress - ' + FEATHER.toFixed(2) + ',',
  '                          uProgress + ' + FEATHER.toFixed(2) + ', threshold);',
  '  vec3 portrait = texture2D(uTex, vUv).rgb;',
  '  float grain = hash(gl_FragCoord.xy + fract(uTime) * 61.7);',
  '  vec3 grainState = uGround + (grain - 0.5) * 0.35;',   // dust over ground
  '  vec3 col = mix(grainState, portrait, mask);',
  '  float p = clamp((uProgress - ' + P_MIN.toFixed(3) + ') / ' + (P_MAX - P_MIN).toFixed(3) + ', 0.0, 1.0);',
  '  float amp = 0.022 + 0.03 * 4.0 * p * (1.0 - p);',      // overlay grain peaks mid-arc
  '  col += (grain - 0.5) * amp;',
  '  gl_FragColor = vec4(col, 1.0);',
  '}'
].join('\n');

function compile(type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src); gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
  return s;
}

function initGL() {
  gl = canvas.getContext('webgl', { antialias: false });
  if (!gl) return false;
  prog = gl.createProgram();
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog); gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  uProgress = gl.getUniformLocation(prog, 'uProgress');
  uTime = gl.getUniformLocation(prog, 'uTime');
  uCell = gl.getUniformLocation(prog, 'uCell');
  gl.uniform3f(gl.getUniformLocation(prog, 'uGround'), 0.063, 0.063, 0.063); // #101010
  return true;
}

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5); // DPR cap token
  const r = stage.getBoundingClientRect();
  canvas.width = Math.round(r.width * dpr);
  canvas.height = Math.round(r.height * dpr);
  if (gl) { gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform1f(uCell, 3 * dpr); } // 3 device px
}

const easeInOut = (t) => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

// One leg of the arc. Dissolve: P_MAX -> P_MIN. Reform: P_MIN -> P_MAX, SAME field.
function leg(from, to, ms) {
  return new Promise((resolve) => {
    const t0 = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - t0) / ms);
      gl.uniform1f(uProgress, from + (to - from) * easeInOut(k));
      gl.uniform1f(uTime, now / 1000);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (k < 1) raf = requestAnimationFrame(step); else resolve();
    };
    raf = requestAnimationFrame(step);
  });
}

async function play() {
  if (playing || reduced.matches) return;      // reduced motion: static portrait, full stop
  if (!gl && !initGL()) return;                // no WebGL: the <img> simply remains
  playing = true;
  resize();
  canvas.style.opacity = '1';
  await leg(P_MAX, P_MIN, 1500);               // dissolve (1.2–1.8s band)
  await new Promise((r) => setTimeout(r, 450)); // hold at full grain (0.3–0.6s)
  await leg(P_MIN, P_MAX, 1500);               // reform — same seed, exact reassembly
  canvas.style.opacity = '0';                  // rest state: clean DOM portrait, loop stopped
  playing = false;
}

// Trigger: scroll-into-view once. Never pointer-scrub.
const io = new IntersectionObserver((entries) => {
  if (entries[0].isIntersecting) { io.disconnect(); play(); }
}, { threshold: 0.35 });
if (!reduced.matches) io.observe(stage);
document.querySelector('.grain-replay').addEventListener('click', play);
window.addEventListener('resize', () => { if (playing) resize(); });
```

Notes on the recipe:

- **Cell size is in device px.** `uCell` is fed 3 × the render scale so the grain reads as grain on Retina and as fine squares at 1×. If grain must match across displays instead, define it in CSS px — pick one and document it; never let it drift past ~12px into tiles.
- **The hash seed never changes** between dissolve and reform — that determinism is the effect. A two-image version (face → grain → different face) is two half-tweens through the fully-dissolved midpoint, or one threshold mix A→B with overlay grain peaking at p = 0.5.
- **Organic warp variant:** add `(fbm(vUv * 4.0) − 0.5) × 0.2` to the threshold for clumping (0.36 is Alexander's page-transition value; 0.15–0.25 over a face). Fbm per pixel is the expensive part — render that variant at 75% CSS resolution, DPR ignored, as he ships it.
- **Edge glow variant:** `float rim = smoothstep(0.12, 0.0, abs(threshold − uProgress)); col += rim * 0.08;` — a silver lift, never orange burn over a face.
- **Texture aspect:** the recipe assumes the texture matches the stage aspect (4:5). For mismatched aspects, cover-crop UVs in the shader (scale by aspect ratio) or pre-crop the asset; do not stretch a face.
- **Loop discipline:** rendering happens only while the arc plays. At rest the canvas hides and the DOM portrait sits still — no always-on rAF, no living grain unless deliberately refreshed at ~12–24fps and paused off-screen.

## Mobile / touch replacement

- No hover dependency: trigger on scroll-into-view (play once) and/or tap to replay. The overlay canvas is `pointer-events: none`, so scroll is never trapped.
- Keep the cell in device px (grain stays grain at 360px wide); a small face dissolves faster perceptually, so use the shorter end of the duration band (~1.2s) on phones.
- Weak devices / no WebGL: the DOM `<img>` remains — that state is built first, the shader enhances it. Never ship a blank stage waiting for a canvas.

## Accessibility

- `prefers-reduced-motion: reduce` = **static clean portrait, no dissolve, no animated grain.** Animated grain is a flicker stimulus; even at 0.022 amplitude it must not run. A still pre-grained poster frame is acceptable; a looping dissolve is not. Gate before creating the WebGL context, as the recipe does.
- The portrait, its alt text and any link are present and usable before, during and after — the canvas is `aria-hidden` decoration over real content. Never gate content behind the arc.
- Replay is a real `<button>`; hover-replay alone excludes touch and keyboard users.
- Check headline/caption contrast against the fully-dissolved grain field, not just the portrait — the midpoint is a frame real users will see.

## Performance

- The hash-field version is trivial fragment work over the portrait's box only: one hash, one smoothstep, one texture sample. The fbm-warp variant is the moderate one — cap it as noted above.
- DPR cap 1.5; there is no visual return on native 2–3× because grain is defined in device px.
- Prefer alpha/mix against ground or a second texture over `discard` — discard defeats early-out on tile-based mobile GPUs. Reserve discard for true see-through-to-page cases.
- Raw WebGL one-quad (~5KB) as written, or Three.js only if already on the page. Do not ship Three.js solely for this.
- Pause/stop everything at rest and off-screen; the arc is ~3.5s of rendering, not a permanent loop.

## Do / Don't

- ✅ Do give it one editorial moment, a hold at full grain, and a payoff after the reform (caption, headline, second portrait).
- ✅ Do overshoot progress at both ends and keep the same seed for the reform.
- ✅ Do use a monochrome/duotone subject and neutral silver grain on a ground that matches the page.
- ✅ Do keep type in DOM above the canvas, contrast-checked against the midpoint.
- ❌ Don't pointer-scrub it, auto-loop it, or put two on a page.
- ❌ Don't re-seed between dissolve and reform, sweep exactly 0→1, or use a sin-based hash.
- ❌ Don't let the cell grow past ~12px (tiles = pixelate), and don't combine with Halftone or Pixelate in the same viewport.
- ❌ Don't use orange burn edge glow over a face, or hide the real portrait behind the canvas.

## Combination notes

- Pairs well with: quiet type effects after the reform (Scroll Text Reveal, Text Scramble on one headline), Mask Reveal card grids *below* the hero section, a Magnetic Button CTA that arrives once the face is back.
- Clashes with: Halftone Shader and Pixelate on Move in the same viewport (one image-as-particles treatment per viewport), Fluid Sim or Ripple Distortion over the same image, any second WebGL hero.
- Page budget: this is the hero effect and the page's one heavy WebGL moment. Everything else on the page stays light.

## What changed from the original reel claim

The reel ("Alloy", "wait for this one") shows a face dissolving into film grain and reforming, but the demo is not linked and its internals are unverified — every number here comes from opened equivalent implementations, with synthesis labelled. Corrections baked in: the mechanism is a **threshold comparison** (`smoothstep(p−f, p+f, hash(cell))`), not a dot field and not a resolution change — despite one reference literally titling this effect "Halftone", there are no dots, no luminance and no radius; progress must **overshoot both ends** or ~1 in 8 cells never arrive; the reform is the **same field reversed**, not a second transition; duration is a watched 1.2–1.8s arc with a hold, not a 330ms hover handover; and the trigger is scroll/tap, never pointer-scrub. Full evidence in the pack's research file `08-grain-dissolve-reveal.md`.
