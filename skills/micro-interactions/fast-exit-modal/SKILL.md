---
name: fast-exit-modal
description: Build modals, drawers, popovers and tooltips with asymmetric enter/exit timing — enter brings new information so it is longer and decelerates (modal 280ms ease-out, scale .96→1 + translateY 12px→0, backdrop fades first), exit is a decision already made so it is ~25% faster, accelerates away, travels less, disables interaction immediately and returns focus to the trigger (modal 200ms). Native <dialog> + WAAPI, exit animation runs before close(), interruptible in both directions, Esc/backdrop/close all share one exit path. Use as the default timing system for overlays; never animate command palettes or other high-frequency keyboard surfaces, never scale from 0, never make exit slower than enter.
---

# Fast-Exit Modal — enter like it matters, leave like it's decided

The rule is one sentence: **entering brings new information, exiting confirms a decision
already made — so exit is faster.** A modal that glides in over 280ms and then takes the
same 280ms to leave feels like the interface is arguing with the user after they have
already clicked Close, pressed Esc, or tapped the backdrop. They are done; get out of
the way. Enter decelerates into place (ease-out, the eye follows it in and reads it),
exit accelerates away (ease-in, flat tail, less travel) and is roughly **75% of the
enter duration** — a ratio around 1.4:1, never more than ~1.5:1, or the exit reads as a
glitch rather than a departure.

The secondary craft details are what make it feel engineered rather than merely timed:
the backdrop fades in *before* the panel settles, interaction is disabled the instant
exit starts (no double-submit on a fading button), focus returns to the exact trigger
that opened it, and the whole thing is **interruptible** — closing mid-enter reverses
from the current frame instead of snapping to the end state first, and re-opening
mid-exit catches the panel on its way out. A plain symmetric `transition: all .3s` on a
div is what AI gives by default; asymmetric timing on a native `<dialog>` with one
shared exit path is the ask.

This is a component-level micro-interaction, routed by the `micro-interactions` skill —
but it is also a *timing system*: once adopted, every overlay on the site (modal,
drawer, popover, tooltip, toast) takes its enter/exit pair from the same table below.

## When to use

- **Every modal/dialog by default** — confirm dialogs, forms in a dialog, image
  lightboxes, settings sheets. This is the recommended default, not a special effect:
  if a dialog animates at all, it animates asymmetrically.
- Drawers and side sheets (nav drawer, cart drawer, filter panel): same asymmetry,
  slightly longer durations because the travel distance is larger.
- Popovers, menus and tooltips: same ratio at smaller absolute values, so the whole
  overlay family feels like one system (see the token table).
- Destructive confirms especially: the user has decided, often with relief — a slow,
  lingering exit after "Delete" feels like the app is second-guessing them.
- Anywhere a symmetric fade/scale currently makes closing feel sluggish or "sticky"
  even though opening feels fine. That stickiness is almost always the exit.

## When NOT to use

- **Command palettes and high-frequency keyboard surfaces** (⌘K palette, quick-switcher,
  autocomplete listbox, find bar): **no animation at all**, enter or exit. These open
  dozens of times a day, often mid-keystroke; any duration is pure latency. Frequency
  kills animation — the more often a surface opens, the less it may move.
- Toasts as the *subject* of this skill: toasts already have their own asymmetric
  contract (enter ~400ms, exit ~200ms, auto-dismiss timing, stacking) in the toast
  skill. Borrow the ratio from the table, don't rebuild toasts here.
- Page transitions, route changes, hero entrances: different budget, different skill.
  This system is for overlays that sit above a page that stays put.
- A modal whose *content* must animate in sequence (multi-step wizard step change,
  success checkmark draw): the shell still uses fast-exit timing, but the inner
  choreography is its own component's job — and never stagger modal children in on
  enter; the budget is spent on the panel arriving (see Tokens).
- As a reason to add a modal at all. If the task fits inline or in a popover, the
  fastest exit is the dialog that never opened.

## Reference examples

Honesty labels: this skill comes from Charles Liu reel `1252324413985023`, item 5
("enters quick/smooth, closes even faster, recommended default"). The reel's internals —
durations, easings, implementation — were not observable and are **never claimed
below**. Every parameter is synthesis from the public sources that could be checked,
marked [S] where it is this skill's own call.

