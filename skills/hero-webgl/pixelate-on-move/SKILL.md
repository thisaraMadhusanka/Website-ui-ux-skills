---
name: pixelate-on-move
description: "Build pixelate-on-move \u2014 an image that sits as coarse colour blocks and sharpens as the pointer moves over or hovers it, re-pixelating on leave. Use as a hover reward on blog cards, portfolio grids and product tiles, or as a single designed hero treatment. One scalar (pixel size) driven by hover progress and optionally pointer velocity; never leave needed content pixelated, never pixelate text, and always ship the sharp image for touch and reduced motion."
---

# Pixelate on Move

An image rendered as a handful of fat colour blocks that resolves into a sharp photograph as the pointer engages with it — and melts back into blocks when the pointer leaves. Under the theatre there is exactly one moving part: a single scalar, the pixel size, animated between a coarse maximum and 1:1. Everything else — hover progress, pointer velocity, easing that lingers in the half-pixelated state and snaps into focus at the end — is just different ways of driving that scalar.

This skill is one effect only. For a full page, combine it with at most 3–4 other effects from the packs (one hero effect maximum). Pixelate is a supporting treatment, not a hero effect, unless the coarse state is itself a designed composition.

## When to use

- Blog cards, portfolio grids and product tiles where hovering should feel tactile — "this is the live one."
- A single hero image whose coarse state is a deliberate, designed mosaic of the brand's colours.
- Image-led teasers where the sharpen *is* the reveal (and the sharp image is one hover away, never gated).

## When NOT to use

- Any image the user needs to read at rest: product detail, faces that must be recognised, anything with text in it. The effect is a transition, not a state.
- Text. Pixelated type at coarse sizes is illegible and reads as censorship, not style. Headlines stay DOM text above the canvas.
- Low-contrast, washed-out source images — pixelation averages each cell's colour, so weak images turn to mud at coarse sizes.
- A grid of twenty cards via the WebGL route — one context per image is wasteful there; use the canvas route (see Performance).
- Users who prefer reduced motion: sharp image, no animated resampling (see Accessibility).

## Reference examples (researched 2026-12-10)

> ⚠️ Honesty note: this effect comes from Charles Liu's reel "10 website effects that hit different", whose demo-site links were lead-gen (comment "STANDOUT") — **the reel's original demo site is UNIDENTIFIED**. Every reference below is an **equivalent** found by web research — a real site or demo doing the same mechanic — not the reel's site.

- **Sarthak Mishra — Building a Smooth Pixelation Reveal Effect with Canvas** — the closest equivalent, opened and read in full: blog-card images start as a blocky mess and snap into focus on hover (and reverse on leave), built with no WebGL — Canvas 2D shrink-then-enlarge with smoothing disabled, a `progress` 0→1 driving the pixel factor, and the original `<img>` left in place as the fallback: https://sarthakmishra.com/library/blog/building-pixelation-hover-effect
- **CSSScript — Pixelated Image Transitions** (the DOM pixel-grid dissolve variant; `gridSize: 7`, `animationStepDuration: 0.3`, explicit touch detection) — read via search-result page text including source parameters: https://www.cssscript.com/pixelated-image-transitions/
- **Codrops — Building a Real-Time Dithering Shader** (the WebGL route: pixelation as one GLSL quantise line with pixel size as a live uniform) — read via search-result page text including the shader code: https://tympanus.net/codrops/2025/06/04/building-a-real-time-dithering-shader/

## Design tokens

| Token | Value | Notes |
|---|---|---|
| The scalar | **Pixel factor: coarse ≈ 0.05 (5% of width) → 1 (sharp)** | Canvas route: draw at `width × factor`, upscale with `imageSmoothingEnabled = false`. |
| Progress model | **`progress` 0→1 on enter, 1→0 on leave** | Reversal is mandatory — a one-way reveal reads as a loading bug, a two-way one reads as a material. |
| Easing | **Linger mid-range, snap at the end** | The custom ease spends time in the semi-pixelated state, then resolves fast into focus. |
| Velocity variant | Pixel-size target from **pointer speed**, smoothed **lerp ≈ 0.1–0.2/frame** | Fast movement = coarse/agitated; settling = sharp. A mapping onto the same scalar, never a raw per-event write (jitter). |
| DOM-grid variant | **`gridSize: 7`** default (10–20 in production), step **0.3s**, random stagger | N² divs dissolving between two images — a digital dissolve, not a resolution change. Cost explodes past ~20×20. |
| GLSL variant | **`pixelatedUV = floor(fragCoord / pixelSize) * pixelSize / resolution`** | `pixelSize = gridSize × pixelSizeRatio` as a live uniform. The only route where pixel size can vary spatially (sharp near cursor, coarse at edges). |
| DPR | Buffer = CSS size × devicePixelRatio | The coarse pass may render below DPR — pixelation hides it, so the cheap pass is free. |
| Loop discipline | **rAF runs only while the scalar is changing** | Stop at both rest states (fully sharp, fully coarse). No idle loop for a hover effect. |
| Touch gate | `ontouchstart` / `maxTouchPoints > 0` / `(pointer: coarse)` | Branch to tap-toggle, in-view play-once, or simply sharp — the CSSScript reference detects and branches exactly this way. |

