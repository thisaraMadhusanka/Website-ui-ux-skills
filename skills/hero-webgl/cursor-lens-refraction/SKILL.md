---
name: cursor-lens-refraction
description: "Build a cursor lens refraction hero \u2014 a large thin white-outlined circle follows the pointer over a hero photograph and optically bends the same image inside it (convex warp, chromatic fringing peaking at the rim, faint disc), native cursor visible. One WebGL fragment quad, cover UV, smoothed pointer + damped presence. For single-subject heroes needing tactile glass/clarity proof of life (pharma, optics, beauty, drinks). Hero only; never stack with another pointer-chaser; touch off/press-drag; static under reduced motion."
---

# Cursor Lens Refraction

A glass lens over the hero photograph: a large thin-outlined circle follows the smoothed pointer, the photograph bends inside it like light through a convex lens, red/blue fringing appears at high-contrast edges near the rim, and over empty ground the disc reads as a faint brightening. The arrow cursor stays visible inside. Nothing is revealed, trailed, or stirred — the same photograph, optically bent, exactly where the pointer is: a pure function of pointer position, no timeline, no state. That statelessness is the effect's identity.

This skill is one effect only. For a full page, combine it with at most 3–4 other effects from the pack (one hero effect maximum — this *is* the hero effect, and it owns the pointer in the first viewport).

## When to use

- A full-bleed hero photograph with **one strong subject** — hand holding a product, bottle, profile, architecture, macro. Refraction reads at edges.
- Brands whose metaphor is glass, clarity, precision, or optics: pharma/health, eyewear, skincare, drinks, instruments. Nova repeats the circle at every scale — lens, orbit ring, dial, globe — and the lens is where the motif first touches the visitor.
- Calm heroes where the invitation is "touch it" but nothing depends on touching.

## When NOT to use

- Flat gradients/empty sky heroes: no edges to refract, only the faint disc. (Calm ground *around* one saturated subject is the good version.)
- High-frequency detail — foliage, crowds, baked-in small text: warp + fringe turns it to mush.
- Headline or CTA *inside* the shader. Type stays DOM above the canvas, always; refracting type is the FBO/transmission family, a different budget.
- As a cursor replacement — hiding the native cursor makes it a gimmick; the reference keeps the arrow visible.
- Alongside any other pointer-chaser in the same viewport. Two things following the pointer is a fight.
- Touch-first pages as the only interaction (see Mobile).

## Reference examples (researched 2026-12-11)

