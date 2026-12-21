---
name: shimmer-text
description: "Build shimmer text \u2014 a soft-edged highlight sweeping through a short status label (\"Searching the web\", \"Generating\u2026\") via background-clip:text, feathered gradient geometry, 1.5\u20132s linear with a rest beat. Use only for indeterminate, verb-ing status where no progress is measurable. It now semantically means \"AI/model is working\" \u2014 never use it decoratively on headlines, never for measurable progress (progress bar) or known-layout loading (skeleton), one at a time, removed the moment work finishes."
---

# Shimmer Text

Primary motion: a highlight sweeps across a status label. **Craft detail: the sweep has a soft gradient edge, not a hard line** — the band fades in and out across the glyphs like light raking over them, rests as plain text between passes, and is gone the instant the work completes. A narrow, abrupt stripe reads as a scanner; a wide feather reads as breathing.

This is a component-level micro-interaction from the high-craft pack: many micro details may share a page, but one craft detail per component, and only **one shimmering element per view**. The `micro-interactions` router skill decides when this layer applies; this skill is the recipe.

> **Semantics warning:** shimmer text has become the de-facto "model is working" signal (ChatGPT/Claude-style "Thinking…/Searching…"). That meaning is now load-bearing. Decorative shimmer on a headline borrows a loading meaning users will misread as "this is still generating."

## When to use

- Indeterminate status labels: AI thinking/searching/generating, uploading, processing — short (≤ ~5 words), verb-ing ("Searching the web").
- Where a spinner is too loud and a skeleton doesn't fit (no known layout to skeletonise).
- A single completion flourish: one sweep (`shimmer-once`) as the result lands, then plain text.

## When NOT to use

- Measurable progress → progress bar. Known-layout loading → skeleton reveal. Router: *known layout = skeleton · measurable = progress · indeterminate verb-ing = shimmer.*
- Permanent/decorative headlines, body copy, anything the user must read carefully while it shimmers.
- Two at once. Competing sweeps = visual noise and ambiguous status.
- Left running on a finished state. The stop condition is part of the design: swap to plain text/result immediately on completion.

## Reference examples (researched 2026-12-12)

- **bext/ui — shimmer** (opened in full): pure CSS `background-clip:text`, highlight derived from `currentColor`, 2s linear infinite, spread `calc(3ch + 40px)`, angle 20deg, once/reverse variants, reduced-motion auto-off, RTL-aware. https://ui.bext.dev/docs/utils/shimmer
- **Nexus UI — Text Shimmer** (snippet, source visible): 1s, spread 20 percent-points, `repeatDelay` rest between passes, oklch lightness-lift highlight. https://nexus-ui.dev/docs/components/text-shimmer
- **Alexi Taylor — Shimmer Text** (snippet with full CSS): two-layer construction, muted base + `::before` band, feather transparent at 40%/60% of a 400% background, 2000ms linear. https://www.alexitaylor.dev/codebytes/transitions/shimmer-text
- **Shadcn UI Kit — Shimmer** (snippet): same utility family; usage guidance status-only, skeleton/progress routing. https://shadcnuikit.com/components/shimmer
- ⚠️ Honesty: Charles Liu's demo internals are not observable; every parameter here comes from the equivalents above. The rest-beat ratio and forced-colors fallback are labelled synthesis.

## Design tokens

| Token | Value |
|---|---|
| Technique | `background-clip:text`, transparent fill, `-webkit-` prefixes |
| Soft edge | Feather ≥ band core: highlight peak 50%, transparent by 40%/60% of a 300–400% background (≈40% of text width per side) |
| Band/spread | `calc(3ch + 40px)` or ±20 percent-points |
| Duration | 1.5–2s per sweep (1s busy, 2s calm), **linear** — eased sweeps pulse |
| Rest beat | Sweep finishes ~60–70% into the loop; plain text rests between passes |
| Angle | 0–20deg (tilt = light raking; 0 = scanner; never >30deg on short labels) |
| Colours | Highlight derived from `currentColor`; base = muted text colour, still contrast-safe. On light themes the "highlight" is darker than the base — it's a contrast wave |
| Count | 1 per view |
| Reduced motion | Off; plain full-colour text |

If you can see where the band *starts*, the edge is too hard.

## Build recipe

Single-layer version (base → highlight → base in one gradient). Two-layer variant noted below for a guaranteed contrast floor.

