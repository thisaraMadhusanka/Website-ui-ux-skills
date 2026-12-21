---
name: liquid-metal
description: "Build liquid metal \u2014 a chrome/mercury surface or blob that flows and merges like molten metal, rendered as a WebGL shader (raymarched SDF metaballs or a domain-warped fbm height field) over a banded 5-stop chrome ramp. Use for ONE hero focal point per view: a hero background with a scrim, a split-hero blob, a chrome logo or one giant metal word. A CSS chrome-gradient fallback is mandatory, reduced motion freezes it to one still frame, and the SVG filter route is for small logo hovers only \u2014 never hero scale."
---

# Liquid Metal

A surface of molten chrome: it bulges, flows and merges like mercury, catching hard white speculars and black bands as it moves, so the eye reads *metal* — not grey plastic. It is the heaviest effect in this pack and the most unforgettable when it is the one thing on the page: a hero that seems cast rather than designed.

This skill is one effect only. For a full page, combine it with at most 3–4 other effects from the pack (one hero effect maximum), and give this the hero slot outright — metal plus a second spectacle is noise.

## When to use

- A hero background for a brand that should feel engineered and expensive (hardware, audio, automotive, studio), copy on a scrim beside or above it.
- A split hero: restrained copy on one side, the blob on the other.
- A logo lockup or one giant chrome word (≤ ~13 characters) where the metal *is* the brand mark — the Paper-shader pattern.
- The one deliberate exception to "large visuals only": a single capsule CTA with a live chrome rim (the documented Liquid Metal Button).

## When NOT to use

- Small buttons, icons, dividers, card skins — metal is a focal point, not a finish to sprinkle.
- Behind paragraphs or any text without a scrim — moving chrome destroys sustained reading.
- Light, airy, editorial pages: chrome needs near-black/graphite surroundings for its bright rim to separate.
- Low-end-device-first pages without the fallback discipline below — a fullscreen shader is real GPU cost per pixel.
- The SVG `feTurbulence` route at hero scale: no production site does it; it is CPU-bound and janky (see recipe notes).

## Reference examples (researched 2026-12-10)

