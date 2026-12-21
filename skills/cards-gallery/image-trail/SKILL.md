---
name: image-trail
description: "Build an image trail \u2014 small images spawn along the cursor's path inside a hero, pop in, linger briefly and fade away, each new image stacked on top. Use for ONE playful hero or portfolio-index section on desktop fine-pointer pages (creative studio, photographer, fashion, music). Never page-wide, never on touch, never under reduced motion, and images are pooled DOM nodes \u2014 never created or destroyed per spawn."
---

# Image Trail

Move the cursor across the hero and a trail of images spills out behind it — each one pops in at the pointer, hangs for about a second, then shrinks and fades as the next takes its place. The page underneath stays calm and typographic; the trail *is* the colour, the energy and the portfolio preview, all in one gesture.

This skill is one effect only. For a full page, combine it with at most 3–4 other effects from the pack (one hero effect maximum), and scope this one to a single hero or section — never the whole page.

## When to use

- A creative hero — studio, photographer, fashion label, music act — where the work itself should answer the cursor.
- A portfolio index or "selected work" section where the trail previews the projects before any click.
- Playful, image-rich brands with 8–12 strong images that deserve to be seen in motion.

## When NOT to use

- Page-wide. A trail that follows the user into body copy blocks reading and clicking; it belongs in one bounded section.
- Text-led, conversion-led or trust-led pages (SaaS pricing, legal, health) — the trail is decoration and will fight the message.
- Image-poor brands: with fewer than ~6 good images the repetition shows immediately.
- Touch devices and reduced-motion users: the effect is simply off (see below) — so the hero must already work beautifully with no trail at all.
- Over the top of essential content: the trail layer never carries information.

## Reference examples (researched 2026-12-10)

- **Codrops — Image Trail Effects, Manoela Ilic (2019) + Image Motion Trail sketches (2022)** (the origin of the genre; distance-gated spawning and a pooled, reused set of `<img>` elements in a rAF loop): article index https://tympanus.net/codrops/hub/tag/cursor/ and https://tympanus.net/codrops/hub/tag/repetition/ · original source (mirrored JS) https://cdn.prod.website-files.com/5fa8f95d19746e653c988f4b/643806d086f44b22c3a1f578_imgtrailjs.txt
- **MotionPrompts — Mouse Image Trail with GSAP** (documented rebuild of award-site trails, including Burocratik and 24/7 Artists variants; the numbers reference for the tokens below): https://motionprompts.dev/how-to/mouse-image-trail-effect/
- **GSAP Prompt Library — MED-07 / MED-08 / MED-09 Cursor Image Trail family** (base trail, velocity-reactive variant, sequential filmstrip variant): https://gsap.brxprod.com/effects/
- Supporting: DiMaac's rebuilt image mouse trail project https://dimaac.com/projects

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Spawn gate | **Distance travelled: 90–100px** (researched band 60–120px; Codrops canonical = 100px) | **Not a timer.** Distance gating gives even spacing at any pointer speed; a time gate floods on fast moves and gaps on slow ones. |
| Pointer smoothing | rAF loop polls a **lerped pointer cache (factor 0.1)** and compares against the *last shown* position | Spawning happens in the render loop, never directly in the `pointermove` handler. |
| Enter animation | **Scale 0.6 → 1, 0.4s, `power3.out`** | Fixed start scale — variety comes from the image set, not random scale per spawn. Clip-path opening is a variant, not the default. |
| Exit animation | Starts at **+0.6s**: opacity → 0, scale → **0.85**, **0.5s, `power2.in`** | Total image life ≈ **1.1s** (band 0.9–1.2s). |
| Rotation | Random **−10°…+10°** per spawn | ±15° exists only in playful Codrops sketches; production rebuilds use ±10°. |
| Pool | **~10–15 pre-built, reused `<img>` elements**; one per source image is the Codrops pattern | The pool must be ≥ the number visible at once, or images visibly teleport from the trail's tail to its front. `gsap.killTweensOf` before every reuse. |
| Image set | **8–12 project images** recommended (documented range 6–15) | Cycle them in order for a filmstrip read, or sequentially through the set — not random repeats. |
| Image size | **~180px wide** (band 150–250px), `object-fit: cover`, served at ~400px | Oversized sources are the silent performance killer; serve display-size files. |
| Stacking | **Monotonically increasing z-index** per spawn | Newest image always on top. |
| Layer rules | `position: fixed`, `pointer-events: none`, scoped to the section, hidden on leave | The trail must never intercept a click or outlive its section. |
| Typography underneath | Huge centred uppercase grotesque headline, tight tracking, *behind* the trail layer | Text must be fully readable with the trail off — the trail never carries content. |
| Colour underneath | Muted, low-chroma page (off-white / black) | The images carry the palette. A monochrome image set is the restrained variant. |

