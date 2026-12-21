---
name: endless-panels
description: "Build endless panels \u2014 a WebGL fly-through space where a fixed pool of image panels recycles modulo a loop length inside fog, so scrolling, dragging or swiping travels forward forever and panels appear to build themselves as they approach. Use as an immersive portfolio, showreel or campaign space, never for content users must scan or complete. Fixed pool means fixed cost; idle auto-drift is off under reduced motion, and the loop pauses offscreen and on tab blur. Tunnel mode (pack #8) arranges the pool as a ring/walls around a hollow core with funnel facing and optional spiral twist."
---

# Endless Panels

The camera never travels far — the world recycles. A fixed pool of panels (24 is the canonical count) is spread along a loop of fog; every frame each panel's depth is recomputed as `mod(baseDepth − travel, loopLength)`, so a panel that passes behind the camera silently re-enters at the far end, inside the fog where the pop is invisible. Wheel, drag and touch all feed one damped velocity scalar, and as panels approach they fade and scale out of the murk — which is what makes them read as *building themselves*, even though no equivalent actually constructs any geometry.

This skill is one effect only. For a full page, combine it with at most 3–4 other effects from the packs (one hero effect maximum) — this effect, when used, is that hero effect, and it wants the whole viewport.

## When to use

- Immersive portfolio, archive and showreel spaces — a studio's work as a place you travel through.
- Campaign microsites where immersion is the message and wayfinding is deliberately traded away.
- A hero band (bounded, with a scroll handoff) above an otherwise ordinary page.

## When NOT to use

- Content the user must scan, compare, search or complete: shops, docs, dashboards, pricing. The space has no end, no progress and no scrollbar semantics — by design.
- Without an exit: there must be a way out of the tunnel into ordinary content (a section it hands off to, or a bounded band with scroll capture released).
- Video-heavy panels without poster gating — 60 planes must still cost one decoder.
- Users who prefer reduced motion get no self-moving space (see Accessibility).
- Low-end mobile without cutting the pool (24 → 12–16) and pulling the fog closer.

## Reference examples (researched 2026-12-10)

> ⚠️ Honesty note: this effect comes from Charles Liu's reel "10 website effects that hit different", whose demo-site links were lead-gen (comment "STANDOUT") — **the reel's original demo site is UNIDENTIFIED**. Every reference below is an **equivalent** found by web research — a real site or demo doing the same mechanic — not the reel's site.

- **Framer — 3D SpatialGallery** — the closest equivalent, read via search-result page text including its full "how it works" list: images/videos on planes in a ring with an adjustable hollow core (front- or funnel-facing, optional spiral mode), **planes recycle in both directions so travel never ends**, drag with a click-protecting threshold, auto-move drift, videos unloaded until hovered ("60 planes cost one decoder"), honours reduced motion, pauses on tab blur, survives context loss: https://www.framer.com/marketplace/components/3d-spatialgallery/
- **Codrops — Building a Scroll-Reactive 3D Gallery** — opened and read in full including all code: the verified camera/velocity model (planes along −Z at `planeGap = 2.5`, lerped scroll driving `camera.position.z`, a damped clamped velocity signal driving mood-palette blending, tilt and scale breath). It is finite — its bounds clamp the camera — and the research is explicit that **replacing those bounds with modulo recycling is exactly the delta to endless**: https://tympanus.net/codrops/2026/03/09/building-a-scroll-reactive-3d-gallery-with-three-js-velocity-and-mood-based-backgrounds/
- **MotionLab — Infinite 3D Gallery Tunnel** — read via search-result page text: 24 procedurally painted posters spiralling down a fog-filled tunnel, depths wrapping modulo the loop length, idle autoplay drift: https://motionlab.one/techniques/threejs-3d-scroll-website · Supporting: Aduok's spiral gallery (one helix ribbon, infinity faked in the shader by wrapping a UV offset with `fract()`, all photos in one texture atlas) https://www.aduok.in/blog/how-to-build-an-infinite-loop-gallery · Framer 3D Tunnel Grid (walls/floor/ceiling tunnel with drag + scroll + auto-scroll) https://www.framer.com/marketplace/components/3d-tunnel-grid/

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Pool size | **24 planes** (MotionLab) up to **~60** (SpatialGallery, video poster-gated); **mobile 12–16** | Fixed pool = fixed draw calls and fixed texture memory, forever. |
| Recycling | **depth = `mod(baseDepth − travel, loopLength)`** | The wrap must happen inside fog. This one line is the effect. |
| Plane spacing | **Z gap 2.5 world units** (Codrops); ring: circumference ÷ N | Loop length = N × gap. |
| Camera model | **`camera.z = startZ − scrollCurrent × scrollToWorldFactor`**; scrollCurrent lerped | Lower smoothing factor = more cinematic lag. |
| Velocity signal | **Lerp-damped, clamped ±max, zeroed below a stop threshold** | Drives plane tilt/scale breath, drift, and background brightness (+0.10 max in Codrops). |
| Layout | **Ring with adjustable hollow core**; front- or funnel-facing; optional spiral twist | Keep the centre of the frame clear so overlay type and the vanishing point stay readable. |
| Fog | **Far end fully fogged before wrap distance**; fog colour = page background | Fog is the colour system and the wrap's invisibility cloak in one. |
| Inputs | **Wheel + drag + touch → one travel scalar** | Drag gets a movement threshold so clicks on panels still fire (Aduok states the unification as an explicit design rule). |
| Idle | **Slow auto-drift ON** by default, **OFF under reduced motion** | The drift is what makes the space feel alive before first input. |
| Media | **One texture atlas preferred**; videos poster-only until hover/near | Atlas = one draw surface; InstancedBufferGeometry can render ~50 frames in one draw call. |
| Lifecycle | **Pause on tab blur + offscreen**; survive context loss; **DPR cap 1.5–2** | An always-rendering tunnel under a scrolled-past page is pure battery theft. |
| Overlay type | **Minimal, fixed, DOM** | A title and section labels — never a progress bar or "03 / ∞" counter. The space has no end; don't fake one. Per-item alt text is the accessibility layer. |

