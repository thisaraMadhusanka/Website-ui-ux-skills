---
name: 3d-page-flythrough
description: "Build a 3D page flythrough \u2014 one continuous scroll-driven camera move through a modelled scene to a composed destination (sky \u2192 cabin \u2192 seat), with authored look-at glances and chapter captions. Use when the journey IS the product story (airline seat, hotel, car interior, property). The page's one heavy effect and one long pin; reduced motion gets chaptered stills with NO continuous travel, and a skip control is mandatory."
---

# 3D Page Flythrough

Scroll is a playhead, the camera is the protagonist, the scene is static: one normalised progress maps to camera position + look-at along an authored route, and scrolling up flies the route backwards frame-for-frame. The destination composes like a photograph the user rests in — arriving in the seat resolves into the booking CTA, not a dead frame.

This skill is one effect only. For a full page, combine it with at most 3–4 other effects from the pack (one hero effect maximum) — and this IS that hero effect, the page's one heavy WebGL act and its one long pin.

## When to use

- The journey is the product story: airline cabin to seat, hotel lobby to room, car exterior to cockpit, property approach to interior.
- A threshold/hero act at the top of a campaign or product page, exiting into ordinary content.
- Scenes you can model or buy as one GLB with baked lighting (cabin, interior, building) — the geometry is the content.

## When NOT to use

- As page structure or navigation: never make users fly to reach ordinary information, and never repeat it down the page.
- When there is no destination payoff — a flythrough that ends nowhere is a screensaver with a scroll tax.
- Content that must be indexed/read in the scene: type lives in the DOM overlay, never as texture-atlas text in 3D.
- Anyone who prefers reduced motion gets no flythrough at all (see Accessibility) — if you cannot ship the stills version, do not ship the effect.
- Weak devices / no WebGL: land on the chaptered stills, never a black canvas.

## Reference examples (researched 2026-12-11)

The SmartDuke "Contrail" demo is not directly linked and its internals were not observed; these are equivalent real implementations, opened and read.

- **Codrops — Cinematic 3D Scroll Experiences with GSAP** (canonical "GSAP as film director": 500vh/900vh containers, FOV 45, waypoint legs with per-leg duration weights 1/1/2/3.5/1 and CustomEases, dual position + look-at proxies, chapter titles fade 0.2 / hold 0.6 / fade 0.2): https://tympanus.net/codrops/2025/11/19/how-to-build-cinematic-3d-scroll-experiences-with-gsap/
- **WebDevPuneet — Three.js Scroll City Flyover** (closest continuous-journey equivalent: `CatmullRomCurve3` through 7 points, `getPointAt`/`getTangentAt`, curvature banking, `end: "+=600%"`, `scrub: 1`, speed streaks + HUD, ~1,200 buildings merged to a handful of draw calls): https://webdevpuneet.com/ui-snippets/three-scroll-city-flyover/
- **Codrops — Camera Fly-through on Scroll with Theatre.js + R3F** (keyframed cinematography in a visual editor, drei `ScrollControls pages={5}`; note its FOV 90 is very wide — see tokens): https://tympanus.net/codrops/2023/02/14/animate-a-camera-fly-through-on-scroll-using-theatre-js-and-react-three-fiber/

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Path model | **`CatmullRomCurve3`, 5–9 points, `getPointAt(p)`** | Arc-length parameterised = constant speed per scroll unit (unlike `getPoint`). Journey through space = spline rail. |
| Look-at | **Separate authored target curve/proxy**; tangent look-ahead `p + 0.01` only as base | Inside an interior the camera must glance (door, aisle, seat screen). Pure tangent-facing reads as a drone; authored glances read as a passenger. |
| Waypoint alternative | Legs with duration weights (e.g. 1/1/2/3.5/1) + per-leg ease | For a sequence of shots around a subject; weights are the pacing tool — the slow close pass gets the most scroll. |
| Scroll length | **`end: "+=400–600%"`** (~100–150vh per beat) | References: 500vh, 900vh, +=600%, pages=5. Beyond ~600% users fatigue and the pin feels like a trap. Final settle leg longest/slowest. |
| Scrub | **`0.7–1` numeric; never >1s lag** | Above ~1s the camera detaches from the finger. |
| Dampers | **At most two**: Lenis `lerp 0.09–0.1` *or* numeric scrub, plus light camera damp `MathUtils.damp(smoothP, p, 4, dt)` | Stacking smoother + scrub + damp compounds lag; stopping points go mushy. |
| FOV | **45–55° base**; widen +8–15° on the fast exterior leg only, slow scroll-coupled lerp | 45° both Codrops demos; 90° (Theatre demo) = game-like distortion + vestibular load. Never velocity-spiked. |
| Banking/roll | Curvature-derived, smoothed; **≤3° interior** | Passengers don't bank. |
| Fog | **Colour = page background = horizon, exactly**; density = f(p) | The single match that hides scene edges, pin seam and pop-in. Lerp lighting/fog/exposure by p, never switch. |
| Chapters | **3–5 beats**; caption fade-in 0.2 / hold 0.6 / fade-out 0.2 of its slice | Text holds still while read — fade during slow legs, never fastest travel. Kicker + one headline, DOM overlay, `pointer-events: none`. |
| Progress + skip | Progress bar/HUD **and an always-visible skip control** | The HUD is the user's only evidence scrolling works during a long pin; skip serves repeat visitors and keyboard users. Mandatory, not garnish. |
| Scene budget | **Tens of draw calls**, merged/instanced geometry, one texture atlas, baked lighting | City Flyover: ~1,200 boxes, handful of meshes. No bloom post-processing; additive sprites instead. |
| DPR | Cap **1.75–2** | Fog shortens the far plane. |
| Colour | One accent carried through HUD, captions, one in-scene element | The eye needs a thread. `mix-blend-difference` overlay or soft scrim keeps type legible. |

