---
name: fixed-webgl-dom-sync
description: "Build a product site on one fixed WebGL canvas that never unmounts \u2014 every 3D product item is registered against a DOM placeholder and follows its measured rect each frame (centre to world position, height to scale, pose as a pure function of progress), off-screen items skipped via IntersectionObserver, with seamless section/page hand-off (same pose function both sides, route fired early, siblings falling away), layering photos < DOM text < canvas with photos in side lanes, one-clock architecture (single ticker drives smooth scroll, ScrollTrigger and renderer), shader pre-compile and texture uploads spread behind a preloader, and phone tiering (DPR, texture size, refraction resolution). Use for travelling-product stories \u2014 one hero object that moves through sections, a carousel item that becomes the product-page hero with no jump or reload. Limits - one canvas, one clock, no per-section canvases, no second rAF, flat DOM fallback complete without WebGL."
---

# Fixed WebGL / DOM Sync (Travelling Product)

One product, whole site. A single WebGL canvas is fixed to the viewport for the life of the page — it never unmounts, never re-creates its context, never reloads a texture twice. The DOM owns layout: every place the product should appear is an ordinary placeholder element with a known size and position. Each frame, each registered 3D item reads its placeholder's measured rect and is placed, scaled and posed to match it exactly. Scroll the page and the product travels with its placeholder; resize and it re-fits; click a carousel card and the same object glides into the product hero because both ends are the same pose function evaluated at different progress values.

This is the spine skill of the 3D product playbook. It owns the canvas, the clock and the hand-off; sibling skills own what the product looks like (`photo-configurator`), how it is picked (`radial-product-table`), and how the page around it moves. If a build needs more than one WebGL canvas, it does not need this skill — it needs fewer effects.

## When to use

- A product story where one hero object (or a small family of variants) must appear in the hero, a feature section, a carousel and a buy section as the *same* continuous object, not four copies.
- Carousel-to-detail or grid-to-hero navigation where the clicked item must become the next view's hero with no cut, jump, fade or reload.
- Long scroll narratives (turn, tilt, explode, recolour) where pose is driven by scroll progress and copy is laid out in DOM around reserved product space.
- Multi-route product sites (home / product / configurator) that share one renderer and want route changes to feel like camera moves, not page loads.

## When NOT to use

