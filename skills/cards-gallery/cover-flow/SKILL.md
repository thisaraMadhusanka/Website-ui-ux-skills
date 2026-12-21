---
name: cover-flow
description: "Build a Cover Flow \u2014 a 3D carousel where the centre item faces the viewer flat and pops forward while neighbours angle away, overlap and recede, driven continuously by drag, wheel, keys or click. Use for browsing a visually recognisable collection (albums, products, testimonials, portfolio pieces) of about 5\u201315 items. Never for text-heavy cards or side-by-side comparison, and never autoplay it for reduced-motion users."
---

# Cover Flow

Cover Flow is the iTunes/Finder browsing gesture rebuilt for the web: a row of covers in 3D space where every item's transform is a continuous function of its signed distance from the centre. The centre cover faces you flat and pops toward you; its neighbours rotate away at up to ~45°, tuck *under* the centre cover, shrink step by step and recede into depth, with a soft reflection below. Flipping through the collection is the pleasure — only the centre item is ever fully legible, and its title and details live in one caption panel underneath.

This skill is one effect only. For a full page, combine it with at most 3–4 other effects from the pack (one hero effect maximum), and let the collection — not the chrome around it — carry the section.

## When to use

- Browsing a collection people recognise visually: album/music artwork, product ranges, book or film covers, testimonial faces, portfolio thumbnails.
- Roughly 5–15 items where flipping is enjoyable and only the selected item needs to be read in full.
- Square or near-square artwork (the classic form); wide rectangles work with the reduced angle in the tokens below.
- Sections where a dark stage is acceptable — the effect reads best on a near-black band with the reflection fading into it.

## When NOT to use

- Text-heavy cards, pricing tables, or anything the user must compare side-by-side — side items are angled, shaded slivers by design.
- Content where every item matters equally and must be scannable at once (use a grid, or FLIP Animation for a filterable one).
- Autoplay-driven hero carousels for reduced-motion users: never autoplay under `prefers-reduced-motion: reduce`.
- Light pages with no defined stage — without a dark band or shadow pool the tilted covers lose their edges.

## Reference examples (researched 2026-12-10)

