---
name: empty-state-transition
description: "Build the list-to-empty handover so deleting or completing the last item never snaps to an empty message \u2014 the item exits in 180\u2013240ms ease-in, the container height morphs measured from-to in 300\u2013420ms starting about 40 percent into the exit, and the empty icon, message and call to action fade and rise in at about 70 percent settled, total under 650ms, direction-agnostic when the empty state is taller than one row and reversed on first item added. Use only at the empty and non-empty boundary of a list, inbox, cart or task queue; survivor glide on ordinary removals is flip-animation and loading handover is skeleton-reveal. Focus moves to the empty heading and a polite status announces emptiness, and reduced motion gets an instant swap or 120ms fade with no height animation."
---

# Empty-State Transition

Deleting the last item is where lists usually break character: the row vanishes, the container collapses in one frame, an empty message pops in somewhere else, and everything below the list jumps up the page. **Craft detail: container height is animated as a first-class citizen, measured from the list height to the empty-state height, with the beats overlapped** — the last item exits, the height morph starts about 40% into that exit (not after it), and the empty content enters while the space is still settling. One continuous handover instead of vanish-then-pop, and the page below glides rather than jumps.

The overlap is the point. Serial beats (exit finishes, *then* height animates, *then* empty fades in) read as three events and feel slow at the same total duration. Overlapped, the eye follows one motion — the space the item occupied becomes the space the empty state occupies. The morph is also direction-agnostic: an empty state with icon, message and CTA is often 180–260px tall against a single 56px row, so the container *grows*. Same choreography, no cap, no special case.

This skill owns only the empty/non-empty boundary. Ordinary removals where siblings survive are `15-flip-animation` territory; loading-to-content is `skeleton-reveal`, which is the opposite problem (geometry fixed 1:1, height must *not* change). The `micro-interactions` router decides which applies.

## When to use

- A list, inbox, cart, task queue or notification panel that can reach zero items by delete, complete, archive or clear-all.
- The empty state carries a next action ("Add your first task", "Browse products") — the transition lands attention on that CTA.
- The reverse moment too — first item added to an empty list (including undo of the last delete) deserves the same handover backwards.

## When NOT to use

- Non-last removals or reordering — survivors gliding is `15-flip-animation`; don't run a container morph when the list stays non-empty.
- Loading states — skeleton-to-content is `skeleton-reveal`; an empty state shown while data is still loading is a lie, show the skeleton.
- Filter results hitting zero while items still exist elsewhere — that is a "no matches" message, not an empty list; a plain fade is enough and the copy must not claim the list is empty.
- Dense admin tables where rows churn constantly — instant swap; frequency kills choreography.
- Off-screen lists — no animation for what nobody sees; swap instantly and announce.

## Reference examples (researched 2026-12-14)

Opened in full:
- **Karl Koch — On layout choreography**: FLIP model; exit quick 200ms ease-in (opacity/scale/blur), siblings spring stiffness 400 damping 30; small layout changes 200–350ms; order is actor first, layout adapts, then settles; reduced motion keeps opacity, drops transform. https://karlkoch.me/writing/on-layout-choreography/

Snippet-only (corroborating):
- **React FlipMove code tour**: container height snaps when items are removed; a height-placeholder holds height until animations complete — the exact problem this pattern solves deliberately instead of by placeholder. https://app.unpkg.com/lumen5-react-flip-move@3.0.6/files/src/CODE_TOUR.md
- **Hikari notification dismissal grammar**: empty handover in two beats — the list keeps its last height while the last row fades (else the ghost is cropped), then the caption; reduced motion skips the hold and shows the caption at once. https://hikari.docs.celestia.world/design/notification-center.html
- **Hectal list reorder/filter**: empty status text, animate only viewport items in long lists, include the following section in the FLIP so the page glides. https://www.hectal.in/animation/topic/phase-10/lists-reorder-filter
- Library neighbours read for overlap: `15-flip-animation` (filter/sort glide, leavers fade in place, no container-height-to-empty contract) and `skeleton-reveal` (loading handover, fixed geometry).

