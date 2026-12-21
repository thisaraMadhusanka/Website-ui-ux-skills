---
name: toast
description: "Build toast notifications (\"Changes saved\") whose craft detail is asymmetric timing \u2014 enter slow and decelerating (350\u2013400ms, readable arrival), exit quick and accelerating (180\u2013220ms, gets out of the way), never equal. Includes stack cap 3 with depth scaling, swipe-to-dismiss with velocity threshold and wrong-direction friction, pause on hover/focus/blur/hidden-tab with remaining-time resume, and the live-region contract (role=status for confirmations, role=alert for errors only, never steal focus). Action/error toasts persist \u2014 a timed Undo is a WCAG 2.2.1 time limit."
---

# Toast

Primary motion: a notification slides in from its anchored edge, rests, leaves. **Craft detail: asymmetric timing — it leaves faster than it arrives.** An entering toast is new information and earns a readable beat; an exiting toast is already dismissed in the user's head, so every extra frame is waiting. Symmetric in/out timing (same duration, same easing, reversed — the AI default) is exactly what reads as uncrafted.

The asymmetry is threefold, not just duration:
1. **Duration** — exit ≈ 0.5–0.8× enter (Material's canonical pairing: 400ms in / 200ms out).
2. **Easing direction flips** — enter decelerates (ease-out), exit accelerates (ease-in).
3. **Distance/opacity share** — enter travels the full offset; exit travels less and leans on opacity, toward the same edge it entered from.

With springs: enter may overshoot slightly; exit must not bounce (stiffer, damping ratio ≥ 1) — bounce on exit pulls attention back to the leaving element.

This is a component-level micro-interaction from the high-craft pack: the toast system is the deliverable, asymmetric timing is its one craft detail (stack depth and swipe friction are supporting physics). The `micro-interactions` router skill decides when this layer applies; this skill is the recipe. Don't rebuild Sonner wholesale — imperative API + stack + swipe + pause + live region is the buildable core.

## When to use

- Confirming a completed action ("Changes saved", "Link copied") without blocking or stealing focus.
- Low-priority, safe-to-miss feedback with at most one action (Undo, Retry).
- Background events the user should know about but need not act on now.

## When NOT to use

- Anything harmful to miss — that's a banner or dialog, not a toast.
- Errors that need action, presented as auto-dismissing toasts. An unseen error becomes a bug report; errors persist or near-persist.
- Timed Undo/action toasts on a short timer (WCAG 2.2.1). With an action: persist, or give the long end (10s).
- More than 3 visible at once, covering nav/FAB/primary actions, or severity carried by colour alone.

## Reference examples (researched 2026-12-12)

Opened in full:
- **Emil Kowalski — Building a toast component** (Sonner essay): transitions not keyframes, `translateY(100%)→0` 400ms, stack scale `1 − 0.05·index`, swipe velocity > 0.11, 4s auto-dismiss paused on hover + hidden tab. https://emilkowal.ski/ui/building-a-toast-component
- **Radix Primitives — Toast**: duration 5000ms, swipeThreshold 50px, pauses on hover/focus/blur, F8 hotkey, `altText` required on Action. https://www.radix-ui.com/primitives/docs/components/toast
- **Material Design 3 — Snackbar**: one at a time, bottom, 4–10s without action, indefinite with action. https://m3.material.io/components/snackbar/guidelines
- **Ant Design — Notification**: 4.5s, topRight, 24px offsets, pauseOnHover, stack threshold 3, role alert/status. https://ant.design/components/notification/
- **IBM Carbon — Notification accessibility**: toasts don't receive focus; alertdialog when action is required. https://www.carbondesignsystem.com/building-blocks/core/components/notification/accessibility
- **Flutter Pro Design — exits faster than entrances**: Material 400ms decelerate in / 200ms accelerate out; exit spring no bounce. https://flutterpro.design/details/enter-slow-exit-fast

Snippet-only (corroborating): Sonner constants (4000ms, 3 visible, gap 14px, width 356px, swipe 45px or velocity > 0.11px/ms, wrong-direction damping `delta / (1.5 + |delta| / 20)`), duration-by-length formula `min(10000, max(4000, 3000 + 50 × chars))`, accessible-toast live-region guides.

⚠️ Honesty: Charles Liu's demo internals are not observable; all numbers are from the references above, build values labelled as recommendations.

## Design tokens

| Token | Value |
|---|---|
| Enter | 350–400ms, ease-out `cubic-bezier(0.16,1,0.3,1)` or plain `ease`, from `translateY(calc(100% + 16px))` (bottom-anchored; mirror for top) + opacity 0, optional scale 0.96→1 |
| Exit | 180–220ms (≈0.5× enter, **never ≥ enter**), ease-in `cubic-bezier(0.4,0,1,1)`, to `translateY(60–100%)` toward entry edge + opacity 0, then unmount |
| Ratio rule | Shorten enter to 300ms → exit drops to ~150–180ms. Never equal |
| Auto-dismiss | 4000ms default; scale by length, cap 10000ms; action/error = persist |
| Pause | Hover, focus-within, window blur, hidden tab; resume from **remaining** time |
| Position | One of 6 slots (top/bottom × left/centre/right), default bottom-right; offset 24px desktop / 16px mobile; one corner per product, consistent |
| Width | ~356–384px desktop; near-full-width mobile |
| Stack | Max 3 visible; gap 14px; behind-scale `1 − 0.05·index`; hover/focus expands. Or Material school: queue one at a time |
| Swipe | ≥45–50px **or** velocity > 0.11px/ms; direction = entry edge; 1:1 tracking, pointer capture |
| Swipe friction | Wrong-direction damped: `delta / (1.5 + \|delta\| / 20)` |
| Announcement | `role="status"` polite for confirmations; `role="alert"` assertive errors only; live region pre-mounted; no focus steal |
| Reduced motion | No travel; fade ≤150ms in / ≤100ms out or instant. Auto-dismiss timing unchanged |

## Build recipe

Imperative `toast()` API, bottom-right stack, swipe down to dismiss. Transitions (not keyframes) throughout so arrivals mid-animation retarget instead of jumping.

```html
<div id="toasts" aria-live="polite" aria-atomic="false"></div>
<button id="saveBtn" type="button">Save changes</button>

<style>
  #toasts {
    position: fixed; right: 24px; bottom: 24px; z-index: 999;
    display: flex; flex-direction: column; gap: 14px; align-items: flex-end;
    font: 400 14px/1.45 system-ui, sans-serif;
  }
  .toast {
    width: min(356px, calc(100vw - 32px));
    padding: 14px 16px; border-radius: 12px;
    background: #18181b; color: #fafafa;
    box-shadow: 0 12px 32px rgb(0 0 0 / 0.25);
    display: flex; gap: 12px; align-items: baseline;
    opacity: 0;
    transform: translateY(calc(100% + 16px)) scale(0.96);
    transition: transform 400ms cubic-bezier(0.16,1,0.3,1),
                opacity 400ms cubic-bezier(0.16,1,0.3,1);
    touch-action: none; user-select: none;
  }
  .toast.in { opacity: 1; transform: translateY(0) scale(1); }
  .toast.out {
    opacity: 0; transform: translateY(70%) scale(0.98);
    transition-duration: 200ms;                       /* exit ≈ 0.5× enter */
    transition-timing-function: cubic-bezier(0.4,0,1,1); /* and accelerates */
  }
  .toast .action { margin-left: auto; background: none; border: 0; color: #93c5fd; cursor: pointer; font: inherit; }
  @media (max-width: 600px) {
    #toasts { right: 16px; left: 16px; bottom: 16px; align-items: stretch; }
    .toast { width: auto; }
  }
  @media (prefers-reduced-motion: reduce) {
    .toast { transform: none; transition: opacity 150ms linear; }
    .toast.out { transform: none; transition-duration: 100ms; }
  }
</style>

<script>
  const region = document.getElementById('toasts'); // pre-mounted live region
  const MAX_VISIBLE = 3;

  function toast(message, { actionLabel, onAction, persist = false } = {}) {
    // Cap the stack: dismiss the oldest beyond the limit.
    const live = region.querySelectorAll('.toast:not(.out)');
    if (live.length >= MAX_VISIBLE) dismiss(live[0]);

    const el = document.createElement('div');
    el.className = 'toast';
    el.setAttribute('role', 'status'); // confirmations polite; errors use 'alert'
    const text = document.createElement('span');
    text.textContent = message;
    el.append(text);
    if (actionLabel) {
      const btn = document.createElement('button');
      btn.className = 'action'; btn.type = 'button'; btn.textContent = actionLabel;
      btn.addEventListener('click', () => { onAction?.(); dismiss(el); });
      el.append(btn);
    }
    region.append(el);
    requestAnimationFrame(() => el.classList.add('in'));

    // Auto-dismiss with pause/resume from remaining time.
    let remaining = Math.min(10000, Math.max(4000, 3000 + 50 * message.length));
    let timer = null, startedAt = 0;
    const arm = () => {
      if (persist || actionLabel) return; // action toasts don't run a short timer
      startedAt = performance.now();
      timer = setTimeout(() => dismiss(el), remaining);
    };
    const pause = () => {
      if (!timer) return;
      clearTimeout(timer); timer = null;
      remaining -= performance.now() - startedAt;
    };
    el.addEventListener('pointerenter', pause);
    el.addEventListener('pointerleave', arm);
    el.addEventListener('focusin', pause);
    el.addEventListener('focusout', arm);
    document.addEventListener('visibilitychange', () =>
      document.hidden ? pause() : arm());
    arm();

    // Swipe down to dismiss: distance OR velocity; friction the wrong way.
    let startY = 0, startT = 0, dragging = false;
    el.addEventListener('pointerdown', e => {
      if (e.target.closest('button')) return;
      dragging = true; startY = e.clientY; startT = performance.now();
      el.setPointerCapture(e.pointerId);
      el.style.transition = 'none'; pause();
    });
    el.addEventListener('pointermove', e => {
      if (!dragging) return;
      const d = e.clientY - startY;
      const damped = d >= 0 ? d : d / (1.5 + Math.abs(d) / 20);
      el.style.transform = `translateY(${damped}px)`;
      el.style.opacity = String(1 - Math.min(Math.abs(damped) / 160, 0.6));
    });
    el.addEventListener('pointerup', e => {
      if (!dragging) return;
      dragging = false;
      const d = e.clientY - startY;
      const velocity = d / Math.max(performance.now() - startT, 1);
      el.style.transition = ''; el.style.transform = ''; el.style.opacity = '';
      if (d >= 45 || velocity > 0.11) dismiss(el);
      else arm(); // below threshold: transitions back to rest
    });
    return el;
  }

  function dismiss(el) {
    if (!el || el.classList.contains('out')) return;
    el.classList.remove('in');
    el.classList.add('out');
    setTimeout(() => el.remove(), 210); // unmount after the fast exit
  }

  document.getElementById('saveBtn').addEventListener('click', () =>
    toast('Changes saved', { actionLabel: 'Undo', onAction: () => {} }));
</script>
```

Stack depth variant (Sonner school): collapsed behind-toasts offset `gap × index` toward the edge and scale `1 − 0.05·index`, expanding to real heights on hover/focus, with a `::after` bridge so hover doesn't drop in the gaps. Material school alternative: queue one at a time, first contracts before the second rises. Either way cap visible at 3 and merge/replace duplicates.

## Mobile / touch

Near-full-width, 16px offsets, above bottom nav / safe-area inset, never over primary touch targets. No hover on touch: swipe is the primary manual exit, tap expands the stack, and pause-on-hover doesn't protect touch users — action toasts on coarse pointers must not run a short timer. Swipe is an enhancement, never the only dismissal path (close button, Esc on focus, auto-dismiss coexist).

## Accessibility

- **Never steal focus.** Announce via live region; focus stays where the user is (WCAG 4.1.3).
- `role="status"` (polite) for "Changes saved"; `role="alert"` (assertive) for errors/urgent only. Ant's alert-by-default is arguably too assertive for confirmations.
- Live region **pre-exists** empty in the DOM before the first message, or the first announcement is often missed; `aria-atomic="false"` so only the new toast reads. Don't double-announce with a separate announcer.
- Keyboard path: hotkey to the region (Radix F8, Sonner Alt+T), Tab through action/close, Esc dismisses the focused toast, focus returns. Radix requires `altText` on Action — an alternative route, since the toast may vanish before a screen-reader user reaches it.
- Timing (WCAG 2.2.1): pause on hover/focus is the accommodation; action toasts persist. Pair auto-dismissing confirmations with inline feedback near the trigger (button label flips to "Saved").
- Severity never by colour alone — icon + text; 4.5:1 message contrast in every variant.
- Reduced motion: remove travel, keep ≤150/100ms fades or instant; announcement and timing unchanged. Swipe tracking may remain (user-driven), throw-out shortens.

## Performance

Animate `transform`/`opacity` only (stack height expansion is the one sanctioned exception, ≤3 small elements; measure on mount, not per frame). Transitions over keyframes for retargetability. Cap mounted toasts — queue extras unmounted. One timer per toast, cleared on unmount; shared `visibilitychange` listener in production. Swipe writes a transform per move with cached start point — no layout reads in the move handler. No permanent `will-change` on the stack.

## Do / Don't

- ✅ Enter 350–400ms decelerating, exit 180–220ms accelerating, ratio always visible.
- ✅ Pause on hover *and* focus-within, blur, hidden tab; resume remaining time.
- ✅ Cap 3, one corner per product, duplicates merged.
- ❌ Symmetric timing, bouncing exit, or exit toward a different edge than entry.
- ❌ Auto-dismissing Undo/errors; focus theft; assertive role on confirmations.
- ❌ Keyframed entrances that jump when a second toast arrives mid-animation.

## Combination notes

Micro layer, routed by `micro-interactions`. Asymmetric timing generalises — dropdown-morph's exit uses the same ratio — but keep the generic rule in the router and the full system here. Toast confirms what other micro details start: shimmer-text while working → toast on done; success-check for the in-place moment → toast for the record. One craft detail per component: don't also give the toast a beam, tilt, or particle burst.

## What changed from the reel claim

The reel names one detail ("leaves faster than it arrives"). Research showed the asymmetry is threefold (duration, easing direction, distance/opacity share) with a canonical 400/200 pairing, and that the detail only exists inside a working system — stacking re-flow at enter-speed, swipe velocity + wrong-direction friction, pause/resume timers, unmount timing, and the live-region contract. The skill ships that system, scoped: it does not absorb generic exit-faster guidance for all components (that belongs to the router).
