---
name: checkbox-check
description: "Build a checkbox whose craft detail is that the tick draws itself stroke-by-stroke like a hand \u2014 stroked SVG path with pathLength=1, dashoffset 1\u21920 over 260\u2013300ms starting 40\u201360ms after the box fill lands, erase faster (160\u2013200ms) on uncheck. Use for form checkboxes, filters, todo lists and settings that save on submit, dozens per page. Native input stays the single source of truth (Space, form submission, checked/mixed announcements free); visually-hidden input + sibling box + inline SVG, focus ring proxied to the box, \u226544px label target, reduced motion swaps state instantly with no half-drawn tick."
---

# Checkbox Check (stroke-draw tick)

The primary motion is a box filling with colour. The craft detail — the layer AI skips unless asked — is that **the tick is drawn, not popped**: a pen enters at the short arm, turns the corner, and flicks up the long arm, sequenced *after* the fill so the white stroke draws on colour, never white-on-white. The imperfect physics is in the easing (quick down-stroke, decisive corner, soft landing at the tip) and the asymmetry: **checking draws in 260–300ms, unchecking erases in 160–200ms** — removal is always faster than arrival.

This is a micro-interaction, not a hero effect: it belongs to the micro layer (see `micro-interactions` router), repeats dozens of times per page, and must stay under ~350ms end to end because people toggle it repeatedly. Most of this skill is not the draw — it is the form-control contract around it (indeterminate, focus, disabled, form reset) that a decorative tick demo ignores.

## When to use

- Form checkboxes that save on submit: "Notify me", terms, preferences in a settings form.
- Filters, todo lists, table row selection — including a parent checkbox with an indeterminate (mixed) state.
- Anywhere a tick's *arrival* should feel hand-made rather than stamped, at component scale (18–24px box).

## When NOT to use

- Settings that apply **immediately** — that is a Switch, not a checkbox. Don't silently checkbox every toggle; the fork is semantic, not visual.
- One-shot success feedback (payment done, message sent) — that is `success-check`: a 48–96px+ circle that pops with blur/bounce once per flow. This skill is the persistent, reversible, keyboard-operable control. They share one primitive (stroked tick + `pathLength="1"` + dashoffset draw) and nothing else — two skills, cross-referenced.
- When only brand colour is needed: `accent-color` on the native checkbox is the correct zero-build option. Build this only when the draw is wanted.
- Radio buttons: a dot scales/fades in; drawing a tick inside a circle reads as a checkbox wearing a costume.

## Reference examples (researched 2026-12-12)

Source item: Charles Liu's "20 High Craft Transitions" reel, item 20 ("Notify me" checkbox, tick draws itself). His implementation is not linked and is not claimed here; parameters come from the public equivalents below.

