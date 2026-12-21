---
name: icon-swap
description: "Build an icon state swap (play/pause, copy/copied, sun/moon, eye/eye-off) where the outgoing glyph shrinks, fades and blurs out while the incoming glyph grows in from small and blurred in the same slot \u2014 300ms, scale 0.25 to 1, blur 4px to 0, full overlap, symmetric and interruptible. Use for infrequent meaningful toggles only; never for tab/nav icons, hover row actions, or with bounce."
---

# Icon Swap — blur-masked glyph crossfade

The primary motion is a state icon changing. The **secondary craft detail is the blur**: the
outgoing glyph shrinks and blurs out while the incoming glyph resolves from small and blurred,
so the eye reads one soft transformation instead of two unrelated shapes hard-cutting or
double-imaging. A plain fade is what AI gives by default; scale + blur is the ask.

This is a component-level micro-interaction, routed by the `micro-interactions` skill. Many
per page are fine; one craft detail per component.

## When to use

- Infrequent, meaningful binary state swaps: play/pause, copy/copied, like/liked,
  mute/unmute, show/hide password, theme sun/moon, bookmark.
- Any pair of off-the-shelf glyphs — the crossfade works for arbitrary icon sets untouched.
- Hero media control where the pair is fixed and hand-authored: use the morph upgrade below.

## When NOT to use

- Tab-bar icons, nav active states, hover-revealed row actions, decorative icons — those
  swaps must be instant; animation taxes every repetition.
- Sequential "wait mode" (out fully, then in): doubles to ~600ms with an empty slot. Wrong.
- Bounce/overshoot on a 20px glyph — reads as wobble, not craft. Bounce is always 0 here.
- Rotation, unless rotation is semantically meaningful (chevron direction).
- Colour-only state change; glyphs must differ by shape at rest.

## Reference examples

Honesty labels: Charles Liu's demo internals are not linked and are never claimed below;
values come from public equivalents.

- Jakub Krehel, better-motion icon-transitions — **opened**. Canonical recipe: scale
  0.25⇄1, blur 4px⇄0, opacity 0⇄1, 300ms, `cubic-bezier(0.2,0,0,1)` or Motion spring
  `{duration:0.3, bounce:0}`, both icons in one grid cell, reduced motion = opacity only.
  https://github.com/jakubkrehel/skills/blob/main/skills/better-motion/icon-transitions.md
- Kacper Szarkiewicz, SVG pause/play morph — **opened**. Matched 4+4-point paths,
  `transition: d 0.4s ease`; Safari cannot animate `d`. https://www.sharqiewicz.com/articles/pause-play-icon
- GSAP Prompt Library SVG-08 Icon-to-Icon Morph — **opened**. MorphSVG 0.4s `power2.inOut`,
  `overwrite:true`, reduced motion duration 0. https://gsap.brxprod.com/effects/svg-08/
- Material Design animated icons (2018 mirror) — **opened**. Duration groups: simple 100ms,
  average 200ms, complex 500ms; same duration for icons of similar complexity.
  https://aresluna.org/ui-style-guides/Android/Material%20Design%20(2018)/design/iconography/animated-icons.html
- interfaces.dev cheat sheet; ocardoso.com invisible details — **snippet-only**, same
  canonical values independently; blur "masks the imperfect transition between two shapes."

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Duration | 300ms both directions | 200ms in dense UI; morph variant 400–500ms |
| Scale | 0.25 → 1 in, 1 → 0.25 out | 16–24px glyphs; raise floor to 0.6–0.8 for 48px+ hero glyphs |
| Blur | 4px → 0 in, 0 → 4px out | ≈15–20% of glyph size, cap 6px |
| Opacity | 0 → 1 in, 1 → 0 out | — |
| Easing | `cubic-bezier(0.2,0,0,1)` | or spring `{duration:0.3, bounce:0}`; Material standard `cubic-bezier(0.4,0,0.2,1)` |
| Overlap | Full overlap, zero delay | Both animate the same window |
| Symmetry | Identical in/out values | Mid-flight reversal retargets with no jump |
| Origin | Centre of slot | Play triangle may need +1–2px optical x-nudge on the glyph, not the wrapper |
| Hit target | ≥44×44px | Scale the glyph wrapper only, never the target |

Scale 0.25 works because the small end is simultaneously transparent and blurred — it is
never actually seen; scale mostly controls how fast the glyph appears to resolve.

## Build recipe

Complete working example: play/pause with label-swap semantics.

