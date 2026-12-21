---
name: ripple-distortion
description: "Build a ripple distortion hero \u2014 drops on an image spawn expanding rings that push the pixels radially outward, then decay back to stillness, rendered in WebGL over a real image. Use for ONE still product or photography hero (perfume, drinks, skincare, portfolios) where a tactile, liquid touch is the delight. Click-first triggering by deliberate design \u2014 continuous mouse-move rippling behind text is a documented readability failure. Perturbance 0.02\u20130.035, drop strength 0.1\u20130.15, static image fallback always underneath, and the shader never mounts under reduced motion or without WebGL. Black lake mode (pack #10): no photograph \u2014 a procedural near-black surface shaded by moon-glint specular only, throttled pointer-move drops, ambient idle drops."
---

# Ripple Distortion

A drop lands on the hero image — a click, a tap, one deliberate automatic drop on load — and a ring expands outward from that point, pushing the pixels radially as the front passes, then fading until the surface is perfectly still again. It is the stone-in-water moment, kept localised and decaying: disturbance, rings, stillness. The recipe below is the stateless ring model (each drop is an independent expanding ring; rings pass through each other and never reflect), which matches the reel's description and suits a still product hero. The height-field water simulation — waves that interfere and reflect — is the documented heavyweight alternative in the notes.

This skill is one effect only. For a full page, combine it with at most 3–4 other effects from the packs (one hero effect maximum) — and this one counts as the page's one heavy WebGL effect. It is not Fluid Sim (a continuous solver the cursor stirs) and not Liquid Metal (a chrome surface morph): a ripple *settles*; the others don't.

## When to use