## Build recipe

Structure: the section owns a fixed-position trail layer. At setup, build the pool **once** — one `<img>` per source image — and preload every source before enabling anything (an unloaded image flashing an empty box at the cursor is the classic failure). A single rAF loop lerps a pointer cache, and when the smoothed pointer has travelled past the distance threshold from the last spawn point, it recycles the next pooled image to the pointer and plays its in/out timeline. GSAP (CDN) runs the per-image timelines; the spawning logic is vanilla.

```html
<section class="trail-hero">
  <h1 class="trail-title">Studio<br>Marigold</h1>
  <p class="trail-sub">Photography &amp; art direction — Colombo / everywhere</p>
  <div class="trail-layer" aria-hidden="true"></div>
</section>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
```

```css
.trail-hero { position: relative; min-height: 100svh; overflow: hidden;
  display: grid; place-content: center; text-align: center; background: #0e0d0b; color: #f4f2ed; }
.trail-title { font: 700 clamp(56px, 11vw, 132px)/0.95 "Space Grotesk", sans-serif;
  letter-spacing: -0.02em; text-transform: uppercase; margin: 0; }
.trail-sub { font: 400 16px/1.5 "Inter", sans-serif; opacity: .7; }
.trail-layer { position: fixed; inset: 0; pointer-events: none; z-index: 5; }
.trail-img { position: fixed; top: 0; left: 0; width: 180px; aspect-ratio: 4 / 3;
  object-fit: cover; border-radius: 6px; pointer-events: none;
  opacity: 0; visibility: hidden; will-change: transform, opacity; }
```

```js
// Gates first: fine pointer only, and a hard reduced-motion off-switch.
const fineTrail = window.matchMedia('(hover: hover) and (pointer: fine)');
const reducedTrail = window.matchMedia('(prefers-reduced-motion: reduce)');

const hero = document.querySelector('.trail-hero');
const layer = hero.querySelector('.trail-layer');
const IMAGES = [ // 8–12 project images, display-size (~400px) files
  'https://picsum.photos/seed/marigold1/400/300',
  'https://picsum.photos/seed/marigold2/400/300',
  'https://picsum.photos/seed/marigold3/400/300',
  'https://picsum.photos/seed/marigold4/400/300',
  'https://picsum.photos/seed/marigold5/400/300',
  'https://picsum.photos/seed/marigold6/400/300',
  'https://picsum.photos/seed/marigold7/400/300',
  'https://picsum.photos/seed/marigold8/400/300',
  'https://picsum.photos/seed/marigold9/400/300',
  'https://picsum.photos/seed/marigold10/400/300'
];
const THRESHOLD = 100; // px of pointer travel between spawns (band 60–120)

if (fineTrail.matches && !reducedTrail.matches && window.gsap) {
  // Build the pool ONCE — nodes are reused forever, never created/destroyed per spawn.
  const pool = IMAGES.map((src) => {
    const img = document.createElement('img');
    img.src = src; img.alt = ''; img.className = 'trail-img';
    layer.appendChild(img);
    return img;
  });
  let next = 0, z = 10, inside = false;
  const mouse = { x: innerWidth / 2, y: innerHeight / 2 };
  const cache = { x: mouse.x, y: mouse.y };
  const last = { x: cache.x, y: cache.y };

  hero.addEventListener('pointerenter', () => { inside = true; });
  hero.addEventListener('pointerleave', () => { inside = false; });
  hero.addEventListener('pointermove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });

  const spawn = (x, y) => {
    const img = pool[next];
    next = (next + 1) % pool.length;
    gsap.killTweensOf(img); // mandatory before reuse — stops competing timelines
    gsap.set(img, {
      x: x - img.offsetWidth / 2, y: y - img.offsetHeight / 2,
      scale: 0.6, rotation: gsap.utils.random(-10, 10),
      opacity: 1, visibility: 'visible', zIndex: z++
    });
    gsap.to(img, { scale: 1, duration: 0.4, ease: 'power3.out' });        // enter
    gsap.to(img, {                                                          // exit
      opacity: 0, scale: 0.85, duration: 0.5, ease: 'power2.in', delay: 0.6,
      onComplete: () => gsap.set(img, { visibility: 'hidden' })
    });
  };

  gsap.ticker.add(() => { // one rAF loop polls the smoothed pointer
    cache.x += (mouse.x - cache.x) * 0.1;
    cache.y += (mouse.y - cache.y) * 0.1;
    if (inside && Math.hypot(cache.x - last.x, cache.y - last.y) > THRESHOLD) {
      spawn(cache.x, cache.y);
      last.x = cache.x; last.y = cache.y;
    }
  });
}
```

