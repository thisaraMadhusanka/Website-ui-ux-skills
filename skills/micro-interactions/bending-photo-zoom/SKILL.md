---
name: bending-photo-zoom
description: Build a bending photo zoom — tap a gallery thumbnail and the same image travels to a lightbox/detail view (shared-element FLIP geometry, object permanence) while its interior bends mid-flight on a segmented WebGL plane (vertex-shader sine displacement, amplitude peaking at mid-transition and zero at both ends), settling flat into the real DOM image. Includes a labelled DOM fake fallback (skew/rotate/radius morph, no true bend) when WebGL or texture CORS fails. Use for photo galleries, portfolios and product imagery where opening one image is an occasional, deliberate act; never for frequent list navigation, icon buttons, text cards, or scale changes beyond ~5x (crossfade instead).
---

# Bending Photo Zoom — the photo flexes as it flies to the lightbox

The primary motion is shared-element travel: the thumbnail you tapped *becomes* the
lightbox image, moving and growing along one continuous path so the eye never loses the
object. The **secondary craft detail is the bend**: halfway through the flight the image's
interior bows — top and bottom edges curve like a sheet of photographic paper being lifted
— then it flattens exactly as it lands. A plain scale-up is what AI gives by default; the
bend is what makes it feel physical, like the photo has stiffness and mass rather than
being a rectangle on a tween.

The bend is also the technical crux, and it dictates the whole build: **CSS transforms
cannot bend anything** — they map straight lines to straight lines, so no combination of
scale/skew/rotate curves an edge. A true bend needs interior vertices, which means a
segmented WebGL plane textured with the photo, displaced in the vertex shader by
`sin(uv.x * PI) * bend`, with `bend` itself following `sin(progress * PI)` so it is zero
at the thumbnail, maximum mid-flight, and zero again on landing. The DOM `<img>` never
goes away: it owns layout, alt text and the settled state; the canvas is a stunt double
that exists only for the ~550ms of flight. When WebGL or texture CORS is unavailable, a
DOM clone fakes the flex with skew/rotate/radius — labelled a fake everywhere, because it
is one.

Budget: this is an occasional-action effect, one flight at a time, one shared canvas for
the whole gallery. Opening a photo is the moment; everything around it (grid hover,
prev/next inside the lightbox) stays quiet and fast so the bend keeps its meaning.

## When to use

- A photo gallery, portfolio grid or lookbook where tapping a thumbnail opens that image
  large — the home case; the recipe below is exactly that page.
- Product imagery with one hero shot per item (furniture, watches, ceramics) where the
  detail view is mostly the photo itself, not a spec sheet.
- Editorial / case-study indexes where each cover image opens into its story hero, as
  long as the destination hero is the same crop (see the aspect rule in tokens).
- Anywhere the thumbnail-to-detail scale change stays under ~4–5x, so the travel reads
  as one object moving rather than a zoom cut.

## When NOT to use

- Frequent, utilitarian navigation — file lists, admin tables, chat attachments, search
  results opened dozens of times a session. There, 250ms and no theatre; a bend on the
  fortieth open is a tax. (If you must, drop to the frequent timing token and no bend —
  at which point it is plain `15-flip-animation`, use that.)
- Scale changes beyond ~5x (tiny 80px avatar → full-screen): the image spends most of
  the flight as blur and the bend amplifies it. Crossfade with a slight scale instead;
  the recipe does this automatically past the cap.
- Text-bearing cards, charts, screenshots with UI text, logos: bending type mid-flight
  reads as a rendering bug, and straight edges are the content. FLIP the card flat.
- Video thumbnails that start playing on open: the swap to a playing `<video>` mid-bend
  pops. Bend to a poster frame, then start playback after settle, or don't bend.
- Pages that already have a hero WebGL moment running (shader background, 3D product):
  one canvas stunt at a time. The bend canvas is cheap but the *attention* budget is not.
- Mismatched crops: if the thumbnail is a square centre-crop and the detail is the full
  3:2 frame, the shared element must either crop-morph (extra UV work, not in this
  recipe) or visibly jump at handoff. Match the aspect ratio, or crossfade.

## Reference examples

Honesty labels: this skill comes from Charles Liu reel `1252324413985023`, item 1
("bending photo zoom"). The reel's internals — segment count, shader, timings, whether it
is WebGL at all — were not observable and are **never claimed below**. The mechanism here
is the canonical equivalent assembled from public references, not his code.

- movin.design, "Shared element transitions" (movin.design/blog/shared-element-transitions)
  — **opened**. Source for the geometry layer: FLIP measurement (first/last/invert/play),
  the View Transitions API as an alternative carrier, object permanence as the point of
  the exercise, and the practical caps (scale ratio, duration by frequency) adapted into
  the tokens below.
- wethegit `wtc-gl` scroll-distortion demos — **snippet-level only**. Confirms the sine
  bend form (`sin(uv.x * PI)` displacement) and clamping amplitude in production WebGL;
  their clamp (~0.3 in their units) is a scroll effect, far stronger than a zoom wants.
- davidfaure.eu hover-list WebGL write-up — **snippet-level only**. The clearest statement
  of the constraint this skill is built on: DOM/CSS cannot bend an image interior, so a
  textured plane is required for a true curve.
- motionprompts three.js slider — **snippet-level only**. The `sin(progress * PI)` bump
  envelope: distortion that peaks mid-transition and vanishes at both ends, borrowed here
  for the bend amplitude curve.