- **Nova Pharmaceuticals** (observed live; Awwwards nominee, Webflow + GSAP + Three.js/WebGL tags): https://novapharm.com.au — thin white-outlined circle on the pointer over the full-bleed hero photo; image refracted inside, chromatic fringing at hand/capsule edges, faint disc over empty ground, native cursor visible. **Observed behaviour only** — Nova's internals/radius/shader were not inspected and are not claimed; parameters come from the equivalents below or are labelled synthesis.
- **Goodhandover — Chromatic Lens Distortion Shader** (opened in full, MIT; closest equivalent, source of the recipe maths): https://goodhandover.co.uk/web-effects/chromatic-lens-distortion/ — presets Anamorphic `0.48/0.028/0.34`, Fisheye `0.9/0.064/0.58`, Pinch `-0.58/0.018/0.38` (strength/chroma/radius); follow `dt*7`; DPR cap 1.6.
- **Kinetic — In-Shader Mouse Bulge** (opened in full; vertex-bulge family): https://kinetic-seven-taupe.vercel.app/c/ndc-mouse-bulge — aspect-correction warning, damped presence (~0.2s), magnification band (crown displacement `0.12`, smear >`0.3`).
- **Codrops — Mouse-Following Square Lens with Three.js and GLSL** (Tomoyuki Nakata; mirror/search text opened, canonical page not fetched in full): https://tympanus.net/codrops/tag/cursor/ — square mask + second-image reveal variant; confirms the single-quad architecture and that mask shape and inside/outside treatment are independent axes. This skill is the **circle + same-image** combination.
- **14islands Scroll Rig Lens / drei MeshTransmissionMaterial** (search/DeepWiki text opened; source not directly inspected): https://deepwiki.com/14islands/codrops-scroll-rig-tutorial/3.1-lens-component — the heavyweight FBO/transmission family (`ior 1.14`, `thickness 1.4`, `chromaticAberration 0.14` reported); documented as a variant, not the default.
- Supporting, search snippets only (labelled as such): MOTION/LAB Shader Lens Magnifier (press-to-grow, touch-drag) https://motionlab.one/categories/shader · Mad Chaos glass lens trick (independent confirmation of the same warp/CA maths) https://mad-chaos-software.web.app/articles/html5-webgl-effects-tricks

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Architecture | **Single fragment quad, 1 texture, 3 samples/pixel** | Cheapest WebGL hero class; vertex-bulge/FBO are variants. |
| Lens radius | **0.27** aspect-corrected UV (synthesis; band **0.20–0.34**) | ≈140–240px @1440×900; diameter ≈⅓–½ hero height. Full range 0.14–0.68. |
| Strength (warp) | **0.26 convex** (synthesis; band **0.18–0.35**) | 0.48 is a playground bulge; fisheye 0.6–0.9; negative = pinch; **>0.85 destroys detail**. Subject *slides* not *bends* = too high. |
| Chroma | **0.014** (synthesis; band **0.008–0.020**) | Fringe on high-contrast edges only. Default 0.028, fisheye 0.064; **>0.05 + high strength = rainbow mush**. |
| Warp form | `factor = 1 − str·m·(1 − 0.45·rn²)`, `m = smoothstep(rad, 0, r)` | Pull-to-centre convex magnification. Dome variant `−dir·0.06·dome` peaks mid-radius (glass bead). |
| Chromatic aberration | **Re-warp per channel at `str ± ch·3.5`** | Fringe 0 at centre → max at rim, always. Constant offset = glitch. Never tint fringe to palette. |
| Edge blend | `smoothstep(radius, radius·0.78, dist)` | Distortion → identity at boundary; no tearing at the ring. |
| Outline ring | **1px white, ~50%** (band 35–60%), on the boundary | The defining detail — *authored*, DPR-scaled hairline; also hides the seam. |
| Rim / glint | Rim ≤**0.15**, glint ≤**0.3** upper-left (synthesis) | 0.26/0.55 is the louder register. Tint from identity tokens; outline-only is valid. |
| Disc lift | **+0.035** additive inside the lens (synthesis band +0.02–0.05) | Explains the faint bright disc over empty ground. |
| Pointer smoothing | **Exponential follow `dt·7`** (≈0.12/frame) | Raw pointer forbidden. GSAP `quickTo` 0.35–0.5s `power3` equivalent. |
| Presence | **Damped 0→1 / 1→0, ~0.2s** | Grows/retracts, never pops (Kinetic). Warp + ring scale with it. |
| Native cursor | **Visible** | Lens ≠ cursor replacement. |
| Texture fit | **Cover UV after warp**; clamp `0.001…0.999`; ≤2048px | Lens stays circular at any image aspect. CORS-clean only; video ≤720p. |
| DPR cap | **1.6** | Native 3× is waste; warp hides softness. Pause off-screen/tab-hidden. |
| Image choice | One saturated subject, calm ground | Avoid foliage/crowds/baked-in small text. |

## Build recipe

Structure: static `<img>` (content, fallback, alt text), WebGL canvas exactly over it rendering the same photograph through the lens shader, headline/CTA as DOM above both. Canvas `pointer-events: none`, `aria-hidden`; listeners on the section so CTAs stay clickable. Any failure — WebGL, texture, motion permission — and the hero is simply the photograph.

```html
<section class="lens-hero" id="lensHero">
  <img class="lens-hero__img" src="https://picsum.photos/seed/lenshero/1920/1200"
       alt="Hero photograph" crossorigin="anonymous">
  <canvas class="lens-hero__gl" id="lensGl" aria-hidden="true"></canvas>
  <div class="lens-hero__copy">
    <h1>Bringing the subject closer</h1>
    <a class="lens-hero__cta" href="#about">Learn more</a>
  </div>
</section>
```

