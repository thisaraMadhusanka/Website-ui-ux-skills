---
name: hero-hover-crack-reveal
description: "Build a hero hover crack reveal \u2014 a full-bleed hero of two pixel-aligned images where hovering splits the top image open along a jagged seam (or melts it open with a fluid mask) to expose the image hidden underneath. Use for portfolio, product-teaser, before/after and editorial heroes built on curiosity. One reveal per page; the under-image is a delight layer, never essential content; any strobe/flash layer stays OFF by default (photosensitivity), and reduced motion gets the final state instantly."
---

# Hero Hover Crack Reveal

A hero with something under it. Two versions of the same frame — same size, same framing, same light — are stacked pixel-perfect, and the pointer tears the top one open: along a jagged seam that splits apart like cracked glass in the recipe below, or through a fluid mask that melts a hole at the cursor and closes behind it in the documented variant. The reveal follows the hover, and the edge treatment is the whole trick — offset the two layers in opposite directions at the rim and add a thin highlight, and the opening reads as a material; skip it, and it reads as a cut-out.

This skill is one effect only. For a full page, combine it with at most 3–4 other effects from the packs (one hero effect maximum) — this effect, when used, is that hero effect.

## When to use

- Portfolio and product-teaser heroes whose job is curiosity: "there is something under this."
- Before/after, day/night, outside/inside — any pair where the second state is a genuine surprise.
- Editorial covers and campaign heroes with two strong, aligned versions of one frame.

## When NOT to use

- When the two images cannot be made pixel-aligned (same crop, same light). Any misalignment reads as a jump cut, not a reveal — this kills the effect before any code matters.
- To hide essential content. Headline and CTA live in the DOM above the canvas and work with the effect off; the under-image is a delight layer.
- More than one reveal per page, or a reveal smaller than a hero band — the gesture needs a full-bleed stage.
- With a flash/strobe layer enabled by default — see Accessibility. It ships **off**.
- Users who prefer reduced motion: no simulation, no idle sweep, final state immediately (see Accessibility).

## Reference examples (researched 2026-12-10)

> ⚠️ Honesty note: this effect comes from Charles Liu's reel "10 website effects that hit different", whose demo-site links were lead-gen (comment "STANDOUT") — **the reel's original demo site is UNIDENTIFIED**. Every reference below is an **equivalent** found by web research — not the reel's site. A second honesty note, from the research itself: **no opened equivalent ships a literal jagged crack.** The family splits into (a) fluid/mask reveals that open a hole at the pointer and (b) split-panel reveals where the image divides along a seam. Both are documented below; the crack read in the recipe comes from the seam's edge treatment and is labelled synthesis where it appears.

