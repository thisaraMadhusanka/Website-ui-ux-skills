---
name: blueprint-line-draw
description: "Build a technical drawing that drafts itself on scroll \u2014 construction guides first, then pen outlines, thin detail, dimension lines and mono annotations last, on a blueprint or graphite sheet with caption furniture. Every stroke is an open path with pathLength 1, delay stepped about 48ms, durations 0.35/0.6/1s by stroke class, total draw about 1.6s, hidden state gated on JS plus motion allowed so no-JS and reduced-motion visitors get the finished drawing. Picture sketches itself decoratively is svg-line-draw; a form tick is checkbox-check."
---

# Blueprint Line-Draw

A house elevation, chair schematic or product diagram draws itself stroke
by stroke the way a drafter would build it — faint construction guides,
then the main pen lines, then detail, then dimension lines and
annotations. The craft detail AI usually skips is the **drawing order**:
animate every stroke at once and it reads as an animated icon; sequence
guide → pen → detail → dimension → annotation and it reads as drafted.
Sheet furniture sells it — hairline border, caption strip
("Sheet A2 · 1:100"), mono dimension labels.

## When to use

- Architecture, furniture, engineering, product-spec, process sections —
  anything whose brand is precision, craft or "designed properly".
- A quiet scroll moment beside copy (5fr/7fr split), process/how-it-works
  steps, spec callouts, about-the-workshop storytelling.
- Blueprint register (deep blue, white/cyan lines, grid underlay) or
  graphite register (warm paper, pencil ink).

## When NOT to use

- Decorative spot illustration sketching itself in then colouring — that
  is `svg-line-draw`, same dash primitive, organic register.
- Filled artwork or design-tool exports. Fills cannot draw; redraw the
  subject as open stroked paths or pick another effect.
- More than ~40 strokes per sheet — split into sheets or simplify.
  Beyond that the draw becomes noise and delays balloon.
- Essential information carried only inside the drawing. Dimensions are
  flavour; the real spec lives in adjacent DOM copy.

## Reference examples

