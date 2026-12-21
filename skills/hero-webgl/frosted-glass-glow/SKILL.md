---
name: frosted-glass-glow
description: "Build a frosted glass glow grid \u2014 frosted-glass tiles (translucent fill + backdrop blur) over a dark or colourful ground, lit by one lamp that tracks the cursor behind the glass: each tile paints a radial gradient from coordinates recomputed per tile, so the light stays continuous across the grid and flares tile borders as it passes. Use for feature/bento grids, pricing tiers and tile walls of 4\u201312 tiles. Never more than ~12 frosted tiles per viewport (backdrop-blur cost), tiles must be fully legible with the glow off, and no hover lift under reduced motion."
---

# Frosted Glass Glow

A grid of frosted-glass tiles sits over a colourful or dark ground. A single light source tracks the cursor *behind* the glass: every tile paints a radial gradient centred on the cursor's position relative to that tile, so the glow is continuous across the whole grid — it spills into neighbouring tiles and catches their borders as it crosses the gaps. The frost diffuses it, so it reads as a lamp moving behind glass, not a sticker pasted on top. Two layers do the work: a soft **surface glow** (low opacity, large radius) and a brighter **border glow** (the same gradient masked to the 1px edge ring). Remove the blur and it collapses into a plain spotlight card; the frost plus the shared-grid coordinates are the effect.

This skill is one effect only. For a full page, combine it with at most 3–4 other effects from the packs (one hero effect maximum), and let this grid be a section below the hero, not the hero itself.

## When to use

- Feature / bento grids, pricing tiers, dashboard tile walls — anywhere 4–12 tiles compete for attention and the light can quietly map the grid's geometry.
- Dark SaaS-style pages (the Linear/Vercel pattern this family comes from), or bright pages where a colourful ground gives the frost something to diffuse.
- Sections where exploration should be rewarded: the lamp reveals itself only to a moving pointer, and costs nothing to anyone who doesn't move one.

## When NOT to use

- More than ~12 frosted tiles in a viewport. `backdrop-filter: blur()` is the real cost of this effect; long blurred lists make phones slow.
- Tiles whose text is only legible *because* of the glow. The light is garnish — with the glow off, every tile must already read perfectly.
- Light, flat, print-like pages with no ground behind the tiles: frost with nothing behind it is just a grey box.
- Content-critical grids (dense data tables, comparison matrices) where a moving light under text is a distraction and a contrast risk.
- As a hero. This is a supporting section effect; a full-viewport lamp behind glass has no headline moment.

## Reference examples (researched 2026-12-10)

**Honesty note:** this effect comes from Charles Liu's reel "10 website effects that hit different". The reel's demo-site links are lead-gen (comment "STANDOUT"), so **the original site shown in the reel is UNIDENTIFIED**. Every reference below is an **equivalent** — a real example of the documented "spotlight card" family combined with true backdrop-filter glass, which together are mechanically what the reel shows.

