---
name: mask-reveal
description: "Build a mask reveal \u2014 image cards that unmask on scroll (clip-path opening from one edge) while the photo inside settles from scale 1.3 to 1 in the same timeline, producing the premium \"developed into its frame\" entrance. Use for portfolio/project grids, editorial galleries and case-study lists, one large hero image (scrubbed variant), triggered once at top 85% with expo.out over 1.4s. Never scrub a whole grid, never re-trigger on scroll-up, and never hide content behind the clip under reduced motion or no-JS."
---

# Mask Reveal

Two motions, locked together: the card's wrapper **unmasks** (a `clip-path: inset()` opening from one edge) at the exact moment the photo inside **settles** from a zoomed-in scale 1.3 down to 1. Either motion alone is an ordinary reveal; together they read as the photograph being developed into its frame — the double motion is the entire effect, and it is why this entrance feels more expensive than fade-up.

This skill is one effect only. For a full page, combine it with at most 3–4 other effects from the packs (one hero effect maximum), and let this be the standard entrance for image cards — not a moment that competes with the hero.

## When to use

- Image-card grids that need a premium entrance: portfolios, project indexes, editorial galleries, case-study lists.
- A grid where every image should feel *unveiled* (a material thing appearing) rather than faded in.
- One large hero image, in the scrubbed variant, where the reveal is welded to scroll progress as a deliberate single moment.
- Architecture / studio / editorial brands whose register is slow and quiet — the 1.4s settle is tuned to that pace.

## When NOT to use

- Scrubbed across a whole grid. Dozens of paint-heavy clips tied to the scrollbar is the known performance failure mode (see Performance).
- Anything that must re-hide and re-reveal on scroll-up. Triggered reveals fire **once**; re-triggering grid reveals is a recognised annoyance.
- Soft, feathered or textured edges as the *default* — that is the `mask-image` variant, the most expensive option; choose it on purpose or not at all.
- Content that would be invisible if JS fails or reduced motion is on. The hidden clip state is a progressive enhancement, never a gate.
- Text blocks. This is an image entrance; card titles and captions enter separately, with their own quiet fade/rise.

## Reference examples (researched 2026-12-10)

