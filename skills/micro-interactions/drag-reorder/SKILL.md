---
name: drag-reorder
description: Build a gap-opening drag-to-reorder list — the held row follows the pointer exactly with a 1.03 lift, neighbours slide one slot (transform only, 200–300ms) as the held row crosses their middle so the landing gap travels with the drag, order commits on drop with a FLIP clear, Esc cancels free. Full keyboard parity (Space pick up, arrows move, Space drop) with live-region position announcements. One vertical list is the core; grids and cross-list drag are extensions.
---

# Drag Reorder — the gap travels with your finger

The primary motion is a row following the pointer. The **secondary craft detail is that
the other rows move aside before you drop**: as the held row crosses a neighbour's
middle, that neighbour slides one slot away and a gap opens exactly where the row will
land. Without the travelling gap the user is guessing the drop position; with it, the
list continuously answers "it goes here".

Component-level micro-interaction, routed by `micro-interactions`. Builds on
`15-flip-animation` for the drop commit. Many lists per page are fine; one drag at a time.

## When to use

- User-ordered lists: tasks, playlist tracks, dashboard widgets, form fields, nav items,
  gallery order — anywhere order is data the user owns.
- Lists of ~3–50 rows. Past that, add auto-scroll at the edges or use move-up/down menus.

## When NOT to use

- Order the system owns (chronological feeds, search results) — dragging implies the
  order will be saved; never fake it.
- Dense data tables where rows are records, not items — use sort controls.
- The only way to reorder: keyboard and/or menu alternatives are mandatory, not polish.
- Whole-row drag on a scrollable touch list with no handle/long-press gate — it will
  fight page scroll and users will hate both.

## Reference examples

Charles Liu's reel internals are not claimed; values are from public equivalents,
synthesis values marked [S].

- MotionWritten atlas, list-reorder entry — **opened**. Lift 3%, per-row spring when the
  held row crosses a neighbour's middle, FLIP on drop.
  https://motionwritten.com/atlas/ui/
- MotionMart drag-to-reorder — **snippet-only**. Pointer capture, FLIP commit, keyboard
  pick-up/move/drop pattern.
- Animation Handbook drag-to-reorder — **snippet-only**. Slot math and settle timings.
- Goodhandover drag-to-arrange — **snippet-only**. Tilt cap from horizontal velocity,
  FLIP drop so nothing jumps.

## Design tokens

| Token | Value |
|---|---|
| Held lift | scale 1.02–1.03 + deeper shadow, z above list |
| Held follow | exact pointer, no lag/spring — lag feels like dragging through mud |
| Optional tilt | ≤ 8° from horizontal velocity, springs to 0 on drop [S] |
| Neighbour slide | 200–300ms snappy spring / ease-out, transform only |
| Trigger | held centre crosses neighbour's middle |
| Settle on drop | ~200ms lift/shadow release |
| Drag start | handle `touch-action:none`; whole-row touch needs ~250ms long-press [S] |
| Auto-scroll | within ~48px of container edge, speed ∝ proximity [S] |

## Build recipe

DOM order and data order stay untouched during the drag — only transforms move. On
drop, commit the new order, then clear transforms in the same frame (the FLIP clear) so
nothing visually jumps.