- A still product hero with liquid/light associations: perfume (the reel's Herbier Blanc — a bottle on paper, in mist), drinks, skincare, cosmetics.
- Photography portfolios and ambient brand heroes where one tactile surface moment carries the page.
- Imagery that is smooth and low-frequency — mist, water, skin, a bottle on paper. Distortion is *felt at edges* on such images, which is precisely why it reads as expensive there.
- Heroes where the interaction should be an occasional event, not a constant state: a drop on load to teach it, drops on click after that.

## When NOT to use

- Behind a headline or body text that must be read, with move-triggered drops. This is the documented production failure (see tokens) — the eye never settles.
- High-frequency, high-contrast imagery (foliage, crowds, text inside the photo): under distortion it turns to mush.
- Touch-first pages in interactive mode: a full-hero touch ripple hijacks scrolling. Tap-only drops, or off.
- Stacked with Fluid Sim or Liquid Metal in the same viewport — three names for the same budget line: one heavy WebGL effect per page.
- Any build where the hero would be blank without WebGL. The real `<img>` stays underneath, always.

## Reference examples (researched 2026-12-10)

- **GetLayers — Herbier Blanc** (the reel's reference; E-commerce template whose catalogue description fixes the art direction the ripple serves: *"A small Lyon perfume house in paper and crimson: a bottle gathered out of mist, a sealed letter, a handwritten note"*): https://getlayers.ai/layer/herbier-blanc — ⚠️ honesty note: GetLayers layer pages expose catalogue copy only to a fetch; the demo does not render, so no shader parameters are claimed from GetLayers itself. The ring behaviour is from the reel; every parameter below comes from the canonical implementations that follow.
- **jquery.ripples by sirxemic** (the canonical WebGL water-ripple implementation; its option vocabulary — `resolution`, `dropRadius`, `perturbance`, `drop(x, y, radius, strength)` — is the de-facto parameter language for this effect): https://github.com/veratechnz/jquery.ripples · tutorial: https://www.geeksforgeeks.org/jquery/how-to-make-water-ripple-effect-using-jquery/
- **dev.to — "Building an interactive WebGL water hero in React — and the four bugs it cost me"** (production post-mortem of jquery.ripples in a real hero: tuned config `resolution 512, dropRadius 24, perturbance 0.026`, manual drops, and the click-first finding this skill is built around): https://dev.to/melissuki/building-an-interactive-webgl-water-hero-in-react-and-the-four-bugs-it-cost-me-4n7f
- **Hugo Elias water algorithm** (the classic two-buffer wave propagation every height-field ripple descends from: `next = (Σ 4 neighbours)/2 − previous`, plus damping): explained at https://www.fourelementscorp.com/en/blog/javascript-animation-mo-phong-vat-ly-phan-1-y-tuong-va-ly-thuyet-toan-hoc
- **Shaders (MengTo) — CursorRipples** (the modern stateless-ring component; its published contract — real `<img>` beneath the canvas, shader disabled for reduced motion and unsupported GPUs — is the fallback spec used below): https://www.skillleaderboard.com/skill/mengto/shaders-cursor-ripples

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Default model | **Model B — stateless expanding rings** | No feedback buffer. Each drop = one ring expanding at a fixed rate, displacement = ring profile × decay; rings don't interact or reflect. Cheaper, calmer, predictable — and literally the reel's vocabulary ("rings that push the pixels outward"). |
| Heavyweight model | **Model A — height-field simulation** | `vel += (avg − h) * 2.0; vel *= damping; h += vel` (≡ Hugo Elias `next = Σneighbours/2 − prev`). Waves propagate, reflect off edges, interfere — true water. Choose only when that behaviour is the point; parameters below. |
| Triggering (production rule) | **Click-first / deliberate drops** — one auto drop on load, then clicks, timed accents, section-entry drops | The plugin default drops continuously on mouse move; the production post-mortem is explicit that move-rippling behind a headline destroys readability and the author switched pointer tracking **off**. If move drops are ever used, throttle them to a minimum travel distance. |
| Perturbance (refraction amount) | **0.02–0.035** for legible heroes | Plugin default 0.03; the tuned production hero went *down* to 0.026; a fork's 0.12 default is demo-grade exaggeration. Herbier-style product heroes live at the low end. |
| Drop radius — move drops | **20–24px** (Model A vocabulary) | Plugin default 20; tuned production 24. Bigger radius = broader, slower-feeling waves. |
| Drop radius — click drops | **32–40px** | Deliberate drops are broader than move drops. In Model B this maps to the ring's band width/speed tuning. |
| Drop strength | **0.1–0.15** | The documented working range for manual drops (0.1 production post-mortem; 0.15 demo). |
| Damping / decay (Model A) | **0.995 per frame** (velocity form) → a drop lives ~2–4s | CPU form `−= value >> 5` (≈ ×0.969) settles faster, ~1–2s. Model B baseline from the Shaders component: `decay 7.3`, `radius 0.6` (normalised units) — a starting point, not a standard. |
| Resolution (Model A) | 256 default (snappier propagation); **512** typical production (smoother, slower) | Higher resolution = smoother rendering but *slower* wave propagation — resolution is secretly the speed control. 512² is the practical hero ceiling. |
| Ring cap (Model B) | **≤ 8–12 concurrent rings** | Cost is proportional to active rings; the recipe caps at 10 and recycles the oldest. |
| DPR cap | **≤ 1.5–2** on the canvas | Plus: lazy-load the WebGL code, pause when off-screen / tab hidden, and (Model A) ideally sleep when the field has settled — the sim otherwise runs every frame whether or not any ripple is alive. |
| Image constraint | **Same-origin or CORS-clean image** | WebGL textures taint on cross-origin images without CORS headers — a real deployment gotcha for CDN imagery (Model A plugins state it outright). |
| Colour | **None of its own** — the effect refracts the image's existing colours | Specular/reflection/iridescence add-ons (an enhanced fork) are a different, louder look. The base effect is colour-neutral. |

## Build recipe

Structure: the hero keeps a real `<img>` (content, fallback, and the texture source); the canvas sits over it and renders the same image with ring displacement. Clicks drop rings; one automatic drop fires when the hero first enters view, to teach the interaction without a label.

```html
<figure class="ripple-hero">
  <img class="rp-source" src="https://picsum.photos/seed/herbier/1600/1000"
       alt="Perfume bottle on paper, in mist" crossorigin="anonymous">
  <canvas class="rp-canvas" aria-hidden="true"></canvas>
  <figcaption class="rp-copy">
    <h1>Herbier Blanc</h1>
    <p>DOM copy in a calm zone — drops are click-only, so this stays readable.</p>
  </figcaption>
</figure>
```

```css
.ripple-hero { position: relative; overflow: hidden; aspect-ratio: 16 / 10; }
.rp-source, .rp-canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.rp-source { object-fit: cover; }
.rp-canvas { cursor: pointer; }
.rp-copy { position: absolute; left: 24px; bottom: 24px; pointer-events: none; }
.rp-copy a, .rp-copy button { pointer-events: auto; } /* overlay content re-enables its own events */
```

```js
const fig = document.querySelector('.ripple-hero');
const img = fig.querySelector('.rp-source');
const canvas = fig.querySelector('.rp-canvas');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const MAXD = 10; // concurrent ring cap (research band 8-12)

function initRipple() {
  if (reduced) return; // static image only — the shader never mounts
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
  if (!gl) return; // plain <img> remains

  const VS = `
    attribute vec2 aPos; varying vec2 vUv;
    void main(){ vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`;

  const FS = `
    precision highp float;
    varying vec2 vUv;
    uniform sampler2D uTex;
    uniform float uTime;        // seconds
    uniform float uAspect;      // width / height
    uniform float uPerturb;     // refraction amount: 0.02-0.035, default 0.028
    uniform vec4 uDrops[${MAXD}]; // xy = drop centre (uv), z = start time, w = strength 0.1-0.15 scaled
    void main(){
      vec2 offset = vec2(0.0);
      for (int i = 0; i < ${MAXD}; i++) {
        vec4 dr = uDrops[i];
        float age = uTime - dr.z;
        if (dr.z < 0.0 || age < 0.0 || age > 3.0) continue;
        vec2 p = (vUv - dr.xy) * vec2(uAspect, 1.0);
        float d = length(p);
        float front = age * 0.45;                       // ring expansion rate (uv/sec)
        float band = exp(-pow((d - front) / 0.055, 2.0)); // gaussian ring profile
        float amp = dr.w * band * exp(-age * 1.4);        // decay with age
        vec2 dir = p / max(d, 0.0001);
        offset += dir * (amp * uPerturb * 2.0);           // push pixels radially outward
      }
      gl_FragColor = texture2D(uTex, vUv + offset);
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
  ['uTex','uTime','uAspect','uPerturb','uDrops'].forEach((n) => { U[n] = gl.getUniformLocation(prog, n); });
  gl.uniform1i(U.uTex, 0);
  gl.uniform1f(U.uPerturb, 0.028); // tuned-hero value; band 0.02-0.035

  const DPR = Math.min(window.devicePixelRatio || 1, 1.5);
  function resize() {
    const r = canvas.getBoundingClientRect();
    canvas.width = Math.max(1, Math.round(r.width * DPR));
    canvas.height = Math.max(1, Math.round(r.height * DPR));
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform1f(U.uAspect, canvas.width / canvas.height);
  }
  resize(); window.addEventListener('resize', resize);

  // Ring buffer of drops; z = -1 marks a free slot.
  const drops = new Float32Array(MAXD * 4).fill(-1);
  let slot = 0;
  const start = performance.now();
  const nowS = () => (performance.now() - start) / 1000;

  function drop(u, v, strength) {
    const i = slot * 4;
    drops[i] = u; drops[i + 1] = v; drops[i + 2] = nowS(); drops[i + 3] = strength;
    slot = (slot + 1) % MAXD;
    gl.uniform4fv(U.uDrops, drops);
  }

  // CLICK-FIRST triggering (the production rule). Move drops stay OFF;
  // if a brand insists, enable them only with a >= 60px travel throttle.
  const MOVE_DROPS = false;
  let lastMove = null;
  function toUv(e) {
    const r = canvas.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height];
  }
  canvas.addEventListener('pointerdown', (e) => {
    const [u, v] = toUv(e);
    drop(u, v, 1.0); // click drop: full strength (shader scales to the 0.1-0.15 band feel)
  });
  if (MOVE_DROPS) {
    canvas.addEventListener('pointermove', (e) => {
      const [u, v] = toUv(e);
      if (lastMove && Math.hypot(u - lastMove[0], v - lastMove[1]) < 0.06) return;
      lastMove = [u, v];
      drop(u, v, 0.55);
    });
  }

  let running = false, raf = 0;
  function frame() {
    if (!running) return;
    gl.uniform1f(U.uTime, nowS());
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    raf = requestAnimationFrame(frame);
  }
  new IntersectionObserver(([entry]) => {
    const was = running;
    running = entry.isIntersecting;
    if (running && !was) {
      raf = requestAnimationFrame(frame);
      drop(0.62, 0.45, 0.8); // one deliberate auto drop teaches the interaction
    } else if (!running) cancelAnimationFrame(raf);
  }, { rootMargin: '200px' }).observe(fig);
}

if (img.complete && img.naturalWidth) initRipple();
else img.addEventListener('load', initRipple);
```

Notes on the recipe:

- **Model A variant (true water):** when interference and edge reflection are the point, use jquery.ripples' parameter set instead — `resolution: 512, dropRadius: 24, perturbance: 0.026, interactive: false`, then fire `drop(x, y, 32, 0.1)` deliberately. It requires WebGL + `OES_texture_float` and a same-origin/CORS-clean image, and its sim pass runs every frame unless you pause it off-screen.
- **Strength mapping:** the recipe's click strength 1.0 is the ring model's normalised amplitude; the research band 0.1–0.15 is Model A's drop-strength vocabulary. The two models' numbers are not interchangeable — what transfers is the *feel*: a click drop should displace enough to notice at the bottle's edges and nowhere near enough to bend a headline.
- **Calm zones:** if copy must overlay the image, place it where drops rarely land (the recipe's copy block is `pointer-events: none` except its own links/buttons, so clicks pass to the canvas *around* it, not through the text block's targets).
- **Sleep discipline:** the ring shader is one pass and cheap, but it still runs only while the hero is near the viewport. Model A builds must additionally sleep when the height field has settled.

## Mobile / touch replacement

- Touch gets **tap-only drops** at most: a tap is a deliberate drop, like a click. Never interactive move-mode on touch — every scroll gesture would become drops and the feel breaks.
- The safer production default on small screens is the static image with no canvas at all; decide per brand, but never let the canvas compete with scrolling.
- The hero remains a normal image in the document flow for layout, SEO and no-JS — the canvas is an enhancement layer over it, never its replacement in the DOM.

## Accessibility

- `prefers-reduced-motion: reduce` = **the shader never mounts.** No auto drops, no pointer drops; the static image shows. Continuous refraction is a vestibular and legibility hazard, not merely a preference — there is no softened variant.
- The canvas is `aria-hidden`; the image keeps its real `alt`; all copy is DOM.
- Drops carry no information and gate nothing: a user who never clicks loses nothing.
- Keep overlay text selectable and links clickable — manage `pointer-events` so the canvas takes drop clicks without swallowing the content layered above it.

## Performance

- Model B cost: one fragment pass, cost proportional to active rings (capped at 10) — noticeably cheaper than any simulation, and the right default for mobile GPUs.
- Model A cost: 2–3 passes per frame over a `resolution²` texture (512² = 262k cells is the practical hero ceiling) plus the display pass — and it runs every frame whether or not a ripple is alive, unless the implementation sleeps.
- Both models: DPR capped (≤1.5 in the recipe), WebGL code lazy-loaded, loop paused off-screen and on hidden tabs.
- Budget this as the page's **one heavy effect**. Do not stack it with Fluid Sim or Liquid Metal in the same viewport.

## Do / Don't

- ✅ Do make drops deliberate: one on load to teach it, then clicks and timed accents.
- ✅ Do keep perturbance at 0.02–0.035 and choose smooth, low-frequency imagery.
- ✅ Do keep the real `<img>` under the canvas in every state — fallback, still, and reduced-motion are the same picture.
- ✅ Do cap concurrent rings and recycle the oldest slot.
- ❌ Don't drop continuously on mouse move behind text — the documented way to make a hero unreadable.
- ❌ Don't reach for the 0.12-perturbance demo settings; that's a fork's showroom exaggeration.
- ❌ Don't ship a CORS-tainted texture or a hero that is blank without WebGL.
- ❌ Don't call this Fluid Sim or Liquid Metal in the index — settling rings, a stirred solver, and a chrome morph are three different skills.

## Combination notes

- Pairs well with: Mask Reveal (cards below the hero enter with the clip+settle while the hero surface stays tactile), Text Roll on Hover and Magnetic Button (calm DOM pointer effects that never touch the canvas), Scroll Text Reveal in a section the drops never reach.
- Clashes with: Fluid Sim (the same budget line and the same "water" read — pick the settling one or the stirred one), Liquid Metal (second heavy WebGL surface), Halftone Shader (two texture-replacement heroes), Pixelate on Move (two pointer-driven image distortions in one viewport).
- Page budget: this **is** a hero effect and the page's one heavy WebGL item. Everything else stays light.

## Mode — Black lake (added 2026-12-15, pack #10)

No photograph underneath: a near-black, mirror-calm lake fills the hero
and the surface *is* the image, shaded only by specular reflection of a
dim sky/moon. Ripples read purely as silver glints where the surface
tilts; flats stay black. Nocturnal, quiet register — the opposite mood
from ambient caustics. This mode runs the height-field model (Model A)
because waves must interfere and reflect; the stateless ring model
cannot do a lake.

**Sim.** Two ping-pong textures, height + velocity:
`vel += (avg4neighbours − height) × 2.0; vel *= damping; height += vel`
(opened production post-mortem). Square grid normalised by longest side
— 512² desktop / 256² mobile — or ripples go oval (opened lesson).
Damping 0.99+ for a 3–5s ripple life (band 0.985–0.995). Damp near
edges ×0.98 so reflected waves don't slosh forever [synthesis].
Half-float targets; fallback is a static black-lake gradient with a
moon glint.

**Shading** [synthesis values]: normal from the height gradient;
specular pow 60–120 toward a fixed moon direction; Fresnel sky tint
#0a0f14 → #1b2733; base near-black #030507. No diffuse term worth
having, no refraction (nothing to refract) — perturbance is replaced by
glint gain, tuned so slopes silver and flats stay black. Headline
contrast is free on black; keep glints dim under the text zone with a
radial mask if needed.

**Triggering — the readability guard.** The reel says "ripples wherever
you point", but unthrottled move-rippling behind text is this skill's
documented production failure. Black lake keeps move drops but throttles
by travel distance: ≥40–60px between drops [synthesis], move drop
radius 20–24px / strength ~0.01, click/tap radius 32–40px / strength
0.1–0.15. Ambient life: one slow auto-drop every 4–7s at a random
point when idle [synthesis] so the lake never looks dead. Sleep the
loop when field energy settles below epsilon with no pointer activity
[synthesis]; pause off-screen. Counts as the page's one heavy WebGL
effect by budget convention despite the cheap sim.

**Mobile / reduced motion.** Tap = drop; drag = throttled drops with
`touch-action: pan-y` (vertical scroll preserved). 256² grid, DPR cap
1.5. Reduced motion: simulation never starts (opened rule) — static
black lake with one frozen ripple ring set pre-rendered, and the "move
to ripple" hint hidden: never instruct an interaction that won't
respond.

**Router:** image under water → default mode; black reflective surface
with moon glints → black lake mode; stirred dye solver → fluid-sim;
bright autonomous caustic nets → ambient-shader-background.

## What changed from the reel's description

The reel's image — cursor drops rings that push pixels outward over the image — survives research, but as one of **two** models, and not the one most "water ripple" code implements. (1) The canonical implementation (jquery.ripples) is a height-field simulation whose waves interfere and reflect; the reel's vocabulary describes the stateless ring model, which this skill makes the default for still product heroes, with Model A's full parameter set kept as the heavyweight option. (2) **No parameters are published by GetLayers** (catalogue copy only); the working numbers — perturbance 0.02–0.035, drop strength 0.1–0.15, radius 20–24px move / 32–40px click, damping 0.995, resolution 256/512 — come from the plugin and a production post-mortem. (3) The single most important correction is a *triggering* rule the reel never mentions: the plugin's default continuous mouse-move rippling was abandoned in production for destroying headline readability — this effect is click-first by definition, with one auto drop on load as the teacher. (4) The reel also never mentions the deployment facts: same-origin/CORS-clean textures only, the static-image fallback ladder, and the reduced-motion off-switch.
- **Pack #10 update (2026-12-15) — Rippling lake:** verdict **variant/mode** — the height-field sim is already this skill's Model A; what's new is register (procedural black surface, specular-only moon glints, no photo), throttled pointer-move triggering with the readability guard, ambient idle drops and edge damping, folded in as Black lake mode above. Evidence in pack #10 research `06-rippling-lake.md` (~/workspace/den-10-effects-pack-10/research/). Reel internals not claimed; synthesis values labelled.
