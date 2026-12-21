---
name: hold-to-confirm
description: "Build a hold-to-confirm destructive button whose craft detail is that the fill progress is itself the cancel affordance \u2014 press and hold fills in about 1000ms by default, release early drains in 180 to 260ms and nothing happens. Includes duration by stakes, immediate press feedback, keyboard hold parity, Undo after commit, and a mandatory non-hold alternative route such as a confirm dialog. Never use hold as the only path, never exceed about 2 seconds, and use typed confirmation for genuinely irreversible actions."
---

# Hold to Confirm

Primary action: a destructive button commits only after a sustained press, while a fill sweeps across it. **Craft detail: the progress is the cancel affordance.** The fill must answer the press immediately (first ~100ms), show exactly how much intent remains, and teach the escape in the same gesture — let go and it drains back, nothing happens. A reflex tap or misplaced click lifts before the threshold, so it cannot commit. That replaces the habituated "Are you sure?" dialog (press, press, gone) with continued intent.

This is a component-level micro-interaction. The `micro-interactions` router decides when this layer applies; this skill is the recipe. The guard is duration, not a second tap target — but duration alone excludes people who cannot sustain a press, so the non-hold alternative in Accessibility is part of the component, not an optional extra.

## When to use

- Destructive actions with Undo available — delete item, remove card, archive, clear list.
- Serious but recoverable or scoped destruction — delete workspace, revoke access — at the long end of the duration band.
- Places where a confirm dialog has become muscle memory and no longer protects anyone.
- Mobile destructive actions, where a dialog adds a second fat-finger target and a hold does not.

## When NOT to use

- Genuinely irreversible, high-blast-radius actions (delete account, purge backups) — use typed confirmation (type the name) instead; a longer hold is not stronger proof.
- Everyday, reversible, or frequent actions — a plain button plus Undo is faster and kinder.
- As the only route to the action. Hold-only excludes motor impairments, switch devices, tremor, and voice control. No alternative, no ship.
- Durations under ~500ms (indistinguishable from a slow click) or over ~2s (reads as broken; users release and retry harder).

## Reference examples (researched 2026-12-14)

Opened in full:
- **vocab.design — Hold to confirm**: under 0.5s reads as a slow click, over 1.5s reads broken, 600ms–1s usual; fill slightly ahead of real time at the start; genuinely irreversible still wants typed confirmation; label must say "Hold to delete" for discoverability. https://vocab.design/hold-to-confirm

Snippet-only (corroborating, not opened):
- **Design Lounge — Hold and slide to confirm**: 1600ms workspace delete / 1000ms remove card / 900ms round icon ring; fill scaleX = elapsed/duration; drain in 260ms on release; "Keep holding" label plus tabular countdown; pointer capture; Space/Enter hold parity with click suppressed; Undo plus polite live region after commit. https://www.designlounge.live/p/button-hold-to-confirm
- **shadcn.io — Long Press Button**: default 1000ms; 0.6s easy-undo, 1.5–2s cannot-undo; fill is the label colour at ~20% so the label stays readable; aria description "Press and hold to confirm"; reduced motion fades the fill in instead of sweeping; onConfirm fires once, click never confirms. https://www.shadcn.io/button/solid/long-press-button
- **WebberUI — Hold to Confirm**: default 1.2s; early-release rollback 180ms ease-out; 8px leave tolerance; optional instant keyboard confirm; pair with a 5s Undo snackbar. https://webberui.com/docs/hold-to-confirm
- **TFE — HoldToConfirm (Svelte)**: ring/bar/glow variants; duration clamped 200–10000ms; pointer capture; one reduced-motion school collapses to single-press confirm with dialog fallback. https://tfe-svelte-templates.vercel.app/holdtoconfirm

⚠️ Honesty: Shiv's (@shiv.remastered) demo internals are not observable and are never claimed here. All numbers come from the public equivalents above, labelled opened vs snippet; build values are recommendations, and anything marked synthesis is this skill's own addition.

## Design tokens

