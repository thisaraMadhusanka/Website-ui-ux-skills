---
name: exploded-view-scroll
description: "Build a scroll-driven exploded view \u2014 a product comes apart into labelled parts as the visitor scrolls, holds while each part is read, then reassembles on reverse scroll. Builds on 08-image-sequence-scroll's frame film (about 300 frames desktop / 150 phone) or on layered DOM/WebGL parts moved by separation vectors; label choreography with leader lines and fade windows tied to separation progress; on narrow screens an authored camera pan along the loose parts (focus keyframes, S-curve blend, width cap) instead of cropping; chapter beats for assembled / separating / exploded / reassembling. Reverse scroll reassembles exactly. Reduced motion shows the exploded state statically with all labels."
---

# Exploded View on Scroll

The product arrives whole. As the visitor scrolls, it calmly comes apart —
shell lifting from frame, battery sliding from its bay, lens stack fanning
into its elements — each part earning a label and a leader line as it
separates. Scroll further and it reassembles, because the whole sequence
is a pure function of scroll position: reverse scroll is not a different
animation, it is the same one read backwards. That reversibility is the
craft. The visitor controls the disassembly with their thumb and can
scrub back to check how a part fits.

Two production routes share one choreography. **Frame film:** a rendered
image sequence scrubbed by scroll, per **08-image-sequence-scroll** — use
it when the product is a real object with materials DOM cannot fake.
**Layered parts:** DOM images or WebGL meshes, each with a separation
vector, moved by code — use it when parts must stay crisp, be recoloured,
or respond to configuration. Labels, beats and the narrow-screen pan are
identical either way.

## When to use

- Hardware, appliances, footwear construction, watches, audio gear —
  products whose engineering *is* the sales argument.
- A single hero product with 4–9 nameable parts. Fewer parts is a diagram;
  more is a parts catalogue.
- Mid-page chapter after the hero: whole product first (desire), exploded
  view second (proof), price and buy after (decision).
- When the team can render or photograph parts consistently — same light,
  same angle, same scale across every part and frame.

## When NOT to use

- Products with no meaningful internal structure, or where "parts" would
  be invented marketing slices. Visitors can tell.
- As the only product imagery. The assembled product, plainly lit, must
  exist elsewhere on the page for buyers who skip the show.
- Long catalogues or comparison pages — one exploded chapter per page,
  maximum. A second one halves the first one's value.
- When frame assets cannot be produced at quality. A muddy sequence is
  worse than a clean static exploded diagram with labels.

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Section length | **300–420svh** of scroll for the full apart-and-back journey | Shorter and parts jump; longer and the hold beats feel stuck. |
| Chapter beats | Assembled **0–0.15**, separating **0.15–0.55**, exploded hold **0.55–0.80**, reassembling **0.80–1.0** | Beats are progress windows, not separate triggers. Reverse scroll walks them backwards for free. |
| Separation easing | Per-part window inside 0.15–0.55, staggered **0.03–0.05** apart, smoothstep within the window | Parts leave in assembly order — outer shell first, core last. |
| Separation distance | **0.6–1.4× part size** along its vector; total exploded width ≤ **92vw** desktop | Gaps must read as intentional, not as the product falling apart. |
| Label fade window | Fades in over separation progress **0.55–0.75** of that part's own window, out over **0.85–1.0** of reassembly | Labels appear only once the part is clear of its neighbours; never label a part still inside the product. |
| Leader lines | 1px, from part anchor to label, dot **4px** at the part end, line opacity = label opacity × 0.6 | Lines are drawn in an SVG overlay; endpoints are percentages so resize is free. |
| Label placement | Alternating sides, min vertical gap **56px**, max label width **220px** | Authored per part. Auto-placement collides exactly when it matters. |
| Frame film (route A) | **~300 frames desktop / ~150 phone**, per 08-image-sequence-scroll | Summary only — loading, decoding and scrub rules live in that skill; do not re-derive them here. |
| Layered parts (route B) | 4–9 absolutely-positioned layers, `transform: translate3d` only | Each part: home position + separation vector + window. Nothing else moves. |
| Narrow-screen pan | Below **720px**, stage width capped at **160%** of viewport; camera pans across focus keyframes | Never crop the exploded product to fit a phone. Pan along the loose parts instead. |
| Pan blend | Focus keyframes at beat boundaries, blended with **S-curve** (smoothstep) between them | Linear pan feels like a conveyor; S-curve dwells on each part group. |
| Pan width cap | Stage scale never below **0.62×** its desktop composition | Below that, labels and parts shrink into illegibility — pan more, shrink less. |
| Scrub smoothing | Progress lerped at **0.12** per frame toward scroll target | Removes trackpad jitter without detaching parts from the thumb. |

