---
name: displacement-hover
description: "Build a displacement hover \u2014 an SVG feTurbulence/feDisplacementMap filter warps a photo's surface while its title/card is hovered or focused, tweening scale 0\u219230\u201380\u21920 over ~0.7s power2 with reverse on leave (or pulse-and-settle while hovered); image oversized 1.1\u20131.2\u00d7 in a clipped frame, filter region expanded, one animating filter at a time. Supporting repeatable treatment, no WebGL; warped text is never the content; reduced motion = clean photo, instant state."
---

# Displacement Hover

A photo carries an SVG filter: `feTurbulence` generates a Perlin noise
field, `feDisplacementMap` shifts each pixel by `scale × (channel − 0.5)`.
At rest displacement is neutral and the photo is clean. Hovering the photo —
or an associated text row/title beside it — tweens one filter attribute so
the image liquifies, then settles back. No canvas, no WebGL: the browser's
filter pipeline does the work, which is both the appeal (tiny code, real
DOM/SVG) and the cost (CPU-ish rendering, engine variance). A supporting
treatment, repeatable across a list/grid; combine with at most 3–4 other
effects per page, and only one filter animates at a time.

Two strategies:

1. **Animate `scale`** (noise fixed): 0 → peak → 0. Cheaper — noise reused.
   The default.
2. **Animate `baseFrequency`** (scale fixed large): 0.09 → 0. Fine grain
   resolves into the picture. Noise regenerates every frame — prettier
   resolve, higher cost. One-shot moments only.

## When to use

- Editorial title lists where the photo melts while its title is hovered —
  distortion as the hover reward instead of, or alongside, a preview swap.
- Product/portfolio cards wanting a tactile liquid hover without WebGL.
- A single anchored photo beside text; works with no list at all.

## When NOT to use

- Preview follows cursor / filmstrip swaps photo — hover-image-reveal
  (Mode A/B). They compose: Mode B window + displacement pulse.
- Rings spreading from a click on a hero photo — ripple-distortion (WebGL).
- Whole hero stirred like liquid — fluid-sim.
- Full-screen filtered images, especially on mobile; many cards animating
  at once.
- Warping text. Filter the photo, keep type clean — warped text is
  illegible text.

## Reference examples

- Akshay Pachouri — Quivering Thumbnail Cards: inline SVG `<image>` + filter
  per card, GSAP tweens one attribute via plain object + `setAttribute`,
  0.7s `power2`, enter `restart()` / leave `reverse()`; scale 0→150 and
  baseFrequency 0.09→0 strategies, performance + a11y notes.
  https://www.akshaypachouri.com/lab/quivering-thumbnail-cards/ — *opened in
  full.*
- Codrops — Superhero Animation Effect with SVG Filters: displacement
  `scale="50"`, warns animated SVG filters run better in Chrome, consider
  WebGL if performance matters.
  https://tympanus.net/codrops/2021/08/09/superhero-animation-effect-with-svg-filters/
  — *snippet-level.*
- MDN — `<feTurbulence>` / `baseFrequency`: canonical `baseFrequency="0.05"
  numOctaves="2"`, `scale="50"`, channels R/G.
  https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/feTurbulence
  — *snippet-level.*
- dev.to — Distort HTML with feDisplacementMap: `scale × (channel − 0.5)`,
  frequency = blob size, scale = travel.
  https://dev.to/railsdesigner/distort-html-with-svgs-fedisplacementmap-5h7b
  — *snippet-level.*

Den Kravchu / GetLayers internals are never claimed; numbers come from the
equivalents above or are labelled synthesis.

## Design tokens

| Token | Value |
|---|---|
| Filter | `feTurbulence` → `feDisplacementMap in="SourceGraphic" in2=noise` |
| baseFrequency liquid | 0.008–0.02 (anisotropic `0.01 0.04`-class for streaks) |
| baseFrequency wobble | 0.02–0.05 (0.05 canonical) |
| baseFrequency grain resolve | 0.09 → 0 animated, scale fixed large |
| numOctaves | 1–2 default; up to 5 deliberate busy texture |
| type | `fractalNoise` soft cloudy; `turbulence` sharper ridges |
| scale peak, photo by text | 30–80 (±15–40px travel); 50 canonical |
| scale peak, thumbnail melt | up to 150; >100 is glitch register |
| Channels | R/G default; R/B variant |
| Timeline | ~0.7s `power2`, enter restart / leave reverse |
| Pulse variant | up 0.25–0.4s, settle 0.5–0.8s to clean while hovered (synthesis) |
| Bleed | inner image scale 1.1–1.2 in clipped frame; filter region −20%…140% |
| Driving | tween plain object, `setAttribute` in onUpdate (not CSS) |

Frequency chooses the material: low = broad liquid waves, mid = organic
wobble, high = grain/shatter. Anisotropic pairs (`0.07 0.01`) stretch warp
into streaks. The settle is the craft: a warp that stays warped reads as a
broken image; disturb → settle reads premium.

## Build recipe

Complete working example: title rows warp one anchored photo (scale
strategy, pulse-and-settle), focus parity included. Vanilla rAF tween —
GSAP equivalent is the same object + `setAttribute` in `onUpdate`.