- Everything numeric in the token table marked **[S]** is synthesis: amplitude scaled down
  from scroll-bend references, durations split by frequency, arc and shading invented for
  this contract. Treat them as tuned starting points, not measured reference values.

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Flight duration | 450–600ms occasional (550ms recipe); 250–300ms if opening is frequent | Frequency, not distance, sets duration. Past ~600ms the bend reads as slow motion |
| Easing | `cubic-bezier(.22,1,.36,1)` | Fast departure, long soft landing; the bend envelope rides on eased progress |
| Bend amplitude | 0.04–0.12 × current image height, peak mid-flight **[S]** | 0.08 recipe. Below 0.04 invisible; above 0.12 rubber sheet. Cf. scroll-bend clamps ~0.3 — too much here |
| Bend envelope | `sin(progress * PI)` | Zero at both ends is non-negotiable: the handoff to/from the DOM image must be pixel-flat |
| Bend direction | Interior lags opposite vertical travel **[S]** | Opening downward → bow up; closing reverses automatically. Diagonal travel gets a slight arc (below) |
| Plane segments | 32×24 (range 32×8–32×32) | Enough vertices for a smooth sine; more is wasted on a 550ms flight |
| Scale cap | ~4–5x thumbnail→detail, else crossfade | Recipe crossfades past 5x. Also crossfade if the thumbnail has scrolled offscreen before close |
| Backdrop | Fade 200ms, `rgb(10 10 12 / .72)` + optional 8px blur | Backdrop leads slightly; caption trails (fade/slide in over the last 40% of flight) |
| Travel arc | Control-point offset ≤28px, ∝ distance **[S]** | Straight-line travel on a diagonal looks robotic; a shallow arc looks thrown-and-caught |
| Corner radius | Lerp thumbnail radius → detail radius (14px → 18px recipe) | Done in the fragment shader (SDF) so corners bend with the plane; DOM fake lerps `border-radius` |
| Cylindrical shading | ±6% brightness across width, ∝ bend **[S]** | Sells the curve as light on a flexing sheet; keep subtle or it looks like a gradient overlay |
| Aspect contract | Thumbnail and detail share aspect ratio + focal point | `object-fit: cover` with matched `object-position`; the texture is the same crop at both ends |
| Counter-scale | Text/badges on the thumbnail do **not** fly | Labels fade out at departure, caption fades in at arrival. Flying text distorts and reads as a bug |
| Prev/next in lightbox | 200–250ms crossfade/slide, **no bend** | Browsing is frequent; only the open/close gets the full treatment |
| Concurrent cap | 1 flight, 1 canvas, whole page | A second tap mid-flight interrupts and reverses from the current rect, never queues |

## Build recipe

Complete working example: a 6-photo gallery with a lightbox. Tap a thumbnail → backdrop
fades, the photo flies to centre bending mid-flight on a full-viewport WebGL canvas, lands
flat, and swaps to the real DOM `<img>` (sharper full-size file) with caption, counter,
prev/next, swipe, Esc and focus trap. Close reverses the flight back into the thumbnail.
No WebGL / no CORS texture → the DOM fake clone flies instead. Reduced motion or a >5x
scale jump → crossfade. Images are seeded picsum (same seed = same photo at both sizes);
swap in your own files — keep `crossorigin="anonymous"` if they are cross-origin, or the
texture upload will throw and you will silently get the fake.

