---
name: motion-blur-trail
description: "Build a motion blur trail hero \u2014 a WebGL feedback shader smears video/image along the cursor path by sampling a ping-pong history buffer at uv minus a Gaussian cursor-velocity field, compositing mix(warpedHistory, fresh, 0.08\u20130.2); velocity-driven strength, heal to a clean rest frame within ~1s. The library's temporal cursor hero; counts as the one heavy WebGL hero per page; reduced motion / no WebGL = clean media, loop never mounts."
---

# Motion Blur Trail

A WebGL feedback (history-buffer) effect over hero media. Each frame the
previous output is re-sampled at `uv − velocityField(uv)`, where the field is
built from cursor velocity with Gaussian falloff, then composited with a
small amount of fresh frame. Pixels near the path drag along it; fast
movement throws a long smear, stillness heals back to a crisp frame. It
feels like long-exposure photography over a living video — the frame
remembers where the cursor went. Combine with at most 3–4 other effects;
this spends the page's one heavy-WebGL-hero budget.

Two mechanisms must not be conflated:

1. **Pure afterimage** — history decays by `damp`, no spatial offset
   (three.js AfterimagePass). Moving *content* ghosts; over a mostly-static
   video with only the cursor moving it does almost nothing.
2. **Velocity-warped feedback** (the headline) — history sampled at a
   velocity offset, fresh mix 0.08–0.2 heals continuously. The datamosh
   decoder equation: `new = warp(previous, motion) + residual`.

## When to use

- Fashion, music, film, sports, automotive heroes — anywhere motion blur is
  already the photographic language.
- A hero video/image that must also work as a plain poster: rest state is
  the untouched media.
- Pointer-caused texture over one hero; headline/CTA stay DOM above canvas.

## When NOT to use

- Stirring like water/ink with curls — fluid-sim (heavier solver).
- Drop rings on a still photo — ripple-distortion.
- Images spilling behind the cursor — image-trail. Spray/mist particles —
  cursor-mist-reveal.
- Autonomous or scroll-driven full-frame smearing; onset must be
  pointer-caused and stoppable by stopping.
- Text inside the smeared layer that must stay readable.

## Reference examples

- Kinetic — Velocity Afterimage Pass: ping-pong half-float targets,
  `maxDamp 0.9` (>0.95 smudges), `cutoff 0.06` alpha floor, full strength
  ≈0.8 container heights/s, HalfFloat + NearestFilter, resize clears history.
  https://kinetic-seven-taupe.vercel.app/c/velocity-afterimage-pass — *opened.*
- Codrops — Real-Time Datamosh with Three.js: sample own previous output at
  a motion offset, `mix(dragged, scene, 0.12)` fresh clean-up.
  https://readpipe.org/posts/523874f0-4356-4e65-afe3-87ca162cc996 —
  *snippet-level shader.*
- Goodhandover — Datamosh Effect in WebGL: clean-up mix, keyframe snap,
  discomfort warning + pause control.
  https://goodhandover.co.uk/web-effects/realtime-datamosh/ — *snippet-level.*
- three.js AfterimagePass example: damp working band 0.85–0.96 across demos.
  https://github.com/mrdoob/three.js/blob/master/examples/webgl_postprocessing_afterimage.html
  — *snippet-level.*

Den Kravchu / GetLayers internals are never claimed; numbers come from the
equivalents above or are labelled synthesis.

## Design tokens

| Token | Value |
|---|---|
| Architecture | 2 ping-pong history targets + fresh frame, fullscreen quad |
| Target format | HalfFloat, NearestFilter (8-bit bands; linear smears sideways) |
| Fresh mix / clean-up | 0.08–0.2 per frame (0.12 canonical minimal) |
| Decay `damp` (persistence variant) | 0.85–0.94; 0.9 velocity-driven max; >0.95 smudge |
| Alpha cutoff | ≈0.06 floor, below = 0 (kills permanent ghost) |
| Velocity reference | ≈0.8 container heights/s = full strength |
| Cursor field radius | 12–25% of viewport height, Gaussian (synthesis) |
| Max history offset | clamp ≈0.01–0.03 UV per frame near pointer (synthesis) |
| Heal time after stop | ≈0.5–1s to clean frame |
| Frame-rate independence | `dampEff = damp^(dt×60)`, same for clean-up |
| Resolution scale | 0.5–0.75× DPR for history targets on large heroes |