```css
.lens-hero { position: relative; height: 100svh; overflow: hidden; cursor: auto; }
.lens-hero__img, .lens-hero__gl {
  position: absolute; inset: 0; width: 100%; height: 100%;
}
.lens-hero__img { object-fit: cover; }
.lens-hero__gl  { pointer-events: none; opacity: 0; transition: opacity .4s ease; }
.lens-hero__gl.is-live { opacity: 1; }
.lens-hero__copy { position: relative; z-index: 1; }
@media (hover: none) { .lens-hero { touch-action: pan-y; } }
```

```js
(() => {
  const hero = document.getElementById('lensHero');
  const canvas = document.getElementById('lensGl');
  const img = hero.querySelector('.lens-hero__img');
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
  if (!gl) return;

  const VERT = 'attribute vec2 p; varying vec2 vUv;' +
    'void main(){ vUv = p*0.5+0.5; gl_Position = vec4(p,0.0,1.0); }';
  const FRAG = `
    precision highp float;
    varying vec2 vUv;
    uniform sampler2D uTex;
    uniform vec2  uRes;
    uniform vec2  uPtr;        // lens centre, uv (y up)
    uniform float uAspect;
    uniform float uImgAspect;
    uniform float uRadius;
    uniform float uStrength;
    uniform float uChroma;
    uniform float uPresence;
    uniform float uDpr;
    vec2 coverUv(vec2 uv){
      vec2 s = vec2(min(uAspect/uImgAspect,1.0), min(uImgAspect/uAspect,1.0));
      return clamp((uv-0.5)*s+0.5, 0.001, 0.999);
    }
    vec2 warp(vec2 uv, float str){
      vec2 d = uv - uPtr; d.x *= uAspect;
      float r = length(d);
      float m = smoothstep(uRadius, 0.0, r);
      float rn = clamp(r/uRadius, 0.0, 1.0);
      float factor = 1.0 - str*uPresence*m*(1.0-0.45*rn*rn);
      return uPtr + (uv-uPtr)*factor;
    }
    void main(){
      vec2 d = vUv - uPtr; d.x *= uAspect; // aspect-correct or it's an ellipse
      float dist = length(d);
      vec3 base = texture2D(uTex, coverUv(vUv)).rgb;
      vec3 lens = vec3(
        texture2D(uTex, coverUv(warp(vUv, uStrength + uChroma*3.5))).r,
        texture2D(uTex, coverUv(warp(vUv, uStrength))).g,
        texture2D(uTex, coverUv(warp(vUv, uStrength - uChroma*3.5))).b);
      float inLens = smoothstep(uRadius, uRadius*0.78, dist) * uPresence;
      vec3 col = mix(base, lens, inLens);
      col += 0.035 * inLens; // faint disc
      float rim = exp(-pow((dist-uRadius*0.94)/0.024, 2.0)) * uPresence;
      float glint = smoothstep(0.55,0.95,dot(normalize(d+1e-5),normalize(vec2(-0.6,0.75))));
      col += vec3(0.78,0.92,1.0)*rim*0.12 + glint*rim*0.25;
      float ringW = 1.5*uDpr/uRes.y;
      float ring = smoothstep(ringW, 0.0, abs(dist-uRadius)) * uPresence;
      col = mix(col, vec3(1.0), ring*0.5);
      gl_FragColor = vec4(col, 1.0);
    }`;

  const sh = (type, src) => {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  };
  const vs = sh(gl.VERTEX_SHADER, VERT), fs = sh(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return;
  const prog = gl.createProgram();
  gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = {};
  ['uTex','uRes','uPtr','uAspect','uImgAspect','uRadius','uStrength','uChroma','uPresence','uDpr']
    .forEach(n => U[n] = gl.getUniformLocation(prog, n));

  const tex = gl.createTexture();
  let imgAspect = 1.6, texReady = false;
  const upload = () => {
    if (!img.naturalWidth) return;
    imgAspect = img.naturalWidth / img.naturalHeight;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    texReady = true;
  };
  if (img.complete) upload(); else img.addEventListener('load', upload, { once: true });
  img.addEventListener('error', () => canvas.remove(), { once: true });

  const RADIUS = 0.27, STRENGTH = 0.26, CHROMA = 0.014, DPR_CAP = 1.6;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  const ptr = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, presence: 0, target: 0 };
  let raf = 0, last = performance.now(), visible = true;

  const resize = () => {
    const r = hero.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, DPR_CAP);
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    canvas.dataset.dpr = dpr;
  };
  const setTarget = (e) => {
    const r = hero.getBoundingClientRect();
    ptr.tx = (e.clientX - r.left) / r.width;
    ptr.ty = 1 - (e.clientY - r.top) / r.height;
  };
  const frame = (now) => {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const k = 1 - Math.exp(-dt * 7);
    ptr.x += (ptr.tx - ptr.x) * k;
    ptr.y += (ptr.ty - ptr.y) * k;
    ptr.presence += (ptr.target - ptr.presence) * (1 - Math.exp(-dt * 12));
    if (texReady) {
      gl.uniform2f(U.uRes, canvas.width, canvas.height);
      gl.uniform2f(U.uPtr, ptr.x, ptr.y);
      gl.uniform1f(U.uAspect, canvas.width / canvas.height);
      gl.uniform1f(U.uImgAspect, imgAspect);
      gl.uniform1f(U.uRadius, RADIUS);
      gl.uniform1f(U.uStrength, STRENGTH);
      gl.uniform1f(U.uChroma, CHROMA);
      gl.uniform1f(U.uPresence, ptr.presence);
      gl.uniform1f(U.uDpr, parseFloat(canvas.dataset.dpr || 1));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      canvas.classList.add('is-live');
    }
    const settling = Math.abs(ptr.tx-ptr.x) > 0.0005 || Math.abs(ptr.ty-ptr.y) > 0.0005
                  || Math.abs(ptr.target-ptr.presence) > 0.002;
    if (visible && (ptr.target > 0 || settling)) raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (!raf && visible) { last = performance.now(); raf = requestAnimationFrame(frame); } };

  hero.addEventListener('pointermove', (e) => {
    if (fine.matches) { setTarget(e); ptr.target = 1; kick(); }
    else if (e.buttons) { setTarget(e); kick(); }
  });
  hero.addEventListener('pointerdown', (e) => {
    if (!fine.matches) { setTarget(e); ptr.x = ptr.tx; ptr.y = ptr.ty; ptr.target = 1; kick(); }
  });
  const release = () => { ptr.target = 0; kick(); };
  hero.addEventListener('pointerleave', release);
  hero.addEventListener('pointerup', () => { if (!fine.matches) release(); });
  hero.addEventListener('pointercancel', release);

  new ResizeObserver(() => { resize(); kick(); }).observe(hero);
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) kick(); })
    .observe(hero);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });
  resize(); kick();
})();
```