- One hero-only 3D moment. A section-local canvas that mounts and unmounts is cheaper and simpler; fixed sync is overhead without a journey to justify it.
- Many independent 3D widgets (dozens of spinning thumbnails). Rect-syncing 40 items costs layout reads every frame; use images or one shared turntable.
- Content-dense, text-first or checkout pages. A permanent canvas above text (see layering) is a conversion and readability tax with no payoff there.
- When the DOM cannot reserve space. If placeholders collapse, reflow late or are hidden behind `display:none` tabs, measured rects are lies and the product will visibly swim, jump or vanish.
- As a substitute for real product photography in listings, comparison tables or anything a buyer must inspect at rest. The travelling object is theatre; the spec sheet still needs stills.

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Canvas | **1**, `position:fixed; inset:0`, mounted once, never unmounted | Context, programs and textures survive every section and route change. |
| Layering | Photos **z 0** < DOM text **z 1** < canvas **z 2** | Product passes *over* headlines — the signature move. Canvas is `pointer-events:none`; clicks land on DOM. |
| Side lanes | Photos confined to outer **18–24%** columns (or top/bottom bands) | The centre lane belongs to the product path; a photo under the travelling object reads as a collision. |
| Placeholder | Real DOM box, aspect-ratio locked, `aria-hidden`, empty | It reserves the space and carries the rect. It never contains the fallback image *and* the sync target — pick one role per box. |
| Rect → world | Centre of rect → world x/y at z=0 plane; rect height → scale | One orthographic-feeling mapping (see recipe). Width follows from the model's own aspect. |
| Pose | Pure function `pose(progress, item) → {rotY, rotX, lift, spin}` | Same function on both sides of every hand-off. No pose state hidden in tweens. |
| Progress sources | ScrollTrigger scrub, carousel offset, hand-off tween — all write **one number** per item | Anything that can write progress can drive the product; nothing else touches the object. |
| Off-screen skip | IntersectionObserver, `rootMargin: "25% 0px"`, item skipped when not intersecting | Skipped = no rect read, no matrix update, `visible=false`. Still registered, still warm. |
| One clock | **Single ticker** (GSAP ticker) drives Lenis, ScrollTrigger update and render, in that order | No private `requestAnimationFrame` anywhere. Two clocks = one frame of product lag behind its placeholder. |
| Smooth scroll | Lenis **lerp 0.10–0.11**, `lagSmoothing(0)` | Native scroll remains source of truth; the ticker only orders the work. |
| Hand-off duration | **0.85–1.1s**, `expo.inOut` or `power3.inOut` | Route fires at **t = 0.15** of the tween, not at the end (see recipe). |
| Sibling fall-away | Non-chosen items: y **+18–28vh**, opacity→0, scale **0.92**, stagger **0.04s** | They leave downward and slightly back; the chosen item never scales up to "grow" into the hero — its placeholder does. |
| Pre-compile | `renderer.compile()` per material set + one hidden draw of every view, spread **1 program / frame** behind preloader | First visible frame must not compile anything. Budget preloader ≤ **1.8s** hard cap. |
| Texture upload | **1 texture / frame** (`texture.needsUpdate` staggered), largest first | A 2K upload is a multi-ms hitch; spreading turns 12 hitches into 12 invisible frames. |
| DPR | Desktop **≤2**, phone **≤1.5**, low-core **≤1.25** | Fill rate, not geometry, is the phone cost. |
| Phone tier | Textures **1024px** max (desktop 2048), refraction/reflection passes **half-res**, shadows **1024** (desktop 2048) | Decided once at startup; never renegotiated mid-scroll. |
| Rect reads | **Read-all then write-all** per frame; cache rect only within the frame | Interleaved read/write forces layout thrash. Never cache across scroll frames. |
| Fallback | Static product photo in each placeholder, removed only after first synced frame renders | No WebGL, no JS, slow GPU → a complete, shoppable page. |

## Build recipe

Vanilla JS + GSAP + ScrollTrigger + Lenis as classic CDN scripts; Three.js as a module import. The registry, mapping and clock below are the whole system — models, materials and lighting plug into `makeItem()`.

```html
<canvas id="gl" aria-hidden="true"></canvas>
<main>
  <section class="hero">
    <img class="lane-photo left" src="detail-a.jpg" alt="">
    <h1>The product, travelling</h1>
    <div class="slot" data-slot="hero" data-item="main"></div>
  </section>
  <section class="feature">
    <div class="slot" data-slot="feature" data-item="main"></div>
    <p>Copy sits in DOM, product passes over it.</p>
  </section>
  <section class="picker">
    <button class="card" data-open="variant-a">
      <span class="slot small" data-slot="card-a" data-item="variant-a"></span>
      <span>Variant A — open</span>
    </button>
  </section>
</main>
```

```css
#gl { position: fixed; inset: 0; width: 100%; height: 100%;
      z-index: 2; pointer-events: none; }
main { position: relative; z-index: 1; }
.lane-photo { position: absolute; z-index: 0; width: 22vw; }
.lane-photo.left { left: 2vw; } .lane-photo.right { right: 2vw; }
.slot { aspect-ratio: 3 / 4; width: min(42vw, 520px); margin-inline: auto; }
.slot.small { width: 100%; aspect-ratio: 1; display: block; }
.slot img { width: 100%; height: 100%; object-fit: contain; } /* fallback */
@media (max-width: 767px) {
  .slot { width: min(78vw, 420px); }
  .lane-photo { width: 30vw; opacity: .55; } /* lanes narrow, product wins */
}
```

