---
name: multi-selection-stack
description: "Build multi-selection where each selected file or photo flies from its grid cell into a small rotated stack with a count badge above a bulk-action bar, and flies back on deselect. Craft detail is object constancy \u2014 items travel from their real positions, stack rotation is fixed per depth, the badge pops on change. Hard limits \u2014 at most 3 visible stack layers, a full keyboard and screen-reader selection model underneath, no flight under reduced motion, and never a decorative pile (card-stack-hover) or free-play throw board (draggable-stickers)."
---

# Multi-Selection Stack

Primary motion: selecting items gathers them physically — each newly selected file or photo flies from its grid cell into a small stack (top item visible, under-edges peeking at slight angles, count badge on the corner), and deselecting sends it flying home. **Craft detail: object constancy — the item travels from its real position, so the user never wonders where it went or whether the stack holds what they picked.** Three supporting details make it read as crafted rather than busy: stack rotation is small and *fixed per depth* (0° / −4° / +5°, never random per render), the badge count pops on change, and the origin cell stays visibly selected (inset + check) while its clone sits in the stack. iOS Files/Photos multi-drag is the canonical feel; on the web the stack docks above a bulk-action bar instead of following the pointer.

This is a selection-state system, not a pile decoration: gather/return FLIP, count badge, bulk actions, and a keyboard selection model underneath. It borrows the `15-flip-animation` mechanism but adds the selection contract. Component-level micro-interaction; the `micro-interactions` router decides when this layer applies, this skill is the recipe.

## When to use

- Selecting multiple files, photos, or records to act on in bulk — move, delete, share, download, tag.
- Grids where users lose track of what they've picked across scrolling; the docked stack is a persistent, glanceable selection summary.
- Touch-first galleries and file managers, where long-press-to-select is the expected entry.

## When NOT to use

- A decorative pile you peek at on hover — that's `card-stack-hover` (static, no selection state, occluded cards carry nothing essential).
- Free-form play, moodboards, throw-and-scatter — that's `draggable-stickers` (no selection, no home cell, nothing essential).
- Single selection, or a short fixed list where checkboxes plus a count in the toolbar already suffice; flight is overhead there.
- Selections so large (hundreds) that a 3-layer stack misrepresents them — keep the badge honest and let the toolbar count lead.
- As the only selection indicator. Cell check + inset + announced count must work with the animation removed entirely.

## Reference examples (researched 2026-12-14)

Snippet-only (none opened in full — parameters corroborated across sources, labelled accordingly):
- **iOS multi-drag behaviour** (Files/Photos/Home Screen) via creator demos — long-press lift, tap others to add, group drags as a stack. https://www.instagram.com/reel/DKRq6qUpDJE/
- **SwiftPieces Drag Select Grid** — selection mode, selected cells inset scale 0.86 + badge, live count in toolbar, haptic tick per item, reduced motion = no overshoot, check fades in place. https://swiftpieces.com/docs/components/lists/drag-select-grid
- **Terlici iOS gallery multiselection** — ordered selection, numbered badges, select animation scale 0.9→1.1 keyframes 0.3s. https://www.terlici.com/2023/08/31/gallery-multiselection-ios.html

Library neighbours (read):
- **`15-flip-animation`** — FLIP glide for filter/sort; leavers fade, survivors glide. The mechanism this builds on, not the selection model.
- **`card-stack-hover`** — static 3–7 card pile fanning on hover; no selection state, no gather travel, occluded cards decorative.
- **`draggable-stickers`** — free throw/inertia play board; no selection, no return-to-cell, nothing essential.

⚠️ Honesty: Shiv's (@shiv.remastered) demo internals are not observable and are never claimed here; the iOS and component references above are snippet-level, so numeric bands are cross-source corroboration and build recommendations, not measurements from any single source.

## Design tokens

