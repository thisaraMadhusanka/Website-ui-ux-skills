---
name: layered-image-reveal
description: "Build a layered image reveal \u2014 a pinned, scroll-scrubbed hero where scrolling opens up inside one image: duplicate subject-masked layers scale up at staggered rates with blur resolving, small images fly past the camera, and the headline splits around the opening. Use for a hero-to-content transition or chapter opener on narrative, portfolio and campaign pages. Heavy pinned effect \u2014 one per page, pin distance capped, never under reduced motion."
---

# Layered Image Reveal

Scrolling becomes travelling forward: the page pins on one strong image and, as the user scrolls, the image opens into its own depth — copies of the subject at six different scales rush up to full size, blur resolving layer by layer, while small satellite images fly past the camera and the headline splits in two around the opening. There is no true 3D here: identical image content at differential scales plus a subject-shaped mask is enough for the brain to read one photograph with internal depth.

This skill is one effect only. For a full page, combine it with at most 3–4 other effects from the packs (one hero effect maximum) — and this effect, when used, is almost always that hero effect.

## When to use

- A narrative threshold: hero → manifesto, or a chapter break where the page should "enter" an image before the story continues.
- Portfolio and campaign heroes built around a single strong photograph with a clear, maskable subject.
- Any page where one image deserves a full scroll-act of its own rather than a fade-in.

## When NOT to use

- Mid-list or inside content flow — it is a threshold moment, not a section decoration.
- Images with no clear subject to mask: the layered variant collapses into a plain zoom without the silhouette.
- More than one pinned reveal on a page, or a pin longer than ~140–200% of viewport height — a finished frame held while the user keeps scrolling reads as a stuck page.
- Touch-first pages where a long pin would feel like scroll hijacking — shorten the pin or use the static fallback.
- Users who prefer reduced motion: no pin, no scrub-zoom (see Accessibility).

## Reference examples (researched 2026-12-10)

> ⚠️ Honesty note: this effect comes from Charles Liu's reel "10 website effects that hit different", whose demo-site links were lead-gen (comment "STANDOUT") — **the reel's original demo site is UNIDENTIFIED**. Every reference below is an **equivalent** found by web research — a real site or demo doing the same mechanic — not the reel's site.

- **Codrops — Building a Layered Zoom Scroll Effect** (rebuild of the real Telescope site by Louis Paquet, Kim Levan, Adrien Vanderpotte, Koki-Kiko) — the closest equivalent, opened and read in full including all code: article https://tympanus.net/codrops/2025/10/29/building-a-layered-zoom-scroll-effect-with-gsap-scrollsmoother-and-scrolltrigger/ · original site https://telescope.fyi
- **WebDevPuneet — Scroll Image Mask** (the aperture variant: clip-path window opening with a counter-zoom) — opened in full: https://webdevpuneet.com/ui-snippets/scroll-image-mask/
- **WebDevPuneet — Scroll Zoom Image Stack** (the descend-through-stacked-layers variant) — read via search-result page text: https://webdevpuneet.com/website-section-templates/scroll-zoom/

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Engine | **GSAP ScrollTrigger, `scrub: true`, `pin: true`** | Everything is a function of scroll progress — no time-based playback. ScrollSmoother (`smooth: 1.5`, `normalizeScroll: true`) is optional inertia, not a requirement. |
| Pin distance | **`end: "+=140%"`** (aperture reference) up to the section height (layered reference) | Release the pin the moment the reveal completes. Mobile: keep to ~100–140%. |
| Shared progress variable | **`--progress` (0→1), eased `power1.inOut`** | One variable drives the main scale AND the headline split, so type and image can never desync. |
| Layer scales | **1, 0.85, 0.6, 0.45, 0.3, 0.15 → all to 1** | Six subject-masked duplicates of the main image, animating at timeline position 0.4, stagger `amount: 0.2, from: "end"`. |
| Layer blur | **`blur(2px)` → 0** at timeline position 0.6 | Differential blur resolution sells the focal plane moving. Keep blur ≤2px — it is paint-heavy. |
| Flying field | **~10 small images, `z: 0 → 100vh`** under `perspective: 100vh` | `duration: 1`, `power1.inOut`, stagger `amount: 0.2, from: "center"`. ~10vw wide; **20vw under 768px**. |
| Headline split | **∓66vw** via the shared `--progress` | Two headline halves translate apart around the opening image. Set type before the pin, or refresh after fonts load. |
| Aperture variant | **`clip-path: inset(42% 38%) → inset(0%)`**, media counter-zooms **1.3 → 1**, `ease: "none"`, caption in at 0.3 | When the window grows the media must shrink — zoom both the same way and it reads as a crop stretch, not an opening. |
| Stack variant | Start size = 100 − zoomIntensity (**5–100%**); **60–200%** of viewport scroll per image | Each next image starts as a small rounded card on the previous and zooms to fill the stage. |
| Layer alignment | Mask at **`50% 50% / cover`**, layers pixel-aligned with the back image | Any misalignment between duplicates halos at the subject's edge. |
| Image size | **~1600–2000px wide**, one file reused by all layers | The browser caches the file once; the layers are GPU textures. |

