---
name: swipe-actions
description: "Build swipe actions on list rows \u2014 horizontal drag slides the row 1:1 to uncover actions behind it, release under 40px springs closed, past 40px snaps open, and past 50\u201360% of row width or a flick over 0.5px per ms the primary action expands to fill and release commits it, always with an Undo toast for destructive actions. Actions are 64\u201380px, at most 3 per side, and every swipe action also exists as a real focusable button because the gesture is a shortcut, never the only path."
---

# Swipe Actions

The craft detail is the **threshold ladder**: one drag, three outcomes decided by distance and velocity. Pull a little and the row springs closed; pull past 40px and it snaps open so actions can be tapped; pull past half the row and the primary action expands to fill the space — release and it commits. Rubber-band damping past the reveal width, a nudge or haptic tick at the commit crossing, and one row open at a time make it feel machined rather than approximate.

This is one micro-interaction only, routed by the `micro-interactions` layer — many per page are fine, one craft detail per component. It composes with `toast` for Undo and borrows damping maths from `elastic-overscroll`.

## When to use

- Dense mobile lists with per-row contextual actions — mail, messages, tasks, files — where leading is affirmative (pin, read) and trailing is destructive (archive, delete) by convention.
- Rows 56–72px tall (44px minimum) with at most 3 actions per side.
- As a shortcut layered over a visible alternative — overflow menu, hover actions, or focus-revealed buttons.

## When NOT to use

- As the only path to an action. Swipe-only fails keyboard, switch, voice, and screen-reader users outright (WCAG 2.1.1, 2.5.1). If there is no button alternative, do not ship the gesture.
- Desktop-first interfaces without a visible alternative — swipe-only on desktop is undiscoverable. Pointer drag may work for testing, but hover actions or a menu must exist.
- Destructive full-swipe without Undo. Swipe delete with no undo toast is data-loss roulette.
- More than 3 actions per side, or actions that need explanation — that is a detail screen or a menu.
- Full-bleed lists starting at x=0 without care for the iOS back-swipe edge zone; edge rows can fight the system gesture.
- Dismissing a notification — that is `toast` swipe, a different contract with no reveal and no commit morph.

## Reference examples (researched 2026-12-14)

Honesty note — Shiv's internals are not observable and are never claimed; parameters come from the equivalents below, all read at snippet/search-extract level.

- **Design Lounge — iOS swipe row actions** (snippet, detailed spec): actions 80px each, drag under 40px release springs back 360ms `cubic-bezier(.32,.72,0,1)`, over 40px snaps open to −160px, past reveal rubber-bands ×0.45, cross 60% row width = commit state (outermost action expands to fill, 3px nudge as haptic stand-in), release commits (exit 360ms + height collapse 320ms), actions become focusable when open. https://www.designlounge.live/p/ios-swipe-row-actions
- **Floow — Mobile gestures** (snippet): at most 2–3 actions per side, button width 64–80pt, full-swipe threshold about half the row plus haptic tick, row at least 44pt (swipe rows 56–72), 1:1 finger follow, snap on release, one-time nudge hint for discoverability. https://www.floow.design/blog/mobile-gestures-design
- **Teseor swipe research** (snippet): reveal threshold about 25–30% of row, commit threshold default 0.5, velocity flick over 0.5px/ms, every swipe action must also be a focusable button or menu. https://github.com/teseor/teseor/issues/721

## Design tokens

| Token | Value |
|---|---|
| Action width / count | 64–80px each, ≤3 per side, icon + 11–12px label |
| Gesture claim | axis lock after ~10px, horizontal-dominant; vertical scroll wins ties |
| Follow | 1:1 within reveal width, damped ×0.4–0.5 beyond |
| Snap open | release ≥40px → snap to reveal width; below → close |
| Commit | ≥50–60% row width, or flick velocity >0.5px/ms |
| Snap timing | 300–360ms `cubic-bezier(.32,.72,0,1)` open, ~240–300ms close |
| Commit exit | translate off 300–360ms, height collapse 280–320ms after ~150–200ms |
| Haptic | light tick at commit crossing both ways, never required |

## Build recipe