- **Chrome for Developers — Styling Checkboxes** (authoritative pattern: label association, `accent-color` vs `appearance:none`, `:indeterminate`, `:focus-visible` 2px/2px-offset, ≥44×44px target, forced-colors `CanvasText`): https://developer.chrome.com/docs/modern-web-guidance/guides/ui-components/checkbox
- **Custom Checkbox — Animated CSS Checkmark** (complete worked example: real input + sibling box + SVG polyline, dashoffset transition `0.25s ease 0.05s` — the delay lets the fill land first): https://webdevpuneet.com/ui-snippets/custom-checkbox/
- **GSAP Prompt Library FRM-03 — Checkbox Draw-Check** (third-party; exact timings: draw-in 0.3s `power2.out`, erase 0.2s `power2.in`, fill 0.15s, pre-checked and form-reset handling): https://gsap.brxprod.com/effects/frm-03/
- **MDN — `pathLength` attribute** (normalisation semantics that replace magic dash numbers): https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Attribute/pathLength
- **Radix Primitives — Checkbox** (tri-state model `checked | 'indeterminate'`, `aria-checked="mixed"` — the React-system alternative): https://www.radix-ui.com/primitives/docs/components/checkbox
- **Codrops — Animated Checkboxes and Radio Buttons with SVG** (origin of the pattern, 2013; self-described proof-of-concept, not a complete a11y solution): https://tympanus.net/codrops/2013/10/15/animated-checkboxes-and-radio-buttons-with-svg/

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Structure | `<label>` > visually-hidden native `<input type="checkbox">` + `<span class="box">` (inline SVG) + label text | State projected by sibling selectors; zero JS for visuals. |
| Tick path | `M5 12.5 L10 17.5 L19 7`, viewBox 24, **`pathLength="1"`**, fill none | Authored short-arm-first — draw direction follows path order, like a hand. One continuous stroke with a pen turn; never two paths (seam/double-cap at the corner). |
| Dash (indeterminate) | `M5 12 H19`, `pathLength="1"` | Same filled box, glyph swaps tick→dash. |
| Stroke | width **2.5** tick / 2.5–3 dash, round cap + join, white/on-accent | Dash reads thinner than tick — compensate. |
| Draw setup | `stroke-dasharray: 1; stroke-dashoffset: 1 → 0` | `pathLength="1"` normalises all maths; never use `100%` (resolves against viewport diagonal) or measured magic numbers. |
| Box | **20px** (range 18–24), border 2px, radius 4–6px | Full circle reads as radio — avoid. Size in `em`/`rem` so it scales with label text. |
| Fill + border | transparent/neutral → accent, **140–180ms** ease-out, together | Moving separately flashes a two-tone edge. |
| Tick draw-in | **260–300ms**, delay **40–60ms** after fill starts, `cubic-bezier(.65,0,.35,1)` | Gentle in, decisive through the corner, soft tip landing. Linear reads as a progress bar. |
| Erase (uncheck) | **160–200ms** ease-in, no delay; fill fades with/just after | Retraces backwards (tip first), like undoing. Asymmetry is craft. |
| Indeterminate dash-in | 160–200ms ease-out draw or centre `scaleX`; tick↔dash swap ~120ms crossfade | Don't morph path `d` (Safari can't animate it in CSS). |
| Press feedback | `:active` box scale **0.9–0.92**, ~80–100ms | Cheap physicality; dropped under reduced motion. |
| Focus ring | `input:focus-visible + .box`: 2px solid accent, offset 2px; ≥3:1 | Proxied to the visible box because the input is invisible. |
| Hit target | label min-height **44px** (48dp Material); whole label clickable | Never make the 20px box itself the only target. |
| Label gap | 8–12px | |
| Total check-in | **≈330–380ms** end to end | 450–650ms draws in the wild are for large standalone success checks — too slow here. |

## Build recipe

Pure CSS default. Two architectures exist and only one can draw: `appearance:none` on the input with a mask tick can scale/fade but **cannot stroke-draw** — wrong tool. The draw requires a visually-hidden real input + sibling box + inline SVG.

```html
<label class="check">
  <input type="checkbox" name="notify" value="yes">
  <span class="box" aria-hidden="true">
    <svg viewBox="0 0 24 24" focusable="false">
      <path class="tick" d="M5 12.5 L10 17.5 L19 7" pathLength="1"/>
      <path class="dash" d="M5 12 H19" pathLength="1"/>
    </svg>
  </span>
  <span>Notify me</span>
</label>

<!-- Parent with mixed children: indeterminate is set from JS only -->
<label class="check">
  <input type="checkbox" id="check-all">
  <span class="box" aria-hidden="true">
    <svg viewBox="0 0 24 24" focusable="false">
      <path class="tick" d="M5 12.5 L10 17.5 L19 7" pathLength="1"/>
      <path class="dash" d="M5 12 H19" pathLength="1"/>
    </svg>
  </span>
  <span>Select all</span>
</label>
```