- **CHROMA (Formwork) — raymarched SDF liquid-metal hero, with full build guide** (raw WebGL GLSL: metaballs fused with smooth-min blend radius **0.6**, 90 march steps, DPR capped at **1.4**, chrome = reflected ray + Fresnel rim, no bloom): https://shellcat-com.github.io/formwork-chroma/guide/
- **Paper — liquid.paper.design / `@paper-design/shaders` LiquidMetal** (the production standard for liquid-metal logos: Poisson-solved edge-gradient texture → WebGL2 shader; defaults **distortion 0.07, refraction 0.015, speed 0.3**): https://liquid.paper.design · https://github.com/tromset/motion-design-toolkit/blob/HEAD/motion-design-toolkit/skills/liquid-logo/SKILL.md
- **Piixpal — Liquid Chrome blob + FreeDesignMD liquid-metal family** (raymarched mercury drop, pointer-following droplet; defaults **quality 0.75**, grain 0.35; every variant ships a non-WebGL CSS fallback): https://piixpal.dvkk.dev/ui/fx-blob · https://freedesignmd.com/blog/liquid-metal-effect

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Shader families | **(a) Raymarched SDF metaballs** = the blob; **(b) domain-warped fbm height field** = surface / logo | Discrete merging forms → SDF; flowing surface or logo bevel → fbm. The recipe ships (b) — cheaper per pixel, safer on mid GPUs. |
| SDF blend | Smooth-min **`smin` radius 0.6–0.7** (mouse ball 0.7) | The blend radius makes separate balls *pour* into each other instead of intersecting. |
| Raymarch budget | **90 steps, one fullscreen triangle, no bloom/post** | Specular + Fresnel only (CHROMA). |
| Chrome ramp | **Banded 5-stop ramp**: `#050505 → #1f1f24 → #5a5a66 → #bdbdc7 → #ffffff` | Sampled by reflection angle. A **hard white specular band + black bands** read as metal; a smooth white→grey→black gradient reads as grey plastic. |
| Chrome cues | **Fresnel rim + sharp specular** over the ramp | `env(reflected) * (0.55 + 0.7 × fresnel) + specular` is CHROMA's lighting in one line. |
| Paper logo defaults | Distortion **0.07**, refraction **0.015**, repetition **2**, edge/contour **0.4**, angle **70°**, **speed 0.3** | A hotter hero variant exists (repetition 6, distortion 0.4) — a variant, not the default. Speed 0 stops the render loop entirely. |
| Motion speed | Logo **0.3** (of 1); blob **1** = its tuned slow morph | Several seconds per visible morph. Shader motion is **aperiodic — no loop point**, a real advantage over keyframed blobs. |
| Pointer role | **Perturbation, not driver**: a droplet/ball that follows and merges in, eased influence ≈ **0.08/frame** | The shader animates itself on a time uniform; GSAP is only used *around* it (scroll reveals). |
| Resolution | **Quality scale 0.75** default; **DPR cap 1.4** (CHROMA) to 2 (Paper) | The single biggest performance lever. |
| Palette variants | Same shader, ramp swap: **gold, titanium, black chrome, oil-slick** | Brand accent appears only in the hottest specular or in UI — never tint the metal body. |
| Typography | Restrained, wide, high-contrast (Syne / Space Grotesk; JetBrains Mono labels); metal word **≤ ~13 characters** | Text sits on a scrim or beside the blob (CHROMA's scrim is soft, left-to-right). |
| SVG filter route | `feTurbulence + feDisplacementMap`, scale ~60 | **Demoted**: small logo/text liquify hovers only, JS-animated `baseFrequency`/seed. Worst performer at size; never a hero route. |
| CSS fallback feel | Morph cycle **6–10s** | The "loop slowly" number belongs to the CSS fallback — banded gradient + morphing blob (goo: blur ~10–20px + contrast ~20–30 on alpha). |

## Build recipe

The recipe ships the **fbm height-field surface** (family b): the shader warps a noise field, derives normals from its gradient, and shades them through the banded chrome ramp with a specular hit and a Fresnel rim. The pointer is an eased perturbation — a swell that follows the cursor and melts back. Around it sit the three production obligations: **resolution scaling (0.75 × DPR capped at 1.4)**, **pause off-screen**, and a **CSS banded-gradient fallback** that appears automatically when WebGL is unavailable.

```html
<section class="lm-hero">
  <canvas class="lm-canvas" aria-hidden="true"></canvas>
  <div class="lm-fallback" aria-hidden="true"></div>
  <div class="lm-scrim" aria-hidden="true"></div>
  <div class="lm-copy">
    <p class="lm-eyebrow">FORGED, NOT DESIGNED</p>
    <h1>Metal that<br>moves like water</h1>
    <p class="lm-sub">Aurora Audio — machined instruments with a liquid soul.</p>
  </div>
</section>
```

```css
.lm-hero { position: relative; min-height: 100svh; overflow: hidden; background: #070708; }
.lm-canvas, .lm-fallback { position: absolute; inset: 0; width: 100%; height: 100%; }
.lm-fallback { display: none; /* shown only if WebGL fails (JS adds .no-webgl) */
  background: linear-gradient(120deg, #050505, #1f1f24 22%, #5a5a66 42%,
    #ffffff 50%, #bdbdc7 56%, #1f1f24 78%, #050505);
  background-size: 220% 220%; animation: lm-pan 9s ease-in-out infinite alternate; }
.no-webgl .lm-fallback { display: block; }
.no-webgl .lm-canvas { display: none; }
@keyframes lm-pan { from { background-position: 0% 40%; } to { background-position: 100% 60%; } }
.lm-scrim { position: absolute; inset: 0;
  background: linear-gradient(90deg, rgba(5,5,6,.78), rgba(5,5,6,.25) 55%, transparent); }
.lm-copy { position: relative; z-index: 2; padding: 18svh clamp(20px, 6vw, 88px); color: #f4f2ed; }
.lm-eyebrow { font: 600 12px/1 "JetBrains Mono", monospace; letter-spacing: .3em; opacity: .75; }
.lm-copy h1 { font: 700 clamp(44px, 7.5vw, 104px)/1.02 "Syne", "Space Grotesk", sans-serif; margin: 18px 0 14px; }
.lm-sub { font: 400 17px/1.55 "Space Grotesk", sans-serif; opacity: .82; max-width: 42ch; }
@media (prefers-reduced-motion: reduce) { .lm-fallback { animation: none; } }
```

```js
const canvas = document.querySelector('.lm-canvas');
const hero = document.querySelector('.lm-hero');
const reducedLM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const gl = canvas.getContext('webgl', { antialias: false, alpha: false });

if (!gl) {
  hero.classList.add('no-webgl'); // mandatory CSS chrome-gradient fallback
} else {
  const VERT = 'attribute vec2 a_pos;void main(){gl_Position=vec4(a_pos,0.0,1.0);}';
  const FRAG = [
    'precision highp float;',
    'uniform vec2 u_res;uniform float u_time;uniform vec2 u_mouse;',
    'float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
    'float noise(vec2 p){vec2 i=floor(p);vec2 f=fract(p);f=f*f*(3.0-2.0*f);',
    ' return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}',
    'float fbm(vec2 p){float v=0.0;float a=0.5;for(int i=0;i<4;i++){v+=a*noise(p);p*=2.03;a*=0.5;}return v;}',
    'float heightAt(vec2 p,float t){',
    ' vec2 q=vec2(fbm(p+t*0.06),fbm(p+vec2(5.2,1.3)-t*0.05));',
    ' vec2 r=vec2(fbm(p+2.0*q+vec2(1.7,9.2)+t*0.04),fbm(p+2.0*q+vec2(8.3,2.8)-t*0.03));',
    ' float h=fbm(p+2.0*r);',
    ' float d=distance(p,u_mouse);h+=0.35*exp(-d*d*3.0);return h;}', // pointer swell (perturbation)
    'vec3 ramp(float t){', // banded 5-stop chrome ramp — hard bands read as metal
    ' vec3 c=mix(vec3(0.020,0.020,0.020),vec3(0.122,0.122,0.141),smoothstep(0.0,0.30,t));',
    ' c=mix(c,vec3(0.353,0.353,0.400),smoothstep(0.30,0.46,t));',
    ' c=mix(c,vec3(1.0),smoothstep(0.46,0.52,t));', // the hard white specular band
    ' c=mix(c,vec3(0.741,0.741,0.780),smoothstep(0.52,0.66,t));',
    ' c=mix(c,vec3(0.020,0.020,0.020),smoothstep(0.80,1.0,t));return c;}',
    'void main(){',
    ' vec2 uv=(gl_FragCoord.xy*2.0-u_res)/min(u_res.x,u_res.y);',
    ' float t=u_time*0.3;', // speed token: 0.3 = logo calm; raise toward 1 for blob energy
    ' float e=0.012;',
    ' float h=heightAt(uv,t);',
    ' vec3 n=normalize(vec3(heightAt(uv+vec2(e,0.0),t)-h,heightAt(uv+vec2(0.0,e),t)-h,e*2.2));',
    ' float envCoord=clamp(0.5+0.75*n.x+0.45*n.y,0.0,1.0);',
    ' vec3 col=ramp(envCoord);',
    ' vec3 vdir=vec3(0.0,0.0,1.0);vec3 ldir=normalize(vec3(0.5,0.7,0.6));',
    ' float spec=pow(max(dot(reflect(-ldir,n),vdir),0.0),42.0);',
    ' float fres=pow(1.0-max(n.z,0.0),2.0);',
    ' col=col*(0.55+0.7*fres)+spec*0.9;', // CHROMA lighting: env*(0.55+0.7*fresnel)+specular
    ' gl_FragColor=vec4(col,1.0);}'
  ].join('\n');

  const compile = (type, src) => {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src); gl.compileShader(sh);
    return sh;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog); gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'a_pos');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const uRes = gl.getUniformLocation(prog, 'u_res');
  const uTime = gl.getUniformLocation(prog, 'u_time');
  const uMouse = gl.getUniformLocation(prog, 'u_mouse');

  const resize = () => { // quality 0.75 x DPR capped at 1.4 — the big performance lever
    const scale = 0.75 * Math.min(window.devicePixelRatio || 1, 1.4);
    canvas.width = Math.max(2, Math.floor(hero.clientWidth * scale));
    canvas.height = Math.max(2, Math.floor(hero.clientHeight * scale));
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  resize();
  window.addEventListener('resize', resize);

  const target = { x: 99, y: 99 }; // parked off-field until the pointer arrives
  const mouse = { x: 99, y: 99 };
  hero.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    target.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    target.y = -(((e.clientY - r.top) / r.height) * 2 - 1);
    target.x *= r.width / Math.min(r.width, r.height);
    target.y *= r.height / Math.min(r.width, r.height);
  });
  hero.addEventListener('pointerleave', () => { target.x = 99; target.y = 99; });

  let running = true, visible = true;
  let elapsed = 0, lastNow = performance.now(); // time accumulates only while frames run,
  const frame = (now) => {                      // so pausing never makes the flow jump
    elapsed += now - lastNow;
    lastNow = now;
    mouse.x += (target.x - mouse.x) * 0.08; // eased pointer influence, per research
    mouse.y += (target.y - mouse.y) * 0.08;
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uTime, elapsed / 1000);
    gl.uniform2f(uMouse, mouse.x, mouse.y);
    gl.drawArrays(gl.TRIANGLES, 0, 3); // one fullscreen triangle
    if (running && visible && !reducedLM) requestAnimationFrame(frame);
  };
  const resume = () => { lastNow = performance.now(); requestAnimationFrame(frame); };
  if (reducedLM) {
    elapsed = 4200; // freeze on a flattering mid-flow frame
    requestAnimationFrame(frame); // renders exactly one still frame, then stops
  } else {
    requestAnimationFrame(frame);
  }
  new IntersectionObserver(([en]) => { // pause off-screen; resume seamlessly
    visible = en.isIntersecting;
    if (visible && running && !reducedLM) resume();
  }).observe(hero);
  document.addEventListener('visibilitychange', () => {
    running = !document.hidden;
    if (running && visible && !reducedLM) resume();
  });
}
```

Notes on the recipe:

- **SDF blob variant:** for discrete merging forms, swap the height field for raymarched SDFs fused with `smin` at blend radius **0.6–0.7**, marched in **90 steps** at the same DPR cap. It costs more per pixel — that is the trade.
- **Logo variant (Paper pattern):** preprocess the logo into an edge-gradient texture (Poisson solve on CPU), then bend animated stripes along its bevel at distortion **0.07** / refraction **0.015** / speed **0.3**. Use the maintained `@paper-design/shaders` package rather than hand-rolling the preprocessing.
- **CSS blob fallback (FreeDesignMD pattern):** a morphing `border-radius` div over the banded gradient, goo wrapper (blur ~10–20px + contrast ~20–30 on alpha), 6–10s cycle. Visibly less "metal" — no true reflections — which is why it is the fallback, not the plan.
- **SVG filter route:** `feTurbulence + feDisplacementMap` (scale ~60) survives only as a small logo/text liquify *hover*, with `baseFrequency`/seed animated from JS.
- **Tuning order:** lower resolution scale first, then the DPR cap, then (SDF) step count. Never remove the fallback to save time.

## Mobile / touch replacement

- Mobile gets the **same shader, tuned down**: resolution scale is the lever (quality 0.75, DPR cap 1.4); some productions ship separately tuned mobile props. The effect is ambient — it needs no touch input.
- Pause discipline matters most on mobile: stop off-screen and on hidden tabs; accumulated time (in the recipe) means resumes never jump.
- The pointer perturbation simply never fires on touch — the flow is autonomous, so nothing is missing. If a device cannot hold the frame rate, degrade honestly to the CSS fallback or a frozen frame — never a chugging 12fps shader.

## Accessibility

- Reduced motion = **freeze, don't remove**: render one still frame (the recipe does exactly this), or swap to the static CSS gradient stand-in. The metal object is often brand content — a still chrome image preserves its meaning with zero motion.
- The canvas is decoration: `aria-hidden="true"` (or `role="img"` with a label when the metal object is standalone content, e.g. a logo).
- Legibility is a design duty, not a user setting: headline copy sits on the scrim or beside the blob, never as small body text over moving chrome. Check contrast against the *brightest* ramp stop the text can sit over mid-flow.
- No information may exist only inside the shader — the same brand content must survive the CSS fallback intact.

## Performance

- This is the pack's expensive effect; the fbm height field shipped here is the cheaper family, and both are governed by the same mitigations: **resolution scale 0.75** and **DPR cap 1.4** set before anything else; **one fullscreen triangle**, no post-processing or bloom (specular + Fresnel do the work); **pause off-screen and on hidden tabs**, with accumulated time so resumes never jump.
- SVG-filter animation is CPU-bound and the worst performer at large sizes — small areas only. The CSS fallback is near-free but visibly flatter; budget it as a fallback, not a tier.

## Do / Don't

- ✅ Do shade with a **banded** 5-stop ramp, a hard specular band and a Fresnel rim.
- ✅ Do keep one metal focal point per view, on near-black, with a scrim under any copy.
- ✅ Do ship the CSS chrome-gradient fallback, the off-screen pause and the still-frame reduced-motion state — all three, always.
- ✅ Do let the shader be aperiodic and autonomous; the pointer only perturbs it.
- ❌ Don't use a smooth white→grey→black gradient — it reads as grey plastic, every time.
- ❌ Don't animate an SVG turbulence filter across a hero, and don't put metal on small buttons (the one chrome CTA is the exception, not the rule).
- ❌ Don't run it unpaused off-screen, at full devicePixelRatio, or behind paragraphs.
- ❌ Don't tint the metal body with the brand accent — accent lives in the hottest specular or the UI.

## Combination notes

- Pairs well with: Magnetic Button (one calm CTA on a metal hero), Text Roll on Hover (quiet nav above the spectacle), Scrolltelling (metal as one pinned graphic state among calmer ones), Curved Wipe Transition (a pour-like reveal into the hero).
- Clashes with: Holographic Card in the same viewport (two light-play surfaces), Image Trail over it (two motion sources fighting), CRT Effect anywhere near it (scanline grit murders the chrome read), a second WebGL effect on the page (GPU budget).
- Page budget: this **is** the hero effect when used — it takes the hero slot, full stop.

## What changed from the original pack recipe

Researched corrections baked into this skill (full evidence in the pack's research file `05-liquid-metal.md`): WebGL confirmed as the primary route, in two families — **raymarched SDF metaballs** (smin **0.6–0.7**, 90 steps, DPR cap **1.4**) and **domain-warped fbm** (Paper defaults: distortion **0.07**, refraction **0.015**, speed **0.3**); the SVG `feTurbulence` route **demoted** to small logo-hover use only — no hero-scale production use exists and it is the worst performer; the smooth white→grey→black gradient **corrected** to a **banded 5-stop ramp with a hard specular band**; "loop 6–10s" reframed — that timing belongs to the **CSS fallback**, while shader motion is aperiodic (speed 0.3–1); "large visuals only" refined to **one focal point per view** (single chrome CTA = documented exception). Added that the original missed: quality 0.75 / DPR cap, pause off-screen, Fresnel + specular as the chrome cues, the **mandatory** CSS fallback, and reduced-motion = one still frame.
