---
name: flip-animation
description: "Build FLIP layout animation with the GSAP Flip plugin \u2014 when a grid is filtered, sorted or toggled, surviving tiles glide from their old positions to their new ones while leavers fade in place and enterers fade/scale in. Use for filterable portfolios, shop grids, galleries, shuffles and view toggles where users must track where items went. Never for pagination (new data has no constancy to preserve) or 100+ tile grids; under reduced motion the change applies instantly with duration 0."
---

# FLIP Animation

FLIP is how a layout change stops being a teleport. The name is the method — **First** (record every tile's position), **Last** (apply the filter or reorder so the layout jumps instantly), **Invert** (transform each tile back to look unmoved), **Play** (animate the transforms to zero so tiles glide home). The user's eye keeps *object constancy*: instead of re-scanning a shuffled grid, they watch their item travel. Filtering is the entry case; the same primitive covers sort, shuffle, grid↔list toggles, move-between-lists, and shared-element expansion (`Flip.fit()` — card grows into detail view).

This skill is one effect only. For a full page, combine it with at most 3–4 other effects from the pack (one hero effect maximum), and apply FLIP to one grid — it is a supporting utility effect, never the hero.

## When to use

- Filterable portfolios, shop grids and galleries where categories change which tiles are visible.
- Sort and shuffle controls, grid↔list view toggles, moving items between containers (cart, favourites, shortlists).
- Any discrete layout change the user triggers and then needs to *follow* — the glide is the explanation of what changed.
- Shared-element transitions: a card expanding into its detail view via `Flip.fit()`.

## When NOT to use

- Pagination or fresh data loads — new content has no previous position, so there is no constancy to preserve; a plain fade is honest there.
- Very large grids (100+ tiles moving at once is visual noise and real compositing cost).
- Continuous, pointer-driven motion — FLIP animates *discrete* state changes, not drags (that is Cover Flow / Dock territory).
- As a hide/show replacement with no movement: if you are not going to glide, you do not need FLIP — but never just hide/show a *filterable* grid either; the glide is the point.
- Tiles whose size is not reserved before images load — Flip will measure the wrong boxes and glide to the wrong places.

## Reference examples (researched 2026-12-10)

- **GSAP Flip plugin — official documentation** (the canonical API: `Flip.getState()` → mutate → `Flip.from()`, plus `absolute`, `scale`, `nested`, `onEnter`/`onLeave`, `Flip.fit()` and `Flip.batch()`; Flip has been **free since GSAP 3.13**): https://gsap.com/docs/v3/Plugins/Flip/
- **MotionKit — GSAP Flip Animation: 12 Demos** (plain-language FLIP explainer with hand-rolled `getBoundingClientRect()` equivalents, 12 live demos — filterable grid, expand-to-detail, reorder, move-between-lists — every one keyboard-operable with a "Turn motion off" button): https://motionkit.io/blog/gsap-flip-animation
- **GSAP Vault — Filterable Image Gallery with Flip** (complete production tutorial: category filters + CSS grid, survivors glide, leavers fade in place, enterers fade/scale in, full reduced-motion fallback, fixed `aspect-ratio` warning): https://gsapvault.com/blog/gsap-image-gallery
- **WebDevPuneet — Flip Grid Shuffle** (one `withFlip()` helper serving shuffle — a real Fisher–Yates on live DOM nodes — sort, and grid↔list toggle; the `absolute: true` rationale and 0.03 stagger choreography): https://webdevpuneet.com/ui-snippets/flip-grid-shuffle/
- **GSAP Prompt Library — UI-07 Flip Grid Filter** (spec-grade defaults for exactly this use case: duration 0.5s, ease `power2.inOut`, enter 0.3s, leave 0.2s, `absolute: true`, reduced motion read at click time, live-region result count): https://gsap.brxprod.com/effects/ui-07/

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Method | **First → Last → Invert → Play** | `Flip.getState(targets)` → mutate the DOM → `Flip.from(state, …)`. The mutation between capture and play must be synchronous and plain (class toggle, display swap, reorder). |
| Duration | **0.5s default** (band 0.5–0.6s) | Production grid defaults: UI-07 0.5, GSAP Vault 0.55, Motion Lab 0.6. The recipe's 0.6 is the top of the range — use it for long travel distances (few columns, big grids). ~1s is only for single-element fit/expand. |
| Ease | **`power2.inOut`** for filtering | **Corrected from the recipe's `power3.out`:** a layout move starts *and ends* at rest, so it needs ease-in-out; `power3.out` starts at full speed and snaps at departure. `power3.out`/`power3.inOut` remain acceptable for short nudges and shuffles. |
| Stagger | **0.02–0.03** in DOM order | Vault and Puneet use 0.03 — items ripple instead of moving as one rigid mass. Above ~0.05 a big grid feels laggy at the tail. |
| Enter | **0.3–0.4s** from opacity 0, scale **0.6–0.9** → 1 | UI-07: 0.3s opacity-led; Motion Lab: from scale 0.6 at 0.4s; Vault: from scale 0.9. |
| Leave | **0.2–0.3s** to opacity 0, scale **0.6–0.9** | Leavers fade **in place** — they must stay positioned while fading or the grid collapses mid-animation. |
| `absolute: true` | **Always on for grid/flex flips** | The recipe's missing essential: takes animating items out of flow at their captured coordinates so mid-flight items don't push siblings around and the grid can't re-wrap tiles still moving. Container needs `position: relative`. |
| Tiles | **Fixed `aspect-ratio`** (e.g. 4/3) and reserved dimensions | Measure wrong boxes and everything glides wrong. Set aspect-ratio in CSS and dimensions before images load. |
| `scale` option | Default off (Flip resizes via width/height); `scale: true` for expand/fit cases | Scale is GPU-cheaper but distorts content mid-flight when aspect changes. Same-size tile moves: no visual difference. `nested: true` when tiles contain transformed children; `simple: true` (position/scale only) is the faster mode for many targets. |
| Colour (optional) | `Flip.getState(t, { props: 'backgroundColor,color' })` | Interpolates colour between states when a class toggle changes a tile's background — crossfade instead of snap while it glides. |
| Reduced motion | **Duration 0, read at click time** | Flip *and* enter/leave fades go to 0; the filter still applies instantly. Never disable the filter — only the glide. |
| Feedback | Live region announces **"N results"** after each filter | Screen-reader users otherwise lose the count when tiles silently vanish. Filter chips need an unambiguous active state — under reduced motion, chip state + instant reflow is the *only* feedback. |

## Build recipe

GSAP core + Flip plugin via CDN (free since GSAP 3.13 — no Club licence, no "when available" caveat). Tiles are gradient panels with captions here; swap in real images inside the same fixed-aspect tiles without changing the JS.

```html
<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/Flip.min.js"></script>

<div class="flip-bar" role="group" aria-label="Filter projects">
  <button type="button" class="chip is-on" data-filter="all">All</button>
  <button type="button" class="chip" data-filter="brand">Branding</button>
  <button type="button" class="chip" data-filter="web">Web</button>
  <button type="button" class="chip" data-filter="print">Print</button>
</div>
<p class="flip-count" id="flipCount" aria-live="polite">6 results</p>
<div class="flip-grid" id="flipGrid">
  <article class="tile" data-cat="brand" style="--g:linear-gradient(135deg,#d4ff3f,#4d7cff)"><h3>Project One</h3><span>Branding</span></article>
  <article class="tile" data-cat="web" style="--g:linear-gradient(135deg,#ff4d00,#ffb84d)"><h3>Project Two</h3><span>Web</span></article>
  <article class="tile" data-cat="print" style="--g:linear-gradient(135deg,#4d7cff,#111)"><h3>Project Three</h3><span>Print</span></article>
  <article class="tile" data-cat="brand" style="--g:linear-gradient(135deg,#0c1e18,#e6ff55)"><h3>Project Four</h3><span>Branding</span></article>
  <article class="tile" data-cat="web" style="--g:linear-gradient(135deg,#7a1f3d,#ff4d00)"><h3>Project Five</h3><span>Web</span></article>
  <article class="tile" data-cat="print" style="--g:linear-gradient(135deg,#f4f2ed,#8a877f)"><h3>Project Six</h3><span>Print</span></article>
</div>
```

```css
.flip-bar { display:flex; gap:8px; flex-wrap:wrap; margin-bottom:10px; }
.chip {
  font:500 14px/1 "Inter",sans-serif; padding:10px 18px; border-radius:999px; cursor:pointer;
  background:transparent; color:#111214; border:1px solid rgba(17,18,20,.3);
}
.chip.is-on { background:#111214; color:#f4f2ed; border-color:#111214; }
.chip:focus-visible { outline:2px solid #4d7cff; outline-offset:2px; }
.flip-count { font:400 13px/1 "Inter",sans-serif; opacity:.55; margin:0 0 16px; }
.flip-grid { position:relative; display:grid; grid-template-columns:repeat(3, 1fr); gap:16px; }
.tile {
  aspect-ratio:4/3; border-radius:10px; background:var(--g); padding:16px;
  display:flex; flex-direction:column; justify-content:flex-end; color:#0a0a0a;
}
.tile h3 { margin:0 0 2px; font:600 17px/1.2 "Inter",sans-serif; }
.tile span { font:400 12px/1 "Inter",sans-serif; opacity:.65; }
.tile.hide { display:none; }
@media (max-width:640px){ .flip-grid { grid-template-columns:repeat(2, 1fr); } }
```

```js
gsap.registerPlugin(Flip);
const grid = document.getElementById('flipGrid');
const tiles = gsap.utils.toArray('.tile');
const count = document.getElementById('flipCount');
const reducedMQ = window.matchMedia('(prefers-reduced-motion: reduce)');

document.querySelectorAll('.chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    document.querySelectorAll('.chip').forEach((c) => c.classList.toggle('is-on', c === chip));
    const filter = chip.dataset.filter;
    const reduced = reducedMQ.matches; // read AT CLICK TIME, not once at load
    const dur = reduced ? 0 : 0.55;

    // FIRST — record every tile's current geometry (batch: all reads before any writes)
    const state = Flip.getState(tiles);

    // LAST — apply the change; layout jumps instantly
    let visible = 0;
    tiles.forEach((t) => {
      const show = filter === 'all' || t.dataset.cat === filter;
      t.classList.toggle('hide', !show);
      if (show) visible++;
    });
    count.textContent = visible + (visible === 1 ? ' result' : ' results');

    // INVERT + PLAY — Flip offsets tiles to look unmoved, then glides them home.
    // absolute: true is essential in grid/flex: mid-flight tiles leave the flow
    // so the grid cannot re-wrap tiles that are still moving.
    Flip.from(state, {
      duration: dur,
      ease: 'power2.inOut',          // layout moves start AND end at rest
      absolute: true,
      scale: false,                  // same-size tiles: resize via width/height; use true for expand/fit
      nested: true,
      stagger: 0.03,                 // researched band 0.02–0.03
      onEnter: (els) => gsap.fromTo(els,
        { opacity: 0, scale: 0.9 },
        { opacity: 1, scale: 1, duration: reduced ? 0 : 0.35, ease: 'power2.out', overwrite: true }),
      onLeave: (els) => gsap.fromTo(els,
        { opacity: 1, scale: 1 },
        { opacity: 0, scale: 0.9, duration: reduced ? 0 : 0.25, ease: 'power2.in', overwrite: true })
    });
    // Rapid re-clicks are safe: the next getState() forces in-flight flips to complete first.
  });
});
```

Notes on the recipe:

- **Shuffle / sort / view toggle:** the same wrapper serves every operation — capture state, mutate (a Fisher–Yates shuffle of the live DOM nodes, a sort, or a class that switches grid→list), then `Flip.from` with the same config. Flip does not care *why* the geometry changed.
- **Hand-rolled fallback:** FLIP needs no plugin in principle — record `getBoundingClientRect()` per tile (First), mutate (Last), set `transform: translate(dx, dy)` from First − Last (Invert), then transition transforms to none (Play). The plugin earns its place on nested transforms, rotation/skew, reparenting, and interruption handling; MotionKit's demos prove the hand-rolled route.
- **React:** capture state *before* the state update and run `Flip.from` in a layout effect after render; clean up with `Flip.killFlipsOf` on unmount/interruption.
- **`Flip.fit()`:** for card→detail expansion, `Flip.fit(card, detailPanel, { scale: true, duration: 0.6–1.0 })` — the single-element case is where the longer durations live.
- **Colour crossfade:** add `props: 'backgroundColor,color'` to the `getState` call when the filter also toggles a class that recolours tiles.

## Mobile / touch replacement

- FLIP is input-agnostic — tap a chip, the grid glides. No hover is involved, so **no touch fallback is needed**.
- Small screens mean fewer columns and longer travel distances: duration toward the 0.6s end reads better there.
- Large grids of big images moving simultaneously can jank on low-end GPUs — cap simultaneous movers or shorten the duration on small screens.

## Accessibility

- Reduced motion pattern is unanimous and explicit: read `matchMedia('(prefers-reduced-motion: reduce)')` **at interaction time**; when it matches, duration 0 for the Flip and the enter/leave fades — the filter applies instantly. A manual "Turn motion off" toggle (MotionKit's demos) is the user-facing equivalent and a good addition.
- Never disable the *filter itself* — only the glide.
- Announce the result count in a polite live region after every filter (in the recipe), and keep the active chip's state unambiguous — with no glide, chip state + instant reflow is the only feedback.
- Hidden tiles leave the tab order: `display: none` after the leave completes (the recipe's `.hide` class does this via the class toggle; Flip's `absolute` handling keeps leavers visible-but-unfocusable only during their 0.25s fade).

## Performance

- FLIP is the *performant* way to animate layout precisely because the expensive layout happens once (the instant Last state) and playback is transform-only.
- `getState` costs one `getBoundingClientRect()` per tile — a forced reflow if layout is dirty, so batch it: capture all states before any DOM writes (the recipe does).
- `absolute: true` during flight prevents continuous grid re-wrapping — a net performance win despite the style writes.
- `simple: true` (position/scale only) is the documented faster mode for many-target flips; reach for it before reaching for fewer tiles.

## Do / Don't

- ✅ Do set `absolute: true`, a `position: relative` container, and fixed `aspect-ratio` tiles before measuring anything.
- ✅ Do use `power2.inOut` at 0.5s for grid filtering, stagger 0.02–0.03, and let leavers fade in place.
- ✅ Do read the reduced-motion preference at click time and announce the result count.
- ✅ Do reuse the same capture→mutate→play wrapper for filter, sort, shuffle and view toggles.
- ❌ Don't use `power3.out` for grid filtering — it snaps at departure; layout moves end at rest.
- ❌ Don't hide/show a filterable grid without the glide, animate width/height/top/left by hand, or measure tiles whose images haven't reserved their boxes.
- ❌ Don't FLIP a pagination change or a 100+ tile grid.

## Combination notes

- Pairs well with: Hover Image Reveal on the same index (rows instead of tiles — pick one presentation per section, FLIP the filter above it), Stacking Cards in a neighbouring section (different scroll rhythm), Text Roll on Hover on the filter chips' nav cousins, Cover Flow as an alternative browsing mode for the same collection in a different section.
- Clashes with: Pinning a FLIP grid inside a pinned stage (layout measurement + pin spacers fight — measure after refresh, or better, don't), Horizontal Scroll tracks (FLIP assumes a reflowing grid, not a translated track), a second filtering system on the same items.
- Page budget: a utility effect — it never counts as the hero effect, and it should be the only layout-motion system on its grid.

## What changed from the original pack recipe

Researched corrections baked into this skill (full evidence in the pack's research file `15-flip-animation.md`): the ease **corrected from `power3.out` to `power2.inOut`** for grid filtering (layout moves start and end at rest; `power3.out` snaps at departure); **`absolute: true` + relative container added** — the recipe's biggest omission, essential in grid/flex; enter/leave numbers specified (enter 0.3–0.4s from opacity 0 / scale 0.6–0.9, leave 0.2–0.3s, leavers held in place); fixed `aspect-ratio` tiles, `scale`/`nested`/`simple` options, and in-flight re-capture behaviour added; the plugin caveat **updated — Flip is free since GSAP 3.13**, always available via CDN/npm, with hand-rolled FLIP kept as a valid no-dependency fallback; reduced-motion pattern (duration 0 at click time) and the live-region result count added. Confirmed as-is: the four FLIP steps exactly as the recipe states them, duration 0.6s at the top of the production 0.5–0.6s band (default here 0.5–0.55), stagger 0.02 (band extended to 0.03), fading removed items out and new items in, and the founding rule — never just hide and show; the glide is the point.
