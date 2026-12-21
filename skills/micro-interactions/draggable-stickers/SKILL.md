---
name: draggable-stickers
description: "Build draggable stickers \u2014 a bounded board (classically a footer) scattered with die-cut stickers the visitor can grab, throw with inertia, and watch land at random slight angles. Use as the playful last band of a page for travel, studio, services or perks brands where nothing essential lives only on a sticker. GSAP Draggable + InertiaPlugin; stickers only get touch-action none (never the board), links fire on tap not drag, and reduced motion keeps the drag but kills throw, lift and wobble."
---

# Draggable Stickers

A footer — or any bounded band — turned into a toy: a scatter of die-cut stickers, each with its white keyline border and soft shadow, waiting to be picked up. Dragging is glued 1:1 to the pointer with a cosmetic tilt; all the "physics" lives in the release, when inertia converts the throw's velocity into a decaying glide that bounces off the board's edges and lands with a small elastic wobble at a random slight angle. It feels like paper because the end point of every throw is solved before the glide starts — bounds are respected by the destination, never clamped mid-flight.

This skill is one effect only. For a full page, combine it with at most 3–4 other effects from the packs (one hero effect maximum). The stickers are the page's closing joke, not its structure.

## When to use

- A footer, about band or perks section for a brand with a sticker-pack identity: travel destinations, studio services, skills, product perks.
- The last band of a page, where play costs no comprehension and manufactures dwell time and screenshots.
- Anywhere 8–15 small illustrated objects can be scattered with room to land.

## When NOT to use

- Anywhere essential navigation or the only copy of important content would live on a sticker. Links on stickers are a bonus, never the only path.
- Dense or formal product UI — a throwable footer under a checkout is a tone failure.
- Boards with no negative space: thrown stickers need somewhere to land.
- Full-board `touch-action: none` on mobile — it traps users at the bottom of the page (see Mobile).
- Users who prefer reduced motion get the garnish removed: no glide, peel, lift or wobble (see Accessibility) — if the board is *only* the garnish, reconsider using it there.

## Reference examples (researched 2026-12-10)

> ⚠️ Honesty note: this effect comes from Charles Liu's reel "10 website effects that hit different", whose demo-site links were lead-gen (comment "STANDOUT") — **the reel's original demo site is UNIDENTIFIED**. Every reference below is an **equivalent** found by web research — a real site or demo doing the same mechanic — not the reel's site.

- **Max Schleining — Flux, "Throw it." (ThrowDesk)** — the closest equivalent, opened and read in full including the complete component code: a desk of stickers on GSAP Draggable + InertiaPlugin, tilt while dragging, wobble on landing — "suddenly it feels like paper": https://www.max-schleining.de/en/lab/flux
- **Framer Marketplace — 20 Sticker Board (BrandingUp)** — the productised version (up to 30 die-cut stickers; Peel, Lift, Lean, Slap Tilt, Throw, Bounds, Reset properties; double-click resets; keyboard support; tap-vs-drag link rule) — read via search-result page text: https://www.framer.com/marketplace/components/20-sticker-board/
- **GSAP Prompt Library CRD-27 — Throwable Card** (parameter source: throw resistance 1800, max tilt 14°, lift scale 1.04, click tolerance 6px): https://gsap.brxprod.com/effects/crd-27/ · **WebDevPuneet — Draggable Throw Notes** (edgeResistance 0.72, press lift 1.06, landing `random(-4, 4)`): https://mail.webdevpuneet.com/ui-snippets/drag-throw-notes/

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Engine | **GSAP Draggable + InertiaPlugin**, `bounds: <board>`, `inertia: true` | Draggable handles pointer/touch/edges; InertiaPlugin reads release velocity. Verify the CDN bundle actually contains both plugins (free since GSAP 3.13). |
| Edge resistance | **0.65–0.72** | 0.7 in Flux, 0.72 in Throw Notes, 0.65 in Motion Lab. |
| Drag tilt | **rotation = deltaX × 1.6** (Flux), or velocity-based at **0.012° per px/s**, clamp **±14°** | Tilt is velocity theatre. The velocity model (quickTo 0.35s `power3.out`) also straightens the sticker when the pointer stops; the delta model is simpler and proven. |
| Press lift | **Scale 1.04–1.06, rotation → 0, z-index to front** | Held sticker reads as "picked up flat". The z-index counter on press is non-negotiable — a sticker that slides *under* its siblings feels broken. |
| Landing | **`random(-12, 12)` with `elastic.out(1, 0.5)`** (Flux) or `random(-4, 4)` over 0.4s `power2.out` (Throw Notes) | Resting stickers sit at varied slight angles (±4–12°). A board where everything lands at 0° looks typeset, not stuck-on. |
| Throw limits | **Max glide ≈ 0.7s; throw resistance ≈ 1800** | CRD-27 defaults. The glide's destination is solved up front, so it never overshoots the bounds mid-flight. |
| Click tolerance | **~6px** | Below = click (a sticker link fires); above = drag (the link is suppressed). |
| Sticker count / size | **8–15 lively** (component ceiling 30 is a cap, not a target); reference notes ≈ **168px** | Start positions in **percentages**, so the scatter survives resize. |
| Die-cut style | **White keyline ≈ 4–8px + soft drop shadow**; one saturated fill per sticker | The white keyline is what makes disparate illustrations read as one set on any ground. Shadow grows while held, settles on landing — shadow does most of the depth work. |
| Ground | **Flat, contrasting** | Dark footer + bright stickers is the reel's arrangement. Gradients and textures fight the die-cut edges. |
| Reset | **Double-click the board** restores start positions | From the Framer board. Users will scatter your layout; give them an undo. |

