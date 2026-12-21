---
name: card-stack-hover
description: "Build a small pile of 3-7 image cards that fans out on hover or focus with a small spring overshoot (about 10 percent past target, 0.4s back.out(1.4) or cubic-bezier(0.34,1.56,0.64,1), stagger 40ms) and collapses tidily with no overshoot (0.35s). Rest state already peeks like a deck. Use for testimonial/gallery teaser piles; never hide essential text or links in the fanned state, never for scroll decks (stacking-cards) or drag browsing (cover-flow)."
---

# Card Stack Hover — fan-out with spring overshoot

The primary motion is a stack of image cards fanning open on hover. The **secondary craft
detail is the spring overshoot**: cards travel slightly past their fan positions, then settle
back — and collapse with no overshoot at all. Opening is playful, closing is tidy; that
asymmetry is the imperfect physics. A linear fan to exact positions is the default; overshoot
plus asymmetric collapse is the ask.

Component-level micro-interaction, routed by `micro-interactions`. Many per page are fine;
one craft detail per component.

## When to use

- Testimonial, image or logo piles; gallery teaser; "see what's inside" affordance.
- A fixed small deck (3–7 cards, 5 canonical) where the fan is a peek, not a browser.
- Whole stack as one link/target.

## When NOT to use

- Essential text or links reachable only in the fanned state — under-cards stay partially
  occluded even fanned. Content must be fully available unfanned.
- Each occluded card as its own tab stop; decorative duplicates are `aria-hidden`.
- Large collections or centre selection — that is `11-cover-flow` (drag/wheel browsing).
- Scroll-driven sequential decks — that is `04-stacking-cards`.
- Fans that cover neighbouring CTAs: reserve overflow space, raise z-index on hover, keep
  pointer events on the wrapper.

## Reference examples

Charles Liu's demo internals are not linked and are never claimed; values are from public
equivalents.

- GSAP Prompt Library UI-05 Stacked Card Fan — **opened**. 5 stacked cards, rotations
  −12/−5/0/5/12, x −80/−30/0/30/80, y −10/−5/0/−5/−10, fan 0.4s stagger 0.04
  `back.out(1.4)`, collapse 0.35s stagger 0.03 `power2.inOut`, `overwrite:"auto"`,
  focusin/focusout parity, reduced-motion = no fan. https://gsap.brxprod.com/effects/ui-05/
- Leroy, bouncy card hover — **snippet-only**. CSS spring `cubic-bezier(0.34,1.56,0.64,1)`
  (y2 > 1 = overshoot), hover-gated, reduced-motion off. https://leroy.africa/blog/bouncy-card-hover
- Animorio notification stack — **snippet-only**. Per-card springs chained, settle with ~1px
  overshoot. https://www.animorio.com/en/animations/smart-home-notification-stack-that-springs-aside/
- Animorio 3D payment cards — **snippet-only**. Spring stiffness 260 / damping 23, rest gap
  6px → open gap 40px. https://animorio.com/en/animations/card-stack-that-opens-up-in-3d-on-hover/

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Cards | 5 canonical | 3–7 range |
| Rest peek | ±2–4° rotation, 4–8px offset, layered shadows | A perfectly aligned stack reads as one card; the fan must reveal, not surprise |
| Fan rotation | ±12° outer, step 5–7° | 3 cards: ±8° |
| Fan x | ±80px outer (5 cards, ~160px card) | 3 cards: ±55px; cap spread to container + safe margin |
| Fan y | Outer −10px, centre 0 | Arc, outer cards lift less |
| Transform origin | 50% 90–100% (bottom-centre) | Cards pivot like held in a hand, not spin in place |
| Fan timing | 0.4s, stagger 0.04s centre-outward | `back.out(1.4)` ≈10% overshoot; CSS `cubic-bezier(0.34,1.56,0.64,1)` |
| Collapse timing | 0.35s, stagger 0.03s reversed | `power2.inOut`, **no overshoot** |
| Spring alternative | Stiffness ~260, damping ~20–24 | When interruptible mid-flight matters |
| Shadow | Deepens as cards separate | Optional top-card scale 1 → 1.02 |

Overshoot must stay small: the outer card travels ~8px past target, not 30 — past that it
reads cartoonish. Rapid enter/leave must never queue: `overwrite:"auto"` in GSAP, or CSS
transitions retargeting from current values.

## Build recipe

Complete working example: 5-card pile, hover/focus fan, tap toggle, reduced-motion safe.
Per-card fan targets live in custom properties; one class drives both directions with
different easing per direction.