- **Animated Creativity — Glass Cards** — the closest single equivalent: true frosted tiles (`--glass-blur: 16px`, white 8% fill, white 18% border, radius 20px) with one shared wrapper-level pointer whose spotlight (340px default) lights the edges of neighbouring cards; documents the touch behaviour and the no-blur fallback: https://www.animatedcreativity.com/showcase/glass-cards/
- **Goodhandover — Bento Grid Spotlight Hover** — the grid-continuity mechanism in its purest form, full source published: one delegated `pointermove` recomputes `--mx`/`--my` **per card from each card's own bounding box**; radius default 240px, intensity default 0.35, colour `#38bdf8`: https://goodhandover.co.uk/web-effects/bento-hover-spotlight/
- **FreeDesignMD — "What Is a Spotlight Card?"** — the distilled production rules for the family: radius 200–300px, muted glow at low opacity, hairline border ~8% white that the glow brightens, CSS variables so the pointer never triggers a re-render: https://freedesignmd.com/lexicon/spotlight-card
- Supporting: Empire UI's React spotlight-card write-up confirms the same mechanic in component form and the key warning — never store pointer position in framework state (a re-render per mousemove); write CSS variables directly on the DOM node: https://empire-ui.com/blog/spotlight-card-react

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Tracking | **1 delegated `pointermove`** on the grid wrapper, rAF-throttled | Never one listener per tile, never framework state per move. |
| Coordinates | `--mx` / `--my` **recomputed per tile from that tile's own rect** | This is the whole trick: one light, many viewports into it. A single grid-level coordinate painted identically on every tile breaks the continuity and the neighbour spill. |
| Glow radius | **240px** default (typical band 200–340px; playground range 120–420px) | One `--r` on the grid so the whole wall agrees. |
| Glow intensity | Surface **0.10–0.35 alpha** (default 0.35); border layer brighter and tighter | Muted/desaturated colour reads premium; a saturated lamp reads gaming. |
| Glow colour | One accent (`#38bdf8` cyan, `#a78bfa` violet, `#f59e0b` amber, brand accent) or white 20% | White/pale neutral gives the most "frosted lamp" feel. One colour only. |
| Frost | `backdrop-filter: blur(12–20px)`, **16px default** + fill white 8–12% | More blur ≠ better; it just costs more. Paint the glow *inside* the tile as a gradient — never blur a moving light element. |
| Border | 1px, white **8–30%**; separate masked radial layer for the edge flare | The border flare as the light passes is the single most premium detail. |
| Tile radius | **16–20px** | |
| Fade in/out | Glow layer **opacity 200–300ms** on enter/leave | So the lamp "turns on/off" softly instead of popping. |
| Smoothing (optional) | Lerp **0.1–0.2/frame** toward the pointer | Trails like a physical lamp. The references ship direct mapping (zero lag), which still reads well because the gradient is soft — default to direct. |
| Hover lift (optional) | **−3px, 0.25s ease** | Off under reduced motion, and the first thing to cut on busy grids. |
| Tile budget | **≤ ~12 frosted tiles per viewport** | The backdrop-blur ceiling. ~10 fine, ~100 blurred rows make phones slow. |
| Grid gaps | **12–20px** | Small enough that the light reads as continuous across gaps. |
| Ground | Dark (`#090d16`, slate-900 tiles) **or** colourful gradient/photo | The glass route needs a colourful ground; the dark route needs the glow. One of the two must feed the frost. |
| Fallbacks | No `backdrop-filter` → solid translucent fill; no JS → static glass, no glow | Text stays readable in every fallback. Content is never touched. |

## Build recipe

One listener on the grid; per move, each tile gets its own `--mx`/`--my`. The surface glow is the tile's `::before`; the border flare is a `::after` masked to the 1px ring with the padding-box trick. Both layers are `pointer-events: none` and fade on the grid's hover state.

```html
<section class="glass-grid" id="glassGrid">
  <article class="glass-tile">
    <h3>Realtime sync</h3>
    <p>Every change lands everywhere in under a second.</p>
  </article>
  <article class="glass-tile">
    <h3>Edge rendering</h3>
    <p>Pages are built at the edge, close to your readers.</p>
  </article>
  <article class="glass-tile">
    <h3>Usage analytics</h3>
    <p>Traffic, errors and timing without a separate tool.</p>
  </article>
  <!-- 4–12 tiles total per viewport -->
</section>
```