```js
// FIXED WEBGL / DOM SYNC — one canvas, one clock, rect-driven items.
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone = matchMedia('(pointer: coarse)').matches || innerWidth < 768;
const TIER = phone
  ? { dpr: 1.5, tex: 1024, shadow: 1024, halfPass: true }
  : { dpr: 2,   tex: 2048, shadow: 2048, halfPass: false };

// Pose is a PURE function of progress: 0 = carousel rest, 1 = hero rest.
// Both sides of every hand-off evaluate this same function — that is why
// there is no jump. Scroll, drag and tweens only ever write `progress`.
function pose(p) {
  const e = p * p * (3 - 2 * p); // smoothstep, cheap and C1-continuous
  return {
    rotY: -0.65 + e * 1.3,        // -37deg in the card -> +37deg in hero
    rotX: 0.10 - e * 0.10,        // settles level
    lift: Math.sin(e * Math.PI) * 0.18, // small arc mid-journey, 0 at rest
    spin: e                        // shader/materials may read this too
  };
}

async function start() {
  const THREE = await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js');
  const { gsap, ScrollTrigger, Lenis } = window;
  if (!gsap || !ScrollTrigger) return; // fallback photos stay — complete page
  gsap.registerPlugin(ScrollTrigger);

  const canvas = document.getElementById('gl');
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true,
      powerPreference: 'high-performance' });
  } catch (e) { return; } // no WebGL -> flat design remains
  renderer.setPixelRatio(Math.min(devicePixelRatio, TIER.dpr));
  renderer.setSize(innerWidth, innerHeight);

  const scene = new THREE.Scene();
  // Frustum height 10 world units at z=0; width follows aspect. The rect
  // mapping below is then pure arithmetic — no raycasting, no unproject.
  const VIEW_H = 10;
  const camera = new THREE.PerspectiveCamera(35, innerWidth / innerHeight, 0.1, 60);
  camera.position.z = (VIEW_H / 2) / Math.tan(THREE.MathUtils.degToRad(35 / 2));

  // --- Registry: item <-> placeholder -------------------------------------
  const items = new Map(); // id -> {group, slot, progress, near, baseH}
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      const it = items.get(en.target.dataset.item);
      if (it) it.near = en.isIntersecting;
    }
  }, { rootMargin: '25% 0px' });

  function register(id, group, slot, baseH = 3.2) {
    group.visible = false;
    scene.add(group);
    items.set(id, { group, slot, progress: 0, near: false, baseH, fall: 0 });
    io.observe(slot);
  }
  // makeItem(id) is project code: load model/photo-plane, build materials.
  document.querySelectorAll('.slot').forEach((slot) => {
    const id = slot.dataset.item;
    if (!items.has(id)) register(id, makeItem(THREE, id, TIER), slot);
    else items.get(id).slot = slot; // later slot = hand-off destination
  });

  // --- Warm-up behind the preloader: spread the hitches --------------------
  // One shader compile OR one texture upload per frame, largest first.
  // Preloader hides on queue-empty OR a 1.8s hard cap, whichever is first.
  const warmQueue = collectWarmJobs(THREE, renderer, scene, camera, TIER);
  let warmDone = false;
  const warmDeadline = performance.now() + 1800;
  function warmStep() {
    const job = warmQueue.shift();
    if (job) job(); // compile one program / upload one texture / hidden draw
    if (!warmQueue.length || performance.now() > warmDeadline) {
      warmDone = true;
      document.body.classList.add('gl-ready'); // CSS fades fallback photos
    }
  }

  // --- Scroll writes progress, nothing else --------------------------------
  document.querySelectorAll('[data-slot]').forEach((slot) => {
    const it = items.get(slot.dataset.item);
    ScrollTrigger.create({
      trigger: slot, start: 'top bottom', end: 'bottom top', scrub: true,
      onUpdate: (self) => { it.progress = self.progress; }
    });
  });

  // --- Seamless hand-off: card -> hero --------------------------------------
  // Same pose() both sides; route fires early so the destination DOM is
  // laid out before the tween lands; siblings fall away underneath.
  function handOff(id, navigate) {
    const it = items.get(id);
    const state = { p: it.progress, routed: false };
    items.forEach((other, oid) => {
      if (oid !== id) gsap.to(other, { fall: 1, duration: 0.7,
        ease: 'power2.in', delay: 0.04 * Math.random() });
    });
    gsap.to(state, {
      p: 1, duration: reduced ? 0 : 1.0, ease: 'expo.inOut',
      onUpdate: () => {
        it.progress = state.p;
        if (!state.routed && state.p > 0.15) { state.routed = true; navigate(); }
      }
    });
  }
  document.querySelectorAll('[data-open]').forEach((btn) => {
    btn.addEventListener('click', () =>
      handOff(btn.dataset.open, () => showProductView(btn.dataset.open)));
  });

  // --- One clock: Lenis -> ScrollTrigger -> sync -> render ------------------
  const lenis = (!reduced && window.Lenis)
    ? new Lenis({ lerp: 0.11 }) : null;
  if (lenis) lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.lagSmoothing(0);

  const rects = new Map();
  gsap.ticker.add((time) => {
    if (lenis) lenis.raf(time * 1000);
    if (!warmDone) warmStep();
    // READ ALL rects first…
    rects.clear();
    items.forEach((it, id) => {
      if (it.near) rects.set(id, it.slot.getBoundingClientRect());
    });
    // …then WRITE ALL transforms. Never interleave.
    const viewW = VIEW_H * camera.aspect;
    items.forEach((it, id) => {
      const r = rects.get(id);
      it.group.visible = !!r && warmDone;
      if (!r) return; // off-screen: skipped entirely
      const cx = (r.left + r.width / 2) / innerWidth;   // 0..1
      const cy = (r.top + r.height / 2) / innerHeight;  // 0..1
      const ps = pose(it.progress);
      it.group.position.set(
        (cx - 0.5) * viewW,
        (0.5 - cy) * VIEW_H + ps.lift - it.fall * 2.4, // fall = sibling exit
        0
      );
      const worldH = (r.height / innerHeight) * VIEW_H;
      const s = (worldH / it.baseH) * (1 - it.fall * 0.08);
      it.group.scale.setScalar(s);
      it.group.rotation.set(ps.rotX, ps.rotY, 0);
      it.group.traverse((o) => { if (o.material) o.material.opacity = 1 - it.fall; });
    });
    renderer.render(scene, camera);
  });

  addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
    ScrollTrigger.refresh();
  });
}
start();
```

