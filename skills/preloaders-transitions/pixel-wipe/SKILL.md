---
name: pixel-wipe
description: "Build a pixel wipe page/scene transition \u2014 an opaque grid of square cells covers the frame in a ragged wave (directional delay front plus 25\u201345% per-cell jitter), content swaps at full cover, cells reveal the new scene; cover leg 0.55\u20130.85s, total cycle 1.2\u20131.9s, 48\u201372px cells capped at ~900 nodes. One transition language per site; never delay requested content beyond ~1s to first reveal; reduced motion gets instant swap or \u2264200ms crossfade."
---

# Pixel Wipe

A full-viewport overlay grid of opaque square cells. On a scene/page change
the cells pop in with a delay field that has a directional front plus
per-cell randomness — a *ragged wave*, not a straight edge and not pure
random flicker — until the frame is covered. Content swaps underneath at
full cover, then the cells leave to reveal the new scene. Flat brand colour
makes the transition itself a graphic signature: digital, blocky,
playful-technical. This is the discrete-grid sibling of curved-wipe's cloth
sheet. Combine with at most 3–4 other effects per page; this owns the
transition slot, so it is the only page-transition effect on the site.

## When to use

- Page transitions and major scene/chapter changes on portfolio, agency,
  game and tech sites.
- Section-divider band variant (a few rows tall, cells recoloured with sparse
  accents) between chapters.
- Brands whose language is already pixel/block/grid — the transition becomes
  recognisable.

## When NOT to use

- Elegant/editorial registers — that is curved-wipe (one sheet, curved edge).
- In-section decoration or hover feedback; this is a between-states effect.
- Content the user asked for must appear fast: never >~1s to first reveal.
- Alongside another page-transition language on the same site. Pick one.

## Reference examples

- Codrops — Pixel Transition Effects (Manoela Ilic): six demos varying
  stagger origin/direction, 8×14 cell overlay scales in, swaps, scales away.
  https://tympanus.net/Development/PixelTransition/ — *opened via a
  third-party summary page; grid size snippet-level, mechanic confirmed.*
- Block Reveal Page Transition: fixed fullscreen grid of 60px blocks, random
  stagger flicker (stagger amount 0.5s, per-block 0.05s), swap, flicker out.
  https://motionprompts.dev/component/block-reveal-page-transition/ —
  *snippet-level constants.*
- Codrops — Minimal Architecture Studio: pixel transition between sections,
  25×6 grid band, shuffled accent cells, 0.05s cell duration.
  https://tympanus.net/codrops/2026/10/09/architecture-studio-astro-gsap/ —
  *snippet-level.*
- Enrichr pixel-grid transition (CodePen, adapted from Codrops MIT): jitter
  parameter in the delay field, reduced motion skips cells, focus moves to
  the new view. https://codepen.io/Enrichr-Dev/pen/XJMoBQp — *snippet-level.*
- GSAP Staggers docs: grid stagger mechanics.
  https://gsap.com/resources/getting-started/Staggers/ — *snippet-level.*

Den Kravchu / GetLayers internals are never claimed; numbers come from the
equivalents above or are labelled synthesis.

## Design tokens

| Token | Value |
|---|---|
| Cell size | 48–72px desktop (60px canonical); cols 14–32 |
| Grid build | `cols=ceil(w/cell)`, `rows=ceil(h/cell)+1`, centred overhang |
| Wave span (delay spread) | 0.35–0.6s |
| Jitter | 25–45% of wave span, per-cell random (synthesis) |
| Delay field | `delay = waveSpan × d + jitterSpan × rand`, `d` = normalised projected distance |
| Cell duration | scale 0.15–0.3s `expo.out`; flicker variant ~0.05s linear |
| Cover hold | 0–0.3s (swap + optional destination label) |
| Reveal leg | same field, same or reversed direction, ≤ cover duration |
| Cell overlap | scale to 1.01–1.03 or +1px size to kill hairlines |
| Total cycle | ≈1.2–1.9s |
| Cell budget | ≤~900 DOM nodes; scale cell size up on large viewports |
| Colour | one flat brand colour; or ground + sparse accents; never a gradient |

The delay field is the effect. Pure directional distance = tidy staircase
(reads as a chart). Pure random = flicker curtain (glitch). The ragged wave
lives between, at 25–45% jitter.

## Build recipe

Complete working example: two scenes, click swaps with a diagonal ragged
wave. Vanilla WAAPI, no dependency. (GSAP equivalent:
`stagger:(i)=> waveSpan*d(i) + jitter*Math.random()`.)