```css
.glass-grid {
  --r: 240px;                    /* glow radius */
  --glow: 56, 189, 248;          /* glow colour as r,g,b — one accent */
  display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 16px;
  padding: 24px; border-radius: 24px;
  background: linear-gradient(135deg, #7c5cff, #22d3ee 55%, #ff5c8a); /* colourful ground for the frost */
}
.glass-tile {
  position: relative; overflow: hidden; border-radius: 18px; padding: 22px;
  background: rgba(255, 255, 255, .08);
  border: 1px solid rgba(255, 255, 255, .18);
  -webkit-backdrop-filter: blur(16px); backdrop-filter: blur(16px);
  color: #0b1220;
}
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .glass-tile { background: rgba(255, 255, 255, .88); } /* solid fill, text stays readable */
}
.glass-tile::before { /* surface glow */
  content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none;
  background: radial-gradient(var(--r) circle at var(--mx, 50%) var(--my, 50%),
              rgba(var(--glow), .35), transparent 70%);
  opacity: 0; transition: opacity .25s ease;
}
.glass-tile::after { /* border flare, masked to the 1px ring */
  content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1px; pointer-events: none;
  background: radial-gradient(calc(var(--r) * .75) circle at var(--mx, 50%) var(--my, 50%),
              rgba(var(--glow), .6), transparent 70%);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor; mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  mask-composite: exclude;
  opacity: 0; transition: opacity .25s ease;
}
.glass-grid:hover .glass-tile::before, .glass-grid:hover .glass-tile::after { opacity: 1; }
.glass-tile > * { position: relative; } /* content above the glow layers */
.glass-tile h3 { margin: 0 0 6px; font: 700 17px/1.3 "Inter", sans-serif; }
.glass-tile p  { margin: 0; font: 400 13.5px/1.55 "Inter", sans-serif; opacity: .82; }
.glass-tile:focus-visible { outline: 2px solid #fff; outline-offset: 3px; }

@media (prefers-reduced-motion: reduce) {
  .glass-tile::before, .glass-tile::after { transition: none; } /* no fade, no lift — direct light only */
}
```

```js
// One delegated listener; --mx/--my recomputed PER TILE from that tile's own rect.
// Direct mapping (no smoothing) is the researched default.
const grid = document.getElementById('glassGrid');
if (grid) {
  const tiles = Array.from(grid.querySelectorAll('.glass-tile'));
  let raf = 0, lastEvent = null;

  const paint = () => {
    raf = 0;
    if (!lastEvent) return;
    for (const tile of tiles) {
      const r = tile.getBoundingClientRect();
      tile.style.setProperty('--mx', (lastEvent.clientX - r.left) + 'px');
      tile.style.setProperty('--my', (lastEvent.clientY - r.top) + 'px');
    }
  };
  grid.addEventListener('pointermove', (e) => {
    lastEvent = e;
    if (!raf) raf = requestAnimationFrame(paint);
  }, { passive: true });
  grid.addEventListener('pointerleave', () => { lastEvent = null; });
}
```

Notes on the recipe:

- **Why per-tile coordinates matter:** if every tile painted the gradient at the *grid's* pointer coordinate, each tile would show a different slice offset — actually the failure mode is the opposite shortcut: one coordinate per tile *centre* (a plain `:hover` glow) never spills into neighbours. Recomputing from each tile's own rect is what makes the light continuous across gaps and borders.
- **Rect reads:** the handler reads one rect per tile per frame — acceptable at ≤12 tiles. For larger grids, cache rects and refresh the cache on scroll/resize instead.
- **Smoothing variant:** to make the lamp trail, keep a rendered position per grid (not per tile), lerp it 0.1–0.2/frame toward the pointer in a rAF loop that idle-stops, and compute `--mx`/`--my` from the *rendered* point. Add it only if the brand wants the physical-lamp feel; direct mapping is the references' default.
- **Dark-ground variant:** swap the colourful ground for `#090d16`, tile fill to `rgba(15,23,42,.88)`, border `rgba(148,163,184,.18)`, text to slate-100/slate-300 — the Goodhandover tokens. The glow layers do not change.
- **Focus parity:** on `:focus-visible`, the best versions also light the glow at the focused tile's centre (set `--mx`/`--my` to 50%/50% from CSS — the recipe's gradient fallback values already do this when no pointer has set them).

## Mobile / touch replacement

- No hover means no roaming light. The documented touch behaviour (reference 1) is the model: while a finger touches and drags, the light follows the touch point and fades on release — the recipe's `pointermove` listener gets this for free with pointer events.
- Otherwise tiles stay static, and that must be a complete experience: fully legible, full contrast, no content revealed by the glow.
- On small screens the grid collapses to one or two columns — the tile budget (≤12 per viewport) gets *easier* to keep, but watch long pages of frosted tiles on low-end phones; the blur cost is per visible tile, so it stays bounded.
- Never let the glow be required to read a tile, at any size.

## Accessibility

