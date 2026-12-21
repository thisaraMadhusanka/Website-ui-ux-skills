---
name: selection-toolbar
description: "Build a floating toolbar anchored to a live text selection whose craft detail is tracking the selection rect and appearing only once the selection settles \u2014 above the selection with a caret on desktop, below it on touch so it never fights the OS callout, flipping and clamping at viewport edges. Includes role toolbar with roving tabindex, Alt+F10 to focus in, Escape restoring focus and selection, and a static alternative path. Keep to 3 to 7 actions and never steal focus on appearance."
---

# Selection Toolbar

Primary motion: select text and a small dark pill toolbar (bold / italic / link, or highlight / share / comment) floats anchored to the selection, caret pointing at it, following on scroll and vanishing when the selection collapses. **Craft detail: it tracks the selection rect, not the cursor, and appears only once the selection settles.** Popping up mid-drag, drifting off the selected text, or fighting the OS selection callout on touch are the amateur tells; Medium popularised the pattern by getting exactly those three things right.

This is a component-level micro-interaction. The `micro-interactions` router decides when this layer applies; this skill is the recipe. The anchor is a live text range — that, plus dismissal on selection collapse and the touch callout conflict, is what separates it from a button-anchored menu.

## When to use

- Rich-text editors and note apps where formatting applies to the current selection.
- Readable content with selection actions — highlight, comment, share quote, copy link to passage.
- Any surface where a permanent formatting bar would waste space or sit far from the text being edited.

## When NOT to use

- As the only path to those actions — keyboard shortcuts (Ctrl+B etc.) and a static toolbar or menu alternative must exist; floating must not be the sole route.
- More than ~7 actions — that is a menu or a static toolbar, not a selection pill.
- Read-only text on touch where the native Copy / Look Up callout already covers the need and a custom pill would only collide with it.
- Anchored to a button or trigger — that is `dropdown-morph`, with a different focus contract.

## Reference examples (researched 2026-12-14)

Opened in full:
- **Vanilla Breeze — `<selection-menu>`**: above the selection, below for touch (the OS callout sits above), viewport-clamped, moves on scroll/resize, hides when the selection scrolls out; top-layer popover so no z-index fights; `role=toolbar`, roving tabindex, Alt+F10 focus-in, Escape returns focus and selection to the text; keyboard Shift+Arrow selections open it on release. https://vanilla-breeze.com/docs/elements/web-components/selection-menu/

Snippet-only (corroborating, not opened):
- **Domternal — BubbleMenu (ProseMirror)**: Floating UI positioning, placement top by default, offset 8px, updateDelay option, hidden during active mouse drag, virtual reference rect from selection coordinates, absolute-in-editor to avoid scroll jitter. https://domternal.dev/v1/extensions/bubble-menu/
- **Dice UI — Selection Toolbar**: collision-aware available width/height and anchor-size CSS variables; WAI-ARIA toolbar pattern. https://diceui.com/docs/components/base/selection-toolbar
- **CodeShack — floating toolbar**: 200ms opacity/translateY(10px) enter, 6px caret, rect-centred above the selection. https://codeshack.io/floating-text-selection-toolbar-js/
- **Hongkiat — Medium-like menu**: the classic mouseup / range-rect recipe. https://www.hongkiat.com/blog/create-medium-floating-action-menu/

⚠️ Honesty: Shiv's (@shiv.remastered) demo internals are not observable and are never claimed here. All numbers come from the public equivalents above, labelled opened vs snippet; build values are recommendations, and anything marked synthesis is this skill's own addition.

## Design tokens

| Token | Value |
|---|---|
| Trigger | Non-empty selection inside the target; show on pointerup, or after ~100–150ms settle for keyboard selection; hidden during active drag |
| Anchor | `Range.getBoundingClientRect()`; multi-line selections anchor to the union rect top-centre, caret x from the first line rect (synthesis) |
| Placement | Above the selection, offset 8–12px plus 6px caret; flip below when under ~56px to the viewport top; clamp x with 8px viewport padding, caret slides to keep pointing at the selection centre |
| Touch placement | Below the selection (OS callout owns the space above), extra offset ~24px for selection handles |
| Enter | Opacity 0→1, translateY(6–10px)→0, scale 0.96→1, 160–220ms ease-out, transform-origin on the caret side |
| Exit | 100–140ms ease-in — faster than enter, the micro-layer asymmetry |
| Reposition | Scroll/resize re-anchors rAF-throttled, transform-only; moving between selections while open glides ~150ms instead of teleporting; hide if the selection leaves the viewport |
| Content | 3–7 icon actions max, buttons 32–40px (≥40px touch), separators between groups, active format state highlighted |
| Surface | Dark pill #111–#292A2B, radius 8–12px, soft shadow, white icons at ≥4.5:1 |
| Layer | Top-layer popover preferred (no z-index or overflow clipping); fallback fixed/absolute portalled to body |

