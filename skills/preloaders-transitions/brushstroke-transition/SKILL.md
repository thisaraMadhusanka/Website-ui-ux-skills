---
name: brushstroke-transition
description: "Build a brushstroke transition \u2014 a pinned full-screen stage where each destination painting is brushed over the previous one as you scroll, through a textured dry-brush SVG mask (9\u201313 diagonal strokes \u00d7 10\u201314 hairs, dashoffset scrubbed, turbulence roughness), 3\u20135 destinations, ~100\u2013140vh of scroll per transition split ~70% wipe / ~30% hold, captions swapping against the brush front, and NO opacity crossfade anywhere. Use for editorial destination/chapter series (travel, portfolio chapters, lookbooks). Reduced motion or no JS = static stacked image+caption sections, no pin. Not a card-grid reveal (Mask Reveal) and not a hover split (Hero Hover Crack Reveal)."
---

# Brushstroke Transition

One pinned stage, full-screen paintings, scroll as the painter's hand: each destination brushes over the previous through a dry-brush mask — hair bundles with a frayed edge — rests while its caption is read, then the next brushes over it. Scroll up and it un-paints. Incoming image fully opaque wherever the mask admits it; **no crossfade** — a fade reads as a dissolve and kills the painted read (the strongest reference tried crossfade first: "it lost all the craft").

This is not Mask Reveal (geometric hard-edged `clip-path: inset()`, triggered once, never scrubbed across a set, cards entering empty space) and not Hero Hover Crack Reveal (hover/tap, two pixel-aligned versions of one frame splitting apart). Here: scroll-scrub, a directional brush front, N unrelated destinations, holds and progress.

This skill is one effect only. For a full page, combine it with at most 3–4 other effects from the pack (one hero effect maximum) — the pinned series is a chapter, and it counts as the page's heavy scroll moment.

## When to use

