---
name: ascii-preloader
description: "Build an ASCII-art preloader that prints a brand mark top-down like a line printer \u2014 source rasterised to a character grid (luminance ramp, 0.5 row squash), every cell given one fixed seeded threshold (row + jitter + luminance) so the print front is ragged but never reshuffles, cells inking in through a develop ramp, one honest progress number from real asset promises plus document.fonts.ready driving both the art and a tabular % counter, hard deadline, once-per-session guard, exit reveal to the real hero already in the DOM underneath, finished art under reduced motion. One intro gate per site; decorative art, progress exposed accessibly."
---

# ASCII Preloader (threshold print reveal)

Two systems fused: an image-to-ASCII rasteriser and a threshold reveal
driven by **one honest progress number** that also drives the % counter.
The craft detail AI usually skips: every character cell gets its own
threshold `t_i ∈ [0,1]` fixed once at build time — dominated by row
fraction so the art prints top-down like a line printer, plus seeded
jitter so the print front is ragged, plus a luminance term so dense
glyphs arrive marginally later and the image *develops* as it prints.
Re-rolling randomness per frame (cells flickering in and out) is the
slop tell; thresholds never change after build. The second craft rule
is honesty: the counter is real load fraction, never ahead of loading,
never a fake timer stretched to fill a show — with a hard deadline so
a hung asset can never trap the visitor behind the art.

## When to use

- Brand/mark-led intros for studios, portfolios, product launches,
  dev tools, terminals-and-type registers — anywhere a logo printing
  itself in characters *is* the brand statement.
- Sites with genuinely heavy first paint (hero media, fonts, 3D
  assets) that need a loading gate anyway; make the wait the identity.
- Dark void + one ink colour register; the art is monochrome glyphs,
  so the palette work is ground, ink, and one counter accent.

## When NOT to use

- Fast, content-first pages (docs, commerce checkout, news): a gate
  in front of instant content is pure friction. No load, no preloader.
- Exit sheet only, no art/counter → `19-curved-wipe` (this skill
  hands off to it for the exit; it is not a preloader by itself).
- One headline decoding left-to-right → `text-scramble` (glyph churn,
  no image grid, no loading contract).
- Live dot-field rendering of a photo → `halftone-shader` (continuous
  render, not a one-shot print reveal).
- Photographic portraits at small sizes: below ~60 cols a face turns
  to mush. A bold logo/mark silhouette beats a portrait every time.
- As a second intro gate alongside another intro effect (e.g.
  cursor-mist-reveal). One intro gate per site.

## Reference examples

- Den Kravchu reel "9 web effects that make sites feel alive"
  (GetLayers templates, comment funnel) — ASCII preloader slot: each
  character has its own threshold, art prints top-down, % counter.
  Reel internals NOT claimed; mechanism rebuilt below.
- OPENED: ASCII Magic, image→ASCII in JS
  (ascii-magic.com/blog/how-to-convert-image-to-ascii-javascript) —
  downsample-to-cols, luminance weights `0.299R+0.587G+0.114B`,
  density ramp, 0.5 row squash, contrast-collapse warning.
- SNIPPET: Lumitree ASCII systems (lumitree.art/blog/ascii-art) —
  density ramps, monospace cell aspect ~6×10.
- SNIPPET: CrazyUI preloader % counter guide
  (crazyui.com/guides/website-preloader-animation) — real-progress
  counting, min display 1.4s, 0.12/frame easing, tabular-nums,
  once-per-session.
- SNIPPET: Talha Aslan, should a site use a preloader
  (talhaaslan.com) — real progress only, close when done,
  reduced-motion rule.