## Build recipe

Self-contained: contenteditable target, fixed pill toolbar, settle-then-show, flip/clamp/caret-slide, roving tabindex, Escape restore. Actions use `document.execCommand` for the demo formatting; swap in your editor's commands in production.

```html
<div id="editor" contenteditable="true" aria-label="Note editor">
  <p>Select any of this text and a small toolbar floats above the
  selection. Try selecting across two lines, scrolling, or selecting
  near the top of the window to see it flip and clamp.</p>
</div>

<div id="selToolbar" class="sel-toolbar" role="toolbar"
     aria-label="Text selection actions" hidden>
  <button type="button" data-action="bold" aria-label="Bold"><b>B</b></button>
  <button type="button" data-action="italic" aria-label="Italic"><i>I</i></button>
  <button type="button" data-action="highlight" aria-label="Highlight">H</button>
  <span class="sep" aria-hidden="true"></span>
  <button type="button" data-action="copy" aria-label="Copy selection">Copy</button>
  <span class="caret" aria-hidden="true"></span>
</div>
<p id="live" class="sr-only" aria-live="polite"></p>

<style>
  #editor { font: 400 17px/1.6 Georgia, serif; max-width: 560px;
    padding: 16px; border: 1px solid #e4e4e7; border-radius: 12px; }
  #editor:focus-visible { outline: 3px solid #2563eb; outline-offset: 2px; }
  .sel-toolbar {
    position: fixed; left: 0; top: 0; z-index: 999;
    display: flex; align-items: center; gap: 2px;
    padding: 4px; border-radius: 10px;
    background: #1c1c1e; color: #fff;
    box-shadow: 0 8px 24px rgb(0 0 0 / 0.28);
    font: 600 14px/1 system-ui, sans-serif;
    opacity: 0; pointer-events: none;
    transform: translate(-50%, calc(-100% + 8px)) scale(0.96);
    transition: opacity 180ms ease-out, transform 180ms ease-out;
  }
  .sel-toolbar.open { opacity: 1; pointer-events: auto;
    transform: translate(-50%, -100%) scale(1); }
  .sel-toolbar.below { transform: translate(-50%, -8px) scale(0.96); }
  .sel-toolbar.below.open { transform: translate(-50%, 0) scale(1); }
  .sel-toolbar.leaving { opacity: 0; transition-duration: 120ms;
    transition-timing-function: ease-in; } /* exit faster than enter */
  .sel-toolbar button {
    min-width: 36px; height: 36px; padding: 0 8px;
    border: 0; border-radius: 7px; background: none; color: inherit;
    font: inherit; cursor: pointer;
  }
  .sel-toolbar button:hover { background: rgb(255 255 255 / 0.14); }
  .sel-toolbar button:focus-visible { outline: 2px solid #93c5fd; outline-offset: -2px; }
  .sel-toolbar .sep { width: 1px; height: 20px; background: rgb(255 255 255 / 0.25); }
  .sel-toolbar .caret {
    position: absolute; left: 50%; bottom: -6px; width: 12px; height: 12px;
    background: inherit; transform: translateX(-50%) rotate(45deg);
    border-radius: 2px; z-index: -1;
  }
  .sel-toolbar.below .caret { bottom: auto; top: -6px; }
  .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden;
    clip-path: inset(50%); white-space: nowrap; }
  @media (pointer: coarse) {
    .sel-toolbar button { min-width: 44px; height: 44px; } /* touch targets */
  }
  @media (prefers-reduced-motion: reduce) {
    .sel-toolbar, .sel-toolbar.below { transform: translate(-50%, -100%); }
    .sel-toolbar.below { transform: translate(-50%, 0); }
    .sel-toolbar { transition: opacity 120ms linear; } /* fade only */
  }
</style>

<script>
  const editor = document.getElementById('editor');
  const toolbar = document.getElementById('selToolbar');
  const caret = toolbar.querySelector('.caret');
  const buttons = Array.from(toolbar.querySelectorAll('button'));
  const live = document.getElementById('live');
  const OFFSET = 10;          // px between selection and pill (8-12 band)
  const FLIP_AT = 56;         // flip below under this distance to viewport top
  const CLAMP_PAD = 8;        // viewport edge padding
  const coarse = matchMedia('(pointer: coarse)').matches;

  let savedRange = null, settleTimer = 0, hideTimer = 0;
  let rafPending = false, dragging = false;
  buttons.forEach((b, i) => { b.tabIndex = i === 0 ? 0 : -1; }); // roving

  function currentRange() {
    const sel = getSelection();
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) return null;
    const range = sel.getRangeAt(0);
    if (!editor.contains(range.commonAncestorContainer)) return null;
    if (!range.toString().trim()) return null;
    return range;
  }

  function position() {
    const range = currentRange() || savedRange;
    if (!range) { hide(); return; }
    const rect = range.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > innerHeight) { hide(); return; }
    const firstLine = range.getClientRects()[0] || rect; // synthesis caret x
    const centreX = rect.left + rect.width / 2;
    const caretX = firstLine.left + firstLine.width / 2;
    const below = coarse || rect.top < FLIP_AT; // touch: OS callout owns above
    const half = toolbar.offsetWidth / 2;
    const x = Math.min(Math.max(centreX, CLAMP_PAD + half),
                       innerWidth - CLAMP_PAD - half);
    const y = below ? rect.bottom + OFFSET + (coarse ? 24 : 0)
                    : rect.top - OFFSET;
    toolbar.classList.toggle('below', below);
    toolbar.style.left = x + 'px';
    toolbar.style.top = y + 'px';
    // Caret slides so it keeps pointing at the selection when clamped.
    const slide = Math.min(Math.max(caretX - x, -half + 14), half - 14);
    caret.style.left = 'calc(50% + ' + slide + 'px)';
  }

  function show() {
    const range = currentRange();
    if (!range || dragging) return;
    savedRange = range.cloneRange();
    clearTimeout(hideTimer);
    toolbar.hidden = false;
    toolbar.classList.remove('leaving');
    position();
    requestAnimationFrame(() => toolbar.classList.add('open'));
    // Deliberately no focus steal and no announcement on appearance.
  }
  function hide() {
    if (toolbar.hidden) return;
    toolbar.classList.add('leaving');
    toolbar.classList.remove('open');
    hideTimer = setTimeout(() => { toolbar.hidden = true; }, 130);
  }
  function scheduleShow(delay) { // appear only once the selection settles
    clearTimeout(settleTimer);
    settleTimer = setTimeout(show, delay);
  }

  editor.addEventListener('pointerdown', () => { dragging = true; hide(); });
  addEventListener('pointerup', () => { dragging = false; scheduleShow(0); });
  document.addEventListener('selectionchange', () => {
    if (dragging) return;                    // never pop mid-drag
    if (!currentRange()) { hide(); return; } // collapse dismisses
    scheduleShow(120);                       // keyboard settle 100-150ms
  });
  function reposition() {
    if (toolbar.hidden || rafPending) return;
    rafPending = true;
    requestAnimationFrame(() => { rafPending = false; position(); });
  }
  addEventListener('scroll', reposition, { passive: true, capture: true });
  addEventListener('resize', reposition);

  // Keep the selection alive while acting on it.
  toolbar.addEventListener('pointerdown', e => e.preventDefault());
  toolbar.addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (!btn || !savedRange) return;
    const sel = getSelection();
    sel.removeAllRanges(); sel.addRange(savedRange); // restore range
    const action = btn.dataset.action;
    if (action === 'bold') document.execCommand('bold');
    if (action === 'italic') document.execCommand('italic');
    if (action === 'highlight') {
      document.execCommand('hiliteColor', false, '#fde68a');
    }
    if (action === 'copy') {
      const text = savedRange.toString();
      if (navigator.clipboard) navigator.clipboard.writeText(text);
      live.textContent = 'Selection copied.';
    }
    savedRange = currentRange() ? currentRange().cloneRange() : savedRange;
    position();
  });

  // Toolbar keyboard pattern: roving tabindex, arrows, Home/End, Escape.
  toolbar.addEventListener('keydown', e => {
    const i = buttons.indexOf(document.activeElement);
    const rtl = getComputedStyle(toolbar).direction === 'rtl';
    let next = null;
    if (e.key === 'ArrowRight') next = i + (rtl ? -1 : 1);
    if (e.key === 'ArrowLeft') next = i + (rtl ? 1 : -1);
    if (e.key === 'Home') next = 0;
    if (e.key === 'End') next = buttons.length - 1;
    if (e.key === 'Escape') {
      e.preventDefault(); hide();
      editor.focus(); // return focus and selection to the text
      if (savedRange) {
        const sel = getSelection();
        sel.removeAllRanges(); sel.addRange(savedRange);
      }
      return;
    }
    if (next === null) return;
    e.preventDefault();
    next = (next + buttons.length) % buttons.length;
    buttons.forEach((b, j) => { b.tabIndex = j === next ? 0 : -1; });
    buttons[next].focus();
  });
  editor.addEventListener('keydown', e => {
    if (e.altKey && e.key === 'F10' && !toolbar.hidden) {
      e.preventDefault(); buttons[0].focus(); // editor convention
    }
  });
</script>
```

