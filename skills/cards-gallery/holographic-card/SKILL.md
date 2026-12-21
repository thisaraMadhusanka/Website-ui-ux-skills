---
name: holographic-card
description: "Build a holographic card \u2014 a physical-feeling card that tilts in 3D toward the cursor while a rainbow foil layer shifts under it and a glare tracks the pointer. Use for ONE hero object per section \u2014 a product card, pricing tier, membership/ticket card or collectible. Desktop fine-pointer tilt; touch gets a static foil angle, reduced motion gets a parked still card, and live text never sits directly on the foil layer. Also includes component tilt mode (no foil) for UI/credit/product cards in grids \u2014 6\u201310\u00b0 tilt, tracking glare capped 0.25\u20130.4, one active card at a time."
---

# Holographic Card

A card treated as a physical object: it tilts in 3D as the pointer moves over it, a rainbow foil printed *under* the artwork shifts against the pointer (inverse parallax), and a soft glare plays across the surface as if lit from the front. Done right it feels like holding a trading card up to the light; done wrong — too much tilt, too hot a glare — it feels like a cheap novelty.

This skill is one effect only. For a full page, combine it with at most 3–4 other effects from the pack (one hero effect maximum), and let this card be the single hero object of its section.

## When to use

- One product, pricing tier, membership card, event ticket or collectible that deserves to be *the* object on the page.
- Trading-card, gaming, music, fintech-card and premium membership contexts where a foil finish is on-brand.
- A pricing page where the featured tier needs to feel materially different, not just bigger.

## When NOT to use

- Grids of many live cards all tilting at once — blend-mode layers repaint every frame; a gallery only works with the idle sweep off for non-hovered cards and one active card at a time.
- Light or pastel card designs — foil blends onto the base colour, and pale bases wash out to nothing.
- Text-heavy cards: any live text placed directly on the `color-dodge` foil can blow out to white. Text goes on a near-opaque plate (see tokens).
- Small UI cards, list rows, form panels **in foil mode** — the hero object is not a component skin. Plain UI/credit cards use Component tilt mode (no foil) below instead.
- Users who prefer reduced motion get the parked still version, never the tilt (see Accessibility).

## Reference examples (researched 2026-12-10)

- **simeydotme — Pokémon Cards CSS / poke-holo + HoverTilt** (the canonical implementation the whole genre copies; layered foil, sparkle and glare driven purely by CSS variables): https://poke-holo.simey.me/ · https://hover-tilt.simey.me/bespoke/pokemon-cards/ · source https://github.com/simeydotme/pokemon-cards-css
- **Effect.Labs — Holo Tilt & Glare** (fully documented vanilla implementation, no library; the numbers reference for the tokens below): https://effect-labs.com/en/effects/cards/holo-tilt-glare.html
- **Sunsided Visual FX — Holographic Foil (Lumen Moth)** (no images, no WebGL; the model for keyboard control and the reduced-motion parked foil): https://sunsided.github.io/web-visual-fx/holo
- Supporting: Vibran card effects index https://vibran.dev/en/effect/cards/ · Forever Components holographic variants https://forevercomponents.com/components/cards/

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Perspective | **900px** on the wrapper | Researched band 600–1000px. 300px is dramatic, 2000px is subtle; 900px is what both documented references ship. |
| Tilt range | **rotateY ±11°, rotateX ±9°** | Asymmetric and smaller than folklore: Effect.Labs ships `(px-.5)*22` / `-(py-.5)*18`. Trading-card variants go to ±14°. Absolute ceiling ~15° — past that it reads cheap. |
| Follow smoothing | **rAF lerp, ≈0.12 of the remaining distance per frame** | Frame-rate-independent form: keep 0.85 of the old value per 60fps frame. There is no fixed duration in good implementations — it is a spring/lerp chase. |
| Return on leave | **Looser and slower than the follow** (lerp ≈0.06/frame, or a ~0.5–0.6s ease if CSS-only) | The asymmetry is essential: eager follow, lazy return. |
| Glare | White radial/conic gradient at the pointer, **`mix-blend-mode: overlay`** (artwork-preserving) or `screen` (safer, lightens only) | Max opacity **0.55–0.62** — never 0.8. Effect.Labs uses a conic 6-stop tinted glare at 0.62 with `blur(6px)`. |
| Foil | Rainbow gradient at **`background-size: 300% 300%`**, shifted via **`background-position`** | **Never `hue-rotate`** — no reference implementation uses it; it is slower and hue-shifts the artwork. Position travel is *restricted*: roughly **37–63%** on X, **33–67%** on Y, not the full 0–100%. |
| Foil parallax | **Inverse**: foil translates *opposite* the pointer, max **±25px X / ±20px Y** | The counter-movement against the tilt is what sells depth. |
| Foil blend | `color-dodge` for the punchy/metallic read (pre-filter `brightness(.75) contrast(1.4) saturate(1.3)` so blacks stay untouched); relief layer in `hard-light`; sparkle/noise layer in `color-dodge` | Blend choice is per-intent; `overlay` is the gentle default. |
| Base colour | **Mid-dark and saturated** | Foil blends *onto* the base. Premium/membership variant: restricted conic indigo/violet (`#1c1440 → #232e63 → #14324d → #3a1c55`). Luxury restraint variant: single-hue brass/gold foil. |
| Text plate | Live text on a **94%-opacity plate above foil + glare** | Measured contrast preserved at ~15:1 / 10:1 that way. Never set live text directly on the dodge layer. |
| Card geometry | Physical proportions: **250×156px** (credit-card ~1.586:1) or trading-card ratio; radius **14–18px** | `isolation: isolate` on the card so blending never leaks to the page. |
| Shadow | Moves **opposite** the pointer | Sells one fixed front light source. Rest shadow reference: `0 18px 40px rgba(0,0,0,.5)`. |
| Scale on active | **1.05–1.1** lift in trading-card variants | Optional; keep 1.0 for quiet membership cards. |
| Idle behaviour | **Slow foil drift / Lissajous sweep** (9s + 13s sines), throttled to 30fps, paused off-screen | Every polished version animates at rest — a dead-still card before first hover looks broken. |