## Build recipe

The canvas route: the real `<img>` stays in the DOM (it is the no-JS, no-canvas and reduced-motion fallback), a canvas overlays it, and an offscreen buffer does the shrink. Hover drives `progress`; pointer velocity pushes the target back toward coarse while the pointer is moving fast, so the image literally sharpens as movement settles — the reel's behaviour — and the loop stops dead at rest.

```html
<figure class="pix" data-pixelate>
  <img src="https://picsum.photos/seed/pixelate/900/620" alt="Fog lifting over a harbour at sunrise">
  <canvas aria-hidden="true"></canvas>
</figure>
```

```css
.pix { position: relative; margin: 0; overflow: hidden; border-radius: 16px; }
.pix img { display: block; width: 100%; height: auto; }
.pix canvas {
  position: absolute; inset: 0; width: 100%; height: 100%;
  opacity: 0; pointer-events: none; /* JS fades it in only when it can animate */
}
.pix canvas.on { opacity: 1; }
@media (prefers-reduced-motion: reduce) { .pix canvas { display: none; } }
```

```js
const reducedPix = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarsePointer = window.matchMedia('(pointer: coarse)').matches;

document.querySelectorAll('[data-pixelate]').forEach((fig) => {
  const img = fig.querySelector('img');
  const canvas = fig.querySelector('canvas');
  if (!img || !canvas || reducedPix) return; // sharp <img> is the fallback — done
  const ctx = canvas.getContext('2d');
  const buffer = document.createElement('canvas');
  const btx = buffer.getContext('2d');

  const COARSE = 0.05;                 // 5% of width — huge blocks
  const state = { p: 0, target: 0, vel: 0, raf: 0, lastX: 0, lastY: 0, lastT: 0 };

  const sizeCanvas = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(fig.clientWidth * dpr);
    canvas.height = Math.round(fig.clientHeight * dpr);
  };

  const ease = (t) => (t < 0.7 ? 0.55 * t : 0.385 + 0.615 * ((t - 0.7) / 0.3)); // linger mid, snap at end

  const draw = () => {
    if (!img.complete || !img.naturalWidth) return;
    // Velocity pushes the effective progress back toward coarse while moving fast.
    const eff = Math.max(0, Math.min(1, state.p * (1 - state.vel * 0.7)));
    const factor = COARSE + (1 - COARSE) * ease(eff);
    const bw = Math.max(1, Math.round(canvas.width * factor));
    const bh = Math.max(1, Math.round(canvas.height * factor));
    buffer.width = bw; buffer.height = bh;
    btx.imageSmoothingEnabled = true;
    btx.drawImage(img, 0, 0, bw, bh);                       // shrink
    ctx.imageSmoothingEnabled = false;                     // upscale, hard blocks
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(buffer, 0, 0, bw, bh, 0, 0, canvas.width, canvas.height);
  };

  const loop = () => {
    state.p += (state.target - state.p) * 0.12;            // the researched lerp band
    state.vel *= 0.9;                                      // velocity decays as movement settles
    draw();
    if (Math.abs(state.target - state.p) > 0.001 || state.vel > 0.01) {
      state.raf = requestAnimationFrame(loop);
    } else { state.p = state.target; draw(); state.raf = 0; }
  };
  const start = () => { if (!state.raf) state.raf = requestAnimationFrame(loop); };

  const ready = () => { sizeCanvas(); canvas.classList.add('on'); draw(); };
  if (img.complete && img.naturalWidth) ready(); else img.addEventListener('load', ready);
  window.addEventListener('resize', sizeCanvas);

  if (coarsePointer) {
    // Touch: tap toggles sharpen / re-pixelate. No hover stream exists.
    fig.addEventListener('click', () => { state.target = state.target ? 0 : 1; start(); });
  } else {
    fig.addEventListener('pointerenter', () => { state.target = 1; start(); });
    fig.addEventListener('pointerleave', () => { state.target = 0; start(); });
    fig.addEventListener('pointermove', (e) => {
      const now = performance.now();
      if (state.lastT) {
        const dt = Math.max(1, now - state.lastT);
        const speed = Math.hypot(e.clientX - state.lastX, e.clientY - state.lastY) / dt; // px per ms
        state.vel = Math.min(1, speed / 2.5);
        start();
      }
      state.lastX = e.clientX; state.lastY = e.clientY; state.lastT = now;
    });
  }
});
```