- **Ghost Studio — Liquid Reveal** — the closest equivalent, opened and read in full including the author's complete build prompt and constants: full-screen WebGL2 with no library; a Stable Fluids dye field *is* the mask (`mix(top, under, smoothstep(0.1, 0.35, dye))`), rim offset by the dye gradient × 0.56, and the author's own lesson — "the effect is two good images; the code is the small part": https://studio-ghost.fr/demos/reveal/index.html
- **Effect.Labs — Split Reveal** — the seam/split branch (read via search-result page text including mechanics, triggers and accessibility behaviour): two panels of one image fold back to the edges in 0.5s `cubic-bezier(.4, 0, .2, 1)`, uncovering a centre layer; hover only under `@media (hover: hover)`, keyboard focus opens it, tap toggles on touch, reduced motion shows the centre whole instantly: https://effect-labs.com/en/effects/svg/split-reveal.html
- **FramerHub — Portfolio Reveal Hero** — the blob-mask middle branch (read via search-result page text including its FAQ): a commercial component where the cursor draws an organic WebGL liquid-blob mask; Blob Radius and Blob Fade are the two exposed controls, and render quality auto-scales down on slower hardware and mobile: https://agent.framerhub.io/components/portfolio-reveal-hero

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Layer rule | **2–3 images, identical size / framing / light** | Produce them as edits of one base image — make the middle image first, derive the others by edit, never chain edits. |
| Split timing (recipe branch) | **0.5s `cubic-bezier(.4, 0, .2, 1)`** | Panels fold/translate apart; same curve closes them. |
| Crack treatment | **Jagged mirrored clip-path seam, 8–14 points, + 1–2px rim stroke** | ⚠️ SYNTHESIS — no opened reference ships a literal crack; this treatment applied to the split branch is what produces the reel's read. |
| Panel media (split reference) | **200% width, anchored to the outer edges** | In the Effect.Labs construction each half-panel carries double-width media so the two halves read as one image at rest. The recipe below uses full-size clipped layers instead — same visual, simpler alignment. |
| Fluid grids (variant) | **Velocity 128×128, dye 512×512**; mobile **64 / 256** | Half-float framebuffers (`EXT_color_buffer_float` / half_float). |
| Fluid constants (variant) | **Velocity retention 97%/frame; dye → 5% in ≈1.6s; 20 Jacobi pressure iterations** | The dye decay *is* the close-behind-you timing. |
| Fluid composite (variant) | **`m = smoothstep(0.1, 0.35, dye)`; rim = m(1−m)×4; UV offset = gradient × 0.56 × rim, opposite signs per layer** | The rim offset is the whole trick — without it the hole looks cut out; with it, like a material opening. |
| Blob variant | **Blob Radius** = window size; **Blob Fade** = close-back rate | One texture, no simulation; the trail has no memory beyond the fade. Cheapest WebGL branch. |
| Pointer smoothing | **Lerp ≈ 0.1/frame** (blob) / inherent (fluid) | The mask centre never writes raw pointer coordinates. |
| Idle behaviour | **Slow auto-sweep when untouched** | A perfectly still hero gives no signal hover does anything. Off under reduced motion, always. |
| Strobe layer | **OFF by default — do not ship enabled** | The Ghost demo's third image strobes for 0.22s with RGB split. Photosensitivity risk; see Accessibility. |

## Build recipe

The split branch — pure CSS geometry plus a few lines of JS for touch. Two full-size layers of the top image, each clipped to one side of a jagged seam (the polygons mirror each other), translate apart on hover/focus while the under-image waits beneath. No WebGL, no library, and the accessible branch by design.

```html
<section class="crack" id="crackHero" tabindex="0" aria-label="Hero — hover or tap to reveal what is underneath">
  <div class="crack-under" role="img" aria-label="The same street at night, windows lit"></div>
  <div class="crack-panel crack-left" aria-hidden="true"></div>
  <div class="crack-panel crack-right" aria-hidden="true"></div>
  <div class="crack-copy">
    <h1>One street,<br>two cities.</h1>
    <p class="crack-hint" aria-hidden="true">Move to reveal</p>
  </div>
</section>
```