- ui-craft / SmoothUI motion docs (ui-craft.smoothui.dev/docs/motion) — **opened and
  read**. Source of the headline rule: exit ≈ 75% of enter duration, a shared token
  scale for overlays, and a total motion budget per interaction. The 280/200ms modal
  pair below is that rule applied to a medium token [S].
- Material 3 dialog timing, 400ms enter / 200ms exit — **snippet-level only** (via a
  transitions-timing skill summary). That pair is for mobile/full-screen dialogs where
  travel is large; it confirms the direction (exit much faster) but 400ms is too slow
  for a desktop web modal, so the recipe scales it down [S].
- Two further snippet-level corroborations: a motion guide at 250/180ms ("exits
  20–30% faster") and a design codex at 300/200–250ms. All sources agree on the shape —
  enter 240–300ms on web, exit roughly three-quarters of it — and none is copied
  exactly.
- Native `<dialog>`, `showModal()`, `::backdrop`, the `cancel` event and WAAPI
  (`element.animate`) are platform APIs, used here as documented; the interruptible
  reverse-from-current-frame wiring is this skill's synthesis [S].

## Design tokens

The system in one table. Enter always decelerates, exit always accelerates or runs
flat; exit is ~70–80% of enter; travel on exit is less than travel on enter (except
drawers, which must physically leave the edge — there, speed does the work instead).

| Surface | Enter | Exit | Enter travel | Exit travel | Notes |
|---|---|---|---|---|---|
| **Modal / dialog** | **280ms** | **200ms** | scale .96→1, translateY 12px→0 | scale 1→.98, translateY 0→6px | The default pair. Range 240–300 / 180–220 |
| Drawer / side sheet | 300ms | 220ms | translateX ±32px→0 + fade (or full slide from edge) | reverse, full distance | Larger travel earns +20ms each way |
| Popover / menu | 180ms | 140ms | scale .97→1, translateY 4px→0, origin at trigger | scale 1→.98, fade | `transform-origin` toward the trigger, always |
| Tooltip | 140ms (after 300–500ms hover delay) | 100ms, no delay | translateY 2px→0 + fade | fade only | Delay is enter-only; exit is instant-ish |
| Toast (for reference) | 400ms | 200ms | translateY 16px→0 | translateY 0→8px | Owned by the toast skill; listed so the family matches |
| Command palette | **0ms** | **0ms** | none | none | Frequency rule: keyboard surfaces don't animate |

| Token | Value | Notes |
|---|---|---|
| Ratio | Exit ≈ 75% of enter, max ~1.5:1 | Beyond 1.5:1 exit reads as a cut/glitch; below 1.2:1 nobody feels it |
| Enter easing | `cubic-bezier(.22,1,.36,1)` (strong ease-out) | Decelerates into place; most distance covered early, settles gently |
| Exit easing | `cubic-bezier(.4,0,1,1)` (ease-in) | Accelerates away, flat tail — no lingering last frames |
| Scale floor | Never below **.95**, never `scale(0)` | Scaling from 0 is the classic cheap-modal tell; .96→1 is a settle, not a zoom |
| Backdrop | Fade 160ms in, 140ms out; starts with (or just before) the panel | Backdrop-first on enter focuses attention; on exit it must not outlive the panel |
| Child stagger | **None** inside a modal | The 280ms budget is the panel arriving; staggered children double the perceived wait |
| Interaction cutoff | `pointer-events:none` the frame exit starts | A fading button must not accept a second click |
| Focus | In: first field / primary action / `autofocus`. Out: back to the trigger | Return focus after `close()` — the background is inert until then |
| Frequency rule | Opens >~10×/day by keyboard → 0ms | Palette, autocomplete, find. Mouse-opened dialogs keep the animation |

Rules that keep the system honest:

- **One exit path.** Close button, Esc, backdrop click, programmatic close and form
  submit all call the same `closeDialog()` — if one path skips the animation or the
  focus return, users find it within a day and the system feels broken.
- **Exit animation runs before `dialog.close()`**, not after. `close()` removes the
  dialog from the top layer instantly; animate first, then close, then restore focus.
- **Interruptible both ways.** Close during enter: reverse from the current computed
  opacity/transform, with duration scaled by how far in it got. Re-open during exit:
  cancel the exit and animate back to rest from wherever the panel currently is.
  Never queue, never snap to an endpoint to start the other direction.
- Durations are for the *shell*. If content loads async inside the modal, open the
  shell on time with a skeleton — don't hold the enter hostage to a fetch.

## Build recipe

Complete working example: a page with two triggers — a centred modal (edit-profile
form) and a right drawer (cart) — sharing one asymmetric timing system on native
`<dialog>`. Esc, backdrop click, close buttons and form submit all take the same exit
path; closing mid-enter and re-opening mid-exit both reverse from the current frame;
focus is trapped by `showModal()` and returned to the trigger on close.

```html
<main class="fem-page">
  <h1>Workspace settings</h1>
  <p>Two overlays, one timing system. Open each, then close it every way you can:
     button, Esc, backdrop click. Try closing the instant it starts opening.</p>
  <button class="fem-btn" data-open="fem-modal">Edit profile</button>
  <button class="fem-btn fem-btn--ghost" data-open="fem-drawer">View cart (2)</button>
</main>

<dialog class="fem-dialog" id="fem-modal" aria-labelledby="fem-modal-title">
  <form method="dialog" id="fem-modal-form">
    <h2 id="fem-modal-title">Edit profile</h2>
    <label>Display name
      <input name="name" value="Madhusanka" autocomplete="name" data-autofocus>
    </label>
    <label>Role
      <input name="role" value="ICT student" autocomplete="organization-title">
    </label>
    <div class="fem-actions">
      <button class="fem-btn fem-btn--ghost" value="cancel" formnovalidate>Cancel</button>
      <button class="fem-btn" value="save">Save changes</button>
    </div>
  </form>
</dialog>

<dialog class="fem-dialog fem-drawer" id="fem-drawer" aria-labelledby="fem-drawer-title">
  <h2 id="fem-drawer-title">Your cart</h2>
  <ul class="fem-cart">
    <li><span>Notebook A5</span><strong>Rs. 650</strong></li>
    <li><span>USB-C cable</span><strong>Rs. 1,450</strong></li>
  </ul>
  <div class="fem-actions">
    <button class="fem-btn fem-btn--ghost" data-close>Keep shopping</button>
    <button class="fem-btn" data-close>Checkout</button>
  </div>
</dialog>

<style>
.fem-page{max-width:640px;margin:0 auto;padding:48px 24px;
  font:400 16px/1.6 system-ui,sans-serif;color:#18181b}
.fem-btn{font:600 15px/1 system-ui,sans-serif;padding:12px 20px;border:0;
  border-radius:10px;background:#18181b;color:#fff;cursor:pointer}
.fem-btn--ghost{background:#f4f4f5;color:#18181b}
.fem-btn:focus-visible{outline:3px solid #4da3ff;outline-offset:2px}

/* --- Dialog shell ------------------------------------------------------- */
.fem-dialog{border:0;border-radius:16px;padding:28px;width:min(440px,calc(100vw - 32px));
  color:#18181b;background:#fff;box-shadow:0 24px 64px rgb(0 0 0/.28);
  font:400 15px/1.55 system-ui,sans-serif}
.fem-dialog h2{margin:0 0 16px;font-size:20px}
.fem-dialog label{display:block;margin:0 0 14px;font-weight:600}
.fem-dialog input{display:block;width:100%;box-sizing:border-box;margin-top:6px;
  padding:10px 12px;border:1px solid #d4d4d8;border-radius:8px;font:inherit}
.fem-actions{display:flex;justify-content:flex-end;gap:10px;margin-top:22px}
.fem-cart{list-style:none;margin:0;padding:0}
.fem-cart li{display:flex;justify-content:space-between;padding:12px 0;
  border-bottom:1px solid #e4e4e7}

/* Backdrop: fades first on enter (160ms), leaves with the panel on exit (140ms).
   WAAPI animates the panel; CSS transitions the ::backdrop pseudo-element. */
.fem-dialog::backdrop{background:rgb(9 9 11/.55);opacity:0;
  transition:opacity 140ms cubic-bezier(.4,0,1,1)}
.fem-dialog[open]::backdrop{opacity:1;transition-duration:160ms;
  transition-timing-function:cubic-bezier(.22,1,.36,1)}
@starting-style{ .fem-dialog[open]::backdrop{opacity:0} }
.fem-dialog.is-closing::backdrop{opacity:0;transition-duration:140ms;
  transition-timing-function:cubic-bezier(.4,0,1,1)}
/* Interaction dies the frame exit starts — no clicks on a fading button. */
.fem-dialog.is-closing{pointer-events:none}

/* Drawer variant: pinned to the right edge, full height. */
.fem-drawer{margin:0 0 0 auto;height:100dvh;max-height:none;width:min(380px,100vw);
  border-radius:16px 0 0 16px;box-sizing:border-box}

/* Bottom-sheet variant on small screens: modal docks to the bottom edge. */
@media (max-width:560px){
  .fem-dialog:not(.fem-drawer){margin:auto 0 0;width:100vw;max-width:none;
    border-radius:16px 16px 0 0;box-sizing:border-box}
}
@media (prefers-reduced-motion:reduce){
  .fem-dialog::backdrop{transition:none}
}
</style>

<script>
const EASE_OUT = 'cubic-bezier(.22,1,.36,1)';   // enter: decelerate into place
const EASE_IN  = 'cubic-bezier(.4,0,1,1)';      // exit: accelerate away
const TIMING = {
  modal:  { enter: 280, exit: 200 },            // exit = ~75% of enter
  drawer: { enter: 300, exit: 220 },
};
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Per-dialog state: which way it is moving, its live animations, its trigger.
const state = new WeakMap();
const stateOf = d => {
  if (!state.has(d)) state.set(d, { phase: 'closed', anims: [], trigger: null });
  return state.get(d);
};
const kindOf = d => d.classList.contains('fem-drawer') ? 'drawer' : 'modal';

// Keyframes per kind/direction. Exit travels LESS than enter (modal .98/6px vs
// .96/12px); the drawer must physically leave the edge, so speed does the work.
function frames(kind, dir) {
  const rest = { opacity: 1, transform: 'none' };
  if (reduced) return dir === 'in' ? [{ opacity: 0 }, rest] : [rest, { opacity: 0 }];
  const away = kind === 'drawer'
    ? { opacity: 0, transform: 'translateX(48px)' }
    : dir === 'in'
      ? { opacity: 0, transform: 'translateY(12px) scale(.96)' }
      : { opacity: 0, transform: 'translateY(6px) scale(.98)' };
  return dir === 'in' ? [away, rest] : [rest, away];
}

// Current visual state, so a reversal starts from THIS frame, not an endpoint.
function snapshot(d) {
  const cs = getComputedStyle(d);
  return { opacity: cs.opacity, transform: cs.transform === 'none' ? 'none' : cs.transform };
}

function run(d, dir, fromCurrent) {
  const s = stateOf(d), kind = kindOf(d);
  s.anims.forEach(a => a.cancel());
  const kf = frames(kind, dir);
  if (fromCurrent) kf[0] = snapshot(d);          // interrupt: start where we are
  const full = TIMING[kind][dir === 'in' ? 'enter' : 'exit'];
  // Reversing partway takes proportionally less time — no full-duration replay
  // for a panel that only got 30% in. Opacity is a good progress proxy.
  const progress = fromCurrent ? parseFloat(kf[0].opacity) : (dir === 'in' ? 0 : 1);
  const span = dir === 'in' ? 1 - progress : progress;
  const duration = reduced ? 0 : Math.max(60, Math.round(full * span));
  const anim = d.animate(kf, {
    duration, easing: dir === 'in' ? EASE_OUT : EASE_IN, fill: 'both',
  });
  s.anims = [anim];
  return anim.finished.catch(() => {});          // cancelled reversals resolve quietly
}

async function openDialog(d, trigger) {
  const s = stateOf(d);
  if (s.phase === 'open' || s.phase === 'opening') return;
  s.trigger = trigger || document.activeElement;
  const reopening = s.phase === 'closing';       // caught on its way out
  s.phase = 'opening';
  d.classList.remove('is-closing');
  if (!d.open) d.showModal();                    // top layer, focus trap, Esc, inert bg
  // Initial focus: explicit target, else first focusable. (showModal would
  // focus the first focusable anyway; being explicit survives markup reordering.)
  const first = d.querySelector('[data-autofocus]') ||
    d.querySelector('button,input,select,textarea,a[href],[tabindex]:not([tabindex="-1"])');
  if (first) first.focus({ preventScroll: true });
  await run(d, 'in', reopening);
  if (s.phase === 'opening') s.phase = 'open';   // a close may have interrupted us
}

async function closeDialog(d) {
  const s = stateOf(d);
  if (s.phase === 'closed' || s.phase === 'closing') return;
  const interrupting = s.phase === 'opening';    // closing mid-enter
  s.phase = 'closing';
  d.classList.add('is-closing');                 // backdrop fades, clicks die NOW
  await run(d, 'out', interrupting);
  if (s.phase !== 'closing') return;             // re-opened mid-exit; stay open
  d.classList.remove('is-closing');
  d.close();                                     // only now leave the top layer
  s.phase = 'closed';
  s.anims.forEach(a => a.cancel());              // clear fill so next open is clean
  // Focus returns to the trigger — after close(), because the background was
  // inert (unfocusable) while the modal was up.
  if (s.trigger && document.contains(s.trigger)) s.trigger.focus({ preventScroll: true });
}

// --- Wiring: every path in and out goes through the two functions above. ---
document.querySelectorAll('[data-open]').forEach(btn =>
  btn.addEventListener('click', () =>
    openDialog(document.getElementById(btn.dataset.open), btn)));

document.querySelectorAll('dialog.fem-dialog').forEach(d => {
  d.querySelectorAll('[data-close]').forEach(btn =>
    btn.addEventListener('click', () => closeDialog(d)));
  // Esc: native `cancel` would close instantly with no exit — intercept it and
  // take the same animated path as every other close.
  d.addEventListener('cancel', e => { e.preventDefault(); closeDialog(d); });
  // Backdrop click: the dialog element itself receives clicks outside its box.
  d.addEventListener('click', e => {
    const r = d.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right ||
        e.clientY < r.top  || e.clientY > r.bottom) closeDialog(d);
  });
  // <form method="dialog"> would also close instantly — intercept submit so
  // Save/Cancel animate out too. Read the result from the submitter first.
  const form = d.querySelector('form[method="dialog"]');
  if (form) form.addEventListener('submit', e => {
    e.preventDefault();
    d.returnValue = e.submitter ? e.submitter.value : '';
    closeDialog(d);
  });
});
</script>
```

Notes that matter in production:

- **`showModal()` is doing real work**: top layer (no z-index wars), background
  inert, focus trapped inside, Esc raises `cancel`. Hand-rolled div modals must
  reimplement all four and usually miss one. The only thing native doesn't give you
  is an animated exit — that's the `cancel` interception + animate-then-`close()`
  dance above.
- **The backdrop needs its own mechanism.** WAAPI can't animate `::backdrop`, so CSS
  transitions it, with `@starting-style` supplying the enter from-state. Browsers
  without `@starting-style` simply show the backdrop instantly on enter — acceptable
  degradation; the exit fade (`.is-closing`) works regardless.
- **Interruptibility is the difference between fast and janky.** Without the
  snapshot-and-reverse logic, an impatient Esc 80ms into the enter either waits for
  the enter to finish (feels stuck) or snaps the panel to full size then shrinks it
  (feels broken). Duration scaled by opacity-progress keeps the reversal's speed
  consistent with the motion it interrupts.
- **Re-opening mid-exit** can't happen from the trigger (the background is inert
  while closing), but happens constantly in real apps via programmatic opens —
  "undo delete" re-opening a confirm, a second toast action, route guards. The
  `phase` state machine handles it; don't delete that branch as dead code.