```css
.check {
  position: relative; display: inline-flex; align-items: center; gap: 10px;
  min-height: 44px; padding: 6px 4px; cursor: pointer; font: inherit;
  -webkit-tap-highlight-color: transparent;
}
.check input { /* visually hidden, never display:none — stays focusable + in AT */
  position: absolute; left: 4px; top: 50%; translate: 0 -50%;
  width: 20px; height: 20px; margin: 0; opacity: 0; cursor: pointer;
}
.check .box {
  flex: none; width: 20px; height: 20px; border: 2px solid #6b7280;
  border-radius: 5px; background: transparent; display: grid; place-items: center;
  transition: background-color 160ms ease-out, border-color 160ms ease-out,
              transform 90ms ease-out;
}
.check .box svg { width: 16px; height: 16px; overflow: visible; }
.check .tick, .check .dash {
  fill: none; stroke: #fff; stroke-width: 2.5;
  stroke-linecap: round; stroke-linejoin: round;
  stroke-dasharray: 1; stroke-dashoffset: 1; /* hidden: gap covers the path */
  transition: stroke-dashoffset 180ms ease-in; /* erase: faster, no delay */
}
.check .dash { stroke-width: 3; }
.check:hover .box { border-color: #374151; }
.check:active .box { transform: scale(0.92); }

/* checked: fill lands first, tick draws on colour 50ms later */
.check input:checked + .box { background: #4f46e5; border-color: #4f46e5; }
.check input:checked + .box .tick {
  stroke-dashoffset: 0;
  transition: stroke-dashoffset 280ms cubic-bezier(.65, 0, .35, 1) 50ms;
}
/* indeterminate: same filled box, dash instead of tick */
.check input:indeterminate + .box { background: #4f46e5; border-color: #4f46e5; }
.check input:indeterminate + .box .dash {
  stroke-dashoffset: 0;
  transition: stroke-dashoffset 180ms ease-out;
}
/* focus ring proxied to the visible box */
.check input:focus-visible + .box { outline: 2px solid #4f46e5; outline-offset: 2px; }
.check input:disabled + .box { opacity: .5; }
.check:has(input:disabled) { cursor: not-allowed; color: #9ca3af; }

@media (prefers-reduced-motion: reduce) {
  .check .box, .check .tick, .check .dash { transition: none; }
  .check:active .box { transform: none; }
}
@media (forced-colors: active) {
  .check .box { border-color: CanvasText; }
  .check .tick, .check .dash { stroke: CanvasText; }
  .check input:checked + .box,
  .check input:indeterminate + .box { background: Highlight; border-color: Highlight; }
  .check input:checked + .box .tick,
  .check input:indeterminate + .box .dash { stroke: HighlightText; }
}
```

```js
// Indeterminate is not settable by HTML attribute — JS only.
// Parent reflects children; clicking a mixed parent selects all
// (keep checked=false while indeterminate so the click checks).
const parent = document.querySelector('#check-all');
const children = [...document.querySelectorAll('.check-child input[type="checkbox"]')];
function syncParent() {
  const on = children.filter((c) => c.checked).length;
  parent.checked = on === children.length && children.length > 0;
  parent.indeterminate = on > 0 && on < children.length;
}
children.forEach((c) => c.addEventListener('change', syncParent));
parent.addEventListener('change', () => {
  children.forEach((c) => { c.checked = parent.checked; });
  syncParent();
});
syncParent();
```

Notes on the recipe:

- **Pre-checked on load renders already-drawn** (offset 0, filled, no animation) — initial state is not an event. CSS sibling selectors give this free; JS-driven variants must set initial state before revealing, and re-render on form `reset`, which changes state without a `change` event.
- **Rapid toggling interrupts cleanly**: CSS transitions on `stroke-dashoffset` retarget from the current value natively. GSAP variants need `overwrite: true`.
- **Round-cap hairline:** caps extend half a stroke-width past the path ends, so a dot can peek at rest if the dash gap is tight — verify at final size; if it shows, add `visibility` toggling on the unchecked state.
- **Hand feel** comes from easing + slight path asymmetry (corner a touch left/low, tip overshooting the optical top-right), not a wobble filter — at 20px wobble reads as a rendering bug.
- GSAP DrawSVG variant (draw 0.3s `power2.out`, erase 0.2s `power2.in`) only if the page already loads GSAP; loading a library for one tick is anti-craft.
- Error state (required, unchecked, after submit): error border + `aria-invalid="true"` + message tied by `aria-describedby`; pair with `error-shake` only on submit, never on first render.

## Mobile / touch replacement

- Whole label is the target: `min-height: 44px` with padding, visual box stays 18–24px.
- No hover dependence; `:active` press scale is the tap feedback. Tap-highlight flash removed so it doesn't double-flash with the fill.
- Box sized in `em`/`rem` scales with label text at 200% zoom; a fixed-px box next to scaled text looks broken.

