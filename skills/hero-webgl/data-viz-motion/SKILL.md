---
name: data-viz-motion
description: "Build a data-viz motion hero or section \u2014 Sankey flow bands that trace on hover and morph between datasets, a force graph that settles under physics, or chart states that transition with object constancy keyed by datum identity. Motion explains, never decorates \u2014 no overshoot on values, fixed scales during morphs, data table or described summary always shipped, reduced motion renders the final state with zero duration. One number changing is number-pop-in; scroll choreography composes with pinning but this skill owns the chart states."
---

# Data-Viz Motion

The subject of the section is data itself — quantities streaming between
stages, a network settling into shape, bars morphing between years. The
craft detail AI usually skips is **object constancy**: the same mark is
the same datum across every state, keyed by identity, so the eye tracks
*that* band widening instead of watching a chart dissolve and a new one
appear. Second rule, just as strict: **no overshoot on values** — a bar
that bounces past its number is lying for 200ms.

Three modes, one doctrine: **Sankey** (flow), **force graph** (network),
**chart transitions** (dataset/filter/scroll-step states).

## When to use

- Fintech, SaaS analytics, climate/energy, research, annual-report
  heroes — anywhere the numbers are the story.
- "Where does it go?" flows (Sankey), ecosystem/community maps (force),
  before/after or year-over-year morphs (chart transitions).
- Scrollytelling sections where each scroll step is one data state.

## When NOT to use

- A single KPI counting up — `number-pop-in`.
- Real-time or huge data where animation lags truth — render instantly.
- Decorative fake charts with invented numbers behind a headline. If
  the data is not real, it is not data-viz, it is wallpaper with axes.
- Beyond hero scale (Sankey >4 stages or >14 nodes/stage, force >3k
  nodes in SVG) — that is a dashboard; build it as one.
- Colour as the only encoding. Width/position carries the value.

## Reference examples