## Build recipe

The layered-parts route in full; the frame-film route swaps the stage
contents and keeps everything else.

**Frame-film loading, in summary** (full treatment in
**08-image-sequence-scroll**): preload frames in priority order — first
frame immediately, then a coarse stride (every 8th), then fill in;
draw to a `<canvas>` sized to the stage, capped DPR; map scroll progress
to frame index; never block first paint or the assembled-product image on
the full sequence. About 300 frames on desktop, 150 on phone, same beat
windows. If frames fail, the static assembled image remains and the
chapter still reads.

```html
<section class="explode" id="explode" aria-label="Product, exploded view">
  <div class="explode-sticky">
    <div class="explode-stage" id="stage">
      <img class="part" data-part="shell"   src="part-shell.png"   alt="">
      <img class="part" data-part="frame"   src="part-frame.png"   alt="">
      <img class="part" data-part="battery" src="part-battery.png" alt="">
      <img class="part" data-part="board"   src="part-board.png"   alt="">
      <svg class="leaders" id="leaders" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"></svg>
      <div class="part-label" data-label="shell"><strong>Outer shell</strong><span>One-piece, recycled alloy</span></div>
      <div class="part-label" data-label="battery"><strong>Battery</strong><span>Replaceable, tool-free</span></div>
      <div class="part-label" data-label="board"><strong>Main board</strong><span>Sealed against dust and spray</span></div>
    </div>
    <p class="explode-caption" id="caption">Scroll to take it apart</p>
  </div>
</section>
```

```css
.explode { height: 360svh; }
.explode-sticky {
  position: sticky; top: 0; height: 100svh;
  display: grid; place-items: center; overflow: hidden;
}
.explode-stage {
  position: relative; width: min(1100px, 92vw); aspect-ratio: 16 / 10;
  will-change: transform;
}
.part {
  position: absolute; inset: 0; width: 100%; height: 100%;
  object-fit: contain; will-change: transform;
}
.leaders { position: absolute; inset: 0; width: 100%; height: 100%; }
.leaders line { stroke: currentColor; stroke-width: 0.18; }
.leaders circle { fill: currentColor; }
.part-label {
  position: absolute; max-width: 220px; opacity: 0;
  font: 400 14px/1.45 system-ui, sans-serif; pointer-events: none;
}
.part-label strong { display: block; font-size: 16px; }
.explode-caption { position: absolute; bottom: 4svh; opacity: 0.7; }
```