Notes on the recipe:

- **`makeItem` / `collectWarmJobs` / `showProductView` are project seams.** `makeItem` returns a `THREE.Group` whose rest height is `baseH` world units (normalise every model/photo-plane to that height at load). `collectWarmJobs` returns an array of zero-arg jobs: one `renderer.compile(scene, camera)` per material family, one closure per texture forcing upload (`renderer.initTexture(tex)`), and one hidden render per destination view. Order largest-first so the cap, if hit, leaves only small jobs undone.
- **Why height drives scale, not width:** placeholders vary in width across breakpoints; height is the dimension copy is laid out against. Lock the placeholder aspect-ratio so height and width never disagree.
- **Route early, land late:** firing navigation at p≈0.15 means the new DOM (and its hero placeholder) exists while the object is still mid-flight; the registry re-points `it.slot` at the new placeholder and the same pose curve simply continues. Firing at p=1 guarantees a visible settle-then-jump.
- **Transparent materials for fall-away:** set `transparent:true` on item materials from the start. Toggling it mid-tween recompiles the program — exactly the hitch the warm-up exists to prevent.

## Mobile / touch replacement

- Same system, lower tier: DPR ≤1.5, 1024px textures, half-resolution refraction/reflection, 1024 shadow maps. Decide from pointer type + viewport once at startup; a mid-scroll tier change re-uploads everything.
- Placeholders widen (78vw) and lane photos shrink and dim — on a phone the side lanes are a suggestion, and the product path wins every conflict.
- No hover poses. Touch drag may write progress (carousel scrub), but the hand-off is tap-driven and identical to desktop; never gate navigation on a gesture a thumb cannot discover.
- If the GPU tier is very low (≤4 cores + coarse pointer), it is legitimate to ship fallback photos only and never start the engine — decide before first paint, not after a janky hero.

