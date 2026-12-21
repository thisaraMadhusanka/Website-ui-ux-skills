---
name: hand-behind-glass
description: "Build a hand behind the glass \u2014 a hand on the other side of the page's surface that travels with scroll and presses against the pane: defocused by the frost, sharpening and brightening at the contact patch as pressure rises. Default to the 2D family (blurred silhouette + mask-revealed sharp copy, scroll-scrubbed); the 3D/WebGL refractive-glass family is a hero-only variant with documented costs (~8.4MB entry, accessibility failures in its reference build). The hand carries zero information, never intercepts input, and ships static or absent under reduced motion."
---

# Hand Behind the Glass

The page surface is treated as a pane of glass, and a hand exists on the *other side* of it. As the visitor scrolls, the hand travels behind the content — and at narrative beats it **presses**: the contact patch sharpens and brightens while the rest stays blurred by the frost, exactly like a real hand flattening on a steamed window. The illusion rests on three cues, and removing any one makes it read as a sticker: **defocus** (the hand is blurred by the glass — more blur means more distance), **contact sharpening** (where it presses, blur drops and brightness/contrast rises), and **parallax depth** (the hand sits on a deeper layer and lags the surface slightly).

This skill is one effect only. For a full page, combine it with at most 3–4 other effects from the packs (one hero effect maximum) — and in practice this effect wants to be the page's one scroll companion, with everything else on the page quiet.

## When to use

- Story pages — agency, studio, manifesto, product narrative — where a scroll companion can "pull" the page along, point at what matters, or press at the moment of a reveal or CTA.
- A single memorable section transition on an otherwise editorial page (the lightweight 2D family is built for exactly this).
- Brands with a human, tactile, slightly surreal voice, on monochrome or near-monochrome art direction.

## When NOT to use

