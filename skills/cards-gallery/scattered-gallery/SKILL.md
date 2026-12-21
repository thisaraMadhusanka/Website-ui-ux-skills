---
name: scattered-gallery
description: "Build a scattered-photo gallery section \u2014 8\u201314 independent photos hand-placed at authored slots (varied x/y, width, \u22126\u00b0\u20266\u00b0 rotation, z-order) across a 70\u2013100svh stage; pointing at, focusing, or tapping one brings it forward (scale 1.04\u20131.08, rotation to 0, deepened shadow, caption fades in) while every sibling dims to 0.25\u20130.4 opacity, desaturates and shrinks slightly, with 60\u201390ms hover-intent and 120ms leave-grace so sweeping across the scatter never strobes. Optional \u00b18px depth parallax by z. Collapses to a 2-column offset grid with tap-to-isolate on phones. For many-photo mood/portfolio walls; not for one-photo semantic isolation (spotlight-hover) or list-row previews (hover-image-reveal)."
---

# Scattered Gallery (sibling-dim photo scatter)

Photos strewn across a section like prints tossed on a table — varied
positions, sizes and slight rotations, overlaps deliberate — and pointing
at one **isolates** it: it straightens, grows a touch, comes to the front
at full brightness with its caption, while everything else falls back
dim, desaturated and slightly smaller. The craft AI usually skips:
**authored scatter, not runtime random** — every photo has hand-placed
slot tokens so overlaps never cover a face or the headline, and the
composition is identical on every load; **intent + grace timing** —
60–90ms before isolation engages and 120ms after leaving before it
releases, so a cursor sweeping the wall doesn't strobe the dim on and
off; and **focus/tap parity** — keyboard focus and touch tap drive the
exact same state as hover, because a hover-only gallery is a dead wall
on a phone.

## When to use

- Portfolio / studio / travel / event mood walls: many independent photos
  whose collective texture matters more than any single frame, with
  isolation as the way to actually look at one.
- "Our work / moments / places" sections where a rigid grid feels too
  corporate and a tossed-prints collage matches the brand.
- Hero-adjacent section (70–90svh) or full-viewport gallery moment
  (100svh) with a headline sitting in a deliberately kept-clear zone.

## When NOT to use

- Pieces **inside one photo** (objects, tags, cutout layers, fixed
  caption card) → `spotlight-hover`. Router: one scene → spotlight;
  many photos on a canvas → scattered-gallery.
- A text list where hovering a row reveals a preview that chases the
  cursor → `hover-image-reveal` (it dims rows, not sibling photos).
- A pile of cards fanning out on hover → `card-stack-hover`.
- Photos users must compare side-by-side at equal weight (product
  variants, before/after, pricing) — dimming siblings actively fights
  comparison; use a plain grid.
- More than ~14 photos, or photos carrying essential text/detail at
  small size — scatter slots shrink them and overlaps cover content.
- Chaotic ±25° rotation register (scrapbook/party) is a different look;
  this skill's −6°…6° [S] is editorial. Widen deliberately, not by drift.

## Reference examples

Honesty labels: the reel's internals are not claimed; no opened canonical
exists for this exact dim-the-rest scatter, so the sibling-dim values
below are synthesis [S] unless noted.

- Den Kravchu reel (as briefed): photos scattered at varied
  positions/sizes/rotations across a section; pointing at one brings it
  forward at full brightness while the rest dim (and maybe desaturate /
  shrink slightly). Reel internals NOT claimed; mechanism rebuilt below.
- SNIPPET-LEVEL: Codrops, motion-hover effect for a background image
  grid (tympanus.net/codrops/2020/06/10/how-to-create-a-motion-hover-effect-for-a-background-image-grid/)
  — grid-placed scattered images, per-item random parallax ranges, lerp
  0.07, stagger from centre. Source of the optional depth-parallax
  pattern; not opened in full, values cross-checked at snippet level.