```html
<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Pixel Wipe</title>
<style>
  *{margin:0;box-sizing:border-box}
  body{font-family:system-ui,sans-serif;background:#0e0e12;color:#f2f2f5}
  .scene{min-height:100svh;display:grid;place-content:center;gap:16px;text-align:center;padding:24px}
  .scene[hidden]{display:none}
  h1{font-size:clamp(40px,8vw,96px);letter-spacing:-.02em}
  button{font:inherit;padding:12px 22px;border:0;border-radius:999px;background:#ff2a1f;color:#fff;cursor:pointer}
  #wipe{position:fixed;inset:0;z-index:50;pointer-events:none;visibility:hidden}
  #wipe .cell{position:absolute;background:#ff2a1f;transform:scale(0)}
</style></head>
<body>
  <main>
    <section class="scene" id="scene-a"><h1 tabindex="-1">Scene A</h1>
      <p>Click to pixel-wipe to Scene B.</p><button data-go="scene-b">Go to B</button></section>
    <section class="scene" id="scene-b" hidden><h1 tabindex="-1">Scene B</h1>
      <p>Same direction out reads as passing through.</p><button data-go="scene-a">Back to A</button></section>
  </main>
  <div id="wipe" aria-hidden="true"></div>
<script>
const wipe = document.getElementById('wipe');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let cells = [], cols = 0, rows = 0, cell = 60, busy = false;

function buildGrid() {
  const w = innerWidth, h = innerHeight;
  cell = Math.max(48, Math.ceil(Math.sqrt(w * h / 900))); // cap ~900 cells
  cell = Math.min(cell, 72);
  cols = Math.ceil(w / cell); rows = Math.ceil(h / cell) + 1;
  const ox = (w - cols * cell) / 2, oy = (h - rows * cell) / 2; // centred overhang
  wipe.innerHTML = ''; cells = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const el = document.createElement('div');
    el.className = 'cell';
    el.style.cssText = `left:${ox + c * cell}px;top:${oy + r * cell}px;width:${cell + 1}px;height:${cell + 1}px`;
    wipe.appendChild(el);
    cells.push({ el, c, r });
  }
}
buildGrid();
let resizeT; addEventListener('resize', () => { clearTimeout(resizeT); resizeT = setTimeout(() => { if (!busy) buildGrid(); }, 200); });

function leg(covering) {
  const waveSpan = 480, jitter = waveSpan * 0.35, dur = 220; // ms
  const maxD = cols + rows * 0.35;
  const anims = cells.map(({ el, c, r }) => {
    const d = (c + r * 0.35) / maxD;                    // diagonal front
    const delay = waveSpan * d + jitter * Math.random(); // ragged edge
    return el.animate(
      covering ? [{ transform: 'scale(0)' }, { transform: 'scale(1.02)' }]
               : [{ transform: 'scale(1.02)' }, { transform: 'scale(0)' }],
      { duration: dur, delay, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' });
  });
  return Promise.all(anims.map(a => a.finished.catch(() => {})));
}

async function transitionTo(id) {
  if (busy) return; busy = true;
  const next = document.getElementById(id);
  const current = document.querySelector('.scene:not([hidden])');
  if (reduced.matches) {                       // no cell travel at all
    current.hidden = true; next.hidden = false;
    next.querySelector('h1').focus({ preventScroll: true }); busy = false; return;
  }
  wipe.style.visibility = 'visible';
  wipe.style.pointerEvents = 'auto';           // block double navigation
  await leg(true);                             // cover
  current.hidden = true; next.hidden = false;  // swap at full cover
  await new Promise(r => setTimeout(r, 120));  // hold ≤300ms
  await leg(false);                            // reveal, same direction
  wipe.style.visibility = 'hidden';
  wipe.style.pointerEvents = 'none';
  next.querySelector('h1').focus({ preventScroll: true });
  busy = false;
}
document.querySelectorAll('[data-go]').forEach(b =>
  b.addEventListener('click', () => transitionTo(b.dataset.go)));
</script>
</body></html>
```

Flicker variant: set `waveSpan = 0`, `jitter = 500`, animate opacity with
`duration: 50, easing: 'linear'` — the random LED curtain. Same grid, same
contract; it is a variant of this skill, not a separate effect.

## Mobile / touch replacement

No hover involved, so it ports directly — shrink the work: cols ≈10–14
portrait (cell 36–48px), wave span at the low end (0.3–0.45s), rebuild the
grid on resize/orientation (debounced, never mid-transition). Low-end
devices: the opacity flicker variant is cheaper than scaling hundreds of
nodes.

## Accessibility

- `prefers-reduced-motion`: no cell travel — instant swap or ≤200ms
  crossfade (recipe does instant swap).
- Overlay is decorative: `aria-hidden="true"`; pointer-events block clicks
  only during cover and must release even if interrupted.
- Focus management is part of the transition: after reveal, focus moves to
  the new view's heading/first control; never leave focus on a removed node.
- Photosensitivity: flicker cells change once on, once off — no strobing
  loops, no high-contrast black/white alternation, never loop ambiently.
- Navigation works with JS off / transition removed; it enhances, never gates.

## Performance

- DOM cost is the budget: 60px cells at 1080p ≈576 nodes, at 4K ≈2300 — cap
  at ~900 by scaling cell size up (recipe does this).
- Animate only `transform`/`opacity`; build once, reuse; `visibility:hidden`
  between transitions so it costs no compositing.
- Very fine grids: one canvas drawing rects from the same delay field —
  cheaper than thousands of nodes, loses per-cell CSS theming.

## Do / Don't

- Do keep cells square and over-sized by 1px / scale 1.02 — hairline gaps at
  fractional DPRs leak the old scene through the "full" cover.
- Do pick direction grammar per site: same-direction = passing through,
  reversed reveal = curtain. Keep it consistent.
- Do use one flat brand colour (sparse accents max).
- Don't gradient the cells; it fights the block read.
- Don't hold at full cover longer than the swap needs (≤0.3s).
- Don't run two transition languages on one site.

## Combination notes

Router rules:
- *One sheet, curved edge, elegant* → curved-wipe. *Squares, ragged front,
  digital* → pixel-wipe.
- *Image sharpens from blocks on hover* → pixelate-on-move.
- *Portrait dissolves to grain and reforms in place* → grain-dissolve-reveal.
- *Scroll paints the next chapter over* → brushstroke-transition.
- Random-delay-only grid = this skill's flicker variant.

Counts as the page's transition language; hero effects inside scenes still
follow the 3–5-per-page, one-hero rule.

## What changed from the reel claim

The reel shows squares filling in a ragged wave; no parameters are claimed
from it. The 25–45% jitter band, 1.2–1.9s cycle, ~900-cell cap and hairline
guardrail are synthesis anchored on the cited equivalents (60px cells,
0.5s stagger amount, 0.05s flicker cells).
