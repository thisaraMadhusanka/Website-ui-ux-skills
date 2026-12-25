---
name: dot-matrix-icons
description: Build dot-matrix icons — feature-card icons constructed from a 16x16 dot grid over a faint matrix bed (off-dots at 8-14% opacity), blooming in by distance-from-centre stagger (total under 0.9s, slight back-out overshoot) once on scroll into view, then morphing to a second icon on hover/focus by grid index (same 256 dots grow/shrink between shapes, 0.45s). Use for 4-6 feature, service or empty-state icons at 56px and up with a text label carrying the meaning; never for nav/tab glyphs, icon-only controls, or meaning carried by dots alone. Includes a loader mode (pack #13): 3x3/5x5 dot-grid indeterminate loader (wave/spiral/rain/ripple/scan/bars delay-order patterns, ~1.2-1.5s cycle), determinate progress fill and check/cross resolve tier, progressbar a11y.
---

# Dot-Matrix Icons — icons that grow out of a dot grid

The primary motion is an icon assembling itself dot by dot. The **secondary craft detail is
the matrix bed**: the off-dots never fully disappear — they sit at 8–14% opacity as a faint
grid the icon lives in, so the resting icon still shows its construction, like an LED sign
between messages. A plain fade-in of a normal glyph is what AI gives by default; the bed plus
the distance-ordered bloom is the ask. The hover morph falls out of the construction for
free: both shapes share one grid, so dot *i* simply grows or shrinks to become the second
icon — no path morphing, no crossfade, no correspondence problem.

This is a component-level micro-interaction, routed by the `micro-interactions` skill. Many
per page are fine; one craft detail per component; at most 6 icons animating in one viewport.

## When to use

- A feature / service / capability grid of 4–6 cards, each icon 56–96px with a heading and
  a line of text under it. This is the home case; the recipe below is exactly that grid.
- Empty states, onboarding steps, pricing-tier markers — anywhere an icon is big enough
  (≥56px) for 16 columns of dots to read, and a label sits next to it.
- Tech, audio, LED/signage, developer-tool or retro-computing brands where a dot grid is
  already in the visual language; the bed then doubles as brand texture.
- A logo-ish mark or section emblem that should assemble once when scrolled to, then sit
  still. Entrance only, no hover morph needed.
- Pairs with a natural second shape (shield→check, bars→trend, cloud→upload, gear→sliders,
  chat→heart, bolt→star) when the card is a link and hover/focus can preview the payoff.

## When NOT to use

- Nav, tab-bar, toolbar or list-row icons (16–24px): 16 columns across 20px is mush, and
  these glyphs must be instant. Use a normal icon set; state swaps there are `icon-swap`
  territory, and even that excludes tab/nav icons.
- Icon-only controls (play, close, menu, like): the meaning must never be dots-only, the
  morph would fight the control's own state, and the hit target wants a solid glyph.
- More than ~6 icons animating in one viewport, or a long icon list where every row blooms
  on scroll — the stagger stops being craft and becomes a loading delay. Cap it, or bloom
  only the first grid on the page and render later icons finished.
- Detailed or brand-recognition-critical marks (a real logo, a face, a product silhouette
  with fine features): at 16×16 only bold silhouettes survive. Sample at 24×24 if you must,
  and accept the canvas switch that comes with it (see Performance).
- When the card already has a craft detail (magnetic lean, tilt, spotlight border): one
  detail per component. Pick the dots *or* the card effect, not both.
- As a loading spinner substitute: a looping bloom reads as "wait", not as an icon. If it
  loops, it is a preloader — different skill, different contract.

## Reference examples

Honesty labels: this skill comes from a Den / GetLayers reel slot ("icons formed by dots
that grow/light in sequence"). The reel's internals — grid size, timings, easing, whether a
bed is even shown — were not observable and are **never claimed below**. Every parameter is
synthesis, scaled down for icons from the one public equivalent that could be checked.

- LogoAnimator, dot-matrix logo motions (glide-in and siblings) — **snippet-level only**.
  Per-dot delay stagger with scale/fade tracks and animated-SVG export; total stagger runs
  ~1.5–2.8s across the grid at logo size. That is far too slow for a 72px feature icon, so
  the recipe compresses the same mechanism to a ≤0.9s entrance and a 0.45s morph. No values
  are copied from it; it only confirms the mechanism (per-dot delay + scale/opacity tracks)
  is how production dot-matrix marks are built. https://logoanimator.app/animations/glide-in
- Everything else — 16×16 grid, bed at 8–14%, centre-bloom ordering, morph by grid index —
  is this skill's own synthesis for the icon scale, marked [S] in the research notes. Treat
  the tokens as a starting point to tune against your brand's type and spacing, not as
  measured reference values.

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Grid | 16×16 default | 12×12 for chunkier/retro, 24×24 only with canvas (576 dots/icon) |
| Dot radius | 0.32 × pitch | Visible gap between dots is the whole look; ≥0.42 reads as a solid blob with holes |
| Display size | 56–96px (72–80px sweet spot) | At 80px, pitch = 5px, dot Ø ≈ 3.2px; below 56px the bed turns to noise |
| Matrix bed | Off-dots at 8–14% opacity, scale 0.5 | The craft detail. 11% in the recipe; darker surfaces take the top of the range |
| Entrance order | Delay by distance from grid centre (bloom) | Alternatives: corner cascade, diagonal scan, seeded-random sparkle — one order per page |
| Entrance timing | Stagger span 500ms + 360ms per dot = ≤0.9s total | Per-dot ease `cubic-bezier(.34,1.56,.64,1)` (back-out, slight overshoot ≈ GSAP `back.out(1.7)`) |
| Morph timing | 450ms, delay by distance from centre over a 220ms span | Same centre origin as the entrance so the two motions rhyme |
| Card stagger | 70ms between cards in the same row/batch | Grid reads left-to-right; never stagger so much the last card feels late |
| Trigger | IntersectionObserver, threshold 0.35, **once only** | Unobserve after firing; scrolling back up never replays the bloom |
| Concurrent cap | ≤6 icons animating per viewport | A 6-card grid is the max batch; later grids render finished or wait their turn |
| Colour | `currentColor`, one ink per icon | Optional accent shift on morph via `color` transition on the SVG; keep ≥3:1 against the card |

Authoring the bitmaps is half the craft:

- **Hand bitmap strings** (recipe default): 16 strings of 16 chars, `#` = on, `.` = bed.
  Filled silhouettes read best; negative-space details (a check cut out of a shield, dots
  cut out of a chat bubble) need ≥2 cells of width or they clog at display size.
- **Sampled**: draw an existing SVG path or image to an offscreen 16×16 canvas, threshold
  alpha/luminance at ~50%, emit the same strings. Fast for a whole icon set; always hand-
  clean the result — delete stray single dots, thicken 1-cell strokes, re-centre.
- Keep 1–2 cells of padding on every side so the bed frames the shape; a shape touching
  the grid edge looks cropped, not bold.
- Morph pairs share the grid and roughly the visual weight. Shield→check works because the
  check sits inside the shield's footprint; a tiny shape morphing to a huge one reads as a
  zoom, not a morph.
- Proof every icon at its real display size, in the bed, before shipping. If you have to
  squint at 72px, the silhouette is wrong — simplify the shape, don't enlarge the grid.

## Build recipe

Complete working example: a 6-card feature grid. Each card is a link; the icon blooms in
once on scroll, morphs to its pair on hover (fine pointer) or keyboard focus, and morphs
back on leave/blur. The same 256 `<circle>` elements serve both shapes — `data-a` /
`data-b` record which shape each grid index belongs to, and CSS does the rest.

```html
<section class="dmi-grid" aria-label="Features">
  <a class="dmi-card" href="#security" aria-labelledby="dmi-t1">
    <span class="dmi-icon" data-icon="shield" data-alt="check" aria-hidden="true"></span>
    <h3 id="dmi-t1">Security by default</h3>
    <p>Encryption in transit and at rest, audited every quarter.</p>
  </a>
  <a class="dmi-card" href="#speed" aria-labelledby="dmi-t2">
    <span class="dmi-icon" data-icon="bolt" data-alt="star" aria-hidden="true"></span>
    <h3 id="dmi-t2">Fast everywhere</h3>
    <p>Edge-cached responses under 100ms on every continent.</p>
  </a>
  <a class="dmi-card" href="#analytics" aria-labelledby="dmi-t3">
    <span class="dmi-icon" data-icon="bars" data-alt="trend" aria-hidden="true"></span>
    <h3 id="dmi-t3">Analytics that trend up</h3>
    <p>Live dashboards with week-over-week movement built in.</p>
  </a>
  <a class="dmi-card" href="#support" aria-labelledby="dmi-t4">
    <span class="dmi-icon" data-icon="chat" data-alt="heart" aria-hidden="true"></span>
    <h3 id="dmi-t4">Support that cares</h3>
    <p>Real humans, median first reply under fifteen minutes.</p>
  </a>
  <a class="dmi-card" href="#cloud" aria-labelledby="dmi-t5">
    <span class="dmi-icon" data-icon="cloud" data-alt="upload" aria-hidden="true"></span>
    <h3 id="dmi-t5">Cloud storage</h3>
    <p>Drag, drop, done — versioned backups on every upload.</p>
  </a>
  <a class="dmi-card" href="#settings" aria-labelledby="dmi-t6">
    <span class="dmi-icon" data-icon="gear" data-alt="sliders" aria-hidden="true"></span>
    <h3 id="dmi-t6">Tunable everything</h3>
    <p>Every limit, theme and workflow adjustable per workspace.</p>
  </a>
</section>

<style>
.dmi-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));
  gap:16px;max-width:1080px;margin:0 auto;padding:24px}
.dmi-card{display:block;padding:28px 24px;border:1px solid #e4e4e7;border-radius:16px;
  background:#fff;color:#18181b;text-decoration:none}
.dmi-card:focus-visible{outline:3px solid #4da3ff;outline-offset:3px}
.dmi-card h3{margin:18px 0 6px;font:600 18px/1.3 system-ui,sans-serif}
.dmi-card p{margin:0;font:400 15px/1.55 system-ui,sans-serif;color:#52525b}
.dmi-icon{display:block;width:80px;height:80px;color:#18181b;
  transition:color .45s ease}
.dmi-card:hover .dmi-icon,.dmi-card:focus-visible .dmi-icon{color:#4f46e5}
.dmi-icon svg{display:block;width:100%;height:100%}
/* Every dot: bed state by default, on state by shape membership. */
.dmi-icon circle{fill:currentColor;transform-box:fill-box;transform-origin:center;
  opacity:.11;transform:scale(.5);
  transition:transform .45s cubic-bezier(.34,1.4,.64,1),opacity .3s ease;
  transition-delay:var(--md,0ms)}
.dmi-icon circle[data-a="1"]{opacity:1;transform:scale(1)}
.dmi-icon.is-alt circle[data-a="1"]{opacity:.11;transform:scale(.5)}
.dmi-icon.is-alt circle[data-b="1"]{opacity:1;transform:scale(1)}
/* Entrance: JS arms the icon (on-dots collapsed into the bed), IO releases it. */
.dmi-icon.is-armed circle[data-a="1"]{opacity:0;transform:scale(0)}
.dmi-icon.is-in:not(.is-settled) circle{
  transition-duration:.36s;transition-delay:var(--d,0ms)}
@media (prefers-reduced-motion:reduce){
  .dmi-icon,.dmi-icon circle{transition:none}
}
</style>

<script>
const BITMAPS = {
  shield: [
    '................','................','....########....','..###########...',
    '..###########...','..###########...','..###########...','..###########...',
    '...##########...','....########....','....########....','.....######.....',
    '......####......','.......##.......','................','................'],
  check: [
    '................','................','................','...........###..',
    '...........###..','..........####..','.........####...','..##....####....',
    '..####.####.....','..########......','...######.......','....#####.......',
    '.....###........','................','................','................'],
  bolt: [
    '................','................','................','.........#......',
    '........#.......','.......##.......','......######....','.....#######....',
    '....#######.....','....######......','.......##.......','.......#........',
    '......#.........','......#.........','................','................'],
  star: [
    '................','................','.......##.......','.......##.......',
    '.......##.......','......####......','..############..','...##########...',
    '....########....','.....######.....','.....######.....','....########....',
    '....##....##....','....#......#....','................','................'],
  bars: [
    '................','................','................','...........###..',
    '...........###..','...........###..','.......###.###..','.......###.###..',
    '.......###.###..','..###..###.###..','..###..###.###..','..###..###.###..',
    '..###..###.###..','..###..###.###..','................','................'],
  trend: [
    '................','................','................','..........#####.',
    '..........#####.','...........####.','..........#####.','..........##.##.',
    '....####.###....','...########.....','..####.###......','.####...........',
    '.###............','................','................','................'],
  chat: [
    '................','................','....########....','..############..',
    '..############..','..############..','..##..#..#..##..','..##..#..#..##..',
    '..############..','..############..','..############..','....########....',
    '....###.........','....##..........','....#...........','................'],
  heart: [
    '................','................','................','....##....##....',
    '...####..####...','..############..','..############..','..############..',
    '...##########...','...##########...','....########....','.....######.....',
    '......####......','.......##.......','................','................'],
  cloud: [
    '................','................','................','........##......',
    '......######....','......#######...','.....########...','....#########...',
    '...###########..','..#############.','..#############.','..#############.',
    '...###########..','................','................','................'],
  upload: [
    '................','................','.......##.......','......####......',
    '.....######.....','....########....','...###.##.###...','....#..##..#....',
    '.......##.......','.......##.......','..##...##...##..','..##...##...##..',
    '..############..','..############..','..############..','................'],
  gear: [
    '................','......####......','....#..##..#....','...##########...',
    '..############..','...##########...','.#.###....###.#.','.#####....#####.',
    '.#####....#####.','.#.###....###.#.','...##########...','..############..',
    '...##########...','....#..##..#....','......####......','................'],
  sliders: [
    '................','................','................','....###.........',
    '..############..','....###.........','................','.........###....',
    '..############..','.........###....','................','.....####.......',
    '..############..','.....####.......','................','................'],
};
const GRID = 16, PITCH = 10, RADIUS = 3.2;          // viewBox 160, r = 0.32 x pitch
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fineHover = matchMedia('(hover: hover) and (pointer: fine)').matches;
const NS = 'http://www.w3.org/2000/svg';

function buildIcon(el) {
  const a = BITMAPS[el.dataset.icon], b = BITMAPS[el.dataset.alt] || a;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${GRID * PITCH} ${GRID * PITCH}`);
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  const maxDist = Math.hypot(GRID / 2 - .5, GRID / 2 - .5);
  for (let row = 0; row < GRID; row++) {
    for (let col = 0; col < GRID; col++) {
      const c = document.createElementNS(NS, 'circle');
      c.setAttribute('cx', col * PITCH + PITCH / 2);
      c.setAttribute('cy', row * PITCH + PITCH / 2);
      c.setAttribute('r', RADIUS);
      c.dataset.a = a[row][col] === '#' ? '1' : '0';
      c.dataset.b = b[row][col] === '#' ? '1' : '0';
      // Centre-bloom ordering: delay grows with distance from the grid centre.
      const dist = Math.hypot(col - (GRID - 1) / 2, row - (GRID - 1) / 2) / maxDist;
      c.style.setProperty('--d', `${Math.round(dist * 500)}ms`);   // entrance span
      c.style.setProperty('--md', `${Math.round(dist * 220)}ms`);  // morph span
      svg.appendChild(c);
    }
  }
  el.appendChild(svg);
  return el;
}

