---
name: learn-more-hover
description: "Build a \"Learn more \u2192\" pill link whose craft detail is that the arrow opens \u2014 the shaft grows ~8px while the head travels the same distance so the arrow stays welded, instead of the whole glyph nudging right. Fast stretch in (0.35s power3.out), slower elastic settle back (0.8s), label nudges 1\u20132px, fill flood leads by 40\u201360ms. Pure-CSS build, repeatable on every link in a grid; focus-visible gets the same grown state, hover-none shows the full arrow at rest, reduced motion removes stretch and elastic entirely."
---

# Learn More Hover (arrow opens)

The primary motion is an arrow advancing. The craft detail — the layer AI skips unless asked — is that **the shaft grows**: the tail stays pinned, the head separates from it, and the arrow *opens up* like it's making room for where you're going. A whole-glyph `translateX(4px)` nudge is the AI default this exists to beat. The imperfect physics is the timing asymmetry: a fast, confident stretch out (0.35s) and a slower elastic settle back (0.8s) — eager forward, springy retreat.

This is a micro-interaction, not a hero effect: it belongs to the micro layer (see `micro-interactions` router) and, unlike a magnetic button, it is a **repeatable link treatment** — every "Learn more" in a card grid can carry it, because nothing moves toward the cursor and no layout shifts if the slot is reserved.

## When to use

- Forward-navigation links where the verb is "go further / open": Learn more, View case study, Read article, Next, See all.
- Repeated link treatments in card grids, list rows and footers — the budget is effectively unlimited.
- Pill CTAs and quiet text links alike; the arrow scales with type (~1.1–1.2em).

## When NOT to use

- Submit, download, save, delete — no forward-space metaphor; the growing shaft would lie about what happens.
- External links (↗): grow along the diagonal or use the two-arrow chip swap variant instead.
- If the pill sits in a row with no reserved space — a pill that widens on hover and shoves its neighbours is the one unforgivable version. Reserve the grown geometry or grow into padding.
- As a substitute for affordance: the rest state must already read as a complete arrow. Hover is enhancement, never the signal that it's a link.

## Reference examples (researched 2026-12-12)

Source item: Charles Liu's "20 High Craft Transitions" reel, item 19 ("Learn more →" pill, arrow expands/opens). His implementation is not linked and is not claimed here; parameters come from the public equivalents below.

- **GSAP Prompt Library — BTN-39 Arrow Stretch** (closest published spec; two-part SVG shaft + head, shaft end and head tweened the identical +8 so the arrow stays joined, 0.35s `power3.out` in / 0.8s `elastic.out(1, 0.5)` back): https://gsap.brxprod.com/effects/btn-39/
- **uiCookies — Arrow Buttons and Links** (pure-CSS family: slide, reveal, pseudo-element shaft grow 16px→30px, two-arrow chip swap): https://uicookies.com/snippets/arrow-buttons-and-links/
- **Microinteractions.dev — Chevron-to-arrow morph** (inverse anatomy: chevron at rest grows a stem, `scaleX(0.5)→1` in 190ms expo-out, transform/opacity only, no bounce): https://microinteractions.dev/chevron-morph/
- Supporting (snippet-level): Yuemiu link-arrow-slide family (shared 0.4s `cubic-bezier(.22,.61,.36,1)`) https://www.yuemiu.net/components/link-arrow-slide/ · Colorion Arrow Push (the baseline nudge, for contrast) https://animatedbuttons.colorion.co/effects/arrow-push/

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Arrow anatomy | **2 parts**: shaft `<line>` + chevron head `<path>`, stroke 2, round caps/joins, `currentColor`, box **1.2em**, viewBox 20 | Two parts are non-negotiable — a single glyph can only slide or distort. |
| Stretch distance | **+8px** (≈70% shaft growth); CSS build: shaft `scaleX(0.55)→1`, head `translateX(+6–8px)` | Shaft tip and head move the *same* amount so the arrow stays welded. Equal displacement is what reads as "opens". |
| Stretch in | **0.35s `power3.out`** (GSAP) / 250–350ms `cubic-bezier(0.19,1,0.22,1)` (CSS) | Confident, decelerating. |
| Return | **0.8s `elastic.out(1, 0.5)`**; calmer: `back.out(2)`; CSS build reverses the same transition | The asymmetry is the signature. Elastic is also the first thing reduced motion removes. |
| Fill flood | **0.4s** expo-out; arrow starts **+40–60ms** later | Fill and arrow share one clock or the arrow finishes before the colour arrives and looks detached. Head pushes into already-arriving colour. |
| Label nudge | `translateX(1–2px)` with the arrow | Secondary detail. Label must not travel the full 8px or the whole button reads as sliding. |
| Label↔arrow gap | **0.5em** | Scales with type. |
| Reserved space | **≥0.6em** after the arrow (padding the tip grows into); fixed slot preferred | `overflow: visible` on the SVG; the grown tip draws past the SVG box. |
| Press state | scale **0.96**, ~160ms | Touch feedback where hover doesn't exist. |
| Focus ring | 2px outline, 3–4px offset, on the un-grown geometry | Focus gets the same grown state as hover (see Accessibility). |
| Gates | `(hover:hover) and (pointer:fine)` for hover; reduced-motion = no stretch, no elastic | Prevents sticky-hover on tap in hybrid devices. |