## Build recipe

Structure: a static **wrapper** owns the perspective and the pointer listeners (measure on the wrapper, never the rotated card — its rect changes with tilt and feeds back as jitter). Inside, the card stacks four layers — base art, foil, sparkle, glare — and the text sits on its own plate above them all. Everything is driven by CSS variables written from one rAF lerp loop, so the browser repaints one small card, not a framework tree.

```html
<div class="holo-wrap">
  <article class="holo-card" aria-label="Aurora membership card">
    <div class="holo-base" aria-hidden="true"></div>
    <div class="holo-foil" aria-hidden="true"></div>
    <div class="holo-sparkle" aria-hidden="true"></div>
    <div class="holo-glare" aria-hidden="true"></div>
    <div class="holo-plate">
      <p class="holo-brand">AURORA CLUB</p>
      <p class="holo-name">M. Perera</p>
      <p class="holo-meta">MEMBER Nº 0042 · SINCE 2026</p>
    </div>
  </article>
</div>
```

```css
.holo-wrap { perspective: 900px; display: inline-block; }
.holo-card {
  --rx: 0deg; --ry: 0deg;             /* tilt, written by JS */
  --posx: 50%; --posy: 50%;           /* foil background-position, restricted range */
  --glare-x: 50%; --glare-y: 50%; --glare-o: 0;
  --foil-tx: 0px; --foil-ty: 0px;     /* inverse-parallax foil shift */
  position: relative; width: 340px; aspect-ratio: 1.586 / 1; border-radius: 16px;
  overflow: hidden; isolation: isolate; background: #1c1440;
  transform: rotateX(var(--rx)) rotateY(var(--ry));
  box-shadow: 0 18px 40px rgba(0,0,0,.5);
}
.holo-base { position: absolute; inset: 0;
  background: conic-gradient(from 210deg at 60% 40%, #1c1440, #232e63, #14324d, #3a1c55, #1c1440); }
.holo-foil { position: absolute; inset: 0; mix-blend-mode: color-dodge; opacity: .8;
  filter: brightness(.75) contrast(1.4) saturate(1.3);
  background: linear-gradient(115deg, #ff004c, #ff8a00, #ffee00, #00c853, #2979ff, #aa00ff, #ff004c);
  background-size: 300% 300%; background-position: var(--posx) var(--posy);
  transform: translate(var(--foil-tx), var(--foil-ty)); }
.holo-sparkle { position: absolute; inset: 0; mix-blend-mode: color-dodge; opacity: .35;
  background-image: radial-gradient(rgba(255,255,255,.9) 1px, transparent 1.4px);
  background-size: 22px 22px; background-position: var(--posy) var(--posx); }
.holo-glare { position: absolute; inset: 0; mix-blend-mode: overlay; opacity: var(--glare-o);
  background: radial-gradient(420px circle at var(--glare-x) var(--glare-y),
    rgba(255,255,255,.85), rgba(255,255,255,.25) 40%, transparent 65%); }
.holo-plate { position: absolute; left: 20px; right: 20px; bottom: 18px;
  background: rgba(10,8,24,.94); border-radius: 10px; padding: 12px 16px; color: #f4f2ed; }
.holo-brand { font: 600 11px/1 "Space Grotesk", sans-serif; letter-spacing: .28em; margin: 0 0 14px; }
.holo-name { font: 600 22px/1.1 "Space Grotesk", sans-serif; margin: 0 0 6px; }
.holo-meta { font: 500 10px/1 "JetBrains Mono", monospace; letter-spacing: .14em; opacity: .75; margin: 0; }
@media (prefers-reduced-motion: reduce) {
  .holo-card { transform: none; --posx: 30%; --posy: 22%; --glare-o: 0; } /* parked foil */
}
```