## Accessibility

- `prefers-reduced-motion` is mandatory and structural: no Lenis (native scroll), hand-off duration 0 (instant route, object already at rest pose), no idle spin/bob — pose follows scroll position only, because scroll is user-controlled, and nothing moves on its own. Honour it at startup, not per-tween.
- The canvas is `aria-hidden` and `pointer-events:none`. Product name, price, variant and every control are real DOM text and buttons; the placeholder is decorative space, and the fallback photo carries the `alt` when the engine is off.
- Focus must survive hand-off: after `showProductView`, move focus to the destination heading (`tabindex="-1"`) — the visual continuity must not strand keyboard users at the top of a view they never chose to leave.
- The product passing over headlines is a visual effect only; reading order, contrast and text selection are unaffected because text stays DOM.

## Performance

- The per-frame budget is: N rect reads (near items only) + N matrix writes + one render. Keep near items ≤ **6**; a page needing more is a grid, not a journey.
- Read-all/write-all is non-negotiable. One interleaved `getBoundingClientRect` after a style write can cost a full layout; at 60fps that is the whole frame.
- Warm-up spreading (1 compile/upload per frame, 1.8s cap) trades preloader time for zero first-scroll hitches. Never compile on first visibility.
- Pause rendering when `document.hidden`; the ticker keeps running but the render call is skipped. Off-screen items already cost nothing.
- Watch fill rate: a full-viewport transparent canvas at DPR 2 composites every pixel every frame even when the product is small. If profiling shows composite cost, shrink the canvas to the union of near rects — but only after measuring; complexity here breeds sync bugs.

## Do / Don't

- ✅ Do register every appearance against a real placeholder and let measured rects be the only layout truth.
- ✅ Do write pose as one pure function of one progress number per item.
- ✅ Do run Lenis, ScrollTrigger and render from a single ticker, in order.
- ✅ Do fire the route early (p≈0.15) and let siblings fall away beneath.
- ✅ Do pre-compile and upload behind the preloader, spread across frames.
- ❌ Don't mount a second canvas for a later section "just for this bit" — that is the jump, the reload and the double texture memory, all at once.
- ❌ Don't animate the object with its own tween *and* scroll progress; two writers to one transform always fight.
- ❌ Don't cache rects across frames or read them after writing transforms.
- ❌ Don't put photos in the centre lane, or text above the canvas "for safety" — both quietly delete the effect.
- ❌ Don't let first paint, first scroll or first click pay for a compile.

## Combination notes

- **Router:** `3d-product-site-playbook` decides whether a build needs this spine at all, and which sibling skills hang off it. Start there.
- **Product surface:** `photo-configurator` is the usual `makeItem` — a flat photo given depth and relighting, so no 3D model is required. Its focus blend reuses this skill's progress-and-pose contract.
- **Picking:** `radial-product-table` items can register as slots here, so a tray pick hands off into the hero with the same pose function.
- **Identity:** `design-md` owns tokens (lane widths, placeholder ratios, layering z-values belong in its token file); `color-palette-system` and `font-pairing-system` supply the palette and type the product travels over.
- **Micro layer:** `micro-interactions` for card hover, button states and fall-away easing details — DOM only, never a second clock.
- **Kin:** `exploded-view-scroll` (pose function with part offsets), `gallery-corridor-walk` (camera instead of object travels), `cursor-mist-reveal` (entry transition into this system), `velocity-jelly-ribbon` and `scroll-menu-book` (DOM companions that must read the same smoothed scroll), `seat-picker-3d` (same one-canvas rule, different registry). Clashes with `scroll-driven-3d` particles and any second heavy WebGL system — one canvas, one heavy effect.

## Source note

Mechanisms inspired by the public showcase/playbook repositories of @genz.webdeveloper (source private; screenshots and design notes only). This skill is an original implementation written from the extracted mechanisms — no prompt or pseudocode text is reproduced, and all product language is generic.