## Build recipe

One pinned stage: a back image, six masked front layers of the same image, a field of small flying images, and a split headline — all driven by one scrubbed timeline and one `--progress` variable. Start states are set by JS only, so the no-JS page shows the composed final image.

```html
<section class="lir-stage">
  <img class="lir-back" src="https://picsum.photos/seed/layered-hero/1800/1200" alt="Mountain lake at dawn">
  <!-- Front layers: same image, masked to the subject. In production replace the
       gradient mask in the CSS with your subject-silhouette PNG (see notes). -->
  <img class="lir-layer" src="https://picsum.photos/seed/layered-hero/1800/1200" alt="" aria-hidden="true">
  <img class="lir-layer" src="https://picsum.photos/seed/layered-hero/1800/1200" alt="" aria-hidden="true">
  <img class="lir-layer" src="https://picsum.photos/seed/layered-hero/1800/1200" alt="" aria-hidden="true">
  <img class="lir-layer" src="https://picsum.photos/seed/layered-hero/1800/1200" alt="" aria-hidden="true">
  <img class="lir-layer" src="https://picsum.photos/seed/layered-hero/1800/1200" alt="" aria-hidden="true">
  <img class="lir-layer" src="https://picsum.photos/seed/layered-hero/1800/1200" alt="" aria-hidden="true">
  <div class="lir-chips" aria-hidden="true">
    <img src="https://picsum.photos/seed/layered-a/300/200" alt="">
    <img src="https://picsum.photos/seed/layered-b/300/200" alt="">
    <img src="https://picsum.photos/seed/layered-c/300/200" alt="">
    <img src="https://picsum.photos/seed/layered-d/300/200" alt="">
  </div>
  <h1 class="lir-title"><span class="lir-half lir-left">Into the</span> <span class="lir-half lir-right">quiet lake</span></h1>
  <p class="lir-caption">Chapter one — the crossing</p>
</section>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/ScrollTrigger.min.js"></script>
```

```css
.lir-stage { position: relative; height: 100vh; overflow: hidden; --progress: 0; background: #0a0a0a; }
.lir-back, .lir-layer { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.lir-layer {
  /* DEMO mask — replace with a subject silhouette: url("subject-mask.png") */
  -webkit-mask-image: radial-gradient(ellipse 55% 65% at 50% 45%, #000 60%, transparent 72%);
          mask-image: radial-gradient(ellipse 55% 65% at 50% 45%, #000 60%, transparent 72%);
  -webkit-mask-size: cover; mask-size: cover; -webkit-mask-position: 50% 50%; mask-position: 50% 50%;
  will-change: transform, filter;
}
.lir-chips { position: absolute; inset: 0; perspective: 100vh; pointer-events: none; }
.lir-chips img { position: absolute; width: 10vw; border-radius: 8px; }
.lir-chips img:nth-child(1) { top: 12%; left: 8%; }
.lir-chips img:nth-child(2) { top: 20%; right: 10%; }
.lir-chips img:nth-child(3) { bottom: 16%; left: 14%; }
.lir-chips img:nth-child(4) { bottom: 24%; right: 16%; }
@media (max-width: 768px) { .lir-chips img { width: 20vw; } }
.lir-title {
  position: absolute; inset: auto 0 18% 0; text-align: center; color: #f4f2ed;
  font: 600 clamp(40px, 7vw, 96px)/1.05 "Space Grotesk", sans-serif; pointer-events: none;
}
.lir-half { display: inline-block; will-change: transform; }
.lir-left  { transform: translateX(calc(var(--progress) * -66vw)); }
.lir-right { transform: translateX(calc(var(--progress) *  66vw)); }
.lir-caption {
  position: absolute; left: 50%; bottom: 8%; transform: translateX(-50%);
  color: #f4f2ed; font: 500 14px/1.4 "Inter", sans-serif; letter-spacing: .08em; text-transform: uppercase;
  text-shadow: 0 1px 12px rgba(0,0,0,.55); /* contrast must hold at every aperture size */
}
```

