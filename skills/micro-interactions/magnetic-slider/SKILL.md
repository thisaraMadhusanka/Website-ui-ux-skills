---
name: magnetic-slider
description: Build a magnetic slider — a settings slider whose thumb is pulled to meaningful values instead of landing anywhere. Two models with a router - (A) discrete detents, drag free and on release spring/tween the thumb to the nearest setting (quality, fan speed, text size), and (B) magnetic snapPoints, a continuous value that sticks within an 8-10px radius of round values (0/25/50/75/100) with hysteresis on leave and is free everywhere else. Pointer capture, ticks, readout bubble, tick pulse on pass, full keyboard/ARIA slider semantics, 44px touch target, paired number input for precise entry, reduced-motion instant snap. Never for precise continuous values with no meaningful stops, or as a progress/step display.
---

# Magnetic Slider — the thumb that finds the setting

A plain slider lands wherever the pointer lets go, which is wrong whenever the value space
has *meaningful places to be*: Low/Medium/High, 0/25/50/75/100, Off/On-a-little/Full. The
magnetic slider makes those places attract the thumb. The craft detail is not the snap
itself — it is **when the attraction applies**, because the two honest models feel opposite:

- **(A) Detent release-snap.** The value can *only* ever be a setting. During the drag the
  thumb follows the pointer freely (so the gesture feels direct, not stepped), the readout
  previews the nearest setting, and on release the thumb springs the last few pixels into
  that detent. This is the reel behaviour: release anywhere, snaps to nearest setting.
- **(B) Magnetic snapPoints.** The value is genuinely continuous, but round values pull:
  within an 8–10px radius of a snap point the thumb sticks to it, a slightly larger leave
  radius (hysteresis) stops it jittering on the boundary, and outside the radius it is
  completely free. The user *can* choose 63 — it just takes intent, while 50 is effortless.