```js
// EXPLODED VIEW — progress is a pure function of scroll; reverse reassembles.
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const smooth = (t) => { t = clamp01(t); return t * t * (3 - 2 * t); }; // S-curve
const window01 = (p, a, b) => clamp01((p - a) / (b - a));

// Authored per part: separation vector (px at stage scale), the progress
// window in which it separates, label anchor (% of stage) and label side.
const PARTS = [
  { id: 'shell',   dx: -260, dy: -120, from: 0.15, to: 0.40,
    anchor: [30, 32], labelAt: [2, 12] },
  { id: 'frame',   dx: -90,  dy: -40,  from: 0.20, to: 0.45,
    anchor: [44, 44], labelAt: null },
  { id: 'battery', dx: 150,  dy: 110,  from: 0.25, to: 0.50,
    anchor: [62, 62], labelAt: [76, 74] },
  { id: 'board',   dx: 280,  dy: -90,  from: 0.30, to: 0.55,
    anchor: [72, 36], labelAt: [80, 14] }
];
// Chapter beats: assembled / separating / exploded hold / reassembling.
// Separation amount s(p): rises across 0.15–0.55, holds, falls 0.80–1.0.
function separation(p, part) {
  if (p < 0.80) return smooth(window01(p, part.from, part.to));
  return 1 - smooth(window01(p, 0.80 + (part.from - 0.15), 0.80 + (part.to - 0.15)));
}

const section = document.getElementById('explode');
const stage = document.getElementById('stage');
const leaders = document.getElementById('leaders');
const caption = document.getElementById('caption');
const els = PARTS.map((part) => ({
  part,
  img: stage.querySelector(`[data-part="${part.id}"]`),
  label: stage.querySelector(`[data-label="${part.id}"]`)
}));

// Build leader lines once; endpoints are % so resize needs no work.
const SVGNS = 'http://www.w3.org/2000/svg';
els.forEach((e) => {
  if (!e.part.labelAt || !e.label) return;
  e.label.style.left = e.part.labelAt[0] + '%';
  e.label.style.top = e.part.labelAt[1] + '%';
  e.line = document.createElementNS(SVGNS, 'line');
  e.line.setAttribute('x1', e.part.anchor[0]); e.line.setAttribute('y1', e.part.anchor[1]);
  e.line.setAttribute('x2', e.part.labelAt[0] + 4); e.line.setAttribute('y2', e.part.labelAt[1] + 3);
  e.dot = document.createElementNS(SVGNS, 'circle');
  e.dot.setAttribute('cx', e.part.anchor[0]); e.dot.setAttribute('cy', e.part.anchor[1]);
  e.dot.setAttribute('r', 0.45);
  leaders.append(e.line, e.dot);
});

// Narrow-screen authored pan: focus keyframes across the loose parts.
// x is stage translate in % of viewport width; blended with an S-curve.
const PAN_KEYS = [
  { p: 0.00, x: 0 },     // assembled: centred
  { p: 0.40, x: 14 },    // shell side
  { p: 0.65, x: -14 },   // battery / board side, during the hold
  { p: 1.00, x: 0 }      // reassembled: centred again
];
function panX(p) {
  for (let i = 1; i < PAN_KEYS.length; i++) {
    const a = PAN_KEYS[i - 1], b = PAN_KEYS[i];
    if (p <= b.p) return a.x + (b.x - a.x) * smooth(window01(p, a.p, b.p));
  }
  return 0;
}

let target = 0, progress = 0, raf = null;
function readScroll() {
  const r = section.getBoundingClientRect();
  const total = section.offsetHeight - window.innerHeight;
  target = clamp01(-r.top / total);
}
function render(p) {
  els.forEach((e) => {
    const s = separation(p, e.part);
    e.img.style.transform =
      `translate3d(${(e.part.dx * s).toFixed(1)}px, ${(e.part.dy * s).toFixed(1)}px, 0)`;
    if (e.label) {
      // Label window tied to this part's separation: in at 0.55–0.75 of
      // its travel, out as reassembly passes 0.85. Pure function of s.
      const shown = smooth(window01(s, 0.55, 0.75));
      e.label.style.opacity = shown.toFixed(3);
      if (e.line) {
        e.line.style.opacity = (shown * 0.6).toFixed(3);
        e.dot.style.opacity = shown.toFixed(3);
        // Leader dot rides with the part as it separates.
        const stageW = stage.clientWidth || 1;
        e.dot.setAttribute('cx', e.part.anchor[0] + (e.part.dx * s / stageW) * 100);
        e.line.setAttribute('x1', e.part.anchor[0] + (e.part.dx * s / stageW) * 100);
      }
    }
  });
  // Narrow screens: pan along the parts instead of cropping them.
  if (window.innerWidth < 720) {
    const scale = Math.max(0.62, window.innerWidth / 1100); // width cap
    stage.style.width = '160vw';
    stage.style.transform =
      `translateX(${panX(p).toFixed(2)}vw) scale(${scale.toFixed(3)})`;
  } else {
    stage.style.width = '';
    stage.style.transform = '';
  }
  caption.textContent =
    p < 0.15 ? 'Scroll to take it apart' :
    p < 0.55 ? 'Every part, named' :
    p < 0.80 ? 'Scroll on to rebuild it' : 'Back together';
}
function loop() {
  progress += (target - progress) * 0.12;      // scrub smoothing
  render(progress);
  if (Math.abs(target - progress) > 0.0005) raf = requestAnimationFrame(loop);
  else raf = null;
}
function kick() { readScroll(); if (!raf) raf = requestAnimationFrame(loop); }

if (reduced) {
  render(0.68);            // static exploded state, all labels visible
  caption.textContent = 'Exploded view';
} else {
  window.addEventListener('scroll', kick, { passive: true });
  window.addEventListener('resize', kick);
  kick();
}
```

Notes on the recipe:

- **Reversibility is structural.** Every transform, opacity and caption
  is computed from `progress` alone — no "has played" flags, no one-way
  tweens. Scrolling up reassembles through the same windows, and a fast
  fling to the bottom lands on a coherent reassembled product.
- **Beat discipline:** the exploded hold (0.55–0.80) is where labels are
  read. If testers scroll past without reading, lengthen the hold, not
  the separation. If they feel trapped, shorten total section height
  before touching beats.
- **Frame-film route:** replace the `.part` images with the canvas from
  08-image-sequence-scroll and map `progress` to frame index; keep
  labels, leader lines, beats and pan exactly as here, with label windows
  tied to the same separation progress the frames depict. Author label
  anchors against the fully exploded frame.