| Token | Value |
|---|---|
| Gather flight | 320–450ms, `cubic-bezier(0.22,1,0.36,1)` ease-out (or spring stiffness ~260, damping ~26) |
| Return flight | 280–380ms, same easing; clear-all staggers 30–40ms per item |
| Flight clone | Thumbnail clone scaled cell → stack thumb (56–88px); clone, don't counter-scale live content, so text never distorts |
| Stack layers | Max 3 visible (top + 2 peek edges); further items only increment the badge |
| Layer geometry | Rotations fixed per depth 0° / −4° / +5°, offsets 3–6px; shadow deepens with count |
| Badge | Count pill top-right of stack; pop scale 1→1.25→1 in 180ms on change; digit swaps instantly (no number roll for 1-digit changes — synthesis) |
| Selected cell | Inset scale 0.92–0.96 + check badge + slight dim (origin still reads selected), **or** ghost-outline empty cell in drag mode — pick one model per product |
| Dock | Stack bottom-centre above the action bar; bar (Move/Delete/Share + count) rises with first selection, leaves on clear |
| Long-press enter | 350–500ms on touch enters selection mode and selects the pressed item |
| Drag variant | Stack follows pointer with lag, tilt by velocity clamped ±6°; drop commits (shrink+fade into target ~250ms) or returns items home staggered |
| Reduced motion | No flight — cell state fades in place, stack/badge update instantly or cross-fade; drag still works without tilt/lag |

## Build recipe

Photo grid, docked stack, bulk-action bar. FLIP clones fly cell ↔ stack; the top stack layer stays hidden until its clone lands, so the item never exists in two places at once. Selection mode via the Select button or long-press; Shift+click selects a range, Esc clears.

