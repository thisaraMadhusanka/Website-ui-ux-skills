---
name: 3d-carousel-cylinder
description: "Build a 3D carousel cylinder \u2014 portfolio cards stand on a closed ring at a derived radius and a pinned, scroll-scrubbed section rotates the whole ring so cards come to the front, wrap around the sides and loop endlessly. Use for a showpiece portfolio/case-study section on desktop (activates \u2265900px only). Radius is always derived from card width, gap and count \u2014 never guessed; no pin and no rotation under prefers-reduced-motion or below the width gate, where a swipe row or grid replaces it. Drag ring mode (pack #8) swaps the scroll driver for drag/flick inertia, idle auto-rotate and snap on the same ring geometry."
---

# 3D Carousel (Scroll-Driven Cylinder)

Cards stand on the faces of a closed cylinder. Each card's transform is set **once** — `rotateY(i × 360°/N) translateZ(R)` — and never changes again; the only thing that ever animates is the parent ring's `rotateY`, driven by page scroll inside a pinned section. Scroll down and the ring turns: the front card swings away around the side, the next card arrives dead-front at its true size, and after a full turn the first card is back — no clones, no seam, no jump, because the track is a closed ring.

This skill is one effect only. For a full page, combine it with at most 3–4 other effects from the packs (one hero effect maximum), and count this section against the page's pinned-section budget (max 2).

## When to use

- A portfolio / case-study set that deserves a showpiece moment — "these projects are objects worth walking around".
- A full pinned section between content sections on a desktop-first page with a dark or strongly-contrasted stage.
- Collections of 6–12 image-led cards where the browsing *is* the experience, not a step toward a click.

## When NOT to use