Notes on the recipe:

- **Aspect correction is the whole game.** `d.x *= uAspect` before `length()` — skip it (or forget it on resize) and the circle is a 1.78× ellipse on 16:9. The bug looks like a design decision, so test resize.
- **Warp in screen space, cover-fit after** (`coverUv(warp(...))`): lens stays circular at any image aspect, canvas crop matches the fallback `<img>` exactly, fade-in invisible.
- **Presence scales everything** — warp, fringe, disc, rim, ring. At presence 0 the shader outputs the base photograph pixel-for-pixel.
- **Discoverability options** (add deliberately): idle ghost-drift sine path (Goodhandover `0.52+sin(t·0.72)·0.24`, `0.50+cos(t·0.58)·0.18`); press-to-grow (MOTION/LAB, snippet-only). Restrained brands: very slow drift or none — the outline already advertises it.
- **Character variants:** dome refraction (glass bead), concave pinch (negative strength), fisheye register (0.6–0.9 / 0.04–0.064 / 0.45–0.58) for playful brands — never behind text.
- **Heavyweight variant:** 3D lens mesh + transmission material over an FBO scene render (14islands/drei; `ior 1.14`, `chromaticAberration 0.14` reported) when behind the lens is live 3D/DOM, not one photograph. Extra scene render every frame; not the default.
- **No-WebGL approximation:** `backdrop-filter` + SVG displacement circle — blur/warp only, no per-channel refraction, phone-GPU cost. The static photograph is the better fallback.

## Mobile / touch replacement

