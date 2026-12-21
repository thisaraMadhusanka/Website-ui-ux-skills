---
name: input-clear-dissolve
description: "Build a search-input clear button where the cleared words dissolve one by one, each with its own soft shadow that spreads as it evaporates (mirror overlay, 350\u2013450ms per word, 40\u201370ms stagger, state resets instantly while only the ghost lingers). Use for search/filter inputs with a clear (\u00d7) button; never on password or sensitive fields, never delaying the actual clear, instant under reduced motion."
---

# Input Clear Dissolve

Clearing a search box is normally a hard cut: text there, text gone. The **craft detail is per-word evaporation with a soft shadow**: each word blurs, rises slightly and fades while its own shadow spreads and softens underneath it, so the words read as lifting off the surface rather than switching off. Because a native `<input>` value cannot contain spans, the effect runs on a **mirror overlay** — ghost words rendered exactly over the input while the real value, results and state reset instantly underneath. Only the ghost lingers; the clear itself is never delayed.

This is a micro-interaction: component-level delight for one control. It belongs to the micro-interactions router layer — pick it when a search/filter input with a clear button exists.

## When to use

- Search and filter inputs with a clear (×) button, where confirming "gone" with a small delight fits the product register.
- Queries of 2–8 words; stagger compresses for longer ones (see tokens).

## When NOT to use

- Password, PIN, payment or any sensitive field. Ghost text lingering on screen is a privacy smell.
- Dense admin tables / power-user tools where clear is hit dozens of times a session and speed beats delight.
- Single short word ("a", "go") — dissolving it is noise; clear instantly.
- When the input text is horizontally scrolled (long query): the overlay would misalign. Only dissolve when the value fits; otherwise instant clear.
- Under `prefers-reduced-motion`: instant clear, no overlay.

## Reference examples (researched 2026-12-12)

- **CSS-Tricks — Fun With Blurred Text** (snippet): transparent colour + `text-shadow: 0 0 5px rgba(0,0,0,.5)` gives a soft shadow copy; per-letter spans, staggered delays, shadow blur growing to 72px as it fades. This is the exact "soft shadow under each word" mechanism. https://css-tricks.com/fun-with-blurred-text/
- **CodePen — Text Reveal with Blur (GSAP SplitText)** (snippet): chars to `autoAlpha:0, scale:1.2, blur:8`, 0.55s, stagger 0.05. https://codepen.io/teruteru/pen/dyzgRrq
- **kinetic-typography skill summary** (snippet): word stagger 40–70ms; split text needs `aria-label` + `aria-hidden` spans. https://mcpfield.com/en/skills/kinetic-typography
- ⚠️ Honesty note: no opened reference does this *inside a real input* — the mirror-overlay architecture below is synthesis from these text-dissolve references plus standard overlay technique. Charles Liu's internals are not observable from the reel.

## Design tokens

| Token | Value |
|---|---|
| Architecture | Mirror overlay: exact font/size/letter-spacing/padding match, `aria-hidden`, `pointer-events:none` |
| Per word | 350–450ms ease-out; opacity 1→0, blur 0→6–8px, rise −6px |
| Shadow craft detail | `text-shadow: 0 2px 4px rgba(0,0,0,.18)` → `0 6px 14px rgba(0,0,0,0)` |
| Stagger | 40–70ms/word left→right; 25ms if >8 words; total ≤600ms |
| Placeholder return | fade in after ~150ms delay (no collision with ghosts) |
| Clear button exit | fade/scale out with the first word |
| State reset | **instant** — value, results, filters; only the ghost animates |
| Reduced motion | instant clear, no overlay |

## Build recipe

Complete working example: search input, clear button appears when there's text, words dissolve on clear, typing mid-dissolve cancels the ghost instantly.