⚠️ Honesty: Shiv's (@shiv.remastered) internals are not observable and are never claimed here. The beat timings below are synthesis from the references above, labelled as recommendations.

## Design tokens

| Token | Value |
|---|---|
| Item exit | 180–240ms ease-in, opacity 1→0, scale 0.97 or x-shift 12–24px, optional blur 4px |
| Height morph | 300–420ms `cubic-bezier(0.22,1,0.36,1)`, measured px from→to, starts ~40% into the exit |
| Empty enter | 240–320ms ease-out, opacity 0→1 + rise 8px→0, delayed until height ~70% settled |
| Total | ≤650ms boundary to settled |
| Empty taller than list | Same choreography, height grows (icon + CTA ~180–260px vs one ~56px row); never cap |
| Reverse (first add) | Empty out 150ms fade, height morph to row height, item in with rise/fade; if items stream in, morph only for the first |
| Undo mid-flight | Interrupt and retarget from current height — WAAPI/spring, never queue |
| Announcement | Pre-mounted `role="status"` polite ("No items left"); empty heading in DOM order where the list was |
| Focus | If the deleted item held focus, move it to the empty heading (`tabindex="-1"`) or the CTA — never drop to body |
| Reduced motion | Instant swap or 120ms cross-fade; no height animation, no rise; announcement identical |

## Build recipe

Task list with delete buttons, an empty state with CTA, and an add-back path. Height is measured for both states (the incoming state is measured off-layout with `position:absolute; visibility:hidden`), animated as explicit px under `overflow:hidden`, then released to `auto`. A generation counter makes undo/add mid-flight interrupt cleanly instead of queueing.

