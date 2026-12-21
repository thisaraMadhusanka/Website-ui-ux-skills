---
name: scroll-driven-3d
description: "Build a scroll-driven 3D particle system \u2014 one fixed WebGL canvas behind the whole page whose tens of thousands of particles re-form per section (morph between formations \u2014 orb, DNA, spiral galaxy, blooming flower) and/or stream along a 3D path as the user scrolls. Use as a site-wide identity system on dark, premium, SaaS/agency pages, with tiered particle counts by device capability. Never bake in unverified reel particle counts, never let first paint wait for the engine, and ship a complete flat design if WebGL or the engine never starts."
---

# Scroll-Driven 3D (Particles)

One particle system for the whole site. A fixed canvas sits behind every section; as the visitor scrolls, the cloud pours from one formation into the next — a ring that folds into a logo, a logo that opens into a stream, a stream that settles into a constellation — so the page reads as one continuous 3D system instead of stacked sections. Two production models blend together: **morph** (every formation is a position attribute uploaded once; a scroll-controlled uniform blends them in the vertex shader, with per-particle delay so the change pours through the cloud like liquid) and **stream** (particles store only position-along-length, angle and radius, and the shader rebuilds a flowing tube that can swell at story beats).

This skill is one effect only. For a full page, combine it with at most 3–4 other effects from the packs (one hero effect maximum) — and note this system *is* site-wide: it replaces, not accompanies, other WebGL hero effects.

## When to use

- A dark, premium site (SaaS, agency, product story) where one continuous visual identity across all sections is the design idea itself.
- Brands whose story has chapters that map to formations: mark → product clusters → process stream → ecosystem constellation → calm field.
- Pages whose copy is fully designed and readable without the canvas — the particles are the accent, never the content.

## When NOT to use

- Light-background pages. Additive blending only glows on black/near-black; on white the system is invisible at best, mud at worst.
- As a hero-only background. Deployed in one section it collapses into a generic particle hero — the scroll-driven re-forming *is* the effect.
- Content-dense, conversion-first or accessibility-critical pages where a permanent ambient canvas behind text competes with reading.
- When first paint would wait for Three.js or shader compilation. The engine lazy-loads after idle, or it doesn't ship.
- With rainbow particle colours, big bright points, or a bloom pass to fake glow — all demo tells (see tokens).

## Reference examples (researched 2026-12-10)