```js
const reducedLir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const stage = document.querySelector('.lir-stage');

if (stage && window.gsap && window.ScrollTrigger && !reducedLir) {
  gsap.registerPlugin(ScrollTrigger);
  const proxy = { v: 0 };
  const layerScales = [1, 0.85, 0.6, 0.45, 0.3, 0.15]; // back -> front, all resolve to 1

  const tl = gsap.timeline({
    scrollTrigger: { trigger: stage, start: 'top top', end: '+=140%', scrub: true, pin: true }
  });

  // One eased progress variable drives headline split + caption, so nothing desyncs.
  tl.to(proxy, {
    v: 1, ease: 'power1.inOut', duration: 1,
    onUpdate: () => stage.style.setProperty('--progress', proxy.v.toFixed(4))
  }, 0);

  // Small images fly past the camera along Z.
  tl.fromTo('.lir-chips img', { z: 0 }, {
    z: () => window.innerHeight, ease: 'power1.inOut', duration: 1,
    stagger: { amount: 0.2, from: 'center' }
  }, 0);

  // Masked front layers rush up to full scale; blur resolves last, from the front.
  tl.fromTo('.lir-layer',
    { scale: (i) => layerScales[i] || 1, filter: 'blur(2px)' },
    { scale: 1, filter: 'blur(0px)', ease: 'power1.inOut', duration: 0.6,
      stagger: { amount: 0.2, from: 'end' } }, 0.4);

  // Caption is a label, not a title — it arrives late and small.
  tl.fromTo('.lir-caption', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.2 }, 0.7);

  // Type must be final before positions are measured.
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
}
```

The aperture variant — one image, a clip-path window, no mask asset needed. Swap the stage markup for a single `.lir-media` wrapper and replace the timeline above with:

```js
const media = document.querySelector('.lir-media');
if (media && window.gsap && window.ScrollTrigger && !reducedLir) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.timeline({
    scrollTrigger: { trigger: media, start: 'top top', end: '+=140%', scrub: true, pin: true }
  })
    .to(media, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none' }, 0)          // window opens
    .to(media.querySelector('img'), { scale: 1, ease: 'none' }, 0)           // media counter-zooms 1.3 -> 1
    .fromTo('.lir-caption', { opacity: 0 }, { opacity: 1, duration: 0.2 }, 0.3);
}
```

with `.lir-media { clip-path: inset(42% 38%); }` and `.lir-media img { transform: scale(1.3); }` as the CSS start states (set the img scale in JS instead if you need the no-JS page to show the plain image).

Notes on the recipe:

- **The mask is the production bottleneck, not the code.** The layered variant needs one clean subject-silhouette PNG (alpha mask) per hero image. Budget asset time for it; the demo gradient mask above only demonstrates the motion.
- **Fully reversible:** scrub means scroll-up closes the layers frame-for-frame. Never replace scrub with a play-once trigger — the 1:1 scroll coupling is the effect.
- **ScrollSmoother is optional.** The Telescope rebuild uses it for inertia (`smooth: 1.5` + `normalizeScroll: true`); plain ScrollTrigger scrub already gives the mechanic. If you add ScrollSmoother, audit fixed-position children and anchor jumps — the page scrolls inside a transformed container.
- **Start states in JS only.** Front layers sit at scale 1 / no blur in CSS; the timeline's `fromTo` sets the small/blurred states. With JS off the visitor sees the composed final image.