| Token | Value |
|---|---|
| Duration by stakes | ~600ms reversible (archive) / 900–1200ms destructive with Undo, default 1000ms / 1500–1600ms serious (delete workspace) / beyond that typed confirmation, never a longer hold |
| Fill | Left-to-right `scaleX` 0→1, `transform-origin: left`, linear in time (it is a timer — easing lies about remaining time) with a ~5–8% head-start in the first 100ms so the press feels answered |
| Fill colour | Destructive at 20–35% over the resting surface, or a darker shade of a red button; label contrast checked at full fill, not just at rest |
| Press feedback | `scale(0.985)`; label swaps to "Keep holding…" with optional countdown in `tabular-nums`, updated at most ~10Hz to avoid jitter |
| Drain (cancel) | 180–260ms ease-out back to 0 — faster than the fill, the usual micro-layer asymmetry; label restores |
| Cancel honesty | Release after >50% shows a brief "Cancelled — nothing deleted" state or live-region note |
| Commit | Fires once at 100%; fill stays full until release; button morphs to a done state (check / "Deleted"); Undo toast persists ≥5s (see `toast`) |
| Leave tolerance | ~8px drift on touch before cancelling (finger wobble) |
| Target | ≥48px height; label always says "Hold to …", never just "Delete" |
| Variants | Bar fill for wide buttons, ring `stroke-dashoffset` for round icon buttons (48–56px), rising fill for tall cards — one variant per product |
| Alternative route | A visible non-hold path to the same action, always present (see Accessibility) |

## Build recipe

Self-contained: hold button, mandatory dialog alternative, Undo line, live region. The fill is driven by `requestAnimationFrame` against elapsed time so the head-start and drain stay honest; click never confirms.