Spotted in prompt-library free previews (pack #9); mechanism rebuilt
from canonical sources, no artwork/prompts copied. Checked 2026-12-14.

- we.inc SVG line-drawing collection,
  we.inc/components/collections/svg-line-drawing-animation [opened] —
  7 CSS-only pieces incl. architect house elevation (~30 strokes, ~1.6s)
  and blueprint chair with dimensions (~20 strokes, ~1.5s); stroke
  hierarchy, widths and duration classes below from the opened page.
- iconstash stroke-dasharray guide [snippet] — getTotalLength() route,
  pathLength="1" zero-JS route, CSS scroll() timeline option.
- socialcatnip Webflow draw-on [snippet] — 1.6–2s,
  cubic-bezier(.65,0,.35,1), scroll-into-view mapping.

## Design tokens

| Token | Value |
|---|---|
| Stroke authoring | Open paths only, no fills, round caps/joins; every path `pathLength="1"`, `stroke-dasharray:1` |
| Hierarchy | Guide 0.8 width @ 0.32 opacity → pen 1.5–1.8 → thin detail 1.0–1.1 → dimension lines → annotation text (fade + 4px rise, never drawn) |
| Delay step | Stroke index × ~48ms, ordered by drafting sequence, not DOM convenience |
| Durations | Quick 0.35s (ticks, hatching) · base 0.6s · slow 1.0s (long lines) |
| Easing | cubic-bezier(.5,.05,.3,1) — pen accelerates, settles |
| Total draw | 1.4–1.8s for 20–30 strokes, overlapping, never serial one-at-a-time |
| Annotations | Fade 0.5s starting ~70% through the draw; mono, letterspaced, AA contrast on sheet ground |
| Sheet | Hairline border, caption strip ("Sheet A2 · 1:100"), optional grid underlay (blueprint) |
| Trigger | IntersectionObserver at ~35% visibility sets `data-run`; pause off-screen; optional replay button |
| Hidden state | Only under JS + `prefers-reduced-motion: no-preference`; everyone else gets finished drawing |
| Circles | Rotate -90° so the draw starts at top; group hatching/ticks into one multi-subpath path for texture beats |

## Build recipe

Complete live-site section — copy left, sheet right, house elevation
drafting itself on scroll into view, replay button, finished drawing for
no-JS/reduced-motion. Pure CSS animation; JS only adds the trigger class.

```html
<section class="bp">
  <div class="bp-copy">
    <p class="bp-eyebrow">How we build</p>
    <h2>Drawn before it is built.</h2>
    <p>Every project starts as a measured drawing — guides, structure,
       dimensions — so the build has nothing left to guess.</p>
    <button class="bp-replay" type="button">Replay drawing</button>
  </div>
  <figure class="bp-sheet" data-bp>
    <svg viewBox="0 0 640 440" role="img"
         aria-label="Line drawing of a house elevation with dimensions">
      <!-- construction guides -->
      <path class="g" style="--d:0ms"   pathLength="1" d="M70 360 H570"/>
      <path class="g" style="--d:48ms"  pathLength="1" d="M320 40 V360"/>
      <path class="g" style="--d:96ms"  pathLength="1" d="M140 360 V150 M500 360 V150"/>
      <!-- main pen -->
      <path class="p" style="--d:200ms" pathLength="1" d="M140 360 V190 L320 90 L500 190 V360"/>
      <path class="p" style="--d:300ms" pathLength="1" d="M110 200 L320 78 L530 200"/>
      <path class="p" style="--d:420ms" pathLength="1" d="M140 360 H500"/>
      <!-- detail -->
      <path class="t" style="--d:560ms" pathLength="1" d="M290 360 V260 H350 V360"/>
      <path class="t" style="--d:620ms" pathLength="1" d="M180 230 H250 V300 H180 Z M390 230 H460 V300 H390 Z"/>
      <path class="t" style="--d:700ms" pathLength="1" d="M215 230 V300 M180 265 H250 M425 230 V300 M390 265 H460"/>
      <path class="t" style="--d:780ms" pathLength="1" d="M430 150 V105 H462 V168"/>
      <!-- dimension lines -->
      <path class="t dim" style="--d:900ms" pathLength="1" d="M140 392 H500 M140 384 V400 M500 384 V400"/>
      <path class="t dim" style="--d:960ms" pathLength="1" d="M545 360 V90 M537 360 H553 M537 90 H553"/>
      <!-- annotations -->
      <text class="note" x="320" y="418" text-anchor="middle">9.6 m</text>
      <text class="note" x="566" y="228">5.4 m</text>
      <text class="note" x="150" y="176">PITCH 32°</text>
    </svg>
    <figcaption><span>Sheet A2</span><span>Elevation · 1:100</span></figcaption>
  </figure>
</section>
<style>
  .bp{display:grid;grid-template-columns:5fr 7fr;gap:clamp(1.5rem,4vw,4rem);
      align-items:center;padding:clamp(3rem,8vw,7rem) clamp(1.25rem,6vw,6rem);
      background:#0a2a4a;color:#eaf4ff}
  .bp-eyebrow{font:600 .72rem/1 ui-monospace,monospace;letter-spacing:.22em;
      text-transform:uppercase;color:#7fd4ff}
  .bp h2{font-size:clamp(2rem,4.5vw,3.4rem);line-height:1.05;margin:.6rem 0 1rem}
  .bp-replay{margin-top:1.4rem;min-height:44px;padding:.6rem 1.1rem;cursor:pointer;
      background:transparent;color:#eaf4ff;border:1px solid #7fd4ff;border-radius:999px;
      font:600 .8rem ui-monospace,monospace;letter-spacing:.08em}
  .bp-sheet{margin:0;border:1px solid rgba(127,212,255,.45);border-radius:6px;
      padding:1rem 1rem .6rem;
      background:
        linear-gradient(rgba(127,212,255,.07) 1px,transparent 1px),
        linear-gradient(90deg,rgba(127,212,255,.07) 1px,transparent 1px),
        #0d3358;
      background-size:28px 28px}
  .bp-sheet svg{display:block;width:100%;height:auto}
  .bp-sheet path{fill:none;stroke:#eaf4ff;stroke-linecap:round;stroke-linejoin:round}
  .bp-sheet .g{stroke-width:.8;opacity:.32}
  .bp-sheet .p{stroke-width:1.7}
  .bp-sheet .t{stroke-width:1.05}
  .bp-sheet .dim{stroke:#7fd4ff}
  .bp-sheet .note{fill:#bfe6ff;font:600 13px ui-monospace,monospace;letter-spacing:.14em}
  .bp-sheet figcaption{display:flex;justify-content:space-between;padding-top:.6rem;
      border-top:1px solid rgba(127,212,255,.3);
      font:600 .68rem ui-monospace,monospace;letter-spacing:.2em;text-transform:uppercase;
      color:#9fd8ff}
  @media (max-width:760px){.bp{grid-template-columns:1fr}}
  /* hidden state only when JS runs and motion is welcome */
  @media (prefers-reduced-motion:no-preference){
    .js .bp-sheet:not([data-run]) path{stroke-dasharray:1;stroke-dashoffset:1}
    .js .bp-sheet:not([data-run]) .note{opacity:0}
    .js .bp-sheet[data-run] path{stroke-dasharray:1;
      animation:bp-draw .6s cubic-bezier(.5,.05,.3,1) both;animation-delay:var(--d,0ms)}
    .js .bp-sheet[data-run] .g{animation-duration:.35s}
    .js .bp-sheet[data-run] .p{animation-duration:1s}
    .js .bp-sheet[data-run] .note{animation:bp-note .5s ease-out both;animation-delay:1.05s}
    .js .bp-sheet[data-paused] path,.js .bp-sheet[data-paused] .note{
      animation-play-state:paused}
  }
  @keyframes bp-draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
  @keyframes bp-note{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
</style>
<script>
(function () {
  'use strict';
  document.documentElement.classList.add('js');
  var sheet = document.querySelector('[data-bp]');
  if (!sheet) return;
  var replay = document.querySelector('.bp-replay');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) { if (replay) replay.hidden = true; return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) sheet.setAttribute('data-run', '');
      sheet.toggleAttribute('data-paused', !e.isIntersecting);
    });
  }, { threshold: 0.35 });
  io.observe(sheet);
  if (replay) replay.addEventListener('click', function () {
    sheet.removeAttribute('data-run');
    void sheet.getBoundingClientRect(); /* restart CSS animations */
    sheet.setAttribute('data-run', '');
  });
})();
</script>
```

Graphite register: swap grounds to warm paper (`#f4efe6`), ink to
`#2b2620`, drop the grid or keep it at 4% ink, caption in pencil grey.
Scroll-scrub variant (pen follows scroll progress) exists — use
sparingly, the drawing must still complete; CSS `animation-timeline:
scroll()` is progressive enhancement only, never the only route.

## Mobile / touch

Sheet stacks under copy at ≤760px (5fr/7fr → 1fr). SVG scales fluidly
but stroke widths are viewBox units — check thin strokes render ≥1px at
360px wide or bump widths ~1.4× on small screens. No hover dependency;
replay is a real button, ≥44px target. Draw triggers once on entry;
don't re-run on every scroll pass.

## Accessibility / reduced motion

SVG carries `role="img"` + aria-label summary, or `aria-hidden` when
adjacent copy already says it. Annotation text is real SVG text but
never the only home of essential info. Reduced motion and no-JS get the
finished drawing instantly — hidden state is gated on JS + no-preference,
so there is never a blank sheet. Guide lines are decorative-exempt;
annotation labels must pass AA on the sheet ground.

## Performance

Lightest effect in the pack — ~3.1–3.7KB gzipped CSS-only per piece,
dashoffset repaint on ~30 strokes for ~1.6s, then zero running cost.
No length measuring in JS (`pathLength="1"`), no rAF loop. Avoid
animating dashoffset on huge filled paths; keep stroke count sane.

## Do / Don't

- Do order delays by drafting logic — guides, structure, detail,
  dimensions, notes — even if the DOM order differs.
- Do overlap strokes (48ms step, 0.35–1s durations); serial
  one-at-a-time drawing feels like a loading bar.
- Do keep sheet furniture — border, caption, scale — it is half the read.
- Don't draw annotation text; fade it in like a label being placed.
- Don't hide the drawing behind JS-only state without the motion gate.
- Don't use it for logos/icons sketching in — that is `svg-line-draw`.

## Combination notes

Supporting effect, not a hero: pairs with one hero effect and the micro
layer freely. Multiple sheets down a page are fine if each draws once
on entry — stagger sheets, never run two draws in one viewport. Counts
as neither heavy nor pointer-chasing. Router: tick in a form =
`checkbox-check`; artwork sketches itself = `svg-line-draw`; dimensioned
technical sheet = this; circle orbit statement = `orbit-statement`.

## What changed / spotted-source note

Spotted in prompt-library free previews (pack #9); no prompts, artwork
or code copied — house elevation above is original geometry built to the
researched system (hierarchy, widths, delay step and duration classes
from the opened we.inc collection). Family decision vs `svg-line-draw`:
separate skills, cross-referenced — same dash primitive, different
register and choreography contract.
