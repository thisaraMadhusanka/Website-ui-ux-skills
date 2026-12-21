---
name: helix-gallery
description: "Build a helix gallery \u2014 DOM photo cards wound around a vertical axis as a 3D spiral (about 40 degrees of rotation and one vertical rise step per card), driven by one progress value that is the front-card index, so scrolling a pinned section winds the tower and cards pass front-centre in sequence. Per-card translate3d/rotateY, occlusion (z-index from cos) and dimming (brightness from cos) are computed every frame \u2014 nothing is set once and no parent ring spins. Includes integer snap, horizontal drag with momentum, velocity coil-stretch and lean, pointer tilt, keyboard arrows/Home/End, and a plain linked grid as the no-JS/reduced-motion state. Use for a long photo sequence (18-60 cards) that should climb through turns; not the closed looping ring of 3d-carousel-cylinder and not the user-driven row of cover-flow."
---

# Helix Gallery (Cards on a 3D Spiral)

Cards climb a vertical axis in turns. The whole effect is **one number**:
`p`, the front-card index as a float. Card `i` sits at relative slot
`d = i - p`, turned `d × step` degrees around the axis and lifted
`d × rise` pixels, so when `p` is an integer that card is dead front —
unrotated, full brightness, true size — and its neighbours wind away
above-behind and below-front in a continuous coil. Scrolling winds `p`;
the tower appears to rotate and travel vertically at once, because both
motions are the same `d` changing.

The craft is in what is **computed per card, every frame**, not set once:
position `translate3d(sin θ·R, d·rise, (cos θ−1)·R) rotateY(θ)`,
occlusion `z-index = 1000 + round(cos θ × 100)`, and light
`brightness(0.55 + 0.45·max(cos θ, 0))`. Front cards occlude and outshine
the far side because the maths says so at every fractional `p`, mid-wind
included. That is the opposite construction from a cylinder carousel,
where card transforms are frozen and only a parent ring rotates.

This skill is one effect only. For a full page, combine it with at most
3–4 other effects from the packs (one hero effect maximum), and count
this section against the page's pinned-section budget (max 2).

## When to use

- A **sequence** of 18–60 photographs (best 30–50) with a real start and
  end — a journey, an archive, a year, a climb — where order matters and
  arriving at the last card should feel like arrival.
- A pinned showpiece section on a dark or strongly contrasted stage,
  where browsing the set *is* the experience and each card is also a real
  link to the full image or story.
- When the set is too long for a ring: a helix holds several turns, so
  40 cards still read as one object instead of a crowded wheel.

## When NOT to use — router

- **Closed ring that loops endlessly → `3d-carousel-cylinder`.** There,
  6–12 cards stand on one ring, transforms are set once, only the parent
  `rotateY` animates, and card 1 follows the last card forever. If there
  is no vertical rise and no first/last card, it is the cylinder, not
  this. Router rule: *ring that loops → cylinder; sequence that climbs →
  helix.*
- **User-driven row → `11-cover-flow`.** Cover flow is a horizontal row
  the user drags/clicks through, neighbours angled back on the same
  baseline. If the cards share one baseline and there are no turns, it is
  cover flow. The helix is scroll-wound first; drag is a secondary spin
  that hands back to scroll.
- **A walked path → `gallery-corridor-walk`** (camera travels past
  frames); **a stack that peels → stacking-cards**. Neither winds.
- Fewer than ~18 cards (reads as a broken cylinder — one turn with a
  gap) or text-heavy cards (angled live text is unreadable; artwork on
  the cards, metadata in the caption/status line).
- Anywhere the user must compare, search or jump non-sequentially through
  the set: that is a grid with filters. The helix is deliberately linear.
- A page that already has 2 pinned sections, or a light page where the
  dimmed far side becomes grey noise.

## References (honesty)

- **Opened in full:** GSAP Vault — "Helix Photo Gallery",
  https://gsapvault.com/effects/helix-photo-gallery — ~50 photos over
  several turns; one scrubbed value turns the tower and carries it
  upward; settles one photo dead centre; velocity coil-stretch + lean;
  drag momentum + snap; pointer axis tilt; back cards dim. Defaults
  observed there: turns-visible 2.8 (4 narrow), cards-per-turn 10
  (7 narrow), spread 0.28, scroll distance 10 screens, tilt 6°,
  view-angle 10°, `touch-action: pan-y`, reduced-motion/no-JS = plain
  linked grid, keyboard arrows/Home/End, thumbnails first. The recipe
  below rebuilds that mechanism in vanilla JS (sticky pin instead of
  ScrollTrigger) with the brief's ~40° step (9 per turn) instead of
  Vault's 36° (10 per turn).
- **Snippet-level only (not opened in full; nothing below is claimed
  from them beyond the snippet):** CodeFronts "Spiral Tower",
  https://codefronts.com/components/css-stacked-cards/spiral-tower/ —
  static CSS helix `rotateY(i*72deg) translateZ(150px) translateY(...)`,
  parent spin 14s linear, hover pause (an auto-spinning ornament, no
  scroll driver, no front card). Web&Co "Card Vortex" (snippet): radius
  380, rise 20px, scroll blends radius/height into a stack.
  webdevpuneet's scroll-rotate gallery (snippet) is the plain cylinder —
  see the router above.