```html
<div class="picker">
  <header>
    <h2>Photos</h2>
    <button id="modeBtn" type="button" aria-pressed="false">Select</button>
  </header>

  <div class="grid" id="grid" role="listbox" aria-multiselectable="true"
       aria-label="Photos"></div>

  <div class="dock" id="dock" hidden>
    <div class="stack" id="stack" aria-hidden="true"></div>
    <div class="bar">
      <span id="barCount">0 selected</span>
      <button type="button" data-action="Move">Move</button>
      <button type="button" data-action="Share">Share</button>
      <button type="button" data-action="Delete">Delete</button>
      <button type="button" id="clearBtn">Clear</button>
    </div>
  </div>
  <p class="status" id="status" role="status"></p>
</div>

<style>
  .picker { font: 400 15px/1.5 system-ui, sans-serif; max-width: 720px; margin: 0 auto; padding: 20px 20px 140px; }
  .picker header { display: flex; justify-content: space-between; align-items: center; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 12px; }
  .cell {
    position: relative; padding: 0; border: 0; border-radius: 14px; cursor: pointer;
    background: none; overflow: hidden; aspect-ratio: 4 / 3;
  }
  .cell img { width: 100%; height: 100%; object-fit: cover; display: block;
              transition: transform 220ms cubic-bezier(0.22,1,0.36,1); }
  .cell[aria-selected="true"] img { transform: scale(0.93); border-radius: 10px; }
  .cell[aria-selected="true"] { outline: 3px solid #2563eb; outline-offset: -3px; }
  .cell .check {
    position: absolute; top: 8px; right: 8px; width: 24px; height: 24px;
    border-radius: 50%; background: #2563eb; color: #fff; font-size: 14px;
    display: grid; place-items: center; opacity: 0; transform: scale(0.6);
    transition: opacity 160ms ease, transform 160ms ease;
  }
  .cell[aria-selected="true"] .check { opacity: 1; transform: scale(1); }
  .cell:focus-visible { outline: 3px solid #93c5fd; outline-offset: 2px; }

  .dock {
    position: fixed; left: 50%; bottom: 20px; transform: translateX(-50%);
    display: flex; align-items: flex-end; gap: 16px; z-index: 50;
    animation: rise 320ms cubic-bezier(0.22,1,0.36,1);
  }
  @keyframes rise { from { opacity: 0; transform: translate(-50%, 16px); } }
  .stack { position: relative; width: 72px; height: 72px; flex: none; }
  .stack img {
    position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover;
    border-radius: 12px; box-shadow: 0 8px 20px rgb(0 0 0 / 0.28);
  }
  .stack .badge {
    position: absolute; top: -8px; right: -8px; z-index: 4;
    min-width: 24px; height: 24px; padding: 0 6px; border-radius: 999px;
    background: #dc2626; color: #fff; font-size: 13px; font-weight: 700;
    display: grid; place-items: center;
  }
  .stack .badge.pop { animation: pop 180ms ease-out; }
  @keyframes pop { 40% { transform: scale(1.25); } }
  .bar {
    display: flex; gap: 8px; align-items: center; padding: 10px 14px;
    background: #18181b; color: #fafafa; border-radius: 999px;
    box-shadow: 0 12px 32px rgb(0 0 0 / 0.3);
  }
  .bar button { font: inherit; background: none; border: 0; color: inherit; cursor: pointer; padding: 6px 8px; }
  .fly-clone { position: fixed; z-index: 60; object-fit: cover; pointer-events: none;
               border-radius: 14px; box-shadow: 0 12px 28px rgb(0 0 0 / 0.3); }
  .status { min-height: 1.5em; color: #444; }
  @media (prefers-reduced-motion: reduce) {
    .cell img, .cell .check { transition: opacity 120ms linear; }
    .cell[aria-selected="true"] img { transform: none; }
    .dock { animation: none; }
    .stack .badge.pop { animation: none; }
  }
</style>

<script>
  const grid = document.getElementById('grid');
  const dock = document.getElementById('dock');
  const stack = document.getElementById('stack');
  const barCount = document.getElementById('barCount');
  const statusEl = document.getElementById('status');
  const modeBtn = document.getElementById('modeBtn');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const ROTATIONS = [5, -4, 0];        // fixed per depth: bottom, middle, top
  const OFFSETS = [5, -4, 0];

  const items = Array.from({ length: 8 }, (_, i) => ({
    id: i, name: 'Photo ' + (i + 1),
    src: 'https://picsum.photos/seed/stack' + (i + 1) + '/400/300'
  }));
  const selected = [];                 // ordered ids; last = top of stack
  let selecting = false, lastIndex = null, suppressClick = false;

  for (const item of items) {
    const cell = document.createElement('button');
    cell.type = 'button';
    cell.className = 'cell';
    cell.dataset.id = String(item.id);
    cell.setAttribute('role', 'option');
    cell.setAttribute('aria-selected', 'false');
    cell.setAttribute('aria-label', item.name);
    const img = document.createElement('img');
    img.src = item.src; img.alt = '';
    const check = document.createElement('span');
    check.className = 'check'; check.textContent = '✓'; check.setAttribute('aria-hidden', 'true');
    cell.append(img, check);
    grid.append(cell);
  }
  const cellOf = id => grid.querySelector('[data-id="' + id + '"]');
  const itemOf = id => items.find(it => it.id === id);

  function setMode(on) {
    selecting = on;
    modeBtn.textContent = on ? 'Done' : 'Select';
    modeBtn.setAttribute('aria-pressed', String(on));
    if (!on) clearAll(false);
  }
  modeBtn.addEventListener('click', () => setMode(!selecting));

  grid.addEventListener('click', e => {
    const cell = e.target.closest('.cell');
    if (!cell || suppressClick) return;
    const id = Number(cell.dataset.id);
    if (!selecting) setMode(true);     // first tap enters selection too
    if (e.shiftKey && lastIndex !== null) {
      const [a, b] = [Math.min(lastIndex, id), Math.max(lastIndex, id)];
      for (let i = a; i <= b; i++) if (!selected.includes(i)) add(i, false);
      announce(); renderStack();
    } else {
      toggle(id);
    }
    lastIndex = id;
  });

  // Long-press (450ms) enters selection on touch, iOS-style.
  let pressTimer = null;
  grid.addEventListener('pointerdown', e => {
    const cell = e.target.closest('.cell');
    if (!cell || selecting) return;
    pressTimer = setTimeout(() => {
      suppressClick = true;
      setMode(true);
      toggle(Number(cell.dataset.id));
      setTimeout(() => { suppressClick = false; }, 50);
    }, 450);
  });
  for (const evt of ['pointerup', 'pointercancel', 'pointerleave']) {
    grid.addEventListener(evt, () => clearTimeout(pressTimer));
  }

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && selecting) setMode(false);
  });
  document.getElementById('clearBtn').addEventListener('click', () => clearAll(true));

  document.querySelector('.bar').addEventListener('click', e => {
    const action = e.target.dataset && e.target.dataset.action;
    if (!action || !selected.length) return;
    const n = selected.length;
    if (action === 'Delete') {
      for (const id of [...selected]) cellOf(id)?.remove();
    }
    selected.length = 0;
    renderStack(); announce();
    statusEl.textContent = n + (n === 1 ? ' item ' : ' items ') +
      (action === 'Delete' ? 'deleted' : action.toLowerCase() + 'd');
    grid.querySelector('.cell')?.focus();   // focus returns to the grid
  });

  function toggle(id) {
    if (selected.includes(id)) remove(id); else add(id, true);
  }

  function add(id, fly) {
    const from = cellOf(id).getBoundingClientRect();   // measure before state change
    selected.push(id);
    cellOf(id).setAttribute('aria-selected', 'true');
    dock.hidden = false;                               // stack must exist to measure
    renderStack(id);                                   // top layer hidden until landing
    announce();
    if (fly && !reduced.matches) {
      flyClone(itemOf(id).src, from, stack.getBoundingClientRect(), 380,
        () => renderStack(undefined, false));   // landing must not re-pop badge
    } else {
      renderStack();
    }
  }

  function remove(id) {
    const from = stack.getBoundingClientRect();
    selected.splice(selected.indexOf(id), 1);
    cellOf(id).setAttribute('aria-selected', 'false');
    renderStack();
    announce();
    if (!reduced.matches && cellOf(id)) {
      flyClone(itemOf(id).src, from, cellOf(id).getBoundingClientRect(), 320,
        () => { if (!selected.length) dock.hidden = true; });
    } else if (!selected.length) {
      dock.hidden = true;
    }
  }

  function clearAll(flyHome) {
    const ids = [...selected];
    const from = stack.getBoundingClientRect();
    selected.length = 0;
    for (const id of ids) cellOf(id)?.setAttribute('aria-selected', 'false');
    renderStack();
    announce();
    if (flyHome && !reduced.matches && ids.length) {
      // Cap flying clones; the rest are badge-only updates.
      ids.slice(0, 4).forEach((id, i) => {
        if (cellOf(id)) {
          setTimeout(() => flyClone(itemOf(id).src, from,
            cellOf(id).getBoundingClientRect(), 320, null), i * 35);
        }
      });
      setTimeout(() => { dock.hidden = true; }, 320 + 4 * 35);
    } else {
      dock.hidden = true;
    }
  }

  function renderStack(pendingId, pop = true) {
    stack.replaceChildren();
    const visible = selected.slice(-3);               // max 3 layers
    visible.forEach((id, depth) => {
      const img = document.createElement('img');
      img.src = itemOf(id).src; img.alt = '';
      const slot = ROTATIONS.length - visible.length + depth;
      img.style.transform = 'rotate(' + ROTATIONS[slot] + 'deg) ' +
        'translate(' + OFFSETS[slot] + 'px, ' + Math.abs(OFFSETS[slot]) / 2 + 'px)';
      img.style.zIndex = String(depth + 1);
      if (id === pendingId) img.style.visibility = 'hidden';  // clone is the item, for now
      stack.append(img);
    });
    if (selected.length) {
      const badge = document.createElement('span');
      badge.className = pop ? 'badge pop' : 'badge';
      badge.textContent = String(selected.length);
      stack.append(badge);
    }
    barCount.textContent = selected.length + ' selected';
  }

  function announce() {
    statusEl.textContent = selected.length
      ? selected.length + ' selected' : 'Selection cleared';
  }

  // FLIP clone: fixed-position thumbnail from one rect to another.
  function flyClone(src, from, to, duration, onDone) {
    const clone = document.createElement('img');
    clone.className = 'fly-clone';
    clone.src = src; clone.alt = '';
    clone.setAttribute('aria-hidden', 'true');
    Object.assign(clone.style, {
      left: from.left + 'px', top: from.top + 'px',
      width: from.width + 'px', height: from.height + 'px'
    });
    document.body.append(clone);
    const dx = (to.left + to.width / 2) - (from.left + from.width / 2);
    const dy = (to.top + to.height / 2) - (from.top + from.height / 2);
    const scale = to.width / from.width;
    const anim = clone.animate([
      { transform: 'translate(0,0) scale(1)', borderRadius: '14px' },
      { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + scale + ')',
        borderRadius: '12px' }
    ], { duration, easing: 'cubic-bezier(0.22,1,0.36,1)' });
    anim.onfinish = () => { clone.remove(); if (onDone) onDone(); };
  }
</script>
```