```html
<div class="wrap" id="wrap">
  <ul class="list" id="list" aria-label="Tasks">
    <li class="row"><span>Book the train</span>
      <button type="button" class="del">Delete</button></li>
    <li class="row"><span>Water the plants</span>
      <button type="button" class="del">Delete</button></li>
  </ul>
  <section class="empty" id="empty" hidden>
    <div class="empty-icon" aria-hidden="true">✓</div>
    <h3 id="emptyHeading" tabindex="-1">All clear</h3>
    <p>No tasks left. Enjoy the quiet, or start something new.</p>
    <button type="button" id="addFirst">Add a task</button>
  </section>
</div>
<p class="visually-hidden" role="status" id="status"></p>

<style>
  .wrap { overflow: hidden; max-width: 440px; font: 400 15px/1.5 system-ui, sans-serif; }
  .list { list-style: none; margin: 0; padding: 0; }
  .row {
    display: flex; justify-content: space-between; align-items: center;
    min-height: 56px; padding: 0 16px; border: 1px solid #e4e7ec;
    border-radius: 12px; margin-bottom: 8px; background: #fff;
  }
  .row .del { min-height: 44px; padding: 0 12px; cursor: pointer; }
  .empty {
    text-align: center; padding: 36px 24px; border: 1px dashed #c9d1dc;
    border-radius: 12px; color: #3f4756; /* muted, still 4.5:1 on white */
  }
  .empty-icon { font-size: 32px; line-height: 1; color: #98a2b3; }
  .empty h3 { margin: 12px 0 4px; color: #14181f; }
  .empty h3:focus { outline: 2px solid #2563eb; outline-offset: 4px; }
  .empty p { margin: 0 0 16px; }
  .empty button { min-height: 44px; padding: 0 18px; cursor: pointer; }
  .visually-hidden { position: absolute; width: 1px; height: 1px;
    overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  @media (prefers-reduced-motion: reduce) {
    /* JS swaps instantly; nothing to animate here */
  }
</style>

<script>
  const wrap = document.getElementById('wrap');
  const list = document.getElementById('list');
  const empty = document.getElementById('empty');
  const heading = document.getElementById('emptyHeading');
  const status = document.getElementById('status');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let generation = 0;          // bump to interrupt any in-flight handover
  let running = [];            // live WAAPI animations to cancel

  const EASE_OUT = 'cubic-bezier(0.22,1,0.36,1)';

  function cancelRunning() {
    generation++;
    running.forEach(a => a.cancel());
    running = [];
    wrap.style.height = '';
  }

  // Measure a hidden state's height without disturbing layout.
  function measure(el) {
    const wasHidden = el.hidden;
    el.hidden = false;
    const prev = el.getAttribute('style') || '';
    el.style.cssText = 'position:absolute;visibility:hidden;width:' +
      wrap.clientWidth + 'px;';
    const h = el.offsetHeight;
    el.setAttribute('style', prev);
    el.hidden = wasHidden;
    return h;
  }

  function morphHeight(from, to, gen, delay = 0) {
    wrap.style.height = from + 'px';
    const anim = wrap.animate(
      [{ height: from + 'px' }, { height: to + 'px' }],
      { duration: 360, delay, easing: EASE_OUT, fill: 'backwards' });
    running.push(anim);
    anim.finished.then(() => {
      if (gen === generation) wrap.style.height = ''; // release to auto
    }).catch(() => {});
    return anim;
  }

  function toEmpty(item, hadFocus) {
    const gen = ++generation;
    const startH = wrap.offsetHeight;
    const emptyH = measure(empty);           // may be taller than one row
    status.textContent = 'No items left';

    if (reduced.matches) {                    // instant swap, same announcement
      item.remove(); list.hidden = true; empty.hidden = false;
      if (hadFocus) heading.focus();
      return;
    }

    item.setAttribute('aria-hidden', 'true');
    item.inert = true;
    // Beat 1 — the last item exits, quick and accelerating.
    running.push(item.animate(
      [{ opacity: 1, transform: 'translateX(0) scale(1)' },
       { opacity: 0, transform: 'translateX(16px) scale(0.97)' }],
      { duration: 210, easing: 'ease-in', fill: 'forwards' }));
    // Beat 2 — height morph starts ~40% into the exit, overlapped.
    morphHeight(startH, emptyH, gen, 85);
    // Beat 3 — empty content enters at ~70% height settled.
    empty.hidden = false;
    running.push(empty.animate(
      [{ opacity: 0, transform: 'translateY(8px)' },
       { opacity: 1, transform: 'translateY(0)' }],
      { duration: 280, delay: 85 + 250, easing: 'ease-out', fill: 'backwards' }));

    setTimeout(() => {
      if (gen !== generation) return;         // interrupted (undo/add)
      item.remove();
      list.hidden = true;                     // no empty <ul> left announced
      if (hadFocus) heading.focus();          // never drop focus to body
    }, 220);
  }

  function removeItem(item) {
    const hadFocus = item.contains(document.activeElement);
    if (list.children.length === 1) { toEmpty(item, hadFocus); return; }
    // Non-last removal is flip-animation's job; minimal exit here.
    if (reduced.matches) { item.remove(); return; }
    item.animate([{ opacity: 1 }, { opacity: 0 }],
      { duration: 180, easing: 'ease-in', fill: 'forwards' })
      .finished.then(() => item.remove()).catch(() => {});
  }

  function addFirst(label) {
    cancelRunning();                          // interrupt any handover
    const gen = generation;
    const startH = wrap.offsetHeight;
    const li = document.createElement('li');
    li.className = 'row';
    li.innerHTML = '<span></span><button type="button" class="del">Delete</button>';
    li.querySelector('span').textContent = label;
    list.append(li);
    const listH = measure(list);
    status.textContent = 'Task added';

    if (reduced.matches) {
      empty.hidden = true; list.hidden = false;
      li.querySelector('.del').focus();
      return;
    }
    // Reverse beats — empty fades fast, height morphs, item rises in.
    empty.animate([{ opacity: 1 }, { opacity: 0 }],
      { duration: 150, easing: 'ease-in', fill: 'forwards' });
    list.hidden = false;
    morphHeight(startH, listH, gen, 60);
    li.animate(
      [{ opacity: 0, transform: 'translateY(8px)' },
       { opacity: 1, transform: 'translateY(0)' }],
      { duration: 260, delay: 240, easing: 'ease-out', fill: 'backwards' });
    setTimeout(() => {
      if (gen !== generation) return;
      empty.hidden = true;
      li.querySelector('.del').focus();       // CTA is gone; land somewhere real
    }, 160);
  }

  list.addEventListener('click', e => {
    const btn = e.target.closest('.del');
    if (btn) removeItem(btn.closest('.row'));
  });
  document.getElementById('addFirst').addEventListener('click', () =>
    addFirst('New task'));
</script>
```