## Build recipe

Three.js, one fixed canvas, a pool of 24 planes on a ring around a hollow core, fog matched to the page background, and the modulo wrap. Wheel, drag and touch write into the same travel variables; velocity breathes the planes; a DOM caption names the nearest panel.

```html
<section class="tunnel" id="tunnel" aria-label="Endless gallery — scroll or drag to travel">
  <canvas id="tunnelCanvas"></canvas>
  <div class="tunnel-frame">
    <p class="tunnel-brand">Studio — selected work</p>
    <p class="tunnel-caption" id="tunnelCaption">Field notes, 2026</p>
    <a class="tunnel-exit" href="#work">Skip to the work ↓</a>
  </div>
</section>
<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
```

```css
.tunnel { position: relative; height: 100vh; overflow: hidden; background: #070708; }
.tunnel canvas { display: block; width: 100%; height: 100%; }
.tunnel-frame {
  position: absolute; inset: 0; pointer-events: none;
  display: flex; flex-direction: column; justify-content: space-between; padding: 28px;
  color: #f4f2ed; font-family: "Inter", sans-serif;
}
.tunnel-brand { font: 600 14px/1.3 "Space Grotesk", sans-serif; letter-spacing: .12em; text-transform: uppercase; margin: 0; }
.tunnel-caption { font-size: 15px; opacity: .8; margin: 0; }
.tunnel-exit {
  pointer-events: auto; align-self: flex-start; color: #f4f2ed;
  font-size: 14px; text-underline-offset: 4px;
}
```