- When the user needs to *drive* the browsing — drag, click a neighbour, autoplay through items. That is Cover Flow (pack #1, skill 11), a different model; see Combination notes for the router rule.
- Below ~900px wide, on touch-first pages, or anywhere a pinned 3D section would be the jank risk — use the swipe-row fallback.
- Text-heavy cards. Mirrored or angled live text is unreadable; artwork goes on the cards, metadata lives outside the ring.
- More than ~12 cards, or fewer than 6 (reads as a prism toy).
- On a light page where the cylinder's edges vanish and the back cards become noise — or on a page that already has 2 pinned sections.

## Reference examples (researched 2026-12-10)

- **GetLayers — Stride** (the reel's reference): https://getlayers.ai/layer/stride — opened 2026-12-10. Honesty note: a text fetch returns only the catalogue page (title, Fintech category, static preview image, and the template's one-line description — a deep-blue fintech landing, "a filament of light pulses at the heart of the hero"). **The live cylinder does not render in the fetch: no card count, radius or scroll parameters were observable, and none are claimed from GetLayers.** The behaviour is documented from the reel description plus the independent implementations below.
- **WebDevPuneet — Scroll Rotate Gallery** (a working, copyable implementation of exactly this effect — 6 cards, GSAP + ScrollTrigger + pure CSS 3D, `end: "+=200%"`): https://webdevpuneet.com/ui-snippets/scroll-rotate-gallery/
- **WebDevPuneet — 3D Scroll Carousel section template** (cylinder plus coverflow/tilted/arc styles from one scrubbed progress value, snapping, ≥900px activation gate): https://webdevpuneet.com/website-section-templates/scroll-ring/
- **David DeSandro — CSS 3D Transforms Carousel** (the canonical geometry source every CSS cylinder descends from — radius derived by trigonometry, `perspective: 1000px`): documented at https://deepwiki.com/desandro/3dtransforms/6.7-carousel
- **MotionPrompts — Three.js 3D image gallery on scroll** (the WebGL variant and the CSS-3D-vs-Three.js decision rule): https://motionprompts.dev/how-to/threejs-image-gallery-scroll/
- **Capture Motion — 3D carousel in CSS** (button/keyboard-driven ring, same geometry, front-card status line — the fallback pattern): https://capturemotion.dev/blog/3d-carousel-css/

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Card transform (set once) | `rotateY(i × 360°/N) translateZ(R)` | Cards never animate individually. Per-card animation is the beginner's wrong turn. |
| Angular step θ | **360° / N** | N=6 → 60°, N=8 → 45°, N=9 → 40°, N=12 → 30°. |
| Radius R | **`((W + G) / 2) / tan(π / N)` — derived, never guessed** | W = card width, G = gap. Too small → neighbours clip into each other; too large → flat, distant ring. CSS can compute it: `calc((var(--w) + var(--gap)) / 2 / tan(180deg / var(--n)))`. |
| Worked radii | N=6 → **230px** (reference snippet); N=9, W=210 → **288px** (DeSandro); N=8, W=120 + G=14 → **162px** | Use these to sanity-check your derivation. |
| Card count N | **6–12** (portfolio); 6 in the reference snippet | Fewer reads as a toy prism; more crowds the back of the ring. |
| Stage perspective | **1000px** (working band 900–1200px) | On the stage element; ring has `transform-style: preserve-3d`. |
| Ring transform | `translateZ(−R) rotateY(angle)` | The −R pullback puts the front card at z = 0, its true size, with crisp text. |
| Pin length | **`end: "+=200%"`** | Two viewport-heights of pinned scroll. Counts toward the max-2-pins page budget. |
| Scrub | `scrub: 0.5–1` catch-up lag (or `true` with a smooth-scroll library feeding ScrollTrigger) | The rotation tween itself is `ease: "none"` — any ease makes scroll→angle non-invertible and snap points drift. |
| Total rotation across the pin | **180°–360°** typical | ≥360° gives the full endless feel inside a finite pin. |
| Snap variant | Progress tweened 0 → N−1, `snap: 1 / (N−1)` | The section never rests mid-turn; a caption block outside the ring updates per front card. |
| Back cards | `backface-visibility: hidden`; or fade/blur past ~45°, hide past ~90° | Never show mirrored content. Pick one system — don't also bake per-card opacity classes (double-dimming muddies the front card's neighbours). |
| Optional life | Ring `y` float ± a few px, `sine.inOut` yoyo, independent of the scrub | GSAP composes it with the scrubbed `rotateY` without conflict. |
| Stage | Dark / strongly contrasted, soft shadow pool or radial glow under the ring, `overflow: hidden` on the section | Shading is optical (perspective), not authored. |
| Activation gate | **≥900px** wide AND no reduced-motion preference | Below the gate: swipe row / grid (see Mobile). |

## Build recipe

CSS 3D route (the default): author the cards in a normal grid first — that grid *is* the no-JS, small-screen and reduced-motion state — then let JS measure, derive R, set each card's transform once, and pin the section. The caption block under the stage is driven by the same data and doubles as the accessibility status line.

```html
<section class="cyl-section" id="work">
  <h2 class="cyl-heading">Selected work</h2>
  <div class="cyl-stage">
    <div class="cyl-ring" id="cyl-ring">
      <article class="cyl-card"><img src="https://picsum.photos/seed/stride-1/640/420" alt="Project Aurora — fintech dashboard"></article>
      <article class="cyl-card"><img src="https://picsum.photos/seed/stride-2/640/420" alt="Project Beacon — banking app"></article>
      <article class="cyl-card"><img src="https://picsum.photos/seed/stride-3/640/420" alt="Project Compass — payments platform"></article>
      <article class="cyl-card"><img src="https://picsum.photos/seed/stride-4/640/420" alt="Project Delta — trading tools"></article>
      <article class="cyl-card"><img src="https://picsum.photos/seed/stride-5/640/420" alt="Project Ember — savings product"></article>
      <article class="cyl-card"><img src="https://picsum.photos/seed/stride-6/640/420" alt="Project Flux — lending flow"></article>
    </div>
  </div>
  <p class="cyl-caption" id="cyl-caption" aria-live="polite">Project Aurora — fintech dashboard</p>
</section>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js"></script>
```

