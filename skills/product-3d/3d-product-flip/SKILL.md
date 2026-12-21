---
name: 3d-product-flip
description: "Build a 3D product flip \u2014 hover, focus, or tap rotates a product exactly 180\u00b0 around its vertical axis to show its back label, ingredients, or specs. Use on a product hero or small curated grid to answer \"what's on the back?\" Grid-safe and cheap (one CSS transition, no JS required); ingredients repeated as real HTML text; reduced motion cross-fades instead of rotating."
---

# 3D Product Flip

A binary two-state rotation: the product turns exactly 180° around its vertical centre axis — like turning a bottle in your hand — and the back face, pre-rotated 180°, lands facing the viewer flat-on to be read. No pointer maths, no lerp, no continuous angle; state is front or back, and a CSS transition interpolates the journey. It converts a static product shot into an inspectable object, and it is a trust signal: brands that hide ingredients don't build a flip to show them.

This skill is one effect only. For a full page, combine it with at most 3–4 other effects from the pack (one hero effect maximum); this is a supporting commerce effect and is grid-safe within its limits below.

## When to use

- A product hero whose back answers the real question: ingredients, directions, nutrition, size chart, fabric, specs.
- A small curated grid (a range, a bestseller row) where each item flips to its back.
- Any front/back information pair: card front/back, ticket, book cover/blurb, packaging.

## When NOT to use

- Dense catalogues where scanning and price comparison matter — flips compete with both.
- Hiding essential purchase information (price, size, allergens) exclusively on the back. The flip is a reveal, not a gate.
- A back face carrying the only CTA, reachable only while hover holds the flip (see tokens).
- Objects without an aligned front/back image pair — misaligned pairs jump sideways mid-flip and kill the illusion.

## Reference examples (researched 2026-12-11)

The SmartDuke "Dewy" demo is not directly linked; these equivalent implementations were opened and read.

- **Codrops — Product Grid Layout** (canonical front/back pair flip: `perspective: 1000px`, `.4s ease-out`, back absolutely centred and pre-rotated, name/price outside the flip, plus a no-3D-transforms display-swap fallback): https://tympanus.net/codrops/2013/05/17/product-grid-layout/
- **Effect.Labs — Card Flip 3D** (measured modern reference: 0.8s overshoot `cubic-bezier(.175,.885,.32,1.275)`, hover on the static frame not the rotating card, `:hover` doubled with `:focus-within`, hover-delay option, reduced-motion 0.3s cross-fade): https://effect-labs.com/en/effects/3d/card-flip-3d.html
- **CodeFronts — Pure-CSS 3D Flip Product Card** (modern e-commerce form: `perspective: 1100px`, `.7s cubic-bezier(.2,.7,.2,1)`, hover + focus-visible, spec-sheet back, hint line — and the flaw not to copy: CTA stranded on the back face): https://codefronts.com/components/css-product-cards/pure-css-3d-flip-product-card/

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Structure | Static frame (perspective + hover) → inner (`preserve-3d`) → 2 absolute faces | Perspective on the parent, never the rotating element. |
| Axis / angle | **`rotateY(180deg)`**; back pre-rotated `rotateY(180deg)` | Left-right turn like a bottle in hand. `rotateX` reads as a calendar page and puts the cap at the bottom. Axis and pre-rotation must change together or the back arrives upside down. |
| Perspective | **1000–1100px** (≈3.5× object width); 800px dramatic floor | Codrops 1000, Effect.Labs 1000, CodeFronts 1100. Lower = near edge balloons mid-turn; products want the calm end. |
| Duration | Hero product **.65–.8s**; grid **.45–.6s** | .4 Codrops grid utility / .7 CodeFronts product / .8 Effect.Labs hero. |
| Easing | `cubic-bezier(.2,.7,.2,1)` calm; overshoot `cubic-bezier(.175,.885,.32,1.275)` **softened** (last point ~1.1) if label must be read | Full overshoot passes edge-on at ~94ms, rebounds ~16° — charming on a card, makes small label text swim. Grid: no overshoot. |
| Backface | `backface-visibility: hidden` (+ `-webkit-` prefix) on **both** faces | Safari < 15.4 mirrors the front through the back without the prefix. |
| Hover target | The **unmoving frame**, never the rotating element | At 90° the card is a line; hover on it drops mid-turn and oscillates. |
| Hover intent delay | **0 hero; 120–300ms entry-only in grids**, exit immediate | Stops a row flipping as the mouse sweeps across it. |
| Image pair | **Identical canvas, camera, silhouette**; bottle centred on the axis, cap same height, same lighting; back **preloaded + decoded** | The make-or-break. Transparent cut-outs on a shared stage = "object turning"; full-bleed photos = "card flipping". Both valid, different effects. |
| Shadow | Face `box-shadow` (card) or separate **ground ellipse ∝ \|cos θ\|** (cut-out product) | Ground shadow: narrowest/darkest edge-on, full width at 0°/180°. It must not rotate with the object. |
| Trigger | Hover (fine pointer) **+ focus mirror + tap/click toggle button `aria-pressed`** | Back must stay readable without holding the pointer still. |
| Type | Front minimal/large (name, one claim, price, hint line); back dense/small/tabular | Hint ("hover to flip" / "see the back", 11px mono uppercase in reference) — discoverability is the known weakness. Name/price/CTA outside the flip where possible. |
| Colour | Strong front/back tone difference; calm clinical stage for skincare | Mid-flip only colour blocking reads. Watch back-face contrast: a measured reference back sat at 3.46–3.67:1 — too low for small essential text. |
| Reduced motion | **No rotation**; back cross-fades **0.3s** | Effect.Labs model. Content parity identical. |
| No-3D fallback | Display swap front/back | Codrops model. |

