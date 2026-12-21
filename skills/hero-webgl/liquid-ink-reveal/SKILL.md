---
name: liquid-ink-reveal
description: "Build a liquid ink reveal hero \u2014 a giant black word on warm paper; the cursor spills ink across it, a colourful picture drifts like smoke inside the ink, letters the ink crosses invert to white and lift with a cut-paper shadow, then the ink dissolves leaving a pale residue. Use for a studio/agency identity hero where the name IS the hero. One hero effect only; despite the source template's name there are NO halftone dots in this effect; never use the inside picture for essential content, and ship a static composition under reduced motion."
---

# Liquid Ink Reveal

A name-as-hero identity effect: the studio's word stands huge and black on warm paper. Move the pointer across it and ink spills behind the cursor; inside the ink a colourful picture drifts like live smoke; where the ink crosses the word, the letters turn white and lift off the page with a soft shadow; a moment later the ink dissolves and leaves its pale shadow behind. The word is drawn live from any name, so visitors can type their own brand and watch it re-set.

> **Name warning:** the source template is called "Halftone", but that is the studio/template wordmark — no halftone dot treatment exists anywhere in the seller's description. Do not add dots on the name's authority; that is a different skill (`halftone-shader`).

This skill is one effect only. For a full page, combine it with at most 3–4 other effects from the pack (one hero effect maximum) — and this one *is* the hero effect.

## When to use

- A design studio, agency, or personal-brand hero where the name itself is the visual — monochrome page, colour arriving only as a liquid event.
- Lead-gen play: a "try your brand" input that redraws the word live as visitors type.
- Portfolios where one colourful picture (work, smoke, gradient art) can live inside the ink as a delight layer.

## When NOT to use

- When the inside picture carries essential content — it is hidden until touched and dissolves; essential content must be in the DOM, visible without interaction.
- Long names or thin typefaces: below ~15vw cap height, or with a light weight, the per-pixel inversion is noise. The word needs heavy grotesque glyphs with area to hold the flip.
- Product/SaaS heroes that must explain a feature in the first viewport — this sells identity, not function.
- Alongside `hero-hover-crack-reveal` or `fluid-sim` in the same viewport: same gesture, same budget, competing pointer-chasers.

## Reference examples (researched 2026-12-11)