Notes on the recipe:

- **One scalar, three families.** This is the canvas family. The DOM-grid family (7×7 default, random-stagger dissolve between two images) suits image *swaps*; the GLSL family (`floor(fragCoord / pixelSize)`) suits a single hero where pixel size should vary across the frame. Do not mix the dithered/quantised-colour shader read with the true-colour canvas read on one page.
- **The `<img>` never leaves.** Canvas is an overlay that only appears when JS can animate it. No-JS, no-canvas, reduced-motion and image-failed states all degrade to the plain sharp image — that graceful degradation is built into the pattern, copy it intact.
- **Check the coarse frame, not the sharp one.** If a headline sits over the image, its contrast must survive the coarsest state.
- **Source image choice is a token.** Saturated, high-contrast images survive averaging; washed images turn to mud. Pick (or grade) the image for its coarse state.

## Mobile / touch replacement

- Touch has no hover and no move stream — never ship mobile with permanently coarse images.
- Branch on `(pointer: coarse)` (the recipe does): tap toggles sharpen/re-pixelate, or scrolling into view plays the sharpen once, or images are simply sharp. All three are legitimate; a dead pixelated image is not.
- The velocity variant is desktop-only by definition; on touch the tap-toggle drives the same scalar.

## Accessibility

- `prefers-reduced-motion: reduce` = **sharp static image, no animated resampling.** The recipe returns before attaching anything, and the CSS hides the canvas as a second lock.
- The canvas is `aria-hidden` decoration; the real image keeps its real alt text underneath. Screen-reader users get the sharp image and its description, always.
- Keyboard focus should sharpen the image (add a `focusin` → target 1 if the card is a link) so the reveal is not pointer-only.
- Never pixelate text, and never let the coarse state be the only state a user can reach.

## Performance

- The canvas route is the performance winner: two `drawImage` calls per frame, **only while animating** — the loop idle-stops at both rest states.
- The offscreen buffer is tiny by construction (factor × full size); the coarse pass can render below DPR for free.
- DOM-grid route: N² animating divs — fine at 7×7 to 12×12, a paint burden beyond ~20×20; transform/opacity only if you use it.
- WebGL route: trivial GPU cost per image, but a fixed context + texture upload *per image* — reserve it for one hero, never a 20-card grid.
- Animate the scalar only. Never re-encode, re-fetch or re-decode the image per frame.

## Do / Don't

- ✅ Do animate back on leave — the two-way response is what reads as a material.
- ✅ Do stop the rAF loop at rest; check `img.complete` before the first draw.
- ✅ Do choose source images with strong colour separation.
- ✅ Do keep the original `<img>` as the permanent fallback layer.
- ❌ Don't pixelate headlines, captions or any text.
- ❌ Don't drive pixel size from raw pointer events without the 0.1–0.2 lerp smoothing — it jitters.
- ❌ Don't leave product detail, faces or any needed content in the coarse state.
- ❌ Don't use the WebGL route for a whole grid.

## Combination notes

- Pairs well with: Hover Image Reveal (pack #1) in the same list system (reveal follows the cursor, tiles pixel-sharpen), Text Roll on Hover (pack #1) for the card labels, Halftone Shader (this pack) as a cousin treatment on a *different* section (both are image-as-dots ideas — separate them), FLIP Animation (pack #1) when the grid filters.
- Clashes with: Halftone Shader in the same viewport (two dot-fields competing), Image Trail (pack #1) over the same grid (pointer gets two responses at once), Hero Hover Crack Reveal (this pack) on the same image — pick one hover material per image.
- Page budget: a supporting effect. In a grid it can repeat per card (it is cheap); as a hero it spends the page's one big-image moment.

## What changed from the reel's description

The reel says a photo "breaks into pixels and sharpens as the mouse moves" — and research found the *movement* claim is the one part no opened equivalent implements literally: the verified implementations are hover-progress driven (enter → sharpen, leave → re-pixelate). The velocity mapping in this skill is a documented synthesis onto the same scalar (pointer speed pushes the target toward coarse, lerped at 0.1–0.2/frame), not a sourced recipe. Also unverifiable from the reel: which of the three implementation families (canvas resample, DOM grid, GLSL quantise) the original used — the reel's site is unidentified. What research did confirm: the coarse floor (≈5% width), the linger-then-snap easing, the mandatory reversal on leave, the touch branch, and the sharp-image fallback are the production constants across equivalents.