- **GetLayers — Northwall** (the reel's reference; construction one-pager whose project cards, in the template's own catalogue description, *"draw themselves open from the top"* — the top-down direction below): https://getlayers.ai/layer/northwall — ⚠️ honesty note: GetLayers layer pages expose catalogue copy only to a fetch; the live demo does not render, so Northwall's exact clip values, duration and starting scale were **not observable**. Every parameter in this skill comes from the canonical implementations below, which converge on the same numbers.
- **MotionPrompts — GSAP image reveal on scroll with clip-path** (the canonical minimal implementation of exactly this double motion: wrapper clip + inner image 1.3 → 1, same timeline): https://motionprompts.dev/how-to/gsap-image-reveal-on-scroll/
- **MotionPrompts — Image Reveal On Scroll (library spec)** (the slow editorial end of the range: polygon sliver, 2s, `power1.out`): https://motionprompts.dev/component/image-reveal-on-scroll/
- **MOTION/LAB — Scroll Library** (independent confirmation of the band: mask opens while the picture settles 1.3 → 1 over 1.4s, `expo.out`): https://motionlab.one/scroll
- **Codrops — Layered Zoom Scroll (Telescope rebuild)** (proof the mask+scale pairing scales up to a full hero moment): https://tympanus.net/codrops/2025/10/29/building-a-layered-zoom-scroll-effect-with-gsap-scrollsmoother-and-scrolltrigger/
- **FUTURE THREE® studio site** (clip-path mask reveals as a production site's core motion language): case study https://tympanus.net/codrops/2025/10/23/a-studio-reborn-future-three-and-the-art-of-self-redesign/

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Mask technique (default) | **`clip-path: inset()` on the wrapper** | Hard, crisp edge; carries the wrapper's border-radius; cheapest of the mask options. The clip never goes on the same element as the scale. |
| Direction — top-down (default) | `inset(0% 0% 100% 0%)` → `inset(0% 0% 0% 0%)` | Northwall's direction: cards draw open from the top. Bottom-up is `inset(100% 0% 0% 0%)` → 0; left-to-right suits editorial grids. Pick ONE direction per page and keep it consistent. |
| Interpolation rule | **All four inset values written out on both ends** | Animating a 4-value start against an `inset(0)` shorthand cannot interpolate — a real, common bug. |
| Inner image scale | **1.3 → 1** (band 1.25–1.35), same timeline, position `0` | Below ~1.15 the settle is invisible and the double motion dies; above ~1.4 the crop feels like a zoom-out and edges can gap. A *static* 1.25 hold exists only as a crop-safety fallback — it loses the double motion. |
| Duration (triggered) | **1.4s** standard; 1.6s Awwwards-playbook; up to 2s slow editorial | Mobile: shorten to ~1–1.2s and reduce start scale to 1.15–1.2. |
| Ease | **`expo.out`** (default) | Fast open, long settle. `power2.out`/`power3.out` are softer variants; `power1.out` at 2s is the slow-editorial variant. Avoid `inOut` — it delays the visible start. |
| Trigger | ScrollTrigger **`start: "top 85%"`, `once: true`** | 80% is the playbook alternative. Cards never re-hide. |
| Grid stagger | **0.08–0.15s** within a row entering together | A row should read as a contact sheet unrolling, not one block snapping. |
| Scrubbed mode | Single hero only, `scrub: true` | Reserved for one large image or a pinned hero. Never a grid. |
| Wrapper | `overflow: hidden`, **fixed aspect ratio** (4:3 / 3:2 cards; 3:4 editorial), per-item muted **background tint** sampled from the photo | The tint is what shows if the image decodes late. Layout box never changes — no CLS. |
| Image fill | Absolutely filled, `object-fit: cover` | So the scale animation never distorts the photo. |
| Caption entrance | Separate fade/rise, 0.5–0.8s, delayed ~0.2s after the mask starts | Text sits outside/below the masked frame, present and readable with JS off. |
| Technique alternatives | `polygon()` = diagonal/sliver fronts · `circle()` = single hero iris · `mask-image` = soft edges at highest paint cost · **cover element** (solid panel sliding away) = cheapest, pure transform | Cover element is the fallback for very long grids or tight performance budgets; it can make brand colour a literal actor (surface → accent → photo). |

## Build recipe

Structure: a wrapper with a fixed aspect ratio owns the clip and `overflow: hidden`; the `<img>` inside it owns the scale; the caption lives outside the wrapper. The hidden starting clip is added by JS (a class on `<html>`), so no-JS and reduced-motion visitors simply see every image.

```html
<section class="grid">
  <article class="card">
    <div class="card-media" data-reveal style="--tint:#8a7f72">
      <img src="https://picsum.photos/seed/northwall-1/960/720" alt="Concrete and glass project, front elevation" loading="lazy" decoding="async">
    </div>
    <div class="card-cap"><h3>Project One</h3><p>Architecture — 2026</p></div>
  </article>
  <!-- more .card items… -->
</section>
```

```css
.grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
.card-media {
  position: relative; overflow: hidden; aspect-ratio: 4 / 3;
  border-radius: 16px; background: var(--tint, #ddd);
}
.card-media img {
  position: absolute; inset: 0; width: 100%; height: 100%;
  object-fit: cover; will-change: transform;
}
/* Hidden start state exists ONLY when JS + motion are both OK (class added by the script). */
.js-reveal .card-media { clip-path: inset(0% 0% 100% 0%); }
.card-cap { margin-top: 12px; }
.js-reveal .card-cap { opacity: 0; transform: translateY(10px); }
@media (max-width: 768px) { .grid { grid-template-columns: 1fr; } }
```

```js
// GSAP + ScrollTrigger via CDN:
// https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js
// https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

if (!reduced.matches && window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  document.documentElement.classList.add('js-reveal'); // hidden state only from here on

  const small = window.matchMedia('(max-width: 768px)').matches;
  const DURATION = small ? 1.1 : 1.4;      // mobile: shorter
  const FROM_SCALE = small ? 1.18 : 1.3;    // mobile: less settle to show

  document.querySelectorAll('[data-reveal]').forEach((wrap, i) => {
    const img = wrap.querySelector('img');
    const cap = wrap.closest('.card')?.querySelector('.card-cap');
    const tl = gsap.timeline({
      scrollTrigger: { trigger: wrap, start: 'top 85%', once: true },
      delay: (i % 3) * 0.1, // row stagger 0.08–0.15s
    });
    // The double motion: mask + settle start at the SAME position (0).
    tl.fromTo(wrap,
        { clipPath: 'inset(0% 0% 100% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: DURATION, ease: 'expo.out' }, 0)
      .fromTo(img,
        { scale: FROM_SCALE },
        { scale: 1, duration: DURATION, ease: 'expo.out' }, 0);
    if (cap) { // caption rides separately, slightly behind the mask
      tl.to(cap, { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' }, 0.2);
    }
  });
}
// Reduced motion / no GSAP: nothing is hidden, every image is simply present.
```

Notes on the recipe:

- **Direction variants:** bottom-up = swap the from/to insets to `inset(100% 0% 0% 0%)` → `inset(0% 0% 0% 0%)`; left-to-right = `inset(0% 100% 0% 0%)` → `inset(0% 0% 0% 0%)` (and the CSS start state must match). One direction per page.
- **Scrubbed hero variant:** for ONE large image, give its timeline `scrollTrigger: { trigger, start: "top bottom", end: "top top", scrub: true }` and drop `once`/delay. Never attach that configuration to grid items.
- **Cover-element fallback:** if a grid is very long or the device budget is tight, replace the clip with a solid brand-colour panel absolutely covering the wrapper and animate its `scaleY`/`y` away (pure transform, compositor-only), keeping the same 1.3 → 1 settle underneath.
- **Loading discipline:** the trigger at top 85% is deliberately ahead of the card's full entrance so lazy images (`loading="lazy"`, `decoding="async"`) are decoded before the mask opens; the per-item `--tint` covers any remaining gap. Never let the mask open on an empty frame.
- **Parallax tail:** a small scrubbed `yPercent` drift on the image may be layered *after* the reveal completes (FUTURE THREE pattern). It must not run during the reveal — the two motions fight.

## Mobile / touch replacement

- The effect is scroll-triggered, so it works unchanged on touch — there is no hover dependency to replace.
- Mobile tuning is part of the recipe: duration ~1–1.2s, start scale 1.15–1.2 (small screens show less settle), threshold kept at top 85% or slightly earlier so cards are never caught half-revealed.
- Single-column stacking on small screens; stagger then reads down the column instead of across a row.
- Keep `once: true` on mobile especially — re-revealing cards while scrolling back up a long feed is worse on a phone than anywhere.

## Accessibility

- `prefers-reduced-motion: reduce` = **no clip, no scale** — images are simply present (a short opacity fade is the maximum tolerated, per the canonical guidance). Implementation: the hidden start state is only ever added when the preference allows motion, as in the recipe.
- No-JS must show all images: never write the hidden clip into base CSS for content sites. The anti-flash CSS-first pattern from some references trades a flash risk for a content-invisibility risk; the JS-added class is the safer default.
- Alt text is unaffected by the effect and must describe the photo as usual; decorative images keep `alt=""`.
- The layout box never changes during the reveal (fixed aspect ratio), so there is no layout shift for assistive tech or for readers mid-scroll.

## Performance

- The honest cost: animating `clip-path` **repaints the masked area every frame** — it is not compositor-only like transform/opacity. The inner scale, by contrast, is a cheap transform. Pick this effect on purpose, with that cost known.
- The repaint is bounded by each card's box, which is why the effect suits cards and sections — not full-viewport scrubbed masks on low-end phones.
- Budget rules: stagger grid reveals so only a handful run at once; prefer `inset()`; avoid soft `mask-image` + blur except as a deliberate single use; right-size image files; `once: true` so triggers retire after firing.
- For very long grids, switch to the cover-element variant (pure transform) rather than clipping dozens of large images.

## Do / Don't

- ✅ Do lock mask and settle into one timeline at the same start position — the lock *is* the effect.
- ✅ Do keep direction, duration and ease identical across the whole grid.
- ✅ Do set a per-item background tint sampled from the photo, for the late-decode gap.
- ✅ Do add the hidden state from JS, and keep captions outside the masked frame.
- ❌ Don't animate the clip and the scale on the same element.
- ❌ Don't use the `inset(0)` shorthand on one end of the tween — write all four values, both ends.
- ❌ Don't scrub a grid, re-trigger on scroll-up, or add a colour-overlay fade as a third simultaneous motion.
- ❌ Don't start the scale below ~1.25 or above ~1.35 for the standard card reveal — outside the band the double motion either vanishes or reads as a zoom.

## Combination notes

- Pairs well with: Pinning (the scrubbed hero variant rides on it), Scrolltelling (mask reveals as the step entrances), Text Roll on Hover and Magnetic Button (quiet pointer effects in a different viewport), Hover Image Reveal / Hover Preview lists below the grid (same "images are unveiled" language).
- Clashes with: Image Sequence on Scroll or Layered Image Reveal in the same section (two scroll-driven image reveals competing), CRT Effect over the same cards (the clip edge must stay crisp to read), Horizontal Scroll galleries (pick one gallery entrance language per page).
- Page budget: this is a *section* effect and the default card entrance — it does not count as the hero effect unless you use the single scrubbed hero variant, in which case it does.

## What changed from the reel's description

The reel described the effect accurately — cards unmasking on scroll while the photo zooms out — and Northwall's own catalogue copy corroborates the top-down direction ("draw themselves open from the top"). What research added, because GetLayers publishes no parameters and its live demo is not observable from a fetch: the exact double-motion discipline (both animations at timeline position 0, never sequenced), the researched number band (settle 1.3 → 1 within 1.25–1.35, 1.4s `expo.out`, trigger top 85%, `once: true`, row stagger 0.08–0.15s), the technique decision table (`inset()` default; `mask-image` is the expensive exception, not a synonym), the all-four-inset-values interpolation rule, and the guards the reel never mentions: no scrubbed grids, JS-added hidden state so no-JS/reduced-motion visitors lose nothing, and mobile's shorter duration with a smaller start scale.
