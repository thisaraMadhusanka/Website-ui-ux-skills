---
name: traveling-tooltip
description: Build one shared tooltip for a toolbar or icon group that stays alive and glides + resizes between triggers instead of closing and reopening — open delay 150–450ms, glide 250–350ms, directional label cross-slide, close grace 200–300ms, Esc to dismiss, aria-label on every trigger. Use for dense icon toolbars with short non-interactive labels; never for interactive or long content (that is a popover), never as the only carrier of essential information.
---

# Traveling Tooltip — one label that glides between buttons

The primary motion is a tooltip appearing over a button. The **secondary craft detail is
that there is only one tooltip**: moving across a toolbar, it does not vanish and respawn
per button — it slides to the next trigger, resizes to the new label, and the words
cross-slide in the direction of travel. Per-button tooltips flicker and feel like separate
popups; one travelling label reads as a single instrument tracking your hand.

Component-level micro-interaction, routed by `micro-interactions`. One shared tooltip per
toolbar/group; many groups per page are fine. Combine with at most 3–4 other effects.

## When to use

- Icon-only toolbars, editor rails, dock-like action rows, chart control clusters — anywhere
  4+ neighbouring triggers each need a short name.
- Keyboard-heavy surfaces: focus moving along the row should carry the label with it.

## When NOT to use

- Interactive content (buttons, links, forms inside) or long explanations — that is a
  popover; a tooltip must never need the pointer to enter it.
- Essential information with no other home. The trigger's `aria-label` / visible text is
  the source of truth; the tooltip is a visual echo.
- A single isolated trigger — a plain CSS tooltip is less code and just as good.
- Touch-first surfaces: there is no hover. Keep labels visible or use long-press only as
  an enhancement, never the only route.

## Reference examples

Charles Liu's reel internals are not claimed; values below are from public equivalents,
synthesis values marked [S].

- Maque Tooltip — **opened**. Shared handle pattern on Base UI: one positioner/popup/
  viewport trio transitions between triggers, 250ms appear / 150ms disappear, reduced
  motion respected. https://maque.dev/docs/components/tooltip
- Tween UI spring tooltip — **snippet-only**. Delay 150ms, closeDelay 300ms, mask-wipe
  label swap.
- Animorio tooltip-that-follows — **snippet-only**. Spring stiffness ~320, stretch by
  velocity, grace period on re-entry.
- Odyssey UI tooltip — **snippet-only**. Open delay 700ms (too slow for toolbars — a
  warning, not a token), spring 300/35.

## Design tokens

| Token | Value |
|---|---|
| Open delay (first hover/focus) | 150–450ms toolbar; up to 600ms elsewhere [S] |
| Close grace | 200–300ms — crossing a gap must not reopen with delay |
| Glide + resize | 250–350ms, smooth ease or spring stiffness ~300–320, damping ~30–35 |
| Appear / disappear | 250ms grow 0.96→1 + fade + rise ~6px / 150ms fade |
| Label cross-slide | ±18px (or 50% of width), direction of travel |
| Offset from trigger | 8px; arrow points at target from the first frame |
| Size | 13px text, max-width 240px, one line preferred |
| Optional stretch | scaleX ≤ 1.2 proportional to glide velocity |

## Build recipe

One tooltip element, positioned with `transform`. Triggers carry `data-tip`. The label
swap uses two stacked spans so old and new can cross-slide.