- Synthesis values below are labelled [S]; reel internals unknown.

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Cols | 88 desktop / 52 phone (44–64) | Font-size derived from container ÷ cols |
| Rows | `round(cols × srcH/srcW × 0.5)` | Row squash 0.45–0.55; mono cells ~2× tall as wide |
| Ramp | ` .:-=+*#%@` (10 glyphs) | Light→dense; light-on-dark register maps luminance straight to index |
| Luminance | `0.299R+0.587G+0.114B`, contrast-stretched | Linear mapping collapses shadow-heavy sources into 2–3 glyphs |
| Threshold | `clamp(0.62·rowFrac + 0.22·rand + 0.16·(1−lum))` | Weights row 0.55–0.7 / jitter 0.15–0.3 / lum 0–0.2 [S] |
| Seed | Fixed (mulberry32, seed 1337) | Same print every visit/replay; thresholds fixed once |
| Develop window | 0.08 of progress | Cell inks `.`→final glyph instead of blinking on |
| Progress | Weighted real promises + `document.fonts.ready` | Failures count as done; eased `shown += (target−shown)·0.12`/frame |
| Counter | Mono, `tabular-nums`, never 100 before ready | Cap display at 99 until truly finished |
| Deadline / min | Max 3.2s (2.5–4s), min 1.1s (0.9–1.4s) [S] | Reveal regardless at deadline; min only so art can read |
| Session | `sessionStorage` once-per-session | Skip on back-navigation; `?replay` + demo button override |
| Exit | Overlay slides up ≤0.9s, hero lines rise | Real hero in DOM under overlay from first paint |
| Ground / ink | `#0a0a0b` void, `#f2efe9` glyphs, `#ff4d00` counter | Rebind to brand via `design-md` tokens |

## Build recipe