```css
.crack {
  position: relative; height: 100vh; min-height: 540px; overflow: hidden;
  background: #0a0a0a; outline-offset: -3px;
}
.crack-under, .crack-panel {
  position: absolute; inset: 0;
  background-size: cover; background-position: 50% 50%;
}
.crack-under { background-image: url("https://picsum.photos/seed/crack-under/1800/1200"); }
.crack-panel {
  background-image: url("https://picsum.photos/seed/crack-top/1800/1200");
  transition: transform 0.5s cubic-bezier(.4, 0, .2, 1); /* the split reference's curve */
  will-change: transform;
}
/* Jagged seam — SYNTHESIS: mirrored polygons, 10 points, meeting at the middle.
   The two polygons share the seam coordinates so the top image is whole at rest. */
.crack-left {
  clip-path: polygon(0 0, 55% 0, 48% 12%, 58% 25%, 47% 38%, 57% 50%, 46% 63%, 56% 76%, 48% 88%, 54% 100%, 0 100%);
  filter: drop-shadow(2px 0 0 rgba(255,255,255,.35)); /* 1-2px rim stroke along the seam */
}
.crack-right {
  clip-path: polygon(45% 0, 100% 0, 100% 100%, 46% 100%, 52% 88%, 44% 76%, 54% 63%, 43% 50%, 53% 38%, 42% 25%, 52% 12%);
  filter: drop-shadow(-2px 0 0 rgba(255,255,255,.35));
}
.crack:hover .crack-left,  .crack:focus-visible .crack-left,  .crack.open .crack-left  { transform: translateX(-72%) rotate(-1.2deg); }
.crack:hover .crack-right, .crack:focus-visible .crack-right, .crack.open .crack-right { transform: translateX(72%) rotate(1.2deg); }
.crack-copy {
  position: absolute; left: 6vw; bottom: 8vh; z-index: 2; pointer-events: none;
  color: #f4f2ed; text-shadow: 0 2px 18px rgba(0,0,0,.5);
}
.crack-copy h1 { font: 600 clamp(38px, 6vw, 84px)/1.05 "Space Grotesk", sans-serif; margin: 0 0 10px; }
.crack-hint { font: 500 13px/1.4 "Inter", sans-serif; letter-spacing: .1em; text-transform: uppercase; opacity: .75; margin: 0; }
@media (prefers-reduced-motion: reduce) {
  .crack-panel { transition: none; } /* instant final state, per the split reference */
}
```

```js
// Touch + coarse pointers: tap toggles the split (hover does not exist there).
// Fine pointers need no JS at all — :hover and :focus-visible drive the CSS.
const crack = document.getElementById('crackHero');
if (crack && window.matchMedia('(hover: none)').matches) {
  crack.addEventListener('click', () => crack.classList.toggle('open'));
}
```

Notes on the recipe:

- **The demo images must be replaced with an aligned pair.** The two seeded placeholders above demonstrate the geometry only. In production both layers are edits of one base frame (same crop, same light) — Ghost's workflow: build the middle image first, derive the others by edit, never chain edits. Any misalignment reads as a jump cut, not a reveal.
- **The fluid-mask branch (Ghost's build, for when the melt matters more than the crack):** run a Jos Stam Stable Fluids sim — velocity grid 128×128, dye grid 512×512 (mobile 64/256), half-float FBOs, 20 Jacobi pressure iterations; pointer splats add velocity + dye; per frame advect velocity (retain 97%) and dye (decay to 5% in ≈1.6s — that decay is the close-behind timing); composite with `m = smoothstep(0.1, 0.35, dye)`, offset the two images' UVs by the dye gradient × 0.56 × `m(1−m)×4` in opposite directions, and `mix(top, under, m)` plus a thin rim highlight sampled from the edge (bright rim on dark pairs, shadowed rim on bright pairs — a fixed white rim looks pasted on half of all pairs). Expect ~200 lines of WebGL2 and a real mobile budget; the FramerHub blob (soft radial mask, Radius + Fade the only controls, pointer lerped ≈0.1/frame) is the cheaper middle branch.
- **No strobe.** Ghost's demo flashes a third image for 0.22s with an RGB channel split. This recipe omits that layer entirely — do not add it back as a default (see Accessibility).
- **Idle discoverability:** the split branch's answer is the hint line plus focus/tap parity. If you build the fluid branch, add Ghost's slow idle auto-sweep — and switch it off for reduced-motion users.

## Mobile / touch replacement

- Tap toggles the split open/closed (the recipe wires this for `(hover: none)`); keyboard focus opens it too. Both are the Effect.Labs reference's own trigger set.
- For the fluid branch, decide the scroll question deliberately: `touch-action: none` on a full-screen hero blocks mobile scrolling. Prefer `touch-action: pan-y` (finger drag stirs the fluid, vertical scroll still escapes) or keep the split branch on mobile entirely.
- The fluid branch degrades first on mobile GPUs: dye 512→256, velocity 128→64, Jacobi 20→~12, DPR capped at 1.5, and auto-scale resolution down like the FramerHub component does.
- Compress both layers hard (AVIF/WebP, hero-sized, not source-sized) and preload both — a reveal that flashes blank mid-gesture is worse than no reveal.

## Accessibility

- `prefers-reduced-motion: reduce` = **instant final state**: the split panels vanish immediately with the revealed layer shown whole (the reference's behaviour, locked in the recipe's CSS), and the fluid branch shows a static composite or a tap crossfade. No idle sweep, ever.
- **Photosensitivity:** any strobe/flash layer stays **OFF by default** — this is a hard rule, not a preference. If a client insists on a flash moment, it must stay ≤3 flashes per second and be opt-in. The Ghost demo's 0.22s strobe is documented in the research as a flag, not a feature to copy.
- The revealed content is always in the DOM and readable: panels are `aria-hidden` decoration, the under-layer carries a real text alternative, and headline + CTA are DOM above the effect and work with it off.
- Focus opens the reveal (`:focus-visible` in the recipe) — a hover-only hero is an inaccessible hero.

## Performance

- Split branch: pure CSS clip-path/transform on two layers — the cheapest branch and the only one with zero WebGL dependency. This is the default for a reason.
- Blob branch: one canvas, one shader — cheap.
- Fluid branch: multiple full-screen passes per frame (advection ×2, divergence, 20 Jacobi iterations, gradient subtract, composite) at dye 512×512 — fine on desktop GPUs, the first thing to degrade on mobile (see the downgrade ladder in Mobile).
- All branches: two (or three) full-screen images dominate the real cost. Compress, preload, and size them to the hero, not the camera.

## Do / Don't

- ✅ Do produce both layers as edits of one base image — framing and light identical.
- ✅ Do treat the rim: opposite-direction offsets plus a highlight sampled from the edge is what makes an opening read as a material.
- ✅ Do pair the effect with a hint or an idle cue — a perfectly still hero advertises nothing.
- ✅ Do preload both layers and test the reveal on a mid-tier phone GPU before choosing the fluid branch.
- ❌ Don't ship the strobe layer. Off by default means off.
- ❌ Don't hide the headline, CTA or anything needed under the top image.
- ❌ Don't use `touch-action: none` across a full-screen mobile hero without a scroll escape.
- ❌ Don't claim the crack geometry is a sourced technique — it is a treatment synthesised onto the split branch (see References).

## Combination notes

- Pairs well with: Text Scramble (this pack) for the hero headline above the reveal, Magnetic Button (pack #1) as the calm single CTA in the DOM layer, Curved Wipe (pack #1) as the transition *into* the hero, Mask Reveal (this pack) reusing the reveal idea at card scale below.
- Clashes with: Fluid Sim (this pack) — the fluid branch of this skill and a fluid hero are the same budget spent twice; Liquid Metal (pack #1) in the same viewport (two living surfaces competing); Pixelate on Move (this pack) on the same image — one hover material per image; Image Trail (pack #1) over the hero (the trail would scribble across the reveal).
- Page budget: this **is** the hero effect. The page below it should feel like a different, quieter room.

## What changed from the reel's description

The reel claims a literal crack: "hovering cracks open a hero image." Research could not verify that geometry anywhere — **no opened equivalent implements a jagged crack**, and the reel's own site is unidentified, so the crack itself remains unverified. What exists in production is two families: fluid-mask reveals (Ghost — parameters fully sourced, and the branch whose rim-offset composite makes any opening read as a material) and split-panel reveals (Effect.Labs — the recipe's branch, with its 0.5s fold curve and its accessibility behaviour). The jagged seam in this skill is a labelled synthesis on top of the split branch, not a researched technique. Two more corrections to the reel's impression: the images, not the code, make or break the effect (aligned edits of one base, or nothing), and the source demo's strobe layer is a photosensitivity hazard that this skill deliberately ships without.