- **SmartDuke — Halftone template page** (the actual source, opened in full; the effect in the seller's words — ink spill, smoke-drifting picture, lifted white letters, pale residue, word drawn live from any name): https://smartduke.studio/templates/halftone
- **Space UI — Liquid Mask Crossfade** (the cheap single-shader blob branch with real published defaults — radius 0.15, distortion 0.18, noiseScale 5.7, trail persistence 0.65/taper 0.86, idle fade 2s/0.7s; 18 KB, MIT): https://www.spaceui.one/components/liquid-mask-crossfade
- **Ghost Studio — Liquid Reveal** (the heavy fluid-dye-mask branch: velocity 128², dye 512², dye →5% in ≈1.6s, `smoothstep(0.1, 0.35, dye)`, rim offset ×0.56): https://studio-ghost.fr/demos/reveal/index.html
- **Framer Marketplace / Originkit — Liquid Mask Cursor** (commercial equivalents; blob fades when the cursor stops, text/buttons sit on top, pauses off-screen): https://www.framer.com/marketplace/components/liquid-mask-cursor/ · https://www.originkit.dev/components/liquid-mask-cursor

Honesty note: SmartDuke does not disclose which ink engine the template uses, and its demo internals are not linked. The recipe below defaults to the blob branch (verified parameters); the fluid branch is documented with Ghost's verified numbers. Halftone-specific layers (smoke drift, letter lift, residue) are synthesis from the seller's description and are labelled as such in the tokens.

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Ground | Warm paper (cream/off-white) + black word | The only saturated colour lives inside the ink. Restraint is the point. |
| Word | Heavy grotesque, fit-to-width, tight letter-spacing, cap height ≥ ~15vw | Rendered to a canvas texture (redrawn live from any name) so the shader can invert it per-pixel. DOM text cannot be half-inverted. |
| Blob radius | **0.15 UV** | Space UI default. |
| Edge distortion | **0.18**, noise scale **5.7**, noise speed **0.1** | FBM dents the outline so the edge breathes; slow churn, never boiling. |
| Edge softness | **0.06** | Mask boundary blur width (`smoothstep` band). |
| Refraction | **0.14** chromatic at rim | On paper, a soft *darker* wet edge reads better than a white highlight — wet paper darkens. |
| Inner parallax | **0.05 UV** | Inner picture slides against the paper as the pointer crosses. |
| Cursor lerp | **0.06/frame** | The head droplet chases; the tail is a tapered chain. |
| Trail | length **1.08**, persistence **0.65**, taper **0.86** | Droplet spacing / drag memory / head-to-tail ratio. |
| Idle fade | delay **2.0s**, fade in **0.35s**, out **0.7s** | Blob dissolves when the cursor rests or leaves; returns on move. |
| Smoke drift *(synthesis)* | Time-scrolled noise UV offset, amplitude **~0.02–0.05 UV**, cycle of several seconds | The picture moves even when the cursor is still — this is what separates it from a static under-image. |
| Letter inversion *(synthesis)* | `mix(black, white, mask)` over the glyph texture | Only where ink crosses glyphs. |
| Lift shadow *(synthesis)* | Glyph mask sampled at **+4–10px** offset, blurred, alpha ∝ mask | The cut-paper lift. |
| Residue *(synthesis)* | Second decay field at **~3–5× slower** decay than the ink, pale desaturated tint under the ink layer | "Leaves its pale shadow behind" — two-rate decay. |
| Fluid branch (heavy alternative) | velocity **128²**, dye **512²** (mobile 64/256), dye →5% in **≈1.6s**, mask `smoothstep(0.1, 0.35, dye)`, rim offset gradient **×0.56** | Ghost's verified numbers. Only pay this if curl/tearing/pooling is required. |

## Build recipe

One WebGL canvas, one fragment shader (blob branch). Three layers composited per-pixel: paper + black word (canvas texture), the drifting picture inside the ink mask, white lifted glyphs + residue. The ink field is a chain of decaying droplets the JS feeds as uniforms — recent droplets make the ink, older ones make the pale residue, which is how the two-rate decay falls out of one system. Real headline and CTA stay in the DOM above the canvas; the canvas word is decoration.

```html
<section class="ink-hero">
  <canvas id="ink" aria-hidden="true"></canvas>
  <h1 class="sr-only">Halftone Studio</h1>
  <div class="ink-ui">
    <label>Try your brand <input id="brand" maxlength="14" placeholder="Your name"></label>
    <a class="ink-cta" href="#work">See the work</a>
  </div>
</section>
```

```css
.ink-hero { position: relative; min-height: 100svh; background: #f3ead9; overflow: hidden; }
#ink { position: absolute; inset: 0; width: 100%; height: 100%; display: block;
       touch-action: pan-y; } /* horizontal rub spills, vertical scroll escapes */
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.ink-ui { position: absolute; left: 24px; right: 24px; bottom: 24px;
          display: flex; justify-content: space-between; align-items: end; gap: 16px;
          font: 500 14px/1.4 "Inter", sans-serif; color: #141210; }
.ink-ui input { font: inherit; background: transparent; border: 0; border-bottom: 1px solid #14121066;
                padding: 4px 2px; outline-offset: 3px; }
.ink-cta { color: inherit; }
```

```js
const canvas = document.getElementById('ink');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const gl = reduced.matches ? null : canvas.getContext('webgl', { antialias: false });
if (!gl) { /* static fallback: paper + DOM word (see Accessibility) */ }
else {
  const VERT = 'attribute vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }';
  const FRAG = `
    precision highp float;
    uniform vec2 uRes; uniform float uTime; uniform vec2 uPtr;
    uniform sampler2D uWord; uniform sampler2D uPic;
    uniform vec4 uDrops[24]; /* xy = pos (uv), z = ink strength, w = residue strength */
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
    float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
    float fbm(vec2 p){ return noise(p)*.6 + noise(p*2.1)*.4; }
    void main(){
      vec2 uv = gl_FragCoord.xy / uRes;
      float aspect = uRes.x / uRes.y;
      /* ink field: metaball chain of decaying droplets, noise-dented edge */
      float field = 0., residue = 0.;
      for (int i = 0; i < 24; i++) {
        vec2 d = (uv - uDrops[i].xy) * vec2(aspect, 1.0);
        float r = 0.15 * (0.55 + 0.45 * uDrops[i].z);
        float dent = (fbm(uv * 5.7 + uTime * 0.1) - 0.5) * 0.18;
        float fall = smoothstep(r + dent, r * 0.35 + dent, length(d));
        field = max(field, fall * uDrops[i].z);
        residue = max(residue, fall * uDrops[i].w);
      }
      float mask = smoothstep(0.45, 0.45 + 0.06 * 4.0, field);
      /* paper + pale residue shadow */
      vec3 col = vec3(0.953, 0.918, 0.851);
      col = mix(col, vec3(0.82, 0.78, 0.72), residue * 0.55 * (1.0 - mask));
      /* drifting picture inside the ink: smoke drift + pointer parallax */
      vec2 drift = vec2(fbm(uv*3.0 + uTime*0.05), fbm(uv*3.0 - uTime*0.04)) - 0.5;
      vec2 picUv = uv + drift * 0.06 + (uPtr - 0.5) * 0.05;
      vec3 pic = texture2D(uPic, picUv).rgb;
      /* wet rim: darker edge where the mask is mid-transition */
      float rim = mask * (1.0 - mask) * 4.0;
      col = mix(col, pic, mask);
      col *= 1.0 - rim * 0.18;
      /* word: black on paper, white + lifted where ink crosses */
      float glyph = texture2D(uWord, uv).a;
      float shadow = texture2D(uWord, uv - vec2(6.0, -8.0) / uRes).a;
      col = mix(col, vec3(0.08), glyph * (1.0 - mask));            /* black letters */
      col = mix(col, vec3(0.0), shadow * mask * 0.35 * (1.0 - glyph)); /* lift shadow */
      col = mix(col, vec3(1.0), glyph * mask);                     /* white lifted letters */
      gl_FragColor = vec4(col, 1.0);
    }`;
  const sh = (type, src) => { const s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog); gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = (n) => gl.getUniformLocation(prog, n);

  /* word texture: drawn live from any name, fit-to-width, heavy weight */
  const wordTex = gl.createTexture();
  function drawWord(name) {
    const c = document.createElement('canvas'); c.width = 2048; c.height = 1024;
    const x = c.getContext('2d'); x.clearRect(0, 0, 2048, 1024);
    x.fillStyle = '#000'; x.textAlign = 'center'; x.textBaseline = 'middle';
    let size = 640; x.font = `800 ${size}px Inter, sans-serif`;
    const w = x.measureText(name).width;
    if (w > 1900) { size = Math.floor(size * 1900 / w); x.font = `800 ${size}px Inter, sans-serif`; }
    x.fillText(name, 1024, 512);
    gl.bindTexture(gl.TEXTURE_2D, wordTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }
  drawWord('HALFTONE');
  let debounce;
  document.getElementById('brand').addEventListener('input', (e) => {
    clearTimeout(debounce);
    debounce = setTimeout(() => drawWord((e.target.value || 'HALFTONE').toUpperCase()), 150);
  });

  /* inside picture */
  const picTex = gl.createTexture();
  const img = new Image(); img.crossOrigin = 'anonymous';
  img.src = 'https://picsum.photos/seed/inksmoke/1600/1000';
  img.onload = () => { gl.bindTexture(gl.TEXTURE_2D, picTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); };

  /* droplet chain: head chases pointer (lerp 0.06), tail tapers behind */
  const drops = Array.from({ length: 24 }, () => ({ x: .5, y: .5, ink: 0, res: 0 }));
  const ptr = { x: .5, y: .5, active: false, last: 0 };
  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    ptr.x = (e.clientX - r.left) / r.width;
    ptr.y = 1 - (e.clientY - r.top) / r.height;
    ptr.active = true; ptr.last = performance.now();
  });
  canvas.addEventListener('pointerleave', () => { ptr.active = false; });

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = canvas.clientWidth * dpr; canvas.height = canvas.clientHeight * dpr;
    gl.viewport(0, 0, canvas.width, canvas.height);
  }
  addEventListener('resize', resize); resize();

  let raf = 0, lastT = performance.now();
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
    const idle = !ptr.active || now - ptr.last > 2000; /* idleDelay 2.0s */
    /* idle: slow autonomous drift so the hero still shows colour */
    const tx = idle ? 0.5 + Math.sin(now * 0.00021) * 0.28 : ptr.x;
    const ty = idle ? 0.5 + Math.cos(now * 0.00017) * 0.18 : ptr.y;
    const head = drops[0];
    head.x += (tx - head.x) * 0.06; head.y += (ty - head.y) * 0.06;
    head.ink = Math.min(1, head.ink + dt / 0.35); /* fadeIn 0.35s */
    for (let i = 1; i < drops.length; i++) { /* tapered chase: persistence/taper */
      const a = drops[i - 1], b = drops[i];
      b.x += (a.x - b.x) * 0.35; b.y += (a.y - b.y) * 0.35;
      b.ink = a.ink * Math.pow(0.86, i * 0.12);
    }
    drops.forEach((d) => { /* two-rate decay: residue outlives ink ~4x */
      if (idle && !ptr.active) d.ink = Math.max(0, d.ink - dt / 0.7);
      d.res = Math.max(d.res - dt / 3.2, d.ink * 0.8);
    });
    gl.uniform2f(U('uRes'), canvas.width, canvas.height);
    gl.uniform1f(U('uTime'), now / 1000);
    gl.uniform2f(U('uPtr'), head.x, head.y);
    const flat = new Float32Array(24 * 4);
    drops.forEach((d, i) => flat.set([d.x, d.y, d.ink, d.res], i * 4));
    gl.uniform4fv(U('uDrops[0]'), flat);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, wordTex);
    gl.uniform1i(U('uWord'), 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, picTex);
    gl.uniform1i(U('uPic'), 1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  raf = requestAnimationFrame(frame);
  new IntersectionObserver(([e]) => { /* pause off-screen */
    if (e.isIntersecting && !raf) { lastT = performance.now(); raf = requestAnimationFrame(frame); }
    if (!e.isIntersecting && raf) { cancelAnimationFrame(raf); raf = 0; }
  }).observe(canvas);
}
```

Notes on the recipe:

- **Fluid branch (heavy):** if the ink must curl, tear on fast strokes, and pool when slow, swap the droplet field for a Stable Fluids dye mask (Ghost's numbers: velocity 128², dye 512², dye →5% in ≈1.6s, mask `smoothstep(0.1, 0.35, dye)`, rim offset ×0.56) and keep the same composite — paper, drifting picture, inverted/lifted glyphs, residue from a slower second decay of the same dye. The `fluid-sim` skill documents the solver; do not import Ghost's strobe layer (photosensitivity — ship off, always).
- **The word is a texture, not DOM.** That is what allows half a glyph to be white and half black, and what makes "type your brand" possible. Redraw only when the name changes (debounced), never per frame. Fit-to-width: long names shrink.
- **Discoverability:** the idle autonomous drift (or Ghost's slow auto-sweep) shows colour before first touch. A hero that looks like plain paper until hovered will be read as plain paper.
- **The CTA is never under the ink's control:** UI sits in DOM above the canvas, pointer events pass through to real links/inputs.

## Mobile / touch replacement

- `touch-action: pan-y` on the canvas: a horizontal rub spills ink, a vertical swipe still scrolls. Never `touch-action: none` on a production hero — that traps the page (acceptable in a demo, wrong here).
- No hover means no trail: the idle drift carries the hero, and a tap/drag spills locally. SmartDuke claims "Desktop → mobile" responsive but states no mechanism — treat mobile behaviour as your design decision, not theirs.
- Shrink the blob radius slightly and keep the word fit-to-width; on narrow screens the word wraps the composition, so test the longest brand name you allow (`maxlength` on the input).

## Accessibility

- `prefers-reduced-motion: reduce` = **no spill, no drift, no sweep.** Ship the static composition: paper + black word (real DOM heading visible), optionally the colourful picture as a still inset or letters pre-lifted in a fixed composition. The recipe's gate does exactly this — no WebGL context is created.
- The canvas word is decoration: keep a real `<h1>` in the DOM (visually hidden only if the canvas word is showing; fully visible in the static fallback) so screen readers and SEO get the name.
- The inside picture is never essential content and needs no alt text beyond the decorative canvas; anything it communicates must also exist in DOM text.
- Keyboard users get the full page: input and CTA are real elements above the canvas with visible focus. The ink itself is pointer-only delight — nothing is gated behind it.
- No strobe/flash layers, ever (see fluid branch note).

## Performance

- Blob branch: one fragment pass, trivially 60fps; DPR cap 1.5; rAF pauses off-screen (IntersectionObserver) and the idle fade stops churn cost when untouched.
- Fluid branch: multiple full-screen passes at dye 512² — mobile 256/64, Jacobi ~20→12, auto quality scaling. Only pay it for curl/pooling.
- Word texture redraws on name change only; inside picture is one compressed hero texture; smoke drift is UV maths, free.
- No WebGL → static paper + DOM word + the picture as a normal image block. The page must read perfectly with the canvas absent.

## Do / Don't

- ✅ Do keep the page monochrome so colour reads as a liquid event.
- ✅ Do let the picture drift continuously — motion inside the ink is the effect's signature.
- ✅ Do show colour before first touch (idle drift/sweep) so visitors know to play.
- ✅ Do cap the brand input length and fit the word to width.
- ❌ Don't add halftone dots because the template is named "Halftone" — there are none in the source effect.
- ❌ Don't use a static, aligned under-image and call it this effect — that is `hero-hover-crack-reveal`, whose core premise (pixel-aligned pair closing behind you) this effect deliberately violates.
- ❌ Don't trap scroll with `touch-action: none`, and don't block the CTA behind the canvas.
- ❌ Don't import a strobe layer from fluid demos.

## Combination notes

- Boundary rules: aligned photo pair that closes behind you = `hero-hover-crack-reveal`; ink on paper/type with a moving picture inside = this skill; dye distorting the media underneath = `fluid-sim`; luminance-sized dots = `halftone-shader`. Never combine two of these in one viewport — same gesture, same budget.
- Pairs well with: quiet scroll effects below the fold (mask reveal, stacking cards), a magnetic CTA in the hero UI row, text roll in the nav.
- Page budget: this IS the hero effect. Below the fold the page goes quiet; at most 3–4 supporting effects total.

## What changed from the original reel claim

The reel sells "liquid cursor reveal — ink spills, a picture moves inside the blob". Research corrections baked into this skill (full evidence in `research/01-liquid-cursor-reveal.md`): the seller's own template page shows the base layer is **warm paper + a giant black word**, not a photograph, and the picture **drifts like smoke** rather than sitting aligned; letters invert to white and lift with a cut-paper shadow; the ink dissolves leaving a **pale residue** (two-rate decay); and **"Halftone" is only the template name — there are no halftone dots anywhere in the effect**. The seller does not disclose the ink engine, so the skill defaults to the verified single-shader blob parameters (Space UI) and documents the fluid branch with Ghost's verified numbers; smoke-drift, lift-shadow and residue values are labelled synthesis from the seller's description.