## Build recipe

Spline rail for position, separate curve for look-at, one ScrollTrigger progress, chapters as functions of the same progress. The procedural seat rows below stand in for your GLB cabin — swap the scene build, keep the camera rig. Poster/stills markup ships in the HTML so no-JS, no-WebGL and reduced-motion all land on a designed page.

```html
<section class="fly" id="fly">
  <canvas class="fly-canvas" aria-hidden="true"></canvas>
  <div class="fly-chapters" aria-hidden="true">
    <div class="fly-chapter"><p class="fly-kicker">01 — Sky</p><h2>Above the clouds</h2></div>
    <div class="fly-chapter"><p class="fly-kicker">02 — Approach</p><h2>Your aircraft, waiting</h2></div>
    <div class="fly-chapter"><p class="fly-kicker">03 — Cabin</p><h2>Down the aisle</h2></div>
    <div class="fly-chapter"><p class="fly-kicker">04 — Seat 14A</p><h2>Settle in</h2></div>
  </div>
  <div class="fly-progress" aria-hidden="true"><span></span></div>
  <a class="fly-skip" href="#after-fly">Skip intro</a>
  <!-- Reduced-motion / no-WebGL / no-JS: the same beats as stills in normal flow -->
  <div class="fly-stills">
    <figure><img src="https://picsum.photos/seed/fly-sky/1200/700" alt="View above the clouds"><figcaption>01 — Sky. Above the clouds.</figcaption></figure>
    <figure><img src="https://picsum.photos/seed/fly-cabin/1200/700" alt="Aircraft cabin aisle"><figcaption>03 — Cabin. Down the aisle.</figcaption></figure>
    <figure><img src="https://picsum.photos/seed/fly-seat/1200/700" alt="Seat 14A by the window"><figcaption>04 — Seat 14A. Settle in.</figcaption></figure>
  </div>
</section>
<section id="after-fly"><!-- ordinary content; booking CTA lives here --></section>
<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/ScrollTrigger.min.js"></script>
```

```css
.fly { position: relative; background: #0a1622; color: #f4f2ed; }
.fly-canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: none; }
.fly.is-live { height: 100vh; overflow: hidden; }
.fly.is-live .fly-canvas { display: block; }
.fly-chapters { position: absolute; inset: 0; pointer-events: none; display: none; }
.fly.is-live .fly-chapters { display: block; }
.fly-chapter { position: absolute; left: 6vw; bottom: 12vh; opacity: 0; }
.fly-kicker { font: 500 12px/1 monospace; letter-spacing: .18em; text-transform: uppercase; }
.fly-chapter h2 { font-size: clamp(34px, 6vw, 72px); margin: .15em 0 0; }
.fly-progress { position: absolute; left: 6vw; right: 6vw; bottom: 5vh; height: 2px;
  background: rgba(244,242,237,.25); display: none; }
.fly.is-live .fly-progress { display: block; }
.fly-progress span { display: block; height: 100%; width: 0; background: #ffb454; }
.fly-skip { position: absolute; top: 24px; right: 24px; z-index: 3; color: inherit;
  font: 500 13px/1 monospace; letter-spacing: .08em; }
.fly-stills figure { margin: 0 0 48px; } .fly-stills img { width: 100%; display: block; }
.fly.is-live .fly-stills { display: none; } /* stills only when NOT live */
```