Spotted in AnimatedWebs free catalogue (pack #9); parameters from
canonical D3/chart practice, no template internals claimed.
Checked 2026-12-14, all snippet-level.

- D3 force defaults & tuning [snippet] — alphaDecay ≈0.0228 (~300
  ticks), velocityDecay 0.4, manyBody −30, theta 0.9, gentle vs full
  reheat: github.com/enjalot/d3-power-tools force skill.
- AntV G6 D3-force layout docs [snippet] — same alpha model, link
  distance 30, collision sizing.
- Sankey with Svelte+D3 [snippet] — d3-sankey layout, hover opacity
  0.8/200ms, node titles:
  datavisualizationwithsvelte.com/visualizations/sankey-chart
- amCharts traceable Sankey [snippet] — hover highlights whole path.
- Motion-in-data doctrine [snippet] — object constancy, 250–400ms
  transitions, stagger cap ~300ms, reduced motion = end state.
- Timing bands [snippet] — 400–800ms storytelling, 150–300ms micro.

## Design tokens

| Token | Value |
|---|---|
| Object constancy | Key marks by datum id; enter/exit/update, never rebuild DOM |
| Durations | Hover 80–120ms · update 250–400ms dashboard / 400–800ms hero · entrance 500–900ms once |
| Stagger | Total budget capped ~300ms regardless of mark count |
| Easing | Ease-out entering, cubicInOut value morphs, linear only for line-draw; overshoot only on non-data chrome |
| Scales | Fixed during a morph unless the story is the rescale; labels crossfade, never slide through each other |
| Sankey layout | nodeWidth 12–24px (16), nodePadding 8–20px (12), iterations 6, stable node order across states |
| Sankey bands | Source colour 0.35–0.55 opacity (0.45); hover path 0.85, others dim 0.08, 200ms |
| Sankey entrance | Bands reveal left→right 600–900ms, stage stagger 80–120ms |
| Force sim | alphaDecay 0.04–0.06 hero settle (~1.5–2.5s; default 0.0228 is ~5s, too slow), velocityDecay 0.4–0.45 |
| Force tuning | manyBody −30…−300 by density (−120 typical), link distance 30–90 (60), collide r+2–6, theta 0.9 |
| Force seeding | Phyllotaxis or precomputed layout + alpha 0.3 — first frame already reads, never explode from a point |
| Node caps | SVG ≤300 · canvas 300–3k · WebGL beyond · mobile force ≤120 |
| Reduced motion | Duration 0, final state immediately, precomputed settled layout |

## Build recipe

Complete live-site section — Sankey energy-flow hero with dataset morph
(2024 ⇄ 2026), hover/tap path tracing, data-table fallback, reduced
motion instant. Hand-rolled layout (no D3 dependency) so the morph
interpolates node geometry directly; swap in d3-sankey for >2 stages.

```html
<section class="dv">
  <div class="dv-head">
    <p class="dv-eyebrow">Energy flow</p>
    <h2>Where the power goes.</h2>
    <div class="dv-switch" role="group" aria-label="Dataset year">
      <button data-year="2024" aria-pressed="true">2024</button>
      <button data-year="2026" aria-pressed="false">2026</button>
    </div>
  </div>
  <svg id="dvSvg" viewBox="0 0 960 460" role="img"
       aria-label="Sankey diagram of energy flow from sources to uses">
    <title>Energy flow by source and use</title>
  </svg>
  <details class="dv-table">
    <summary>Data table</summary>
    <table>
      <thead><tr><th>Flow</th><th>2024</th><th>2026</th></tr></thead>
      <tbody id="dvRows"></tbody>
    </table>
  </details>
</section>
<style>
  .dv{padding:clamp(3rem,8vw,6rem) clamp(1.25rem,6vw,5rem);background:#0c1118;color:#e8eef6}
  .dv-eyebrow{font:600 .72rem ui-monospace,monospace;letter-spacing:.22em;
    text-transform:uppercase;color:#ffb454}
  .dv h2{font-size:clamp(2rem,4.5vw,3.2rem);margin:.5rem 0 1.2rem}
  .dv-switch{display:flex;gap:.5rem;margin-bottom:1.5rem}
  .dv-switch button{min-height:44px;padding:.55rem 1.1rem;border-radius:999px;cursor:pointer;
    background:transparent;color:#e8eef6;border:1px solid #3a4a5f;
    font:600 .85rem ui-monospace,monospace}
  .dv-switch button[aria-pressed="true"]{background:#ffb454;color:#14100a;border-color:#ffb454}
  #dvSvg{display:block;width:100%;height:auto}
  #dvSvg .band{transition:opacity .2s ease;cursor:pointer}
  #dvSvg .node-label{fill:#e8eef6;font:600 14px system-ui,sans-serif}
  #dvSvg .node-value{fill:#93a5bb;font:500 12px ui-monospace,monospace}
  .dv-table{margin-top:1.2rem;color:#93a5bb}
  .dv-table table{border-collapse:collapse;margin-top:.6rem}
  .dv-table th,.dv-table td{border:1px solid #2a3648;padding:.4rem .8rem;text-align:left}
</style>
<script>
(function () {
  'use strict';
  /* flows keyed by identity — same id = same band across datasets */
  var FLOWS = [
    { id:'solar-home', from:'Solar', to:'Homes',    color:'#ffb454', v:{'2024':18,'2026':30} },
    { id:'solar-grid', from:'Solar', to:'Grid',     color:'#ffb454', v:{'2024':10,'2026':16} },
    { id:'wind-home',  from:'Wind',  to:'Homes',    color:'#7fd4ff', v:{'2024':14,'2026':20} },
    { id:'wind-ind',   from:'Wind',  to:'Industry', color:'#7fd4ff', v:{'2024':16,'2026':22} },
    { id:'gas-home',   from:'Gas',   to:'Homes',    color:'#ff7a59', v:{'2024':22,'2026':12} },
    { id:'gas-ind',    from:'Gas',   to:'Industry', color:'#ff7a59', v:{'2024':20,'2026':10} }
  ];
  var W = 960, H = 460, NODE_W = 16, PAD = 14, X0 = 150, X1 = 810;
  var svg = document.getElementById('dvSvg');
  var NS = 'http://www.w3.org/2000/svg';
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var year = '2024', current = null, raf = 0;

  function layout(yr) {
    var sides = { from:{}, to:{} }, totals = { from:0, to:0 };
    FLOWS.forEach(function (f) {
      sides.from[f.from] = (sides.from[f.from] || 0) + f.v[yr];
      sides.to[f.to] = (sides.to[f.to] || 0) + f.v[yr];
      totals.from += f.v[yr]; totals.to += f.v[yr];
    });
    var scale = (H - 80) / Math.max(totals.from, totals.to);
    var nodes = {}, bands = {};
    [['from', X0], ['to', X1]].forEach(function (pair) {
      var names = Object.keys(sides[pair[0]]);
      var used = names.reduce(function (a, n) { return a + sides[pair[0]][n] * scale; }, 0)
        + PAD * (names.length - 1);
      var y = (H - used) / 2;
      names.forEach(function (n) {
        var h = sides[pair[0]][n] * scale;
        nodes[pair[0] + ':' + n] = { x: pair[1], y: y, h: h, name: n,
          value: sides[pair[0]][n], cursor: y };
        y += h + PAD;
      });
    });
    FLOWS.forEach(function (f) {
      var a = nodes['from:' + f.from], b = nodes['to:' + f.to];
      var h = f.v[yr] * scale;
      bands[f.id] = { y0: a.cursor, y1: b.cursor, h: h, color: f.color,
        from: f.from, to: f.to, value: f.v[yr] };
      a.cursor += h; b.cursor += h;
    });
    return { nodes: nodes, bands: bands };
  }

  function bandPath(b) {
    var mx = (X0 + NODE_W + X1) / 2;
    return 'M' + (X0 + NODE_W) + ' ' + b.y0 +
      ' C' + mx + ' ' + b.y0 + ' ' + mx + ' ' + b.y1 + ' ' + X1 + ' ' + b.y1 +
      ' L' + X1 + ' ' + (b.y1 + b.h) +
      ' C' + mx + ' ' + (b.y1 + b.h) + ' ' + mx + ' ' + (b.y0 + b.h) +
      ' ' + (X0 + NODE_W) + ' ' + (b.y0 + b.h) + ' Z';
  }

  function render(state, traced) {
    while (svg.children.length > 1) svg.removeChild(svg.lastChild);
    Object.keys(state.bands).forEach(function (id) {
      var b = state.bands[id];
      var p = document.createElementNS(NS, 'path');
      p.setAttribute('d', bandPath(b));
      p.setAttribute('fill', b.color);
      p.setAttribute('class', 'band');
      p.setAttribute('opacity', traced ? (traced === id ? 0.85 : 0.08) : 0.45);
      p.addEventListener('pointerenter', function () { render(current, id); });
      p.addEventListener('pointerleave', function () { render(current, null); });
      p.addEventListener('click', function () { render(current, id); });
      var t = document.createElementNS(NS, 'title');
      t.textContent = b.from + ' to ' + b.to + ': ' + b.value + ' TWh';
      p.appendChild(t); svg.appendChild(p);
    });
    Object.keys(state.nodes).forEach(function (key) {
      var n = state.nodes[key], left = key.indexOf('from:') === 0;
      var r = document.createElementNS(NS, 'rect');
      r.setAttribute('x', n.x); r.setAttribute('y', n.y);
      r.setAttribute('width', NODE_W); r.setAttribute('height', n.h);
      r.setAttribute('fill', '#e8eef6'); r.setAttribute('rx', 2);
      svg.appendChild(r);
      var label = document.createElementNS(NS, 'text');
      label.setAttribute('class', 'node-label');
      label.setAttribute('x', left ? n.x - 12 : n.x + NODE_W + 12);
      label.setAttribute('y', n.y + n.h / 2 - 2);
      label.setAttribute('text-anchor', left ? 'end' : 'start');
      label.textContent = n.name; svg.appendChild(label);
      var val = document.createElementNS(NS, 'text');
      val.setAttribute('class', 'node-value');
      val.setAttribute('x', left ? n.x - 12 : n.x + NODE_W + 12);
      val.setAttribute('y', n.y + n.h / 2 + 16);
      val.setAttribute('text-anchor', left ? 'end' : 'start');
      val.textContent = n.value + ' TWh'; svg.appendChild(val);
    });
  }

  function morph(toYear) {
    var from = current, to = layout(toYear);
    year = toYear;
    if (reduced || !from) { current = to; render(current, null); return; }
    cancelAnimationFrame(raf);
    var t0 = performance.now(), DUR = 650;
    (function step(now) {
      var k = Math.min(1, (now - t0) / DUR);
      var e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      var state = { nodes: {}, bands: {} };
      Object.keys(to.bands).forEach(function (id) {
        var a = from.bands[id], b = to.bands[id];
        state.bands[id] = { y0: a.y0 + (b.y0 - a.y0) * e,
          y1: a.y1 + (b.y1 - a.y1) * e, h: a.h + (b.h - a.h) * e,
          color: b.color, from: b.from, to: b.to, value: b.value };
      });
      Object.keys(to.nodes).forEach(function (key) {
        var a = from.nodes[key], b = to.nodes[key];
        state.nodes[key] = { x: b.x, y: a.y + (b.y - a.y) * e,
          h: a.h + (b.h - a.h) * e, name: b.name, value: b.value };
      });
      current = state; render(current, null);
      if (k < 1) raf = requestAnimationFrame(step);
      else { current = to; render(current, null); }
    })(t0);
  }

  document.querySelectorAll('.dv-switch button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('.dv-switch button').forEach(function (b) {
        b.setAttribute('aria-pressed', String(b === btn));
      });
      morph(btn.dataset.year);
    });
  });

  var rows = document.getElementById('dvRows');
  FLOWS.forEach(function (f) {
    var tr = document.createElement('tr');
    tr.innerHTML = '<td>' + f.from + ' → ' + f.to + '</td><td>' +
      f.v['2024'] + ' TWh</td><td>' + f.v['2026'] + ' TWh</td>';
    rows.appendChild(tr);
  });

  current = layout(year);
  render(current, null);
})();
</script>
```

**Force mode** (same doctrine): seed phyllotaxis positions, run
alphaDecay 0.045 / velocityDecay 0.45 / manyBody −120 / link 60 /
collide r+4, batch 2–3 ticks per frame, settle-then-stop (idle
breathing alphaTarget 0.02–0.05 only if the hero earns permanent rAF),
drag pins fx/fy with alphaTarget 0.3, labels for top-k degree nodes
only. SVG ≤300 nodes, canvas beyond. Use d3-force or a hand-rolled
Barnes–Hut; never explode from a centre point.

**Chart-transition mode**: scroll steps (IntersectionObserver at 50%
viewport) each apply one dataset/filter/highlight change at 400–700ms;
highlight dims others to 0.15–0.25 keeping geometry; annotations move
with their mark, text crossfades.

## Mobile / touch

Sankey rotates to vertical flow or drops stages; labels ≥11px; tap
traces sticky until tap elsewhere — no hover-only values. Force caps
~120 nodes, drag must not fight scroll (`touch-action:none` on canvas
only, or long-press drag), pinch zoom off by default. Charts use fewer
ticks and direct labels instead of legend-plus-tooltip.

## Accessibility / reduced motion

Every chart ships a data table or aria-described summary; SVG
`role="img"` + title/desc; marks individually focusable only if
interactive (then roving tabindex with values). Reduced motion:
duration 0, final state immediately, force graph from precomputed
settled positions with no simulation, scrolly steps become stacked
static states — never slower motion, none. Categorical palette
CVD-checked; labels ≥4.5:1; value never colour-alone.

## Performance

Animate transform/opacity where possible; path `d` tweens cap ~200
paths. Force: theta 0.9, distanceMax 300, stop when settled, pause
off-screen and on hidden tab. Precompute hero layouts at build where
possible — no layout thrash on load.

## Do / Don't

- Do key every mark by datum identity across states.
- Do keep node order stable across Sankey states (fixed order, no
  crossing flips mid-morph).
- Do trace the whole path on hover, dim everything else hard (0.08).
- Don't overshoot, bounce or elastic-ease a value. Ever.
- Don't rescale axes mid-morph unless rescaling is the story.
- Don't ship a chart without its table/summary twin.

## Combination notes

Section-level supporting effect; compose scroll steps with `pinning` /
`scrolltelling` (they own choreography, this owns chart states). One
data hero per page; micro layer free. Router: one number changing =
`number-pop-in`; flow/network/structure changing = this; stepper
progress = `progress-stepper`.

## What changed / spotted-source note

Spotted in AnimatedWebs free catalogue (pack #9); no template internals
claimed — doctrine and parameters from canonical D3/chart practice
(snippet-level), recipe above is original hand-rolled layout. Numbers
in the demo are illustrative; in production they must be the client's
real data with a source line.