- **GetLayers — Relay** (the reel's reference): https://getlayers.ai/layer/relay — opened 2026-12-10. Honesty note: the live WebGL canvas does not render in a text fetch; only the page's own copy is verified. That copy supports **one stream of light running the whole length of a black + lime SaaS page**, resolving into logo formations at beats. **The page never mentions particles, a particle count, or a 3D path — the reel's "~36,000 particles" is narration only and is NOT used as a fact anywhere in this skill.** No parameters are published on the page.
- **Lazy Devs Agency — "How we built this site: a living particle system"** (production agency site running exactly this pattern, with real code and measured numbers — the best-documented reference): https://lazydevsagency.com/blog/how-we-built-this-site
- **SmartDuke Studio — "Three.js Particle Morphing on Scroll: The Complete Technique"** (the canonical morph recipe — shader blending, per-particle delay, capacity numbers): https://smartduke.studio/guides/threejs-particle-morph-on-scroll
- **Codrops — "How to Build Cinematic 3D Scroll Experiences with GSAP"** (the sibling camera-director model over a 3D scene): https://tympanus.net/codrops/2025/11/19/how-to-build-cinematic-3d-scroll-experiences-with-gsap/

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Particle count — desktop | **18,000** (measured production) | Capacity is not the limit (~90,000 runs on a laptop) — battery, heat and point-size discipline are. |
| Particle count — low-core | **~11,000** (≤4 cores) | Decided once at startup from `navigator.hardwareConcurrency` + pointer type. |
| Particle count — phone | **~7,000** | Or ≈⅓ of desktop below 768px (SmartDuke's rule). DPR capped on all tiers. |
| Data model | One position attribute **per formation**, same count, uploaded **once**; blend in the vertex shader | A morph costs one uniform change per frame. Never recompute or re-upload positions on the CPU. |
| Per-particle stagger | Random delay attribute; personal progress = `clamp(k × (1 + S) − delay × S, 0, 1)`, **S ≈ 0.5** | This pour, not a crossfade, is what makes it look expensive. |
| Flight path | Straight mix + outward arc: offset along a random direction × `sin(progress)` | Particles travel on curves, not straight lines. |
| Stream variant | Per particle store (length-position, angle, radius); shader builds the tube; swell radius at story beats | Scroll can drive the flow offset; CPU sends only time + weights per frame. |
| Scroll wiring (trigger style) | ScrollTrigger `start: "top 55%"`, `end: "bottom 45%"` — the section holding the viewport's middle wins; formation **weights tweened** with `expo.inOut` | LazyDevs production pattern. Not scrubbed 1:1. |
| Scroll wiring (scrub style) | Progress drives the blend uniform directly; morph **starts while the next section is below the viewport and completes as it reaches the top**, then holds while copy is read | Morphing "inside" a section means every section shows the previous shape. |
| Smooth scroll | **Lenis, lerp 0.1**, wired into GSAP's ticker | Native scroll stays the source of truth; all triggers read the same smoothed position. |
| Rendering | `THREE.Points`, **additive blending, depthWrite off**, small dim points | Brightness is a density illusion — overlapping points make the bright cores. Large bright points saturate into a white blob. |
| Outline discipline | **30–50%** of particles exactly on the shape's outline; the rest a uniform fill | A uniform fill alone reads as fog. |
| Glow | **Halo second pass**: same geometry, points 3–4× larger, near-transparent | Reads as light at ~2× point cost — far cheaper than a bloom pass. No bloom. |
| Placement | Desktop: formations offset into the layout's open half. Phone: behind content, smaller, dimmer | Content never moves to accommodate the canvas. |
| Loading | Dynamic import on `requestIdleCallback`, after first paint; zero runtime network requests for visuals (formations generated in code) | Measured reference result: LCP ≈0.18s at 4× CPU throttle, CLS 0. |
| Formation sampling | Rasterise the real SVG/font glyphs via offscreen canvas pixel readback; wait for font load first | Never hand-place points for a logo or letterform. |

## Build recipe

Three.js points with two formations blended in a custom shader (extend the formation list the same way — one extra attribute per formation), ScrollTrigger weight tweens in the researched trigger style, Lenis smoothing, tiered counts, halo pass, idle-time lazy start. The stream variant is covered in the notes.

```html
<canvas id="particles-canvas" aria-hidden="true"></canvas>
<main class="content">
  <section data-signal="0"><h1>One stream, whole site</h1><p>…</p></section>
  <section data-signal="1"><h2>Services</h2><p>…</p></section>
  <section data-signal="0"><h2>Calm field</h2><p>…</p></section>
</main>
```

```css
#particles-canvas { position: fixed; inset: 0; width: 100%; height: 100%; z-index: 0; pointer-events: none; }
body { background: #050505; }
.content { position: relative; z-index: 1; color: #f4f2ed; font-family: "Inter", sans-serif; }
.content section { min-height: 100svh; max-width: 620px; padding: 16svh 24px; }
.content h1, .content h2 { font-family: "Space Grotesk", sans-serif; }
```

```js
// SCROLL-DRIVEN 3D — fixed particle canvas, formations blended in the vertex shader.
// The whole engine is a dynamic import after idle: first paint never waits for it.
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function pickCount() {
  const cores = navigator.hardwareConcurrency || 4;
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  if (coarse || window.innerWidth < 768) return 7000;
  if (cores <= 4) return 11000;
  return 18000; // measured production desktop tier — NOT the reel's unverified 36,000
}

async function start() {
  const THREE = await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js');
  const gsap = window.gsap; // GSAP + ScrollTrigger load as classic CDN scripts in the head; see notes.
  if (!THREE || !gsap) return; // flat dark design remains — a complete page
  gsap.registerPlugin(window.ScrollTrigger);

  const canvas = document.getElementById('particles-canvas');
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'high-performance' });
  } catch (e) { return; } // no WebGL -> engine never starts, flat design remains
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.z = 14;

  const COUNT = pickCount();
  const SPREAD = 0.5; // per-particle delay spread S

  // Formation A: a ring. Formation B: a stream-like S-curve band. Same count, uploaded once.
  function ringFormation(count) {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const onOutline = i % 2 === 0; // ~50% on the outline, rest filled
      const a = Math.random() * Math.PI * 2;
      const r = onOutline ? 4.2 : 4.2 * Math.sqrt(Math.random());
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = Math.sin(a) * r;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 0.6;
    }
    return pos;
  }
  function streamFormation(count) {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const t = Math.random(); // position along length
      const x = (t - 0.5) * 16;
      const y = Math.sin(t * Math.PI * 2.2) * 2.4 + (Math.random() - 0.5) * (0.5 + Math.sin(t * Math.PI) * 0.9);
      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 1.2;
    }
    return pos;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(ringFormation(COUNT), 3));
  geometry.setAttribute('aNext', new THREE.BufferAttribute(streamFormation(COUNT), 3));
  const delays = new Float32Array(COUNT), dirs = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) {
    delays[i] = Math.random();
    const th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1), rr = 0.6 + Math.random() * 1.4;
    dirs[i * 3] = Math.sin(ph) * Math.cos(th) * rr;
    dirs[i * 3 + 1] = Math.sin(ph) * Math.sin(th) * rr;
    dirs[i * 3 + 2] = Math.cos(ph) * rr;
  }
  geometry.setAttribute('aDelay', new THREE.BufferAttribute(delays, 1));
  geometry.setAttribute('aDir', new THREE.BufferAttribute(dirs, 3));

  const uniforms = {
    uProgress: { value: 0 },
    uTime: { value: 0 },
    uSize: { value: 26.0 },
    uHalo: { value: 0.0 },
    uColor: { value: new THREE.Color('#b6ff3d') }, // Relay-style lime on black
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 1.75) }
  };
  const vertexShader = `
    attribute vec3 aNext;
    attribute float aDelay;
    attribute vec3 aDir;
    uniform float uProgress;
    uniform float uTime;
    uniform float uSize;
    uniform float uHalo;
    uniform float uPixelRatio;
    varying float vP;
    void main () {
      float p = clamp(uProgress * (1.0 + ${SPREAD.toFixed(2)}) - aDelay * ${SPREAD.toFixed(2)}, 0.0, 1.0);
      p = p * p * (3.0 - 2.0 * p);
      vP = p;
      vec3 pos = mix(position, aNext, p);
      pos += aDir * sin(p * 3.14159) * (1.0 - uHalo);
      pos.y += sin(uTime * 0.6 + aDelay * 40.0) * 0.05 * (1.0 - uHalo);
      vec4 mv = modelViewMatrix * vec4(pos, 1.0);
      gl_Position = projectionMatrix * mv;
      float size = uSize * (uHalo > 0.5 ? 3.5 : 1.0);
      gl_PointSize = size * uPixelRatio / -mv.z;
    }`;
  const fragmentShader = `
    uniform vec3 uColor;
    uniform float uHalo;
    varying float vP;
    void main () {
      vec2 uv = gl_PointCoord - 0.5;
      float d = length(uv);
      float alpha = smoothstep(0.5, 0.0, d);
      alpha *= (uHalo > 0.5) ? 0.05 : 0.55;
      gl_FragColor = vec4(uColor, alpha);
    }`;
  const material = new THREE.ShaderMaterial({
    uniforms, vertexShader, fragmentShader,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  });
  const points = new THREE.Points(geometry, material);
  points.position.x = window.innerWidth >= 1024 ? 2.6 : 0; // formations live in the layout's open half
  scene.add(points);

  // Halo pass: same geometry, points 3-4x larger, near-transparent — glow without bloom.
  const haloUniforms = THREE.UniformsUtils.clone(uniforms);
  haloUniforms.uHalo.value = 1.0;
  haloUniforms.uColor.value = new THREE.Color('#b6ff3d');
  const halo = new THREE.Points(geometry, new THREE.ShaderMaterial({
    uniforms: haloUniforms, vertexShader, fragmentShader,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  }));
  halo.position.copy(points.position);
  scene.add(halo);

  // Scroll wiring — trigger style: the section holding the viewport's middle wins.
  const state = { progress: 0 };
  function applyProgress() {
    uniforms.uProgress.value = state.progress;
    haloUniforms.uProgress.value = state.progress;
  }
  document.querySelectorAll('[data-signal]').forEach((section) => {
    const target = parseFloat(section.dataset.signal);
    window.ScrollTrigger.create({
      trigger: section,
      start: 'top 55%',
      end: 'bottom 45%',
      onToggle: (self) => {
        if (self.isActive) gsap.to(state, { progress: target, duration: 1.4, ease: 'expo.inOut', onUpdate: applyProgress, overwrite: 'auto' });
      }
    });
  });

  // Smooth scroll: Lenis lerp 0.1 on the GSAP ticker (load lenis via CDN script; optional but researched).
  if (window.Lenis) {
    const lenis = new window.Lenis({ lerp: 0.1 });
    lenis.on('scroll', window.ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  const clock = new THREE.Clock();
  let visible = true;
  document.addEventListener('visibilitychange', () => { visible = !document.hidden; });
  renderer.setAnimationLoop(() => {
    if (!visible) return;
    const t = clock.getElapsedTime();
    if (!reduced) { uniforms.uTime.value = t; haloUniforms.uTime.value = t; }
    renderer.render(scene, camera);
  });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    const pr = Math.min(window.devicePixelRatio, 1.75);
    renderer.setPixelRatio(pr);
    uniforms.uPixelRatio.value = pr; haloUniforms.uPixelRatio.value = pr;
    points.position.x = window.innerWidth >= 1024 ? 2.6 : 0;
    halo.position.copy(points.position);
  });
}

if ('requestIdleCallback' in window) requestIdleCallback(() => start(), { timeout: 2000 });
else window.addEventListener('load', () => setTimeout(start, 200));
```

Notes on the recipe:

- **Scripts:** in the assembled single file, load GSAP + ScrollTrigger (and optionally Lenis) as classic CDN scripts in the head — `https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js`, `.../ScrollTrigger.min.js`, `https://cdn.jsdelivr.net/npm/lenis@1.1.14/dist/lenis.min.js` — and Three.js as the module import inside `start()`, exactly as written. The dynamic import is the lazy-load mechanism; do not move Three.js to the head.
- **More formations:** add one attribute per formation (`aNext2`, …) and either chain two-formation blends or move to LazyDevs' weight model (a weights uniform array, positions summed by weight). Keep the same-count, upload-once rule either way.
- **Logo/glyph formations:** generate positions by drawing the real SVG/text to an offscreen canvas, reading back pixels, and sampling points from the filled pixels (30–50% from the outline). Wait for `document.fonts.ready` before sampling text.
- **Scrub variant:** replace the ScrollTrigger tweens with one scrubbed trigger whose progress writes `state.progress` directly — and obey the timing rule: the morph completes as its section reaches the top, then holds.
- **Reduced motion in this recipe:** the engine still loads (it is scroll-driven, user-controlled motion), but `uTime` never advances — no idle drift, no autonomous movement. For the strictest reading of the preference, skip `start()` entirely under reduced motion; both positions are documented in Accessibility — pick one per project and be consistent.

## Mobile / touch replacement

- Tier the count down, don't just shrink the canvas: **~7,000 on phones / ~11,000 on ≤4-core** machines, DPR capped. Roughly a third of desktop below 768px.
- Formations move **behind** the content on phones — smaller and dimmer — so they never compete with text. There is no layout change and no separate mobile design; the flat dark page is already the design.
- Hover/cluster interactions gate on a precise pointer only. Phones get the scroll-driven formations and nothing else; scroll is the input.
- If WebGL is unavailable or the context fails, the engine never starts and the flat dark design remains — complete, readable, shippable.

## Accessibility

- The canvas is `aria-hidden`, fixed behind content, `pointer-events: none`. Every section's copy is server-rendered DOM: readable before the engine loads, and complete if it never loads. No number, heading or control is ever rendered by the particle system.
- Reduced motion — the researched positions: SmartDuke's is that *time-based* animation stops (idle drift, orbiting, sweeps) while **scroll-driven formation change may stay**, because it is directly user-controlled like scrolling itself. The safe pack default is stricter: static first formation or no canvas, no autonomous motion. This recipe implements the middle path (scroll morph allowed, time frozen) and documents the strict alternative — choose deliberately, per project.
- Formation changes must never move, hide or reflow content (CLS 0 is a hard budget in the reference production). Any control that influences the system (hover a service, tint its cluster) is a real link/button that works fully without the canvas.

## Performance

- The shader-blend architecture is near-free per frame: all formation data is uploaded once; the CPU sends a handful of uniforms. The real costs are **fill rate** (additive points overdraw — point *size* and DPR matter more than count), the halo double-draw (~2× point cost, still far cheaper than bloom), and payload/compile — mitigated by idle-time lazy loading.
- Pause when the tab is hidden; on single-section builds also pause off-screen. Never run the loop for a canvas nobody can see.
- Budgets from the reference production: LCP ≈0.18s at 4× CPU throttle, CLS 0, zero runtime network requests for the visuals (formations are generated in code — no textures, models or video to fetch).
- Count discipline: 18k/11k/7k tiers are *measured*; the often-quoted ~90k laptop figure is a capacity ceiling, not a target. Battery and heat are the real constraints.

## Do / Don't

- ✅ Do upload every formation once and blend in the shader; let per-particle delay (S ≈ 0.5) and the `sin(progress)` arc do the "expensive" feeling.
- ✅ Do keep points small and dim, 30–50% on outlines, one hue + halo pass for glow.
- ✅ Do lazy-load the engine on idle, keep copy complete without it, and tier counts by capability.
- ✅ Do place formations in the layout's open space; on phones, behind content.
- ❌ Don't quote or target the reel's 36,000 — it is unverified; the tiered 18k/11k/7k model is the researched pattern.
- ❌ Don't recompute positions in JS per frame, re-upload buffers on scroll, or add a bloom pass.
- ❌ Don't use it as a hero-only background, on a light page, or with rainbow/large/bright points.
- ❌ Don't let a hover interaction be the only way to reach what a formation represents.

## Combination notes

- Pairs well with: Scroll Text Reveal (DOM manifesto over the calm-field formation), Mask Reveal and Stacking Cards as section content above the canvas, Magnetic Button (the one CTA, unaffected by the canvas), Pinning used sparingly for a non-particle showcase elsewhere.
- Clashes with: Fluid Sim and Liquid Metal (a second heavy WebGL system — pick one identity), Image Sequence on Scroll (two scroll-hijacking heavyweights), Halftone Shader over the same sections (two full-screen shader layers), CRT Effect (its flicker over a particle field is noise on noise).
- Page budget: this is the page's **hero effect and heavy effect combined, site-wide**. Everything else must be light DOM effects.

## Variant — Particle assembly / object formations (added 2026-12-11)

From pack #3 research into SmartDuke's "Particle assembly" (Nova) reel effect: the same morph-between-formations engine, but the formations are a **named object with a story role** (orb → DNA strand → gravity point → orbit ecosystem) instead of a backdrop accent, plus an optional **load-in assembly driver**. SmartDuke's own guide (https://smartduke.studio/guides/threejs-particle-morph-on-scroll) documents Nova as built exactly this way — two position attributes, shader `mix()`, per-particle delay S ≈ 0.5, `sin(progress)` arc, additive dim points, ~⅓ count below 768px — and the Nova demo's verified copy (https://studio.smartduke.com/demo/nova) confirms scroll chapters, not a one-shot load-in. Nothing about the architecture, tiers (18,000 / 11,000 / 7,000), wiring, mobile or fallback rules changes; what follows is the genuinely new material.

**Object-centric staging + headline-naming rule.** The object is the hero visual, centred and large on a clear stage; copy is written formation-first and **each headline literally names its formation** (Nova: "Proof, written into our *DNA*", "One centre of *gravity*", one italicised accent word, quiet eyebrow above, stats/body kept clear of the silhouette). If a chapter's formation doesn't illustrate its headline, cut the chapter. Type stays DOM, never particles; on phones the object goes behind content, smaller and dimmer — copy legibility wins. Colour discipline is unchanged (one hue family, small dim points, brightness from density, halo pass not bloom), with one sanctioned exception: a **two-tone strand split** for DNA (strand A / strand B in two related hues, rungs neutral and dimmer), optionally blended per formation on the same progress uniform. Never a rainbow hue ramp.

**Parametric object generators.** Two generators the base recipe lacks, in the same `*Formation(count)` style. DNA: **turns 2–3** (both researched generators use 2; more reads as a spring), **height ≈ 1.5× diameter** (pitch ≥ ~0.9× diameter or strands collide), strands phase-offset by π, allocation **55–65% strands / 25–35% rungs / 5–15% dust sleeve** — rungs are what make it DNA instead of two springs (a rung every 30–45° of twist, 8–12 per turn, straight interpolation between strand points, slightly dimmer), strand radial jitter a tube of ~2–4% of R. Orb: **Fibonacci sphere shell 60–70%** (golden angle ≈ 2.39996 rad) + **volume fill `R × cbrt(random)`** for the rest — pure shell reads as a wireframe globe, pure volume as fog.

```js
// Object formations for the assembly variant — same count, uploaded once, like the base recipe.
function orbFormation(count, R = 3) {
  const pos = new Float32Array(count * 3);
  const shell = Math.floor(count * 0.65);          // 60–70% Fibonacci shell, rest volume fill
  for (let i = 0; i < count; i++) {
    let r, y, a;
    if (i < shell) {
      y = 1 - (i / (shell - 1)) * 2;               // even coverage, top to bottom
      a = i * 2.39996;                             // golden angle
      r = R;
    } else {
      y = Math.random() * 2 - 1;
      a = Math.random() * Math.PI * 2;
      r = R * Math.cbrt(Math.random());            // uniform volume, glowing core
    }
    const ring = Math.sqrt(Math.max(0, 1 - y * y));
    pos[i * 3] = Math.cos(a) * ring * r;
    pos[i * 3 + 1] = y * r;
    pos[i * 3 + 2] = Math.sin(a) * ring * r;
  }
  return pos;
}
function dnaFormation(count, R = 1.6) {
  const pos = new Float32Array(count * 3);
  const turns = 2.5, H = R * 3;                    // turns 2–3; height ≈ 1.5× diameter
  const nStrand = Math.floor(count * 0.6);         // strands 55–65%
  const nRung = Math.floor(count * 0.3);           // rungs 25–35% — the rest is dust sleeve
  const strandPoint = (t, phase) => {
    const th = t * turns * Math.PI * 2 + phase;
    return [Math.cos(th) * R, (t - 0.5) * H, Math.sin(th) * R];
  };
  for (let i = 0; i < count; i++) {
    let p;
    if (i < nStrand) {
      const strand = i % 2, t = Math.floor(i / 2) / (nStrand / 2); // height-ordered (correspondence)
      p = strandPoint(t, strand * Math.PI);
      const jitter = R * 0.03;                     // tube thickness ~2–4% of R
      p = p.map((v) => v + (Math.random() - 0.5) * 2 * jitter);
    } else if (i < nStrand + nRung) {
      const j = i - nStrand;
      const rungCount = Math.round(turns * 10);    // a rung every ~36° (band: 30–45°, 8–12/turn)
      const t = (j % rungCount) / rungCount;       // which rung…
      const s = Math.random();                     // …and where along it
      const a = strandPoint(t, 0), b = strandPoint(t, Math.PI);
      p = a.map((v, k) => v + (b[k] - v) * s);
    } else {
      const a = Math.random() * Math.PI * 2;       // dust sleeve: loose cylinder, very dim
      const r = R * (1.05 + Math.random() * 0.35);
      p = [Math.cos(a) * r, (Math.random() - 0.5) * H, Math.sin(a) * r];
    }
    pos.set(p, i * 3);
  }
  return pos;
}
```

**Correspondence ordering.** Assign particles to formations in a consistent order (height/angle-sorted, as the generators above do) so neighbours in the orb land near each other in the DNA. Random correspondence makes the morph read as static noise mid-flight.

**Per-formation shader rotation.** Rotate each formation by its own angle in the vertex shader *before* blending (SmartDuke guide §4), so the helix spins about its own axis while the orb only sways, with no unwinding between chapters. A helix must rotate about its axis to read as 3D; rotating the whole cloud (the base recipe's drift) is not a substitute.

```glsl
// In the vertex shader, replacing the plain mix(position, aNext, p):
vec3 rotY(vec3 v, float a) {
  float c = cos(a), s = sin(a);
  return vec3(c * v.x + s * v.z, v.y, -s * v.x + c * v.z);
}
// uAngleA / uAngleB advance at each formation's own rate (helix spins, orb sways):
vec3 pos = mix(rotY(position, uAngleA), rotY(aNext, uAngleB), p);
```

**Load-in assembly driver (the one new driver).** When there is one object and no chapters (product hero, logo reveal), make formation A a wide scatter cloud and tween the same progress uniform with time instead of ScrollTrigger: **~2.2–2.8s total, expo-out, S ≈ 0.5 stagger**, copy fading in over the last third — never gated on assembly finishing, readable from first paint. Then idle rotation only; don't also scroll-morph it unless chapters exist. Start as early as idle loading allows — a late assembly after the visitor has started reading is worse than none; if it can't start promptly, show the formed object statically. **Reduced motion = pre-formed**: the object is simply present, fully assembled, from first paint, no autonomous motion.

```js
// Load-in assembly: scatter (position) → object (aNext), time-driven. Reuses state/applyProgress.
if (reduced) {
  state.progress = 1; applyProgress();             // pre-formed, no assembly motion
} else {
  gsap.to(state, { progress: 1, duration: 2.5, ease: 'expo.out', onUpdate: applyProgress });
}
```

**Count warning, again.** The reel's "90,000 dots" is **not Nova's count** — it is the capacity ceiling from SmartDuke's own guide FAQ ("around ninety thousand points run comfortably on a laptop"), repurposed as narration; the demo page states no count. A helix is two 1D curves plus rungs: even the 7,000 phone tier is already ~0.7 points per pixel of strand arc, and at 90k additive saturation clips the strands to white and destroys the structure, on top of fill-rate, battery and heat cost. Tiered counts stand; never state or target 90,000.

## Variant — Galaxy formation / orb → spiral (added 2026-12-14)

From pack #6 research into Den Kravchu's "particle morph" reel effect (GetLayers demo **Vesper**; catalogue copy opened 2026-12-14 — marketing only, no parameters or counts published, internals never claimed): a cloud "breathes as an orb, blows open into a spiral galaxy, and gathers itself into a thinking brain" in mint + violet on dark, dark-SaaS register. That is the assembly variant's chaptered object pattern with a new object set — same engine, tiers, delay S ≈ 0.5, arc, halo, wiring and fallback rules; the genuinely new material is the galaxy generator and its supporting moves below. Note the reel only showed orb → galaxy; the catalogue's third formation (brain) confirms a chapter system, not a one-shot trick. Headline-naming rule applies as before (orb = "one mind", galaxy = "expands to…"); type stays DOM. The catalogue's pointer claim ("answers every move") is marketing — if you add pointer reactivity, cap it to gentle repulsion/parallax; pointer-chasing particles fight the scroll morph.

**Galaxy generator.** A galaxy is a flattened disc, not a sphere: arms from a radial line rotated by radius, core-dense radius sampling, scatter squished on Y, plus an unflattened core bulge or the centre looks hollow. In the same generator style as orb/DNA, but it also returns a per-particle radius mix for the colour ramp, and particles are **sorted by radius** before upload (correspondence: core particles must stay core particles — pair with the orb ordered volume-first, or reverse one array; random correspondence makes the disc assemble from noise instead of unfurling).

```js
// Galaxy formation — arms 2–4 (3 default), total twist 1.0–1.5 rad across the radius.
function galaxyFormation(count, R = 5) {
  const arms = 3, spin = 1.2;                      // spin = total twist in radians at r = R
  const items = [];
  const scatter = (r) => Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? -1 : 1) * 0.45 * r;
  for (let i = 0; i < count; i++) {
    let x, y, z, r;
    if (i < count * 0.15) {                        // core bulge 10–20%, spherical, unflattened
      r = R * 0.15 * Math.cbrt(Math.random());
      const yv = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2;
      const ring = Math.sqrt(Math.max(0, 1 - yv * yv));
      x = Math.cos(a) * ring * r; y = yv * r; z = Math.sin(a) * ring * r;
    } else {
      r = R * Math.pow(Math.random(), 1.6);        // core-dense radius (exponent 1.5–1.8)
      const angle = ((i % arms) / arms) * Math.PI * 2 + (r / R) * spin;
      x = Math.cos(angle) * r + scatter(r);
      z = Math.sin(angle) * r + scatter(r);
      y = scatter(r) * 0.35;                       // Y scatter ×0.3–0.4 = disc thickness
    }
    items.push({ x, y, z, r });
  }
  items.sort((a, b) => a.r - b.r);                 // correspondence ordering, core first
  const positions = new Float32Array(count * 3);
  const radiusMix = new Float32Array(count);       // 0 at core → 1 at rim, for the colour ramp
  items.forEach((p, i) => {
    positions.set([p.x, p.y, p.z], i * 3);
    radiusMix[i] = Math.min(1, p.r / R);
  });
  return { positions, radiusMix };
}
```

**Radius colour ramp.** Bake colour from the same radius parameter so colour and position never disagree mid-morph: upload `radiusMix` as an attribute and mix core → rim colour in the shader (`mix(uCoreColor, uRimColor, aRadiusMix)`), optionally blended per formation on the existing progress uniform. This is the sanctioned two-tone exception (DNA strand split precedent), not a rainbow ramp: mint core → violet rim (Vesper's palette) or the tutorial canon warm core → cool rim both work. Additive blending on near-black, small dim points, halo not bloom — unchanged.

**Differential rotation — the quality tell.** A formed galaxy must keep rotating or it reads as a flat diagram, and the rotation must be *differential* (core faster than rim) or the arms look like a rigid pinwheel. Do it in the vertex shader on the galaxy side of the blend, reusing the assembly variant's `rotY`; rigid whole-cloud rotation is only a fallback. Wrap or reset `uTime` periodically so float precision doesn't decay over a long session.

```glsl
// Galaxy side of the blend: angular speed falls with radius — core laps the rim.
vec3 galaxySpin(vec3 v, float t) {
  float r = length(v.xz);
  return rotY(v, t * 0.6 / (1.0 + r * 0.6));
}
vec3 pos = mix(rotY(position, uAngleA), galaxySpin(aNext, uTime), p);
```

**Disc camera move.** The spiral only reads from a tilted camera (~25–45° elevation; face-on is a Catherine wheel, edge-on is a line). Tilt to ~30° and pull back ×1.2–1.4 as the galaxy forms, scaled by eased progress — part of the effect, not garnish. In portrait the narrower FOV crops arm tips: pull back further or shrink R ~20% below 768px. A pinned single-stage wiring (one stage, formations as acts) runs `end: "+=300–450%"`; the chaptered trigger-and-tween wiring is unchanged otherwise.

**Breathing orb idle.** Before it blows open, the orb "breathes": idle scale 1 ± 0.02–0.03, period ~4–6s (or noise displacement ≤0.05R), only while the orb chapter is active — the galaxy's idle is its rotation, never both. Breathing and differential rotation are ambient motion: under reduced motion freeze time entirely (no breathing, no spin) and either allow the scroll morph as user-controlled motion or hold the static first formation, per the base skill's documented positions. Never leave a rotating galaxy running behind text under reduced motion, and no information may exist only in a formation — headlines carry the meaning.

**Counts, again.** Tiers stand (18,000 / 11,000 / 7,000): arms are density patterns, not detail, so 7,000 still reads — but ~5,000 is the floor, below which arms dissolve into speckle. Tutorial counts of 9,000–14,000 for a hero confirm the tier; a 100,000-star demo is a capacity showcase, the same trap as the debunked "90,000 dots" — additive saturation clips the core to white and destroys arm structure long before GPU limits. Reject CPU-lerp morphs (`needsUpdate` re-uploading positions per frame) when the shader blend exists; cost here is fill rate, point size and DPR, not count.

## Variant — Flower formation / bud → bloom (added 2026-12-14)

From pack #9 research into a spotted header.design free preview ("Sol Arden" blooming particle graphic; internals and counts never claimed): a particle cloud opens from a tight bud into a layered flower. Same engine as the assembly/galaxy variants — same-count targets, per-particle delay S ≈ 0.5, shader blend, 18k/11k/7k tiers — with a flower generator and a bloom choreography the generic morph does not have. Register difference: often a single hero bloom (portfolio header), not a site-wide scroll system, and it may sit on a **light ground** (fork below). Cross-reference `wind-seed-scatter`: seeds disperse and regrow; the flower assembles and opens — opposite verbs, no merge.

**Flower generator.** Petals are filled shapes, not outlines: 3–5 rings, 5–8 petals on the outer ring (fewer inward), each ring rotated half a petal step against its neighbour — that offset alternation is what reads as layered bloom instead of pinwheel. Petal outline from the rose curve `r = a·cos(kθ)` (odd k → k petals, even k → 2k) or a parametric petal `r(θ) = R·sin(π·u)^0.8` across petal-local u∈[0,1], filled by sampling radius fraction with density ∝ area. Centre is a phyllotaxis seed head: Vogel model `r = c·√n, θ = n·137.508°`, 15–25% of points, contrasting warm colour. Slight z-cupping (tips toward viewer, centre recessed) and a 15–30° tilt off face-on, or it reads as a flat logo. Sort bud and flower points by angle/radius before pairing — the galaxy correspondence lesson — so particles travel outward along their own petal instead of crossing the centre. Colour is a three-stop ramp baked per particle from ring + radial fraction: centre amber/cream → petal base saturated → tip pale/white.

```js
// Flower formation — rings of filled petals + phyllotaxis centre.
// Returns positions + colourMix (0 centre → 1 petal tip) for the ramp.
function flowerFormation(count, R = 5) {
  const rings = [ // outer → inner; half-step rotation offset alternates
    { petals: 8, radius: 1.00, share: 0.34 },
    { petals: 7, radius: 0.78, share: 0.26 },
    { petals: 6, radius: 0.56, share: 0.20 },
  ];
  const centreShare = 0.20;                    // 15–25% seed head
  const items = [];
  const centreN = Math.floor(count * centreShare);
  for (let n = 0; n < centreN; n++) {          // Vogel phyllotaxis
    const r = R * 0.30 * Math.sqrt(n / centreN);
    const a = n * 137.508 * Math.PI / 180;
    items.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, z: -0.18 * R * (1 - r / (R * 0.3)), mix: 0 });
  }
  rings.forEach((ring, j) => {
    const n = Math.floor(count * ring.share);
    const offset = (j % 2) * Math.PI / ring.petals;   // half-step alternation
    for (let i = 0; i < n; i++) {
      const petal = i % ring.petals;
      const u = Math.random();                        // along petal, base→tip
      const spread = Math.sin(Math.PI * u) * 0.42;    // petal width profile
      const a = offset + (petal + 0.5 + (Math.random() * 2 - 1) * spread) / ring.petals * Math.PI * 2;
      const r = R * ring.radius * (0.22 + 0.78 * Math.pow(u, 0.8));
      items.push({
        x: Math.cos(a) * r, y: Math.sin(a) * r,
        z: R * 0.10 * u,                              // tips cup toward viewer
        mix: 0.35 + 0.65 * u, ring: j,
      });
    }
  });
  while (items.length < count) items.push(items[items.length - 1]);
  items.length = count;
  items.sort((a, b) => Math.atan2(a.y, a.x) - Math.atan2(b.y, b.x)); // correspondence
  const positions = new Float32Array(count * 3);
  const colourMix = new Float32Array(count);
  items.forEach((p, i) => { positions.set([p.x, p.y, p.z], i * 3); colourMix[i] = p.mix; });
  return { positions, colourMix };
}
```

**Bloom choreography.** Bud state first: tight cluster, slow rotation, breathing scale ±2% — alive before it opens, never a dead dot. Open over 1.8–3.0s with per-particle delay by ring (outer-first reads as unfurling, inner-first as erupting — pick one), delay spread S ≈ 0.5 of duration, per-particle `expo.out` with a small overshoot past the petal tip then settle (arc bulge `sin(local·π)·0.2–0.35`, scaled down from the generic morph). Idle after bloom: breathing ±1.5–2.5% over 4–6s, rotation ≤0.05 rad/s or pointer-parallax tilt ±4° — never continuous fast spin (flower becomes a fan). Re-bloom only on user action (click/tap/scroll re-enter); a flower wilting on a timer reads as a loader. Counts: legibility floor is low (a 2,600-point Canvas 2D rose reads fine), so tiers stand with point size shrinking as count rises (size ∝ 1/√count) or petals merge into mush.

**Light-ground fork.** Additive glow needs dark ground (library rule) — never additive on white. On light portfolio pages use normal blending, saturated petal colours, soft alpha points, no bloom pass: a watercolour dot flower. For hero-only light pages with no scroll system, a Canvas 2D fork at 2.5k–5k points with the same generator and choreography is enough; the WebGL engine is only required when the flower is one formation among chapters. Phone: 5k–8k points, diameter ≤85vw, copy below the disc, tap to re-bloom. Reduced motion: finished open flower, static — no bloom, breathing or rotation; canvas `aria-hidden`, re-bloom is a real labelled `<button>` if offered.

## What changed from the reel's description

The reel said scrolling "pushes 36,000 particles along a 3D path". Research corrected the record (full evidence in the pack's research file `d3-scroll-driven-3d-particles.md`): (1) **The 36,000 figure is reel narration only** — Relay's own page never mentions particles, a count, or a path, and publishes no parameters; this skill therefore uses the documented production tiers (18,000 / 11,000 / 7,000) and treats ~90k as a laptop capacity ceiling, not a target. (2) What the page *does* support — one stream of light running the whole length of a black + lime site, resolving into logo formations — is a **blend of the two researched models** (stream-along-path + morph-between-formations), and the recipe is built to do both. (3) The scroll mapping that ships in production is **trigger-and-tween** (viewport-middle section wins, weights tweened `expo.inOut`, Lenis lerp 0.1), not a naive 1:1 scrub of a uniform — the scrub variant is included with its timing rule.
- **Pack #3 update (2026-12-11) — Particle Assembly ("Nova"):** verdict **variant, not a new skill** — SmartDuke's own guide documents Nova as this exact morph-between-formations system with an object formation set (orb → DNA → point → orbit), so the DNA/orb generators, per-formation rotation, object-centric staging and load-in assembly driver were folded in as the variant section above. The reel's **"90,000 dots" is a capacity ceiling from SmartDuke's own FAQ** ("around ninety thousand points run comfortably on a laptop"), never Nova's actual count — do not state or target it; the 18k/11k/7k tiers stand. Full evidence in pack #3 research file `02-particle-assembly.md` (~/workspace/smartduke-effects-skill-pack/research/).

- **Pack #6 update (2026-12-14) — Particle Morph ("Vesper"):** verdict **variant, not a new skill** — the GetLayers catalogue copy (orb → spiral galaxy → thinking brain, mint + violet on dark) is the assembly variant's chaptered object pattern with a new object set, so the galaxy generator, radius colour ramp, differential rotation, disc camera move and breathing-orb idle were folded in as the variant section above. No count is published for the demo and none is claimed; the 18k/11k/7k tiers stand, ~5,000 is the arm-legibility floor. Full evidence in pack #6 research file `01-particle-morph.md` (~/workspace/den-kravchu-effects-pack-6/research/).

- **Pack #9 update (2026-12-14) — Blooming Particle Flower ("Sol Arden"):** verdict **variant, not a new skill** — the spotted preview is this formation-morph engine with a flower target, so the flower generator (petal rings with half-step offset, phyllotaxis centre, three-stop colour ramp, correspondence sorting), bloom choreography (bud state, ring-staggered unfurl, breathing idle, re-bloom verb) and light-ground Canvas 2D fork were folded in as the variant section above, following the pack #6 galaxy precedent. No count is published for the preview and none is claimed. Full evidence in pack #9 research file `11-blooming-particle-flower.md` (~/workspace/spotted-effects-pack-9/research/).