- **Return value / result handling**: read `dialog.returnValue` (set from the
  submitter above) after close, or pass a callback into `closeDialog`. Never read
  form fields after `close()` expecting focus/scroll state to be intact.
- Stacked dialogs (confirm inside a settings modal): native `<dialog>` stacks in the
  top layer correctly. Each keeps its own state via the WeakMap; Esc closes only the
  top one, and focus returns into the dialog beneath — verify your trigger element
  for the inner dialog lives inside the outer one so focus lands there.
- Popover/tooltip variants use the same `run()` shape with the table's values:
  native `popover` attribute + `toggle` event, `transform-origin` set toward the
  trigger, enter 180/exit 140 (popover) or 140/100 with an enter-only hover delay
  (tooltip). Don't give tooltips a backdrop or a focus trap — they are not modal.

## Mobile / touch

- The modal becomes a **bottom sheet** under 560px (recipe CSS): full-width, docked
  to the bottom, top corners rounded. Enter travel stays `translateY(12px)` — a sheet
  that slides the full screen height at 280ms feels like a page change; the small
  settle + fade reads as the same component. If your design truly slides the sheet
  up from off-screen, that's drawer timing (300/220) with full travel.
- Drawers cap at `min(380px, 100vw)`; a full-width drawer is a page — give it a close
  button in thumb reach (top-right minimum 44×44px) since backdrop tap may have no
  visible backdrop left to tap.
