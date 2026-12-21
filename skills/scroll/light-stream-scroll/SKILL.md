---
name: light-stream-scroll
description: "Build a light-stream scroll identity system \u2014 one luminous SVG path threads the whole document, a glowing head rides it as you scroll, the trail behind is lit, a faint ghost route promises the way ahead, and chapter nodes ignite as the head passes. Anchor-generated path so it survives responsive reflow; one progress number drives head, trail, nodes and chapter colour. This is the page's identity layer (the 2D counterpart of scroll-driven-3d) \u2014 never combine with a second site-wide system or progress rail, never pin, fully lit static circuit under reduced motion."
---

# Light Stream Scroll

One stream of light runs the whole site. A single authored path enters in
the hero, winds behind and between every section — looping around a
headline, underlining a stat, circling a product — and terminates at the
footer CTA. Scrolling drives a glowing head along it; behind the head the
path burns bright, ahead of it only a faint ghost route shows, and each
chapter node ignites as the head passes. The page reads as one continuous
circuit the visitor completes by scrolling. The craft detail: the path
*visits* content, it is never a straight margin rail — and one progress
number drives head, trail, nodes and colour, so nothing can desync and
scrolling up makes the stream retreat.

This is an identity system, not a section effect. It replaces other
site-wide systems; budget accordingly (see Combination notes).

## When to use

- Brand/agency/product pages with 4–8 chapters and a story arc (process,
  journey, "how it works", a day in the life) where continuity is the point.
- Dark pages especially — the glow needs a ground to burn against; on light
  pages use a saturated ink colour and drop the halo.
- When a WebGL identity system (scroll-driven-3d) is too heavy for the
  audience's devices: this costs a few KB of SVG and no GPU context.

## When NOT to use

- Short pages (<3 viewports): no journey to promise; use svg-line-draw.
- Dense reading/docs/pricing pages — a travelling glow behind text is a
  readability tax with no payoff.
- Pages that already have a site-wide system (scroll-driven-3d formations,
  a fixed particle field) or a progress rail — one identity layer per page.
- When sections reorder dynamically (personalised feeds): anchors move,
  the circuit breaks. The path must be authored against stable content.

## Reference examples

Researched 2026-12-15 for pack #10 (Den Kravchu reel, GetLayers templates,
comment-PROMPT funnel; reel internals not inspected, mechanism rebuilt from
canonical references — no prompts or code copied).

- Codrops, scroll-driven SVG map animations with GSAP — **opened**:
  DrawSVG draws the path while MotionPath moves the end dot, one pinned
  ScrollTrigger timeline, scrub 1. Our variant differs: unpinned,
  whole-document. https://tympanus.net/codrops/2026/05/21/creating-scroll-driven-svg-map-animations-with-gsap/
- Framer Marketplace "Orbital Scroll Path" (LUNAUT Studio) — **opened**,
  feature list only: glowing head riding the real curve, halo + speed
  streak + trail, nodes lighting as energy passes, lighter on mobile,
  reduced-motion included, click-through decorative.
  https://www.framer.com/marketplace/components/orbital-scroll-path/
- GSAP ScrollTrigger docs — **opened**: scrub number = seconds to catch
  up, `getVelocity()`, `matchMedia()`, `refresh()`.
  https://www.gsap.com/docs/v3/Plugins/ScrollTrigger/
- Snippet-level (not opened): webdevpuneet scroll-path-follow examples
  (dashoffset = L(1−p), getPointAtLength head, tangent from d/d+2
  sampling); MDN SVGGeometryElement definitions; CSS
  `animation-timeline: scroll()` Baseline Oct 2026 per secondary sources.
- Synthesis (labelled in recipe): anchor-generated path, stroke stack,
  head/streak sizing, node-fraction measurement, mobile gutter routing.

## Design tokens

| Token | Default | Notes |
|---|---|---|
| Progress range | hero top → footer bottom | ScrollTrigger start/end |
| Scrub smoothing | 0.6s | 0.5 snappier; 1 = Codrops map feel |
| Trail core / mid / halo | 1.5px / 4px / 10px | opacities 1 / .35 / .12, stacked strokes, no blur filter |
| Ghost route | stroke @ 0.10 opacity | dashed variant `2 14` |
| Head | r 5px core + 18px radial halo | streak 40–80px behind, velocity-scaled |
| Node ignite | progress ≥ node fraction | fraction = arc length at anchor / L, measured |
| Sparks | 0 default, ≤24 hard cap | shed particles are garnish, not the effect |
| Chapter colour | gradient stops at node fractions | per-segment paths if exactness matters |
| Turn radius | ≥ ~120px | no hairpins behind text |
| Mobile route | gentle S in one margin gutter | amplitude ≤18vw, never crossing text |

## Build recipe