Decay maths: at 60fps `damp 0.9` halves history every ~6.6 frames (~110ms),
1% in ~0.73s; `damp 0.96` halves every ~17 frames, 1% at ~1.9s — why 0.96
suits glowing marks and smudges video.

## Build recipe

Complete working example, raw WebGL2 (WebGL1 fallback note below): image
texture, velocity-warped feedback, clean rest frame. Swap the image for a
`<video>` texture by uploading the video element each frame — same shader.

```html
<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Motion Blur Trail</title>
<style>
  *{margin:0;box-sizing:border-box}
  .hero{position:relative;height:100svh;overflow:hidden;background:#111}
  .hero canvas,.hero img.poster{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
  .hero .copy{position:absolute;inset:auto 0 8% 0;text-align:center;color:#fff;
    font:700 clamp(40px,8vw,96px)/1 system-ui,sans-serif;pointer-events:none}
</style></head>
<body>
<section class="hero" id="hero">
  <img class="poster" src="https://picsum.photos/seed/smear/1600/1000" alt="">
  <div class="copy">LONG EXPOSURE</div>
</section>
<script>
const hero = document.getElementById('hero');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const img = new Image(); img.crossOrigin = 'anonymous';
img.src = 'https://picsum.photos/seed/smear/1600/1000';
// Reduced motion / no WebGL: poster stays, loop never mounts.
if (!reduced) img.onload = () => { try { start(img); } catch (e) { /* poster remains */ } };

function start(image) {
  const canvas = document.createElement('canvas');
  hero.insertBefore(canvas, hero.querySelector('.copy'));
  const gl = canvas.getContext('webgl2', { antialias: false });
  if (!gl) { canvas.remove(); return; }
  gl.getExtension('EXT_color_buffer_float');

  const vs = `#version 300 es
    layout(location=0) in vec2 p; out vec2 uv;
    void main(){ uv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
  const fs = `#version 300 es
    precision highp float; in vec2 uv; out vec4 outColor;
    uniform sampler2D uFresh, uHistory;
    uniform vec2 uPointer;      // uv space
    uniform vec2 uVelocity;     // uv per frame, smoothed + clamped
    uniform float uRadius, uMix, uAspect, uCutoff;
    void main(){
      vec2 d = uv - uPointer; d.x *= uAspect;
      float fall = exp(-dot(d, d) / (uRadius * uRadius));   // Gaussian locality
      vec2 offset = uVelocity * fall;                       // drag along path
      vec4 hist = texture(uHistory, uv - offset);
      vec4 fresh = texture(uFresh, uv);
      vec4 col = mix(hist, fresh, uMix);                    // clean-up heal
      if (length(col.rgb - fresh.rgb) < uCutoff) col = fresh; // ghost floor
      outColor = col;
    }`;
  const prog = link(gl, vs, fs);
  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const freshTex = makeTex(gl); upload(gl, freshTex, image);
  let targets = [], W = 0, H = 0;
  function resize() {
    const scale = 0.66; // resolutionScale: trail is blur by definition
    W = Math.max(2, hero.clientWidth * scale | 0);
    H = Math.max(2, hero.clientHeight * scale | 0);
    canvas.width = hero.clientWidth; canvas.height = hero.clientHeight;
    targets.forEach(t => { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fbo); });
    targets = [makeTarget(gl, W, H), makeTarget(gl, W, H)]; // history cleared on resize
  }
  resize(); addEventListener('resize', resize);

  const U = n => gl.getUniformLocation(prog, n);
  let px = .5, py = .5, vx = 0, vy = 0, last = performance.now(), read = 0, visible = true;
  new IntersectionObserver(e => visible = e[0].isIntersecting).observe(hero);
  hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width, ny = 1 - (e.clientY - r.top) / r.height;
    vx += ((nx - px) - vx) * .35; vy += ((ny - py) - vy) * .35; // smoothed velocity
    px = nx; py = ny;
  });

  function frame(now) {
    requestAnimationFrame(frame);
    if (!visible || document.hidden) { last = now; return; }
    const dt = Math.min(50, now - last); last = now;
    const speed = Math.hypot(vx, vy) * 60;              // uv/s
    const strength = Math.min(1, speed / 0.8);          // full at 0.8 heights/s
    const clampV = v => Math.max(-.03, Math.min(.03, v * strength));
    const mix = 1 - Math.pow(1 - 0.12, dt / 16.7);      // frame-rate independent
    const write = 1 - read;
    gl.useProgram(prog);
    gl.bindFramebuffer(gl.FRAMEBUFFER, targets[write].fbo);
    gl.viewport(0, 0, W, H);
    bindTex(gl, 0, freshTex); gl.uniform1i(U('uFresh'), 0);
    bindTex(gl, 1, targets[read].tex); gl.uniform1i(U('uHistory'), 1);
    gl.uniform2f(U('uPointer'), px, py);
    gl.uniform2f(U('uVelocity'), clampV(vx), clampV(vy));
    gl.uniform1f(U('uRadius'), 0.18);                   // 18% of height
    gl.uniform1f(U('uMix'), mix);
    gl.uniform1f(U('uAspect'), W / H);
    gl.uniform1f(U('uCutoff'), 0.06);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    // present to screen
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, targets[write].fbo);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null);
    gl.blitFramebuffer(0, 0, W, H, 0, 0, canvas.width, canvas.height, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    vx *= Math.pow(.82, dt / 16.7); vy *= Math.pow(.82, dt / 16.7); // velocity decay
    read = write;
  }
  requestAnimationFrame(frame);
}
function link(gl, vs, fs) {
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const p = gl.createProgram();
  gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(p); return p;
}
function makeTex(gl) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return t;
}
function upload(gl, t, image) {
  gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
}
function makeTarget(gl, w, h) {
  const tex = makeTex(gl); gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
  const fbo = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
  return { tex, fbo };
}
function bindTex(gl, unit, tex) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); }
</script>
</body></html>
```

Video variant: keep a muted looping `<video>` as fresh source and call
`upload()` with it each frame before the feedback pass (cap hero video
resolution — per-frame upload is the real cost). Persistence variant: drop
the velocity offset, composite `max(fresh, history × damp)` with damp
0.85–0.94 — for moving marks/3D, not the video-smear headline. WebGL1:
same maths with `OES_texture_half_float`; or ship the clean poster.

## Mobile / touch replacement

Drive the field from touch-drag velocity while the finger is down (pointer
events unify this), smaller radius, stronger clean-up, and never block page
scroll (`touch-action: pan-y`, or horizontal drags only). Cheaper tier:
resolutionScale 0.5, DPR cap 1.5 for targets, or clean video with a subtle
CSS blur/scale on scroll velocity as the non-WebGL echo.

## Accessibility

- `prefers-reduced-motion`: never mount the loop; clean video/poster
  (paused poster if the video itself is motion-heavy).
- Pointer-caused only — no autonomous smearing — so the user controls onset
  and stops it by stopping. Pause control for autoplay video >5s (WCAG 2.2.2).
- Nothing readable lives only inside the smeared layer; headline/CTA are DOM.
- Prefer mix compositing over `max()` on bright video (brightness can
  accumulate); no strobing keyframe snaps by default.

## Performance

- 2–3 fullscreen passes + texture upload per frame; history at 0.5–0.75
  resolution scale cuts fill cost 2–4×, visually free.
- Pause off-screen/hidden tab; clear history on resize (undefined memory
  composites as garbage); dispose targets/context on unmount.
- One heavy WebGL hero per page — do not combine with fluid-sim, ripple or
  scroll-driven-3d in the same viewport.

## Do / Don't

- Do drive strength by smoothed velocity, capped; slow movement stays crisp.
- Do keep the field local (Gaussian radius) so the hero stays readable.
- Do heal fully: rest frame is the untouched media.
- Don't use pure afterimage and expect cursor smear over static video.
- Don't push fresh mix below 0.08 over video — it ghosts against itself.
- Don't smear the headline unless that is a deliberate designed choice.

## Combination notes

Router rules:
- *Images spill behind the cursor* → image-trail. *The picture itself
  streaks where the cursor went* → motion-blur-trail.
- *Drop rings on a still photo* → ripple-distortion.
- *Stir it like water/ink, curls and dye* → fluid-sim (heavier).
- *Spray/mist particles, hold to reveal* → cursor-mist-reveal.
- Pure AfterimagePass, no velocity field = this skill's persistence variant.

## What changed from the reel claim

The reel briefs "a shader smears video along the cursor path"; no internals
claimed. Research split that into pure afterimage (insufficient over static
video) vs velocity-warped feedback (the working mechanism); radius, offset
clamp and heal-time bands are synthesis anchored on the opened Kinetic
constants and the 0.12 fresh-mix datamosh reference.