Drag variant (native-feel, use sparingly on web): once selection exists, the stack itself becomes draggable — pointer capture on the stack, lagged follow with velocity tilt clamped ±6°, drop targets highlight, release either commits (stack shrinks+fades into the target ~250ms, then the bulk action runs) or returns every item home staggered 30–40ms. On the web the docked bar is the safer default: drag only in an explicit move mode, so it never fights scrolling.

## Mobile / touch

Long-press 350–500ms enters selection mode and selects the pressed item (recipe uses 450ms, click suppressed after); thereafter taps toggle. The native second-finger tap-to-add while dragging is not reproducible on the web — docked stack + tap toggling is the honest equivalent, drag reserved for explicit move mode. `touch-action: none` only on the stack/drag handle, never the grid, or page scroll dies. Targets ≥44px; a haptic tick per add where the platform allows (`navigator.vibrate(10)` as a polite approximation, synthesis). Edge auto-scroll during drag-select/drag-stack if you ship the drag variant; keep the dock above the safe-area inset and clear of bottom nav.

## Accessibility

- The selection model exists without the animation: `role="listbox"` + `aria-multiselectable` with `role="option"` / `aria-selected` cells (or real checkboxes), count announced politely ("3 selected") via a `role="status"` region, bulk actions as ordinary toolbar buttons reachable by keyboard.
- Keyboard contract: Tab to cells, Enter/Space toggles (native button behaviour in the recipe), Shift+click range-selects, Ctrl/Cmd+click toggles in products where plain click opens, Esc clears and exits selection mode.
- Flying clones and the stack itself are `aria-hidden`; focus never moves to the stack. After a bulk action, focus returns to the grid and the outcome is announced.
- Colour is never the sole selected indicator — check badge + inset scale + outline together.
- Reduced motion, concretely: check `matchMedia('(prefers-reduced-motion: reduce)')` at toggle time and skip clone flight entirely — cell check fades in place (≤120ms), stack/badge update instantly, badge pop and dock rise removed in CSS. Drag, if shipped, stays functional without tilt or lag.
- The badge is decoration for sighted users; the announced count and toolbar text carry the same information for everyone else. Don't put the only count inside the `aria-hidden` stack.