Notes on the recipe:

- **Preload before enabling:** in production, wait for the pool images' `load` events (or `img.decode()`) before attaching the ticker — the recipe enables immediately only because the demo sources are small; the rule stands: no spawn may ever show an unloaded box.
- **Batch-drop variant (MotionPrompts):** tiles accumulate while the pointer moves, and after ~100ms of pointer idle the whole batch drops off-screen (`y: 1000, scale .5, opacity 0`) with a stagger. A stronger exit for portfolio heroes.
- **Velocity-reactive variant (GSAP MED-08):** spawn rate and size respond to pointer speed — fast movement makes many small images, slow movement makes few large lingering ones. Add only if the base trail feels flat.
- **Filmstrip variant (MED-09):** the recipe already cycles images in order; lean into it by ordering the set as a story so the trail reads as a slideshow.
- **No-GSAP fallback:** the Burocratik variant does the same job with a CSS transition pop + collapse in under 1s. The distance gate and the pool are not optional in either version — they are the effect's engineering, not its styling.

## Mobile / touch replacement

- **Off on touch, entirely.** There is no hover on a phone, and a trail chasing a scroll-drag finger feels broken. Gate on `(hover: hover) and (pointer: fine)`.
- Fallbacks seen in production: a single image revealed on tap, or nothing at all. Nothing is the safer default — the hero's type and layout must already carry the section.
- Never spawn on scroll or on drag; if the pointer is not a fine pointer, the trail layer stays empty.

## Accessibility

- `prefers-reduced-motion: reduce` = **disable entirely** — no spawner, no frame loop, no notice-while-continuing. The trail is decorative and non-essential (WCAG 2.3.3 territory), so the correct reduced experience is its absence.
- All trail images are decorative: `alt=""` and the layer is `aria-hidden="true"`. The same images, if they matter, appear elsewhere as real content with real alt text.
- The headline and copy underneath must be fully readable and fully usable with the trail off — test the page with JS disabled.
- `pointer-events: none` on every trail element, always: a decorative layer that can eat a click is a bug, not an effect.

## Performance

- Done right this is nearly free: transform/opacity on a reused pool of ~10 fixed elements. The costs all come from doing it wrong:
  - **Creating/removing DOM nodes per spawn** — layout churn at pointer rate. Pool and reuse, always.
  - **Oversized source images** — serve ~400px display-size files, not originals.
  - **Clip-path / blur entrances** — they repaint every frame; the scale/opacity default exists for a reason.
- `gsap.killTweensOf` on reuse is mandatory, and the single ticker loop replaces any per-event timers.
- Cap the section's ambition: one trail, one section — a second trail doubles the image weight for no new idea.