```html
<div class="search">
  <label class="visually-hidden" for="q">Search</label>
  <input id="q" type="search" placeholder="Search…" autocomplete="off">
  <div class="ghost" id="ghost" aria-hidden="true"></div>
  <button id="clearBtn" type="button" aria-label="Clear search" hidden>×</button>
</div>
<p class="visually-hidden" role="status" id="searchStatus"></p>

<style>
  .search { position: relative; max-width: 420px; }
  .search input, .search .ghost {
    /* Overlay MUST match the input's text metrics exactly */
    font: 16px/1.4 system-ui, sans-serif;
    letter-spacing: normal;
    padding: 12px 40px 12px 14px;
    box-sizing: border-box;
  }
  .search input {
    width: 100%; border: 1.5px solid #b6bcc6; border-radius: 999px;
  }
  .search input::placeholder { transition: opacity .2s ease-out .15s; }
  .search.is-dissolving input::placeholder { opacity: 0; transition-delay: 0s; }
  .search .ghost {
    position: absolute; inset: 0; pointer-events: none;
    white-space: pre; overflow: hidden; color: #1a1d23;
  }
  .search .ghost .word {
    display: inline-block;
    animation: word-dissolve .42s ease-out both;
    animation-delay: calc(var(--i) * 55ms);
  }
  @keyframes word-dissolve {
    from {
      opacity: 1; filter: blur(0); translate: 0 0;
      text-shadow: 0 2px 4px rgba(0,0,0,.18);
    }
    to {
      opacity: 0; filter: blur(7px); translate: 0 -6px;
      text-shadow: 0 6px 14px rgba(0,0,0,0);
    }
  }
  #clearBtn {
    position: absolute; right: 8px; top: 50%; translate: 0 -50%;
    width: 28px; height: 28px; border: 0; border-radius: 50%;
    background: #eceef2; cursor: pointer; font-size: 16px; line-height: 1;
  }
  .visually-hidden { position: absolute; width: 1px; height: 1px;
    overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  @media (prefers-reduced-motion: reduce) {
    .search .ghost { display: none; }
  }
</style>

<script>
  const wrap = document.querySelector('.search');
  const input = document.getElementById('q');
  const ghost = document.getElementById('ghost');
  const clearBtn = document.getElementById('clearBtn');
  const status = document.getElementById('searchStatus');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let cleanupTimer = null;

  const syncButton = () => { clearBtn.hidden = !input.value; };
  input.addEventListener('input', () => { cancelGhost(); syncButton(); });

  function cancelGhost() {
    clearTimeout(cleanupTimer);
    ghost.replaceChildren();
    wrap.classList.remove('is-dissolving');
  }

  clearBtn.addEventListener('click', () => {
    const value = input.value;
    // 1. State resets INSTANTLY — results/filters react now, not after 600ms.
    input.value = '';
    syncButton();
    status.textContent = 'Search cleared';
    input.focus();                       // focus stays in the input
    input.dispatchEvent(new Event('input', { bubbles: true }));

    // 2. Only the ghost lingers.
    const words = value.split(/(\s+)/).filter(Boolean);
    const wordCount = words.filter(w => w.trim()).length;
    const fits = input.scrollWidth <= input.clientWidth;
    if (reduced.matches || wordCount < 2 || !fits) return;

    const stagger = wordCount > 8 ? 25 : 55;
    let i = 0;
    ghost.replaceChildren(...words.map(part => {
      if (!part.trim()) return document.createTextNode(part);
      const span = document.createElement('span');
      span.className = 'word';
      span.textContent = part;
      span.style.setProperty('--i', i++);
      span.style.animationDelay = `${(i - 1) * stagger}ms`;
      return span;
    }));
    wrap.classList.add('is-dissolving');
    cleanupTimer = setTimeout(cancelGhost, 420 + i * stagger + 60);
  });
</script>
```

Notes on the architecture: the overlay inherits the input's exact font, padding and letter-spacing — any mismatch makes ghost words jump sideways at the swap, which destroys the effect. Stagger left→right (reading order) or right→left (deletion direction, like backspace consuming) — pick one per product. Shadow-only variant (colour → transparent while shadow blur grows 0→12px, no `filter`) is cheaper on low-end Android.

## Mobile / touch

Works on tap; keep total ≤500ms on mobile (stagger 40ms). Clear button hit area at least 28px visual with padding to ~44px touch target. Same instant-state rule: results update under the ghost immediately.

## Accessibility

- Overlay is `aria-hidden="true"`; split word spans are never exposed to assistive tech.
- Input keeps its label; clear button has `aria-label="Clear search"`, is keyboard reachable, and is hidden (not just transparent) when the value is empty.
- Announce "Search cleared" via a visually-hidden `role="status"` region if results change.
- Focus remains in the input after clear — never drops to `<body>`.
- Reduced motion: instant clear, no overlay, no placeholder delay.

## Performance

A handful of word spans; blur on small text areas is cheap but repaint-heavy if many or long — cap the word count, remove the overlay after cleanup, and don't leave `will-change` on. Avoid maxing text-shadow + filter blur + opacity together on low-end devices; the shadow-only variant is the budget option.

## Do / Don't

- ✅ Reset value/results instantly; animate only the ghost.
- ✅ Match overlay metrics to the input exactly; test with the real font loaded.
- ✅ Cancel the ghost the moment the user types.
- ❌ Dissolve password/sensitive values, or delay state reset for the animation.
- ❌ Dissolve when the text is scrolled out of view in the input (misalignment).
- ❌ Let the placeholder fade in over still-visible ghost words.

## Combination notes

Micro layer, chosen by the `micro-interactions` router when a search/filter control exists. Pairs with `skeleton-reveal` (results reload after clear) and `error-shake` (same form family, opposite emotion). Router rule: *clearing a search/filter value with delight = input-clear-dissolve; revealing headline text = the text skills (text-reveal / mask-reveal), not this.*

## What changed from the reel claim

The reel shows words dissolving with soft shadows; research found the shadow mechanism (CSS-Tricks blurred-text) but no reference doing it inside a real input. The mirror-overlay architecture, instant-state/ghost-visual split, scroll-offset guard and privacy constraints are the researched synthesis that makes the demo buildable. Charles's exact values are not observable.