- Editorial destination/chapter series: travel paintings (the reel's Great Wall → Petra → Colosseum register), portfolio chapters, a lookbook told as painted plates.
- 3–5 full-viewport moments where the reader should control pace and be able to scrub backwards to re-examine.
- Pages with a payoff after the pin: booking, CTA, list — the sequence releases into normal content.

## When NOT to use

- More than 5 destinations: each costs ~120vh of scroll, and the pin becomes a trap.
- Essential content inside the pinned stage (prices, booking links) — put it after the pin, or in the caption layer as real links clickable during holds.
- A gallery grid or card set: independent items entering empty space is Mask Reveal's job.
- Two aligned versions of one frame (before/after): that is Hero Hover Crack Reveal / Layered Image Reveal territory; alignment is irrelevant here.
- Timed autoplay: if the reader's hand is not on it, the brush is just a wipe. Scroll-scrub or don't build it.

## Reference examples (researched 2026-12-11)

Source reel: SmartDuke Technologies (@smartduketech), "10 website effects that don't feel like AI slop" — the "Kite & Compass" brushstroke series. The demo is not directly linked; nothing here claims its internals. Parameters come from these opened equivalents; values marked *(synthesis)* are adapted, not sourced constants:

- **Animorio — Brush-stroke transition** (rebuilt studying thorgal.com; closest *brush* equivalent): https://www.animorio.com/en/animations/brush-stroke-transition-with-the-title-inside-the-ink/ — 11 strokes × 12 hairs, dasharray `1 2`, turbulence 0.035/0.09 → displacement 12px, lean 0.5 × height, cover 2.12s. Click-triggered — mask construction transfers, trigger does not; scrubbing dashoffset is a direct substitution *(synthesis)*.
- **Codrops — Inside Heron: scroll-driven ink transitions** (ink-bleed alternative; the no-crossfade evidence): https://tympanus.net/codrops/2026/10/12/heron-ai/ — turbulence 0.045/0.055, 4 octaves, displacement 100, blur 1.8, alpha contrast slope 2.2 / intercept −0.6; Lenis through `gsap.ticker`.
- **Codrops — SVG Mask Transitions on Scroll** (Watanabe; the series chassis): https://tympanus.net/codrops/2026/03/11/svg-mask-transitions-on-scroll-with-gsap-and-scrolltrigger/ — pinned stage, one `<mask>` per layer, `xMidYMid slice`, progress segments, `scrub: 2.0–2.5` + Lenis. Shapes are geometric there; the architecture transfers.
- **CodyHouse — Ink Transition Effect** (sprite route): https://codyhouse.co/gem/ink-transition-effect/ — 25-frame alpha sprite, `steps(24)`, 0.8s. Literal texture, frame-quantised under slow scrub; timed only.

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Architecture | One pinned stage, N stacked layers, one SVG `<mask>` per incoming layer, single scrubbed timeline | Watanabe chassis; only the active mask animates. |
| Series length | **3–5 destinations max** | Each added painting costs ~120vh of scroll *(synthesis)*. |
| Pin range | **~100–140vh scroll per transition**; 3 destinations ≈ `end: "+=200–280%"` | 140vh/item snippet datapoint; range *(synthesis)*. Portrait phones ~90–110vh. |
| Segment split | **~70% wipe / ~30% hold** | Without holds, destinations never resolve and captions are unreadable mid-brush *(synthesis)*. |
| Scrub | **`0.6–1`** recommended | References use 2.0–2.5 + Lenis (heavy trailing); for a brush the hand should feel attached. 2+ only with Lenis *(synthesis)*. |
| Brush construction | **9–13 strokes × 10–14 hairs**, `pathLength=1`, dasharray **`1 2`**, per-hair offsets, spatters ahead | Animorio 11 × 12. `1 1` breaks the undraw (next dash shows). |
| Stroke lean | **0.3–0.5 × stage height** (≈15–26° on 16:9); less on portrait | Animorio `LEAN 0.5`. One consistent diagonal across destinations reads as one painter; alternating reads as page-turns *(synthesis)*. Front travels *with* scroll direction, never against it. |
| Dry-brush roughness | `feTurbulence` **0.035 / 0.09**, 3 octaves → displacement **~12px**; strokes overshoot the frame by ≥ roughness | Animorio constants. Undershoot leaves a paper sliver in a corner. |
| Ink-bleed alternative | Single curved mask path; turbulence 0.045/0.055, 4 octaves, displacement 100, blur 1.8, alpha contrast slope 2.2 / intercept −0.6 | Heron constants. Heaviest option — filter over a full-viewport mask every scrub frame. |
| Texture alternative | Brush-edge alpha texture as `mask-image`, `mask-size ~300% 100%`, scrub `mask-position`; ship `-webkit-` prefix | Continuous, reversible, texture only at the leading edge *(synthesis)*. Baseline since Dec 2023 (Chrome/Edge 120+, Firefox 53+, Safari 15.4+). |
| Crossfade | **None** — incoming opaque through mask, outgoing opaque beneath | Heron, explicit. Optional scale drift 1.06 → 1 maximum; far below Mask Reveal's 1.3 settle *(synthesis)*. |
| Caption timing | Out in first **15%** of wipe; in over last **25%**; DOM layer above masks | Never crossfade two captions over a half-painted image *(synthesis)*. |
| Progress | One segment per destination + `01 / 03` micro-label | Watanabe segments. Scroll hint on the first painting only. |
| Typography | Serif name `clamp(44px, 8vw, 110px)` + small-caps micro-labels | Fraunces + Mulish register; captions in DOM, never inside the mask. |
| Colour | Paper-cream stage (`#f3ead9`-class), ink UI, one ochre accent | Paintings carry the colour; UI must not compete. |

## Build recipe

Static-first: stacked image+caption sections by default (no-JS / reduced-motion, total parity). JS enhances to the pinned stage only when motion is allowed. Hairs are generated: 11 strokes × 12 per incoming layer, dashoffset scrubbed by one timeline.

```html
<section class="brush-pin" id="brushPin" aria-label="Destinations">
  <div class="brush-stage">
    <figure class="brush-dest">
      <svg viewBox="0 0 1000 562" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <image href="https://picsum.photos/seed/great-wall/1600/900" width="1000" height="562" preserveAspectRatio="xMidYMid slice"/>
      </svg>
      <figcaption><span>China · 40.43° N</span><h2>Great Wall</h2></figcaption>
    </figure>
    <figure class="brush-dest">
      <svg viewBox="0 0 1000 562" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <filter id="dryBrush" x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.035 0.09" numOctaves="3" seed="7"/>
            <feDisplacementMap in="SourceGraphic" scale="12"/>
          </filter>
          <mask id="brushMask1"><g class="hairs" filter="url(#dryBrush)"></g></mask>
        </defs>
        <image href="https://picsum.photos/seed/petra/1600/900" width="1000" height="562"
               preserveAspectRatio="xMidYMid slice" mask="url(#brushMask1)"/>
      </svg>
      <figcaption><span>Jordan · 30.32° N</span><h2>Petra</h2></figcaption>
    </figure>
    <figure class="brush-dest">
      <svg viewBox="0 0 1000 562" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs><mask id="brushMask2"><g class="hairs" filter="url(#dryBrush)"></g></mask></defs>
        <image href="https://picsum.photos/seed/colosseum/1600/900" width="1000" height="562"
               preserveAspectRatio="xMidYMid slice" mask="url(#brushMask2)"/>
      </svg>
      <figcaption><span>Italy · 41.89° N</span><h2>Colosseum</h2></figcaption>
    </figure>
    <div class="brush-progress" aria-hidden="true"><i></i><i></i><i></i></div>
    <p class="brush-count" aria-hidden="true">01 / 03</p>
  </div>
</section>
```

```css
.brush-stage { background: #f3ead9; color: #241a10; font-family: "Mulish", "Inter", sans-serif; }
.brush-dest { margin: 0 0 48px; }                    /* static stacked series (default) */
.brush-dest svg { display: block; width: 100%; height: 70vh; }
.brush-dest figcaption { padding: 16px 6vw; }
.brush-dest figcaption span { letter-spacing: .16em; text-transform: uppercase; font-size: 12px; }
.brush-dest h2 { font-family: "Fraunces", Georgia, serif; font-weight: 560;
  font-size: clamp(44px, 8vw, 110px); line-height: .95; margin: .08em 0 0; }
.brush-progress, .brush-count { display: none; }

.brush-stage.enhanced { position: relative; height: 100dvh; overflow: hidden; }
.brush-stage.enhanced .brush-dest { position: absolute; inset: 0; margin: 0; }
.brush-stage.enhanced .brush-dest svg { height: 100%; }
.brush-stage.enhanced figcaption { position: absolute; left: 6vw; bottom: 8vh; padding: 0; color: #fdf6e9; }
.brush-stage.enhanced .brush-progress {
  display: flex; gap: 8px; position: absolute; left: 6vw; right: 6vw; bottom: 4vh;
}
.brush-progress i { flex: 1; height: 3px; background: rgba(253,246,233,.35); overflow: hidden; position: relative; }
.brush-progress i::after { content: ""; position: absolute; inset: 0; background: #c98a2d;
  transform: scaleX(var(--fill, 0)); transform-origin: left; }
.brush-stage.enhanced .brush-count { display: block; position: absolute; right: 6vw; top: 5vh;
  color: #fdf6e9; letter-spacing: .16em; font-size: 12px; }
```

```js
// Requires GSAP + ScrollTrigger. Static stacked series is the default;
// enhancement happens only when motion is allowed.
const stage = document.querySelector('.brush-stage');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

if (!reduced.matches && window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  stage.classList.add('enhanced');

  const W = 1000, H = 562, STROKES = 11, HAIRS = 12, LEAN = 0.4 * H; // tokens
  const SVGNS = 'http://www.w3.org/2000/svg';

  // Build one stroke bundle per incoming layer: hairs start a little
  // early/late at slightly different speeds, so the front is frayed.
  document.querySelectorAll('.hairs').forEach((group) => {
    for (let s = 0; s < STROKES; s++) {
      const cy = (s + 0.5) / STROKES * H;
      for (let h = 0; h < HAIRS; h++) {
        const off = (h - (HAIRS - 1) / 2) * (H / STROKES / HAIRS) * 1.15;
        const path = document.createElementNS(SVGNS, 'path');
        // Overshoot the frame by more than the 12px roughness on both ends
        path.setAttribute('d',
          'M ' + (-280) + ' ' + (cy + off + LEAN / 2) +
          ' Q ' + (W / 2) + ' ' + (cy + off) +
          ' ' + (W + 280) + ' ' + (cy + off - LEAN / 2));
        path.setAttribute('fill', 'none');
        path.setAttribute('stroke', '#fff');
        path.setAttribute('stroke-width', (H / STROKES / HAIRS) * 1.35);
        path.setAttribute('pathLength', '1');
        path.setAttribute('stroke-dasharray', '1 2'); // never 1 1 (undraw pitfall)
        path.setAttribute('stroke-dashoffset', '1');  // hidden until brushed
        path.dataset.jitter = (Math.random() * 0.08).toFixed(3);
        group.appendChild(path);
      }
    }
  });

  const dests = gsap.utils.toArray('.brush-dest');
  const captions = dests.map((d) => d.querySelector('figcaption'));
  const fills = gsap.utils.toArray('.brush-progress i');
  const count = document.querySelector('.brush-count');
  gsap.set(captions.slice(1), { autoAlpha: 0, y: 24 });

  const WIPE = 7, HOLD = 3; // 70% wipe / 30% hold per segment
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: '#brushPin', start: 'top top',
      end: '+=' + (dests.length - 1) * 120 + '%', // ~120vh per transition
      pin: true, scrub: 0.8,                        // hand-attached band 0.6–1
      onUpdate: (self) => {
        const pos = self.progress * dests.length;
        const idx = Math.min(dests.length - 1, Math.floor(pos));
        count.textContent = '0' + (idx + 1) + ' / 0' + dests.length;
        fills.forEach((seg, i) =>
          seg.style.setProperty('--fill', Math.max(0, Math.min(1, pos - i))));
      }
    }
  });

  tl.to({}, { duration: HOLD }); // first painting rests, caption readable
  dests.slice(1).forEach((dest, i) => {
    const hairs = dest.querySelectorAll('.hairs path');
    const at = tl.duration();
    hairs.forEach((path) => {
      tl.to(path, { strokeDashoffset: 0, duration: WIPE },
            at + parseFloat(path.dataset.jitter) * WIPE);
    });
    // Caption out in first 15% of the wipe, in over the last 25% — no crossfade
    tl.to(captions[i], { autoAlpha: 0, y: -18, duration: WIPE * 0.15 }, at);
    tl.to(captions[i + 1], { autoAlpha: 1, y: 0, duration: WIPE * 0.25 },
          at + WIPE * 0.75);
    tl.to({}, { duration: HOLD }); // finished painting rests
  });
}
```

Notes on the recipe:

- **Spatters:** add a few small white circles in each mask just ahead of the front, revealed with the hairs — Animorio's edge detail. Keep them inside the same filtered group.
- **Ink-bleed variant (Heron):** one curved mask path, control point overshooting the frame (corners finish last), scrub its `d`, Heron filter constants. Heavier per frame; choose on purpose.
- **Texture variant:** brush-edge alpha texture as `mask-image` (`mask-size: 300% 100%`, scrub `mask-position`, `-webkit-` prefix included) — the low-end-device route.
- **Sprite route is timed-only:** 25–40 baked frames stepped with `steps(frames−1)` over 0.8–2s. Under slow scrub it is visibly steppy and reversing looks like rewinding film. Do not scrub a sprite.
- **Lenis:** drive it through `gsap.ticker` (one clock, Heron). Only then consider scrub above 1.
- **Resize:** refresh ScrollTrigger on resize; viewBox + `slice` keeps geometry resolution-independent.

## Mobile / touch replacement

- Scroll-scrub works unchanged on touch — no hover dependency; that is this effect's structural advantage over hover reveals.
- Portrait phones: reduce lean (corners finish very late on tall frames), pin ~90–110vh per transition, portrait-cropped assets — `slice` centre-crops, so check focal points survive.
- Same stroke counts on phones, geometry rebuilt on resize; caption width capped clear of the progress bar.

## Accessibility

- `prefers-reduced-motion: reduce` = **no pin, no scrub, no brush**: destinations become the static stacked series (image + caption per section), exactly the default state above. A short opacity fade between stacked sections is the maximum tolerated. Content parity is total.
- No-JS is the same stacked layout; masked/hidden states are added by JS only, never baked into markup.
- Captions are DOM text — readable, selectable, announced in order. Progress/counter are `aria-hidden` with a textual twin in captions.
- The pin must release into real content; never trap the only CTA inside the stage. Scroll hint on the first painting only, and it must not be the only sign the page continues.

## Performance

- The filter is the expensive part: turbulence + displacement over a full-viewport mask repaints every scrub frame — heaviest in this pack's mask family. Filter the mask group only, octaves ≤3–4, animate only the active layer, completed layers `visibility: hidden`.
- Low-end devices: switch to the texture `mask-image` route (repaint bounded by the stage, no live turbulence). Animating `mask-position` is acceptable for one pinned stage, not for a grid.
- Images dominate bytes: AVIF/WebP per viewport class, preload next destination before its segment, decode async. A front revealing an undecoded image is the worst failure.
- Fallback ladder: reduced-motion/no-JS → stacked static; no mask/filter support → geometric clip wipe or plain stacked; weak GPU → texture route. Every fallback keeps all destinations and captions.

## Do / Don't

- ✅ Do keep 3–5 destinations, ~70% wipe / ~30% hold, one consistent diagonal, front travelling with scroll.
- ✅ Do overshoot strokes past the frame by more than the roughness, and use dasharray `1 2`.
- ✅ Do swap captions against the brush front (out 15%, in last 25%) and show segment progress + `01 / 03`.
- ✅ Do preload the next painting and release the pin into a payoff section.
- ❌ Don't crossfade paintings or captions — opaque through the mask, opaque beneath, always.
- ❌ Don't scrub a baked sprite, exceed 5 destinations, or trap essential content in the pin.
- ❌ Don't put the destination name inside the mask, alternate stroke direction per painting, or run scrub 2+ without Lenis.
- ❌ Don't bake hidden states into markup — static stacked is the default, JS enhances.

## Combination notes

- Pairs well with: quiet editorial type before/after the pin (Scroll Text Reveal), Mask Reveal grids after the payoff, a Magnetic Button booking CTA once the pin releases.
- Clashes with: Colour Flood Transition in the same flow (two paint metaphors), Endless Panels / Hyperspace Tunnel (two pinned fly-through chapters), Layered Image Reveal immediately before it (two scroll-into-image heroes).
- Page budget: the pinned series is the page's one heavy scroll chapter and one of its max two pins. Hero and footer stay comparatively quiet.

## What changed from the original reel claim

The reel ("Kite & Compass") shows travel paintings brushed over on scroll; the demo is not linked, so its internals are unverified and nothing here invents them. Research split the claim into three real construction routes — dry-brush hair mask (Animorio, click-triggered; scrubbing dashoffset is a labelled synthesis), ink-bleed displaced edge (Heron, scroll-driven), and baked sprite (CodyHouse, timed-only) — and this skill builds the first on the Watanabe pinned-series chassis. Corrections baked in: **no crossfade anywhere** (explicitly rejected by the strongest reference), ~70% wipe / ~30% hold segment budgeting with caption timing against the front *(synthesis)*, scrub 0.6–1 for hand attachment rather than the references' 2.0–2.5 trailing *(synthesis)*, 3–5 destination cap, and static stacked sections as the reduced-motion/no-JS default. Full evidence in the pack's research file `10-brushstroke-transition.md`.