```html
<main class="bz-page">
  <header class="bz-head">
    <h1>Field notes</h1>
    <p>Six frames from the coast road. Tap any photo to open it.</p>
  </header>
  <section class="bz-gallery" aria-label="Photo gallery">
    <button class="bz-thumb" type="button" aria-haspopup="dialog"
      data-full="https://picsum.photos/seed/coast1/1600/1200"
      data-title="Harbour wall" data-caption="Low tide, first light.">
      <img src="https://picsum.photos/seed/coast1/800/600" crossorigin="anonymous"
        alt="Stone harbour wall at low tide" width="800" height="600">
      <span class="bz-thumb-label">Harbour wall</span>
    </button>
    <button class="bz-thumb" type="button" aria-haspopup="dialog"
      data-full="https://picsum.photos/seed/coast2/1600/1200"
      data-title="Cliff path" data-caption="The path narrows past the lighthouse.">
      <img src="https://picsum.photos/seed/coast2/800/600" crossorigin="anonymous"
        alt="Narrow path along a grassy cliff" width="800" height="600" loading="lazy">
      <span class="bz-thumb-label">Cliff path</span>
    </button>
    <button class="bz-thumb" type="button" aria-haspopup="dialog"
      data-full="https://picsum.photos/seed/coast3/1600/1200"
      data-title="Ferry queue" data-caption="Sunday crossing, forty cars deep.">
      <img src="https://picsum.photos/seed/coast3/800/600" crossorigin="anonymous"
        alt="Cars queued for a ferry" width="800" height="600" loading="lazy">
      <span class="bz-thumb-label">Ferry queue</span>
    </button>
    <button class="bz-thumb" type="button" aria-haspopup="dialog"
      data-full="https://picsum.photos/seed/coast4/1600/1200"
      data-title="Salt pans" data-caption="Geometric pools behind the dunes.">
      <img src="https://picsum.photos/seed/coast4/800/600" crossorigin="anonymous"
        alt="Rectangular salt pans seen from above" width="800" height="600" loading="lazy">
      <span class="bz-thumb-label">Salt pans</span>
    </button>
    <button class="bz-thumb" type="button" aria-haspopup="dialog"
      data-full="https://picsum.photos/seed/coast5/1600/1200"
      data-title="Night market" data-caption="Lanterns over the fish stalls.">
      <img src="https://picsum.photos/seed/coast5/800/600" crossorigin="anonymous"
        alt="Lanterns strung over a night market" width="800" height="600" loading="lazy">
      <span class="bz-thumb-label">Night market</span>
    </button>
    <button class="bz-thumb" type="button" aria-haspopup="dialog"
      data-full="https://picsum.photos/seed/coast6/1600/1200"
      data-title="Last train" data-caption="Platform empty, signal green.">
      <img src="https://picsum.photos/seed/coast6/800/600" crossorigin="anonymous"
        alt="Empty station platform at dusk" width="800" height="600" loading="lazy">
      <span class="bz-thumb-label">Last train</span>
    </button>
  </section>
</main>

<div class="bz-lightbox" hidden>
  <div class="bz-backdrop" data-bz-close></div>
  <figure class="bz-stage" role="dialog" aria-modal="true" aria-labelledby="bz-title">
    <img class="bz-full" alt="" crossorigin="anonymous">
    <figcaption class="bz-caption">
      <div>
        <h2 id="bz-title"></h2>
        <p id="bz-caption-text"></p>
      </div>
      <span class="bz-count" aria-hidden="true"></span>
    </figcaption>
  </figure>
  <button class="bz-btn bz-close" type="button" aria-label="Close photo viewer">×</button>
  <button class="bz-btn bz-prev" type="button" aria-label="Previous photo">‹</button>
  <button class="bz-btn bz-next" type="button" aria-label="Next photo">›</button>
  <p class="bz-sr" role="status" aria-live="polite"></p>
</div>
<canvas class="bz-canvas" aria-hidden="true"></canvas>

<style>
.bz-page{max-width:1120px;margin:0 auto;padding:40px 24px 72px;
  font:400 16px/1.55 system-ui,sans-serif;color:#18181b}
.bz-head h1{margin:0 0 6px;font-size:34px;letter-spacing:-.02em}
.bz-head p{margin:0 0 28px;color:#52525b}
.bz-gallery{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:18px}
.bz-thumb{position:relative;display:block;padding:0;border:0;border-radius:14px;
  overflow:hidden;background:#e4e4e7;cursor:zoom-in;text-align:left}
.bz-thumb img{display:block;width:100%;aspect-ratio:4/3;object-fit:cover;
  transition:transform .45s cubic-bezier(.22,1,.36,1)}
.bz-thumb:hover img,.bz-thumb:focus-visible img{transform:scale(1.03)}
.bz-thumb:focus-visible{outline:3px solid #4da3ff;outline-offset:3px}
.bz-thumb-label{position:absolute;left:12px;bottom:10px;padding:4px 10px;border-radius:999px;
  background:rgb(10 10 12/.55);color:#fff;font-size:13px;backdrop-filter:blur(6px)}
.bz-thumb.is-source{visibility:hidden} /* the flying copy replaces it */

.bz-lightbox{position:fixed;inset:0;z-index:60;display:grid;place-items:center}
.bz-lightbox[hidden]{display:none}
.bz-backdrop{position:absolute;inset:0;background:rgb(10 10 12/.72);
  backdrop-filter:blur(8px);opacity:0;transition:opacity .2s ease}
.bz-lightbox.is-open .bz-backdrop{opacity:1}
.bz-stage{position:relative;z-index:1;margin:0;pointer-events:none}
.bz-full{display:block;border-radius:18px;object-fit:cover;background:#27272a;
  box-shadow:0 32px 80px rgb(0 0 0/.45)}
.bz-lightbox.is-flying .bz-full{visibility:hidden} /* canvas stunt double is showing */
.bz-caption{display:flex;justify-content:space-between;align-items:baseline;gap:16px;
  padding:14px 4px 0;color:#fafafa;opacity:0;transform:translateY(8px);
  transition:opacity .25s ease,transform .25s ease}
.bz-lightbox.is-settled .bz-caption{opacity:1;transform:none}
.bz-caption h2{margin:0;font-size:19px}
.bz-caption p{margin:2px 0 0;color:#d4d4d8;font-size:14px}
.bz-count{font-variant-numeric:tabular-nums;color:#a1a1aa;font-size:14px}
/* Crossfade path (reduced motion / >5x jump): no flight, gentle scale only. */
.bz-lightbox.is-crossfade .bz-full{transition:opacity .16s ease,transform .16s ease}
.bz-lightbox.is-crossfade:not(.is-settled) .bz-full{opacity:0;transform:scale(.98)}
.bz-full.is-swapping{opacity:0;transform:translateX(var(--swap-x,12px));
  transition:opacity .14s ease,transform .14s ease}
.bz-btn{position:absolute;z-index:2;width:44px;height:44px;border:0;border-radius:50%;
  background:rgb(250 250 250/.12);color:#fff;font-size:26px;line-height:1;cursor:pointer;
  display:grid;place-items:center;opacity:0;transition:opacity .2s ease,background .2s ease}
.bz-lightbox.is-open .bz-btn{opacity:1}
.bz-btn:hover{background:rgb(250 250 250/.24)}
.bz-btn:focus-visible{outline:3px solid #4da3ff;outline-offset:2px}
.bz-close{top:18px;right:18px}
.bz-prev{left:18px;top:50%;transform:translateY(-50%)}
.bz-next{right:18px;top:50%;transform:translateY(-50%)}
.bz-canvas{position:fixed;inset:0;z-index:70;pointer-events:none;display:none}
.bz-canvas.is-flying{display:block}
.bz-clone{position:fixed;left:0;top:0;z-index:70;pointer-events:none;object-fit:cover;
  transform-origin:center;display:none}
.bz-clone.is-flying{display:block}
.bz-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
html.bz-lock{overflow:hidden}
@media (max-width:640px){
  .bz-gallery{grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px}
  .bz-prev{left:10px}.bz-next{right:10px}.bz-close{top:10px;right:10px}
}
@media (prefers-reduced-motion:reduce){
  .bz-thumb img,.bz-backdrop,.bz-caption,.bz-btn{transition:none}
  .bz-thumb:hover img{transform:none}
}
</style>

<script>
(() => {
  'use strict';
  const DURATION = 550;          // occasional-action flight; 250-300 if frequent
  const BEND = 0.08;             // peak bend as a fraction of image height [S]
  const SCALE_CAP = 5;           // past this, crossfade instead of flying
  const FORCE_DOM_FAKE = false;  // set true to preview the fallback
  const reducedMQ = matchMedia('(prefers-reduced-motion: reduce)');

  const thumbs = [...document.querySelectorAll('.bz-thumb')];
  const box = document.querySelector('.bz-lightbox');
  const stage = box.querySelector('.bz-stage');
  const full = box.querySelector('.bz-full');
  const titleEl = box.querySelector('#bz-title');
  const captionEl = box.querySelector('#bz-caption-text');
  const countEl = box.querySelector('.bz-count');
  const liveEl = box.querySelector('.bz-sr');
  const canvas = document.querySelector('.bz-canvas');
  const clone = document.createElement('img');   // DOM fake stunt double
  clone.className = 'bz-clone';
  clone.alt = '';
  clone.setAttribute('aria-hidden', 'true');
  document.body.appendChild(clone);

  let index = -1, state = 'closed';  // closed | opening | open | closing
  let flightToken = 0, currentRect = null, swapToken = 0;
  const preloads = new Map();

  /* ---------- easing: cubic-bezier(.22,1,.36,1) solver ---------- */
  const ease = (() => {
    const [x1, y1, x2, y2] = [0.22, 1, 0.36, 1];
    const cx = t => 3 * (1 - t) * (1 - t) * t * x1 + 3 * (1 - t) * t * t * x2 + t * t * t;
    const cy = t => 3 * (1 - t) * (1 - t) * t * y1 + 3 * (1 - t) * t * t * y2 + t * t * t;
    return x => {
      let lo = 0, hi = 1, t = x;
      for (let i = 0; i < 24; i++) { t = (lo + hi) / 2; (cx(t) < x ? lo = t : hi = t); }
      return cy(t);
    };
  })();
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ---------- WebGL bend plane ---------- */
  const gl = (() => {
    if (FORCE_DOM_FAKE) return null;
    let ctx;
    try { ctx = canvas.getContext('webgl', { alpha: true, antialias: true }); }
    catch (e) { return null; }
    if (!ctx) return null;
    const SEG_X = 32, SEG_Y = 24;
    const vs = `
      attribute vec2 aPos;                 // unit plane, (0,0) top-left
      uniform vec4 uRect;                  // x, y, w, h in CSS px
      uniform vec2 uViewport;
      uniform float uBend;                 // px, signed; 0 at both ends
      varying vec2 vUv;
      void main() {
        vUv = aPos;
        vec2 px = uRect.xy + aPos * uRect.zw;
        px.y += sin(aPos.x * 3.14159265) * uBend;   // the bend itself
        vec2 clip = px / uViewport * 2.0 - 1.0;
        gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
      }`;
    const fs = `
      precision mediump float;
      uniform sampler2D uTex;
      uniform vec2 uSize;
      uniform float uRadius;
      uniform float uShade;                // cylindrical light, prop. to bend
      varying vec2 vUv;
      void main() {
        vec2 p = (vUv - 0.5) * uSize;
        vec2 q = abs(p) - (uSize * 0.5 - uRadius);
        float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRadius;
        float alpha = 1.0 - smoothstep(-1.0, 1.0, d);   // rounded corners, bent too
        vec4 c = texture2D(uTex, vUv);
        c.rgb *= 1.0 + uShade * cos(vUv.x * 3.14159265);
        gl_FragColor = vec4(c.rgb, c.a * alpha);
      }`;
    const compile = (type, src) => {
      const s = ctx.createShader(type);
      ctx.shaderSource(s, src); ctx.compileShader(s);
      return ctx.getShaderParameter(s, ctx.COMPILE_STATUS) ? s : null;
    };
    const vsh = compile(ctx.VERTEX_SHADER, vs), fsh = compile(ctx.FRAGMENT_SHADER, fs);
    if (!vsh || !fsh) return null;
    const prog = ctx.createProgram();
    ctx.attachShader(prog, vsh); ctx.attachShader(prog, fsh); ctx.linkProgram(prog);
    if (!ctx.getProgramParameter(prog, ctx.LINK_STATUS)) return null;
    ctx.useProgram(prog);
    // Segmented grid: interior vertices are what make bending possible.
    const pos = [], idx = [];
    for (let y = 0; y <= SEG_Y; y++)
      for (let x = 0; x <= SEG_X; x++) pos.push(x / SEG_X, y / SEG_Y);
    for (let y = 0; y < SEG_Y; y++)
      for (let x = 0; x < SEG_X; x++) {
        const a = y * (SEG_X + 1) + x, b = a + 1, c = a + SEG_X + 1, d = c + 1;
        idx.push(a, c, b, b, c, d);
      }
    const posBuf = ctx.createBuffer();
    ctx.bindBuffer(ctx.ARRAY_BUFFER, posBuf);
    ctx.bufferData(ctx.ARRAY_BUFFER, new Float32Array(pos), ctx.STATIC_DRAW);
    const idxBuf = ctx.createBuffer();
    ctx.bindBuffer(ctx.ELEMENT_ARRAY_BUFFER, idxBuf);
    ctx.bufferData(ctx.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), ctx.STATIC_DRAW);
    const aPos = ctx.getAttribLocation(prog, 'aPos');
    ctx.enableVertexAttribArray(aPos);
    ctx.vertexAttribPointer(aPos, 2, ctx.FLOAT, false, 0, 0);
    ctx.enable(ctx.BLEND);
    ctx.blendFunc(ctx.SRC_ALPHA, ctx.ONE_MINUS_SRC_ALPHA);
    const U = name => ctx.getUniformLocation(prog, name);
    const uni = { rect: U('uRect'), vp: U('uViewport'), bend: U('uBend'),
                  size: U('uSize'), radius: U('uRadius'), shade: U('uShade') };
    const textures = new Map();
    return {
      // Returns a texture for an <img>, or null (CORS/taint/not loaded) -> DOM fake.
      textureFor(img) {
        if (!img || !img.complete || !img.naturalWidth) return null;
        const key = img.currentSrc || img.src;
        if (textures.has(key)) return textures.get(key);
        try {
          const tex = ctx.createTexture();
          ctx.bindTexture(ctx.TEXTURE_2D, tex);
          ctx.pixelStorei(ctx.UNPACK_FLIP_Y_WEBGL, false); // uv (0,0) = image top-left
          ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_WRAP_S, ctx.CLAMP_TO_EDGE);
          ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_WRAP_T, ctx.CLAMP_TO_EDGE);
          ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_MIN_FILTER, ctx.LINEAR);
          ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_MAG_FILTER, ctx.LINEAR);
          ctx.texImage2D(ctx.TEXTURE_2D, 0, ctx.RGBA, ctx.RGBA, ctx.UNSIGNED_BYTE, img);
          textures.set(key, tex);
          return tex;
        } catch (e) { return null; }
      },
      draw(tex, rect, bendPx, radius) {
        const dpr = Math.min(devicePixelRatio || 1, 2);
        const w = innerWidth, h = innerHeight;
        if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
          canvas.width = w * dpr; canvas.height = h * dpr;
          canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
        }
        ctx.viewport(0, 0, canvas.width, canvas.height);
        ctx.clearColor(0, 0, 0, 0);
        ctx.clear(ctx.COLOR_BUFFER_BIT);
        ctx.bindTexture(ctx.TEXTURE_2D, tex);
        ctx.uniform4f(uni.rect, rect.x, rect.y, rect.w, rect.h);
        ctx.uniform2f(uni.vp, w, h);
        ctx.uniform1f(uni.bend, bendPx);
        ctx.uniform2f(uni.size, rect.w, rect.h);
        ctx.uniform1f(uni.radius, radius);
        ctx.uniform1f(uni.shade, rect.h ? (bendPx / rect.h) * 0.75 : 0);
        ctx.drawElements(ctx.TRIANGLES, idx.length, ctx.UNSIGNED_SHORT, 0);
      },
      clear() { ctx.clearColor(0, 0, 0, 0); ctx.clear(ctx.COLOR_BUFFER_BIT); }
    };
  })();

  /* ---------- geometry helpers ---------- */
  const rectOf = el => { const r = el.getBoundingClientRect();
    return { x: r.left, y: r.top, w: r.width, h: r.height }; };
  function sizeStage() {  // fit 4:3 (match your crop) inside viewport minus caption
    const availW = Math.min(innerWidth - 32, 1120);
    const availH = innerHeight - 150;
    const w = Math.max(200, Math.min(availW, availH * 4 / 3));
    full.style.width = w + 'px';
    full.style.height = (w * 3 / 4) + 'px';
  }
  function flightRect(from, to, p) {  // eased p; geometric size lerp + shallow arc
    const w = Math.exp(lerp(Math.log(from.w), Math.log(to.w), p));
    const h = Math.exp(lerp(Math.log(from.h), Math.log(to.h), p));
    const fx = from.x + from.w / 2, fy = from.y + from.h / 2;
    const tx = to.x + to.w / 2, ty = to.y + to.h / 2;
    const dx = tx - fx, dy = ty - fy, dist = Math.hypot(dx, dy) || 1;
    const arc = Math.min(dist * 0.08, 28);
    const cxp = (fx + tx) / 2 + (-dy / dist) * arc;
    const cyp = (fy + ty) / 2 + (dx / dist) * arc;
    const q = 1 - p;
    const cx = q * q * fx + 2 * q * p * cxp + p * p * tx;
    const cy = q * q * fy + 2 * q * p * cyp + p * p * ty;
    return { x: cx - w / 2, y: cy - h / 2, w, h };
  }

  /* ---------- the flight (WebGL bend, or labelled DOM fake) ---------- */
  function fly(from, to, thumbImg, opening) {
    const token = ++flightToken;
    const pre = preloads.get(thumbs[index].dataset.full);
    const tex = gl && (gl.textureFor(pre) || gl.textureFor(thumbImg));
    const useGL = !!tex;
    if (useGL) canvas.classList.add('is-flying');
    else { clone.src = thumbImg.currentSrc || thumbImg.src; clone.classList.add('is-flying'); }
    const dirSign = (to.y + to.h / 2) >= (from.y + from.h / 2) ? -1 : 1; // lag behind travel
    return new Promise(resolve => {
      const t0 = performance.now();
      const frame = now => {
        if (token !== flightToken) return resolve(false);  // interrupted
        const raw = Math.min((now - t0) / DURATION, 1);
        const p = ease(raw);
        const rect = flightRect(from, to, p);
        currentRect = rect;
        const bendPx = Math.sin(p * Math.PI) * BEND * rect.h * dirSign;
        const radius = lerp(opening ? 14 : 18, opening ? 18 : 14, p);
        if (useGL) gl.draw(tex, rect, bendPx, radius);
        else {
          // DOM FAKE: skew/rotate suggest flex; edges stay straight. Not a bend.
          const flex = Math.sin(p * Math.PI);
          clone.style.width = rect.w + 'px';
          clone.style.height = rect.h + 'px';
          clone.style.borderRadius = radius + 'px';
          clone.style.transform =
            `translate(${rect.x}px,${rect.y}px) skewX(${flex * dirSign * -2}deg) ` +
            `rotate(${flex * dirSign * 0.5}deg) scaleY(${1 + flex * 0.015})`;
        }
        if (raw < 1) requestAnimationFrame(frame);
        else {
          canvas.classList.remove('is-flying');
          clone.classList.remove('is-flying');
          if (gl) gl.clear();
          resolve(true);
        }
      };
      requestAnimationFrame(frame);
    });
  }

  /* ---------- lightbox state ---------- */
  function setContent(i) {
    const t = thumbs[i], img = t.querySelector('img');
    full.src = t.dataset.full;
    full.alt = img.alt;
    titleEl.textContent = t.dataset.title;
    captionEl.textContent = t.dataset.caption;
    countEl.textContent = `${i + 1} / ${thumbs.length}`;
    liveEl.textContent = `${t.dataset.title}. Photo ${i + 1} of ${thumbs.length}.`;
  }
  function lockScroll(on) {
    const sw = innerWidth - document.documentElement.clientWidth;
    document.documentElement.classList.toggle('bz-lock', on);
    document.body.style.paddingRight = on && sw > 0 ? sw + 'px' : '';
  }
  const crossfadeOnly = fromRect =>
    reducedMQ.matches || !fromRect ||
    rectOf(full).w / Math.max(fromRect.w, 1) > SCALE_CAP;

  async function open(i) {
    if (state === 'opening' || state === 'open') return;
    index = i; state = 'opening';
    const thumb = thumbs[i], thumbImg = thumb.querySelector('img');
    const from = rectOf(thumbImg);
    setContent(i);
    box.hidden = false;
    sizeStage();
    lockScroll(true);
    const fade = crossfadeOnly(from);
    box.classList.toggle('is-crossfade', fade);
    box.classList.toggle('is-flying', !fade);
    if (!fade) thumb.classList.add('is-source');
    requestAnimationFrame(() => box.classList.add('is-open'));
    box.querySelector('.bz-close').focus({ preventScroll: true });
    if (fade) {
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (state !== 'opening') return;   // close() interrupted
        box.classList.add('is-settled'); state = 'open';
      }));
      return;
    }
    const done = await fly(from, rectOf(full), thumbImg, true);
    if (!done) return;                    // close() interrupted and owns the state
    box.classList.remove('is-flying');
    box.classList.add('is-settled');       // DOM img takes over, flat and sharp
    thumb.classList.remove('is-source');
    state = 'open';
  }

  async function close() {
    if (state === 'closed' || state === 'closing') return;
    const wasOpening = state === 'opening';
    state = 'closing';
    flightToken++;                          // cancel any in-flight open
    const thumb = thumbs[index], thumbImg = thumb.querySelector('img');
    const thumbRect = rectOf(thumbImg);
    const thumbVisible = thumbRect.bottom > 0 && thumbRect.top < innerHeight;
    const fade = reducedMQ.matches || box.classList.contains('is-crossfade') ||
                 !thumbVisible;
    box.classList.remove('is-open', 'is-settled');
    if (fade) {
      setTimeout(() => finishClose(thumb), reducedMQ.matches ? 0 : 170);
      return;
    }
    const from = wasOpening && currentRect ? currentRect : rectOf(full);
    box.classList.add('is-flying');
    thumb.classList.add('is-source');
    await fly(from, thumbRect, thumbImg, false);
    finishClose(thumb);
  }
  function finishClose(thumb) {
    box.hidden = true;
    box.classList.remove('is-flying', 'is-crossfade', 'is-open', 'is-settled');
    thumb.classList.remove('is-source');
    lockScroll(false);
    state = 'closed'; index = -1; currentRect = null;
    thumb.focus({ preventScroll: true });   // focus returns where it left
  }

  function step(dir) {  // browsing is frequent: quick swap, never a bend
    if (state !== 'open') return;
    const token = ++swapToken;
    index = (index + dir + thumbs.length) % thumbs.length;
    full.style.setProperty('--swap-x', dir > 0 ? '12px' : '-12px');
    full.classList.add('is-swapping');
    setTimeout(() => {
      if (token !== swapToken) return;
      setContent(index);
      requestAnimationFrame(() => full.classList.remove('is-swapping'));
    }, reducedMQ.matches ? 0 : 140);
  }

  /* ---------- wiring ---------- */
  thumbs.forEach((thumb, i) => {
    thumb.addEventListener('click', () => open(i));
    const preload = () => {  // warm the full-size file so landing is sharp
      const src = thumb.dataset.full;
      if (!preloads.has(src)) { const im = new Image();
        im.crossOrigin = 'anonymous'; im.src = src; preloads.set(src, im); }
    };
    thumb.addEventListener('pointerenter', preload);
    thumb.addEventListener('focus', preload);
  });
  box.querySelector('.bz-close').addEventListener('click', close);
  box.querySelector('.bz-prev').addEventListener('click', () => step(-1));
  box.querySelector('.bz-next').addEventListener('click', () => step(1));
  box.querySelector('[data-bz-close]').addEventListener('click', close);
  document.addEventListener('keydown', e => {
    if (state === 'closed') return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight') step(1);
    else if (e.key === 'ArrowLeft') step(-1);
    else if (e.key === 'Tab') {  // simple focus trap over the three buttons
      const btns = [...box.querySelectorAll('.bz-btn')];
      const first = btns[0], last = btns[btns.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  let touchX = null, touchY = null;
  box.addEventListener('pointerdown', e => { touchX = e.clientX; touchY = e.clientY; });
  box.addEventListener('pointerup', e => {
    if (touchX === null || e.target.closest('.bz-btn')) return;
    const dx = e.clientX - touchX, dy = e.clientY - touchY;
    touchX = touchY = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
    else if (dy > 80 && dy > Math.abs(dx)) close();   // swipe down to dismiss
  });
  addEventListener('resize', () => { if (state === 'open') sizeStage(); });
})();
</script>
```