```html
<button class="icon-swap" id="playBtn" type="button" aria-label="Play">
  <span class="icon-swap__slot" aria-hidden="true">
    <svg class="icon-swap__glyph is-on" viewBox="0 0 24 24" width="24" height="24" focusable="false"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>
    <svg class="icon-swap__glyph" viewBox="0 0 24 24" width="24" height="24" focusable="false"><path d="M6 5h4v14H6zM14 5h4v14h-4z" fill="currentColor"/></svg>
  </span>
</button>
<style>
.icon-swap{width:48px;height:48px;display:grid;place-items:center;border:0;border-radius:50%;background:#111;color:#fff;cursor:pointer}
.icon-swap:focus-visible{outline:3px solid #4da3ff;outline-offset:3px}
.icon-swap:active{transform:scale(.97)} /* press feedback: separate detail, on the button */
.icon-swap__slot{display:grid;place-items:center}
.icon-swap__glyph{grid-area:1/1;opacity:0;transform:scale(.25);filter:blur(4px);
  transition:opacity 300ms cubic-bezier(.2,0,0,1),transform 300ms cubic-bezier(.2,0,0,1),filter 300ms cubic-bezier(.2,0,0,1)}
.icon-swap__glyph.is-on{opacity:1;transform:scale(1);filter:blur(0)}
@media (prefers-reduced-motion:reduce){
  .icon-swap__glyph{transform:none;filter:none;transition:opacity 120ms linear}
  .icon-swap:active{transform:none}
}
</style>
<script>
const btn = document.getElementById('playBtn');
const glyphs = btn.querySelectorAll('.icon-swap__glyph');
let playing = false;
btn.addEventListener('click', () => {
  playing = !playing;
  glyphs[0].classList.toggle('is-on', !playing);
  glyphs[1].classList.toggle('is-on', playing);
  btn.setAttribute('aria-label', playing ? 'Pause' : 'Play');
});
</script>
```

Notes: CSS transitions (not keyframes) make reversal interruptible by construction. No mount
animation — the default glyph is simply on. For a fixed-label toggle (like, bookmark, mute),
keep the label constant and flip `aria-pressed` instead; never do both (see Accessibility).

**Morph upgrade (optional):** for a hero play/pause where the pair is fixed, author matched
4+4-point paths (split the triangle into trapezoid + tip so both states share command
sequence `M L L L Z` ×2) and transition `d` 0.4s, or GSAP MorphSVG 0.4s `power2.inOut` with
`overwrite:true`. Safari cannot animate CSS `d` — ship an `@supports` crossfade fallback or
drive it with JS. Crossfade stays the default: it works for any glyph pair, universally.

## Mobile / touch

- Tap-driven already; no hover dependency. Keep ≥44×44px target around a 20–24px glyph.
- Low-end devices: blur is the only non-compositor property; at 4px on 24px for 300ms it is
  negligible. Degrade by dropping blur first, keeping scale + opacity — never the state change.

## Accessibility

Pick **one** pattern, never both:

1. **Label-swap command (default for play/pause):** `aria-label` flips "Play" ⇄ "Pause"
   (with context, e.g. "Play episode: …"), no `aria-pressed`.
2. **Fixed-label toggle:** label never changes ("Like", "Mute") + `aria-pressed` flips.

Doing both announces a contradiction. If the button opens a panel, it is `aria-expanded`.
Glyphs are `aria-hidden="true" focusable="false"`; the button label is the single accessible
name. Native `<button>` for free Enter/Space; visible `:focus-visible` ring; ≥3:1 glyph and
ring contrast over any surface, video frames included.

`prefers-reduced-motion: reduce`: drop scale and blur, keep a short opacity crossfade
(120ms) or swap instantly per product policy. State change and announcement still happen.

## Performance

- Transform/opacity are compositor-only. Animated blur re-rasterises per frame, cost ∝ area ×
  radius² — trivial at 24px/4px, unaffordable on large surfaces or 50 simultaneous swaps.
  Cap concurrent swaps; never put this on list-row icons.
- One extra tiny SVG node; slot size fixed by the larger glyph, so zero layout shift.
- `will-change` only if a 1px jump is observed; not blanket-applied.

## Do / Don't

- Do keep one swap style per product: same duration/scale/blur for similar-complexity pairs.
- Do test double-click speed: final state is always the last click, never queued.
- Don't animate on mount; only state *changes* animate.
- Don't move/resize/recolour the button as part of the swap; press scale is a separate
  detail on the button, swap on the glyph wrapper, so transforms don't fight.
- Don't add a dependency just for icon transitions.

## Combination notes

- Routed by `micro-interactions`: many per page OK, one craft detail per component.
- Composes with a press-scale on the same button (different element, different transform).
- Not a variant of `03-text-roll` (hover per-letter text), `07-magnetic-button` (pointer
  lean), `09-split-flap` (value drum) or `15-flip-animation` (layout glide) — binary glyph
  state in a fixed slot is its own contract.

## What changed from the reel claim

The reel shows play→pause with scale + blur; internals are not linked, so no values are
attributed to Charles. The recipe above is the researched canonical equivalent (Krehel /
Emil Kowalski lineage). One correction to common practice found in references: many demos
pair a flipping label with `aria-pressed` — that combination is wrong; this skill teaches
label-swap *or* pressed, defaulting play/pause to label-swap.