```html
<a class="stack" id="stack" href="#gallery" aria-label="Open gallery, 5 photos">
  <span class="stack__card" style="--r:-2deg;--x:-6px;--fr:-12deg;--fx:-80px;--fy:-10px;--d:80ms"><img src="https://picsum.photos/seed/stack1/320/400" alt="" aria-hidden="true"></span>
  <span class="stack__card" style="--r:-1deg;--x:-3px;--fr:-5deg;--fx:-30px;--fy:-5px;--d:40ms"><img src="https://picsum.photos/seed/stack2/320/400" alt="" aria-hidden="true"></span>
  <span class="stack__card" style="--r:0deg;--x:0px;--fr:0deg;--fx:0px;--fy:0px;--d:0ms"><img src="https://picsum.photos/seed/stack3/320/400" alt=""></span>
  <span class="stack__card" style="--r:1deg;--x:3px;--fr:5deg;--fx:30px;--fy:-5px;--d:40ms"><img src="https://picsum.photos/seed/stack4/320/400" alt="" aria-hidden="true"></span>
  <span class="stack__card" style="--r:2deg;--x:6px;--fr:12deg;--fx:80px;--fy:-10px;--d:80ms"><img src="https://picsum.photos/seed/stack5/320/400" alt="" aria-hidden="true"></span>
</a>
<style>
.stack{position:relative;display:block;width:160px;height:200px;margin:40px 100px}
.stack__card{position:absolute;inset:0;border-radius:14px;overflow:hidden;
  box-shadow:0 6px 18px rgba(0,0,0,.25);transform-origin:50% 95%;
  transform:translateX(var(--x)) rotate(var(--r));
  transition:transform 350ms cubic-bezier(.45,0,.55,1);transition-delay:calc(80ms - var(--d))}
.stack__card img{width:100%;height:100%;object-fit:cover;display:block}
.stack:hover .stack__card,.stack:focus-visible .stack__card,.stack.is-open .stack__card{
  transform:translate(var(--fx),var(--fy)) rotate(var(--fr));
  box-shadow:0 14px 30px rgba(0,0,0,.3);
  transition:transform 400ms cubic-bezier(.34,1.56,.64,1);transition-delay:var(--d)}
.stack:focus-visible{outline:3px solid #4da3ff;outline-offset:6px;border-radius:14px}
@media (prefers-reduced-motion:reduce){
  .stack__card{transition:none}
  .stack:hover .stack__card,.stack:focus-visible .stack__card,.stack.is-open .stack__card{
    transform:translateX(var(--x)) rotate(var(--r))}
}
</style>
<script>
const stack = document.getElementById('stack');
const noHover = matchMedia('(hover: none)');
stack.addEventListener('click', e => {
  if (!noHover.matches) return;
  if (!stack.classList.contains('is-open')) {
    e.preventDefault(); /* first tap fans, second follows the link */
    stack.classList.add('is-open');
  }
});
document.addEventListener('click', e => {
  if (!stack.contains(e.target)) stack.classList.remove('is-open');
});
</script>
```

GSAP variant: tween to the same targets with `back.out(1.4)`, stagger 0.04, collapse
`power2.inOut` 0.35s stagger 0.03, `overwrite:"auto"`, focusin/focusout parity.

## Mobile / touch

- No hover: first tap fans, second tap follows the link if the stack is a link (recipe
  above) — or skip the fan entirely and show a static 2–3 card spread / horizontal scroll
  row. Never trap the user: tap outside closes.
- Keep the fan inside layout bounds on small screens; scale x/rotation down for 3 cards or
  narrow containers rather than letting cards clip or cover CTAs.

## Accessibility

- Focus fans, blur collapses (the stack itself is the single tab stop / link).
- Decorative duplicate cards `aria-hidden`; the link's accessible name states what opens
  ("Open gallery, 5 photos"). Fan is never the only way to reach content or alt text.
- `prefers-reduced-motion: reduce`: no fan (opened reference behaviour) or instant state
  swap; rest peek stays, content fully available unfanned.

## Performance

- Transform/opacity only; 3–7 cards is trivial. `will-change: transform` on hover only,
  removed after — not standing.
- Preload/decode images before first hover so nothing pops in mid-fan; fixed card size
  reserves space, zero layout shift (fan is transform-only overflow).

## Do / Don't

- Do make the rest state read as a deck: peek rotation/offset + layered shadows, top card
  highest z.
- Do stagger centre-outward so the fan ripples; reverse on collapse.
- Don't overshoot the collapse — asymmetry is the craft.
- Don't exceed ~10% overshoot; don't fan beyond container bounds over neighbouring CTAs.
- Don't queue animations on rapid enter/leave.

## Combination notes

- Routed by `micro-interactions`: many per page OK, one craft detail per component.
- Router rule: *scroll builds the deck = `04-stacking-cards`; drag flips the collection =
  `11-cover-flow`; hover fans a small pile = card-stack-hover.* Stacking-cards is a
  scroll-scrubbed sticky deck of near-full-screen cards (covered card scales 0.86–0.90 and
  dims); cover-flow is continuous 3D browsing with centre selection. Shared DNA is only
  "cards + transform" — trigger, scale, geometry and purpose all differ.

## What changed from the reel claim

The reel shows a card stack fanning with spring overshoot; internals are not linked, so no
values are attributed to Charles. The opened GSAP reference supplies the geometry and the
key asymmetry — overshoot on open, none on collapse — which the reel's "spring overshoot,
then settle" detail implies but does not state. Rest-state peek is added as a requirement:
without it the stack reads as one card and the fan surprises instead of revealing.