- **Apple Cover Flow (origin, 2006–2018)** — conceived by Andrew Coulter Enright, built at Steel Skies, shipped in iTunes 7, iPhone and Finder; the canonical form: flat centre, angled neighbours, glossy reflection, metadata centred below: https://en.wikipedia.org/wiki/Cover_Flow
- **Addy Osmani — Cover Flow with Modern CSS** (pure-CSS recreation with scroll snap + scroll-driven animations, plus a Three.js variant; the keyframes analysed for the tokens below): https://addyosmani.com/blog/coverflow/
- **Galleo — What Is a Coverflow Carousel?** (history + live demo): https://galleo3d.com/what-is-a-coverflow-carousel/
- **RationalGo — Swiper Coverflow numbers analysis** (Swiper's defaults vs. the values that actually read as Cover Flow): https://rationalgo.ai/resources/app-builder/ui-and-motion/3d-coverflow-carousel-with-ai
- **WebDevPuneet — Swiper Coverflow 3D Product Carousel** (live snippet: click-to-centre, keyboard + forced-axis wheel, details panel on `slideChange`): https://webdevpuneet.com/ui-snippets/swiper-coverflow-3d-product-carousel/

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Container perspective | **1200px** (range ~1000–1200px) | On the *container*; the track needs `transform-style: preserve-3d`. |
| Centre item | rotateY **0°**, **translateZ +1em pop**, highest z-index | The centre pops *toward* the viewer — it is not merely un-rotated. z-index scales with proximity (1 far → 100 at centre), not one fixed value. |
| Side angle | **±45°** for square art; **35–40°** for wide rectangles | 45° exactly matches the pure-CSS reference keyframes. Swiper defaults to 50°, which reads as a fan of cards; expert tuning says 36–40° reads truer for wide covers. |
| Overlap (the missing ingredient) | Side covers **tuck under** the centre — Swiper `stretch: -55 to -80` | A flat `translateX -40px` gap produces a spaced fan, not Cover Flow. In the hand-rolled recipe: horizontal step ≈ 55–65% of cover width. |
| Depth per step | **200–260px** translateZ recession per offset step | Swiper's default depth 100 is too shallow to read as depth. |
| Scale falloff | **0.90–0.95 per step**, proportional to offset | Never one flat scale for all side items — falloff is per-step, and translateZ produces much of it optically. |
| Dimming | **Shadow overlay** proportional to offset (`slideShadows` model) | Never flat `opacity 0.6` — opacity lets the background bleed through and washes the art out. On very dark artwork, reduce or drop the overlay (it becomes a grey smear). |
| Transform model | **Continuous function of signed offset** from centre | No fixed centre/left/right classes, and **no stagger** — all items move as one rigid 3D system or the illusion breaks. |
| Settle duration | **300–800ms**, ease-out | Easing applies *only* to the snap/settle to the nearest centre. During drag the covers track the pointer/scroll 1:1 with no easing. |
| Reflection | Mirrored copy below, gradient fade | `-webkit-box-reflect: below 0.5em linear-gradient(transparent, rgba(0,0,0,.25))` (WebKit/Blink); flipped duplicate with gradient mask elsewhere. It doubles image paint cost — see Performance. |
| Visible items | **Centre + 2 per side legible** | The track may hold more items; beyond ±2 they are depth slivers. Design for 5 legible, not 5 total. |
| Caption | One centred metadata block below, updated on index change | Driven from the same data array as the slides so text and cover can never drift apart. No text on the tilted side items. |
| Stage | Near-black background band | Covers pop because the stage is dark and the reflection fades into black. |

## Build recipe

Hand-rolled, dependency-free: one float `progress` drives every transform continuously; drag, wheel, keys, buttons and click-a-neighbour all just move that float, and on release it settles to the nearest integer over 500ms. Artwork below is CSS gradient tiles — swap in real `<img>` covers (or Swiper, see notes) without changing the math.

```html
<section class="cf-stage" aria-roledescription="carousel" aria-label="Collection">
  <div class="cf-viewport">
    <div class="cf-track" id="cfTrack">
      <article class="cf-item" style="--g:linear-gradient(135deg,#d4ff3f,#4d7cff)"><span>01</span></article>
      <article class="cf-item" style="--g:linear-gradient(135deg,#ff4d00,#ffb84d)"><span>02</span></article>
      <article class="cf-item" style="--g:linear-gradient(135deg,#4d7cff,#111)"><span>03</span></article>
      <article class="cf-item" style="--g:linear-gradient(135deg,#f4f2ed,#8a877f)"><span>04</span></article>
      <article class="cf-item" style="--g:linear-gradient(135deg,#0c1e18,#e6ff55)"><span>05</span></article>
      <article class="cf-item" style="--g:linear-gradient(135deg,#7a1f3d,#ff4d00)"><span>06</span></article>
      <article class="cf-item" style="--g:linear-gradient(135deg,#222,#d4ff3f)"><span>07</span></article>
    </div>
  </div>
  <div class="cf-meta" aria-live="polite">
    <h3 id="cfTitle">Item title</h3>
    <p id="cfSub">Category · detail</p>
  </div>
  <div class="cf-nav">
    <button type="button" id="cfPrev" aria-label="Previous item">←</button>
    <button type="button" id="cfNext" aria-label="Next item">→</button>
  </div>
</section>
```

```css
.cf-stage { background:#0a0a0a; color:#f4f2ed; padding:64px 0 48px; text-align:center; overflow:hidden; }
.cf-viewport { perspective:1200px; }
.cf-track {
  position:relative; height:240px; transform-style:preserve-3d;
  display:flex; justify-content:center; align-items:center; cursor:grab; touch-action:pan-y;
}
.cf-track:active { cursor:grabbing; }
.cf-item {
  position:absolute; width:220px; height:220px; border-radius:8px; background:var(--g);
  display:flex; align-items:flex-end; padding:14px; font:600 14px/1 "Inter",sans-serif;
  -webkit-box-reflect: below 8px linear-gradient(transparent 62%, rgba(0,0,0,.25));
  will-change:transform;
}
.cf-item .shade { position:absolute; inset:0; border-radius:inherit; background:#000; opacity:0; pointer-events:none; }
.cf-meta { margin-top:56px; min-height:64px; }
.cf-meta h3 { margin:0 0 4px; font:600 22px/1.2 "Inter",sans-serif; }
.cf-meta p { margin:0; opacity:.65; font:400 14px/1.4 "Inter",sans-serif; }
.cf-nav button {
  background:none; border:1px solid rgba(244,242,237,.35); color:inherit; border-radius:999px;
  width:44px; height:44px; margin:12px 4px 0; cursor:pointer; font-size:16px;
}
.cf-nav button:focus-visible, .cf-stage:focus-visible { outline:2px solid #d4ff3f; outline-offset:3px; }
@media (max-width:640px){ .cf-item{ width:150px; height:150px; } .cf-track{ height:170px; } }
```

```js
const track = document.getElementById('cfTrack');
const items = [...track.children];
const DATA = [ // same array drives covers + caption, so they can never drift apart
  ['Item title', 'Category · detail'], ['Second title', 'Category · detail'],
  ['Third title', 'Category · detail'], ['Fourth title', 'Category · detail'],
  ['Fifth title', 'Category · detail'], ['Sixth title', 'Category · detail'],
  ['Seventh title', 'Category · detail']
];
const title = document.getElementById('cfTitle'), sub = document.getElementById('cfSub');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const N = items.length;
let progress = 0, target = 0, raf = 0, lastIndex = -1;

items.forEach((el) => { // shadow overlay per item (dimming without opacity bleed)
  const s = document.createElement('i'); s.className = 'shade'; el.appendChild(s); el._shade = s;
});

function render() {
  const w = items[0].offsetWidth;
  const stepX = reduced ? w + 16 : w * 0.6;         // reduced: plain row, no overlap
  items.forEach((el, i) => {
    const o = i - progress;                          // signed offset from centre
    const a = Math.abs(o);
    if (reduced) {
      el.style.transform = `translateX(${o * stepX}px)`;
      el.style.zIndex = 1; el._shade.style.opacity = 0;
      return;
    }
    const clamped = Math.min(a, 1);
    const angle = -Math.sign(o) * clamped * 45;      // ±45deg, easing to 0 at centre
    const z = -Math.min(a, 3) * 230 + (1 - clamped) * 16; // 230px depth/step + centre pop (1em)
    const scale = Math.pow(0.93, a);                 // 0.90–0.95 falloff per step
    el.style.transform =
      `translateX(${o * stepX}px) translateZ(${z}px) rotateY(${angle}deg) scale(${scale})`;
    el.style.zIndex = String(100 - Math.round(a * 10)); // z scales with proximity
    el._shade.style.opacity = String(Math.min(a * 0.32, 0.65)); // shadow overlay
  });
  const idx = Math.round(progress);
  if (idx !== lastIndex && idx >= 0 && idx < N) {
    lastIndex = idx;
    title.textContent = DATA[idx][0]; sub.textContent = DATA[idx][1];
  }
}
function settle() { // snap to nearest centre, 500ms ease-out (within the 300–800ms band)
  cancelAnimationFrame(raf);
  const from = progress, to = Math.max(0, Math.min(N - 1, Math.round(target)));
  target = to;
  if (reduced) { progress = to; render(); return; }
  const t0 = performance.now();
  const tick = () => {
    const k = Math.min(1, (performance.now() - t0) / 500), e = 1 - Math.pow(1 - k, 3);
    progress = from + (to - from) * e; render();
    if (k < 1) raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
}
function go(n) { target = Math.max(0, Math.min(N - 1, n)); settle(); }

document.getElementById('cfPrev').addEventListener('click', () => go(Math.round(target) - 1));
document.getElementById('cfNext').addEventListener('click', () => go(Math.round(target) + 1));
items.forEach((el, i) => el.addEventListener('click', () => go(i))); // click-a-neighbour centres it

let dragX = null, dragP = 0;
track.addEventListener('pointerdown', (e) => { dragX = e.clientX; dragP = target; cancelAnimationFrame(raf); });
window.addEventListener('pointermove', (e) => {
  if (dragX === null) return;
  const w = items[0].offsetWidth;
  progress = target = Math.max(-0.4, Math.min(N - 0.6, dragP - (e.clientX - dragX) / (w * 0.6)));
  render(); // during drag: 1:1 tracking, NO easing
});
window.addEventListener('pointerup', () => { if (dragX !== null) { dragX = null; settle(); } });

track.closest('.cf-stage').tabIndex = 0;
track.closest('.cf-stage').addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') go(Math.round(target) + 1);
  if (e.key === 'ArrowLeft') go(Math.round(target) - 1);
});
track.closest('.cf-stage').addEventListener('wheel', (e) => {
  if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; // forceToAxis: ignore vertical-dominant scroll
  e.preventDefault(); go(Math.round(target) + Math.sign(e.deltaX));
}, { passive: false });

render();
```

Notes on the recipe:

- **Swiper route:** in production the maintained path is Swiper with `effect: 'coverflow'`, `coverflowEffect: { rotate: 40, stretch: -65, depth: 230, modifier: 1, slideShadows: true }`, `centeredSlides: true`, `slidesPerView: 'auto'`, `slideToClickedSlide: true` — the tokens above are those numbers translated. Use the hand-rolled version when a library is unwanted; use Swiper when you need its a11y/pagination plumbing.
- **Wide covers:** change the 45 in the angle line to 38 for rectangular art, and raise `stepX` toward `w * 0.7`.
- **Reflection cost:** `-webkit-box-reflect` is WebKit/Blink only; Firefox simply gets no reflection — acceptable degradation. A flipped-duplicate mask is the cross-browser route but doubles image paint, so add it only if the reflection is load-bearing.
- **Pure-CSS variant exists** (scroll snap + scroll-driven `view()` timelines, per Osmani's recreation) — cheapest at runtime, but Firefox support is uneven: progressive enhancement, not the base.

## Mobile / touch replacement

- This is one of the few effects that is *better* on touch — swipe/drag is its native gesture (it shipped on the 2007 iPhone). Keep drag + snap, drop hover-only affordances, and make the arrows optional.
- Shrink covers on small screens (≈65–75vw wide with `slidesPerView: 'auto'` in Swiper terms; the recipe's media query drops to 150px tiles) so neighbours visibly peek from the edges — the peek is the invitation to swipe.
- Keep vertical page scroll alive over the carousel (`touch-action: pan-y` in the recipe); only horizontal drags drive the flow.

## Accessibility

- `prefers-reduced-motion: reduce`: disable the 3D tilt entirely — render a plain snap-scrolling row at rotateY 0 (the recipe does this), make index changes instant, and **never autoplay**. Remove any reflection animation.
- Arrow-key navigation when the stage is focused, real `<button>`s for prev/next, and click-a-neighbour are the baseline affordances — all in the recipe.
- The caption panel is the selection's description: keep it as a polite live region (`aria-live="polite"` in the recipe) so screen-reader users hear which item is centred, since the tilted side items are not readable content.
- Never put essential text on side items — at 40–45° it is unreadable and feels reversed on the far side.

## Performance

- Animate `transform` and `opacity` only. Early Cover Flow implementations janked because they recalculated layout per frame; GPU-composited transforms are the fix.
- 3D transforms force a layer per cover, and reflections double the paint — keep the rendered cover count modest (the 5-legible rule helps) and prefer translateZ depth over large box-shadows, which repaint.
- The shadow overlay is a cheap opacity change on a child element; never use `filter: brightness()` per frame on side items for the same repaint reason.
- Discipline image loading: covers should be carousel-sized files, decoded before they can be centred, not full-size originals.

## Do / Don't

- ✅ Do drive every transform from one continuous offset value — drag feels physical because there is no easing mid-gesture.
- ✅ Do overlap the neighbours under the centre (stretch −55 to −80 model); that tuck is the signature.
- ✅ Do dim with a shadow overlay, keep the dark stage, and update one caption panel from the same data as the covers.
- ✅ Do support click-a-neighbour, arrow keys, and forced-axis wheel — users instinctively try all three.
- ❌ Don't use flat per-side states (one scale/opacity for every side item) — falloff is per-step or it looks like a fan, not a flow.
- ❌ Don't lower side items' opacity to dim them — the background bleeds through and pale art washes out.
- ❌ Don't stagger the covers — they are one rigid 3D system.
- ❌ Don't put readable text on tilted items, and don't autoplay for reduced-motion users.

## Combination notes

- Pairs well with: FLIP Animation (a filter above the flow, if the collection also needs categories — keep the two motion systems in separate sections), Scroll Text Reveal or a quiet manifesto above it, Text Roll on Hover in the nav (pointer effects stay out of its viewport).
- Clashes with: Horizontal Scroll in the same section (two competing horizontal gestures), Cover Flow's own reflection + Reveal Footer's fixed reveal on short pages (two "stage" tricks fighting for the bottom of the viewport), Image Trail (cursor noise over a precision drag surface).
- Page budget: Cover Flow can be the hero effect for a product/album-led page; otherwise it is a mid-page section effect — never stack it under another 3D effect (Holographic Card, Liquid Metal) in the same viewport.

## What changed from the original pack recipe

Researched corrections baked into this skill (full evidence in the pack's research file `11-cover-flow.md`): side items must **overlap** (Swiper stretch −55 to −80) instead of sitting at `translateX −40px`; falloff is **per-step proportional** (depth 200–260px, scale 0.90–0.95/step) instead of flat scale 0.85 / opacity 0.6 for all sides; dimming moved from opacity to a **shadow overlay**; the centre item **pops forward** (translateZ 1em) and z-index scales with proximity instead of a fixed 10; transforms are **continuous functions of offset** with easing only on the 300–800ms settle; the "max 5 items" rule restated as 5 *legible* (centre + 2 per side). Confirmed as-is: perspective ~1200px on the container, ±45° for square art, the gradient-mask reflection, and shifting the index by click, arrows and drag (extended with keyboard and forced-axis wheel).