```css
.cyl-section { background: #060a18; color: #f4f2ed; padding: 96px 24px; overflow: hidden; }
.cyl-heading { font: 600 clamp(32px, 5vw, 56px)/1.05 "Space Grotesk", sans-serif; text-align: center; margin: 0 0 40px; }
/* Fallback state (no JS, <900px, reduced motion): a swipeable snap row. */
.cyl-stage { max-width: 1200px; margin: 0 auto; }
.cyl-ring { display: flex; gap: 20px; overflow-x: auto; scroll-snap-type: x mandatory; padding-bottom: 12px; }
.cyl-card { flex: 0 0 78%; scroll-snap-align: center; border-radius: 16px; overflow: hidden; }
.cyl-card img { display: block; width: 100%; height: auto; }
.cyl-caption { text-align: center; font: 500 16px/1.4 "Inter", sans-serif; min-height: 1.4em; margin: 24px 0 0; }
/* Ring state: JS adds .is-ring only when the gate passes. */
.cyl-stage.is-ring { perspective: 1000px; height: 72svh; display: grid; place-items: center; }
.cyl-ring.is-ring { position: relative; display: block; overflow: visible; padding: 0; width: 0; height: 0; transform-style: preserve-3d; will-change: transform; }
.cyl-card.is-ring { position: absolute; left: 0; top: 0; flex: none; backface-visibility: hidden; transform-origin: center center; }
```

```js
// 3D CAROUSEL CYLINDER — cards static, ring rotates, scroll drives.
// Gate: >=900px and no reduced-motion preference; otherwise the CSS snap-row fallback stands.
const stage = document.querySelector('.cyl-stage');
const ring = document.getElementById('cyl-ring');
const cards = Array.from(ring.querySelectorAll('.cyl-card'));
const caption = document.getElementById('cyl-caption');
const CAPTIONS = cards.map((c) => c.querySelector('img').alt);
const gate = window.matchMedia('(min-width: 900px)');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

let trigger = null;

function buildRing() {
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  const N = cards.length;
  const W = Math.min(420, stage.clientWidth * 0.42); // cards ~40-55% of stage width on desktop
  const G = 24;
  const R = ((W + G) / 2) / Math.tan(Math.PI / N); // derived, never guessed
  stage.classList.add('is-ring');
  ring.classList.add('is-ring');
  cards.forEach((card, i) => {
    card.classList.add('is-ring');
    card.style.width = W + 'px';
    card.style.marginLeft = (-W / 2) + 'px';
    card.style.marginTop = (-W * 0.33) + 'px';
    card.style.transform = `rotateY(${i * (360 / N)}deg) translateZ(${R}px)`;
  });
  ring.style.transform = `translateZ(${-R}px) rotateY(0deg)`;

  const rotation = { angle: 0 };
  trigger = gsap.to(rotation, {
    angle: -360, // one full turn across the pin = the endless feel
    ease: 'none',
    scrollTrigger: {
      trigger: '.cyl-section',
      start: 'top top',
      end: '+=200%',
      pin: true,
      scrub: 0.6,
      onUpdate: () => {
        ring.style.transform = `translateZ(${-R}px) rotateY(${rotation.angle}deg)`;
        const front = ((Math.round(-rotation.angle / (360 / N)) % N) + N) % N;
        if (caption.textContent !== CAPTIONS[front]) caption.textContent = CAPTIONS[front];
      }
    }
  });
  // Optional life: a gentle float that composes with the scrubbed rotation.
  gsap.to(stage, { y: 6, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
}

function teardownRing() {
  if (trigger) { trigger.scrollTrigger && trigger.scrollTrigger.kill(); trigger.kill(); trigger = null; }
  stage.classList.remove('is-ring');
  ring.classList.remove('is-ring');
  ring.style.transform = '';
  cards.forEach((card) => {
    card.classList.remove('is-ring');
    card.style.transform = ''; card.style.width = ''; card.style.marginLeft = ''; card.style.marginTop = '';
  });
  if (window.ScrollTrigger) ScrollTrigger.refresh();
}

function applyGate() {
  if (gate.matches && !reduced.matches) { if (!trigger) buildRing(); }
  else teardownRing();
}
applyGate();
gate.addEventListener('change', applyGate);
reduced.addEventListener('change', applyGate);
window.addEventListener('resize', () => { if (trigger) { teardownRing(); applyGate(); } });
```