Notes on the recipe: the exiting row is `aria-hidden` + `inert` so it can't be tabbed to or read while fading; the empty `<ul>` is hidden once empty so assistive tech doesn't announce a list with zero items; height is released to `auto` on finish so later resizes and font loading behave. If items stream in after the first (sync, bulk import), morph only for the first arrival and let the rest appear — repeated morphs read as bouncing.

## Mobile / touch

Same choreography, tighter budget — total ≤600ms so rapid clearing never lags behind the finger. If the last item was swipe-deleted, the exit direction matches the swipe vector and the height morph follows from wherever the row was released; don't restart the exit from rest. Subsequent deletes or an undo during the morph retarget from the current height rather than restarting. The empty CTA is a ≥44px target and sits where the thumb already is — centre of the vacated space, not pinned to the bottom of the screen.

## Accessibility

- **Announce the boundary.** A pre-mounted `role="status"` (polite) says "No items left" — and the reverse, "Task added" — because the visual handover alone tells a screen-reader user nothing. Polite, not assertive; emptying a list is information, not an alarm.
- **Focus never drops to body.** If the deleted row held focus (its Delete button usually does), move focus to the empty heading with `tabindex="-1"`, or straight to the CTA if that is the obvious next step. On the reverse, the CTA disappears, so focus lands on the new row's control. Never steal focus when it was elsewhere — only rescue it when the focused element is being removed.
- **Semantics swap with the visuals.** Exiting clone is `aria-hidden` + `inert`; the empty list element is hidden/removed so no zero-item list is announced; the empty heading sits in DOM order exactly where the list was, CTA reachable on the next Tab.
- **Reduced motion:** instant swap or a 120ms cross-fade — no height animation, no rise, no x-shift. The announcement and focus rescue are identical; only the motion is removed. (Hikari's grammar agrees — skip the hold, caption at once.)
- **Contrast:** empty-state text is usually muted; muted still means 4.5:1 for body text. The icon is decorative (`aria-hidden`) and never the only signal.

## Performance

One container height animation is the sanctioned layout cost — localised to a single box, ≤420ms, measured once per boundary crossing. Everything else is transform/opacity. Measure the incoming state once off-layout; never read layout inside the animation. Cancel and retarget on interrupt (undo, rapid add) instead of queueing a second morph. No `will-change` left behind, no animation for off-screen lists (check visibility before starting; swap instantly if hidden).

## Do / Don't

- ✅ Overlap the beats — height starts ~40% into the exit, empty content lands ~70% settled, total ≤650ms.
- ✅ Measure both heights; let the container grow when the empty state is taller than the last row.
- ✅ Rescue focus to the empty heading/CTA and announce via `role="status"` every crossing, both directions.
- ❌ Serial beats (exit, then collapse, then pop-in) or a hard snap to the empty message.
- ❌ Cap the morph at the old height and clip the empty state, or leave explicit px height set afterwards.
- ❌ Leave an empty `<ul>` announced as a list, drop focus to body, or run this for non-last removals.

## Combination notes

Micro layer, routed by `micro-interactions`. Router rule: *items move among survivors = `15-flip-animation` · loading arrives = `skeleton-reveal` · list becomes empty or stops being empty = `empty-state-transition`.* Composes naturally with `swipe-actions` (swipe exit vector feeds beat 1) and `toast` (Undo restores the last item and reverses the handover mid-flight — the toast persists, the morph interrupts). The empty CTA is the one craft detail here; don't also burst particles over an empty state.

## What changed from the reel claim

The reel shows the last item leaving and an empty state arriving smoothly instead of snapping. Research turned that into a contract: measured height as a first-class animated value, overlapped rather than serial beats, direction-agnostic growth when the empty state is taller than a row, an interruptible reverse for first-add and undo, and the focus-plus-announcement rules that make the boundary legible without sight. Shiv's internals are not observable; every number here comes from the cited references or is labelled synthesis.