## Build recipe

A bounded board, stickers absolutely positioned in percentages, one Draggable per sticker. The whole mechanic is the verified Flux configuration; the lift, front-bringing and click rule are wired around it.

```html
<footer class="board" id="stickerBoard" aria-label="Sticker board — drag the stickers">
  <p class="board-hint">Psst — drag the stickers. Double-click to tidy up.</p>
  <div class="sticker" style="--x:6%;  --y:18%; --r:-8deg; background:#ff4d00">Lisbon</div>
  <div class="sticker" style="--x:24%; --y:52%; --r:6deg;  background:#4d7cff">Surf</div>
  <div class="sticker" style="--x:44%; --y:14%; --r:-4deg; background:#d4ff3f; color:#111">Est. 2019</div>
  <div class="sticker" style="--x:63%; --y:48%; --r:9deg;  background:#ff7ab8">Night trains</div>
  <a class="sticker" href="#trips" style="--x:80%; --y:20%; --r:-6deg; background:#7c5cff">All trips →</a>
</footer>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/Draggable.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/InertiaPlugin.min.js"></script>
```

```css
.board {
  position: relative; min-height: 420px; overflow: hidden;
  background: #0a0a0a; border-radius: 24px 24px 0 0; /* flat dark ground */
}
.board-hint {
  position: absolute; top: 18px; left: 50%; transform: translateX(-50%);
  color: #f4f2ed; opacity: .65; font: 500 13px/1.4 "Inter", sans-serif; letter-spacing: .04em;
}
.sticker {
  position: absolute; left: var(--x); top: var(--y);
  padding: 14px 20px; border-radius: 999px;
  border: 5px solid #fff;                       /* the die-cut keyline */
  box-shadow: 0 6px 18px rgba(0,0,0,.35);
  color: #fff; font: 700 16px/1 "Space Grotesk", sans-serif; text-decoration: none;
  cursor: grab; touch-action: none;              /* stickers only — never the board */
  user-select: none; -webkit-user-select: none;
  transform: rotate(var(--r));
  will-change: transform;
}
.sticker:active { cursor: grabbing; }
.sticker:focus-visible { outline: 3px solid #d4ff3f; outline-offset: 3px; }
```

```js
const reducedStickers = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const board = document.getElementById('stickerBoard');

if (board && window.gsap && window.Draggable) {
  gsap.registerPlugin(Draggable);
  if (window.InertiaPlugin && !reducedStickers) gsap.registerPlugin(InertiaPlugin);

  let zTop = 10;
  const stickers = gsap.utils.toArray('.sticker');

  // Remember percentage starts for the double-click reset.
  const homes = stickers.map((el) => ({ x: el.style.getPropertyValue('--x'), y: el.style.getPropertyValue('--y') }));

  Draggable.create(stickers, {
    type: 'x,y',
    bounds: board,
    inertia: !reducedStickers && !!window.InertiaPlugin,  // reduced motion: no glide
    edgeResistance: 0.7,
    minimumMovement: 6,                                    // ~6px click tolerance
    onPress() {
      this.target.style.zIndex = ++zTop;                   // grabbed sticker comes to front
      if (!reducedStickers) {
        gsap.to(this.target, { scale: 1.05, rotation: 0, duration: 0.25, ease: 'power2.out' });
      }
    },
    onDrag() {
      if (!reducedStickers) gsap.to(this.target, { rotation: this.deltaX * 1.6, duration: 0.2, overwrite: 'auto' });
    },
    onThrowComplete() {
      if (reducedStickers) return;
      gsap.to(this.target, { rotation: gsap.utils.random(-12, 12), duration: 0.7, ease: 'elastic.out(1, 0.5)' });
    },
    onRelease() {
      if (!reducedStickers) gsap.to(this.target, { scale: 1, duration: 0.3, ease: 'power2.out' });
    },
    onClick() {
      // Fires only for a press under the movement tolerance — drags never navigate.
      const href = this.target.getAttribute('href');
      if (href) window.location.hash = href;
    }
  });

  board.addEventListener('dblclick', () => {
    stickers.forEach((el, i) => {
      el.style.setProperty('--x', homes[i].x);
      el.style.setProperty('--y', homes[i].y);
      gsap.to(el, { x: 0, y: 0, rotation: parseFloat(el.style.getPropertyValue('--r')) || 0,
                    duration: reducedStickers ? 0 : 0.6, ease: 'elastic.out(1, 0.5)' });
    });
  });
}
```