```js
// Gates: tilt needs a fine pointer; reduced motion gets the parked CSS state above.
const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

document.querySelectorAll('.holo-wrap').forEach((wrap) => {
  const card = wrap.querySelector('.holo-card');
  if (!fine.matches || reduced.matches) return; // static holographic card, still finished
  const MAX_RX = 9, MAX_RY = 11;               // degrees — researched ship range
  const s = { px: .5, py: .5, tx: .5, ty: .5, active: false, raf: 0, t: 0 };

  const render = () => {
    card.style.setProperty('--ry', ((s.px - .5) * 2 * MAX_RY).toFixed(2) + 'deg');
    card.style.setProperty('--rx', ((.5 - s.py) * 2 * MAX_RX).toFixed(2) + 'deg');
    // foil position: restricted travel 37–63% / 33–67%, never the full range
    card.style.setProperty('--posx', (37 + s.px * 26).toFixed(1) + '%');
    card.style.setProperty('--posy', (33 + s.py * 34).toFixed(1) + '%');
    card.style.setProperty('--glare-x', (s.px * 100).toFixed(1) + '%');
    card.style.setProperty('--glare-y', (s.py * 100).toFixed(1) + '%');
    card.style.setProperty('--glare-o', s.active ? '.6' : '0');
    // foil drifts OPPOSITE the pointer (inverse parallax), max ±25 / ±20 px
    card.style.setProperty('--foil-tx', ((.5 - s.px) * 50).toFixed(1) + 'px');
    card.style.setProperty('--foil-ty', ((.5 - s.py) * 40).toFixed(1) + 'px');
  };
  const loop = () => { // lerp chase; follow eager (0.12), return lazy (0.06)
    const k = s.active ? 0.12 : 0.06;
    s.px += (s.tx - s.px) * k;
    s.py += (s.ty - s.py) * k;
    if (!s.active) {
      // idle drift: slow Lissajous sweep so the foil lives at rest
      s.t += 0.016;
      s.tx = .5 + Math.sin(s.t / 9 * Math.PI * 2) * .18;
      s.ty = .5 + Math.sin(s.t / 13 * Math.PI * 2) * .14;
    }
    render();
    s.raf = requestAnimationFrame(loop);
  };
  const start = () => { if (!s.raf) s.raf = requestAnimationFrame(loop); };
  const stop = () => { cancelAnimationFrame(s.raf); s.raf = 0; };

  wrap.addEventListener('pointerenter', (e) => { s.active = true; start(); });
  wrap.addEventListener('pointermove', (e) => {
    const r = wrap.getBoundingClientRect(); // measure the WRAPPER, never the tilted card
    s.tx = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    s.ty = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
  });
  wrap.addEventListener('pointerleave', () => { s.active = false; s.tx = .5; s.ty = .5; });
  // pause the idle sweep when the card is off-screen
  new IntersectionObserver(([en]) => { en.isIntersecting ? start() : stop(); }).observe(wrap);
  start();
});
```