Anchor-generated path (the production answer): each section carries a
`.stream-node` element where the stream should visit; on refresh, measure
node centres in document coordinates and build a Catmull-Rom → Bézier path
through them. Three stacked copies of the same `d` (ghost / trail glow
stack / trail core) plus a head group. GSAP ScrollTrigger scrub writes one
progress number; everything else derives from it.

```html
<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Light stream</title>
<style>
  body{margin:0;background:#07090d;color:#e8ecf2;font-family:Georgia,serif}
  section{min-height:100svh;display:grid;place-items:center;padding:4rem 8vw;position:relative}
  h2{font-size:clamp(2.4rem,6vw,4.5rem);font-weight:400;max-width:12ch}
  .kicker{font-family:ui-monospace,monospace;letter-spacing:.35em;font-size:.7rem;text-transform:uppercase;color:#ffb35c}
  #stream{position:absolute;top:0;left:0;width:100%;pointer-events:none;z-index:1}
  section .copy{position:relative;z-index:2}
  .stream-node{position:absolute;width:10px;height:10px;border-radius:50%;
    border:1px solid rgba(255,179,92,.5);background:#07090d;transition:background .3s,box-shadow .3s}
  .stream-node.lit{background:#ffb35c;box-shadow:0 0 18px 4px rgba(255,179,92,.55)}
</style></head>
<body>
<svg id="stream" aria-hidden="true">
  <path id="ghost" fill="none" stroke="#ffb35c" stroke-opacity=".10" stroke-width="1.5"/>
  <path id="halo"  fill="none" stroke="#ffb35c" stroke-opacity=".12" stroke-width="10" stroke-linecap="round"/>
  <path id="mid"   fill="none" stroke="#ffb35c" stroke-opacity=".35" stroke-width="4"  stroke-linecap="round"/>
  <path id="core"  fill="none" stroke="#ffe3bb" stroke-width="1.5" stroke-linecap="round"/>
  <g id="head"><circle r="18" fill="url(#hg)"/><circle r="5" fill="#fff4e0"/></g>
  <defs><radialGradient id="hg">
    <stop offset="0%" stop-color="#ffb35c" stop-opacity=".8"/>
    <stop offset="100%" stop-color="#ffb35c" stop-opacity="0"/>
  </radialGradient></defs>
</svg>

<section><div class="copy"><p class="kicker">01 · Begin</p><h2>One stream, whole story.</h2></div>
  <span class="stream-node" style="left:12vw;top:70%"></span></section>
<section><div class="copy"><p class="kicker">02 · Craft</p><h2>It visits the content.</h2></div>
  <span class="stream-node" style="right:12vw;top:30%"></span></section>
<section><div class="copy"><p class="kicker">03 · Proof</p><h2>Nodes ignite as it passes.</h2></div>
  <span class="stream-node" style="left:16vw;top:60%"></span></section>
<section><div class="copy"><p class="kicker">04 · Arrive</p><h2>The circuit completes.</h2></div>
  <span class="stream-node" style="left:50%;top:78%"></span></section>

<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js"></script>
<script>
(function () {
  'use strict';
  var svg = document.getElementById('stream');
  var paths = ['ghost','halo','mid','core'].map(function (id) { return document.getElementById(id); });
  var trail = paths.slice(1), head = document.getElementById('head');
  var nodes = Array.prototype.slice.call(document.querySelectorAll('.stream-node'));
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var L = 0, nodeFrac = [];

  function buildPath() {
    var docH = document.documentElement.scrollHeight;
    svg.setAttribute('viewBox', '0 0 ' + window.innerWidth + ' ' + docH);
    svg.style.height = docH + 'px';
    var pts = nodes.map(function (n) {
      var r = n.getBoundingClientRect();
      return { x: r.left + r.width / 2 + window.scrollX,
               y: r.top + r.height / 2 + window.scrollY };
    });
    /* Catmull-Rom through anchors -> cubic Beziers */
    var d = 'M ' + pts[0].x + ' ' + pts[0].y;
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1],
          p3 = pts[Math.min(pts.length - 1, i + 2)];
      d += ' C ' + (p1.x + (p2.x - p0.x) / 6) + ' ' + (p1.y + (p2.y - p0.y) / 6) +
           ', ' + (p2.x - (p3.x - p1.x) / 6) + ' ' + (p2.y - (p3.y - p1.y) / 6) +
           ', ' + p2.x + ' ' + p2.y;
    }
    paths.forEach(function (p) { p.setAttribute('d', d); });
    L = paths[3].getTotalLength();
    /* node fraction = arc length nearest each anchor (sampled, measured) */
    nodeFrac = pts.map(function (pt) {
      var best = 0, bd = 1e12;
      for (var s = 0; s <= 200; s++) {
        var q = paths[3].getPointAtLength(L * s / 200);
        var dd = (q.x - pt.x) * (q.x - pt.x) + (q.y - pt.y) * (q.y - pt.y);
        if (dd < bd) { bd = dd; best = s / 200; }
      }
      return best;
    });
    trail.forEach(function (p) {
      p.style.strokeDasharray = L;
      p.style.strokeDashoffset = reduced ? 0 : L;
    });
  }

  function render(progress) {
    trail.forEach(function (p) { p.style.strokeDashoffset = L * (1 - progress); });
    var pt = paths[3].getPointAtLength(L * progress);
    head.setAttribute('transform', 'translate(' + pt.x + ' ' + pt.y + ')');
    nodes.forEach(function (n, i) {
      n.classList.toggle('lit', progress >= nodeFrac[i] - 0.001);
    });
  }

  buildPath();
  if (reduced) { render(1); head.style.display = 'none'; return; }

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.create({
    start: 0, end: 'max', scrub: 0.6,
    onUpdate: function (self) { render(self.progress); }
  });
  render(0);

  var lastW = window.innerWidth, rt;
  window.addEventListener('resize', function () {
    if (window.innerWidth === lastW) return; /* URL-bar height-only: ignore */
    lastW = window.innerWidth;
    clearTimeout(rt);
    rt = setTimeout(function () { buildPath(); ScrollTrigger.refresh(); }, 200);
  });
  window.addEventListener('load', function () { buildPath(); ScrollTrigger.refresh(); });
})();
</script>
</body></html>
```