- Dense functional UI, forms, nav, dashboards, checkout — the hand must never sit over fields or controls, and it earns nothing there.
- Colourful, busy pages: the shadow-behind-glass read depends on restraint (the 2D family's references are black-and-white editorial pages). Colour breaks it.
- As a container for content. The hand carries **zero information** — the page must work identically with the hand deleted. Locking content behind the gesture is the documented failure of the award-level reference build, not a pattern to copy.
- The 3D/WebGL family (Family A) anywhere except a single hero on a site that can afford its entry cost and will fix its reference's accessibility failures. Never as a template default.
- Mobile-first products where the budget matters more than the moment — simplify to a static pose set or skip the effect (see Mobile).

## Reference examples (researched 2026-12-10)

**Honesty note:** this effect comes from Charles Liu's reel "10 website effects that hit different". The reel's demo-site links are lead-gen (comment "STANDOUT"), so **the original site shown in the reel is UNIDENTIFIED**. Every reference below is an **equivalent** — a real, documented case of a hand behind a frosted page surface. They split into the two mechanical families this skill is organised around.

- **Family B — movebyhand** (via the maker's own Threads demo post) — mechanically the closest to the reel: a clean black-and-white editorial page where a dark, blurred hand silhouette moves behind a translucent overlay as you scroll, "someone touching the screen from behind frosted glass". No 3D, no WebGL: https://www.threads.com/@den_mrt/post/DgrgKXOAfAl
- **Family B — AWSMD** (via Andrew Chornyy's Plerdy review post) — a commercial agency site using the scroll-coupled hand ("while you scroll, a hand appears") as a B2B attention device; cited for the production usage, not internal parameters: site https://awsmd.com/ · post https://www.facebook.com/reel/1701196541130591/
- **Family A — Why Zero (why.zero.university)**, Awwwards Site of the Day, via Animorio's full technical teardown — the definitive 3D case: a GLB hand behind a full-screen refractive frost pass, finger-wipe trail clearing the glass, custom scroller. The teardown also documents its real weaknesses (~8.4MB before entry, story text baked into a texture atlas so a screen reader reads almost nothing, reduced motion honoured in only one place) — recorded here as **warnings, not models**: teardown https://animorio.com/en/journal/why-zero-how-its-made/ · site https://why.zero.university
- Supporting technology: **Misted Glass** (Framer Marketplace component) — the frost half of the effect, productised: a WebGL2 frost/refraction layer with scroll-to-clear triggers, off-screen pausing, CSS fallback and reduced-motion settings: https://www.framer.com/marketplace/components/misted-glass/

## Design tokens

Two families. **Family B is the default.** Family A is a hero-only variant whose numbers are documented so its cost is chosen knowingly, never stumbled into.

| Token | Family B — 2D (default) | Family A — 3D / WebGL (hero-only variant) |
|---|---|---|
| Hand asset | Alpha WebP/PNG or SVG silhouette, **2–4 poses** | GLB hand model, GPU-compressed textures (three.js) |
| Base defocus | **Blur 12–24px** (the distance read) | Real refraction / frost shader pass |
| Press ramp | One **pressure 0→1** drives: contact blur → **2–6px**, brightness/contrast up, scale **1 → 1.03–1.06** | Hand model translates to the glass plane; the frost pass does the rest |
| Contact patch | Soft **radial mask** revealing the sharp copy, centred on palm / finger pads | Emergent from the shader |
| Scroll mapping | Pinned/sticky stage; hand travel + pose = f(scroll progress), **`scrub` 0.5–1** or lerp chase ~0.075/frame | Custom scroller (wheel ×35 / touch ×80, 7.5%/frame chase) or Lenis + ScrollTrigger |
| Frost trail (pointer variant) | — | Trail target **¼ resolution**, decay **×0.97/frame**, brush ≈ **7% of screen width** |
| Layering | bg → hand → frost tint → content; **`pointer-events: none` always** | Full-screen frost pass above the 3D scene |
| Colour rule | Monochrome silhouette: dark at **40–70% opacity** on a light ground (or inverse) | Hand graded by the glass tint (single-hue world, e.g. greens `#1C4839` → `#D4F6EB`) |
| Budget | 1 hand layer, transform/opacity-led; pre-blurred copies instead of live blur where possible | **~8MB+ entry cost documented**; pause off-screen; CSS fallback mandatory |
| Reduced motion | Static blurred hand at a fixed position, or none; **no press pulsing** | Same — full honour, no exceptions (its reference build fails this; do not copy that) |
| Poses | Open palm press, index point, finger drag — cross-faded/swapped at stage boundaries | Posed GLB, repositioned rather than re-articulated per frame |

Shared rules: the hand never covers the line currently being read (it travels in margins, gutters and section breaks, or behind text at low contrast); type does the communicating — oversized editorial headings, short narrative lines, small-caps labels in Family B; single huge imperative lines in Family A. One voice at a time.

## Build recipe

Family B. One hand asset used twice: a **base copy** (heavy blur, the "distance" hand) and a **sharp copy** (light blur, brighter) revealed through a radial mask at the contact patch. One scrubbed GSAP timeline drives travel and a pressure proxy; pressure writes CSS variables, and CSS derives the mask size, sharpness and scale from it. Both copies are the same SVG symbol via `<use>`, so the asset ships once.

```html
<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <defs>
    <symbol id="handShape" viewBox="0 0 200 240">
      <g fill="#14181d">
        <ellipse cx="100" cy="152" rx="52" ry="58"/>
        <rect x="38"  y="104" width="20" height="58" rx="10" transform="rotate(35 48 133)"/>
        <rect x="66"  y="18"  width="19" height="84" rx="9.5" transform="rotate(-4 75 60)"/>
        <rect x="92"  y="6"   width="19" height="96" rx="9.5"/>
        <rect x="118" y="16"  width="19" height="86" rx="9.5" transform="rotate(3 127 59)"/>
        <rect x="142" y="34"  width="17" height="68" rx="8.5" transform="rotate(9 150 68)"/>
      </g>
    </symbol>
  </defs>
</svg>

<section class="glass-story" id="glassStory">
  <div class="glass-stage">
    <div class="hand-wrap" id="handWrap" aria-hidden="true">
      <svg class="hand hand-base"><use href="#handShape"/></svg>
      <svg class="hand hand-sharp"><use href="#handShape"/></svg>
    </div>
    <div class="frost" aria-hidden="true"></div>
    <div class="glass-content">
      <p class="tag">Chapter 01</p>
      <h2>Someone is on the other side of this page.</h2>
      <p>Keep scrolling — the hand follows, and presses when it matters.</p>
      <h2>Here. This is the part to remember.</h2>
      <p>The press is the punctuation: blur falls, light rises, the palm flattens.</p>
    </div>
  </div>
</section>
```

```css
.glass-story { position: relative; height: 320vh; background: #eef0ee; } /* scroll runway */
.glass-stage { position: sticky; top: 0; height: 100svh; overflow: hidden; }
.hand-wrap {
  --p: 0; /* pressure 0..1, written by JS */
  position: absolute; z-index: 1; right: 6%; top: 16%;
  width: min(300px, 42vw); aspect-ratio: 200 / 240;
  transform: scale(calc(1 + var(--p) * .05));
  pointer-events: none;
}
.hand { position: absolute; inset: 0; width: 100%; height: 100%; }
.hand-base  { filter: blur(18px); opacity: .55; }
.hand-sharp {
  filter: blur(calc(6px - var(--p) * 3.5px)) brightness(calc(1 + var(--p) * .18)) contrast(calc(1 + var(--p) * .1));
  opacity: var(--p);
  -webkit-mask-image: radial-gradient(circle calc(50px + var(--p) * 100px) at 52% 42%, #000 55%, transparent 72%);
          mask-image: radial-gradient(circle calc(50px + var(--p) * 100px) at 52% 42%, #000 55%, transparent 72%);
}
.frost { /* the pane itself: a translucent tint above the hand, below the content */
  position: absolute; inset: 0; z-index: 2; pointer-events: none;
  background: linear-gradient(180deg, rgba(255,255,255,.22), rgba(255,255,255,.10));
}
.glass-content {
  position: relative; z-index: 3; max-width: 640px; padding: 12svh 24px 0 7%;
  font-family: "Inter", sans-serif; color: #14181d;
}
.glass-content .tag { font: 600 12px "Roboto Mono", monospace; letter-spacing: .14em; text-transform: uppercase; opacity: .55; }
.glass-content h2 { font-size: clamp(30px, 4.6vw, 54px); line-height: 1.04; letter-spacing: -.02em; margin: 18px 0 14px; }
.glass-content p { font-size: 17px; line-height: 1.6; max-width: 46ch; }
@media (prefers-reduced-motion: reduce) {
  .hand-wrap { --p: .3; } /* one static, softly-pressed pose; JS below also refuses to run */
}
```

```js
// Family B driver: one scrubbed timeline — travel + two press beats.
// Gates: reduced motion = no ScrollTrigger at all (the CSS default pose remains).
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const wrap = document.getElementById('handWrap');

if (wrap && !reduced.matches && window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  const proxy = { p: 0 };
  const apply = () => wrap.style.setProperty('--p', proxy.p.toFixed(3));

  const tl = gsap.timeline({
    scrollTrigger: { trigger: '#glassStory', start: 'top top', end: 'bottom bottom', scrub: 0.7 },
  });
  tl.fromTo(wrap, { yPercent: 26 }, { yPercent: -14, ease: 'none', duration: 10 }, 0)
    // press beat 1 — as the first headline arrives
    .to(proxy, { p: 1, duration: 1.6, ease: 'power2.inOut', onUpdate: apply }, 2.2)
    .to(proxy, { p: 0.15, duration: 1.6, ease: 'power2.inOut', onUpdate: apply }, 4.2)
    // press beat 2 — the reveal / CTA moment
    .to(proxy, { p: 1, duration: 1.6, ease: 'power2.inOut', onUpdate: apply }, 6.4)
    .to(proxy, { p: 0.2, duration: 1.4, ease: 'power2.inOut', onUpdate: apply }, 8.4);
}
```

GSAP + ScrollTrigger via CDN:

```html
<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/ScrollTrigger.min.js"></script>
```

Notes on the recipe:

- **The silhouette is deliberately crude** — palm and finger capsules. At 18px of frost blur the shapes merge into a hand; the blur is doing the modelling, which is exactly why Family B is cheap. For a production hero moment, swap the symbol for a photographed/illustrated alpha hand (WebP) in the same two-copy structure — nothing else changes.
- **Blur is the expensive property.** Animating `filter: blur()` on a large layer forces repaints; the recipe keeps the hand layer as small as the composition allows, keeps the *base* blur constant (only the sharp copy's smaller blur animates, over a masked area), and lets transform/opacity do the travelling. Where even that is too much, cross-fade two pre-blurred copies at fixed radii instead of animating blur at all.
- **The frost layer is a tint, not a backdrop blur** — the hand copies already carry the defocus, so a translucent gradient sells the pane at a fraction of the cost. A real `backdrop-filter` frost is the fidelity upgrade; budget it like Frosted Glass Glow's tiles (it re-blurs continuously) and pause it off-screen.
- **Pose swaps:** for a second pose (point instead of press), add a second symbol and cross-fade opacities at the stage boundary inside the same timeline. Never articulate fingers continuously in 2D.
- **Family A variant (hero-only):** three.js scene with a posed GLB hand behind a full-screen frost/refraction shader pass; pointer-wipe variant draws the finger trail to a quarter-resolution render target (decay ×0.97/frame, brush ≈7% of screen width, strength modulated by frost contrast for ragged lit edges); scroll via Lenis + ScrollTrigger rather than a zoom-blocking custom scroller. Budget ~8MB+ entry, GPU-compressed textures, off-screen pause, and the CSS fallback below is **mandatory**, as is fixing the reference build's failures: real DOM text (never a texture atlas), a keyboard-reachable path to all content, and full reduced-motion honour.
- **Fallback ladder:** WebGL frost + 3D hand → CSS frost tint + 2D hand with mask press (this recipe) → static blurred hand image → no hand, page untouched. Every rung keeps the page complete.

## Mobile / touch replacement

- Scroll is the native input, so Family B ports directly: the hand follows the same scroll mapping on a phone. Shrink the asset (the recipe's `42vw` cap), keep the press beats, drop any pointer-wipe variant — touch has no hover, so pointer forms need the scroll or press-and-drag form instead.
- Do not copy Family A's mobile compromises: its custom scroller amplifies touch (×80) and blocks zoom. Native scroll + ScrollTrigger (the recipe) keeps pinch zoom and platform behaviour intact.
- On low-end phones, the static-pose rung of the ladder (one blurred hand, no scrubbed filter animation) is a legitimate ship decision — decide by device budget, not by embarrassment.

## Accessibility

- `prefers-reduced-motion: reduce` = **no press pulsing, no scrubbed travel**: the recipe's JS refuses to create the ScrollTrigger, and CSS parks the hand at one static, softly-pressed pose (`--p: .3`). Removing the hand entirely is equally compliant. The scroll-driven motion is user-paced (the gentlest class), but the press is an autonomous-feeling pulse and it goes.
- The hand and frost layers are `aria-hidden` and `pointer-events: none` — always, in every family. The hand must never intercept a tap, a click, or a focus order.
- All content is real DOM text in reading order, legible with the hand deleted. Family A's reference build baked story text into a texture atlas — a screen reader reads almost nothing there; that is documented criticism of the original, and this skill's non-negotiable is the opposite.
- Keep the hand out of the reading line: contrast of body text is checked with the hand at maximum press behind it, not at rest.

## Performance

- Family B is cheap: one hand layer, transform-led travel, and a masked sharp copy. The costs to manage are `filter: blur()` repaints (see recipe notes) and layer size — keep the hand as small as the composition allows.
- Family A is the most expensive effect in either pack: full-screen WebGL frost/refraction + 3D hand + custom scroller, ~8.4MB / 67 requests before entry in its reference build, needing GPU-compressed GLB textures and a quarter-resolution trail target to hold frame rate. Hero-only, one per site, lazy-loaded after entry content.
- Any frost pass (WebGL or backdrop-filter) must pause when off-screen — the productised frost component does this; copy that behaviour.
- The sticky stage means the effect costs nothing outside its section: no global listeners, no permanent rAF (ScrollTrigger's scrub is scroll-driven).

## Do / Don't

- ✅ Do build all three cues — defocus, contact sharpening, parallax depth. Two out of three reads as a sticker.
- ✅ Do drive blur, brightness and scale from **one** pressure value, so the press reads as a single physical event.
- ✅ Do keep the hand in margins, gutters and section breaks — a guest in the layout, never the layout.
- ✅ Do ship a rung of the fallback ladder for every device class, and decide Family A vs B by budget before designing.
- ❌ Don't let the hand carry information, cover the line being read, or intercept input — ever.
- ❌ Don't copy Family A's failures: texture-atlas text, zoom-blocking custom scroll, partial reduced-motion honour.
- ❌ Don't animate a huge live blur across the full screen when pre-blurred copies cross-fade to the same read.
- ❌ Don't add colour to the Family B silhouette, or a second hand "for balance" — one hand, one hue world.
- ❌ Don't press on every scroll beat; pressure is punctuation, and punctuation on every line is noise.

## Combination notes

- Pairs well with: Scroll Text Reveal (the hand presses as the manifesto's key line lands — one scroll story, two instruments, keep the hand behind the text layer), Mask Reveal (the press beat *is* the reveal trigger's visual echo), Moving Sky 404 (different pages, same "scene" philosophy — one scene-page per site is plenty).
- Clashes with: Frosted Glass Glow (two different "behind glass" systems on one page — glow tiles are a surface light, this is a character; together they muddle both), Image Trail / Hover Image Reveal (pointer-chasers fighting a scroll companion for the same attention), Liquid Metal and Fluid Sim (another full-screen "surface" illusion — the page can only be one material at a time).
- Relatives across packs: this is the scroll-driven sibling of Frosted Glass Glow's pointer-driven lamp — both sell depth through frost, and the router rule is one behind-glass idea per page.
- Page budget: this counts as the page's scroll companion and a medium-cost effect; if Family A is chosen, it *is* the hero effect and the page gets nothing else heavy.

## What changed from the reel's description

The reel's line — "scrolling drags a hand that presses on the page" — is confirmed, and research found it is the lightweight member of a two-family effect the reel presents as one: **Family B** (2D blurred silhouette behind a translucent overlay, locked to scroll — the reel's literal mechanic, and this skill's default) and **Family A** (a 3D hand behind a real refractive frost pass, award-level and ~8.4MB before entry). Research extracted the press model the reel never explains — one pressure value simultaneously dropping contact blur (toward 2–6px), raising brightness/contrast, and scaling the hand 1→1.03–1.06 — and the layering and honesty rules: `pointer-events: none` always, zero information in the hand, full reduced-motion honour (its most famous reference build honours it in only one component, which the skill explicitly reverses). The reel's original demo site could not be verified (lead-gen links), so all parameters come from the equivalent references above, marked as equivalents.