const icons = [...document.querySelectorAll('.dmi-icon')].map(buildIcon);

if (!reduced) {
  // Arm synchronously (script sits after the grid, before first paint of the
  // icons), so there is no flash of finished icon collapsing into the bed.
  icons.forEach(el => el.classList.add('is-armed'));
  const release = (el, i) => setTimeout(() => {
    el.classList.remove('is-armed');
    el.classList.add('is-in');
    // After the bloom, hand transition timing over to the morph values.
    setTimeout(() => el.classList.add('is-settled'), 900);
  }, i * 70);
  if ('IntersectionObserver' in window) {
    let batch = 0;
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        io.unobserve(entry.target);            // once only, never replay
        release(entry.target.querySelector('.dmi-icon'), batch++ % 6);
      });
    }, { threshold: .35, rootMargin: '0px 0px -10% 0px' });
    document.querySelectorAll('.dmi-card').forEach(card => io.observe(card));
  } else {
    icons.forEach(release);                    // no IO: bloom immediately
  }
  // Hover morph on fine pointers; focus morph for keyboard users.
  icons.forEach(el => {
    const card = el.closest('.dmi-card');
    const on = () => el.classList.add('is-alt');
    const off = () => el.classList.remove('is-alt');
    if (fineHover) {
      card.addEventListener('pointerenter', on);
      card.addEventListener('pointerleave', off);
    }
    card.addEventListener('focus', on);
    card.addEventListener('blur', off);
  });
}
// Reduced motion: nothing above runs — the finished icon and its static bed
// are already in the DOM from buildIcon, and CSS kills any transition.
</script>
```

Notes that matter in production:

- **Pre-render if you can.** The recipe builds circles in JS for self-containment; on a
  real site, generate the same SVG at build time from the same bitmap strings so the icon
  exists with JS off and there is no layout shift. The armed/hidden state must only ever be
  added by JS — never ship `is-armed` in HTML, or no-JS visitors get an empty bed.
- **Ordering variants** are one line: corner cascade = distance from `(0,0)`; diagonal
  scan = `(row + col) / (2 * (GRID - 1))`; sparkle = a seeded hash of the index (seeded,
  so every load blooms identically — unseeded random looks like a glitch on revisit).
- **Interruptibility is free.** CSS transitions retarget mid-flight, so sweeping the pointer
  across the grid morphs each icon partway and back with no queue and no stuck half-shape.
  Hovering during the entrance bloom also works; the icon just finishes settling as the
  alt shape.
- **Sampling an existing icon set:** draw each glyph to a 16×16 offscreen canvas
  (`ctx.drawImage(img, 0, 0, 16, 16)`), read alpha with `getImageData`, threshold at 128,
  print strings, hand-clean. Pad the source glyph ~8% before sampling or shapes touch the
  grid edge.

## Mobile / touch

- No hover dependence for meaning: the heading and text carry the card; the morph is a
  flourish. On touch, tapping a card link simply navigates — nothing is lost.
- Non-link variant (cards that go nowhere): make tap toggle the morph instead. Bind
  `click` on the card to `el.classList.toggle('is-alt')` when `!fineHover`, and give the
  card `role="button"` + `aria-pressed` + a label like "Preview alternate icon" only if
  the toggle itself means something; a purely decorative toggle should not be focusable.
- Keep the icon ≥56px on small screens; if the grid collapses to one column, 64–72px
  icons with the heading beside them read better than shrinking the dots.
- The bloom is scroll-triggered once, so it never replays while thumb-scrolling back and
  forth — that replay is the fastest way to make this feel cheap on a phone.

## Accessibility

- **Meaning is never dots-only.** Every icon sits next to a heading that names the feature;
  the SVG is `aria-hidden="true" focusable="false"` and the wrapping span is `aria-hidden`
  too. Screen readers get the heading, not 256 circles.
- Card links take their accessible name from the heading via `aria-labelledby`, so the link
  announces "Security by default", not the heading plus paragraph plus icon noise.
- The morph is decorative: it does not change the link's name, destination or state, so no
  `aria-pressed` / `aria-expanded` is added for hover or focus morphs. If your variant's
  alt shape *does* signal a real state, that is a toggle — label it as one (see Mobile).
- Keyboard focus morphs the icon exactly like hover, and the card keeps a visible
  `:focus-visible` ring; the morph never replaces the ring.
- `prefers-reduced-motion: reduce`: the finished icon renders instantly with its static
  bed, no bloom, no morph, no colour shift. This is enforced twice — JS skips arming and
  binding entirely, and CSS removes transitions — so neither layer alone can reintroduce it.
- Contrast: on-dots are the icon ink (≥3:1 against the card, as any meaningful graphic);
  the bed is texture at 8–14% and is exempt, but check it does not create a moiré shimmer
  against patterned card backgrounds — drop the bed to a flat tint there.

## Performance

- 256 circles per icon, ~1,500 DOM nodes for a 6-card grid. That is fine; transform and
  opacity are the only animated properties, and `transform-box: fill-box` keeps each dot
  scaling around its own centre on the compositor.
- SVG ceiling: ~300 circles/icon. A 24×24 grid (576) or more than ~12 icons on a page
  should switch to one `<canvas>` per icon (draw dots per frame during the 0.9s bloom and
  0.45s morph, static otherwise) or pre-rendered SVG with the animation dropped.
- No `will-change` blanket: 1,500 promoted layers cost more than they save. If a specific
  low-end device stutters, reduce the stagger span before touching anything else.
- The IO trigger unobserves after firing and there are no scroll listeners, rAF loops or
  timers left running after settle — idle cost is zero.
- Bitmap strings are ~300 bytes per icon; a 12-icon set is under 4KB before gzip. No
  icon font, no sprite sheet, no dependency.

## Do / Don't

- Do keep one bloom order and one timing set across the whole page; consistency is what
  makes six icons feel like a system instead of six demos.
- Do pair shapes of similar visual weight, and proof the pair mid-morph (freeze at ~200ms)
  — the in-between frame should look like static resolving, not like a third broken icon.
- Do let the bed show. Removing it to "clean up" deletes the craft detail and leaves a
  chunky low-res glyph.
- Don't replay the entrance on re-scroll, on hover, or on a timer. Once on first view;
  hover is for the morph only.
- Don't shrink below 56px, add a third shape to the cycle, or colour individual dots —
  rainbow dots turn a system into a toy. One ink, two shapes, one bed.
- Don't animate `r`, `cx`/`cy` or `fill` per dot; transform/opacity only, colour shift on
  the parent SVG if wanted.

## Combination notes

Router — which dot/glyph skill is this?

| Ask | Skill | Why |
|---|---|---|
| Photo/video redrawn as variable-size dots, hero-scale, pointer scrubs the field | `halftone-shader` | Image field, one WebGL canvas, dot *radius* encodes luminance |
| Character grid printing itself as an intro gate | `ascii-preloader` | Text glyphs, page-entry contract, runs once before content |
| Play/pause, copy/copied, sun/moon state glyph at 20–24px | `icon-swap` | Solid glyphs crossfade with scale+blur; binary state, fixed slot |
| Feature icon *built from* a dot grid, faint bed, blooms in, morphs to a second shape | **`dot-matrix-icons`** (this) | Icon construction itself is dots; ≥56px; label carries meaning |

- **Micro-interactions router:** add the row "feature-card / empty-state icon that builds
  or morphs from dots → `dot-matrix-icons`". Budget is the micro layer: many per page are
  fine, one craft detail per component, ≤6 animating per viewport, entrance ≤0.9s and
  morph 0.45s — it must never become the page's hero effect. If a section needs a hero
  moment, that is `halftone-shader`'s job and the dot icons below it stay quiet.
- Composes with a card border/colour hover (different property, same component) and with
  scroll-reveal text under the icon, as long as the text reveal is not also staggered
  dot-by-dot. Does not compose with magnetic/tilt card effects on the same card.
- An `icon-swap` control can live on the same page (e.g. a theme toggle in the nav) —
  different size, different contract, no conflict. Never nest one inside the other.

## What changed from the reel claim

The Den reel slot shows the idea — icons formed by dots growing/lighting in sequence — but
its internals were not observable, so nothing here is attributed to it: grid size, bed,
timings and easing are synthesis, compressed from logo-scale dot-matrix references
(LogoAnimator's ~1.5–2.8s staggers, snippet-level) down to icon scale (≤0.9s entrance,
0.45s morph). Two additions the reel does not claim but a live site needs: the matrix bed
kept visible at rest (8–14% opacity) so the icon reads as constructed rather than merely
pixelated, and the hover/focus morph by grid index, which is only possible because both
shapes share one grid. The honesty guard for reuse: present this as "dot-matrix icon
system, parameters tuned for feature grids", never as a recreation of the reel's exact
effect.

## Loader mode (pack #13)

Same dot language, different job: a compact **indeterminate-status loader** instead
of a labelled icon. Small grid (**3×3 / 5×5**, up to 7×7) at **24–96px** (48px
default, legible ≥24px); each dot's brightness is a function of position and time,
choreographed by per-dot delay = normalized order × cycle (**~1200–1500ms** [S]).
Opacity triplet **base ~0.16 / mid 0.32 / peak 1** so the grid always reads as a
grid. Animate opacity/transform only; pause offscreen and on hidden tab; stop the
loop when resolved.

Pattern catalogue (delay-order functions): **wave** (diagonal sweep, order =
(row+col)/max), **spiral** (angle + radius), **rain** (columns, order = row with
per-column phase), **ripple** (manhattan distance from centre), **scan** (row sweep
with afterglow), **bars/equalizer** (column heights), **snake** (perimeter path),
**radar** (angle around centre).

Premium tier: when real progress arrives, switch from indeterminate pattern to a
**determinate fill in the pattern's own order** (leading dot brightest), then
resolve to a **check/cross glyph drawn in dots** (45ms/dot stroke). State is never
colour-alone — pair with text. Accessibility: `role="progressbar"` with
`aria-label` (and `aria-valuenow` once determinate), or decorative `aria-hidden`
inside a labelled button. Reduced motion: frozen representative pose with a slow
opacity breathe; progress/glyph appear instantly, no stagger or shake. Router:
*known layout loading = `skeleton-reveal` · AI working label = `shimmer-text` ·
compact unknown wait = dot loader · full-page intro = preloaders.*
Reference opened: Arc UI dot-matrix-loader (5×5, progress fill order, check/cross
resolve, a11y; paid source, mechanism only); other values synthesis [S], reel
internals not claimed.

```html
<div id="dotLoader" role="progressbar" aria-label="Loading"></div>
<script>
const N = 5, CYCLE = 1350, host = document.getElementById('dotLoader');
host.style.cssText = `display:grid;grid-template-columns:repeat(${N},1fr);gap:4px;width:48px`;
const dots = [];
for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
  const d = document.createElement('span');
  d.style.cssText = 'aspect-ratio:1;border-radius:50%;background:currentColor;opacity:.16';
  const order = (r + c) / (2 * (N - 1)); // wave; swap order fn per pattern
  d.animate([{ opacity: .16 }, { opacity: 1, offset: .18 }, { opacity: .32, offset: .4 }, { opacity: .16 }],
    { duration: CYCLE, delay: order * CYCLE, iterations: Infinity, easing: 'ease-in-out' });
  host.append(d); dots.push(d);
}
</script>
```

**Pack #13 verdict (2026-12-25):** dot-matrix loaders (research
`08-dot-matrix-loaders.md`) are a **variant of this skill, not a standalone** —
same dot-grid language, looping status grammar at small size. Folded in as the
loader mode above.
