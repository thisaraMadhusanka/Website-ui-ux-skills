---
name: text-state-swaps
description: "Build a text state swap \u2014 a status line or button label (\"Processing\u2026\" \u2192 \"Transaction completed\", Save \u2192 Saved) replaces its phrase word by word, old words sliding up and blurring out while new words slide in staggered behind them, instead of a hard text cut. Use for app-state changes in labels, status lines, toast titles and step labels; exit 200\u2013280ms ease-in, enter 320\u2013450ms ease-out, enter overlapping at ~60% of exit, total 450\u2013600ms. Never per-letter (that is text-roll hover), never for paragraphs, and the swap must announce via aria-live with word spans hidden from screen readers."
---

# Text State Swaps

The primary motion is a label changing text — any AI build swaps `textContent` and calls it done. The secondary craft detail it skips: **the phrase changes word by word**, old words sliding up and out with a blur while the new words trail in staggered from below, so the eye reads a state *transition* instead of a glitch. Per-word, not per-letter: letters read playful, words read professional status.

This is a micro-interaction, not a hero effect. Many labels on a page can swap this way, but each component gets one craft detail — if the label swaps per-word, don't also scale-pop the button. Route page-level decisions through the `micro-interactions` router skill.

## When to use

- Button labels that report state: Save → Saved, Publish → Published, Follow → Following.
- Status lines: "Processing payment…" → "Transaction completed".
- Toast titles, form feedback lines, step/wizard labels, upload states.
- Any short phrase (2–6 words) replaced because app state changed, not because the pointer moved.

## When NOT to use

- Hover/focus label twins on links — that is `03-text-roll` (per-letter roll of the same word). Router rule: hover label = text-roll; status/label state change = text-state-swaps.
- Headlines and greeting lines entering on load — that is the text-reveal pattern (trailing lines), a different register.
- Paragraphs or long messages. Past ~8 words the stagger becomes a parade; crossfade instead.
- Rapid-fire updates (live logs, tickers) — swaps must finish; if state changes faster than ~600ms, swap plainly.

## Reference examples (researched 2026-12-12)

Honesty note: Charles Liu's reel demo ("Transaction completed") is not linked, so his internals were not observable; parameters come from these public equivalents, read at search-extract level.

- **Neebarp React text animations** — split words, staggerChildren 0.08, hidden {opacity 0, y 24}: https://www.neebarp.com/blog/react-text-animation-examples
- **FramerHub rotating text** — ~0.4s ease, small vertical offset, grid-cell sizer so the box never jumps, reduced-motion static, one static sentence for screen readers: https://framerhub.io/blog/rotating-text-framer
- **Framer Text Animate** — word/char/line segmentation, blur/slide presets, auto-stagger, aria-label: https://www.framer.com/marketplace/components/text-animate/
- **Joseph Collicoat** — y 0.25em, ease [0.2,0.65,0.3,0.9], split-text screen-reader warning: https://www.josephcollicoat.com/articles/animating-text-with-the-intersection-observer-api-and-framer-motion

## Design tokens

| Token | Value |
|---|---|
| Exit | 200–280ms, y 0 → −0.6em, opacity → 0, blur 0 → 3px, stagger 0.03–0.05s/word, ease-in `cubic-bezier(.5,0,.75,0)` |
| Enter | 320–450ms, y 0.6em → 0, opacity 0 → 1, blur 3px → 0, stagger 0.04–0.08s/word, ease-out / spring (stiffness ~260, damping ~26), overshoot ≤ −0.02em |
| Overlap | enter starts at ~60% of exit; total swap 450–600ms |
| Container | reserved height (tallest state); width morphs over the same duration if inline in a button/pill |
| Direction | success/forward = up-and-in from below; error/back = reverse; consistent per product |
| Reduced motion | instant swap or 120ms opacity crossfade, no slide/blur |

Sequential full-exit-then-enter feels slow; the overlap is what makes it read as one motion. The trailing last word plus the blur is the imperfect-physics layer.

## Build recipe

Self-contained vanilla HTML/CSS/JS. The live region holds the plain final text; animated word spans are `aria-hidden`. Rapid state changes kill the previous swap — latest state wins.