## Accessibility

- **Keep the real `<input type="checkbox">`** — Space toggles, form submission works (`name`/`value`; unchecked sends nothing), screen readers announce "checkbox, checked/unchecked/mixed" with zero ARIA. A `div` + click handler loses all three. Radix's `role="checkbox"` route is valid only inside a component system that re-implements keyboard, `aria-checked="mixed"`, Enter-does-not-toggle and a hidden form input.
- **Never `display:none` / `visibility:hidden`** on the input — removes it from tab order and assistive tech. Hide with `position:absolute; opacity:0` over the box (stays tappable, focus scrolls to the right place).
- **Focus ring mandatory and proxied**: `input:focus-visible + .box`, 2px, offset 2px, ≥3:1 against the page. `:focus-visible`, not `:focus`, so pointer clicks don't show it. Never `outline:none` without replacement.
- SVG tick/dash `aria-hidden="true" focusable="false"` — decoration; state is carried by the input. Label text is the accessible name; icon-only checkboxes (table rows) need `aria-label`.
- Contrast: unchecked border ≥3:1 vs background; tick vs filled box strong (white on accent — verify the accent is dark enough; light accents need a dark tick).
- Forced-colors: tick stroke and box survive via `CanvasText`/`Highlight` (in recipe).
- State never by colour alone: tick presence/absence is the redundant cue, and the draw must never be required to perceive the final state.
- **`prefers-reduced-motion: reduce`: durations collapse to 0, final state instant, never a half-drawn tick.** Fill/border swap may stay; press scale drops.

## Performance

- `stroke-dashoffset` and `background-color` are paint properties, not compositor-only — but the painted area is a ~20px box and one short path, so cost is negligible even on low-end phones. A page of 500 checkboxes costs nothing at rest; only the toggled box animates.
- No `will-change`, no blur/filter, no JS rAF: pure CSS transitions on `:checked` are the cheapest correct implementation.
- Inline SVG per checkbox is a few hundred bytes; for huge lists reuse via `<use>`/sprite — measure before optimising.
- Never animate `border-width` or box size (layout). Press feedback uses transform.

## Do / Don't

- ✅ Do sequence fill first, tick 40–60ms later, erase faster than draw.
- ✅ Do author one continuous stroked path, short-arm-first, `pathLength="1"`.
- ✅ Do keep the native input as the single source of truth and proxy the focus ring.
- ✅ Do give the whole label a ≥44px target and render pre-checked state without animation.
- ❌ Don't split the tick into two paths to fake "stroke-by-stroke" — you lose the round join and get a seam at the corner.
- ❌ Don't use `appearance:none` + mask tick and expect a draw — masks can't stroke-draw.
- ❌ Don't hide the input with `display:none`, and don't rebuild it as a clickable `div`.
- ❌ Don't add particles/pop on top of the draw — one craft detail per component.
- ❌ Don't show indeterminate on a leaf checkbox; it belongs on parents only.

## Combination notes

- Micro layer (see `micro-interactions` router): dozens per page is fine; one craft detail per component.
- Pair verdict: `success-check` is the one-shot celebratory cousin (circle pop + blur, `role="status"`, once per flow). Router rule: *persistent form state = checkbox-check; system announces completion = success-check.*
- Pairs with `error-shake` on failed submit (shake + message + `aria-invalid`, once, after submit) and with `toast` only when a settings save needs confirmation — not per toggle.
- Never consumes a hero-effect slot. In a form-heavy page, this + `error-shake` + `dropdown-morph` is the whole micro budget for that form.

## What changed from the reel claim

"Stroke-by-stroke" turns out to be **one continuous stroke with a pen turn** — splitting it into two strokes breaks the corner. Research added the sequencing the demo implies but doesn't state (fill first, tick delayed 40–60ms so it never draws white-on-white), the faster erase on uncheck, and the entire control contract: indeterminate parents, proxied focus ring, forced-colors, form reset, pre-checked rendering. It also drew the line against `success-check` — same tick primitive, opposite job. Charles Liu's own parameters are not known and are not claimed; every number above is from the cited equivalents.