Picking the wrong model is the failure mode. Detents on a continuous value (volume forced
to five stops) feel broken; snapPoints on a discrete setting (quality resting at "73% of
High") are meaningless. The router below decides before any code.

This is a component-level micro-interaction, routed by the `micro-interactions` skill. A
settings panel may hold several; one craft detail per component; the snap is the detail —
do not also tilt, glow-trail, or particle-burst the same thumb.

## When to use

- **Model A — discrete settings with named stops:** export quality, fan/performance mode,
  text size (S/M/L/XL), noise reduction (Off/Low/Med/High/Max), playback speed presets.
  ≤20 detents; 3–7 is the sweet spot where every stop can carry a label.
- **Model B — continuous values with round favourites:** brightness/volume/opacity 0–100
  snapping to quarters, zoom snapping to 50/100/200%, price or duration snapping to round
  numbers, rotation snapping to 0/45/90/180°.
- Settings panels, filter bars, editor inspectors — anywhere a thumb is dragged repeatedly
  and landing exactly on the common value should be the path of least resistance.
- Touch-first controls where hitting an exact pixel value with a fingertip is unrealistic;
  magnetism is an accuracy aid, not decoration.

## When NOT to use

- **Precise continuous values with no meaningful stops** (a measurement, a scientific
  parameter, a colour channel the user is matching by eye): attraction is friction. Use a
  plain slider plus a number input.
- **More than ~20 stops:** ticks stop being readable and detents stop being distinguishable
  by feel. That is a continuous value wearing a costume — use model B with a few snap
  points, or a plain slider.
- **Binary or ternary choices** that are really toggles/segmented controls. Two detents is
  a switch; three labelled options usually read better as a segmented control. A slider
  earns its track when dragging itself is the pleasure or the range is wide.
- **Progress or step display** (checkout step 2 of 4, upload 63%): nothing is being set.
  That is `progress-stepper` / a progress bar — display, not input.
- **Scrubbing media or timelines** where every position is equally valid and snap would
  fight frame-accurate seeking. (Chapter markers are the exception — model B, wide radius,
  and only if users asked.)
- When the value must be typed exactly most of the time: lead with the number input and
  make the slider the coarse companion, not the other way round.

## Model router

| Question | Answer → model |
|---|---|
| Can the value legally rest between stops? | No → **A detents**. Yes → **B snapPoints** |
| Do stops have names (High, Max, XL)? | Yes → A, label every tick |
| Are stops just round numbers on a continuum? | Yes → B, tick + label the snap points only |
| Must the user be able to pick 63? | Yes → B (or plain). No → A |
| Keyboard step | A: one detent. B: 1 unit, Shift/Page = 10×, bypassing magnetism |
| Release behaviour | A: spring to nearest detent. B: stays where it is (already snapped or free) |

## Reference examples

Honesty labels: this skill comes from a Charles Liu reel (item 4: release anywhere, snaps
to nearest setting). The reel's internals — radius, spring values, whether attraction acts
during the drag or only on release — were not observable and are **never claimed below**.
The two-model split is this skill's synthesis from the public references that could be
checked; parameters marked [S] are synthesis, tuned as a starting point, not measured
reference values.

- Dialtone (Dialpad's design system) slider — **opened and read**. The clearest public
  statement of the router: `snapPoints` (continuous value, sticky pull near listed values)
  is a separate prop from `step` (hard grid), with keyboard and ARIA behaviour documented.
  Its snap radius is 10px along the track. https://dialtone.dialpad.com/
- boseui detent slider — **snippet-level only**. Detents list, a `snapThreshold`, and a
  spring settle around stiffness ~420 / damping ~30 for the release snap. The recipe's
  spring integrator uses those magnitudes as a starting point [S for vanilla]; no code or
  exact values are copied.
- Biscotti interactive slider — **snippet-level only**. An 8px notch/snap radius, which
  with Dialtone's 10px brackets the 8–10px token below.
- A dialkit PR discussing snap behaviour — **snippet-level only**; confirms hysteresis
  (a larger leave radius than enter radius) is how production sliders avoid boundary
  jitter, which model B implements.
- Native `<input type="range" step="…">` is the hard-grid fallback: free, accessible, and
  the right choice when the custom thumb/bubble/ticks are not needed. It cannot do
  free-drag-then-snap (model A) or sticky-but-free (model B) — its thumb steps *during*
  the drag, which is exactly the feel this skill exists to replace.

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Snap radius (B, enter) | 8–10px along the track | Dialtone 10px, Biscotti 8px (snippet). Convert px→value per move from track width, so it feels identical at any panel width |
| Leave radius (B, hysteresis) | ~1.6× enter (≈14–16px) [S] | Once stuck, the pointer must travel further to break free; kills boundary jitter |
| Detents (A) | ≤20 ticks readable; 3–7 labelled sweet spot | Discrete click-snap also caps at ~20 steps; beyond that use model B |
| Release settle (A) | 180–280ms spring, stiffness ~420, damping ~30 [S vanilla] | Slight overshoot is the delight; more than ~2px overshoot reads as wobble. Interruptible by grabbing mid-spring |
| Thumb | 24–28px visual, **≥44px hit area** | Invisible 44×44 target around the visual thumb; track zone also ≥44px tall (24px is the bare minimum, not the goal) |
| Track | 4–6px tall, filled portion accent | Ticks sit on the track: 6px dots / 2×10px marks, active tick scales/pulses |
| Readout bubble | Above thumb, shows on drag/focus/hover | Model A previews the *nearest setting name* during drag; model B shows the live value. Never the only place the value appears — pair with a persistent output |
| Tick pulse | 180ms scale 1→1.6→1 on pass/enter [S] | Plus optional `navigator.vibrate(8)` on coarse pointers only; never on keyboard, never repeated while stuck |
| Keyboard | Arrows step, Shift or PageUp/Down 10×, Home/End | A: step = one detent. B: step = 1, large = 10, magnetism bypassed so 50→51 is one press |
| ARIA | `role="slider"`, `aria-valuemin/max/now/valuetext` | `valuetext` carries the human form ("High, 1080p", "50 percent"); `valuenow` stays numeric |
| Precise entry | Paired number input (model B) | Typing bypasses magnetism entirely and sets the exact value; slider and input stay in sync both ways |
| Reduced motion | Instant snap, no spring travel, no pulse | The value still snaps — magnetism is function, not motion. Only the travel animation is removed |

## Build recipe

Complete working example: a settings panel holding both models — export quality (A,
detents, release-snap) and brightness (B, snapPoints at quarters, hysteresis, paired
number input). One small factory builds both; the `mode` flag is the router made code.
Pointer capture keeps the drag alive outside the track, value-from-position is computed
from the track rect on every move, and the thumb/fill/bubble are positioned from a single
`--p` custom property (0–1) so rendering is transform-only.

```html
<section class="ms-panel" aria-labelledby="ms-title">
  <h2 id="ms-title">Export settings</h2>

  <!-- Model A: discrete detents, release-snap -->
  <div class="ms-row">
    <div class="ms-head">
      <span id="ms-quality-label">Export quality</span>
      <output id="ms-quality-out" for="ms-quality">High · 1080p</output>
    </div>
    <div class="ms-slider" id="ms-quality" role="slider" tabindex="0"
         aria-labelledby="ms-quality-label"
         aria-valuemin="0" aria-valuemax="3" aria-valuenow="2"
         aria-valuetext="High, 1080p">
      <div class="ms-track"><div class="ms-fill"></div><div class="ms-ticks" aria-hidden="true"></div></div>
      <div class="ms-bubble" aria-hidden="true">High</div>
      <div class="ms-thumb" aria-hidden="true"></div>
    </div>
    <div class="ms-scale" aria-hidden="true">
      <span>Low</span><span>Medium</span><span>High</span><span>Ultra</span>
    </div>
    <p class="ms-hint">Drag and release anywhere — it snaps to the nearest setting.</p>
  </div>

  <!-- Model B: continuous, magnetic snapPoints -->
  <div class="ms-row">
    <div class="ms-head">
      <label id="ms-bright-label" for="ms-bright-num">Preview brightness</label>
      <span class="ms-numwrap">
        <input id="ms-bright-num" type="number" min="0" max="100" step="1" value="50"
               aria-label="Preview brightness, percent">
        <span aria-hidden="true">%</span>
      </span>
    </div>
    <div class="ms-slider" id="ms-bright" role="slider" tabindex="0"
         aria-labelledby="ms-bright-label"
         aria-valuemin="0" aria-valuemax="100" aria-valuenow="50"
         aria-valuetext="50 percent">
      <div class="ms-track"><div class="ms-fill"></div><div class="ms-ticks" aria-hidden="true"></div></div>
      <div class="ms-bubble" aria-hidden="true">50%</div>
      <div class="ms-thumb" aria-hidden="true"></div>
    </div>
    <div class="ms-scale" aria-hidden="true">
      <span>0</span><span>25</span><span>50</span><span>75</span><span>100</span>
    </div>
    <p class="ms-hint">Sticks to 0 / 25 / 50 / 75 / 100; free everywhere else. Type for exact.</p>
  </div>
</section>

<style>
.ms-panel{max-width:520px;margin:0 auto;padding:28px;border:1px solid #e4e4e7;
  border-radius:20px;background:#fff;color:#18181b;font-family:system-ui,sans-serif}
.ms-panel h2{margin:0 0 8px;font-size:20px}
.ms-row{padding:18px 4px 6px}
.ms-head{display:flex;justify-content:space-between;align-items:center;
  font:600 15px/1.4 system-ui,sans-serif}
.ms-head output{font-variant-numeric:tabular-nums;color:#4f46e5}
.ms-numwrap{display:inline-flex;align-items:center;gap:4px;color:#52525b}
.ms-numwrap input{width:64px;padding:6px 8px;border:1px solid #d4d4d8;border-radius:8px;
  font:600 15px system-ui,sans-serif;text-align:right;font-variant-numeric:tabular-nums}
.ms-hint{margin:6px 0 0;font:400 13px/1.5 system-ui,sans-serif;color:#71717a}
.ms-scale{display:flex;justify-content:space-between;margin-top:2px;
  font:500 12px system-ui,sans-serif;color:#71717a}
/* 44px tall hit zone; the visible track is centred inside it. */
.ms-slider{--p:.5;position:relative;height:44px;margin:6px 14px 0;cursor:pointer;
  touch-action:none;user-select:none;-webkit-user-select:none;
  -webkit-tap-highlight-color:transparent;outline:none}
.ms-track{position:absolute;left:0;right:0;top:50%;height:6px;border-radius:999px;
  background:#e4e4e7;transform:translateY(-50%)}
.ms-fill{position:absolute;inset:0;border-radius:999px;background:#4f46e5;
  transform-origin:left center;transform:scaleX(var(--p))}
.ms-ticks span{position:absolute;top:50%;width:6px;height:6px;border-radius:50%;
  background:#a1a1aa;transform:translate(-50%,-50%)}
.ms-ticks span.is-active{background:#4f46e5}
.ms-ticks span.is-pulse{animation:ms-pulse .18s ease-out}
@keyframes ms-pulse{40%{transform:translate(-50%,-50%) scale(1.9)}}
/* Visual thumb 26px; ::after inflates the hit area to 44px. */
.ms-thumb{position:absolute;top:50%;left:calc(var(--p) * 100%);width:26px;height:26px;
  border-radius:50%;background:#fff;border:2px solid #4f46e5;
  box-shadow:0 2px 8px rgb(0 0 0/.18);transform:translate(-50%,-50%);
  transition:box-shadow .15s ease}
.ms-thumb::after{content:"";position:absolute;inset:-9px;border-radius:50%}
.ms-slider:active .ms-thumb,.ms-slider.is-dragging .ms-thumb{
  box-shadow:0 0 0 8px rgb(79 70 229/.16),0 2px 8px rgb(0 0 0/.18)}
.ms-slider:focus-visible .ms-thumb{box-shadow:0 0 0 3px #fff,0 0 0 6px #4f46e5}
.ms-bubble{position:absolute;bottom:calc(50% + 20px);left:calc(var(--p) * 100%);
  transform:translate(-50%,4px);padding:4px 10px;border-radius:999px;background:#18181b;
  color:#fff;font:600 13px system-ui,sans-serif;white-space:nowrap;pointer-events:none;
  opacity:0;transition:opacity .15s ease,transform .15s ease}
.ms-slider.is-dragging .ms-bubble,.ms-slider:focus-visible .ms-bubble{opacity:1;
  transform:translate(-50%,0)}
@media (hover:hover) and (pointer:fine){
  .ms-slider:hover .ms-bubble{opacity:1;transform:translate(-50%,0)}
}
@media (prefers-reduced-motion:reduce){
  .ms-thumb,.ms-bubble{transition:none}
  .ms-ticks span.is-pulse{animation:none}
}
</style>

<script>
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarsePointer = matchMedia('(pointer: coarse)').matches;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

function createMagneticSlider(opts) {
  const el = opts.el;
  const track = el.querySelector('.ms-track');
  const ticksEl = el.querySelector('.ms-ticks');
  const bubble = el.querySelector('.ms-bubble');
  const { min, max, mode } = opts;
  const stops = mode === 'detent' ? opts.detents : opts.snapPoints;
  let value = opts.value;        // committed value (A: detent index, B: number)
  let display = value;           // visual thumb position (floats during A drag/spring)
  let dragging = false;
  let stuckTo = null;            // model B: snap point currently holding the thumb
  let lastStop = null;           // last previewed/stuck stop, for pulse-once
  let springRaf = 0, springVel = 0;

  // Ticks at every stop.
  const tickEls = stops.map(stop => {
    const t = document.createElement('span');
    t.style.left = `${((stop - min) / (max - min)) * 100}%`;
    ticksEl.appendChild(t);
    return t;
  });

  const nearestStop = v =>
    stops.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a), stops[0]);

  function render(ariaValue) {
    el.style.setProperty('--p', (display - min) / (max - min));
    el.setAttribute('aria-valuenow', String(Math.round(ariaValue)));
    el.setAttribute('aria-valuetext', opts.formatText(ariaValue));
    bubble.textContent = opts.formatBubble(ariaValue);
    if (opts.output) opts.output.textContent = opts.formatText(ariaValue).replace(', ', ' · ');
    const active = mode === 'detent' ? nearestStop(display) : stuckTo;
    tickEls.forEach((t, i) => t.classList.toggle('is-active', stops[i] === active));
    if (opts.numberInput && document.activeElement !== opts.numberInput) {
      opts.numberInput.value = String(Math.round(value));
    }
  }

  function pulse(stop) {
    if (stop === lastStop) return;               // once per entry, never while stuck
    lastStop = stop;
    if (reducedMotion) return;
    const t = tickEls[stops.indexOf(stop)];
    if (t) { t.classList.remove('is-pulse'); void t.offsetWidth; t.classList.add('is-pulse'); }
    if (coarsePointer && navigator.vibrate) navigator.vibrate(8);
  }

  // Release settle (model A) / programmatic move: spring stiffness ~420, damping ~30 [S].
  function springTo(target) {
    cancelAnimationFrame(springRaf);
    if (reducedMotion || Math.abs(display - target) < 0.001) {
      display = target; springVel = 0; render(value); return;
    }
    let last = performance.now();
    const step = now => {
      const dt = Math.min((now - last) / 1000, 0.032); last = now;
      const force = -420 * (display - target) - 30 * springVel;
      springVel += force * dt;
      display += springVel * dt;
      if (Math.abs(display - target) < 0.001 && Math.abs(springVel) < 0.01) {
        display = target; springVel = 0; render(value); return;
      }
      render(value);
      springRaf = requestAnimationFrame(step);
    };
    springRaf = requestAnimationFrame(step);
  }

  function commit(v, animate) {
    value = clamp(v, min, max);
    stuckTo = mode === 'magnetic' && stops.includes(value) ? value : null;
    if (animate) springTo(value); else { display = value; render(value); }
    if (opts.onCommit) opts.onCommit(value);
  }

  function valueFromPointer(e) {
    const r = track.getBoundingClientRect();
    const ratio = clamp((e.clientX - r.left) / r.width, 0, 1);
    return { raw: min + ratio * (max - min), trackWidth: r.width };
  }

  function onDrag(e) {
    const { raw, trackWidth } = valueFromPointer(e);
    if (mode === 'detent') {
      display = raw;                              // thumb free; readout previews nearest
      const near = nearestStop(raw);
      pulse(near);
      render(near);
    } else {
      // Magnetic pull: 10px enter radius, 16px leave radius (hysteresis), in value units.
      const enter = (10 / trackWidth) * (max - min);
      const leave = (16 / trackWidth) * (max - min);
      if (stuckTo !== null && Math.abs(raw - stuckTo) <= leave) {
        value = display = stuckTo;                // still held
      } else {
        stuckTo = null; lastStop = null;
        const near = nearestStop(raw);
        if (Math.abs(raw - near) <= enter) {
          stuckTo = near; value = display = near; pulse(near);
        } else {
          value = display = Math.round(raw);      // free zone: exact integer
        }
      }
      render(value);
    }
  }

  el.addEventListener('pointerdown', e => {
    dragging = true;
    el.classList.add('is-dragging');
    el.setPointerCapture(e.pointerId);            // drag survives leaving the track
    cancelAnimationFrame(springRaf); springVel = 0;  // grab interrupts the settle
    el.focus({ preventScroll: true });
    onDrag(e);
  });
  el.addEventListener('pointermove', e => { if (dragging) onDrag(e); });
  const release = () => {
    if (!dragging) return;
    dragging = false;
    el.classList.remove('is-dragging');
    if (mode === 'detent') commit(nearestStop(display), true);  // spring into the detent
    else commit(value, false);                                  // already snapped or free
  };
  el.addEventListener('pointerup', release);
  el.addEventListener('pointercancel', release);

  el.addEventListener('keydown', e => {
    const stepSize = mode === 'detent' ? 1 : 1;
    const large = mode === 'detent' ? 1 : 10;
    let next = null;
    switch (e.key) {
      case 'ArrowRight': case 'ArrowUp':
        next = value + (e.shiftKey ? large : stepSize); break;
      case 'ArrowLeft': case 'ArrowDown':
        next = value - (e.shiftKey ? large : stepSize); break;
      case 'PageUp': next = value + large; break;
      case 'PageDown': next = value - large; break;
      case 'Home': next = min; break;
      case 'End': next = max; break;
      default: return;
    }
    e.preventDefault();
    lastStop = null;
    // Keyboard bypasses magnetism: from a stuck 50, one ArrowRight must reach 51.
    // Model A springs between detents; model B moves instantly and exactly.
    commit(mode === 'detent' ? nearestStop(clamp(next, min, max)) : Math.round(next),
           mode === 'detent');
  });

  if (opts.numberInput) {
    opts.numberInput.addEventListener('change', () => {
      const typed = Number(opts.numberInput.value);
      if (Number.isFinite(typed)) commit(Math.round(typed), false);  // exact, no magnetism
      render(value);
    });
  }

  render(value);
  return { set: v => commit(v, true), get: () => value };
}

const QUALITY = [
  { name: 'Low', detail: '480p' }, { name: 'Medium', detail: '720p' },
  { name: 'High', detail: '1080p' }, { name: 'Ultra', detail: '4K' },
];
createMagneticSlider({
  el: document.getElementById('ms-quality'),
  output: document.getElementById('ms-quality-out'),
  mode: 'detent', min: 0, max: 3, value: 2, detents: [0, 1, 2, 3],
  formatBubble: i => QUALITY[i].name,
  formatText: i => `${QUALITY[i].name}, ${QUALITY[i].detail}`,
  onCommit: i => console.log('quality', QUALITY[i].name),
});
createMagneticSlider({
  el: document.getElementById('ms-bright'),
  numberInput: document.getElementById('ms-bright-num'),
  mode: 'magnetic', min: 0, max: 100, value: 50, snapPoints: [0, 25, 50, 75, 100],
  formatBubble: v => `${Math.round(v)}%`,
  formatText: v => `${Math.round(v)} percent`,
  onCommit: v => console.log('brightness', v),
});
</script>
```

Notes that matter in production:

- **The radius is in pixels, not value units.** 10px on a 320px track over 0–100 is
  ±3.1 units; on a 640px track it is ±1.6. Converting from the live track width on every
  move (as the recipe does) keeps the *feel* constant across panel widths and zoom. A
  fixed value-radius feels grabby on wide sliders and invisible on narrow ones.
- **Hysteresis is not optional in model B.** With one radius, a pointer resting near the
  boundary flips the value in/out of the snap point on sub-pixel jitter, and the readout
  flickers. Enter at 10px, leave at ~16px: once stuck, breaking free is a deliberate
  small tug — which is also the tactile pleasure of the thing.
- **Model A previews, then commits.** During the drag, `aria-valuenow`/readout show the
  nearest detent while the thumb is still between stops; the committed value only changes
  on release. If your app live-applies the setting (e.g. text size previewing as you
  drag), apply the *previewed* detent on change, not the raw float.
- **Grabbing mid-spring cancels the spring** (`pointerdown` kills the rAF and zeroes
  velocity). A settle that fights the next grab is the fastest way to make this feel
  cheap. Same for keyboard during a settle.
- **No-JS / simple case:** ship `<input type="range" step="1" min="0" max="3">` with a
  `<datalist>` for ticks. It steps during the drag instead of snapping on release, but it
  is honest, accessible, and free. Upgrade to this recipe only when the feel matters.
- **Vertical sliders** are the same math with `clientY` and an inverted ratio; keep the
  44px hit width and put the bubble to the side. Do not rotate a horizontal slider with
  CSS transforms — pointer math and focus rings both break subtly.

## Mobile / touch

- **44px minimum, both axes.** The recipe's hit zone is 44px tall with a 26px visual
  thumb inflated to a 44px target via `::after`. A 24px track zone is the documented
  floor in some systems; on a phone it is a miss factory. Keep ≥8px clear space between
  stacked sliders' hit zones so adjacent rows don't steal touches.
- `touch-action: none` on the slider is load-bearing: without it the browser claims the
  horizontal drag for scrolling/zoom gestures and the thumb stutters or the page pans.
  The trade-off is that a drag starting on the slider cannot scroll the page — correct
  for a control, and another reason the hit zone should not be taller than 44px.
- **Pointer capture** (`setPointerCapture`) means a fingertip sliding off the track
  vertically — normal, since the finger hides the thumb — keeps dragging instead of
  dropping the value. The bubble sits above the thumb precisely so the finger doesn't
  cover the readout.
- Haptic tick: `navigator.vibrate(8)` on entering a detent/snap point, coarse pointers
  only, once per entry. It is a garnish — iOS Safari ignores it — so the visual tick
  pulse must carry the feedback alone. Never vibrate continuously while stuck.
- Test at 320px wide: four detent labels (Low/Medium/High/Ultra) must not collide; if
  they do, drop middle labels and keep ticks + bubble + output.

## Accessibility

- **Real slider semantics:** `role="slider"`, `tabindex="0"`, `aria-valuemin/max/now`,
  and `aria-valuetext` in human form ("High, 1080p" — a screen reader announcing "2 of 3"
  for quality is useless). The label comes from `aria-labelledby`; ticks, bubble and thumb
  are `aria-hidden` decoration.
- **Keyboard is a first-class path, not a fallback:** Arrows step (one detent in A, one
  unit in B), Shift+Arrow and PageUp/PageDown jump 10× in B, Home/End hit the ends.
  Keyboard and typed input **bypass magnetism** — from a stuck 50, ArrowRight reaches 51
  in one press; trapping keyboard users in snap points is an accessibility bug, not a
  feature.
- The value is never bubble-only: a persistent `<output>` (A) or the paired number input
  (B) shows it at rest, at full contrast, without hover or drag. The bubble is a drag
  aid; the output is the record.
- Focus ring wraps the thumb (`:focus-visible` box-shadow), visible against both track
  states, and is never replaced by the bubble appearing. Fill vs track and thumb border
  keep ≥3:1 against the panel.
- `prefers-reduced-motion: reduce`: snap still happens (it is function), but instantly —
  no spring travel, no tick pulse, no bubble slide, no vibration. Enforced in both layers:
  JS checks the media query before springing/pulsing, CSS removes transitions/animations.
- Announce sparingly: do not put `aria-live` on the output — a screen reader already
  announces `valuetext` changes on the focused slider; a live region would double-speak
  every tick during a drag.

## Performance

- Rendering is one custom property: `--p` drives fill (`transform: scaleX`), thumb and
  bubble (`left: calc(var(--p) * 100%)`). No layout thrash; `getBoundingClientRect` is
  read once per pointer event, which is the minimum for value-from-position math.
- The spring is a single rAF loop that exists only during the 180–280ms settle and is
  cancelled by grab/keyboard; idle cost is zero. No scroll listeners, no observers.
- Ticks are ≤20 tiny spans per slider. A panel of ten sliders is still trivial DOM.
- If a panel re-renders values from outside (sync, undo), call the returned `set()` —
  it springs to the new value so the user sees what changed; use instant set under
  reduced motion (handled inside).
- Pointermove fires faster than frames on some devices; because each move only writes
  `--p` and text, the browser coalesces it. Only add rAF-throttling if profiling shows
  text/layout cost — e.g. a live preview re-rendering on every move, which should
  subscribe to commit/preview-change, not raw moves.

## Do / Don't

- Do choose the model by whether the value may rest between stops (router above), and
  label every detent in model A — an unlabelled detent is a mystery stop.
- Do keep the snap radius in pixels (8–10px enter, ~16px leave) so the feel survives
  responsive widths, and pulse the tick once per entry.
- Do pair model B with a number input and let keyboard/typing bypass magnetism; exact
  values must always be reachable without fighting the pull.
- Don't force detents onto a continuous value or snapPoints onto named settings —
  wrong-model sliders are worse than plain ones.
- Don't step the thumb *during* a model-A drag (that is just `step` with extra code);
  free drag + release spring is the whole point.
- Don't stack a second craft detail on the thumb (tilt, trail, glow pulse on drag):
  the snap and its tick pulse are the detail.
- Don't hide the resting value in the bubble, announce via `aria-live`, or shrink the
  hit area below 44px to fit a denser panel — drop a row instead.

## Combination notes

Router — which slider/gesture skill is this?

| Ask | Skill | Why |
|---|---|---|
| Button/link leaning toward the cursor | `magnetic-button` | Cursor attraction on a control; no value, no track — unrelated despite the name |
| Checkout/upload steps shown as dots or a bar | `progress-stepper` | Display of position in a flow; nothing is dragged or set |
| Swipe a row to reveal actions; pull past the edge and bounce back | `swipe-actions` / `elastic-overscroll` | Gestures on content, not value-setting on a track |
| Plain continuous value, exact landing anywhere | Native `<input type="range">` | Free, accessible; magnetism would only add friction |
| Value pulled to named settings or round numbers on a track | **`magnetic-slider`** (this) | Detent release-snap (A) or sticky snapPoints (B) with ticks, bubble, keyboard/ARIA |

- **Micro-interactions router:** add the row "settings slider that snaps to stops/round
  values → `magnetic-slider`". Budget is the micro layer: several per panel are fine,
  one craft detail per component, settle ≤280ms — it must never become a page-level
  effect. A hero control that needs spectacle is a different job; the sliders below it
  stay quiet and exact.
- Composes with a live preview beside the panel (text size, brightness) as long as the
  preview updates on previewed-detent/commit change, not raw pointermove. Composes with
  segmented controls for a neighbouring binary choice; do not make the same setting both.
- Does not compose with drag-reorder or swipe gestures on the same row — one horizontal
  drag, one meaning.

## What changed from the reel claim

The Charles Liu reel shows the idea — release anywhere and the thumb snaps to the nearest
setting — but its internals were not observable, so nothing here is attributed to it:
radius, spring values and drag behaviour are synthesis. Two things this skill adds that
the reel does not claim: the **two-model router** (detent release-snap for named settings
vs sticky snapPoints with hysteresis for continuous values, following Dialtone's
documented snapPoints-vs-step split, opened and read; boseui/Biscotti/dialkit parameters
are snippet-level), and the live-grade contract around it — pointer capture, tick pulse,
readout bubble plus persistent output, full keyboard/ARIA with magnetism bypass, 44px
touch target, paired number input, and reduced-motion instant snap. The honesty guard
for reuse: present this as "magnetic slider, parameters tuned for settings panels",
never as a recreation of the reel's exact effect.