Notes on the recipe:

- **Derive, then verify:** compute R from the formula every build (it changes with card width and count). Sanity-check against the worked values in the tokens table — N=6 at the snippet's size lands near 230px.
- **Snap variant:** if the design needs the section to always rest with a card dead-front, tween a `progress` value 0 → N−1 with `snap: 1 / (N−1)` instead of a raw −360° rotation, and drive the caption from the snapped index. Same geometry, same gate.
- **Angle-fade variant:** instead of `backface-visibility: hidden`, fade/blur each card by its current angle and hide past ~90° — costs a per-frame read of the ring angle; only choose it when the design needs visible card backs (e.g. two-sided cards).
- **Three.js variant:** only when you need curved planes, shader dimming/distortion, dozens-to-hundreds of tiles, or camera travel — planes at `x = sin(a)·R, z = cos(a)·R, rotation.y = a`, scroll writes `ring.rotation.y`. For a dozen images with real links, CSS 3D is the same ring with accessible HTML and no WebGL (MotionPrompts' decision rule).
- **Drag as secondary input** (GSAP Draggable synced to the same progress) is a known hard integration — budget for it explicitly or don't promise it. Arrow keys on a focused stage follow the Capture Motion pattern.

## Mobile / touch replacement

- Below **900px** the cylinder does not run: the maintained template this research is based on deactivates it there and substitutes a **swipeable snap-scroll row** (the recipe's default CSS state) or a stacked grid. Reasons: the derived radius makes a cramped, fast-spinning ring at phone widths, and pinned `preserve-3d` sections are where mobile browser bugs concentrate.
- Touch needs no separate gesture — scroll is the input — which is this effect's one mobile virtue *when* it runs. It still shouldn't run on phones.
- The fallback row must contain every card, fully reachable, with the same captions available as text — not a reduced teaser.

## Accessibility

- `prefers-reduced-motion: reduce` = **no pin, no rotation.** Cards render as the static row/grid with all content reachable and index changes instant. A rotating-under-scroll object is exactly the vestibular trigger the preference exists for.
- No live text on tilted or back cards. The legible type lives outside the ring: the section heading, and the caption block that updates as cards land front — marked `aria-live="polite"` so the front card is announced (the Capture Motion status-line pattern).
- Cards that are links must remain real links in the fallback state, and keyboard users must be able to reach every project without the ring — the row/grid gives them that; never let the ring be the only state the content exists in.
- Don't trap scroll: rotation per scroll distance should feel 1:1 across the `+=200%` pin, and the pin must release exactly at its end.

## Performance

- CSS 3D route: one composited transform on the ring plus N pre-transformed card layers; ScrollTrigger updates a single `rotateY` — no per-frame JS math in the parent-rotation model.
- Cost scales with card count and card size: keep N ≤ 12, right-size card images, `will-change: transform` on the ring only. Large textured layers can repaint on some mobile GPUs as they cross the back — another reason for the 900px gate.
- Pinning has its own cost (see the Pinning skill): max 2 pinned sections per page, and refresh ScrollTrigger after images/fonts load so the pin distance is measured against the real layout.

## Do / Don't

- ✅ Do derive R from `((W + G) / 2) / tan(π / N)` and set card transforms exactly once.
- ✅ Do put artwork on the cards and metadata in the caption block outside the ring.
- ✅ Do author the grid/row first — it is the no-JS, mobile and reduced-motion state.
- ✅ Do keep the rotation tween `ease: "none"` and get smoothness from scrub lag or a smooth-scroll library.
- ❌ Don't animate cards individually, guess the radius, or author per-card dimming classes on top of optical shading.
- ❌ Don't run it below 900px, under reduced motion, or as a compact in-page widget — it earns a full pinned section or it doesn't ship.
- ❌ Don't claim Stride's geometry — GetLayers published none; the numbers here are from the independent implementations cited.
- ❌ Don't reach for Three.js for a dozen linked images; CSS 3D keeps them real, focusable HTML.

## Combination notes

- **Cover Flow (pack #1, skill 11) is the sibling, not a substitute.** Different geometry (flat offset-driven row vs closed ring), different driver (user drags/clicks vs page scroll), different looping (finite track vs inherently endless), different front item (pops toward viewer vs true size at z = 0). **Router rule: if the user drives it, it's Cover Flow; if the page scroll drives it around a closed ring, it's this skill.** Never put both on one page — two 3D card systems is one too many.
- Pairs well with: Pinning (the engine this section runs on — count it in the pin budget), Mask Reveal for the sections that follow (scroll reveals stay quiet after a scroll showpiece), Text Roll on Hover and Magnetic Button in the header (light, pointer-driven, different viewport), Scroll Text Reveal as a calm section before or after.
- Clashes with: Horizontal Scroll (a second pinned scroll-hijack — the page gets two competing scroll mechanics), Image Sequence on Scroll (another pinned heavyweight), Scroll-Driven 3D as a site-wide canvas *plus* this ring (two 3D systems fighting for the same attention).
- Page budget: a showpiece section, not the hero effect by default — and it spends one of the page's 2 pins.

## Mode — Drag ring (throw the ring, added 2026-12-14)

Pack #8 verdict: **variant, not a new skill** — a carousel ring is this
skill's closed-ring geometry (`rotateY(i·360/N) translateZ(R)`, R derived,
never guessed) with a different driver: **drag/flick with inertia + idle
auto-rotate + snap**, instead of the pinned scroll scrub.

**Driver.** One rotation value for the whole ring. Drag via a proxy at
0.2–0.3°/px (0.25 canonical); release keeps angular velocity and decays;
when velocity falls below threshold, spring-snap to the nearest card.
Idle spin 20–30s/rev, pausing on hover, drag and focus-within. Cards
6–12 (8 canonical), perspective 1000–1400px. Backface hidden for the clean
read, or visible-and-dimmed for the sculptural read — pick one.

**Input contract.** Touch drag is horizontal only (`touch-action: pan-y`
so vertical swipe still scrolls the page). Keyboard: arrows step one card,
Enter opens the front card, Escape closes. Front card's link is reachable;
back cards are inert/`aria-hidden` until they come front. Caption for the
front card lives outside the ring, synced on snap.

**Reduced motion:** no idle spin; stepped/instant rotation or the static
row/grid fallback. Transform-only animation, one rotation write per frame.

**Router:** page scroll drives the ring = cylinder default above; user
throws the ring = drag ring mode; open arc with centre-pop = Cover Flow
(11). Never two 3D card systems on one page.

## What changed from the reel's description

The reel's description — "scroll turns portfolio cards around a virtual cylinder; cards come to the front, rotate away, and loop around" — is accurate as far as it goes, and research confirmed the model behind it (full evidence in the pack's research file `d4-3d-carousel-cylinder.md`). What research added and corrected: (1) **GetLayers publishes no geometry for Stride** — the catalogue page observable by fetch is a deep-blue fintech template description; every number in this skill (radius formula, N=6–12, perspective 1000px, `+=200%` pin) comes from independent working implementations, chiefly WebDevPuneet and DeSandro. (2) The mechanic the reel doesn't state: **cards never move — only the ring does**, and the radius is a derived apothem, not a design choice. (3) The distinction the packs needed: this is **not** pack #1's Cover Flow — different geometry, driver, looping and mobile behaviour, with the router rule recorded above.
- **Pack #8 update (2026-12-14) — Carousel ring:** verdict **variant/mode** — same ring geometry and derived radius; drag+inertia+idle+snap driver folded in as the Drag ring mode section above. Evidence in pack #8 research `04-carousel-ring.md` (~/workspace/smartduke-components-pack-8/research/). SmartDuke internals not claimed; "300 components / Fable 5.2" is marketing.