Notes that matter in production:

- **The handoff is the whole trick.** Bend is exactly zero at progress 0 and 1, the canvas
  rect at progress 1 equals the DOM image's measured rect, and radius/shading have
  converged — so swapping canvas → `<img>` on the settle frame is invisible. Any residual
  bend, radius mismatch or 1px rect error shows as a pop. Measure the target from the
  real laid-out stage (`rectOf(full)`), never compute it from formulas.
- **Texture source:** the flight textures from the preloaded full-size file if it arrived,
  else the thumbnail's own bitmap (same crop, slightly soft mid-flight, sharp on landing —
  the softness actually hides under the bend). Cross-origin images need CORS
  (`crossorigin="anonymous"` + `Access-Control-Allow-Origin`); without it `texImage2D`
  throws, the recipe catches it, and the DOM fake flies. Same-origin images need nothing.
- **The DOM fake is a fake.** Skew/rotate/scaleY suggest flex but every edge stays
  straight; side by side with the WebGL version it reads as a lean, not a bend. Ship it as
  a fallback for no-WebGL/CORS failure, never as the headline effect, and never describe
  it to a client as "the bending zoom" without the qualifier.
- **View Transitions alternative:** `document.startViewTransition` with a shared
  `view-transition-name` can carry the geometry layer with less code where supported, but
  it animates a flat snapshot — the bend still needs the canvas on top, and coordinating
  the two clocks is more fragile than the manual FLIP above. Manual FLIP is the default;
  reach for VT only if the page already uses it for routing.