- SNIPPET-LEVEL: adambagusm photo-scatter tutorial — cards rotated
  random ±25°, scatter sets. Noted as the chaos register this skill
  deliberately does not use.
- SNIPPET-LEVEL: aimactgrow scattered gallery — `--stagger` vw offsets,
  `--img-w` per item, Flip-to-detail on click. Confirms per-item custom
  properties as the slot mechanism.
- Sibling-dim itself is the standard CSS `:has()` / JS-class pattern;
  hover-intent/grace discipline borrowed from `spotlight-hover`.

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Stage | `position:relative`, 70–90svh section / 100svh hero | Headline zone kept clear in the slot map |
| Photo count | 8–12 desktop sweet spot, ≤14 hard cap [S] | More = dim-filter cost + visual noise |
| Slot tokens | `--x`/`--y` % (centre-anchored), `--w`, `--r`, `--z`, `--depth` | Authored per photo, never runtime-random |
| Photo width | 14–30vw desktop, varied [S] | 2–3 hero sizes, rest supporting |
| Rotation | −6°…6° [S] | Tutorial ±25° is scrapbook chaos, not editorial |
| Active | scale 1.04–1.08, rotation → 0°, z-top (30), shadow deepens [S] | Straightening is the "picked up" cue |
| Siblings | opacity 0.25–0.4, `saturate(0.4) brightness(0.7)`, scale 0.98 [S] | Dim + desaturate + shrink, all three |
| Transition | 0.35–0.5s, `cubic-bezier(.22,1,.36,1)` (power3.out feel) | transform/opacity/filter only |
| Hover-intent | 60–90ms before engage [S] | Sweeping across must not strobe |
| Leave-grace | 120ms before release [S] | Crossing a gap to a neighbour stays calm |
| Caption | fades/slides in under active photo, 0.3s, slight delay | Always in DOM; never hover-only information |
| Depth parallax (optional) | stage ±8px opposite pointer, per-photo `--depth` by z, lerp 0.07 | Codrops snippet pattern |
| Frame | 10–14px white/paper border + soft shadow [S] | Print-on-table read; drop for full-bleed register |
| Mobile | 2-col offset grid, rotation ≤3°, tap toggles, tap-away clears | Captions always visible |

## Build recipe

Complete working page section: authored slots with seeded picsum photos
(swap in real `src`/`srcset`), sibling-dim isolation, hover-intent +
leave-grace, focus/tap parity, captions, optional depth parallax,
mobile 2-column collapse. State lives in one `setActive(index, source)`
function — hover, focus and tap all call it, so the three input modes
can never diverge. Tap/click **pins** (survives pointer-leave); hover is
transient; `Escape` and tapping the stage background clear everything.