Production notes: prefer the top-layer `popover` API where available so overflow ancestors cannot clip the pill; otherwise portal to `body` as here. Floating UI (snippet reference) can replace the hand-rolled flip/clamp, but keep the settle delay and drag-hiding — those are the craft, not the maths.

## Mobile / touch

- The OS callout (Copy / Look Up) occupies the space above the selection on iOS and Android. Place the toolbar **below** the selection on touch, with ~24px extra offset to clear the selection handles — or, for read-only text, suppress the custom toolbar entirely and rely on the native menu.
- Buttons at least 40–44px touch targets; if more than ~5 actions, let the pill scroll horizontally on narrow screens or reduce the action set on mobile.
- Dragging selection handles hides the toolbar; it re-shows on release, never chasing the handle mid-drag.

## Accessibility

- `role="toolbar"` with `aria-label="Text selection actions"`, roving tabindex (one button tabbable, arrows move), ←/→ mirrored in RTL, Home/End jump to ends.
- Keyboard selection (Shift+Arrow) opens the toolbar after the settle delay; Alt+F10 moves focus into it (editor convention); Escape closes it and restores both focus and the selection to the text.
- Never steal focus on appearance and announce nothing on show — it is a visual affordance. Announce results only when state changes in a way the user cannot see (link inserted, selection copied), via a polite live region.
- The floating pill must not be the only path: the same actions stay reachable via keyboard shortcuts (Ctrl+B / Ctrl+I) and a static toolbar or menu alternative.
- Contrast: white icons on the dark pill at ≥4.5:1, active format state shown by more than colour alone where feasible, focus ring clearly visible on the pill.
- Reduced motion (`prefers-reduced-motion: reduce`): fade only (≤120ms) or instant appearance — no translate, no scale, and no glide between positions; repositioning jumps.