## Build recipe

Hover flips on fine pointers, focus mirrors hover, and a real toggle button pins the back for touch/keyboard/reading. The demo images are seeded placeholders — production needs an aligned edit-pair of one product shoot (same canvas/framing), with the back preloaded.

```html
<article class="flip" data-flip>
  <div class="flip-stage">
    <div class="flip-ground" aria-hidden="true"></div>
    <div class="flip-inner">
      <div class="flip-face flip-front">
        <img src="https://picsum.photos/seed/serum-front/600/800" alt="Vitamin C serum bottle, front label" width="600" height="800">
      </div>
      <div class="flip-face flip-back">
        <img src="https://picsum.photos/seed/serum-back/600/800" alt="Vitamin C serum bottle, back label with ingredients" width="600" height="800" loading="eager" decoding="async">
      </div>
    </div>
  </div>
  <div class="flip-meta">
    <h3>Vitamin C Serum 15%</h3>
    <p class="flip-price">$42</p>
    <button class="flip-toggle" type="button" aria-pressed="false">See the back</button>
    <a class="flip-cta" href="#buy">Add to cart</a>
  </div>
  <!-- A photographed label is not legible/accessible text: repeat it as real HTML -->
  <details class="flip-ingredients">
    <summary>Ingredients &amp; directions</summary>
    <p>Water, ascorbic acid 15%, glycerin… Apply 3–4 drops morning and evening.</p>
  </details>
</article>
```

```css
.flip { width: min(320px, 88vw); }
.flip-stage { position: relative; aspect-ratio: 3 / 4; perspective: 1100px; }
.flip-inner { position: absolute; inset: 0; transform-style: preserve-3d;
  transition: transform .7s cubic-bezier(.2,.7,.2,1); }
.flip-face { position: absolute; inset: 0; border-radius: 18px; overflow: hidden;
  backface-visibility: hidden; -webkit-backface-visibility: hidden;
  box-shadow: 0 18px 44px -22px rgba(16,24,40,.5); }
.flip-face img { width: 100%; height: 100%; object-fit: cover; display: block; }
.flip-back { transform: rotateY(180deg); }
.flip-ground { position: absolute; left: 12%; right: 12%; bottom: -14px; height: 22px;
  border-radius: 50%; background: rgba(16,24,40,.28); filter: blur(8px); }
/* Hover on the static stage (fine pointers only), focus mirror, pinned toggle */
@media (hover: hover) and (pointer: fine) {
  .flip-stage:hover .flip-inner { transform: rotateY(180deg); }
  .flip-stage:hover .flip-ground { animation: flip-shadow .7s cubic-bezier(.2,.7,.2,1); }
}
.flip:focus-within .flip-inner, .flip.is-flipped .flip-inner { transform: rotateY(180deg); }
.flip.is-flipped .flip-ground { animation: flip-shadow .7s cubic-bezier(.2,.7,.2,1); }
@keyframes flip-shadow { /* ground ellipse follows |cos θ|: narrow edge-on */
  0%, 100% { transform: scaleX(1); opacity: 1; }
  50% { transform: scaleX(.45); opacity: .75; }
}
/* Grid variant: entry-only hover intent delay, faster, no overshoot */
.flip-grid .flip-inner { transition-duration: .5s; }
@media (hover: hover) and (pointer: fine) {
  .flip-grid .flip-stage:hover .flip-inner { transition-delay: 180ms; }
}
.flip-toggle:focus-visible, .flip-cta:focus-visible {
  outline: 2px solid currentColor; outline-offset: 3px; }
/* Reduced motion: no rotation — back laid flat, cross-faded in 0.3s */
@media (prefers-reduced-motion: reduce) {
  .flip-inner { transition: none; transform: none !important; }
  .flip-face { backface-visibility: visible; -webkit-backface-visibility: visible;
    transition: opacity .3s ease; }
  .flip-back { transform: none; opacity: 0; pointer-events: none; }
  .flip.is-flipped .flip-back, .flip:focus-within .flip-back { opacity: 1; }
  .flip.is-flipped .flip-front, .flip:focus-within .flip-front { opacity: 0; }
  .flip-ground { animation: none !important; }
}
@media (prefers-reduced-motion: reduce) and (hover: hover) and (pointer: fine) {
  .flip-stage:hover .flip-back { opacity: 1; }
  .flip-stage:hover .flip-front { opacity: 0; }
}
```