```html
<div class="toolbar" role="toolbar" aria-label="Editor">
  <button data-tip="Bold" aria-label="Bold">B</button>
  <button data-tip="Italic" aria-label="Italic">I</button>
  <button data-tip="Link" aria-label="Insert link">🔗</button>
  <button data-tip="Image" aria-label="Insert image">🖼</button>
</div>
<div class="ttip" id="ttip" aria-hidden="true"><span class="ttip-label"></span></div>
<style>
  .toolbar{display:flex;gap:4px}
  .toolbar button{width:40px;height:40px}
  .ttip{position:fixed;left:0;top:0;pointer-events:none;opacity:0;z-index:50;
    background:#111;color:#fff;font:500 13px/1 system-ui;padding:7px 10px;border-radius:8px;
    max-width:240px;white-space:nowrap;overflow:hidden;
    transition:transform .3s cubic-bezier(.22,1,.36,1),opacity .15s,width .3s cubic-bezier(.22,1,.36,1)}
  .ttip.on{opacity:1}
  .ttip-label{display:inline-block}
  .ttip-label.swap{animation:swap .25s ease}
  @keyframes swap{from{transform:translateX(var(--dir,18px));opacity:0}to{transform:none;opacity:1}}
  @media (prefers-reduced-motion:reduce){.ttip{transition:opacity .1s}.ttip-label.swap{animation:none}}
</style>
<script>
  const tip = document.getElementById('ttip'), label = tip.querySelector('.ttip-label');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let openTimer, closeTimer, current = null, lastX = 0;
  function place(btn){
    const r = btn.getBoundingClientRect();
    label.textContent = btn.dataset.tip;
    tip.style.width = 'auto';
    const w = tip.offsetWidth;
    tip.style.transform = `translate(${r.left + r.width/2 - w/2}px, ${r.top - tip.offsetHeight - 8}px)`;
  }
  function show(btn){
    clearTimeout(closeTimer);
    const dir = btn.getBoundingClientRect().left >= lastX ? 18 : -18;
    lastX = btn.getBoundingClientRect().left;
    if (current && current !== btn && !reduced){
      label.style.setProperty('--dir', dir + 'px');
      label.classList.remove('swap'); void label.offsetWidth; label.classList.add('swap');
    }
    current = btn; place(btn); tip.classList.add('on');
  }
  function hide(){ closeTimer = setTimeout(()=>{ tip.classList.remove('on'); current = null; }, 250); }
  document.querySelectorAll('[data-tip]').forEach(btn=>{
    btn.addEventListener('pointerenter', e=>{
      if (e.pointerType === 'touch') return;
      clearTimeout(openTimer);
      if (current) show(btn);                       // already travelling: no delay
      else openTimer = setTimeout(()=>show(btn), 300);
    });
    btn.addEventListener('pointerleave', ()=>{ clearTimeout(openTimer); hide(); });
    btn.addEventListener('focus', ()=>show(btn));
    btn.addEventListener('blur', hide);
  });
  addEventListener('keydown', e=>{ if (e.key === 'Escape'){ tip.classList.remove('on'); current = null; } });
</script>
```

Production notes: flip below the trigger near the viewport top; clamp x so the tooltip
never leaves the screen; on scroll/resize while open, re-place or hide. A spring
(Framer Motion / Motion) on x + width feels better than the CSS ease at long travel
distances — keep the same timing budget.

## Mobile / touch

No hover, no tooltip: ignore `pointerenter` from touch (recipe does). Icon meaning must
survive without it — visible labels, a labelled overflow menu, or long-press as pure
enhancement. Focus (hardware keyboard / switch control) still shows it.

## Accessibility

- Every trigger has an `aria-label` (or visible text) naming the action; the tooltip
  itself is `aria-hidden` decoration, or wired via `aria-describedby` — pick one, never
  announce the same name twice.
- Focus shows it immediately (no open delay for keyboard), blur hides, `Esc` dismisses
  without moving focus.
- `prefers-reduced-motion`: fade only / instant swap — no glide, no cross-slide (recipe
  does this). Content and timing of information stay identical.
- Never put the only copy of a warning, shortcut hint that matters, or required
  instruction in a tooltip.

## Performance

One element, transform/opacity/width only; width animation on a tiny label is cheap but
measure once per swap, not per frame. No layout reads in a loop — one
`getBoundingClientRect` per trigger change. Fine at any page scale.

## Do / Don't

- Do keep the arrow aimed at the target during the whole glide.
- Do make re-entry within the grace window instant — that is what sells "one object".
- Don't reopen with the full open delay between neighbours; that is the flicker this
  skill exists to remove.
- Don't let the label wrap to two lines mid-glide; cap width and keep labels short.
- Don't chase the pointer continuously (that is a cursor tooltip, a different pattern).

## Combination notes

Pairs with `icon-swap`, `like-button`, `dropdown-morph` in the same toolbar (one craft
detail per component — the tooltip is the toolbar's). Distinct from `selection-toolbar`
(appears over a text selection) and `12-dock-magnification` (triggers scale; here only
the label moves). `avatar-group-hover` name labels can reuse this shared element.

## What changed from the reel claim

Reel showed the glide only. Added from research: open/close delay budget, grace
re-entry, directional label swap, keyboard/Esc behaviour, reduced-motion fade, and the
hard rule that tooltips never carry essential or interactive content.