- **Interruptibility:** Esc or backdrop tap mid-opening cancels the flight token and
  reverses from the *current* rect, so the photo turns around in mid-air instead of
  finishing a journey nobody wants. Never queue flights.
- **Crop discipline:** thumbnail and detail share the 4:3 crop in the recipe. If your
  detail view shows the uncropped frame, either crop-morph the UVs (interpolate a UV
  window in the shader — doable, out of scope here) or crossfade; a crop jump at handoff
  destroys the object-permanence the effect exists for.

## Mobile / touch

- Tap is the trigger; there is no hover state to depend on. The hover scale on thumbnails
  is decoration for fine pointers and is removed under reduced motion.
- Inside the lightbox: swipe left/right for prev/next (48px threshold, horizontal-dominant
  so vertical scroll gestures don't trigger it), swipe down >80px to dismiss, tap backdrop
  to close. Buttons stay visible and ≥44px — swipe is a shortcut, never the only route.
- The flight is usually *shorter* on phones (thumbnail closer to detail size), so the same
  550ms feels calmer; do not shorten it per-device. If the grid is 2-up and thumbnails are
  large, the scale ratio may drop under 2x — the bend still reads, keep amplitude.
- Canvas is sized to the visual viewport at DPR ≤2 and only displayed during flight;
  address-bar show/hide mid-flight can shift `innerHeight` — the rect math uses CSS px
  each frame, so worst case is a sub-pixel settle correction, not a jump.
- Scroll is locked while open (with scrollbar-width compensation on desktop so the grid
  doesn't shift behind the backdrop — a shifting grid breaks the return-flight target).

## Accessibility

- Thumbnails are real `<button>`s with `aria-haspopup="dialog"`; the lightbox is
  `role="dialog" aria-modal="true"` labelled by the photo title. Focus moves to the close
  button on open, is trapped across close/prev/next, and returns to the originating
  thumbnail on close. Esc closes; arrow keys browse.
- The canvas and DOM clone are `aria-hidden` stunt doubles. The accessible image is the
  DOM `<img>` with the thumbnail's alt text; title, caption and "photo N of M" are
  announced via a polite live region on open and on prev/next.
- **`prefers-reduced-motion: reduce` is a hard switch, not a dial:** no flight, no bend,
  no arc — backdrop and image crossfade in ~160ms (caption included), thumbnail hover
  scale removed, prev/next swaps instantly. The check is read at open/close time, so a
  mid-session OS change is honoured on the next interaction.
- The bend never carries information: open/close state, position in the set and captions
  are all in text and controls. A user who gets the crossfade path loses nothing but
  decoration.
- Focus ring on thumbnails and lightbox buttons is a 3px outline that survives the
  backdrop blur; the flying image never covers the focused control (canvas is
  `pointer-events:none` and below nothing interactive in tab order).

## Performance

- One shared canvas, created once, displayed only during the ~550ms flight; idle cost is
  zero — no rAF loop, no scroll listeners, no per-thumbnail canvases.
- The plane is 33×25 = 825 vertices and one texture bind per frame; trivial for any GPU
  that can composite the page. DPR is capped at 2 — past that the bend gains nothing.
- Textures are cached per image URL (≤ gallery size). For very large galleries (100+),
  evict textures for offscreen items or cap the cache; each 800×600 texture is ~2MB GPU
  memory.
- The expensive part is image decode, not the shader: preload the full-size file on
  thumbnail hover/focus so the landing frame is sharp, and keep thumbnails at display
  size (800px wide for a ~350px slot covers retina) rather than shipping full-size files
  into the grid.
- Backdrop blur is the usual jank suspect on low-end Android; if frames drop, drop
  `backdrop-filter` first (keep the dark scrim), then reduce segments to 32×8 — the bend
  is horizontal, vertical segments contribute least.
- DOM fake path animates width/height of one element per frame; acceptable for a single
  clone, but do not generalise it to many simultaneous clones.

## Do / Don't

- Do keep bend at exactly zero at both ends and measure the landing rect from the real
  DOM stage. The invisible handoff is the product.
- Do match thumbnail/detail aspect and focal point, preload the full-size file on intent
  (hover/focus), and let prev/next stay a fast, bend-free swap.
- Do reverse from the current rect on interrupt; a photo that turns around mid-air feels
  more physical than one that completes then returns.
- Don't bend past 0.12 of height, don't add a second distortion (ripple, RGB split,
  rotation wobble) on top — one flex, cleanly done, is the craft.
- Don't fly text, badges or prices with the image; fade them out/in at the ends.
- Don't use the DOM fake as the primary path or call it a bend. If WebGL is unavailable
  on your audience's devices, ship plain FLIP (`15-flip-animation`) honestly instead.
- Don't replay the full bend for prev/next browsing, and don't open with a bend from a
  thumbnail that is mostly offscreen — crossfade, or scroll it into view first.

## Combination notes

Router — which gallery/zoom skill is this?

| Ask | Skill | Why |
|---|---|---|
| Card/image travels to its detail position, flat, no distortion | `15-flip-animation` | Geometry only; no bend, no lightbox contract. This skill *contains* FLIP plus the bend and the lightbox |
| Image distorts under the cursor on hover (liquid/ripple) | `displacement-hover` / ripple family | Hover distortion in place; nothing travels, no shared element |
| Gallery where one item is spotlighted and others dim/scatter | `scattered-gallery` / `spotlight-hover` | Focus choreography within the grid; no morph to a detail view |
| Clicked object flies with momentum/spring overshoot | `object-click-momentum` | Closest in spirit — physical travel — but the physics is in the path, not the object's interior |
| Thumbnail becomes the lightbox image, interior bending mid-flight, settles flat | **`bending-photo-zoom`** (this) | Shared-element travel + vertex bend + lightbox contract, DOM handoff at both ends |

- Composes with a quiet grid reveal on first load (fade/rise, finished before any tap)
  and with `spotlight-hover` dimming *if* the dim resets before the flight starts — a
  dimmed source thumbnail makes the flying copy look brighter than its origin.
- Does not compose with a page-level View Transition on the same navigation, a shader
  hero running behind the gallery, or magnetic/tilt hover on the same thumbnails (the
  tilt transform fights the measured source rect). Pick one stunt per surface.
- Budget reminder: occasional action, one flight at a time. If the product team wants it
  on every list row, that is the signal to route to `15-flip-animation` at frequent
  timing instead.

## What changed from the reel claim

The Charles Liu reel slot shows the idea — a photo zooming open with a bend — but its
internals were not observable, so nothing here is attributed to it: not the segment count,
not the shader form, not the timings. What this skill adds around the observed idea is the
production contract a live site needs and a reel never shows: FLIP geometry measured from
the real lightbox stage, bend amplitude on a `sin(progress * PI)` envelope so both
handoffs are pixel-flat, a scale cap with crossfade beyond ~5x, a labelled DOM fake for
no-WebGL/CORS failure, interrupt-and-reverse, focus trap with focus return, swipe
browsing without bend, and a hard reduced-motion crossfade. Amplitude (0.08 of height),
arc (≤28px) and cylindrical shading (±6%) are synthesis **[S]**, scaled down from
scroll-bend references. The honesty guard for reuse: present this as "shared-element photo
zoom with a WebGL bend, parameters tuned for galleries", never as a recreation of the
reel's exact effect.