## Performance

Clones capped at 3 visible layers + 1 flying per add (clear-all caps flying clones at 4, rest badge-only); transform/opacity only on clones. FLIP measure once per toggle — one `getBoundingClientRect` before the state change, one after the dock renders; no layout reads inside animation frames. Thumbnail clones reuse already-loaded images, so flight costs no new requests. Virtualised grids: animate only when the origin cell is in the viewport, otherwise badge-only update — flying from an off-screen rect looks broken and wastes the frame. Rapid toggling must retarget cleanly: each flight is an independent clone, so spamming select/deselect degrades to overlapping flights, never stuck state.

## Do / Don't

- ✅ Fly from the real cell rect; fixed rotation per depth; badge pops, digit swaps instantly.
- ✅ Origin cell stays visibly selected (inset + check) while its clone sits in the stack.
- ✅ Full keyboard/announced model underneath; animation is removable without losing function.
- ❌ Random rotation per render — the stack visibly reshuffles on every add.
- ❌ More than 3 visible layers, or flying every item home on a 50-item clear.
- ❌ Ghost-empty cells *and* inset-selected cells mixed in one product; pick one origin model.
- ❌ Drag-to-select that hijacks grid scrolling; `touch-action: none` on the whole grid.
- ❌ Focus jumping to the stack or action bar on first selection.

## Combination notes

Micro layer, routed by `micro-interactions`; one craft detail per component — the grid gets gather-flight *or* hover-fan *or* throw physics, not a blend. Router rules against the neighbours:

- **Peek at a pile** (decorative, hover fan, nothing essential occluded) → `card-stack-hover`.
- **Throw toys** (free play, inertia, no home cell) → `draggable-stickers`.
- **Select many, then act** (selection state, count, bulk actions, return home) → `multi-selection-stack`.

It builds on `15-flip-animation` for the glide mechanism but owns the selection contract FLIP alone doesn't have. Pairs with `particle-feedback` on a completed bulk action only if the action is celebratory (rare — delete never); a `toast` with Undo is the usual confirmation for destructive bulk actions. Don't also fan the stack on hover — that's card-stack-hover's detail, and it fights the badge's job.

## What changed from the reel claim

The reel names one item ("multi-selection stacking"). Research showed the stack is the visible tip of a selection system: an entry gesture (long-press / Select mode), an origin-cell state model, ordered selection with a count contract, bulk actions, return-home flights, and a keyboard/screen-reader model that must work with every animation deleted. It also fenced the neighbours — `card-stack-hover` is explicitly decorative and stateless, `draggable-stickers` explicitly has no home cell — which is what makes this a standalone skill rather than a variant. Synthesis labels: instant digit swap (no number roll), the 4-clone clear-all cap, and `navigator.vibrate` as haptic approximation are build recommendations; reference parameters are snippet-corroborated, and Shiv's own internals are unknown and unclaimed.