```html
<ul id="list">
  <li data-id="a"><span class="grip" aria-hidden="true">⠿</span> Design review</li>
  <li data-id="b"><span class="grip" aria-hidden="true">⠿</span> Ship release</li>
  <li data-id="c"><span class="grip" aria-hidden="true">⠿</span> Write changelog</li>
  <li data-id="d"><span class="grip" aria-hidden="true">⠿</span> Retro notes</li>
</ul>
<p class="sr" aria-live="polite" id="live"></p>
<style>
  #list{list-style:none;margin:0;padding:0;width:320px}
  #list li{display:flex;gap:10px;align-items:center;padding:14px 16px;margin:6px 0;
    background:#fff;border:1px solid #e5e5e5;border-radius:12px;user-select:none}
  #list li.held{position:relative;z-index:2;box-shadow:0 16px 32px rgb(0 0 0/.18);
    transition:none;cursor:grabbing}
  #list li.slide{transition:transform .25s cubic-bezier(.22,1,.36,1)}
  .grip{cursor:grab;touch-action:none;color:#999}
  .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
  @media (prefers-reduced-motion:reduce){#list li.slide{transition:none}}
</style>
<script>
  const list = document.getElementById('list'), live = document.getElementById('live');
  let held = null, startY = 0, from = 0, to = 0, rows = [], slot = 0;
  list.addEventListener('pointerdown', e=>{
    const grip = e.target.closest('.grip'); if (!grip) return;
    held = grip.parentElement; rows = [...list.children];
    from = to = rows.indexOf(held); startY = e.clientY;
    slot = held.offsetHeight + 6;
    held.classList.add('held'); held.setPointerCapture(e.pointerId);
    rows.forEach(r=>r.classList.add('slide'));
  });
  list.addEventListener('pointermove', e=>{
    if (!held) return;
    const dy = e.clientY - startY;
    held.style.transform = `translateY(${dy}px) scale(1.03)`;
    to = Math.max(0, Math.min(rows.length - 1, from + Math.round(dy / slot)));
    rows.forEach((r, i)=>{
      if (r === held) return;
      let shift = 0;
      if (from < to && i > from && i <= to) shift = -slot;
      if (from > to && i < from && i >= to) shift = slot;
      r.style.transform = shift ? `translateY(${shift}px)` : '';
    });
  });
  function end(commit){
    if (!held) return;
    if (commit && to !== from){
      const ref = rows[to + (to > from ? 1 : 0)] || null;
      list.insertBefore(held, ref);
      live.textContent = `${held.textContent.trim()}, position ${to + 1} of ${rows.length}`;
      // persist new order here: [...list.children].map(r=>r.dataset.id)
    }
    rows.forEach(r=>{ r.style.transform=''; r.classList.remove('slide'); });
    held.classList.remove('held'); held = null;
  }
  list.addEventListener('pointerup', ()=>end(true));
  list.addEventListener('pointercancel', ()=>end(false));
  addEventListener('keydown', e=>{ if (e.key === 'Escape') end(false); });
</script>
```

Keyboard parity (required, add to the recipe): each row focusable or with a focusable
grip button; `Space` picks up (announce "picked up, position 3 of 8"), `↑/↓` move the
gap one slot with the same neighbour slide, `Space` drops and commits, `Esc` cancels.
Variable-height rows: compute slot from each neighbour's own height + gap instead of a
fixed slot. Long lists: auto-scroll the container when the pointer nears its edges.

## Mobile / touch

Drag from the grip handle only (`touch-action:none` on the handle, page scroll preserved
everywhere else), or long-press ~250ms to lift a whole row with a haptic/visual cue.
Held row must not sit under the finger invisibly — the lift + shadow + gap carry the
feedback. Tap targets ≥ 44px.

## Accessibility

- Keyboard reorder is a first-class path, not a fallback (pattern above).
- Live region announces pick-up, each new position, drop, and cancel — "position 3 of 8",
  never just the item name.
- `Esc` cancels with zero data change; because DOM order never changed mid-drag, cancel
  is free and exact.
- `prefers-reduced-motion`: neighbours jump instantly to their slot, held row still
  follows the pointer (direct manipulation is not decorative motion), no tilt.
- Grip is a real button with an `aria-label` like "Reorder Design review" when keyboard
  focus lands on it.

## Performance

Transform-only neighbour movement; never animate margin/top/height during drag (layout
thrash per frame). Cache row geometry at drag start; recompute only on scroll/resize.
Pointermove handler does O(n) cheap math — fine to hundreds of rows.

## Do / Don't

- Do open the gap ahead of the finger, at middle-cross — not at full overlap.
- Do commit data on drop only, and persist then; a cancelled drag changes nothing.
- Don't spring/lag the held row behind the pointer.
- Don't reorder the DOM live during drag — screen readers and cancel both break.
- Don't stagger neighbours during reorder (stagger is for dismiss-collapse, a different
  moment).

## Combination notes

Drop commit is `15-flip-animation` territory; dismissing a row pairs with
`gravity-dissolve` or `swipe-actions` (different gestures, same list — make sure swipe
and drag handles don't fight). Distinct from `stack-shuffle` (scroll-driven deck) and
`multi-selection-stack` (selection, not order). Grids/cross-list: same middle-cross
logic in 2D / shared container — extension, not core.

## What changed from the reel claim

Reel showed the travelling gap only. Added from research: transform-only rule, DOM/data
freeze during drag, FLIP-clear drop, Esc cancel, full keyboard pattern with live-region
announcements, touch handle/long-press gate, auto-scroll, reduced-motion behaviour.