## Build recipe

Pure CSS (family B): shaft scales from a pinned tail, head translates the matching distance. No JS, no library — which matters for a treatment used 20× per page. Transitions, not keyframes, so a mid-morph leave reverses smoothly from the current position.

```html
<a class="learn-more" href="/case-study">
  <span class="lm-label">Learn more</span>
  <svg class="lm-arrow" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
    <line class="lm-shaft" x1="1" y1="10" x2="17" y2="10"/>
    <path class="lm-head" d="M12 4l6 6-6 6"/>
  </svg>
</a>
```

```css
.learn-more {
  position: relative; isolation: isolate; overflow: hidden;
  display: inline-flex; align-items: center; gap: 0.5em;
  min-height: 44px; padding: 0.7em 1.1em 0.7em 1.3em;
  border: 1.5px solid currentColor; border-radius: 999px;
  color: #111827; text-decoration: none; font: inherit; font-weight: 600;
  transition: color 0.3s ease;
  -webkit-tap-highlight-color: transparent;
}
/* fill flood: clipped by the pill, leads the arrow by ~50ms */
.learn-more::before {
  content: ""; position: absolute; inset: 0; z-index: -1;
  background: #111827; border-radius: inherit;
  transform: scaleX(0); transform-origin: left center;
  transition: transform 0.4s cubic-bezier(0.19, 1, 0.22, 1);
}
.lm-label { transition: transform 0.35s cubic-bezier(0.19, 1, 0.22, 1) 50ms; }
.lm-arrow {
  width: 1.2em; height: 1.2em; overflow: visible; flex: none;
  fill: none; stroke: currentColor; stroke-width: 2;
  stroke-linecap: round; stroke-linejoin: round;
  margin-right: 0.6em; /* reserved room the tip grows into — pill never widens */
}
.lm-shaft {
  transform-box: fill-box; transform-origin: left center;
  transform: scaleX(0.55); /* rest: short shaft, head parked near the tail */
  transition: transform 0.35s cubic-bezier(0.19, 1, 0.22, 1) 50ms;
}
.lm-head {
  transform: translateX(-8px); /* rest: head welded to the short shaft's tip */
  transition: transform 0.35s cubic-bezier(0.19, 1, 0.22, 1) 50ms;
}
.learn-more:active { transform: scale(0.96); transition: transform 160ms ease-out; }
.learn-more:focus-visible { outline: 2px solid #111827; outline-offset: 3px; }

@media (hover: hover) and (pointer: fine) {
  .learn-more:hover { color: #fff; }
  .learn-more:hover::before { transform: scaleX(1); }
  .learn-more:hover .lm-label { transform: translateX(2px); }
  .learn-more:hover .lm-shaft { transform: scaleX(1); }   /* shaft grows… */
  .learn-more:hover .lm-head { transform: translateX(0); } /* …head travels with it */
}
/* focus parity: keyboard gets the identical grown state */
.learn-more:focus-visible { color: #fff; }
.learn-more:focus-visible::before { transform: scaleX(1); }
.learn-more:focus-visible .lm-label { transform: translateX(2px); }
.learn-more:focus-visible .lm-shaft { transform: scaleX(1); }
.learn-more:focus-visible .lm-head { transform: translateX(0); }

@media (prefers-reduced-motion: reduce) {
  .learn-more, .learn-more::before, .lm-label, .lm-shaft, .lm-head { transition: none; }
  .learn-more:active { transform: none; }
}
```

Optional GSAP variant — the elastic return CSS can't do (family A). Tween the shaft's `x2` attribute instead of scaling, so round caps and stroke width never distort; `overwrite: true` so rapid enter/leave reverses from the current position. This variant uses rest geometry in the markup instead of CSS transforms — shaft `x1="1" x2="9.5"`, head `d="M4 4l6 6-6 6"`, and no `scaleX`/`translateX` rest rules:

```js
// Requires GSAP core (attr plugin is built in). Rest: shaft x2=9.5, head vertex at x=10.
document.querySelectorAll('.learn-more').forEach((link) => {
  const shaft = link.querySelector('.lm-shaft');
  const head = link.querySelector('.lm-head');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let active = false;
  const set = (on) => {
    if (on === active || reduced.matches) return;
    active = on;
    gsap.to(shaft, { attr: { x2: on ? 17.5 : 9.5 }, duration: on ? 0.35 : 0.8,
                    ease: on ? 'power3.out' : 'elastic.out(1, 0.5)', overwrite: true });
    gsap.to(head, { x: on ? 8 : 0, duration: on ? 0.35 : 0.8,
                    ease: on ? 'power3.out' : 'elastic.out(1, 0.5)', overwrite: true });
  };
  link.addEventListener('pointerenter', () => set(true));
  link.addEventListener('pointerleave', () => set(false));
  link.addEventListener('focus', () => set(link.matches(':focus-visible')));
  link.addEventListener('blur', () => set(false));
});
```