Notes on the recipe:

- **Layer separation is the effect.** Foil (colour), sparkle (texture) and glare (light) are three different layers with three different blend modes. Collapsing them into one gradient is why home-made versions look flat.
- **CSS-only fallback:** without JS the card is static but still holographic — the foil gradient shows at its parked position. If you must ship pure CSS tilt, a 0.1s linear follow transition is an acceptable fallback, but the rAF lerp is the researched standard.
- **Keyboard variant (Sunsided pattern):** make the card focusable, let arrow keys move the virtual pointer in 0.1 steps (Shift = jump to edge, Esc/Home = straighten), and describe it with `aria-describedby` + `aria-keyshortcuts`. Worth it for a membership/ticket card a keyboard user must inspect.
- **Trading-card variant:** raise tilt to ±14°, add the scale 1.05–1.1 lift on active, and use the full OKLCH rainbow foil. Keep glare at or under 0.62.
- **Gyro on mobile** exists in some forks (`deviceorientation`) — it needs a permission prompt on iOS and is rarely worth it; prefer the static angle.

## Component tilt mode (no foil)

The same mechanic at UI register — Charles Liu's "3D Tilt" demo (pack #4 research, 2026-12-12): a credit card tilts following the cursor and the **glare highlight moves under the cursor**, not just the card. Research verdict was *variant, not new skill*: pointer tilt + tracking glare is already this skill; what changes is register. Foil mode above is one hero object; component mode is a payment/product/pricing card or dashboard tile in a grid, with **no foil, no sparkle, subtler glare**, and many-per-page allowed under a one-active rule. Router rule: *foil + one hero object = holographic mode; plain UI card + tracking glare = component mode.* Charles's internals are not known and are not claimed; values below are from VanillaTilt/Atropos equivalents.

| Token | Component value | vs foil mode |
|---|---|---|
| Perspective | **800–1000px** on wrapper | Same band |
| Max tilt | **6–10°** (symmetric or Y>X) | Foil ±11°/±9°, ceiling ~15°; past ~15° far-edge text legibility drops |
| Glare | White radial gradient, centre follows pointer, opacity scaled by tilt magnitude, **cap 0.25–0.4** | Foil glare 0.55–0.62 with blend modes; UI glare is a plain sheen — no `color-dodge`, no rainbow |
| Layers | Base card + glare only; optional inner `translateZ` 20–50px parallax (badge +, background −) | No foil/sparkle layers, no blend-mode repaint |
| Enter/exit | **300ms** `cubic-bezier(.03,.98,.52,.99)`, scale **1.02–1.03** + shadow grows; reset to flat on leave over 300–400ms | Foil return is a looser lerp; component reset is crisper |
| Follow smoothing | rAF lerp **~0.12/frame**; transition on enter/exit only | Transition during move = laggy. Same loop as recipe above |
| Idle behaviour | **None** — static at rest | No Lissajous drift; a grid of drifting cards is noise |

Grid rules (the part that makes many-per-page safe):

- **One active card at a time** — only the hovered/focused card tilts; all others static, `will-change` removed on leave. Cache the wrapper rect on enter; no layout reads per move; transform + opacity only.
- Glare layer `aria-hidden="true"`, `pointer-events: none`; text contrast must still pass **under the glare peak** — cap opacity over text zones, keep live text on the card surface (no foil plate needed without blend modes).
- Keyboard focus = flat card + visible outline; tilt never carries information and never gates the card's action.
- Touch: static by default. Optional tap-and-drag tilt only with a scroll guard (Atropos `rotateTouch: 'scroll-y'` pattern) so vertical scrolling still works; gyroscope off by default (permission + vestibular cost).
- `prefers-reduced-motion: reduce` = no tilt, no glare movement; static card, shadow change at most.
- Wrong for dense data tables and form panels — tilt signals "physical object, inspect me"; use it where that sentence is true (payment cards, product tiles, pricing tiers).