- **Default: off.** No hover, no lens; the static photograph is the mobile experience. Gate hover on `(hover: hover) and (pointer: fine)` — never `maxTouchPoints` (strips touchscreen laptops).
- **Optional press-drag** (in recipe): lens under the finger while pressed, retracts on release, `touch-action: pan-y` mandatory so vertical scroll wins. Only when the hero is explicitly a playground.
- Short hero: shrink radius toward 0.20 rather than letting the disc swallow the subject. Never hijack scroll; never require the lens to read or reach anything.

## Accessibility

- `prefers-reduced-motion: reduce` = **shader never mounts, static hero** (house default). A parked lens (Goodhandover) still implies interaction that isn't there; never ship a "gentler lens" that follows the pointer.
- Canvas `aria-hidden`; real `<img>` + alt underneath; headline/CTAs DOM with normal contrast, kept out of lens travel or strength capped (>0.85 + >0.05 obscures fine text).
- Keyboard users get the complete static hero. Nothing essential only inside/outside the lens. Fringe is spatial, not temporal — no flashing. Native cursor visible, CTAs clickable, lens retracts on leave.

## Performance

- One quad, one texture, 3 samples/pixel — an order of magnitude below a fluid solver or transmission. Still counts as the heavy hero effect because it owns the pointer, not because it costs much.
- DPR cap **1.6**, texture ≤2048px, clamped samples. rAF idle-stops when settled/absent and pauses off-screen or tab-hidden.
- Fallback ladder: WebGL lens → static `<img>` (always underneath, same crop). Never a blank hero, never a hero waiting on the shader. Video texture ≤720p if used.

## Do / Don't

- ✅ One saturated subject, calm ground — edges to bend, quiet elsewhere.
- ✅ Author the 1px outline; signature detail, hides the seam.
- ✅ Damp pointer (`dt·7`) and presence (~0.2s): glass gliding, not a sticker on the cursor.
- ✅ Rim/outline tint from identity tokens; fringe stays physical. Test resize for the ellipse bug.
- ❌ Don't hide the native cursor, and don't let the canvas eat clicks meant for CTAs.
- ❌ Don't use constant RGB offset — fringe must be zero at centre and peak at the rim, or it reads as glitch.
- ❌ Don't push strength/chroma into fisheye territory behind text or over fine detail (>0.85 / >0.05 destroys both).
- ❌ Don't stack it with fluid-sim, ripple, liquid ink, halftone, or an image trail in the same viewport.
- ❌ Don't make content depend on the lens: undistorted photograph = the content, lens = garnish.

## Combination notes

- Router rule: **rings that settle = ripple-distortion · stirred solver = fluid-sim · clean window in a dot field = halftone focus lens · ink reveals another picture = liquid-ink-reveal · outlined disc that bends the same photograph = cursor-lens-refraction.**
- Pairs with quiet DOM motion below the hero (mask-reveal, scroll-text-reveal, stacking cards) and a colour-flood wipe *leaving* the hero (Nova's rising navy horizon): lens owns the hero, flood owns the exit.
- Clashes with any other pointer-chaser in the first viewport (fluid-sim, ripple, liquid ink, halftone, image trail, hover reveal) and with a second WebGL hero on budget.
- Page budget: the hero effect, one per page, first viewport only; inner pages get the static photo or a ring-motif echo, not a second lens.

## What changed from the original observation

Researched from a live observation of Nova Pharmaceuticals (2026-12-11), not a pack recipe (evidence in `research/cursor-lens-refraction.md`). Nova's internals were **not inspected and are not claimed**; observed behaviour is the spec, numbers come from opened equivalents. Goodhandover's warp/CA maths is re-registered downward for the observed restraint (strength 0.48→0.26, chroma 0.028→0.014, rim/glint 0.26/0.55→≤0.15/≤0.3; synthesis, labelled). The faint disc is a small additive lift (+0.02–0.05, synthesis). Kinetic's accidental-ring warning is inverted deliberately: the 1px ring is authored because the outline is the signature. Verdict: **new standalone skill** — ripple settles, fluid remembers, halftone's lens displaces nothing, frosted glass is a CSS lamp, liquid ink reveals a second picture; this bends the same photograph in a persistent outlined disc.