```html
<div class="hold-demo">
  <button id="holdBtn" class="hold-btn" type="button"
          aria-describedby="holdHint">
    <span class="hold-fill" aria-hidden="true"></span>
    <span class="hold-label">Hold to delete workspace</span>
  </button>
  <button id="altBtn" class="alt-btn" type="button">Delete…</button>
  <p id="holdHint" class="hint">Press and hold for 1 second to confirm. Release to cancel.</p>
  <p id="undoRow" class="undo" hidden>Workspace deleted.
    <button id="undoBtn" type="button">Undo</button></p>
  <p id="live" class="sr-only" aria-live="polite"></p>
</div>

<dialog id="confirmDialog" aria-labelledby="dialogTitle">
  <h2 id="dialogTitle">Delete workspace?</h2>
  <p>This deletes the workspace and its contents.</p>
  <button id="dialogCancel" type="button">Cancel</button>
  <button id="dialogConfirm" type="button">Delete workspace</button>
</dialog>

<style>
  .hold-demo { font: 400 15px/1.45 system-ui, sans-serif; display: flex;
    flex-wrap: wrap; gap: 12px; align-items: center; }
  .hold-btn {
    position: relative; overflow: hidden; isolation: isolate;
    min-height: 48px; padding: 12px 20px; border-radius: 10px;
    border: 1px solid #b91c1c; background: #fff5f5; color: #991b1b;
    font: inherit; font-weight: 600; cursor: pointer;
    touch-action: none; user-select: none; -webkit-user-select: none;
    -webkit-touch-callout: none;
    transition: transform 120ms ease-out;
  }
  .hold-btn:active, .hold-btn.holding { transform: scale(0.985); }
  .hold-btn:focus-visible, .alt-btn:focus-visible {
    outline: 3px solid #2563eb; outline-offset: 2px; }
  .hold-fill {
    position: absolute; inset: 0; z-index: -1;
    background: rgb(185 28 28 / 0.28); /* label stays readable at full fill */
    transform: scaleX(0); transform-origin: left center;
  }
  .hold-btn.draining .hold-fill {
    transition: transform 220ms ease-out; } /* drain faster than fill */
  .hold-label { font-variant-numeric: tabular-nums; }
  .alt-btn { min-height: 48px; padding: 12px 16px; border-radius: 10px;
    border: 1px solid #d4d4d8; background: #fff; font: inherit; cursor: pointer; }
  .hint { flex-basis: 100%; margin: 0; color: #52525b; font-size: 13px; }
  .undo { flex-basis: 100%; margin: 0; }
  .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden;
    clip-path: inset(50%); white-space: nowrap; }
  @media (prefers-reduced-motion: reduce) {
    .hold-btn { transition: none; }
    .hold-btn:active, .hold-btn.holding { transform: none; }
    /* Fill fades in as an opacity ramp instead of sweeping (JS adds .rm). */
    .hold-btn.rm .hold-fill { transform: scaleX(1); opacity: 0; }
    .hold-btn.rm.draining .hold-fill { transition: opacity 150ms linear; }
  }
</style>

<script>
  const DURATION = 1000;      // ms; 600 reversible, 1500-1600 serious
  const HEAD_START = 0.06;    // ~6% of fill in the first moments
  const btn = document.getElementById('holdBtn');
  const fill = btn.querySelector('.hold-fill');
  const label = btn.querySelector('.hold-label');
  const live = document.getElementById('live');
  const undoRow = document.getElementById('undoRow');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) btn.classList.add('rm');

  let raf = 0, startAt = 0, holding = false, committed = false;
  let startX = 0, startY = 0, lastAnnounce = 0;

  function render(progress) {
    if (reduced) fill.style.opacity = String(progress);
    else fill.style.transform = 'scaleX(' + progress + ')';
  }
  function tick(now) {
    const elapsed = now - startAt;
    const raw = Math.min(elapsed / DURATION, 1);
    // Head-start so the press feels answered, then linear (it is a timer).
    const progress = Math.min(HEAD_START + raw * (1 - HEAD_START), 1);
    render(progress);
    if (now - lastAnnounce > 100) { // countdown at most ~10Hz
      lastAnnounce = now;
      const left = Math.max(DURATION - elapsed, 0);
      label.textContent = 'Keep holding… ' + (left / 1000).toFixed(1) + 's';
    }
    if (raw >= 1) { commit(); return; }
    raf = requestAnimationFrame(tick);
  }
  function start(x, y) {
    if (holding || committed) return;
    holding = true; startX = x; startY = y;
    btn.classList.remove('draining');
    btn.classList.add('holding');
    startAt = performance.now(); lastAnnounce = 0;
    render(HEAD_START); // immediate answer, first ~100ms
    raf = requestAnimationFrame(tick);
  }
  function cancel(reason) {
    if (!holding || committed) return;
    const wasPastHalf = performance.now() - startAt > DURATION / 2;
    holding = false;
    cancelAnimationFrame(raf);
    btn.classList.remove('holding');
    btn.classList.add('draining');
    render(0); // drains in 220ms ease-out via .draining
    label.textContent = 'Hold to delete workspace';
    if (wasPastHalf) live.textContent = 'Cancelled — nothing deleted.';
  }
  function commit() {
    if (committed) return; // fire once, never twice
    committed = true; holding = false;
    cancelAnimationFrame(raf);
    render(1); // fill stays full until release
    btn.classList.remove('holding');
    label.textContent = 'Deleted';
    btn.disabled = true;
    undoRow.hidden = false; // in production, the toast skill with Undo >= 5s
    live.textContent = 'Workspace deleted. Undo available.';
    if (navigator.vibrate) navigator.vibrate(10); // synthesis haptic tick
  }

  btn.addEventListener('pointerdown', e => {
    if (e.button !== undefined && e.button !== 0) return;
    btn.setPointerCapture(e.pointerId);
    start(e.clientX, e.clientY);
  });
  btn.addEventListener('pointermove', e => {
    if (!holding) return;
    const drift = Math.hypot(e.clientX - startX, e.clientY - startY);
    if (drift > 24) cancel('drift'); // ~8px wobble forgiven, drag-away cancels
  });
  btn.addEventListener('pointerup', () => cancel('release'));
  btn.addEventListener('pointercancel', () => cancel('cancel'));
  btn.addEventListener('contextmenu', e => e.preventDefault());
  btn.addEventListener('click', e => e.preventDefault()); // click never confirms
  btn.addEventListener('blur', () => cancel('blur'));

  // Keyboard hold parity for those who can hold; dialog covers those who cannot.
  btn.addEventListener('keydown', e => {
    if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
      e.preventDefault(); start(0, 0);
    }
  });
  btn.addEventListener('keyup', e => {
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); cancel('keyup'); }
  });

  // Mandatory non-hold alternative — same action, standard dialog.
  const dialog = document.getElementById('confirmDialog');
  document.getElementById('altBtn').addEventListener('click', () => dialog.showModal());
  document.getElementById('dialogCancel').addEventListener('click', () => dialog.close());
  document.getElementById('dialogConfirm').addEventListener('click', () => {
    dialog.close(); commit();
  });
  document.getElementById('undoBtn').addEventListener('click', () => {
    committed = false; btn.disabled = false; undoRow.hidden = true;
    btn.classList.add('draining'); render(0);
    label.textContent = 'Hold to delete workspace';
    live.textContent = 'Deletion undone.';
  });
</script>
```