Slot authoring rules: place centres on a rough 4×3 mental grid, jitter
each by hand; keep one quadrant (here top-left) clear for the headline;
overlap edges only — never cover a face, product or caption zone;
alternate large/small so no two neighbours share a width; assign `--z`
so the photos you want read first sit on top. Re-check the map at
1280×800 and 1440×900 — % slots drift with aspect ratio.

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Scattered Gallery</title>
<style>
  * { box-sizing: border-box; margin: 0; }
  body { font-family: "Archivo", system-ui, sans-serif; background: #141210; color: #f3efe8; }

  .sg { position: relative; min-height: 100svh; overflow: hidden; padding: 6vh 5vw; }
  .sg-head { position: relative; z-index: 5; max-width: 26rem; pointer-events: none; }
  .sg-head .kicker { font: 500 .72rem/1.4 "Space Mono", monospace; letter-spacing: .18em;
                     text-transform: uppercase; opacity: .65; }
  .sg-head h2 { font-size: clamp(2.2rem, 5vw, 4rem); line-height: 1.02; margin-top: .6rem; }
  .sg-head p { margin-top: 1rem; opacity: .75; line-height: 1.55; }

  .sg-stage { position: absolute; inset: 0; }
  .sg-item {
    /* authored slot tokens come inline: --x --y --w --r --z --depth */
    --rot: var(--r); --s: 1;
    position: absolute; left: var(--x); top: var(--y); width: var(--w); z-index: var(--z);
    padding: 10px 10px 0; border: 0; background: #f7f3ea; cursor: pointer;
    box-shadow: 0 18px 40px rgba(0,0,0,.45);
    transform:
      translate(-50%, -50%)
      translate(calc(var(--px, 0) * var(--depth, 0) * 1px),
                calc(var(--py, 0) * var(--depth, 0) * 1px))
      rotate(var(--rot)) scale(var(--s));
    transition: transform .45s cubic-bezier(.22,1,.36,1),
                opacity .4s ease, filter .4s ease, box-shadow .45s ease;
    -webkit-tap-highlight-color: transparent;
  }
  .sg-item img { display: block; width: 100%; aspect-ratio: 4/3; object-fit: cover; }
  .sg-item .cap {
    display: flex; justify-content: space-between; gap: 1rem;
    padding: .55rem .15rem .7rem; color: #221d16; text-align: left;
    font: 500 .72rem/1.35 "Space Mono", monospace; letter-spacing: .06em;
    opacity: 0; transform: translateY(4px);
    transition: opacity .3s ease .08s, transform .3s ease .08s;
  }
  .sg-item .cap b { font-weight: 700; text-transform: uppercase; }

  /* sibling-dim isolation */
  .sg-stage.has-active .sg-item:not(.is-active) {
    --s: .98; opacity: .32; filter: saturate(.4) brightness(.7);
  }
  .sg-item.is-active {
    --rot: 0deg; --s: 1.06; z-index: 30; opacity: 1; filter: none;
    box-shadow: 0 34px 70px rgba(0,0,0,.6);
  }
  .sg-item.is-active .cap, .sg-item:focus-visible .cap { opacity: 1; transform: none; }
  .sg-item:focus-visible { outline: 2px solid #f3efe8; outline-offset: 4px; }

  /* phone: scatter collapses to a 2-column offset grid */
  @media (max-width: 720px) {
    .sg { min-height: 0; padding: 12vh 5vw 8vh; }
    .sg-head { max-width: none; margin-bottom: 2rem; }
    .sg-stage { position: relative; display: grid; grid-template-columns: 1fr 1fr;
                gap: 1.1rem .9rem; }
    .sg-item { position: relative; left: auto; top: auto; width: auto; padding: 7px 7px 0;
               transform: rotate(var(--r-m, 0deg)) scale(var(--s)); }
    .sg-item:nth-child(even) { margin-top: 1.6rem; }   /* offset rhythm */
    .sg-item .cap { opacity: 1; transform: none; }     /* never hover-only */
    .sg-stage.has-active .sg-item:not(.is-active) { opacity: .45; }
    .sg-item.is-active { --s: 1.03; }
  }

  @media (prefers-reduced-motion: reduce) {
    .sg-item, .sg-item .cap { transition: none; }
    .sg-item.is-active { --rot: var(--r); --s: 1; }  /* dim only, no move */
  }
</style>
</head>
<body>
<section class="sg" aria-label="Photo gallery">
  <div class="sg-head">
    <p class="kicker">Field notes · 2024–26</p>
    <h2>Places that<br>stayed with us</h2>
    <p>Point at a print to pick it up. Tap or tab to it on touch and keyboard.</p>
  </div>

  <div class="sg-stage" id="sgStage">
    <!-- slots: --x/--y centre %, --w width, --r rotation, --z order,
         --depth parallax factor, --r-m mobile rotation (≤3°) -->
    <button class="sg-item" type="button" aria-pressed="false"
      style="--x:46%;--y:24%;--w:24vw;--r:-4deg;--r-m:-2deg;--z:3;--depth:.6">
      <img src="https://picsum.photos/seed/sg-harbour/800/600" alt="Harbour at first light" decoding="async">
      <span class="cap"><b>Harbour</b><span>06:12 · Galle</span></span>
    </button>
    <button class="sg-item" type="button" aria-pressed="false"
      style="--x:74%;--y:20%;--w:19vw;--r:3deg;--r-m:2deg;--z:2;--depth:.4">
      <img src="https://picsum.photos/seed/sg-ridge/800/600" alt="Ridge line above cloud" decoding="async">
      <span class="cap"><b>Ridge</b><span>1,840 m</span></span>
    </button>
    <button class="sg-item" type="button" aria-pressed="false"
      style="--x:90%;--y:44%;--w:16vw;--r:-2deg;--r-m:-1deg;--z:4;--depth:.8">
      <img src="https://picsum.photos/seed/sg-market/800/600" alt="Market stall colours" decoding="async" loading="lazy">
      <span class="cap"><b>Market</b><span>Saturday</span></span>
    </button>
    <button class="sg-item" type="button" aria-pressed="false"
      style="--x:30%;--y:52%;--w:20vw;--r:5deg;--r-m:2deg;--z:2;--depth:.35">
      <img src="https://picsum.photos/seed/sg-forest/800/600" alt="Forest path in mist" decoding="async" loading="lazy">
      <span class="cap"><b>Forest</b><span>After rain</span></span>
    </button>
    <button class="sg-item" type="button" aria-pressed="false"
      style="--x:56%;--y:56%;--w:27vw;--r:-3deg;--r-m:-2deg;--z:5;--depth:.7">
      <img src="https://picsum.photos/seed/sg-coast/800/600" alt="Coastline from the cliff path" decoding="async" loading="lazy">
      <span class="cap"><b>Coast</b><span>Cliff path</span></span>
    </button>
    <button class="sg-item" type="button" aria-pressed="false"
      style="--x:82%;--y:74%;--w:21vw;--r:4deg;--r-m:1deg;--z:3;--depth:.5">
      <img src="https://picsum.photos/seed/sg-desert/800/600" alt="Dune shadows at dusk" decoding="async" loading="lazy">
      <span class="cap"><b>Dunes</b><span>Dusk</span></span>
    </button>
    <button class="sg-item" type="button" aria-pressed="false"
      style="--x:16%;--y:82%;--w:18vw;--r:-5deg;--r-m:-3deg;--z:4;--depth:.65">
      <img src="https://picsum.photos/seed/sg-lake/800/600" alt="Still lake, mirrored hills" decoding="async" loading="lazy">
      <span class="cap"><b>Lake</b><span>No wind</span></span>
    </button>
    <button class="sg-item" type="button" aria-pressed="false"
      style="--x:44%;--y:86%;--w:16vw;--r:2deg;--r-m:2deg;--z:2;--depth:.3">
      <img src="https://picsum.photos/seed/sg-oldtown/800/600" alt="Old town lane, laundry overhead" decoding="async" loading="lazy">
      <span class="cap"><b>Old town</b><span>Lane 4</span></span>
    </button>
    <button class="sg-item" type="button" aria-pressed="false"
      style="--x:66%;--y:90%;--w:14vw;--r:-2deg;--r-m:-1deg;--z:6;--depth:.9">
      <img src="https://picsum.photos/seed/sg-station/800/600" alt="Station platform, last train" decoding="async" loading="lazy">
      <span class="cap"><b>Station</b><span>Last train</span></span>
    </button>
  </div>
</section>

<script>
(function () {
  'use strict';
  var stage = document.getElementById('sgStage');
  var items = Array.prototype.slice.call(stage.querySelectorAll('.sg-item'));
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var INTENT_MS = 75;   /* hover-intent: sweep-through must not strobe */
  var GRACE_MS  = 120;  /* leave-grace: crossing a gap stays calm */
  var active = -1, pinned = -1, intentTimer = 0, graceTimer = 0;

  function render() {
    stage.classList.toggle('has-active', active > -1);
    items.forEach(function (el, i) {
      el.classList.toggle('is-active', i === active);
      el.setAttribute('aria-pressed', String(i === active));
    });
  }
  function setActive(i) { if (active !== i) { active = i; render(); } }
  function clearTimers() { clearTimeout(intentTimer); clearTimeout(graceTimer); }

  items.forEach(function (el, i) {
    /* hover: mouse/pen only — touch uses tap-to-pin below */
    el.addEventListener('pointerenter', function (e) {
      if (e.pointerType === 'touch') return;
      clearTimers();
      intentTimer = setTimeout(function () { setActive(i); }, INTENT_MS);
    });
    el.addEventListener('pointerleave', function (e) {
      if (e.pointerType === 'touch') return;
      clearTimeout(intentTimer);
      graceTimer = setTimeout(function () {
        if (pinned > -1) setActive(pinned);       /* fall back to pinned */
        else if (active === i) setActive(-1);
      }, GRACE_MS);
    });
    /* keyboard parity: focus isolates immediately, blur releases */
    el.addEventListener('focus', function () { clearTimers(); setActive(i); });
    el.addEventListener('blur', function () {
      if (pinned > -1) setActive(pinned);
      else if (active === i) setActive(-1);
    });
    /* tap/click pins; tapping the pinned photo releases it */
    el.addEventListener('click', function () {
      clearTimers();
      pinned = (pinned === i) ? -1 : i;
      setActive(pinned);
    });
  });

  /* tap-away + Escape clear everything */
  stage.addEventListener('click', function (e) {
    if (e.target === stage) { pinned = -1; setActive(-1); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { pinned = -1; setActive(-1); }
  });

  /* optional depth parallax: ±8px opposite the pointer, per-photo
     --depth by z, lerped at 0.07 (Codrops snippet pattern) */
  if (!reduced && window.matchMedia('(hover: hover)').matches) {
    var tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    function loop() {
      cx += (tx - cx) * 0.07; cy += (ty - cy) * 0.07;
      stage.style.setProperty('--px', cx.toFixed(3));
      stage.style.setProperty('--py', cy.toFixed(3));
      if (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) {
        raf = requestAnimationFrame(loop);
      } else { raf = 0; }
    }
    stage.parentElement.addEventListener('pointermove', function (e) {
      var r = stage.getBoundingClientRect();
      tx = -(((e.clientX - r.left) / r.width) - 0.5) * 16;   /* ±8px */
      ty = -(((e.clientY - r.top) / r.height) - 0.5) * 16;
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
  }
})();
</script>
</body>
</html>
```

Variants: **Flip-to-detail** — clicking the pinned photo expands it to a
detail view (aimactgrow snippet pattern; use FLIP so the print appears to
grow from its slot, keep the dimmed scatter as backdrop). **Entrance
stagger** — photos drop/settle in from centre on first scroll into view
(Codrops snippet: stagger from centre, rotation overshoot 1–2°), once
only, `IntersectionObserver`-gated. **Full-bleed register** — drop the
paper frame, captions become overlay chips; isolation then needs a
stronger sibling dim (0.25) because there is no frame to read as
"picked up". **Pure-CSS route** — `:has(.sg-item:hover)` can dim
siblings without JS, but intent/grace, pinning and focus/tap parity all
need JS anyway; don't ship the CSS-only version as the whole feature.

## Mobile / touch

- Scatter collapses to a **2-column offset grid** (≤720px): slots become
  static flow, rotations clamp to `--r-m` ≤3°, even items offset down
  1.6rem for the tossed rhythm. Absolute % slots on a narrow screen
  either overlap into mush or shrink photos to stamps — don't scale the
  scatter down, change the layout.
- **Tap toggles isolation** (pin), tap the same photo or empty stage
  clears; sibling dim softens to 0.45 so the grid stays navigable.
- Captions always visible on mobile — information is never hover-only.
- No parallax on touch (`hover: hover` gate); vertical scroll stays
  native, no `touch-action` traps.
- Serve smaller images via `srcset` — a 27vw desktop hero slot is a
  ~45vw phone cell; size for the larger of the two.

## Accessibility / reduced motion

- Each photo is a real `<button>` with `aria-pressed`; alt text names
  the photo, caption is in the DOM and read with it. Tab order follows
  DOM order — author the DOM in reading order, not z-order.
- Focus isolates exactly like hover (immediately, no intent delay —
  keyboard users have already committed), `:focus-visible` outline
  stays visible above the dim, `Escape` clears.
- `prefers-reduced-motion`: transitions off, no scale/straighten, no
  parallax; the dim still applies instantly as state feedback (or remove
  the dim too if the brand prefers — but keep the caption + outline so
  the active photo is still identifiable).
- Dimmed siblings at 0.32 opacity are decoration-state, not content
  state: nothing essential may exist only in a dimmed photo or only in
  the active caption. Headline contrast is checked against the stage
  background, never against a photo.

## Performance

- ≤14 photos; `loading="lazy"` + `decoding="async"` below the fold,
  sized `srcset` per slot width (a 14vw slot never needs a 1600px file).
- Transitions are transform/opacity/filter only. Animating `filter` on
  many large images can jank on low-end GPUs — if it does, swap the
  sibling filter for a pre-darkened overlay twin (an `::after` black
  layer fading to 0.55 + opacity dim) and drop `saturate` [S].
- Parallax writes two CSS vars on the stage, lerped in rAF, and stops
  when settled — no perpetual loop, no per-photo JS.
- `will-change` only on `.is-active` if profiling demands it; blanket
  `will-change` on 12 photos wastes compositor memory.

## Do / Don't

- Do author the scatter map by hand and re-check it at two aspect
  ratios; overlaps are composition, not accidents.
- Do keep intent (60–90ms) + grace (120ms); instant dim-on-enter
  strobes when sweeping the wall — the #1 way this effect feels cheap.
- Do straighten the active photo (rotation → 0) — it's the "picked up
  off the table" cue that sells the isolation.
- Do give hover, focus and tap one shared state function.
- Don't randomise slots/rotations at runtime — a face under a neighbour
  on some loads is a bug that ships intermittently.
- Don't dim below ~0.25 opacity; siblings should recede, not vanish —
  the wall's texture is the point.
- Don't let the active photo's scale push it over the headline zone;
  slots near copy get smaller `--w` or scale 1.04.
- Don't trap scroll or clicks: the stage background must stay
  click-through except for tap-to-clear.

## Combination notes

Pairs with: `text-reveal` headline in the clear zone, `design-md`
identity tokens (rebind paper/ink/accent), entrance stagger via
scroll-triggered reveal, `curved-wipe` transitions into a detail page.
One scattered wall per page — two compete and the dimming reads as a
bug. Router: pieces inside **one** photo → `spotlight-hover`; many
independent photos on a canvas, sibling-dim → **scattered-gallery**;
list rows + cursor-chasing preview → `hover-image-reveal`; a fanning
pile → `card-stack-hover`.

## What changed / spotted-source note

Pack #12 (Den Kravchu 20-pack), research note 19. Sources are
snippet-level only and labelled as such above: Codrops motion-hover
background image grid (parallax ranges, lerp 0.07, stagger from centre),
adambagusm photo-scatter tutorial (±25° chaos register, not adopted),
aimactgrow scattered gallery (per-item custom properties, Flip-to-detail
variant). No opened canonical exists for the exact dim-the-rest scatter;
sibling-dim values, slot sizes, rotation range and intent/grace timings
are synthesis [S] (intent/grace discipline borrowed from
`spotlight-hover`). No prompts, code or assets copied; seeded picsum
photos are placeholders for real `srcset` imagery. Dedup: NEW — closest
`spotlight-hover` isolates semantic pieces inside one photo with tags
and cutouts; this isolates whole independent photos against dimmed
siblings, no cutouts/tags.