- Backdrop tap-to-close is expected on touch; keep it, but for destructive confirms
  or forms with unsaved input, backdrop tap and swipe-down should ask or do nothing —
  an accidental tap must not silently discard work. Esc-equivalent on mobile is the
  Android back gesture/button: route it through the same `closeDialog()` (History
  API `pushState` on open, `popstate` closes) rather than letting it navigate away.
- No hover states are load-bearing here; nothing about the timing depends on pointer
  type. Test the exit on a real mid-range Android: 200ms with a shadowed, blurred
  backdrop is where frame drops hide (see Performance).
- `100dvh` on the drawer, not `100vh` — mobile browser chrome resizing mid-exit
  otherwise makes the sheet jump while it fades.

## Accessibility

- **Focus trap is native** (`showModal()`), and so is background inertness — screen
  reader and keyboard users cannot wander behind the modal. Don't add `aria-modal`
  hacks on top of a native dialog; do give it an accessible name (`aria-labelledby`
  pointing at the heading, as in the recipe).
- **Initial focus**: first field for a form, the *least* destructive action for a
  confirm (Cancel, not Delete), the heading (`tabindex="-1"`) for read-only content
  like a lightbox caption. Never leave focus on `<body>` — the next Tab press then
  starts from nowhere.
- **Focus return** to the trigger after `close()` is part of the contract, not a
  nicety: keyboard users must land where they left. If the trigger was removed while
  the modal was open (deleted row), fall back to the nearest sensible heading or the
  list container with `tabindex="-1"` — check `document.contains` as the recipe does.