```js
const fly = document.querySelector('.fly');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
// HARD GATE: reduced motion = chaptered stills, NO continuous travel (WCAG 2.3.3).
// No WebGL / no libraries = same stills. The canvas is decoration over a real outline.
if (!reduced.matches && window.THREE && window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  fly.classList.add('is-live');
  const canvas = fly.querySelector('.fly-canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a1622);            // fog = background = page
  scene.fog = new THREE.Fog(0x0a1622, 18, 60);
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 120); // 45–55° base
  scene.add(new THREE.HemisphereLight(0xcfe6ff, 0x2a1e14, 0.9));
  const warm = new THREE.PointLight(0xffb454, 0, 30); warm.position.set(0, 3, -14);
  scene.add(warm);

  // Stand-in scene: instanced seat rows either side of an aisle (swap for your GLB).
  const seatGeo = new THREE.BoxGeometry(0.55, 1.05, 0.55);
  const seatMat = new THREE.MeshStandardMaterial({ color: 0x274b63, roughness: 0.9 });
  const seats = new THREE.InstancedMesh(seatGeo, seatMat, 48);
  const m = new THREE.Matrix4(); let i = 0;
  for (let row = 0; row < 12; row++) for (const x of [-1.35, -0.72, 0.72, 1.35]) {
    m.setPosition(x, 0.55, -4 - row * 1.05); seats.setMatrixAt(i++, m);
  }
  scene.add(seats);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 60),
    new THREE.MeshStandardMaterial({ color: 0x16232e }));
  floor.rotation.x = -Math.PI / 2; floor.position.z = -14; scene.add(floor);

  // Authored route: sky → approach → door → aisle → seat. Glances on their own curve.
  const path = new THREE.CatmullRomCurve3([
    new THREE.Vector3(10, 7, 22), new THREE.Vector3(4, 3.2, 10),
    new THREE.Vector3(0.6, 1.8, 2), new THREE.Vector3(0, 1.55, -6),
    new THREE.Vector3(0.35, 1.35, -12.4), new THREE.Vector3(0.72, 1.25, -14.2),
  ]);
  const glance = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 2, 0), new THREE.Vector3(0, 1.6, -2),
    new THREE.Vector3(0, 1.4, -8), new THREE.Vector3(0.7, 1.1, -13),
    new THREE.Vector3(1.4, 1.0, -15), new THREE.Vector3(2.2, 1.0, -15.5),
  ]);
  const chapters = [...fly.querySelectorAll('.fly-chapter')];
  const bar = fly.querySelector('.fly-progress span');
  const state = { p: 0, smooth: 0 };
  ScrollTrigger.create({
    trigger: fly, start: 'top top', end: '+=500%', pin: true, scrub: 0.8,
    onUpdate: (self) => { state.p = self.progress; },
  });

  const pos = new THREE.Vector3(), look = new THREE.Vector3();
  let running = true, last = performance.now();
  const resize = () => {
    const w = fly.clientWidth, h = fly.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  };
  resize(); window.addEventListener('resize', resize);
  new IntersectionObserver(([e]) => { running = e.isIntersecting; }).observe(fly);
  document.addEventListener('visibilitychange', () => { running = !document.hidden; });

  (function loop(now) {
    requestAnimationFrame(loop);
    if (!running) { last = now; return; }        // pause off-screen / tab blur
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    state.smooth = THREE.MathUtils.damp(state.smooth, state.p, 4, dt);
    const p = state.smooth;
    path.getPointAt(p, pos); glance.getPointAt(p, look);
    camera.position.copy(pos); camera.lookAt(look);   // horizon stays near eye level
    camera.fov = 50 + 10 * Math.sin(Math.min(1, p / 0.35) * Math.PI); // widen fast leg only
    camera.updateProjectionMatrix();
    warm.intensity = 1.2 * THREE.MathUtils.smoothstep(p, 0.45, 0.75); // daylight → cabin
    scene.fog.near = 18 - 10 * p; scene.fog.far = 60 - 34 * p;
    chapters.forEach((el, idx) => {               // fade 0.2 / hold 0.6 / fade 0.2
      const local = p * chapters.length - idx;
      el.style.opacity = local < 0 || local > 1 ? 0
        : local < 0.2 ? local / 0.2 : local > 0.8 ? (1 - local) / 0.2 : 1;
    });
    bar.style.width = (p * 100).toFixed(1) + '%';
    renderer.render(scene, camera);
  })(performance.now());
}
```

Notes on the recipe:

- **Authoring a real interior:** hand-placing spline points blind inside a cabin is painful — author the path in Theatre.js or export the curve from Blender, then feed the points to the same rig. Production teams keyframe position + look-at like a film shot.
- **Waypoint variant:** for shots around a subject, replace the curves with pose legs in one scrubbed GSAP timeline, each leg its own duration weight and ease (Codrops 1/1/2/3.5/1). Tween plain proxy objects, copy into the camera per frame — never tween the camera itself.
- **Lazy start:** poster frame (the opening sky frame as an image) paints first; load engine + GLB at idle. The recipe's procedural seats keep it dependency-light for the demo.
- **Anchor audit:** pinning plus smooth-scroll containers break anchor links into/out of the section — test the skip link and any deep links; keyboard focus must tab past, the pin must release.

## Mobile / touch replacement

- Scroll is the input, so touch works — but shorten the pin to ~300–450%, simplify the scene (merged geometry, fewer lights), cap DPR ≤1.75–2, and test on a real mid-range phone: a janky flythrough is worse than a still.
- Default to **native touch scroll** (no smoothing) for predictability; references disagree on `smoothTouch` (0.1–2), and floaty stacks are a vestibular concern.
- Keep the skip control thumb-reachable and the chapter type large; HUD text is evidence scrolling works, keep it legible.

## Accessibility

- `prefers-reduced-motion: reduce` = **no flythrough.** Not slower, not direct scrub (`scrub: true` + ambient-off, as one reference ships, is a partial treatment — do not copy it as sufficient). Ship the **chaptered still sequence**: same beats, same copy, static frames in normal flow, or crossfades between authored poses with **no continuous travel**. WCAG 2.3.3 covers exactly this interaction-triggered large-scale motion.
- **No idle camera drift, ever** (auto-running motion, WCAG 2.2.2) — the camera moves only because the user scrolls.
- Even without the preference: roll ≤3° interior, no FOV spikes, no speed streaks on the interior leg, horizon stable, scrub lag ≤1s so stopping is easy.
- Offer a visible "Skip intro / Reduce motion" control for everyone — cheap insurance, doubles as the repeat-visitor skip.
- Canvas `aria-hidden`; headings/copy exist in the DOM outline and read correctly with WebGL off.

## Performance

- The scene is the budget: GLB with baked lighting or merged geometry + one atlas; **tens of draw calls, not hundreds**; instance repeated seats/windows.
- Lazy-load engine + model after first paint; pause rendering off-screen and on tab blur (recipe does both).
- DPR cap 1.75–2, fog to shorten far plane, additive sprites instead of bloom.
- Fallback ladder: full flythrough → reduced scene → chaptered stills → poster + copy.

## Do / Don't

- ✅ Do write the shot list first: beats, glances, where type holds still, how the final pose composes.
- ✅ Do decelerate into the destination — the settle leg is the emotional payoff, never arrive at full speed.
- ✅ Do match fog = background = horizon exactly, and lerp every lighting state by progress.
- ✅ Do make scroll-up fly backwards frame-for-frame; reversibility is non-negotiable.
- ❌ Don't stack Lenis + numeric scrub + camera damp; pick at most two dampers.
- ❌ Don't use FOV 90 game-wide angles, banking inside interiors, or velocity-spiked FOV.
- ❌ Don't trap the user: no skip, no progress, unreleasable pin = a broken page.
- ❌ Don't put essential copy in the 3D scene or hide the CTA at the end of a forced flight.

## Combination notes

- **Router rule:** *particles re-form = scroll-driven-3d; panels recycle forever = endless-panels; one image opens = layered-image-reveal; camera travels a finite authored route through a scene to a destination = 3d-page-flythrough.*
- Pairs well with: quiet DOM effects after the pin releases (mask-reveal grids, text-scramble headline at the destination), a magnetic CTA in the arrival section.
- Clashes with: scroll-driven-3d and endless-panels on the same page (three scroll cameras), any second long pin, pointer-chasers during the flight.

## What changed from the original reel claim

The reel sells "one continuous camera move, no page cuts". Research keeps the move but corrects the framing: the Contrail demo's internals were never observed, so every parameter here comes from opened equivalents (Codrops cinematic GSAP, City Flyover, Theatre.js route). The reel shows no reduced-motion behaviour — this skill makes chaptered stills with zero continuous travel a hard requirement, plus a mandatory skip control, because flythroughs combine full-screen optic flow, rotation and scroll-coupled zoom, the strongest vestibular triggers in the pack. FOV is held to 45–55° (not the 90° one reference uses), scroll length to 400–600%, and scrub lag to ≤1s.