Complete working page: procedural source mark drawn to an offscreen
canvas (no external image — swap `drawSource()` for a loaded logo
`<img>`/SVG raster if the brand has one), rasterised to the ASCII
grid, threshold print driven by one progress value, exit reveal to
the hero underneath. Simulated asset promises are clearly marked —
in production replace them with real `img.decode()`, font, model or
texture loads; the weighting, failure-counts-as-done, deadline and
session logic stay identical. Preloader CSS/JS must be inline or
critical-path: a preloader that itself loads late is a blank page.
Hero markup is real content in the DOM from first paint (SEO/LCP
honesty), held `inert` only while covered.

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ASTER — field studio</title>
<style>
  :root{ --void:#0a0a0b; --ink:#f2efe9; --accent:#ff4d00; --paper:#f2efe9; --coal:#141310; }
  *{ margin:0; padding:0; box-sizing:border-box; }
  body{ font-family:ui-monospace,'SF Mono',Menlo,Consolas,monospace; background:var(--paper); color:var(--coal); }
  /* ---------- hero (real content, under the overlay from first paint) ---------- */
  .hero{ min-height:100svh; display:flex; flex-direction:column; padding:28px clamp(20px,5vw,64px) 36px; }
  .hero nav{ display:flex; justify-content:space-between; font-size:12px; letter-spacing:.18em; text-transform:uppercase; }
  .hero h1{ font-family:Georgia,'Times New Roman',serif; font-weight:400; font-size:clamp(3.2rem,10vw,8.5rem);
    line-height:.98; letter-spacing:-.02em; margin:auto 0; max-width:11ch; }
  .hero h1 em{ font-style:italic; color:var(--accent); }
  .hero .meta{ display:flex; flex-wrap:wrap; gap:16px 40px; align-items:center; justify-content:space-between;
    border-top:1px solid #14131033; padding-top:20px; font-size:12px; letter-spacing:.14em; text-transform:uppercase; }
  .hero .rise{ opacity:0; transform:translateY(34px); }
  .hero.is-revealed .rise{ opacity:1; transform:none; transition:opacity .9s ease,transform .9s cubic-bezier(.22,1,.36,1); }
  .hero.is-revealed .rise:nth-child(2){ transition-delay:.08s; }
  .hero.is-revealed .rise:nth-child(3){ transition-delay:.16s; }
  #replay{ font:inherit; font-size:12px; letter-spacing:.14em; text-transform:uppercase; cursor:pointer;
    background:var(--coal); color:var(--paper); border:0; border-radius:999px; padding:12px 22px; }
  #replay:hover{ background:var(--accent); }
  #replay:focus-visible{ outline:3px solid var(--accent); outline-offset:3px; }
  /* ---------- preloader overlay ---------- */
  .loader{ position:fixed; inset:0; z-index:50; background:var(--void); color:var(--ink);
    display:flex; flex-direction:column; padding:28px clamp(20px,5vw,64px) 32px; --cols:88; }
  .loader.is-done{ display:none; }
  .loader.is-leaving{ transform:translateY(-100%); transition:transform .85s cubic-bezier(.76,0,.24,1); }
  .loader .top,.loader .bottom{ display:flex; justify-content:space-between; align-items:flex-end; gap:24px;
    font-size:12px; letter-spacing:.18em; text-transform:uppercase; }
  .loader .stage{ flex:1; display:grid; place-items:center; min-height:0; }
  .loader pre{ font-family:inherit; line-height:1; white-space:pre; user-select:none;
    /* char width ≈ .6em: size glyphs so cols fill the stage width */
    font-size:calc(min(86vw,600px) / (var(--cols) * .6)); }
  .loader .status{ color:#f2efe999; }
  .loader .count{ font-size:clamp(3rem,9vw,6rem); line-height:.9; color:var(--accent);
    font-variant-numeric:tabular-nums; letter-spacing:-.02em; }
  @media (prefers-reduced-motion:reduce){
    .loader.is-leaving{ transform:none; opacity:0; transition:opacity .18s ease; }
    .hero .rise{ opacity:1; transform:none; }
    .hero.is-revealed .rise{ transition:none; }
  }
</style>
<noscript><style>.loader{display:none}.hero .rise{opacity:1;transform:none}</style></noscript>
</head>
<body>
<main class="hero" id="hero">
  <nav class="rise"><span>ASTER®</span><span>Field studio — est. 2019</span></nav>
  <h1 class="rise">We print brands in <em>light.</em></h1>
  <div class="meta rise">
    <span>Identity / Motion / Type</span>
    <span>Loaded honestly — no fake timers</span>
    <button id="replay" type="button">Replay preloader</button>
  </div>
</main>

<div class="loader is-done" id="loader">
  <div class="top"><span>ASTER®</span><span>Printing mark</span></div>
  <div class="stage"><pre id="art" aria-hidden="true"></pre></div>
  <div class="bottom">
    <span class="status" id="status">Preparing</span>
    <div role="progressbar" id="bar" aria-label="Loading" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
      <span class="count" id="count" aria-hidden="true">0%</span>
    </div>
  </div>
</div>

<script>
(function () {
  'use strict';
  var loader = document.getElementById('loader');
  var hero = document.getElementById('hero');
  var art = document.getElementById('art');
  var statusEl = document.getElementById('status');
  var countEl = document.getElementById('count');
  var bar = document.getElementById('bar');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var RAMP = ' .:-=+*#%@';
  var DEADLINE_MS = 3200, MIN_MS = reduced ? 0 : 1100, DEVELOP = 0.08;
  var SESSION_KEY = 'ascii-preloader-seen';

  /* Seeded RNG: the print front is ragged but identical every run.
     Thresholds are computed ONCE at build and never reshuffled. */
  function mulberry32(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  /* Procedural source mark (no external image): ring, sun, mountains.
     Grays are deliberate — each luminance band becomes a ramp glyph.
     Production: draw the real logo <img>/SVG here instead. */
  function drawSource() {
    var c = document.createElement('canvas'); c.width = c.height = 480;
    var x = c.getContext('2d');
    x.fillStyle = '#000'; x.fillRect(0, 0, 480, 480);
    x.save();
    x.beginPath(); x.arc(240, 230, 142, 0, Math.PI * 2); x.clip();
    var sky = x.createLinearGradient(0, 88, 0, 372);
    sky.addColorStop(0, '#3d3d3d'); sky.addColorStop(1, '#171717');
    x.fillStyle = sky; x.fillRect(98, 88, 284, 284);
    x.fillStyle = '#fff';
    [[150,140,5],[185,112,4],[128,205,4],[355,120,4]].forEach(function (s) {
      x.beginPath(); x.arc(s[0], s[1], s[2], 0, Math.PI * 2); x.fill();
    });
    x.beginPath(); x.arc(322, 158, 40, 0, Math.PI * 2); x.fill();       /* sun */
    x.fillStyle = '#6e6e6e';                                              /* back range */
    x.beginPath(); x.moveTo(98, 372); x.lineTo(205, 205); x.lineTo(275, 300);
    x.lineTo(330, 225); x.lineTo(382, 372); x.closePath(); x.fill();
    x.fillStyle = '#a9a9a9';                                              /* front range */
    x.beginPath(); x.moveTo(98, 372); x.lineTo(180, 255); x.lineTo(250, 340);
    x.lineTo(300, 275); x.lineTo(382, 372); x.closePath(); x.fill();
    x.fillStyle = '#fff';                                                 /* snow cap */
    x.beginPath(); x.moveTo(180, 255); x.lineTo(198, 282); x.lineTo(180, 292);
    x.lineTo(164, 280); x.closePath(); x.fill();
    x.fillStyle = '#d0d0d0'; x.fillRect(98, 356, 284, 16);                /* horizon */
    x.restore();
    x.strokeStyle = '#e6e6e6'; x.lineWidth = 26;                          /* ring */
    x.beginPath(); x.arc(240, 230, 155, 0, Math.PI * 2); x.stroke();
    return c;
  }

  /* Rasterise: downsample source to cols x rows (row squash 0.5 because
     monospace cells are ~2x tall as wide), luminance -> ramp index,
     per-cell fixed threshold = row + jitter + luminance. */
  function buildCells() {
    var cols = window.innerWidth < 720 ? 52 : 88;
    var rows = Math.round(cols * 0.5);
    loader.style.setProperty('--cols', cols);
    var src = drawSource();
    var c = document.createElement('canvas'); c.width = cols; c.height = rows;
    var x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(src, 0, 0, cols, rows);
    var px = x.getImageData(0, 0, cols, rows).data;
    var rand = mulberry32(1337);
    var cells = new Array(cols * rows);
    for (var row = 0; row < rows; row++) {
      for (var col = 0; col < cols; col++) {
        var i = row * cols + col, p = i * 4;
        var lum = (0.299 * px[p] + 0.587 * px[p + 1] + 0.114 * px[p + 2]) / 255;
        lum = clamp01((lum - 0.04) / 0.92);            /* contrast stretch */
        var glyph = Math.round(Math.pow(lum, 0.85) * (RAMP.length - 1));
        cells[i] = {
          glyph: glyph,
          t: clamp01(0.62 * (row / Math.max(rows - 1, 1)) + 0.22 * rand() + 0.16 * (1 - lum))
        };
      }
    }
    return { cells: cells, cols: cols, rows: rows };
  }

  /* One <pre> textContent rebuild per frame — never per-cell DOM nodes.
     Develop ramp: a cell just past its threshold inks in through
     lighter glyphs instead of blinking straight to its final glyph. */
  function render(grid, progress) {
    var lines = new Array(grid.rows);
    for (var row = 0; row < grid.rows; row++) {
      var line = '';
      for (var col = 0; col < grid.cols; col++) {
        var cell = grid.cells[row * grid.cols + col];
        if (cell.glyph === 0 || progress < cell.t) { line += ' '; continue; }
        var d = progress - cell.t;
        var idx = d >= DEVELOP ? cell.glyph
          : Math.max(1, Math.floor(cell.glyph * (d / DEVELOP)));
        line += RAMP[idx];
      }
      lines[row] = line;
    }
    art.textContent = lines.join('\n');
  }

  /* DEMO ONLY: simulated asset promises. Production replaces these with
     real loads (img.decode(), model/texture fetches). One rejects on
     purpose: a failed asset counts as done, it never blocks the gate. */
  function simulated(label, ms, weight, fail) {
    return { label: label, weight: weight, promise: new Promise(function (res, rej) {
      setTimeout(fail ? rej : res, ms);
    }) };
  }
  function loadTasks() {
    return [
      { label: 'Fonts', weight: 2,
        promise: document.fonts ? document.fonts.ready : Promise.resolve() },
      simulated('Hero media', 650, 3),
      simulated('Mark texture', 1050, 2),
      simulated('Ambient loop', 1250, 1, true),
      simulated('Case index', 1750, 2)
    ];
  }

  var running = false;
  function run(returnFocusTo) {
    if (running) return;
    running = true;
    var grid = buildCells();
    loader.classList.remove('is-done', 'is-leaving');
    hero.classList.remove('is-revealed');
    if ('inert' in hero) hero.inert = true;
    render(grid, reduced ? 1 : 0);              /* reduced: finished art, no print */
    statusEl.textContent = 'Printing mark';

    var tasks = loadTasks();
    var total = tasks.reduce(function (s, t) { return s + t.weight; }, 0);
    var doneWeight = 0, deadlineHit = false, shown = 0, lastPct = -1;
    var start = performance.now();
    tasks.forEach(function (task) {
      var settle = function () {
        doneWeight += task.weight;
        statusEl.textContent = task.label + ' ready';
      };
      task.promise.then(settle, settle);        /* failure counts as done */
    });
    var deadline = setTimeout(function () { deadlineHit = true; }, DEADLINE_MS);

    function finish() {
      clearTimeout(deadline);
      render(grid, 1);
      countEl.textContent = '100%';
      bar.setAttribute('aria-valuenow', '100');
      statusEl.textContent = 'Ready';
      try { sessionStorage.setItem(SESSION_KEY, '1'); } catch (e) { /* private mode */ }
      if ('inert' in hero) hero.inert = false;
      hero.classList.add('is-revealed');        /* hero rises as sheet leaves */
      loader.classList.add('is-leaving');
      setTimeout(function () {
        loader.classList.add('is-done');
        loader.classList.remove('is-leaving');
        running = false;
        if (returnFocusTo) returnFocusTo.focus();
      }, reduced ? 200 : 880);
    }

    (function frame() {
      var elapsed = performance.now() - start;
      var target = deadlineHit ? 1 : doneWeight / total;
      var ready = target >= 1 && elapsed >= MIN_MS;
      var effective = ready ? 1 : Math.min(target, 0.99);
      shown = reduced ? effective : shown + (effective - shown) * 0.12;
      if (ready && shown > 0.995) { finish(); return; }
      if (!reduced) render(grid, shown);
      var pct = Math.min(99, Math.round(shown * 100));   /* never 100 early */
      if (pct !== lastPct) {                              /* throttled a11y update */
        lastPct = pct;
        countEl.textContent = pct + '%';
        bar.setAttribute('aria-valuenow', String(pct));
      }
      requestAnimationFrame(frame);
    })();
  }

  /* Once per session; ?replay and the hero button are the demo override. */
  var seen = false;
  try { seen = sessionStorage.getItem(SESSION_KEY) === '1'; } catch (e) { /* ignore */ }
  var forceReplay = new URLSearchParams(window.location.search).has('replay');
  if (seen && !forceReplay) {
    hero.classList.add('is-revealed');          /* skip gate, hero just there */
  } else {
    run(null);
  }
  document.getElementById('replay').addEventListener('click', function (e) {
    run(e.currentTarget);
  });
})();
</script>
</body>
</html>
```

Variants: block ramp ` ░▒▓█` for a poster register (fewer, heavier
glyphs — drop cols ~20% so it still reads); colour-per-cell via one
canvas `fillText` pass instead of `<pre>` (sample source RGB per cell,
ink = source colour) when the mark's colour must survive; portrait
source only at ≥96 cols with aggressive contrast stretch and a
silhouette test at arm's length; exit hand-off to `19-curved-wipe`
sheet instead of the plain slide when the site already owns that
transition; bottom-up or centre-out print by swapping the row term
(`1−rowFrac`, or distance-from-centre) — keep jitter and luminance
terms so the front stays ragged.

## Mobile / touch

- 52 cols on phone, glyphs sized from `min(86vw,600px)` so the mark
  fills the width and reads at arm's length; test the silhouette,
  drop detail — logo/mark beats portrait.
- Overlay is `100svh`-safe via fixed inset; counter and status stack
  in the bottom row without colliding at 360px.
- No touch interaction needed; the gate never traps scroll after exit
  (overlay `display:none`, hero `inert` removed).
- Build the grid once from initial width; do not rebuild on resize
  mid-load — new thresholds would restart the print front.

## Accessibility / reduced motion

- Art `<pre>` is `aria-hidden`; meaning is never in the glyphs.
- Progress exposed via `role="progressbar"` with `aria-valuenow`
  updated only when the integer percent changes (throttled); the big
  visual counter is `aria-hidden` so it is not double-announced.
- `prefers-reduced-motion`: finished art immediately, counter jumps
  with real progress (no easing, no print), min-display dropped,
  exit is a ≤200ms fade, hero lines appear without travel. Deadline
  still applies — reduced motion never means a longer wait.
- Hero is real DOM under the overlay, `inert` only while covered;
  focus is never stolen on first load, and replay returns focus to
  the replay button. `<noscript>` hides the overlay outright.

## Performance

Grid ≤ 88×44 ≈ 3.9k cells; one string rebuild + one `textContent`
write per frame is trivial — the cost is layout of the `<pre>`, kept
cheap by `white-space:pre` and a single text node. Never per-cell
spans (thousands of DOM nodes = layout thrash). Rasterise once at
build (`getImageData` on a cols×rows canvas); source canvas is
480² procedural, no image decode on the critical path. Inline the
loader CSS/JS in the document — a preloader that loads late is a
blank page. Stop the rAF loop at finish; nothing runs after exit.

## Do / Don't

- Do fix thresholds once, seeded. Unseeded per-frame randomness makes
  cells flicker in and out — the exact AI-slop tell.
- Do drive art and counter from the same progress number; two clocks
  always drift apart visibly.
- Do count failed assets as done and enforce the deadline; a hung
  font must never hold the site hostage.
- Do keep the real hero in the DOM under the overlay (SEO/LCP), and
  skip the gate on repeat views within the session.
- Don't fake progress: no timer that runs to 100% regardless of
  loading, no counter ahead of real work, no stretching a fast load
  into a 3s show (min display only lets the art read).
- Don't show 100% before ready, and don't rebuild the grid on resize.
- Don't use a detailed photo at phone cols; if the silhouette does
  not read in 52 characters, simplify the source, not the ramp.

## Combination notes

One intro gate per site. Pairs with: `19-curved-wipe` for the exit
sheet, `design-md` identity tokens (rebind void/ink/accent and the
mark itself), `text-reveal` hero headline rising as the sheet leaves,
`micro-interactions` layer after reveal. Router: loading gate with
art = ascii-preloader; exit sheet alone = curved-wipe; headline
decode = text-scramble; continuous photo dot-field = halftone-shader;
strokes drafting on scroll = blueprint-line-draw. The playbook-level
preloader deadline rule (`3d-product-site-playbook`) routes here for
the recipe.

## What changed / spotted-source note

Pack #11 (2026-12-17), from Den Kravchu's "9 web effects that make
sites feel alive" reel, ASCII preloader slot (per-character
thresholds, top-down print, % counter). No prompts, code or assets
copied; reel internals unknown and not claimed. Mechanism rebuilt
from the canonical references above; threshold weights, develop
window, deadline/min values are synthesis [S]. Demo asset promises
are simulated and labelled as such in the recipe — production wires
the same progress system to real loads. Dedup: NEW — no library
skill does image-to-ASCII rasterisation + per-cell threshold reveal
+ honest loading contract (checked 19-curved-wipe, text-scramble,
halftone-shader, blueprint-line-draw, 3d-product-site-playbook).