Complete working example — trailing Archive/Delete actions, threshold ladder, commit morph, Undo. A visible overflow button per row is the non-gesture path.

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Swipe Actions</title>
<style>
  * { box-sizing: border-box; }
  body { font-family: system-ui, sans-serif; margin: 0; padding: 32px 20px; color: #16181d;
         background: #f4f5f8; }
  .list { max-width: 420px; margin: 0 auto; background: #fff; border-radius: 16px;
          border: 1px solid #e3e5ea; overflow: hidden; }
  .row-wrap { position: relative; overflow: hidden; border-bottom: 1px solid #eef0f3; }
  .row-wrap:last-child { border-bottom: 0; }
  .actions { position: absolute; inset: 0 0 0 auto; display: flex; }
  .actions button { width: 76px; border: 0; color: #fff; font: inherit; font-size: 12px;
                    display: grid; place-items: center; cursor: pointer; }
  .actions .archive { background: #4f46e5; }
  .actions .delete { background: #dc2626; transition: width 160ms ease-out; }
  .row-wrap.is-commit .actions .delete { width: 100vw; max-width: 420px; }
  .row { position: relative; display: flex; align-items: center; gap: 12px;
         min-height: 64px; padding: 12px 16px; background: #fff;
         touch-action: pan-y; user-select: none; }
  .row .text { flex: 1; }
  .row .sub { color: #8a8f9c; font-size: 13px; }
  .menu-btn { width: 44px; height: 44px; border: 0; background: none; cursor: pointer;
              font-size: 18px; border-radius: 999px; }
  #undo { position: fixed; left: 50%; bottom: 24px; transform: translate(-50%, 16px);
          background: #16181d; color: #fff; border-radius: 12px; padding: 12px 16px;
          display: none; gap: 16px; align-items: center; }
  #undo.show { display: flex; transform: translate(-50%, 0); }
  #undo button { background: none; border: 0; color: #a5b4fc; font: inherit;
                 font-weight: 700; cursor: pointer; min-height: 44px; }
  .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>
</head>
<body>
<div class="list" id="list"></div>
<div id="undo" role="status"><span id="undo-text"></span><button id="undo-btn" type="button">Undo</button></div>
<p class="sr-only" aria-live="polite" id="announcer"></p>
<script>
  const ACTION_W = 76, REVEAL = ACTION_W * 2, SNAP = 40;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const list = document.getElementById('list');
  const announcer = document.getElementById('announcer');
  let openWrap = null, removed = null, undoTimer = null;

  const data = ['Design review', 'Invoice #1042', 'Flight receipt', 'Team standup notes'];
  list.innerHTML = data.map((name, i) => `
    <div class="row-wrap" data-name="${name}">
      <div class="actions">
        <button type="button" class="archive" data-act="Archive" tabindex="-1">Archive</button>
        <button type="button" class="delete" data-act="Delete" tabindex="-1">Delete</button>
      </div>
      <div class="row">
        <div class="text"><div>${name}</div><div class="sub">Swipe left, or use the menu</div></div>
        <button type="button" class="menu-btn" data-menu aria-label="Actions for ${name}">⋯</button>
      </div>
    </div>`).join('');

  function setRow(wrap, x, animate) {
    const row = wrap.querySelector('.row');
    row.style.transition = animate && !reduced.matches
      ? 'transform 320ms cubic-bezier(.32,.72,0,1)' : 'none';
    row.style.transform = `translateX(${x}px)`;
    wrap.dataset.x = x;
    const open = x <= -SNAP;
    wrap.querySelectorAll('.actions button').forEach(b => b.tabIndex = open ? 0 : -1);
    if (open && openWrap && openWrap !== wrap) setRow(openWrap, 0, true);
    openWrap = open ? wrap : (openWrap === wrap ? null : openWrap);
  }
  function commit(wrap, action) {
    const name = wrap.dataset.name;
    removed = { wrap, next: wrap.nextSibling };
    wrap.style.transition = reduced.matches ? 'none' : 'height 300ms ease-in 160ms, opacity 200ms';
    wrap.style.height = wrap.offsetHeight + 'px';
    requestAnimationFrame(() => { wrap.style.height = '0px'; wrap.style.opacity = '0'; });
    setTimeout(() => wrap.remove(), reduced.matches ? 0 : 480);
    announcer.textContent = `${action}d ${name}`;
    const undo = document.getElementById('undo');
    document.getElementById('undo-text').textContent = `${action}d “${name}”`;
    undo.classList.add('show');
    clearTimeout(undoTimer);
    undoTimer = setTimeout(() => undo.classList.remove('show'), 6000);
  }
  document.getElementById('undo-btn').addEventListener('click', () => {
    if (!removed) return;
    const { wrap, next } = removed;
    wrap.style.height = ''; wrap.style.opacity = '';
    list.insertBefore(wrap, next);
    setRow(wrap, 0, false);
    document.getElementById('undo').classList.remove('show');
    announcer.textContent = 'Restored ' + wrap.dataset.name;
    removed = null;
  });

  list.addEventListener('click', e => {
    const wrap = e.target.closest('.row-wrap');
    if (!wrap) return;
    if (e.target.closest('[data-menu]')) {
      const isOpen = Number(wrap.dataset.x || 0) <= -SNAP;
      setRow(wrap, isOpen ? 0 : -REVEAL, true); // visible non-gesture path
    } else if (e.target.closest('[data-act]')) {
      commit(wrap, e.target.closest('[data-act]').dataset.act);
    }
  });

  let drag = null;
  list.addEventListener('pointerdown', e => {
    const row = e.target.closest('.row');
    if (!row || e.target.closest('button')) return;
    drag = { wrap: row.parentElement, startX: e.clientX, startY: e.clientY,
             baseX: Number(row.parentElement.dataset.x || 0),
             lastX: e.clientX, lastT: performance.now(), velocity: 0, axis: null };
    row.setPointerCapture(e.pointerId);
  });
  list.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.startX, dy = e.clientY - drag.startY;
    if (!drag.axis) {
      if (Math.hypot(dx, dy) < 10) return;
      drag.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'; // vertical scroll wins ties
      if (drag.axis === 'y') { drag = null; return; }
    }
    const now = performance.now(), dt = now - drag.lastT;
    if (dt > 0) drag.velocity = (e.clientX - drag.lastX) / dt;
    drag.lastX = e.clientX; drag.lastT = now;
    let x = drag.baseX + dx;
    if (x < -REVEAL) x = -REVEAL + (x + REVEAL) * 0.45; // rubber-band past reveal
    if (x > 0) x = x * 0.45;
    drag.wrap.classList.toggle('is-commit', x < -drag.wrap.clientWidth * 0.55);
    setRow(drag.wrap, x, false);
  });
  function endDrag() {
    if (!drag) return;
    const { wrap, velocity } = drag;
    const x = Number(wrap.dataset.x || 0);
    const commitNow = x < -wrap.clientWidth * 0.55 || (velocity < -0.5 && x < -SNAP);
    wrap.classList.remove('is-commit');
    if (commitNow) { setRow(wrap, -wrap.clientWidth, true); commit(wrap, 'Delete'); }
    else setRow(wrap, x <= -SNAP ? -REVEAL : 0, true);
    drag = null;
  }
  list.addEventListener('pointerup', endDrag);
  list.addEventListener('pointercancel', endDrag);
</script>
</body>
</html>
```

Craft notes:

- **One row open at a time** — opening another closes the previous; two open rows reads as a bug.
- **Commit morph** — past the threshold the primary (outermost destructive) action expands to fill, icon scales ~1.15, and a 3px nudge or `navigator.vibrate(10)` ticks at the crossing in both directions. Haptics are garnish, never required.
- **Asymmetric snap** — open is deliberate (300–360ms), close is faster (~240–300ms).
- **Discoverability** — a one-time nudge (row peeks ~24px and returns) on first visit teaches the gesture; never repeat it.
- Suppress click-after-drag when travel exceeded ~10px, and pre-render actions behind the row — never mount them on drag start.

## Mobile / touch

Primary habitat. Pointer Events unify mouse drag for desktop testing, but desktop still needs visible hover actions or an overflow menu. `touch-action: pan-y` on the row keeps vertical scroll native while the horizontal gesture is claimed after axis lock. Mind the iOS back-swipe edge zone on full-bleed lists.

## Accessibility

- Every swipe action exists as a real focusable button — overflow menu, focus-revealed actions, or actions focusable when the row is open with tabindex management (the recipe does the last two). The gesture is a shortcut, never the only path (WCAG 2.1.1 keyboard, 2.5.1 pointer-gesture alternative).
- Actions are labelled with their object ("Archive message from …" in production copy); row state is not announced per drag frame; the commit result is announced via the toast live region.
- Reduced motion — the row still drags 1:1 (direct manipulation), but snap and commit become instant or short fades, no nudge, no height-collapse animation; removal is instant with Undo still offered.
- Destructive is red + icon + label, triple-encoded, never colour alone.

## Performance

Transform-only row movement, actions pre-rendered behind, rAF-throttled pointermove. Long lists virtualise or cap — 100 rows of hidden action DOM is fine, 1000 is not.

## Do / Don't

- Do decide outcomes by the threshold ladder — close, snap open, commit — with velocity as a commit shortcut.
- Do pair destructive commit with Undo, every time.
- Do close the previously open row when another opens.
- Don't make swipe the only way to reach an action.
- Don't commit on a slow drag that merely rests past reveal width — commit needs the distance threshold or the flick.
- Don't steal vertical scroll; ties go to scrolling.

## Combination notes

Micro layer, routed by `micro-interactions` — many per page fine, one craft detail per component; this skill owns list-row contextual actions. Compose with `toast` (Undo, persisting with its action), `elastic-overscroll` damping maths past the reveal, and `empty-state-transition` when the last row is swiped away. Router disambiguation — *dismiss a notification = toast swipe; act on a list row = swipe-actions.*

## What changed from the reel claim

Shiv's reel shows actions appearing instantly or hidden in a detail screen (WITHOUT) vs reveal-on-drag (WITH); his implementation is not observable and is not claimed. Thresholds, damping, and timing come from the cited equivalents. The non-gesture button path and mandatory Undo are additions the demo does not show but the pattern requires — a swipe skill without them would be teaching an inaccessible, data-losing gesture.