## Do / Don't

- ✅ Do gate spawning on distance travelled (90–100px), inside one rAF loop with a lerped pointer cache.
- ✅ Do pool ~10–15 elements, preload every source, and cycle 8–12 images in order.
- ✅ Do keep the page underneath muted and typographic so the images become the palette.
- ✅ Do scope it to the hero, hide it on leave, and let it be nothing on touch.
- ❌ Don't spawn on a timer (the original 70ms) or on every `pointermove` event.
- ❌ Don't randomise spawn scale (0.8–1.2) — enter from a fixed 0.6 and let the image set provide variety.
- ❌ Don't create or remove DOM nodes per spawn, and don't forget `killTweensOf` on reuse.
- ❌ Don't run it page-wide, over body copy, or under reduced motion.

## Combination notes

- Pairs well with: Text Roll on Hover (the nav stays typographic while the hero plays), Magnetic Button (one calm CTA inside a wild hero — give it clearance from the trail layer), Scroll Text Reveal below the hero (the page calms down as it goes), Curved Wipe Transition into the section.
- Clashes with: Hover Image Reveal (two image-follows-pointer systems in one page is one too many), Holographic Card in the same viewport (the trail hides the foil), Dock Magnification (competing pointer spectacles), Liquid Metal behind it (two colour sources fighting).
- Page budget: this **is** a hero effect when used — it takes the hero slot, so the hero gets no second big effect.

## GetLayers variant note (added 2026-12-10)

Checked against Den Kravchu's GetLayers reel ("9 website effects AI won't build for you"), effect 2 — the **Dantora** template (getlayers.ai/layer/dantora: "photographs trailing off the pointer"). Verdict: **the same effect as this skill, no separate skill** — the reel check produced two additions only:

- **90px is a named denser preset.** The reel's "a new photo every 90px" sits inside this skill's researched 60–120px spawn band (Codrops canonical is 100px; MotionPrompts' published code also uses exactly 90px). Use **90px** when a brief wants the trail slightly denser than the 100px default — it is a production-attested tuning value, not a different mechanism. Nothing else changes: distance gating in a rAF loop, pooled nodes, same enter/exit lifecycle.
- **The Dantora stacking pattern:** Dantora layers this DOM image trail **over a WebGL fluid/noise-flow hero** (there, a green ink double-helix scene for a medical clinic). It works because the two effects use different visual channels — the fluid parts around the cursor continuously, the trail fires discretely at each spawn gate. Keep the trail DOM-based and pooled so the GPU budget stays with the background, and treat **two cursor-reactive layers in one viewport as the ceiling** — never add a third (no trail + fluid + magnetic/holographic spectacle stacked together).

## What changed from the original pack recipe

Researched corrections baked into this skill (full evidence in the pack's research file `02-image-trail.md`): spawn trigger corrected from **every 70ms** to **distance-gated at 60–120px (100px canonical)** inside a rAF loop with a 0.1-lerped pointer cache — the single biggest correction; random spawn scale 0.8–1.2 **removed** — fixed enter from **0.6 → 1 in 0.4s `power3.out`**, exit at +0.6s to **0.85 over 0.5s `power2.in`** (total life ≈1.1s, not one 0.8s fade); "remove from DOM" **reversed** — pool and reuse ~10–15 nodes with `killTweensOf` on reuse; rotation narrowed from ±15° to **±10°** for production; image count raised from 5–8 to a recommended **8–12** (documented range 6–15). Added that the original missed: monotonically increasing z-index, the preload requirement, hero-only scoping, and the velocity-reactive and batch-drop variants.

- **GetLayers reel check (2026-12-10):** Den Kravchu's Dantora demo was researched against this skill (research file `d2-image-trail-getlayers.md`) — verdict: **same effect, no separate skill**. The reel's 90px spawn distance is a preset inside this skill's 60–120px band, and Dantora's trail-over-fluid-hero stacking is recorded in the GetLayers variant note above.