```js
(function () {
  const section = document.getElementById('tunnel');
  const canvas = document.getElementById('tunnelCanvas');
  const caption = document.getElementById('tunnelCaption');
  if (!section || !canvas || !window.THREE) return; // no WebGL lib -> plain section, exit link still works

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = window.matchMedia('(max-width: 768px)').matches;
  const N = isMobile ? 14 : 24;                 // the pool — fixed forever
  const GAP = 2.5;                              // Codrops plane gap, world units
  const LOOP = N * GAP;                         // loop length; wrap happens inside fog
  const TITLES = ['Field notes, 2026', 'Harbour study', 'Night trains', 'Studio wall', 'Coast road', 'Archive 04'];

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x070708);
  scene.fog = new THREE.Fog(0x070708, 6, LOOP * 0.62);   // fully fogged well before wrap distance
  const camera = new THREE.PerspectiveCamera(62, 1, 0.1, 100);
  camera.position.set(0, 0, 6);

  const loader = new THREE.TextureLoader();
  loader.setCrossOrigin('anonymous');
  const planes = [];
  for (let i = 0; i < N; i++) {
    const tex = loader.load('https://picsum.photos/seed/tunnel' + i + '/640/800');
    const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, fog: true });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3), mat);
    const ang = (i / N) * Math.PI * 2;
    const radius = 3.4 + (i % 3) * 0.7;                    // ring with a hollow core
    mesh.position.x = Math.cos(ang) * radius;
    mesh.position.y = Math.sin(ang) * radius * 0.55;
    mesh.userData.base = i * GAP;
    mesh.userData.title = TITLES[i % TITLES.length];
    scene.add(mesh);
    planes.push(mesh);
  }

  const resize = () => {
    const w = section.clientWidth, h = section.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener('resize', resize);

  // One travel scalar for wheel + drag + touch (Aduok's unification rule).
  let target = 0, travel = 0, vel = 0, lastTravel = 0;
  section.addEventListener('wheel', (e) => { target += e.deltaY * 0.01; }, { passive: true });
  let dragging = false, lastY = 0, dragDist = 0;
  section.addEventListener('pointerdown', (e) => { dragging = true; lastY = e.clientY; dragDist = 0; });
  window.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dy = lastY - e.clientY;
    dragDist += Math.abs(dy);
    target += dy * 0.02;
    lastY = e.clientY;
  });
  window.addEventListener('pointerup', () => { dragging = false; });

  let running = true, raf = 0;
  const tick = () => {
    if (!running) { raf = 0; return; }
    raf = requestAnimationFrame(tick);
    if (!reduced) target += 0.008;                          // idle auto-drift (off for reduced motion)
    travel += (target - travel) * (reduced ? 1 : 0.075);    // damping removed under reduced motion
    vel += ((travel - lastTravel) - vel) * 0.08;            // damped velocity signal
    lastTravel = travel;

    let nearest = null, nearestD = Infinity;
    for (const p of planes) {
      let d = (p.userData.base + travel) % LOOP;
      if (d < 0) d += LOOP;
      p.position.z = 4 - d;                                 // approaches, passes, wraps in the fog
      p.lookAt(camera.position.x, camera.position.y, p.position.z + 5);
      const breath = 1 + Math.min(0.12, Math.abs(vel) * 0.35);
      p.scale.set(breath, breath, 1);
      if (d > 2 && d < nearestD) { nearestD = d; nearest = p; }
    }
    if (nearest && caption.textContent !== nearest.userData.title) caption.textContent = nearest.userData.title;
    renderer.render(scene, camera);
  };
  tick();

  // Lifecycle: pause offscreen and on tab blur — never render a tunnel nobody sees.
  const io = new IntersectionObserver((entries) => {
    const visible = entries[0].isIntersecting;
    if (visible && !running) { running = true; tick(); }
    if (!visible) running = false;
  }, { threshold: 0.05 });
  io.observe(section);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) running = false;
    else if (!running) { running = true; tick(); }
  });
})();
```

Notes on the recipe:

- **The CDN build is a convenience, not the point.** The recipe uses the classic global Three.js build so the code stays single-file simple; a production build should use current Three.js modules. The mechanic — pool, modulo wrap, fog, one velocity scalar — is identical either way.
- **Textures:** the recipe loads one seeded image per panel for clarity. Production should follow Aduok: bake all panel art into **one texture atlas** and offset UVs per panel — one draw surface, no per-panel upload stalls. Keep video panels as posters until hovered or near.
- **"Building themselves" is fog + approach, not construction.** No equivalent models geometry assembling. Panels fade/scale in from the fog as they near, with a slight rotation toward the camera as they become current — that is the whole illusion, and it is enough.
- **Geometry variants share the math:** straight Z-tunnel (planes at varied x/y around a hollow centre), ring/funnel (the recipe), or spiral/corkscrew (add a twist proportional to depth, per SpatialGallery's spiral mode and Aduok's helix).
- **Scroll capture:** as a full page, the tunnel owns the wheel. As a hero band, add an explicit toggle or release — the wheel handler above is passive and additive, so pair it with a bounded section and the exit link; never let the tunnel eat a whole page's scroll with no way out.

## Mobile / touch replacement