- Tiles must be fully legible with the glow **off** — check text contrast in the resting state, then again with the glow at full intensity under the text (the glow raises local background luminance; on busy grounds give body text the milky frost fill, not the thinnest glass).
- `prefers-reduced-motion: reduce`: the glow is pointer-following (user-driven, not autonomous), so direct tracking may stay — but kill the fade transitions and the hover lift (the recipe's media query does the transitions; never add lift outside it). No smoothing lag under reduced motion: a trailing lamp is autonomous-feeling motion.
- Keyboard: tiles that are links/cards must be focusable with a visible focus ring that does not depend on the glow layers; lighting the focused tile's glow at its centre is the parity extra, not a substitute for the ring.
- The glow layers are decorative pseudo-elements — screen readers never see them, and no information may live only in the glow (e.g. never colour-code tile status by glow colour alone).

## Performance

- The pointer side is nearly free: one delegated listener, two CSS custom properties per tile per frame, no layout thrash beyond the bounded rect reads. Never store pointer position in React/Vue state — one re-render per mousemove is the documented production failure.
- The real cost is `backdrop-filter: blur()`: every frosted tile re-blurs its backdrop continuously while anything behind it moves. ≤ ~12 tiles per viewport, blur 12–20px, and paint the glow *inside* the tile (a gradient) rather than blurring a moving light element.
- No JS at all still leaves correct static glass tiles (progressive enhancement); no `backdrop-filter` support falls back to a solid fill via `@supports`. Neither fallback touches content.

## Do / Don't

- ✅ Do recompute `--mx`/`--my` per tile from that tile's own rect — grid-continuous light is the effect.
- ✅ Do build the border flare as its own masked layer; edges catching the light is the premium detail.
- ✅ Do keep gaps at 12–20px so the lamp reads as one light behind one sheet of glass.
- ✅ Do check contrast twice: glow off, and glow at full strength under the text.
- ❌ Don't exceed ~12 frosted tiles per viewport, and don't raise blur past 20px hoping for more frost.
- ❌ Don't use one shared coordinate for all tiles, per-tile hover listeners, or framework state for the pointer.
- ❌ Don't make the glow saturated, multi-coloured, or the only contrast a tile has.
- ❌ Don't add the hover lift under reduced motion, or at all on dense grids.

## Combination notes

- Pairs well with: Magnetic Button (one quiet CTA above the grid), Text Roll on Hover (nav stays calm while the grid plays), Scroll Text Reveal above it (a still manifesto, then a lit grid), Dock Magnification elsewhere on the page (both are pointer-local, but keep them in different sections — two lamps in one viewport compete).
- Clashes with: Image Trail and Hover Image Reveal in the same viewport (three pointer-reactive layers is noise), Liquid Metal or Fluid Sim behind the grid (a moving ground under frosted tiles means constant re-blur of a moving backdrop — the worst performance case this effect has; if the ground moves, drop the backdrop blur and use the dark-ground variant with painted glow only), CRT Effect (scanlines under frost read as dirt, not glass).
- Relatives: this is the pack's *surface* light; the MotionSites liquid-glass technique is the same family without the shared-grid lamp. Hand Behind the Glass is the inverse trick (something behind glass moves on its own) — use one "behind glass" idea per page.
- Page budget: a supporting section effect. The hero effect (image sequence, fluid sim, liquid metal) still owns the first viewport.

## What changed from the reel's description

The reel's one line — "a cursor lights up tiles behind glass" — is confirmed as a real, documented family (the spotlight-card pattern plus true backdrop-filter glass), and research pinned the mechanism the reel never explains: the light is not a per-tile hover state, it is **one lamp painted by every tile from coordinates recomputed against that tile's own rect**, which is why neighbours light up across the gaps. Research also supplied the numbers the reel omits (radius 240px default, surface intensity 0.10–0.35, blur 16px, border ring as a separate masked layer) and the two hard limits: the ≤ ~12 frosted tiles per viewport ceiling imposed by backdrop-blur cost, and the legibility rule — tiles must read perfectly with the glow off. The reel's original demo site could not be verified (lead-gen links), so all parameters come from the equivalent references above, marked as equivalents.
