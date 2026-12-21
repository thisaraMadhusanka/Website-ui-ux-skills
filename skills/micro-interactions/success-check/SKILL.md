---
name: success-check
description: "Build a success confirmation where a green check badge pops in overshooting (peak scale about 1.1, 420ms) while heavy blur resolves (about 15 percent of badge diameter, 300ms) and the tick draws inside during the settle, announced via a pre-existing role=status region. Use once per completed flow (payment, submit, upload); never for toggling a choice (that is checkbox-check), partial results, or many-per-page lists."
---

# Success Check — blur-resolve bounce pop

The primary motion is a check-circle confirmation appearing. The **secondary craft detail is
heavy blur resolving while the badge overshoots**: it arrives out of focus and slightly too
big, then sharpens as it settles, like a camera rack-focus landing on the result. The blur
hides the scale-from-small pop-in edge and makes the overshoot feel optical, not cartoonish.
A flat check fading in is the default; blur + bounce is the ask.

Component-level micro-interaction, routed by `micro-interactions`. One craft detail per
component; this one fires once per flow, not many per page.

## When to use

- Payment/order confirmed, form submitted, upload complete, setup finished.
- Small variant inside a button or toast for save-succeeded (badge 20–24px, blur scaled down).
- Replace the thing that was loading (spinner → badge) so the eye does not travel, or centre
  it in a confirmation panel for full-screen moments.

## When NOT to use

- Toggling a choice — that is `checkbox-check`, a persistent reversible input. Confirming a
  result → success-check; toggling a choice → checkbox-check. Two skills, shared tick-draw
  primitive only.
- Partial or ambiguous results (saved locally, sync pending): a bouncing green check is a
  promise. Use a neutral state.
- Bulk lists (import results): stagger ≤30ms and cap or drop blur, or use plain rows.
- Stacking squash + blur + overshoot together — one secondary detail per component.
- Auto-dismissing before it can be read: hold ≥1.2s; toast variant ≥4–5s, pause on
  hover/focus. Persistent confirmation page preferred for payments.

## Reference examples

Charles Liu's demo internals are not linked and are never claimed; parameters are from
equivalents, labelled.

- WhatTheFrontend, success state animation — **opened**. Classic CSS recipe, reduced-motion
  and `role="status"` guidance. https://www.whatthefrontend.com/effects/success-state/
- WebDevPuneet, DrawSVG success check — **opened**. Overlapped choreography: tick starts
  before ring ends, +12% scale pulse, copy rises during settle.
  https://webdevpuneet.com/ui-snippets/draw-svg-success/
- TailMotion motion model — **opened**. Overshoot easing `cubic-bezier(0.34,1.56,0.64,1)`
  reserved for "pop, drop, elastic, success"; pop 380ms; calm profile zeroes overshoot.
  https://docs.tailmotion.moumen.dev/docs/concepts/motion-model
- ARIA live regions best practices — **opened**. `role="status"`, WCAG 4.1.3,
  stable-region-first rule. https://mgifford.github.io/ACCESSIBILITY.md/examples/ARIA_LIVE_REGIONS_BEST_PRACTICES.html
- Canonical CodePen success SVG — **snippet-only**. Draw-first classic: ring 0.6s, fill,
  tick 0.3s, 1.1 pulse, total ~1.2s. Beautiful but slow; the pop is an afterthought there.
- Motion spring presets — **snippet-only**. Bouncy `{stiffness:300, damping:18–20}` for
  confirmation states; tick pathLength 0.3s.
- AppyPie mobile guide — **snippet-only**, secondary guidance: celebration 500–800ms because
  seen once; routine micro-interactions 100–300ms. Frequency sets amplitude.