- Swipe/drag drives the same travel scalar (the recipe's pointer drag does this) — keep travel per swipe modest.
- Cut the pool to 12–16 planes and bring the fog closer on mobile GPUs; cap DPR at 1.5–1.75.
- Never trap page scroll: as a hero, vertical swipe must eventually hand off to the page. A bounded band plus a visible exit link is the safe composition on touch devices.

## Accessibility

- `prefers-reduced-motion: reduce` = **no idle drift and no damping lag**: travel moves only in direct 1:1 response to explicit drag/scroll, or the section becomes a static grid of the same panels. A self-moving infinite space is precisely the vestibular trigger the preference targets — never autoplay it for reduced-motion users. (SpatialGallery honours the preference the same way: auto-move off.)
- Per-item alt text / titles are the accessibility layer: the DOM caption in the recipe names the nearest panel, and the panel set must also exist as ordinary content or an accessible list elsewhere — the tunnel itself is not navigable content.
- The exit link is real, focusable and visible at all times. Keyboard users must never need to "travel" to reach the page's content.
- No progress indicators: do not fake a scrollbar or percentage for a space that has no end.

## Performance

- The recycling pool is the performance story: fixed N planes = fixed draw calls and fixed texture memory, forever, however long the user travels.
- Fog culling: planes beyond fog distance contribute nothing visually — keep the fog end well inside the loop length so the wrap (and the far third of the pool) is invisible.
- One WebGL context, one rAF loop, and the loop **stops** offscreen and on tab blur (the recipe wires both). Survive context loss by re-initialising on `webglcontextrestored` in production.
- Video is the trap: poster-only until hover/near — 60 planes, one decoder (SpatialGallery's rule).

## Do / Don't

- ✅ Do wrap depth with modulo arithmetic and hide the wrap in fog.
- ✅ Do unify wheel, drag and touch behind one damped velocity scalar, with a drag threshold so panel clicks still fire.
- ✅ Do keep the hollow core clear and the overlay type minimal and fixed.
- ✅ Do ship the exit — a link out of the tunnel into ordinary content.
- ❌ Don't clamp the camera at the first/last plane and call it endless — bounds are the finite version; recycling is the effect.
- ❌ Don't add a progress bar, percentage or "03 / ∞" counter.
- ❌ Don't autoplay drift for reduced-motion users, or render while offscreen.
- ❌ Don't load a separate video decoder per panel.

## Combination notes

- Pairs well with: Curved Wipe (pack #1) as the transition into and out of the tunnel, Text Scramble (this pack) for the overlay title, Frosted Glass Glow (this pack) on the DOM frame above the canvas, Reveal Footer (pack #1) as the ordinary content the tunnel hands off to.
- Clashes with: Scroll-Driven 3D Particles (this pack) — two infinite WebGL spaces, one page; Layered Image Reveal (pack #1 lineage / this pack) — a second "travelling forward" moment; Horizontal Scroll (pack #1) — two scroll-remapping systems fighting over the same gesture; Image Sequence on Scroll (pack #1) — another heavy pinned scroll act.
- Page budget: this **is** the hero effect and the page's entire WebGL budget. Everything else on the page is DOM and quiet.

## Mode — Hyperspace Tunnel / Lookbook (added 2026-12-11)

From pack #3 research into SmartDuke's "Hyperspace tunnel" (Passage): scrolling flies you down a tunnel of outfits for a fashion lookbook. This is **the same recycle-modulo-fog engine** in corridor dress — Unyson+ ships Corridor / Spiral / Straight-ahead as one *Arrangement parameter* of one Image Tunnel component (https://docs.unysonplus.com/animation-engine/webgl-object), and Framer's 3D Tunnel Grid / MotionLab's Infinite Gallery Tunnel, already cited above, are this engine with tunnel dressing. The Passage demo itself is unlinked and its internals unobserved; everything below comes from the researched equivalents. Four deltas make the mode: corridor arrangement, a finite lookbook option, the hyperspace warp layer, and commerce captioning. Router rule: *images recycle forever as a place = this skill's default spiral; outfits/looks line a corridor you fly, finite or looping, with warp speed dressing = this mode; camera travels a modelled scene to a destination = 3D Page Flythrough.*

**Corridor arrangement, empty centre.** Planes alternate on two walls, angled inward toward the camera (slight yaw), instead of the default spiral ring — outfits on both sides like a runway or store aisle. The centre stays empty: it is the flight path and the headline/caption zone. Collection name held centre in the vanishing-point zone with a dark radial vignette behind it; type never travels with the tunnel. Fog = background exactly, as always — a light tunnel (white fog, pale walls) suits bridal/minimal fashion and is a one-token change. Outfit photography is the only saturated element; streaks/rings in one brand hue or neutral, never a rainbow hue sweep.

**Finite lookbook mode vs endless loop — choose deliberately.** A collection usually has a first and a last look (8–20). *Endless* (the base recipe: pool recycles modulo, fog hides the wrap) suits an ambient hero, but in commerce outfit #1 reappearing reads as a bug and shoppers can't tell if they've seen everything. *Finite authored* suits a lookbook: travel scrubbed 0→1 over a pinned section (**`scrub: 0.7`, `end: "+=400–500%"`**, ~300% on mobile), outfits at authored depths, no recycling, a **designed end frame** (collection title / shop CTA), scroll-up reverses, and progress shown as **look count** (LOOK 04 / 12), not percent. Note this mode overrides two base-recipe rules — "don't clamp at first/last plane" and "no progress indicators" — because a finite collection genuinely has an end; keep those rules for the endless default. Either way the tunnel sells atmosphere and sequence, not individual garments: hand off to a normal grid/shop section, keep the exit and a "shop all" path always visible, and never make flying the only route to products.

```js
// Finite lookbook mode: one scrubbed value drives the same travel scalar (no modulo wrap).
const lookbook = { t: 0 };                 // 0 = first look, 1 = designed end frame
window.ScrollTrigger.create({
  trigger: section, start: 'top top',
  end: isMobile ? '+=300%' : '+=500%',     // researched band: +=400–500% desktop
  pin: true, scrub: 0.7,
  onUpdate: (self) => { lookbook.t = self.progress; }
});
// In tick: target = lookbook.t * (LOOKS - 1) * GAP; planes sit at base - travel, no % LOOP.
// Caption/progress read from the nearest look: 'LOOK ' + (nearestIndex + 1) + ' / ' + LOOKS.
```

**Hyperspace warp layer** — the speed sensation the base recipe lacks (it has velocity *breath*, no FOV warp or streaks). All of it is a clamped function of the existing damped `vel`, and **all of it decays to zero at rest**: a tunnel at rest is a gallery, and the current outfit must be perfectly legible and clickable.

- **FOV widening +10–15° max** at peak velocity (the CSS-3D reference widens perspective by up to 50% — that extreme is for sci-fi, cap fashion at ~+15° so garments stay readable).
- **Streaks as one `LineSegments` draw call** (researched: one draw call holds at ~2,200 streaks; use ≤ ~1,800, halved on mobile), length/opacity ∝ velocity, invisible at rest.
- **Item stretch capped at `scaleY` ≤ 1.5** for fashion (the reference allows 5× — outfits must not smear).
- **Ring/frame markers** (~40 along the path, instanced or merged — 40 separate meshes = 40 draw calls) whipping past as depth cues, single accent colour.
- Fog may thin slightly at speed; warp is the first thing removed in any milder/reduced treatment.

```js
// Warp layer — drops into the base recipe's tick(), reusing its camera / vel / planes.
const BASE_FOV = 62;                                   // the recipe's camera FOV
function makeStreaks(count = 1800) {                   // one LineSegments draw call, ≤ ~1,800
  const pos = new Float32Array(count * 6);
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2, r = 3.2 + Math.random() * 2.4;
    const x = Math.cos(a) * r, y = Math.sin(a) * r, z = -Math.random() * LOOP;
    pos.set([x, y, z, x, y, z + 0.8], i * 6);         // short segment along the flight axis
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.LineBasicMaterial({ transparent: true, opacity: 0, fog: true });
  return new THREE.LineSegments(geo, mat);
}
const streaks = makeStreaks(isMobile ? 900 : 1800);
scene.add(streaks);
// …inside tick(), after vel is updated (warp = 0 at rest, by construction):
const warp = reduced ? 0 : Math.min(1, Math.abs(vel) * 3);   // tune the gain to your vel scale
const fov = BASE_FOV + warp * 15;                             // +10–15° max, decays to 0 at rest
if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix(); }
streaks.material.opacity = warp * 0.55;                       // streaks ∝ velocity, gone at rest
streaks.scale.z = 0.3 + warp * 1.7;                           // streak length ∝ velocity
for (const p of planes) p.scale.y = 1 + warp * 0.5;           // stretch capped at 1.5 — garments don't smear
```

**Commerce captioning + click discipline.** The DOM caption upgrades from a title to the nearest look's **name, price and shop link** (mono, bottom-left: `LOOK 04 / 12 — name — price`), synced by depth exactly like the base caption. Only the nearest 1–2 outfits are ever clickable — everything else is scenery (raycast cost + misclicks) — and keyboard users must reach every shop link without flying: the look list exists in DOM, canvas `aria-hidden`. **Auto-travel off by default** (the componentised versions autoplay; that is the vestibular + WCAG 2.2.2 problem): scroll/drag only, and if idle drift is used at all, a slow crawl that stops on any input, with a visible pause control, off under reduced motion. Reduced motion = **no tunnel travel**: outfits as a normal vertical lookbook list/grid in the same order with the same captions, or a static corridor frame — warp layer removed first, always. Mobile: swipe feeds the same travel scalar, pool 12–16, fog closer, DPR ≤ 1.75, outfit textures ≤ 1024px (atlas preferred — texture memory is the real budget).

## Mode — Tunnel (ring/walls around a hollow core, added 2026-12-14)

Pack #8 verdict: **variant, not a new skill** — a 3D image tunnel is this
skill's recycle-modulo-fog engine with layout discipline instead of scatter.
Pool, modulo depth wrap, damped velocity, fog and budgets are unchanged;
only placement, facing and the centre contract are new.

**Layout.** Planes sit on a ring (or walls/floor/ceiling grid) around a
**hollow core ≥ 35% of viewport height** that stays clear for the headline
and CTA. Each plane's slot is an angle + depth; recycling moves it one loop
length back, exactly as the base recipe. Pool 24–60 planes — 60 only with
poster textures, video hover-only (one decoder). Loop length = slot spacing
× count; fog far plane stays inside the loop length so the wrap is invisible.

**Facing.** Funnel blend 0→1: 0 = front-facing billboards, 1 = planes tilted
fully toward the camera axis so the ring reads as a funnel you travel
through. Blend is one uniform/parameter, not per-plane authoring.

**Spiral twist (optional).** Couple ring rotation to travel: 0–0.5 turns per
loop length. Twist is a mode, not a default — it raises vestibular load, so
it ships off under reduced motion and never with idle drift together.

**Centre-overlay contract.** Type lives only in the hollow core, in DOM,
never on moving planes. Canvas `aria-hidden`; every destination also exists
as a real DOM link list. Scroll-capture must be toggleable so the page can
scroll past the tunnel; touch drag/swipe feeds the same velocity scalar.
Reduced motion: no idle drift, no auto travel — static grid/list fallback
with the same links. DPR cap 1.5–2, textures ≤ 1024px, pause offscreen/blur.

**Router:** scattered panels building from fog = endless-panels default;
structured ring/walls around a clear centre = tunnel mode; outfit corridor
with warp = Hyperspace/Lookbook mode above.

## What changed from the reel's description

The reel says panels "keep building themselves as you fly through." Research found no equivalent that builds anything: the production mechanic is **recycling, not construction** — a fixed pool of planes wrapped modulo a loop length inside fog (MotionLab's one-line description), with appearance-from-fog and a velocity-driven scale/tilt breath faking the construction read. The reel also implies a scroll-driven space; the verified model unifies wheel, drag *and* touch behind one damped velocity scalar, and the closest code-verified reference (Codrops) is actually **finite** — its bounds clamp is precisely what must be replaced with modulo recycling to get the reel's effect, a delta the research states explicitly. Scale claims were grounded too: 24 planes is the canonical pool (60 only with poster-gated video), and the original reel site remains unidentified, so every parameter here comes from the equivalents above.
- **Pack #3 update (2026-12-11) — Hyperspace Tunnel ("Passage"):** verdict **variant/mode, not a new skill** — a tunnel of outfits is the **same recycle-modulo-fog engine** as this skill (vendors ship corridor vs spiral as one arrangement parameter of one component), so the corridor arrangement, finite lookbook mode, hyperspace warp layer and commerce captioning were folded in as the mode section above rather than re-teaching pool/recycling/fog/damping in a standalone skill. Full evidence in pack #3 research file `06-hyperspace-tunnel.md` (~/workspace/smartduke-effects-skill-pack/research/).
- **Pack #8 update (2026-12-14) — Tunnel 3D:** verdict **variant/mode** — same engine, ring/wall layout with hollow core, funnel facing blend and spiral twist folded in as the Tunnel mode section above. Evidence in pack #8 research `01-tunnel-3d.md` (~/workspace/smartduke-components-pack-8/research/). SmartDuke internals not claimed; "300 components / Fable 5.2" is marketing.