- **Esc always closes** (unless the dialog is a blocking progress state, in which
  case say so in text). Intercepting `cancel` must never swallow Esc entirely — it
  reroutes it through the animated exit, same result, 200ms later.
- `prefers-reduced-motion: reduce`: **opacity only, effectively instant** — the
  recipe zeroes the WAAPI duration and drops all transform travel, and CSS kills the
  backdrop transition. The focus trap, Esc, backdrop click and focus return are
  completely unchanged; reduced motion changes movement, never behaviour. A short
  80–100ms opacity fade is also acceptable if instant feels abrupt in your system —
  but no scale, no translate, in either direction.
- The exit disabling pointer events must not disable keyboard: during the 200ms exit
  focus stays inside the dialog (the background is inert anyway) and lands on the
  trigger at close. Don't set `inert` or `aria-hidden` on the closing dialog — hiding
  the focused element from assistive tech mid-exit announces chaos for zero gain.
- Contrast: backdrop dimming is decoration; the dialog's own text/background pair
  must meet 4.5:1 without relying on the backdrop. Focus ring visible on every
  control inside, including over the dialog's shadow.

## Performance

- Only `transform` and `opacity` animate, on one element plus a backdrop fade —
  compositor-only, no layout, no paint of page content. This is about as cheap as
  motion gets; if it stutters, the culprit is almost always the backdrop:
  `backdrop-filter: blur()` over a complex page repaints every frame of both
  animations. Prefer a plain dim (`rgb(9 9 11/.55)`); if blur is brand-required,
  cap it at 8px and test exit on low-end Android.