Two families exist: draw-first classic (~1.1–1.2s) and pop-first with blur (550–750ms).
This skill teaches pop-first; the choreography table is a labelled synthesis of the sources.

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Badge size | 80px (64–96 hero) | 20–24px inline-in-button variant |
| Pop | scale 0.55 → 1, peak ≈1.08–1.12, 420ms | `cubic-bezier(.34,1.56,.64,1)`; GSAP `back.out(1.7)`; Motion spring stiffness 300, damping 18–20 |
| Opacity | 0 → 1 in first 120ms | — |
| Blur resolve | 14px → 0 over 300ms, ease-out `cubic-bezier(.22,1,.36,1)` | ≈15% of diameter: 8px @48px, 4px @24px; finishes before scale settles; never on the overshoot curve |
| Tick | starts +160ms, draws 300ms | `stroke-dashoffset`, `cubic-bezier(.65,0,.35,1)`, round caps; crisp by the time blur hits 0 |
| Headline | starts +300ms, 300ms, rise 8–12px | Subtext +70ms stagger; text rises during settle, never after full stop |
| Colour | Product success token (sources cluster #1e8a50 / #4bb71b family) | White tick on filled disc; tick-vs-disc and disc-vs-background ≥3:1 |
| Routine variant | ~400ms total, peak 1.05, blur 6–8px | Seen 20×/day: compress. One-time: full 600–800ms values |
| Hold | ≥1.2s before dismiss/route change | Success is information, not just delight |

Overshoot ceiling: 1.15. Peak 1.2 plus heavy blur reads as mush. Start scale never above
0.85 or the blur has nothing to resolve; 0.5–0.6 keeps a hint of disc shape in the blur.
Blur resolution is front-loaded — most sharpness returns by ~60% so the tick is legible.

## Build recipe

Complete working example: click to simulate a confirmed payment. The status region exists in
the DOM before the update; text is set into it.

```html
<div class="success" id="successBox">
  <svg class="success__badge" viewBox="0 0 80 80" width="80" height="80" aria-hidden="true" focusable="false">
    <circle cx="40" cy="40" r="38" fill="#1e8a50"/>
    <path class="success__tick" d="M25 41l10 10 20-22" fill="none" stroke="#fff"
      stroke-width="6" stroke-linecap="round" stroke-linejoin="round" pathLength="100"/>
  </svg>
  <p class="success__headline" role="status" id="successText"></p>
</div>
<button type="button" id="payBtn">Pay now</button>
<style>
.success{display:grid;justify-items:center;gap:16px;min-height:160px}
.success__badge{opacity:0}
.success__tick{stroke-dasharray:100;stroke-dashoffset:100}
.success__headline{margin:0;font:600 20px/1.3 system-ui;opacity:0}
.success.is-on .success__badge{animation:badge-pop 420ms cubic-bezier(.34,1.56,.64,1) forwards,
  badge-blur 300ms cubic-bezier(.22,1,.36,1) forwards}
.success.is-on .success__tick{animation:tick-draw 300ms cubic-bezier(.65,0,.35,1) 160ms forwards}
.success.is-on .success__headline{animation:text-rise 300ms ease-out 300ms forwards}
@keyframes badge-pop{from{opacity:0;transform:scale(.55)}to{opacity:1;transform:scale(1)}}
@keyframes badge-blur{from{filter:blur(14px)}to{filter:blur(0)}}
@keyframes tick-draw{to{stroke-dashoffset:0}}
@keyframes text-rise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){
  .success.is-on .success__badge,.success.is-on .success__tick,.success.is-on .success__headline{animation:none}
  .success.is-on .success__badge,.success.is-on .success__headline{opacity:1}
  .success.is-on .success__tick{stroke-dashoffset:0}
}
</style>
<script>
const box = document.getElementById('successBox');
const text = document.getElementById('successText');
document.getElementById('payBtn').addEventListener('click', () => {
  box.classList.remove('is-on');
  void box.offsetWidth; /* restart cleanly, never stack */
  text.textContent = 'Payment confirmed. Receipt sent to your inbox.';
  box.classList.add('is-on');
});
</script>
```

Error twin: same pop, red/amber disc, ✕ draws instead, identical timing so the pair reads as
one system — but error overshoot stays ≤1.05; celebration physics on failure feels mocking
(synthesis, flagged).

## Mobile / touch

- No hover dependency; identical on touch. Scale blur proportionally with badge size — blur
  is a percentage of diameter, not a fixed value.
- Keep the badge ≤96px; never blur a whole card or panel to get this effect.

## Accessibility

- `role="status"` (implicit polite + atomic) on the text, satisfying WCAG 4.1.3. Not
  `role="alert"` — routine success must not interrupt.
- Region must exist before the update (stable region first, then set text) or the
  announcement may be missed. Don't create and populate in one step.
- Badge SVG `aria-hidden="true" focusable="false"`; always pair with words saying *what*
  succeeded and what happens next. Never colour alone — tick shape + text carry it.
- Forced-colors mode: ensure tick/disc survive via `CanvasText`/`ButtonText` or
  `forced-color-adjust` handling.
- Don't move focus to the badge. If a dialog opens, focus its heading per dialog pattern and
  don't double-announce via the live region.
- `prefers-reduced-motion: reduce`: no bounce, no blur, no draw — finished check + text
  instantly (or ≤100ms fade). Announcement still fires.

## Performance

- Transform/opacity are compositor-cheap; `filter: blur()` is the cost, charged per pixel of
  blurred area. At ≤96px for ≤300ms it is fine on mid phones; blur only the badge element.
- Remove `filter`/`will-change` after settle — a lingering `blur(0)` still creates a stacking
  context and can soften text if text sits inside the blurred node. Keep text outside.
- `pathLength="100"` normalisation avoids getTotalLength math; dashoffset repaint at this
  size is trivial.
- No library needed: CSS keyframes + one class toggle. GSAP/Motion only if already in stack.

## Do / Don't

- Do place it where the loading was; don't fire it in a corner while the action was centre.
- Do restart cleanly on replay; rapid double-submit shows it once.
- Don't celebrate ambiguous results.
- Don't use the draw-first 1.2s classic for routine saves — compress by frequency.

## Combination notes

- Routed by `micro-interactions`: one craft detail per component; this is a once-per-flow
  celebration, so it can coexist with quieter micros elsewhere on the page.
- Cross-ref `checkbox-check`: shared dashoffset tick, opposite contracts — one-shot
  announcement vs persistent reversible input, 64–96px once vs 18–26px dozens, blur-pop vs
  draw-is-the-point. Never merge them.
- Pairs naturally after `skeleton-reveal` or a button loading state resolving into the badge.

## What changed from the reel claim

The reel shows a green check with heavy blur/bounce; internals are not linked, so no values
are attributed to Charles. Research found two families — the slow draw-first classic and the
pop-first blur variant the reel's detail points to — and this skill teaches the latter with a
labelled synthesis choreography. Duration guidance is frequency-scaled, correcting the idea
that one celebration timing fits both payments and routine saves.