```html
<p class="status">
  <span class="status-live sr-only" aria-live="polite" id="statusLive">Ready</span>
  <span class="status-visual" aria-hidden="true" id="statusVisual">Ready</span>
</p>
<button id="runBtn" type="button">Run transaction</button>

<style>
  .status{
    font: 500 1.125rem/1.4 system-ui, sans-serif;
    min-height: 1.4em; /* reserve tallest state — no layout shift */
    margin: 0;
  }
  .status-visual{ display:inline-block; }
  .status-visual .word{ display:inline-block; will-change: transform, opacity, filter; }
  .status-visual .word.out{ animation: wordOut 240ms cubic-bezier(.5,0,.75,0) both; }
  .status-visual .word.in { animation: wordIn  400ms cubic-bezier(.22,1,.36,1) both; }
  @keyframes wordOut{
    to{ transform: translateY(-.6em); opacity:0; filter: blur(3px); }
  }
  @keyframes wordIn{
    from{ transform: translateY(.6em); opacity:0; filter: blur(3px); }
    80% { transform: translateY(-.02em); opacity:1; filter: blur(0); }
    to  { transform: translateY(0); opacity:1; filter: blur(0); }
  }
  .sr-only{ position:absolute; width:1px; height:1px; overflow:hidden;
            clip:rect(0 0 0 0); white-space:nowrap; }
  @media (prefers-reduced-motion: reduce){
    .status-visual .word.out, .status-visual .word.in{ animation:none; }
  }
</style>

<script>
  const visual = document.getElementById('statusVisual');
  const live = document.getElementById('statusLive');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let swapTimer = null;

  function words(text, cls, staggerMs){
    visual.textContent = '';
    text.split(' ').forEach((word, i) => {
      const span = document.createElement('span');
      span.className = 'word ' + cls;
      span.textContent = word;
      span.style.animationDelay = (i * staggerMs) + 'ms';
      visual.appendChild(span);
      visual.appendChild(document.createTextNode(' '));
    });
  }

  function swapTo(next){
    live.textContent = next;              // announce plain final text
    if (reduced.matches) { visual.textContent = next; return; }
    clearTimeout(swapTimer);              // latest state wins
    const old = visual.textContent.trim();
    words(old, 'out', 40);                // exit: 240ms, stagger 0.04s
    // Enter overlaps at ~60% of exit (240 * 0.6 ≈ 145ms).
    swapTimer = setTimeout(() => {
      words(next, 'in', 60);              // enter: 400ms, stagger 0.06s
      const settle = 400 + next.split(' ').length * 60;
      swapTimer = setTimeout(() => { visual.textContent = next; }, settle);
      // ^ restore plain text node: no span bloat in lists
    }, 145);
  }

  document.getElementById('runBtn').addEventListener('click', () => {
    swapTo('Processing payment');
    setTimeout(() => swapTo('Transaction completed'), 1200);
  });
</script>
```

If the label sits inline in a button/pill whose width changes with the text, animate the container width to the new text width over the same ~450ms so neighbours glide instead of jumping. Descenders (g, y, p) clip if you add an overflow-hidden line mask — either pad the mask with a negative margin or skip the mask; the blur already softens the travel.

## Mobile / touch

Identical timings — the swap is state-driven, not pointer-driven, so touch needs no variant. Keep phrases short on narrow screens; a wrapping two-line status breaks the per-word travel, so reserve height for the wrapped state or shorten the copy.

## Accessibility

- Container announces via `aria-live="polite"` (`assertive` only for errors) carrying the final plain string; animated word spans are `aria-hidden="true"` so screen readers hear one sentence, not fragments.
- Focus is never moved by a swap.
- Motion is never the only signal: pair with colour/icon change (check, warning) that persists after the animation.
- `prefers-reduced-motion`: instant swap (recipe) or a 120ms opacity crossfade — no slide, no blur.

## Performance

Transform/opacity/filter on ≤ ~8 word spans, blur radius ≤ 3px for ≤ 450ms. Spans are removed and plain text restored after settling, so lists of swapping labels don't accumulate DOM.

## Do / Don't

- Do overlap enter into exit; do keep direction semantics consistent product-wide.
- Do reserve container height before the first swap.
- Don't split per-letter for status text — that is the playful register.
- Don't queue swaps; interrupt and let the latest state win.
- Don't swap text the user is reading mid-sentence (instructions, errors they must act on) without an announcement.

## Combination notes

Micro layer: many swapping labels per page is fine. Natural pairs: `number-pop-in` (balance updates as the label says "Payment received"), `success-check` (icon pops, label swaps in behind it), `confetti-burst` (label swap is the state change confetti celebrates — confetti without a label change is noise), `toast` (toast title uses this swap if its message updates in place). One craft detail per component; the `micro-interactions` router arbitrates.

## What changed from the reel claim

The reel names the per-word slide; timings, stagger bands, blur amounts and the 60% overlap are synthesised from the references above, not measured from Charles Liu's demo. The aria-live contract and span cleanup are production requirements the reel does not show.