Variants worth knowing (same skill, different verb): **width-grow** — pseudo-element shaft + rotated-border chevron in a box animating 16px→30px (no SVG; costs layout, reserve the slot); **chevron-to-arrow** — chevron at rest, stem grows in on hover (190ms, no overshoot; quieter, good for dense UI); **two-arrow chip swap** — two arrows in a clipped round chip trade places over 0.38s (reads "next one coming", not "arrow opens"; use for carousels/next buttons). Rejected: whole-glyph `scaleX(1.5)` (distorts head and stroke), plain `translateX(4px)` (the baseline being beaten), `stroke-dashoffset` draw (different verb — and the rest arrow must be complete).

## Mobile / touch replacement

- `@media (hover: none)`: no grow trigger; the arrow is shown fully formed at rest. First tap navigates — never spend a tap "previewing" the hover.
- Touch feedback is the `:active` scale 0.96 (~160ms) and/or a fill flash.
- Hover rules gated behind `(hover:hover) and (pointer:fine)` so hybrid devices don't stick the grown state after a tap.
- Pill tap target ≥44px height regardless of visual size.

## Accessibility

- Arrow is decorative: `aria-hidden="true" focusable="false"`; accessible name is the label text alone. Never let a "→" text glyph enter the name.
- **Focus-visible parity is mandatory**: `:focus-visible` triggers the same grown state as `:hover` (selector pairs in CSS; a single `hovered || focused` flag in the GSAP variant, checking `matches(':focus-visible')` so mouse-click focus doesn't trigger it). Instant-on-focus (0ms) is a defensible alternative — keyboard users tab faster than the morph — but pick one and document it.
- Focus ring 2px, offset 3–4px, drawn on the un-grown pill geometry; never removed because the fill changed.
- Real `<a href>` / `<button>`; label contrast ≥4.5:1 in rest, **half-filled**, and full-fill states — check the midpoint, not just the endpoints.
- **`prefers-reduced-motion: reduce`: kill the stretch and the elastic return entirely**; the fill/colour state change may remain, instant.

## Performance

- CSS build is transform/opacity only — composited, no JS, no layout. No `will-change` needed at this size.
- GSAP variant tweens an SVG attribute per frame (repaint of a ~20px glyph — trivial, but paint, not composite).
- Avoid animating `d: path()` (Safari cannot animate it) and avoid `transition: all` — name transform/opacity explicitly.
- The width-grow variant animates layout of a two-pseudo-element box; negligible, but it is the reason the CSS stem-scale build is the default.

## Do / Don't

- ✅ Do build the arrow from two parts and move shaft tip and head the identical distance.
- ✅ Do reserve the grown geometry (fixed slot or ≥0.6em padding) so nothing shifts.
- ✅ Do run fill and arrow on one clock, fill leading by 40–60ms, label nudging 1–2px.
- ✅ Do give `:focus-visible` the same grown state as `:hover`.
- ❌ Don't nudge the whole glyph `translateX(4px)` and call it craft — that's the default being replaced.
- ❌ Don't scale the whole arrow `scaleX(1.5)` — head angle and stroke distort.
- ❌ Don't let `overflow: hidden` (needed to clip the fill) clip the grown tip — grow inside the padding, or clip the fill layer with its own `border-radius: inherit` wrapper.
- ❌ Don't spend a first tap on touch previewing the hover state.

## Combination notes

- Micro layer (see `micro-interactions` router): repeatable on every link; one craft detail per component — arrow-grow *or* text-roll at full strength, not both.
- **Magnetic button** (`07-magnetic-button`) is the hero-CTA cousin: whole pill leans toward the cursor inside a catch zone, 1–2 per page, JS tracking. They compose — a magnetic hero pill may also grow its arrow — but then drop the label parallax or it double-moves. Router rule: *proximity pull = magnetic; in-place arrow morph = this.*
- Pairs with `03-text-roll` on nav (quiet label roll above, arrow-grow on the CTA) and with `hover-image-reveal` rows (replace their plain ↗ nudge with a diagonal grow).
- Never consumes a hero-effect slot; a page of 20 learn-more links is still within budget.

## What changed from the reel claim

The reel's "arrow opening up" is real, and research found its exact anatomy: a two-part SVG where shaft end and head travel the identical +8px, 0.35s in / 0.8s elastic back (GSAP BTN-39 spec). What the demo can't show: the **reserved slot** (without it the pill widens and shoves neighbours), **focus-visible parity**, the fill-sync delay, and that a pure-CSS stem-scale build gets 90% of the read with zero JS. The plain arrow nudge and whole-glyph scaleX found in the wild are documented as rejected baselines. Charles Liu's own parameters are not known and are not claimed; every number above is from the cited equivalents.