Chapter colour: swap the single stroke for a `linearGradient` whose stops
sit at the measured node fractions (bbox-relative, approximate), or split
the trail into per-segment paths when the colour change must land exactly
on a node. Velocity feel: scale head + streak length from
`self.getVelocity()` clamped, decaying to rest — scroll owns position,
never autonomous travel; an idle pulse on the head only is the most
allowed. CSS `animation-timeline: scroll()` can drive dashoffset where
supported (guard with `@supports`), but head positioning still needs JS —
GSAP is the honest default.

## Mobile / touch

- Anchors re-measured at mobile layout; route the nodes down one margin
  gutter so the regenerated path is a gentle S (amplitude ≤18vw) that
  never crosses the text column. Fewer/no sparks, softer glow.
- No pin, native scroll untouched — no pin-on-touch problems at all.
- Rebuild on width change only; height-only resizes (URL bar) must not
  rebuild mid-scroll. Re-measure after fonts/images load.

## Accessibility / reduced motion

- Reduced motion: render the **fully lit** circuit statically — trail
  complete, all nodes ignited, no head, no pulse. Section reveals must
  never depend on stream progress.
- Decorative system: `aria-hidden="true"`, `pointer-events:none`, never
  the only progress indicator (scrollbar + headings carry structure).
- Node ignite is a ≤300ms fade, no flashing; head pulse amplitude small.
- Trail behind copy must not drop text below WCAG contrast — route around
  text blocks or dim the stack behind them.

## Performance

- DOM cost is trivial (4 paths + head); the cost is painting a very tall
  SVG. Stacked-stroke glow instead of an SVG blur filter over full height.
- Per frame write only `stroke-dashoffset` ×3 + head transform; cache L
  and node fractions; `getPointAtLength` once per update is cheap.
- Documents over ~8 viewports: segment the path per section and toggle
  off-screen segments with IntersectionObserver.
- No layout reads in the scroll handler — anchors measured on refresh only.

## Do / Don't

- Do author node positions to *visit* content (loop a headline, underline
  a stat); don't run a straight rail down the margin — that's a progress
  bar wearing a costume.
- Do measure node fractions from arc length; don't guess percentages.
- Do keep the ghost route visible ahead; don't hide the journey.
- Don't add a second progress indicator or site-wide system.
- Don't let the stream cross body text at full luminance.

## Combination notes

Counts as the page's identity layer. Combine with ≤3 section effects
(hero type reveal, one card treatment, footer CTA) and at most one pinned
section — the stream itself never pins. Router: illustration drawing
itself → svg-line-draw; whole-page travelling light → this skill; 3D
particle formations site-wide → scroll-driven-3d (one of the two, never
both). Blueprint-line-draw is section-scale drafting register, no
progress semantics.

## What changed / spotted-source note

Pack #10 slot 9 (Den Kravchu reel): "one stream of light runs the whole
site". Reel internals unknown — whether Den's templates use SVG/GSAP is
not claimed. Mechanism rebuilt from Codrops/Framer/GSAP references above;
anchor generation, stroke stack and sizing are synthesis defaults,
labelled as such in research. Dedup verdict NEW: closest skills share
only the dash primitive (svg-line-draw) or the site-wide role
(scroll-driven-3d).