Ring variant for round icon buttons: same timing state machine, fill becomes an SVG circle whose `stroke-dashoffset` goes from full circumference to 0 over the duration (900ms in the snippet reference), drain reverses it in ~220ms. Rising-fill variant for tall cards: `scaleY` with `transform-origin: bottom`. Pick one variant per product.

## Mobile / touch

- Pointer Events plus `setPointerCapture`, so the hold survives small finger movement and release is always observed.
- `touch-action: none` on the button only — otherwise scroll steals the hold mid-way. A scroll takeover must cancel, never commit.
- Suppress the long-press callout and selection during the hold (`-webkit-touch-callout: none`, `user-select: none`, prevent `contextmenu`).
- Forgive ~8px of finger wobble; cancel on a clear drag-away (recipe uses 24px as the hard cancel, synthesis).
- Target at least 48px tall. Hold beats a dialog on mobile: no second tap target to fat-finger.
- Optional haptic tick at commit (`navigator.vibrate(10)`, synthesis) — guard behind the user gesture, never vibrate during the hold.

## Accessibility

- **Mandatory non-hold alternative.** Hold-only excludes motor impairments, switch devices, tremor, and voice control — none can sustain a press reliably. Ship a visible secondary route to the same action: a plain "Delete…" button or overflow-menu item opening a standard confirm dialog (as in the recipe), with the hold as the fast path. Never ship hold as the only way.
- Keyboard parity for those who can hold: holding Space/Enter fills identically, key repeat ignored, keyup cancels, the synthetic click is suppressed. The dialog alternative covers those who cannot hold a key either.
- Name and description carry the contract: label "Hold to delete workspace", `aria-describedby` "Press and hold for 1 second to confirm. Release to cancel." The fill is `aria-hidden` decoration; commit and late cancel are announced through a polite live region.
- Reduced motion (`prefers-reduced-motion: reduce`): the fill fades or steps instead of sweeping — the recipe ramps fill opacity over the duration and removes the press scale; a percentage/countdown text is an acceptable substitute. The duration guard itself is not motion and may stay, no tremor or shake near completion, and the dialog alternative must remain regardless.
- Timing: nothing expires and the user controls the pace, so there is no WCAG 2.2.1 time-limit problem; WCAG 2.5.x pointer-gesture guidance is what demands the alternative path.

## Performance

Trivial by design: one transform or opacity animation, `requestAnimationFrame` or a CSS transition on `scaleX`, no layout reads in the tick. Guard double-fire with a committed flag, cancel the rAF on release/unmount, and clean up listeners when the component unmounts. No `will-change` left on at rest.

## Do / Don't

- ✅ Label says "Hold to …", fill answers within ~100ms, drain is faster than fill.
- ✅ Duration matched to stakes, Undo after commit, dialog alternative always visible.
- ✅ Early release past halfway says plainly that nothing happened.
- ❌ Hold as the only path, or a hidden alternative nobody can find.
- ❌ Eased fill that lies about remaining time; label unreadable at full fill.
- ❌ Over ~2s holds, click-to-confirm fallback on the same button, double-fire on release after commit.

## Combination notes

Micro layer, routed by `micro-interactions`: many micro-interactions may live on one page, but one craft detail per component — the hold button gets the fill-as-cancel detail, not also a shake, beam, or particle burst. Natural pairings: `toast` for the persistent Undo after commit, `error-shake` only for unrelated validation feedback (never as the destructive guard), `success-check` for the in-place done morph if the button stays on screen. Router logic: reflex-proof destructive action = hold-to-confirm plus Undo; genuinely irreversible = typed confirmation; everyday action = plain button.

## What changed from the reel claim / synthesis labels

The reel item names the gesture (hold, fill, delete). Research added the calibration that makes it safe: duration bands by stakes with a typed-confirmation ceiling, the head-start so the press feels answered, linear-as-a-timer fill, faster drain than fill, honest cancel messaging, and — the biggest change — the mandatory non-hold alternative, without which the pattern is an exclusion. Synthesis (this skill, not from references): the haptic tick at commit, the 24px hard drag-away cancel behind the ~8px wobble tolerance, and the exact recipe structure pairing the hold button with a native `<dialog>` alternative.