- Big soft shadows (`0 24px 64px`) on the moving panel are the second suspect.
  Keep them, but don't also animate the shadow.
- No `will-change` needed for a single dialog; WAAPI promotes during the animation.
  Blanket `will-change` on every overlay in the DOM wastes layer memory for dialogs
  that may never open.
- Idle cost is zero: no rAF loop, no scroll listeners; animations exist only during
  the 200–300ms transitions and are cancelled/cleared on settle so no fill-mode
  state lingers.
- Don't lazy-load the dialog's *shell* on first open (code-split the content if you
  must). A 280ms enter that starts 400ms late because the chunk fetched is worse
  than no animation — the timing system assumes the panel exists when clicked.

## Do / Don't

- Do make exit ~75% of enter everywhere, from one shared token table, so modal,
  drawer, popover and tooltip feel like one family.
- Do disable interaction the frame exit starts, return focus to the trigger, and
  route Esc/backdrop/button/submit through one `closeDialog()`.
- Do reverse from the current frame when interrupted, with duration scaled to
  progress — fast must never mean snapping.
- Do keep enter travel small (scale .96, 12px): a settle, not a zoom. The panel was
  always "there", it just becomes present.
- Don't animate command palettes, autocomplete, or anything opened by keyboard many
  times a day. Zero milliseconds is also a token in this system.