Notes on the recipe:

- **Artwork:** real stickers should be SVG or transparent PNG/WebP illustrations with the white keyline baked in or applied as border/outline — SVG is preferred, it scales to the die-cut edge for free. The pill labels above are the stand-in shape (the Framer board generates pill/circle/star/burst text shapes the same way).
- **The throw is solved, not simulated.** InertiaPlugin computes the glide's end point from release velocity + resistance + bounds *before* animating. Do not hand-roll a velocity loop that clamps position per frame — mid-flight clamping is exactly what makes amateur versions feel sticky at the edges.
- **Velocity tilt variant:** for a more refined feel, replace the `deltaX × 1.6` tilt with CRD-27's model — a ticker-sampled velocity fed to a `quickTo` rotation at 0.35s `power3.out`, clamped ±14°, so the sticker also straightens when the pointer pauses mid-drag.
- **Peel:** the Framer board adds a corner peel on grab. It is garnish on top of lift — add it only after drag/throw/land all feel right, and it dies with the other garnish under reduced motion.

## Mobile / touch replacement

- Draggable handles touch natively. The one hard rule: **`touch-action: none` on the stickers only.** A full-footer `touch-action: none` traps mobile users at the bottom of the page — in a footer, that is an exit blocker.
- Small screens get **fewer, larger stickers with their own positions** (the Framer board ships separate phone positions). A desktop scatter scaled down is unusable — thumbs need targets, and throws need room.
- The board must never be the page's only scrollable escape: gestures that start off-sticker scroll the page normally.

## Accessibility

- `prefers-reduced-motion: reduce` = **the drag stays, the physics garnish goes**: no inertia glide (the sticker stops where dropped), no peel, no lift scale, no landing wobble. Dragging is user-driven 1:1 movement, which is why it survives the preference while the autonomous glide does not. The recipe wires this through the `reducedStickers` flag at setup.
- Keyboard support (from the Framer board's model): stickers are focusable in DOM order; Enter/Space "lifts", arrow keys move, Enter drops. If a sticker is a link it must be reachable and operable as a link without dragging.
- Tap-vs-drag: a press under ~6px is a click and must fire the link; a drag must never fire it. Test both.
- Give the board an accessible label and keep the hint text readable — discoverability is part of the effect.

## Performance

- Trivial GPU cost: a dozen absolutely-positioned elements, transform-only (x/y/rotation/scale). Draggable writes transforms directly — no layout thrash, no per-frame reads.
- Real costs are asset weight (keep illustrations as optimised SVG) and shadow overdraw — but only the held sticker moves, so in practice it is a non-issue.
- No rAF loop of your own: Draggable and InertiaPlugin own the motion. Nothing runs when nobody is dragging.

## Do / Don't

- ✅ Do scatter 8–15 stickers at varied slight angles on a flat, contrasting ground.
- ✅ Do bring the grabbed sticker to front, every time, with a z-index counter.
- ✅ Do ship the double-click reset and the hint line — discovery and undo are part of the pattern.
- ✅ Do set start positions in percentages so the board survives resize.
- ❌ Don't put the only copy of anything important on a sticker.
- ❌ Don't set `touch-action: none` on the board or footer — stickers only.
- ❌ Don't hand-roll throw physics with per-frame clamping; use the solved-endpoint plugin.
- ❌ Don't land every sticker at 0° — random slight resting angles are the "stuck-on" read.
- ❌ Don't keep the throw/lift/wobble for reduced-motion users.

## Combination notes

- Pairs well with: Reveal Footer (pack #1) — the sticker board *inside* the revealed footer is the reel's own arrangement and the strongest closer in either pack; Text Roll on Hover (pack #1) for the footer's ordinary links beside the board; Magnetic Button (pack #1) as the one calm CTA above the play area.
- Clashes with: Image Trail (pack #1) in the same band (two pointer toys fighting over the same surface), Dock Magnification (pack #1) nearby (another grabbable-feeling row), Fluid Sim (this pack) as the footer background — a moving ground makes die-cut edges unreadable.
- Page budget: a supporting/closer effect. It spends no hero budget and should be the last interactive thing on the page.

## What changed from the reel's description

The reel shows "a footer turned into movable travel illustrations" with no mechanics. Research established what the reel could not: the effect is **not a physics simulation** — it is 1:1 direct drag plus a solved-endpoint inertia throw, and the numbers are specific (edgeResistance ≈0.7, tilt deltaX × 1.6 or ±14° velocity-clamped, landing at `random(-12, 12)` with an elastic ease, ~6px click tolerance, throw capped ≈0.7s). Two production rules the reel never mentions turned out to be load-bearing: `touch-action: none` belongs on the stickers only, and reduced motion keeps the drag while killing the throw. The reel's original site remains unidentified — all parameters come from the equivalents above, chiefly Flux's published code.