## Mobile / touch replacement

- Pins and scrub work on touch scroll, but keep the pin short on mobile (~100–140% of viewport) — long pins on phones feel like hijacking.
- Double the flying images' relative width under 768px (10vw → 20vw) so the field doesn't empty out on a narrow screen.
- Test on a real device: mobile scroll behaviour around pins is exactly what ScrollSmoother's `normalizeScroll` exists to smooth over.
- If the pin misbehaves on the target devices, fall back to the static hero (below) rather than shipping a janky scrub.

## Accessibility

- `prefers-reduced-motion: reduce` = **no pin and no scrub-zoom.** Show the image fully open (its final state) as a static hero, headline in its end position. The recipe's gate does exactly this: without the timeline, CSS alone presents the composed image.
- DOM order must already read correctly with no JS — headline, image, caption in sensible source order; the flying chips and duplicate layers are `aria-hidden` decoration with empty alt.
- Keep a darkening overlay or text shadow under captions: contrast must hold at *every* aperture size, not just fully open.
- Never trap keyboard focus inside the pinned stage; the pin is a scroll effect, not a modal.

## Performance

- Cheap for what it looks like: transforms (scale / translateZ) plus one CSS-variable write per scroll frame. `clip-path: inset()` is GPU-composited and does not reflow — that is why it beats animating width/height.
- The expensive part is `filter: blur` on six full-screen layers — keep it ≤2px and only during the pin, as the tokens specify.
- One image file, decoded once and cached, reused by all layers (~1600–2000px wide is enough). Do not ship a 4000px source "for quality" — seven GPU textures of it will punish mobile.
- `will-change` only on the layers that actually animate.

## Do / Don't

- ✅ Do spend the asset time on one strong image and a clean subject mask — the effect is the asset.
- ✅ Do drive headline and image from the same `--progress` variable.
- ✅ Do release the pin the moment the reveal completes.
- ✅ Do set start states in JS so the no-JS page is the finished composition.
- ❌ Don't zoom the window and the media the same way in the aperture variant — counter-zoom (1.3 → 1) or it reads as a crop stretch.
- ❌ Don't pin more than one reveal per page, or stretch the pin to multi-screen lengths on mobile.
- ❌ Don't let layers drift out of pixel alignment with the back image — edges halo immediately.
- ❌ Don't put essential copy inside the image; the caption is a label, the headline lives in the DOM.

## Combination notes

- Pairs well with: Scroll Text Reveal (pack #1) as the manifesto this hero opens into, Magnetic Button (pack #1) as the single CTA after the reveal, Mask Reveal (this pack) reused at card scale below, Curved Wipe (pack #1) as the page transition into the pinned scene.
- Clashes with: Image Sequence on Scroll (pack #1) and Scroll-Driven 3D Particles (this pack) — two heavy pinned scroll acts competing; Endless Panels (this pack) — a second "travelling forward" space on one page is one too many; Pinning (pack #1) used again nearby — count this against the page's 2-pin budget.
- Page budget: this **is** the hero effect. Everything after it should be quieter than it is.

## What changed from the reel's description

The reel says only "scrolling opens up inside an image" — no site, no parameters, and the original demo could not be identified or verified (its links were lead-gen). What research established: the mechanic is a family with three production variants (masked-layer zoom, clip-path aperture, zoom stack), all built on one pinned scrubbed ScrollTrigger timeline; the depth is differential scale + subject mask, not real 3D; the aperture variant needs a counter-zoom the reel never mentions; and the pin must be short (≈140%) and fully reversible. The Telescope rebuild's numbers (six layer scales, 2px blur resolve, ∓66vw headline split, `perspective: 100vh` fly-past) are the researched tokens this skill is built on — none of them came from the reel itself.