Implementation delta from the recipe above: drop `.holo-foil`/`.holo-sparkle` layers and blend modes, drive `--rx/--ry` with max 8° instead of ±11°/±9°, set glare as a radial gradient positioned at the pointer with opacity `0.35 * tiltMagnitude`, add scale 1.02 + shadow growth on enter, and remove the idle-drift branch from the loop. Everything else — wrapper measurement, lerp chase, IntersectionObserver pause — carries over unchanged.

## Mobile / touch replacement

- Pointer Events unify mouse/pen/touch, but most production versions **disable tilt on coarse pointers** and show a static foil angle — a card that tilts while the user is trying to scroll past it is hostile.
- If touch tilt is wanted: Sunsided's pattern is drag-to-tilt with `touch-action: none` on the card (scroll must start from *outside* the card), never tilt-on-scroll.
- The idle sweep keeps running on touch (it is ambient, not input-driven), throttled to 30fps and paused off-screen via IntersectionObserver.

## Accessibility

- `prefers-reduced-motion: reduce` = **no transform, no sweep, no pointer response.** Park the foil at a flattering fixed angle (the CSS above uses position 30% / 22%) so the card still reads as holographic, statically.
- The foil, sparkle and glare layers are decoration: `aria-hidden="true"`, and the card's real content lives in normal text on the plate.
- Contrast: `color-dodge` can blow any colour to white — that is why live text sits on the 94%-opacity plate, where measured contrast stays ~15:1 / 10:1. Test text contrast in the *tilted, glared* state, not at rest.
- If the card is a link or button, keep the whole card as one focusable element with a visible focus ring outside the tilt transform.

## Performance

- The transform is cheap; the cost is **blend modes + moving gradients repainting the card every frame**. Fine for one card; costly for dozens.
- Mitigations baked in: write only CSS variables per frame (no DOM churn), idle sweep throttled by slow time-stepping, IntersectionObserver pause off-screen, and the lerp loop is the only rAF.
- No WebGL needed. Shifting `background-position` is deliberately used instead of a `hue-rotate` filter — the filter would repaint more and shift the artwork's colours.

## Do / Don't

- ✅ Do build the three layers separately (foil / sparkle / glare) and give each its own blend mode.
- ✅ Do put all live text on the near-opaque plate, and test its contrast mid-tilt.
- ✅ Do animate the card at rest with a slow idle drift — and pause it off-screen.
- ✅ Do keep the base mid-dark and saturated so the foil has something to blend onto.
- ❌ Don't tilt past ~15°, or push glare past ~0.65 — both are the "cheap" edge.
- ❌ Don't use `hue-rotate` to move the foil; shift the oversized gradient's position instead.
- ❌ Don't measure the tilted card's own rect for pointer maths — measure the wrapper.
- ❌ Don't ship a dead-still card with no idle behaviour and call it finished.

## Combination notes

- Pairs well with: Magnetic Button (the card's section CTA), Text Roll on Hover (quiet nav above a loud object), Cover Flow (a gallery of cards where only the centre one is live-holographic), Curved Wipe Transition (a reveal worthy of the object).
- Clashes with: Liquid Metal in the same viewport (two light-play surfaces competing), Image Trail over the card (the trail hides the foil you built), Dock Magnification nearby (two pointer-tracked spectacles at once).
- Page budget: this **can** be the hero effect when the card *is* the product — otherwise it is a supporting effect, and the hero slot belongs to the page's one big scroll/media effect.

## What changed from the original pack recipe

Researched corrections baked into this skill (full evidence in the pack's research file `01-holographic-card.md`): tilt corrected from ±18° both axes to asymmetric **±11° Y / ±9° X** (±14° trading-card variant, ~15° ceiling); glare max opacity corrected from 0.8 to **0.55–0.62**; `hue-rotate` foil movement **removed entirely** — replaced by background-position shifting of a 300%-sized gradient over a restricted 37–63% range; the 0.1s linear follow superseded by an **rAF lerp/spring chase with a looser return**; perspective confirmed in the 600–1000px band (900px shipped). Added that the original missed: separate foil/sparkle/glare layers, inverse-parallax foil shift, idle drift, the text-on-a-plate rule, and `isolation: isolate`.