- **WebGL route:** parts are meshes; `dx/dy` become 3D separation vectors
  and anchors are projected to screen % each frame for the leader lines.
  The beat and label math does not change.
- Part images must share one canvas size and registration (the assembled
  product aligns when all transforms are zero). Misregistered parts can
  never reassemble convincingly.

## Mobile / touch replacement

- **Pan, don't crop.** Below 720px the exploded composition is wider than
  the phone. Shrinking it to fit makes parts and labels illegible;
  cropping hides parts. Instead the stage is capped at 160vw wide and
  the camera pans along the loose parts on authored focus keyframes —
  assembled centre → shell side → battery/board side during the hold →
  centre again — blended with an S-curve so it dwells on each group.
- The width cap (stage scale ≥ 0.62× desktop composition) is the floor:
  if a part still doesn't fit, add a pan keyframe, don't shrink further.
- Labels on narrow screens: keep max two visible per pan position, larger
  type (15–16px), and let leader lines shorten. A label whose part is
  panned off screen must fade with its window, not float alone.
- Frame film on phone is the ~150-frame set from 08-image-sequence-scroll;
  layered parts need no asset change, only the pan.
- Touch scrubbing is the native input — no drag handles, no buttons
  required. Keep `touch-action` default so the page scrolls normally.

## Accessibility

- **`prefers-reduced-motion: reduce` is mandatory:** render the exploded
  state statically (progress ≈ 0.68) with every label visible, no
  scroll-driven movement, and shorten or remove the tall scroll section
  so reduced-motion visitors aren't scrolling through 360svh of stillness.
  A static labelled diagram is a complete experience, not a degraded one.
- Part images are decorative (`alt=""`); the part names and descriptions
  must exist as real text — the labels themselves, plus a visually-hidden
  or below-section list for anyone who never triggers the chapter.
- The caption narrates the beat in text; keep it in the DOM and updated
  politely (not an assertive live region — it changes continuously).
- Nothing interactive may live only inside the sticky stage. Buy buttons,
  configurators and links sit outside the pinned chapter, reachable
  without scrubbing.

## Performance

- Layered route: 4–9 `translate3d` writes and a few opacity writes per
  frame, only while progress is changing (the loop stops when settled).
  Leader-line attributes update in the same pass.
- Frame route inherits 08-image-sequence-scroll's budgets: priority
  preload, capped DPR canvas, ~300/150 frames, first paint never gated.
  Do not invent a second loading system here.
- Part images: one shared canvas size, compressed, `decoding="async"`,
  preloaded only when the section approaches (IntersectionObserver at
  ~1.5 viewport heights ahead) — not on page load.
- The sticky stage is one composited layer; avoid shadows/filters on
  moving parts, which repaint every frame.

## Do / Don't

- ✅ Do make progress the single source of truth so reverse scroll
  reassembles exactly, labels included.
- ✅ Do stagger parts in assembly order and tie each label's fade window
  to that part's own separation.
- ✅ Do author the narrow-screen pan with focus keyframes and an S-curve;
  cap stage width instead of cropping parts.
- ✅ Do hold the exploded beat long enough to read every label.
- ❌ Don't fire one-way "explode" tweens on enter — a product that can't
  be scrolled back together feels broken.
- ❌ Don't label parts before they have separated clear of neighbours.
- ❌ Don't shrink the whole composition to phone width and call it
  responsive; illegible is not responsive.
- ❌ Don't duplicate 08-image-sequence-scroll's frame loading here;
  reference it and keep one implementation.

## Combination notes

- **3d-product-site-playbook** (router): this is the proof chapter of a
  product page — typically after the hero/orbit chapter and before specs
  and price. One per page.
- **08-image-sequence-scroll**: the frame-film engine for route A. This
  skill adds beats, labels, leader lines and the narrow pan on top of it.
- **velocity-jelly-ribbon**: keep velocity lean off the product and
  labels; at most, the caption or a divider band below the chapter may
  lean. Precision here, playfulness elsewhere.
- **seat-picker-3d**: unrelated domain, same discipline — authored camera
  paths over free movement. Don't combine on one page; both are heavy
  pinned chapters.
- Pairs well with a spec table or stacking-cards section immediately
  after reassembly, while part names are fresh.

## Source note

Mechanisms inspired by the public showcase repositories of alagappan567
(@genz.webdeveloper) — scroll-scrubbed product disassembly with labelled
parts and narrow-screen panning observed as behaviours. The source
repositories are private; no code or text was copied. This skill is an
original implementation written from the observed mechanisms, with no
brand defaults.