```js
document.querySelectorAll('[data-flip]').forEach((flip) => {
  const toggle = flip.querySelector('.flip-toggle');
  const back = flip.querySelector('.flip-back');
  // Preload + decode the back before first flip: a blank back mid-turn kills it.
  const backImg = back.querySelector('img');
  if (backImg && backImg.decode) backImg.decode().catch(() => {});
  const setFlipped = (on) => {
    flip.classList.toggle('is-flipped', on);
    toggle.setAttribute('aria-pressed', String(on));
    toggle.textContent = on ? 'See the front' : 'See the back';
    // Hidden face leaves the tab order / accessibility tree while face-down.
    back.toggleAttribute('inert', !on);
    back.setAttribute('aria-hidden', String(!on));
  };
  setFlipped(false);
  toggle.addEventListener('click', () =>
    setFlipped(!flip.classList.contains('is-flipped')));
});
```

Notes on the recipe:

- **CTA placement:** keep Add-to-Cart outside the flip (Codrops model). If it must sit on the back, the flipped state must be pinned by click/focus — never hover alone — or it vanishes mid-reach and keyboard focus lands on an invisible control.
- **3D-context flatteners:** `overflow: hidden`, `opacity < 1`, `filter`, or `transform` on an ancestor between the perspective parent and the rotating inner silently flatten the flip. `overflow: hidden` belongs on the faces (radius clipping), not the preserve-3d inner.
- **Direction:** fixed sign `rotateY(180deg)` in all references. Flipping toward the entry side is a plausible refinement, unverified — optional, not standard.
- **No-3D fallback:** where transforms-3d are unavailable, toggle `display` between front/back on the same button (Codrops swap model); the toggle already carries the state.

## Mobile / touch replacement

- Touch has no hover: the toggle button is the primary affordance — first tap flips and pins, second tap flips back. A dedicated small "flip" button avoids hijacking the tap that should open the product page; never block navigation to the PDP without an obvious second path.
- The back stays up while reading (pinned state), unlike hover which releases.
- Keep the stage aspect ratio and axis centring identical at small sizes; the image pair alignment rules do not relax on mobile.

## Accessibility

- Mirror every `:hover` with `:focus-visible` / `:focus-within` (recipe does); the toggle is a real `<button aria-pressed>` labelled by action ("See the back" / "See the front").
- Focusable elements on the hidden face leave the tab order (`inert` + `aria-hidden` toggling in the recipe — references don't fully solve this; the skill does).
- Screen readers read both faces in DOM order regardless of flip state (`backface-visibility` is visual only) — hence real alt text plus ingredients repeated as HTML text beside/below, the only version assistive tech and search engines get.
- Reduced motion: rotation removed entirely, back cross-fades 0.3s on hover/focus/tap; both faces reachable, identical content.

## Performance

- Cheap: one composited `transform` transition, no per-frame JS. Cost is the two product images — same dimensions/format, WebP/AVIF cut-outs, back preloaded/decoded before first hover.
- `will-change: transform` only on hover/focus, never permanently across a grid (each card becomes a layer); hover-intent delay keeps grid flips to one active card at a time.
- Modern baseline (Chrome 86+, Firefox 85+, Safari 15.4+) supports the full effect unprefixed; keep the `-webkit-` backface prefix for older Safari.

## Do / Don't

- ✅ Do shoot/render front and back as one aligned pair — same canvas, axis, cap height, lighting.
- ✅ Do include the hint line; undiscoverable hover is the effect's known weakness.
- ✅ Do repeat ingredients/specs as real HTML text; treat the flipped label as a trust gesture.
- ✅ Do pin the back with the toggle so it can actually be read.
- ❌ Don't put hover on the rotating element (edge-on oscillation), or perspective on it.
- ❌ Don't strand the only CTA or essential info on the back face.
- ❌ Don't use the full 16° overshoot when small label text must settle fast and be read.
- ❌ Don't let ancestor `overflow`/`filter`/`opacity` flatten the 3D context unnoticed — test the flip, not just the rest state.

## Combination notes

- Pairs naturally *after* Cover Flow (browse the range, then flip the chosen product) — different viewports or sequential sections.
- Never in the same viewport as Holographic Card: that is continuous pointer-tracked tilt of one face (±11°/±9°, foil/glare, hero-only, never gridded); this is a binary 0°/180° state change with two faces, grid-safe. Two 3D objects competing helps neither.
- Clashes with: hover-image-reveal rows over the same grid (two hover reveals fighting), magnetic buttons inside flipping cards.

## What changed from the original reel claim

The reel's hover-only framing ("hover and it flips to show its back label") is the delight, but research shows hover alone is undiscoverable and impossible on touch — so the skill mandates the full trigger set: hover on fine pointers + focus mirror + tap/click toggle with `aria-pressed`, and the back pinned while reading. The Dewy demo's internals were never observed; parameters come from the three opened references. Two production corrections the reel can't show: the front/back pair must be one aligned shoot or the bottle jumps mid-flip, and a photographed back label is not legible or accessible text — ingredients are repeated as real HTML.