## Performance

One element, transform/opacity only. `selectionchange` is chatty — debounce it (the settle timer doubles as this) and rAF-throttle scroll/resize repositioning; cache the toolbar size instead of measuring per frame where possible. Top-layer popover avoids z-index and clipping fights; the fixed-position fallback must be portalled out of transformed or overflow-hidden ancestors.

## Do / Don't

- ✅ Show on settle (pointerup / 100–150ms keyboard), hide during drag, anchor to the range rect.
- ✅ Flip below near the viewport top and always below on touch; clamp with the caret sliding.
- ✅ Preserve the selection across actions (`pointerdown` preventDefault, restore range).
- ❌ Popping mid-drag, tracking the cursor instead of the rect, teleporting between selections while open.
- ❌ Stealing focus on appearance, or floating as the only route to formatting.
- ❌ More than ~7 actions, tiny touch targets, pill clipped by an overflow ancestor.

## Combination notes

Micro layer, routed by `micro-interactions`: many micro-interactions may live on one page, but one craft detail per component — the selection pill gets settle-and-track, not also a morph, beam, or bounce. Router logic: anchored to a button = `dropdown-morph`; anchored to selected text = selection-toolbar; permanent formatting bar = plain toolbar, no skill needed. Pair with `toast` only for results the pill cannot show in place ("Link copied"); active-format highlighting inside the pill is state, not a second effect.

## What changed from the reel claim / synthesis labels

The reel item names the floating toolbar over a selection. Research added the parts that decide whether it feels crafted: settle-before-show and hide-during-drag, rect anchoring with flip/clamp and a sliding caret, below-placement on touch to avoid the OS callout, selection preservation across actions, and the full toolbar keyboard contract (roving tabindex, Alt+F10, Escape restore) plus a static alternative path. Synthesis (this skill, not from references): anchoring the caret x to the first line rect on multi-line selections, and the exact hand-rolled flip/clamp recipe in place of a positioning library.