- The reel that briefed this skill: cards wound ~40° apart, stepped
  vertically, scroll/drag winds the tower, cards pass front-centre in
  order. Reel internals are not claimed; the mechanism is rebuilt from
  the references above. Constants marked **[S]** are synthesized for this
  recipe, not observed values.

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Progress `p` | float, **front-card index**, clamped `0 … N−1` | The only animated state. Scroll, drag, momentum, keys and snap all write `p` (or the scroll position that implies it). |
| Relative slot | `d = i − p` | Everything per-card derives from `d`. |
| Angular step | **40°** desktop (9/turn); **≈51.4°** narrow (7/turn) | Vault default is 36° (10/turn); the brief's ~40° is used here. Working band 36–45° desktop. |
| Angle | `θ = d × step` | `θ = 0` is dead front. |
| Turns visible | **2.8** desktop, **4** narrow [Vault] | How much coil fits the stage height. |
| Rise per card | `(stageH / turnsVisible) / perTurn` ≈ 4svh desktop | Derived, never guessed: at 900px stage, 900/2.8/9 ≈ 36px. Turn height (321px) is less than card height — turns overlap vertically; that density is the look. |
| Radius R | **`(cardW + gap) / (2·sin(step/2))`** [S] | Derived so adjacent cards just clear each other. Card 300 + gap 28, step 40° → R ≈ 479px. Never hard-code R. |
| Card transform | `translate(-50%,-50%) translate3d(sinθ·R, d·rise·stretch, (cosθ−1)·R) rotateY(θ)` | `(cosθ−1)·R` puts the front card at z = 0, true size, crisp caption. Far side sits at z = −2R. |
| Far-side un-mirror | append `scaleX(-1)` when `cosθ < 0` [S] | A card seen from behind shows a mirrored photo and backwards caption. The flip toggles edge-on at θ = 90°, where apparent width is zero, so it is invisible. Do **not** use `backface-visibility: hidden` instead — that deletes the far half of the coil. |
| Occlusion | `z-index = 1000 + round(cosθ × 100)` | Computed, so mid-wind ordering is always right. Stage also uses `preserve-3d`; the z-index is the flat-rendering guarantee. |
| Dim | `brightness(0.55 + 0.45·max(cosθ, 0))` [S] | Front 1.0, sides/back floor 0.55 (band 0.5–0.6). One system only — don't also fade neighbours with opacity classes. |
| Far-side dip | opacity × `(1 + cosθ × 0.25)` when `cosθ < 0` | Back of the coil sits at 0.75 opacity before distance fade. |
| Distance fade | full opacity to `|d| ≤ (turnsVisible/2)·perTurn`, then fade over `0.6` turn, then `visibility: hidden` | Desktop: fade starts at 12.6 slots, gone by 18 (2 turns). Cards outside the window are not updated per frame. |
| Perspective | **1400px** (band 1200–1600px) [S] | On the sticky viewport; stage is `preserve-3d` and carries the tilt. |
| View angle / tilt | stage `rotateX(10°)` resting [Vault]; pointer tilt ±6° Y, ±3° X [Vault tilt 6°] | Looking slightly down the axis is what makes it a helix rather than a flat spiral diagram. |
| Velocity coil-stretch | `rise × (1 + min(|vel| × 0.06, 0.35))`, lean `rotateX += clamp(vel × 1.4, −7°, 7°)` [S constants, Vault behaviour] | `vel` in cards/sec, smoothed. Fast winding stretches the coil open and leans it; both spring back as velocity decays. Cap the stretch — past ~0.35 the coil tears. |
| Pinned scroll length | `clamp((N−1) × 0.22, 3, 10)` screens [S; Vault caps at 10] | ≈0.22 viewport per card. N = 27 → ~5.7 screens. Scroll is the source of truth for `p`. |
| Scrub lag | `p += (pTarget − p)(1 − e^(−7·dt))` [S] | Frame-rate independent catch-up; the GSAP equivalent is `scrub: 0.5–1` with `ease: "none"`. |
| Snap | integer `p` on settle (160ms scroll idle → smooth-scroll to the integer's scroll position) | Snap by moving the *scrollbar*, not just `p`, or the next scroll event jumps. Set `CFG.snap = false` to disable. |
| Drag | horizontal, `Δp = −Δx / (cardW × 0.85)`, rubber-band ×0.35 past the ends, momentum friction `e^(−2.2·dt)`, then snap + sync scroll | `touch-action: pan-y`: vertical swipe scrolls (winds), horizontal drag spins. |
| Card count N | **18–60**, best 30–50 [Vault]; recipe ships 27 | Below 18 use the cylinder or cover flow. |
| Card size | `min(300px, 27vw)` desktop, `min(240px, 46vw)` narrow, aspect 4/5 | Cards keep one shared size/aspect; mixed aspects break the coil rhythm. |
| Images | thumb 480×600 in the card, `data-full` 900×1125 swapped in within 1.5 slots of front, link target 1200×1500 | Thumbs first [Vault]; only near-front cards pay for the full image. |
| Stage | dark, radial glow behind the coil, `overflow: hidden` | Side cards bleeding off the edge on narrow screens is correct, not a bug. |

## Build recipe

One complete page, vanilla JS, no dependencies. The authored HTML is a
plain linked grid — that grid *is* the no-JS and reduced-motion state.
JS adds `.hx-live` only when motion is allowed, turning the grid into a
sticky-pinned stage; that JS-gated class is the only hidden state, so
nothing is ever invisible waiting for a script. Scroll position is the
source of truth for `p`; drag/momentum/keys animate `p` directly and
then sync the scrollbar to match while the section is pinned, so handing
back to scroll never jumps.

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Helix Gallery</title>
<style>
  :root { color-scheme: dark; }
  * { box-sizing: border-box; }
  body { margin: 0; background: #0b0b10; color: #f2efe9;
         font: 400 16px/1.55 "Archivo", system-ui, sans-serif; }
  .hx { padding: 72px 24px 24px; }
  .hx-head { max-width: 720px; margin: 0 auto 40px; text-align: center; }
  .hx-head h2 { font-size: clamp(32px, 5vw, 56px); line-height: 1.05; margin: 0 0 12px; }
  .hx-head p { color: #b9b4a8; margin: 0; }
  .hx-after { max-width: 720px; margin: 64px auto; color: #b9b4a8; }

  /* Fallback (no-JS / reduced motion): a plain linked grid. This is the
     authored state; JS adds .hx-live to replace it with the helix. */
  .hx-stage { display: grid; gap: 16px; max-width: 1100px; margin: 0 auto;
              grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); }
  .hx-card { display: block; color: inherit; text-decoration: none; }
  .hx-card img { display: block; width: 100%; aspect-ratio: 4 / 5;
                 object-fit: cover; border-radius: 14px; }
  .hx-card span { display: block; padding: 8px 2px 0; font-size: 14px; color: #d8d3c8; }
  .hx-card:focus-visible, .hx-viewport:focus-visible {
    outline: 2px solid #ffb454; outline-offset: 3px; }
  .hx-status { text-align: center; color: #b9b4a8; margin: 24px 0 0;
               font-variant-numeric: tabular-nums; }

  /* Live helix */
  .hx-live { padding-left: 0; padding-right: 0; }
  .hx-live .hx-track { position: relative; }        /* height set by JS */
  .hx-live .hx-viewport { position: sticky; top: 0; height: 100svh;
    overflow: hidden; perspective: 1400px; touch-action: pan-y;
    cursor: grab; background:
      radial-gradient(60% 50% at 50% 55%, #1c1c28 0%, #0b0b10 70%); }
  .hx-live .hx-viewport:active { cursor: grabbing; }
  .hx-live .hx-viewport { user-select: none; -webkit-user-select: none; }
  .hx-live .hx-card img { -webkit-user-drag: none; }
  .hx-live .hx-stage { position: absolute; inset: 0; display: block;
    max-width: none; margin: 0; transform-style: preserve-3d;
    will-change: transform; }
  .hx-live .hx-card { position: absolute; left: 50%; top: 50%;
    width: min(300px, 27vw); border-radius: 14px;
    border: 1px solid rgba(242, 239, 233, 0.14); }
  .hx-live .hx-card.is-front { box-shadow: 0 30px 80px rgba(0, 0, 0, 0.55); }
  .hx-live .hx-card span { position: absolute; left: 0; right: 0; bottom: 0;
    padding: 28px 14px 12px; border-radius: 0 0 14px 14px; color: #fff;
    background: linear-gradient(transparent, rgba(0, 0, 0, 0.65)); }
  .hx-live .hx-status { position: absolute; left: 0; right: 0; bottom: 18px;
    margin: 0; z-index: 2000; pointer-events: none; }

  @media (max-width: 720px) {
    .hx-live .hx-card { width: min(240px, 46vw); }
    .hx-live .hx-card span { font-size: 13px; padding: 20px 10px 9px; }
    .hx-stage { grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); }
  }
</style>
</head>
<body>
<section class="hx" aria-label="Helix photo gallery">
  <div class="hx-head">
    <h2>The Long Climb</h2>
    <p>Twenty-seven photographs wound around one axis. Scroll to wind the
       helix, drag sideways to spin it, or use the arrow keys.</p>
  </div>
  <div class="hx-track">
    <div class="hx-viewport" tabindex="0" role="region"
         aria-roledescription="carousel"
         aria-label="Helix gallery. Arrow keys move between photographs; Home and End jump to the first and last.">
      <div class="hx-stage">
        <a class="hx-card" href="https://picsum.photos/seed/helix-01/1200/1500" data-title="Coastline"><img src="https://picsum.photos/seed/helix-01/480/600" data-full="https://picsum.photos/seed/helix-01/900/1125" alt="Coastline — photograph 01 of 27" decoding="async"><span>01 · Coastline</span></a>
        <a class="hx-card" href="https://picsum.photos/seed/helix-02/1200/1500" data-title="Harbour Lights"><img src="https://picsum.photos/seed/helix-02/480/600" data-full="https://picsum.photos/seed/helix-02/900/1125" alt="Harbour Lights — photograph 02 of 27" decoding="async"><span>02 · Harbour Lights</span></a>
        <a class="hx-card" href="https://picsum.photos/seed/helix-03/1200/1500" data-title="Old Town Steps"><img src="https://picsum.photos/seed/helix-03/480/600" data-full="https://picsum.photos/seed/helix-03/900/1125" alt="Old Town Steps — photograph 03 of 27" decoding="async"><span>03 · Old Town Steps</span></a>
        <a class="hx-card" href="https://picsum.photos/seed/helix-04/1200/1500" data-title="Market Morning"><img src="https://picsum.photos/seed/helix-04/480/600" data-full="https://picsum.photos/seed/helix-04/900/1125" alt="Market Morning — photograph 04 of 27" loading="lazy" decoding="async"><span>04 · Market Morning</span></a>
        <a class="hx-card" href="https://picsum.photos/seed/helix-05/1200/1500" data-title="Hill Road"><img src="https://picsum.photos/seed/helix-05/480/600" data-full="https://picsum.photos/seed/helix-05/900/1125" alt="Hill Road — photograph 05 of 27" loading="lazy" decoding="async"><span>05 · Hill Road</span></a>
        <a class="hx-card" href="https://picsum.photos/seed/helix-06/1200/1500" data-title="River Bend"><img src="https://picsum.photos/seed/helix-06/480/600" data-full="https://picsum.photos/seed/helix-06/900/1125" alt="River Bend — photograph 06 of 27" loading="lazy" decoding="async"><span>06 · River Bend</span></a>
        <a class="hx-card" href="https://picsum.photos/seed/helix-07/1200/1500" data-title="Studio Window"><img src="https://picsum.photos/seed/helix-07/480/600" data-full="https://picsum.photos/seed/helix-07/900/1125" alt="Studio Window — photograph 07 of 27" loading="lazy" decoding="async"><span>07 · Studio Window</span></a>
        <a class="hx-card" href="https://picsum.photos/seed/helix-08/1200/1500" data-title="Night Tram"><img src="https://picsum.photos/seed/helix-08/480/600" data-full="https://picsum.photos/seed/helix-08/900/1125" alt="Night Tram — photograph 08 of 27" loading="lazy" decoding="async"><span>08 · Night Tram</span></a>
        <a class="hx-card" href="https://picsum.photos/seed/helix-09/1200/1500" data-title="Orchard Wall"><img src="https://picsum.photos/seed/helix-09/480/600" data-full="https://picsum.photos/seed/helix-09/900/1125" alt="Orchard Wall — photograph 09 of 27" loading="lazy" decoding="async"><span>09 · Orchard Wall</span></a>
        <a class="hx-card" href="https://picsum.photos/seed/helix-10/1200/1500" data-title="Lighthouse Path"><img src="https://picsum.photos/seed/helix-10/480/600" data-full="https://picsum.photos/seed/helix-10/900/1125" alt="Lighthouse Path — photograph 10 of 27" loading="lazy" decoding="async"><span>10 · Lighthouse Path</span></a>
        <a class="hx-card" href="https://picsum.photos/seed/helix-11/1200/1500" data-title="Desert Station"><img src="https://picsum.photos/seed/helix-11/480/600" data-full="https://picsum.photos/seed/helix-11/900/1125" alt="Desert Station — photograph 11 of 27" loading="lazy" decoding="async"><span>11 · Desert Station</span></a>
        <a class="hx-card" href="https://picsum.photos/seed/helix-12/1200/1500" data-title="Rain Arcade"><img src="https://picsum.photos/seed/helix-12/480/600" data-full="https://picsum.photos/seed/helix-12/900/1125" alt="Rain Arcade — photograph 12 of 27" loading="lazy" decoding="async"><span>12 · Rain Arcade</span></a>
        <a class="hx-card" href="https://picsum.photos/seed/helix-13/1200/1500" data-title="Mountain Hut"><img src="https://picsum.photos/seed/helix-13/480/600" data-full="https://picsum.photos/seed/helix-13/900/1125" alt="Mountain Hut — photograph 13 of 27" loading="lazy" decoding="async"><span>13 · Mountain Hut</span></a>
        <a class="hx-card" href="https://picsum.photos/seed/helix-14/1200/1500" data-title="Ferry Deck"><img src="https://picsum.photos/seed/helix-14/480/600" data-full="https://picsum.photos/seed/helix-14/900/1125" alt="Ferry Deck — photograph 14 of 27" loading="lazy" decoding="async"><span>14 · Ferry Deck</span></a>
        <a class="hx-card" href="https://picsum.photos/seed/helix-15/1200/1500" data-title="Garden Gate"><img src="https://picsum.photos/seed/helix-15/480/600" data-full="https://picsum.photos/seed/helix-15/900/1125" alt="Garden Gate — photograph 15 of 27" loading="lazy" decoding="async"><span>15 · Garden Gate</span></a>
        <a class="hx-card" href="https://picsum.photos/seed/helix-16/1200/1500" data-title="Cliff Village"><img src="https://picsum.photos/seed/helix-16/480/600" data-full="https://picsum.photos/seed/helix-16/900/1125" alt="Cliff Village — photograph 16 of 27" loading="lazy" decoding="async"><span>16 · Cliff Village</span></a>
        <a class="hx-card" href="https://picsum.photos/seed/helix-17/1200/1500" data-title="Snow Field"><img src="https://picsum.photos/seed/helix-17/480/600" data-full="https://picsum.photos/seed/helix-17/900/1125" alt="Snow Field — photograph 17 of 27" loading="lazy" decoding="async"><span>17 · Snow Field</span></a>
        <a class="hx-card" href="https://picsum.photos/seed/helix-18/1200/1500" data-title="Canal Bridge"><img src="https://picsum.photos/seed/helix-18/480/600" data-full="https://picsum.photos/seed/helix-18/900/1125" alt="Canal Bridge — photograph 18 of 27" loading="lazy" decoding="async"><span>18 · Canal Bridge</span></a>
        <a class="hx-card" href="https://picsum.photos/seed/helix-19/1200/1500" data-title="Workshop Bench"><img src="https://picsum.photos/seed/helix-19/480/600" data-full="https://picsum.photos/seed/helix-19/900/1125" alt="Workshop Bench — photograph 19 of 27" loading="lazy" decoding="async"><span>19 · Workshop Bench</span></a>
        <a class="hx-card" href="https://picsum.photos/seed/helix-20/1200/1500" data-title="Palm Court"><img src="https://picsum.photos/seed/helix-20/480/600" data-full="https://picsum.photos/seed/helix-20/900/1125" alt="Palm Court — photograph 20 of 27" loading="lazy" decoding="async"><span>20 · Palm Court</span></a>
        <a class="hx-card" href="https://picsum.photos/seed/helix-21/1200/1500" data-title="Stone Tower"><img src="https://picsum.photos/seed/helix-21/480/600" data-full="https://picsum.photos/seed/helix-21/900/1125" alt="Stone Tower — photograph 21 of 27" loading="lazy" decoding="async"><span>21 · Stone Tower</span></a>
        <a class="hx-card" href="https://picsum.photos/seed/helix-22/1200/1500" data-title="Lake Jetty"><img src="https://picsum.photos/seed/helix-22/480/600" data-full="https://picsum.photos/seed/helix-22/900/1125" alt="Lake Jetty — photograph 22 of 27" loading="lazy" decoding="async"><span>22 · Lake Jetty</span></a>
        <a class="hx-card" href="https://picsum.photos/seed/helix-23/1200/1500" data-title="Forest Clearing"><img src="https://picsum.photos/seed/helix-23/480/600" data-full="https://picsum.photos/seed/helix-23/900/1125" alt="Forest Clearing — photograph 23 of 27" loading="lazy" decoding="async"><span>23 · Forest Clearing</span></a>
        <a class="hx-card" href="https://picsum.photos/seed/helix-24/1200/1500" data-title="City Rooftops"><img src="https://picsum.photos/seed/helix-24/480/600" data-full="https://picsum.photos/seed/helix-24/900/1125" alt="City Rooftops — photograph 24 of 27" loading="lazy" decoding="async"><span>24 · City Rooftops</span></a>
        <a class="hx-card" href="https://picsum.photos/seed/helix-25/1200/1500" data-title="Salt Flats"><img src="https://picsum.photos/seed/helix-25/480/600" data-full="https://picsum.photos/seed/helix-25/900/1125" alt="Salt Flats — photograph 25 of 27" loading="lazy" decoding="async"><span>25 · Salt Flats</span></a>
        <a class="hx-card" href="https://picsum.photos/seed/helix-26/1200/1500" data-title="Village Square"><img src="https://picsum.photos/seed/helix-26/480/600" data-full="https://picsum.photos/seed/helix-26/900/1125" alt="Village Square — photograph 26 of 27" loading="lazy" decoding="async"><span>26 · Village Square</span></a>
        <a class="hx-card" href="https://picsum.photos/seed/helix-27/1200/1500" data-title="Dawn Ridge"><img src="https://picsum.photos/seed/helix-27/480/600" data-full="https://picsum.photos/seed/helix-27/900/1125" alt="Dawn Ridge — photograph 27 of 27" loading="lazy" decoding="async"><span>27 · Dawn Ridge</span></a>
      </div>
      <p class="hx-status" aria-live="polite">27 photographs — scroll to wind the helix</p>
    </div>
  </div>
</section>
<p class="hx-after">Ordinary page content resumes here. The helix section
   above is one pinned moment in a longer page, not the whole page.</p>
<script>
(function () {
  'use strict';
  var section = document.querySelector('.hx');
  if (!section) return;
  var track = section.querySelector('.hx-track');
  var viewport = section.querySelector('.hx-viewport');
  var stage = section.querySelector('.hx-stage');
  var status = section.querySelector('.hx-status');
  var cards = Array.prototype.slice.call(section.querySelectorAll('.hx-card'));
  var N = cards.length;
  if (N < 6) return;

  var CFG = { snap: true, viewAngle: 10, tilt: 6, dimFloor: 0.55, gap: 28 };
  var mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var mqNarrow = window.matchMedia('(max-width: 720px)');

  var p = 0, pTarget = 0, prevP = 0;      // p = front-card index (float)
  var coilVel = 0, mVel = 0;              // cards/sec: stretch vs momentum
  var mode = 'scroll';                     // scroll | drag | momentum | snap
  var G = null, raf = 0, lastT = 0, visible = true;
  var tiltX = 0, tiltY = 0, tiltTX = 0, tiltTY = 0;
  var drag = null, snapAnim = null, snapTimer = 0, snappingScroll = false;
  var suppressClick = false, lastFront = -1;

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  function geom() {
    var narrow = mqNarrow.matches;
    var perTurn = narrow ? 7 : 9;                    // step 51.4deg / 40deg
    var turnsVisible = narrow ? 4 : 2.8;
    var cardW = cards[0].offsetWidth || 280;
    var step = 360 / perTurn;
    return {
      perTurn: perTurn, turnsVisible: turnsVisible, step: step, cardW: cardW,
      R: (cardW + CFG.gap) / (2 * Math.sin(step * Math.PI / 360)),
      rise: ((stage.clientHeight || window.innerHeight) / turnsVisible) / perTurn
    };
  }

  function layout() {
    var screens = clamp((N - 1) * 0.22, 3, 10);     // pinned scroll length
    track.style.height = Math.round(window.innerHeight * (1 + screens)) + 'px';
    G = geom();
  }

  function scrollP() {
    var span = track.offsetHeight - window.innerHeight;
    if (span <= 0) return 0;
    return clamp(-track.getBoundingClientRect().top / span, 0, 1) * (N - 1);
  }

  function scrollTopFor(index) {
    var span = track.offsetHeight - window.innerHeight;
    return window.scrollY + track.getBoundingClientRect().top +
           (index / (N - 1)) * span;
  }

  function syncScroll() {  // hand p back to the scrollbar, invisibly (pinned)
    snappingScroll = true;
    window.scrollTo({ top: scrollTopFor(clamp(p, 0, N - 1)), behavior: 'auto' });
    setTimeout(function () { snappingScroll = false; }, 80);
  }

  function render() {
    if (!G) return;
    var stretch = 1 + Math.min(Math.abs(coilVel) * 0.06, 0.35);
    var lean = clamp(coilVel * 1.4, -7, 7);
    stage.style.transform =
      'rotateX(' + (CFG.viewAngle + lean + tiltX).toFixed(2) + 'deg)' +
      ' rotateY(' + tiltY.toFixed(2) + 'deg)';
    var fadeStart = (G.turnsVisible / 2) * G.perTurn;
    var fadeSpan = G.perTurn * 0.6;
    for (var i = 0; i < N; i++) {
      var card = cards[i], d = i - p, ad = Math.abs(d);
      if (ad > fadeStart + fadeSpan) {               // outside update window
        if (card.dataset.off !== '1') {
          card.dataset.off = '1';
          card.style.opacity = '0';
          card.style.visibility = 'hidden';
          card.style.pointerEvents = 'none';
          card.tabIndex = -1;
          card.setAttribute('aria-hidden', 'true');
        }
        continue;
      }
      card.dataset.off = '';
      var theta = d * G.step, rad = theta * Math.PI / 180;
      var cos = Math.cos(rad), sin = Math.sin(rad);
      var x = sin * G.R, y = d * G.rise * stretch, z = (cos - 1) * G.R;
      // scaleX(-1) on the far side un-mirrors the photo; the flip happens
      // edge-on at 90deg, where the card has zero apparent width.
      card.style.transform =
        'translate(-50%,-50%) translate3d(' + x.toFixed(1) + 'px,' +
        y.toFixed(1) + 'px,' + z.toFixed(1) + 'px) rotateY(' +
        theta.toFixed(2) + 'deg)' + (cos < 0 ? ' scaleX(-1)' : '');
      var fade = ad <= fadeStart ? 1 : 1 - (ad - fadeStart) / fadeSpan;
      var back = cos < 0 ? 1 + cos * 0.25 : 1;       // far-side dip to 0.75
      card.style.opacity = (fade * back).toFixed(3);
      card.style.visibility = 'visible';
      card.style.filter = 'brightness(' +
        (CFG.dimFloor + (1 - CFG.dimFloor) * Math.max(cos, 0)).toFixed(3) + ')';
      card.style.zIndex = String(1000 + Math.round(cos * 100));
      card.style.pointerEvents = ad <= G.perTurn * 0.5 ? 'auto' : 'none';
      card.tabIndex = ad <= 2 ? 0 : -1;
      if (ad > fadeStart) card.setAttribute('aria-hidden', 'true');
      else card.removeAttribute('aria-hidden');
      if (ad < 1.5) {                                // thumb -> full near front
        var img = card.querySelector('img');
        if (img && img.dataset.full && !img.dataset.upgraded) {
          img.dataset.upgraded = '1';
          img.src = img.dataset.full;
        }
      }
    }
    var front = Math.round(clamp(p, 0, N - 1));
    if (front !== lastFront) {
      if (cards[lastFront]) cards[lastFront].classList.remove('is-front');
      cards[front].classList.add('is-front');
      lastFront = front;
      status.textContent = (front + 1) + ' of ' + N + ' · ' +
        cards[front].dataset.title;
    }
  }

  function startSnap(to) {
    to = clamp(Math.round(to), 0, N - 1);
    snapAnim = { from: p, to: to, t0: performance.now(),
                 dur: Math.min(900, 340 + 120 * Math.abs(to - p)) };
    mode = 'snap';
  }

  function frame(t) {
    raf = requestAnimationFrame(frame);
    var dt = Math.min((t - lastT) / 1000, 0.05);
    lastT = t;
    if (dt <= 0 || !visible) return;
    if (mode === 'scroll') {
      pTarget = scrollP();
      p += (pTarget - p) * (1 - Math.exp(-dt * 7));  // scrub catch-up lag
      if (Math.abs(pTarget - p) < 0.0005) p = pTarget;
    } else if (mode === 'momentum') {
      p += mVel * dt;
      mVel *= Math.exp(-dt * 2.2);
      if (p <= 0 || p >= N - 1) { p = clamp(p, 0, N - 1); mVel = 0; }
      if (Math.abs(mVel) < 0.4) startSnap(p);
    } else if (mode === 'snap' && snapAnim) {
      var k = (t - snapAnim.t0) / snapAnim.dur;
      if (k >= 1) { p = snapAnim.to; snapAnim = null; mode = 'scroll'; syncScroll(); }
      else {
        var e = 1 - Math.pow(1 - k, 3);
        p = snapAnim.from + (snapAnim.to - snapAnim.from) * e;
      }
    }
    var instVel = (p - prevP) / dt;
    prevP = p;
    coilVel += (instVel - coilVel) * Math.min(1, dt * 10);
    tiltX += (tiltTX - tiltX) * Math.min(1, dt * 6);
    tiltY += (tiltTY - tiltY) * Math.min(1, dt * 6);
    render();
  }

  // Snap to an integer front card once pinned scrolling settles.
  window.addEventListener('scroll', function () {
    if (!CFG.snap || mode !== 'scroll' || snappingScroll) return;
    clearTimeout(snapTimer);
    snapTimer = setTimeout(function () {
      var rect = track.getBoundingClientRect();
      if (rect.top > -10 || rect.bottom < window.innerHeight + 10) return;
      var target = Math.round(pTarget);
      if (Math.abs(pTarget - target) < 0.03) return;
      snappingScroll = true;
      window.scrollTo({ top: scrollTopFor(target), behavior: 'smooth' });
      setTimeout(function () { snappingScroll = false; }, 700);
    }, 160);
  }, { passive: true });

  // Drag: horizontal spins (touch-action: pan-y leaves vertical to scroll).
  viewport.addEventListener('pointerdown', function (e) {
    if (e.button !== undefined && e.button !== 0) return;
    drag = { id: e.pointerId, x0: e.clientX, p0: p, moved: false,
             lastP: p, lastT: performance.now(), vel: 0 };
    // No pointer capture yet: capturing on pointerdown retargets the
    // click to the viewport and card links would never fire. Capture
    // only once this is definitely a drag (below).
  });
  viewport.addEventListener('dragstart', function (e) { e.preventDefault(); });
  viewport.addEventListener('pointermove', function (e) {
    if (drag && e.pointerId === drag.id) {
      var dx = e.clientX - drag.x0;
      if (!drag.moved && Math.abs(dx) > 6) {
        drag.moved = true;
        try { viewport.setPointerCapture(e.pointerId); } catch (err) {}
      }
      if (!drag.moved) return;
      mode = 'drag';
      var raw = drag.p0 - dx / (G.cardW * 0.85);
      var next = raw < 0 ? raw * 0.35
               : raw > N - 1 ? (N - 1) + (raw - (N - 1)) * 0.35 : raw;
      var now = performance.now(), dt = Math.max((now - drag.lastT) / 1000, 0.001);
      drag.vel = drag.vel * 0.7 + ((next - drag.lastP) / dt) * 0.3;
      drag.lastP = next; drag.lastT = now;
      p = next; pTarget = p;
    } else if (e.pointerType === 'mouse') {          // pointer axis tilt
      tiltTY = clamp((e.clientX / window.innerWidth - 0.5) * 2, -1, 1) * CFG.tilt;
      tiltTX = -clamp((e.clientY / window.innerHeight - 0.5) * 2, -1, 1) * 3;
    }
  });
  function endDrag(e) {
    if (!drag || e.pointerId !== drag.id) return;
    if (drag.moved) {
      suppressClick = true;
      setTimeout(function () { suppressClick = false; }, 50);
      // Held still before release = no fling, whatever the earlier velocity.
      mVel = performance.now() - drag.lastT > 80 ? 0 : clamp(drag.vel, -14, 14);
      if (Math.abs(mVel) < 0.4) startSnap(p); else mode = 'momentum';
    }
    drag = null;
  }
  viewport.addEventListener('pointerup', endDrag);
  viewport.addEventListener('pointercancel', endDrag);
  viewport.addEventListener('pointerleave', function () { tiltTX = 0; tiltTY = 0; });

  viewport.addEventListener('click', function (e) {
    var card = e.target.closest ? e.target.closest('.hx-card') : null;
    if (suppressClick) { e.preventDefault(); e.stopPropagation(); return; }
    if (!card) return;
    var idx = cards.indexOf(card);
    if (idx !== Math.round(p)) { e.preventDefault(); startSnap(idx); }
    // Clicking the front card follows its link.
  }, true);

  viewport.addEventListener('keydown', function (e) {
    var cur = Math.round(p), to = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') to = cur + 1;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') to = cur - 1;
    else if (e.key === 'Home') to = 0;
    else if (e.key === 'End') to = N - 1;
    if (to !== null) { e.preventDefault(); startSnap(to); }
  });

  viewport.addEventListener('focusin', function (e) {
    var card = e.target.closest ? e.target.closest('.hx-card') : null;
    if (!card) return;
    var idx = cards.indexOf(card);
    if (Math.abs(idx - p) > 0.5) startSnap(idx);
  });

  var resizeTimer = 0;
  window.addEventListener('resize', function () {
    if (!section.classList.contains('hx-live')) return;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      var rect = track.getBoundingClientRect();
      var wasPinned = rect.top <= 0 && rect.bottom >= window.innerHeight;
      layout();
      if (wasPinned && mode === 'scroll') syncScroll();
      render();
    }, 150);
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      lastT = performance.now();
    }).observe(track);
  }

  function init() {
    if (mqReduce.matches) return;                    // grid stays as authored
    section.classList.add('hx-live');                // JS-gated live state
    layout();
    p = pTarget = prevP = scrollP();
    render();
    lastT = performance.now();
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(frame);
  }

  function destroy() {
    cancelAnimationFrame(raf);
    section.classList.remove('hx-live');
    track.style.height = '';
    stage.style.transform = '';
    cards.forEach(function (card) {
      card.removeAttribute('style');
      card.removeAttribute('aria-hidden');
      card.removeAttribute('tabindex');
      card.classList.remove('is-front');
      delete card.dataset.off;
    });
    lastFront = -1;
    status.textContent = N + ' photographs — scroll to wind the helix';
    mode = 'scroll';
  }

  if (mqReduce.addEventListener) {
    mqReduce.addEventListener('change', function (e) {
      if (e.matches) destroy(); else init();
    });
  }
  init();
})();
</script>
</body>
</html>
```

### How the drivers share one `p`

- **Scroll (primary).** The track is `1 + screens` viewports tall; the
  viewport sticks. `scrollP()` maps track progress to `0 … N−1`; the rAF
  loop eases `p` toward it (scrub lag). On 160ms of scroll idle while
  pinned, the page smooth-scrolls to the nearest integer's scroll
  position — snap that moves the scrollbar, so `p` and scroll never
  disagree afterwards.
- **Drag.** Pointer capture on the viewport; movement past 6px takes
  `mode` away from scroll (and suppresses the click that would follow).
  Release velocity becomes momentum with exponential friction; below
  0.4 cards/sec it snaps to the nearest integer, then `syncScroll()`
  writes that position back to the scrollbar invisibly (the stage is
  pinned, so nothing on screen moves).
- **Keyboard / click / focus.** Arrows step ±1, Home/End jump to the
  ends, clicking a non-front card winds it to front, clicking the front
  card follows its link, tabbing to a card winds it front. All go
  through the same `startSnap()` tween + scroll sync.
- **Velocity.** `coilVel` is measured from actual `Δp/Δt` regardless of
  driver, so scroll, drag and momentum all stretch and lean the coil the
  same way, and it relaxes on its own when `p` stops moving.

### GSAP variant

If the page already loads GSAP, swap the driver, keep the renderer:
`ScrollTrigger` with `pin: true`, `end: "+=" + screens * 100 + "%"`,
`scrub: 0.6`, `snap: 1 / (N - 1)`, tweening a proxy `{ p: 0 }` to
`{ p: N - 1 }` with `ease: "none"` and `onUpdate: render`. Drag still
writes the proxy and calls `ScrollTrigger`'s scroll position sync on
release. Do not tween card transforms with GSAP — `render()` computing
them from `p` is the mechanism; tweening 27 transforms independently is
how occlusion and dim drift out of sync with position.

## Mobile

- Narrow gate at 720px: **7 cards per turn** (step ≈51.4°), **4 turns
  visible**, card `min(240px, 46vw)`. Fewer, larger steps keep each card
  readable; more turns visible keeps the coil tall on a portrait screen.
  These are Vault's narrow defaults; geometry recomputes from them on
  resize, and if the section was pinned the scroll position is re-synced
  so `p` does not jump.
- `touch-action: pan-y` is load-bearing: vertical swipe belongs to page
  scroll (which winds the helix — the primary gesture), horizontal drag
  spins with momentum. Removing it traps the user in the pin.
- Side cards bleed off both edges at phone widths. That is the coil
  being wider than the screen, and it reads correctly; do not shrink R
  to fit the whole turn in — the front card becomes tiny.
- Stage height is `100svh`, not `100vh`, so mobile browser chrome
  collapsing does not resize the coil mid-wind.
- Test on a real phone: filter brightness on ~25 composited cards is the
  main cost (see Performance); if a low-end device janks, drop the dim
  floor filter first, keep transforms.

## Accessibility

- Cards are real `<a>` links with real `alt` text and visible captions
  in both states; the grid fallback is fully tabbable and readable with
  no JS at all. Replace the demo alt text ("photograph 07 of 27") with
  descriptions of the actual images.
- The viewport is `tabindex="0"`, `role="region"`,
  `aria-roledescription="carousel"`, labelled with the keyboard model:
  arrows step, Home/End jump. Arrow keys only act while the viewport (or
  a card in it) has focus — page scrolling elsewhere is untouched.
- A polite live status line announces the front card ("7 of 27 · Night
  Tram") and is the visible counter; it updates only when the front
  index changes, not per frame.
- In live mode only the front ±2 cards are tabbable (`tabindex` managed
  per frame) and cards past the fade window get `aria-hidden="true"`, so
  keyboard and screen-reader users are not tabbing through 27 mostly
  invisible links. Trade-off, stated plainly: reaching card 20 by Tab
  alone means winding with arrows/End instead — that is why Home/End and
  the status line exist. If the set must be fully tabbable, do not use
  this effect; use the grid.
- `prefers-reduced-motion`: JS never adds `.hx-live`; the plain grid
  stays, no pin, no winding. If the preference changes mid-session, the
  recipe tears the live state down (inline styles removed, grid
  restored) or builds it up, live.
- Focus is visible (`:focus-visible` outline) and tabbing to a card
  winds it to front, so focus is never on an edge-on sliver.

## Performance

- Animate `transform`, `opacity` and `filter` only. No layout reads in
  the frame loop: geometry (R, rise, step) is cached and recomputed on
  resize only; `scrollP()` reads one rect per frame.
- Update window: cards beyond the fade end (~±2 turns desktop) are set
  hidden once and skipped. A 50-card helix still only transforms ~25
  cards per frame.
- `will-change: transform` on the stage only — never on every card
  (27 promoted layers with filters is how mobile GPUs run out of
  memory). The front card alone carries the big `box-shadow`.
- Images: lazy-loaded thumbs (`loading="lazy"`, `decoding="async"`,
  first three eager), full size swapped in only within 1.5 slots of
  front and only once. Seeded `picsum.photos` URLs in the recipe are
  placeholders — swap in real assets with the same thumb/full split.
- The rAF loop pauses via `IntersectionObserver` when the track is
  off-screen; `dt` is clamped so returning to the tab never slingshots
  `p`.

## Do / Don't

**Do**

- Derive R and rise from card width, step, turns-visible and stage
  height, every time. The formulas are the design.
- Keep one `p` and one `render()`. Every driver writes `p`; every visual
  (position, z-index, dim, fade, status) reads `p`.
- Snap by moving the scrollbar to the integer, and sync scroll after
  drag/momentum/keys, so scroll and `p` can never disagree.
- Keep the authored grid as the fallback and gate the live state behind
  JS + motion preference.
- Let the coil bleed off the edges and overlap its own turns; density
  and occlusion are what sell the spiral.

**Don't**

- Don't set card transforms once and rotate a parent — that is the
  cylinder; without per-card rise there is no helix.
- Don't use `backface-visibility: hidden` (deletes the far side) or
  leave far-side photos mirrored (use the edge-on `scaleX(-1)` flip).
- Don't guess R, hard-code rise in px, or shrink the coil to fit a
  phone screen width.
- Don't snap `p` without moving scroll, trap vertical touch
  (`touch-action: none`), or let drag clicks follow links.
- Don't put `will-change` on the cards, animate width/top/left, or load
  full-size images for the whole set up front.
- Don't loop the sequence (wrapping last → first breaks the start/end
  that makes it a helix; if it must loop, build the cylinder).

## Combination notes

- One pinned showpiece per page region: pair with a quiet hero and plain
  content sections; count against the max-2-pins budget. A second pinned
  effect (stacking cards, horizontal scroll) needs a long plain section
  between them.
- The status line doubles as the caption block: title, index and a
  one-line note per card can live there instead of on the cards, driven
  by the same front-index change.
- Works as the gallery chapter of a scrolltelling page: text chapters
  before/after, helix as the visual chapter. Keep the scroll length
  honest — at 0.22 screens/card a 50-card helix is a 10-screen
  commitment; trim the set before trimming the per-card scroll.
- Router recap: looping ring → `3d-carousel-cylinder`; driven row →
  `11-cover-flow`; walked corridor → `gallery-corridor-walk`; climbing
  sequence with a first and last card → this skill.

## What changed (Den pack #12)

New skill in pack #12, researched from the Den reel brief (~40° step,
vertical rise, scroll/drag winding) against the GSAP Vault helix opened
in full and snippet-level spiral/vortex references (honesty notes
above). Dedup verdict NEW: closest existing skill
`3d-carousel-cylinder` is a closed single ring with transforms set once
and only the parent rotating — no rise, no turns, no first/last card;
`11-cover-flow` is a single-baseline row. This skill adds the open-ended
multi-turn sequence: one progress value as front-card index, per-card
computed `translate3d`/`rotateY` with cos-derived occlusion and dimming,
the edge-on `scaleX(-1)` far-side un-mirror, velocity coil-stretch and
lean, drag momentum handing back to a scroll source of truth, integer
snap via the scrollbar, and the JS-gated plain-grid fallback for
reduced motion and no-JS.