```html
<p class="status" role="status">
  <span class="shimmer" id="statusText">Searching the web</span>
</p>
<button id="finishBtn" type="button">Simulate finish</button>

<style>
  .status { font: 500 15px/1.4 system-ui, sans-serif; }
  .shimmer {
    --base: #8a8f98;          /* muted, still contrast-safe for its size */
    --highlight: #111318;     /* full-strength text colour (dark on light) */
    background-image: linear-gradient(
      100deg,
      var(--base) 40%,
      var(--highlight) 50%,
      var(--base) 60%
    );
    background-size: 400% 100%;
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
    -webkit-text-fill-color: transparent;
    animation: shimmer-sweep 2s linear infinite;
  }
  /* Sweep completes ~65% into the loop, then rests as plain base text */
  @keyframes shimmer-sweep {
    0%   { background-position: 100% 0; }
    65%  { background-position: 0% 0; }
    100% { background-position: 0% 0; }
  }
  .shimmer.done {
    animation: none;
    background: none;
    color: var(--highlight);
    -webkit-text-fill-color: currentColor;
  }
  @media (prefers-reduced-motion: reduce) {
    .shimmer {
      animation: none;
      background: none;
      color: var(--highlight);
      -webkit-text-fill-color: currentColor;
    }
  }
  @media (forced-colors: active) {
    .shimmer {
      animation: none;
      background: none;
      color: CanvasText;
      -webkit-text-fill-color: CanvasText;
    }
  }
</style>

<script>
  const label = document.getElementById('statusText');
  document.getElementById('finishBtn').addEventListener('click', () => {
    // Stop condition: shimmer never outlives the work it describes.
    label.classList.add('done');
    label.textContent = 'Found 12 sources';
  });
</script>
```

Dark theme: swap the pair — base a muted light grey, highlight near-white or a brand accent at low alpha. Deriving the highlight from `currentColor` (bext/Nexus approach, e.g. oklch lightness lift) makes it theme-proof without configuration.

**Two-layer variant** (safest contrast floor): render real text in the muted base colour, overlay a `::before` copy via `data-text` carrying only the transparent→highlight→transparent band. Base text is always fully rendered; keep `data-text` in sync with content.

**RTL:** sweep follows reading direction — flip the keyframe positions under `[dir="rtl"]`.

## Mobile / touch

Identical CSS; no touch interaction. Keep duration ≥1.5s — small text plus a fast sweep reads as flicker. One shimmer per view matters more on a small screen, not less.

## Accessibility

- The status exists for assistive tech independent of the visual: `role="status"` (implicit `aria-live="polite"`) on the container; the text is real text, never an image/canvas.
- Contrast: the muted base is what users read most of the loop — it must meet contrast for its size. Don't mute to decorative grey.
- `background-clip:text` + transparent fill can vanish in forced-colors mode — the `forced-colors: active` fallback above restores `CanvasText`. *(Synthesis guardrail.)*
- Reduced motion: animation off, plain text — mandatory; an infinite loop is exactly what the setting exists to stop.
- Text-selection highlight may not show over clipped text — acceptable for a transient status, another reason never to use this on content.

## Performance

Pure CSS, no JS required for the effect itself. Animating `background-position` repaints only the label's small area — negligible. Never apply to paragraphs or hero headlines (large repaint area, plus the semantic problem). Browsers throttle CSS animations in hidden tabs.

## Do / Don't

- ✅ Verb-ing label, one at a time, removed on completion.
- ✅ Feather wider than the band core; linear timing; rest beat between passes.
- ✅ Highlight derived from the text colour so themes just work.
- ❌ Decorative headline shimmer — it says "still generating" whether you mean it or not.
- ❌ Hard-edged narrow stripe, eased sweep, or back-to-back passes with no rest.
- ❌ Shimmer + spinner + skeleton for the same job — pick the one the router rule names.

## Combination notes

Micro layer, routed by `micro-interactions`: pairs naturally with skeleton-reveal (skeleton for the layout, shimmer for the status line above it — different jobs, allowed together) and toast (shimmer while working, toast confirms done). Never two shimmers, and never shimmer on a component that already has its own craft detail (e.g. a morphing dropdown label).

## What changed from the reel claim

The reel shows the effect and names the detail ("soft-edged sweep"); it gives no parameters. Research added: the soft edge is gradient geometry (feather ≈40% of text width per side), not blur; the rest beat between passes; linear-not-eased timing; and the load-bearing AI-status semantics that restrict where this may be used at all.