```html
<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Displacement Hover</title>
<style>
  *{margin:0;box-sizing:border-box}
  body{font-family:system-ui,sans-serif;background:#101014;color:#f2f2f5;
       display:grid;grid-template-columns:1fr 1fr;gap:40px;align-items:center;
       min-height:100svh;padding:40px}
  .rows{display:grid;gap:8px}
  .rows a{color:inherit;text-decoration:none;font-size:clamp(28px,4vw,52px);
          font-weight:700;opacity:.3;transition:opacity .3s,transform .3s}
  .rows a:hover,.rows a:focus-visible{opacity:1;transform:translateX(10px)}
  .frame{aspect-ratio:4/5;overflow:hidden;border-radius:16px}
  .frame svg{width:100%;height:100%;display:block}
  @media (max-width:700px){body{grid-template-columns:1fr}}
</style></head>
<body>
  <nav class="rows" id="rows">
    <a href="#" data-seed="harbour">Harbour Light</a>
    <a href="#" data-seed="dunes">Dune Study</a>
    <a href="#" data-seed="metro">Metro Rain</a>
  </nav>
  <div class="frame">
    <svg viewBox="0 0 800 1000" role="img" aria-label="Project photo">
      <defs>
        <filter id="warp" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.03"
                        numOctaves="2" seed="7" result="noise"/>
          <feDisplacementMap id="disp" in="SourceGraphic" in2="noise"
                             scale="0" xChannelSelector="R" yChannelSelector="G"/>
        </filter>
      </defs>
      <!-- oversized 1.15x inside the clipped frame = bleed for pulled pixels -->
      <image id="photo" href="https://picsum.photos/seed/harbour/920/1150"
             x="-60" y="-75" width="920" height="1150"
             preserveAspectRatio="xMidYMid slice" filter="url(#warp)"/>
    </svg>
  </div>
<script>
const disp = document.getElementById('disp');
const photo = document.getElementById('photo');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const PEAK = 55;                       // tasteful band 30–80
let raf = null, current = 0;

function tweenScale(to, dur, done) {
  cancelAnimationFrame(raf);
  const from = current, t0 = performance.now();
  const step = now => {
    const t = Math.min(1, (now - t0) / dur);
    const e = 1 - Math.pow(1 - t, 2);              // power2.out-ish
    current = from + (to - from) * e;
    disp.setAttribute('scale', current.toFixed(2));
    if (t < 1) raf = requestAnimationFrame(step);
    else if (done) done();
  };
  raf = requestAnimationFrame(step);
}
function pulse() {                     // disturb, then settle while hovered
  if (reduced.matches) return;
  tweenScale(PEAK, 320, () => tweenScale(0, 650));
}
function settle() { if (!reduced.matches) tweenScale(0, 450); }

document.querySelectorAll('#rows a').forEach(a => {
  const activate = () => {
    photo.setAttribute('href', `https://picsum.photos/seed/${a.dataset.seed}/920/1150`);
    pulse();
  };
  a.addEventListener('pointerenter', activate);
  a.addEventListener('focus', activate);       // keyboard parity
  a.addEventListener('pointerleave', settle);
  a.addEventListener('blur', settle);
  a.addEventListener('click', e => e.preventDefault()); // demo only
});
</script>
</body></html>
```

Grain-resolve variant: fix `scale="250"`, tween the turbulence
`baseFrequency` attribute 0.09 → 0 over 0.7s (write `0` once more on
complete so neutral is truly neutral). Per-card grids: generate a unique
filter ID per card in code; only the hovered card's filter animates.

## Mobile / touch replacement

No hover: fire the pulse on tap (≤0.7s, never delay the destination) or
once when the card scrolls into view at half peak. Mobile tier: scale
strategy only (noise reuse), numOctaves ≤2, smaller filtered area, or skip
the filter and keep a scale/opacity echo. Never full-screen filtered images
on mobile. Test Safari early — slower at many octaves.

## Accessibility

- `prefers-reduced-motion`: no warp; photo swaps instantly, caption shows.
  Rest state is already the clean photo, so parity is free.
- Photo has a text alternative (`role="img"` + `aria-label`, or SVG
  `<title>`); caption/title readable without animation, never filtered.
- Focus/blur fire the same state as hover; link works with effect removed.
- Grain variant flickers briefly: one-shot per hover, never looping.

## Performance

- Filters re-render per frame while attributes change; turbulence is
  per-pixel over the filter region. One animating filter, anchored-photo
  area, ≤0.7s per pulse.
- Animate `scale` over `baseFrequency` for large images; fewer octaves =
  faster.
- Inline SVG `<image>` has no `object-fit` — `preserveAspectRatio` crops.
- Engine variance: Chrome leads; Firefox transform+filter quirks; Safari
  slower at high octaves. If the filter dominates profiling, the GPU route
  is a displacement shader — ripple-distortion territory, a different skill.
- `filter:none` at rest where possible so idle cards cost nothing.

## Do / Don't

- Do oversize the image 1.1–1.2× and expand the filter region — clipping
  fringes are the classic bug.
- Do settle back to clean; peak early, relax while still hovered or on leave.
- Do reverse the same timeline on leave; mid-flight reversal never jumps.
- Don't exceed scale ~80 beside text unless glitch is the brief.
- Don't animate many filters at once or filter full-screen media.
- Don't put type inside the filtered element.

## Combination notes

Router rules:
- *Preview follows cursor / filmstrip swaps photo* → hover-image-reveal
  (Mode A/B). *Photo surface melts while hovering title/card* →
  displacement-hover. They compose: Mode B window + displacement pulse.
- *Rings spread from a click on a hero photo* → ripple-distortion (WebGL).
- *Whole hero stirred like liquid* → fluid-sim. *Card/photo wobbles on
  hover, no WebGL* → displacement-hover.

Supporting budget: repeatable across a grid/list, does not spend the hero
effect slot, but two pointer-chasers still never share a viewport.

## What changed from the reel claim

The reel briefs an SVG filter warping a photo while hovering text; no
internals claimed. Peak scale band 30–80 and pulse timings are synthesis
anchored on the canonical scale 50 and the opened reference's 0.7s timeline
/ 150 thumbnail peak.