- Don't scale from 0, don't bounce/overshoot a modal (back-out easing is for icons
  and badges; a confirm dialog that boings undermines its own seriousness), and
  don't stagger the modal's children in.
- Don't let exit outlast enter on any surface, and don't let the backdrop linger
  after the panel is gone — a dim page with no dialog reads as a hang.
- Don't hold the enter for async content, and don't close instantly on submit while
  animating every other path. Consistency is the feature.

## Combination notes

Router — which overlay/timing skill is this?

| Ask | Skill | Why |
|---|---|---|
| Modal/drawer/popover/tooltip timing, "closing feels sluggish" | **`fast-exit-modal`** (this) | Asymmetric enter/exit system + native dialog wiring |
| Toast/snackbar enter, stacking, auto-dismiss | toast skill | Own contract (400/200, timers, queue); borrows this ratio |
| Menu morphing out of its trigger button, shared-element shape change | `dropdown-morph` | Geometry morph, not just timing |
| Empty state / skeleton swapping to loaded content | `empty-state-transition` / `skeleton-reveal` | Content-state change inside a surface, not an overlay arriving |
| Tooltip that travels between targets | `traveling-tooltip` | One tooltip gliding target-to-target; its show/hide still uses this table's 140/100 |
| Command palette | (no animation) | Frequency rule — instant in, instant out |

- **Micro-interactions router:** add the row "modal / drawer / popover / tooltip
  open-close timing → `fast-exit-modal`", **and add the general asymmetry rule to the
  router itself**: *for any enter/exit pair in the micro layer, exit ≈ 75% of enter
  duration, exit easing accelerates (ease-in) where enter decelerates (ease-out),
  exit travel ≤ enter travel, and interaction stops when exit starts.* The router
  currently lacks a timing-asymmetry rule; this skill is where it comes from, but it
  applies to icon swaps, dropdowns, accordions and toasts alike — state it once in
  the router so each component skill doesn't reinvent (or contradict) it.
- Composes with: a success state inside the modal (checkmark draw *after* submit,
  then fast-exit — the celebration is content, the departure is still quick);
  `dropdown-morph` menus opened from inside a dialog (nested top-layer/popover,
  each with its own pair from the table); scroll-locking is already handled by
  `showModal()` inertness for keyboard/AT, but add `overflow:hidden` on `<body>`
  while open if your page scrolls behind the backdrop on touch.
- Does not compose with: page-transition systems animating the same element, or a
  second craft detail on the dialog shell (magnetic buttons inside are fine; a
  tilting/spotlight dialog fighting the settle is not). One detail per component —
  here, the detail is the timing.

## What changed from the reel claim

The Charles Liu reel item claims only the idea — a modal that "enters quick/smooth,
closes even faster", offered as a recommended default — and its internals were not
observable, so nothing here is attributed to it beyond that direction. What this skill
adds, from the checked sources and synthesis [S]: the quantified ratio (exit ≈ 75% of
enter, modal 280/200ms, capped at ~1.5:1), the easing split (ease-out in, ease-in
out), reduced exit travel (scale .98/6px vs .96/12px, never from 0), the full
overlay family table (drawer 300/220, popover 180/140, tooltip 140/100, palette 0/0),
and the production wiring the reel doesn't claim — native `<dialog>` with `cancel`
interception so Esc animates too, animate-before-`close()`, interaction cutoff at exit
start, focus trap/return, and interruptible reversal from the current frame in both
directions. The honesty guard for reuse: present this as "asymmetric overlay timing
system, parameters tuned for web dialogs", never as a recreation of the reel's exact
effect or values.
