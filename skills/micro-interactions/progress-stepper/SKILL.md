---
name: progress-stepper
description: "Build a multi-step progress stepper whose connector fills between completed steps \u2014 current dot morphs number to check in about 200ms, the 2px connector draws toward the next dot over 320\u2013450ms, and the next dot pops only when the fill arrives, with a faster drain on the way back. Use for checkout, onboarding and wizard flows of 3\u20136 stages. Completed steps are tappable back, upcoming steps are never skippable, and reduced motion shows the final state instantly."
---

# Progress Stepper

The craft detail is the **connector fill**: progress is not dots changing colour independently, it is a path being drawn. When you advance, the current dot becomes a check, the line to the next dot fills, and only then does the next dot activate — causality and "how far have I come" read at a glance. Going back drains the connector faster than it filled, because retreat should feel lighter than progress.

This is one micro-interaction only, routed by the `micro-interactions` layer — many per page are fine, one craft detail per component. It borrows the tick-draw language of `checkbox-check` at marker scale.

## When to use

- Multi-stage flows — checkout, onboarding, application wizards, setup sequences — with 3–6 named stages.
- When users may legitimately go back to a completed stage to fix something.
- Vertical variant for long forms, with each step's body slot under its marker.

## When NOT to use

- A single measurable task (upload %, file processing) — that is a progress bar. Router rule — *single measurable task = progress bar; sequence of stages = progress-stepper; indeterminate = shimmer-text.*
- Interchangeable panels the user can visit in any order — that is a tablist, not a sequence.
- More than 6 steps horizontally, or long labels that cannot compress — go vertical or collapse to the phone summary.
- Fake partial fill. Filling a connector fractionally is only honest when a real measurable fraction exists (within-step completion); never animate fill to imply progress that did not happen.
- Marking a step complete when it has an error. The fill must never claim completion that did not happen — error steps get an alert marker and the connector into them stays unfilled.

## Reference examples (researched 2026-12-14)

Honesty note — Shiv's internals are not observable and are never claimed; parameters come from the equivalents below, all read at snippet/search-extract level.

- **WebDevPuneet — Multi-Step Progress Indicator** (snippet): three states (completed check + full connector / active glow ring `0 0 0 4px rgba(99,102,241,.18)` / pending grey), connector track+fill nested, fill `transition .4s ease`, completed steps clickable back, pending not skippable. https://webdevpuneet.com/ui-snippets/step-progress/
- **VibeBox Motion Stepper** (snippet): ordered list, 2px connectors, finished connector fills once on transform in 320ms, `aria-current="step"`, status in words, phone collapses to "Step 2 of 5" + segmented bar, reduced motion = filled state at once. https://motion.vibeboxph.com/app-ui/navigation/stepper
- **compose-timeline** (snippet): connectors can fill partially (progress 2.5 = halfway to next), dashed pending / solid reached, error state connector coloured. https://github.com/halilozel1903/compose-timeline/

## Design tokens

| Token | Value |
|---|---|
| Connector | 2px track (neutral), accent fill, `scaleX`/`scaleY` from completed end |
| Fill / drain | 320–450ms `cubic-bezier(0.16,1,0.3,1)` / 200–250ms ease-in |
| Sequence | check draw ~200ms → connector fill → next-dot pop at fill end −50ms |
| Markers | 28–36px; active ring 4px accent at ~18% alpha; pop scale ~1.1 |
| States | completed check / active ring / pending hollow / error alert |
| Steps | 3–6 horizontal; vertical or summary beyond that |
| Phone | "Step n of m" + segmented bar, or current label only |

## Build recipe

Complete working example — a four-step wizard header with Next/Back. State lives in one `current` index; classes drive every transition.

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Progress Stepper</title>
<style>
  * { box-sizing: border-box; }
  body { font-family: system-ui, sans-serif; margin: 0; padding: 32px 20px; color: #16181d; }
  .stepper { display: flex; list-style: none; margin: 0 auto 28px; padding: 0; max-width: 640px; }
  .step { flex: 1; position: relative; text-align: center; }
  /* connector track + fill, drawn from this step to the next */
  .step::before, .step::after {
    content: ""; position: absolute; top: 16px; left: calc(50% + 22px);
    width: calc(100% - 44px); height: 2px; background: #e3e5ea;
  }
  .step::after {
    background: #4f46e5; transform: scaleX(0); transform-origin: left;
    transition: transform 200ms ease-in; /* drain — faster */
  }
  .step:last-child::before, .step:last-child::after { display: none; }
  .step.is-done::after { transform: scaleX(1); transition: transform 400ms cubic-bezier(0.16,1,0.3,1); }
  .marker {
    position: relative; z-index: 1; width: 32px; height: 32px; margin: 0 auto;
    border-radius: 999px; border: 2px solid #c9ccd4; background: #fff; color: #8a8f9c;
    display: grid; place-items: center; font-size: 14px; font-weight: 600;
    transition: transform 200ms ease-out, background 200ms, border-color 200ms, color 200ms;
  }
  button.marker { cursor: pointer; padding: 0; font: inherit; }
  button.marker::after { content: ""; position: absolute; inset: -6px; } /* 44px hit area */
  .step.is-current .marker {
    border-color: #4f46e5; color: #4f46e5;
    box-shadow: 0 0 0 4px rgba(79,70,229,.18); transform: scale(1.1);
  }
  .step.is-done .marker { background: #4f46e5; border-color: #4f46e5; color: #fff; }
  .step.is-error .marker { background: #dc2626; border-color: #dc2626; color: #fff; }
  .label { display: block; margin-top: 8px; font-size: 13px; color: #8a8f9c; }
  .step.is-current .label, .step.is-done .label { color: #16181d; font-weight: 600; }
  .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  .panel { max-width: 640px; margin: 0 auto; }
  .nav { display: flex; gap: 12px; margin-top: 20px; }
  .nav button { min-height: 44px; padding: 0 20px; border-radius: 10px; border: 1px solid #c9ccd4;
                background: #fff; cursor: pointer; font: inherit; }
  .nav .primary { background: #4f46e5; border-color: #4f46e5; color: #fff; }
  @media (max-width: 560px) {
    .label { display: none; }
    .step.is-current .label { display: block; }
  }
  @media (prefers-reduced-motion: reduce) {
    .step::after, .marker { transition: none; }
    .step.is-current .marker { transform: none; }
  }
</style>
</head>
<body>
<ol class="stepper" id="stepper"></ol>
<section class="panel">
  <h2 id="panel-title" tabindex="-1"></h2>
  <p id="panel-body"></p>
  <div class="nav">
    <button id="back" type="button">Back</button>
    <button id="next" type="button" class="primary">Continue</button>
  </div>
</section>
<script>
  const steps = ['Account', 'Details', 'Payment', 'Done'];
  let current = 0;
  const list = document.getElementById('stepper');
  const title = document.getElementById('panel-title');
  const body = document.getElementById('panel-body');

  function render(moveFocus) {
    list.innerHTML = steps.map((name, i) => {
      const state = i < current ? 'is-done' : i === current ? 'is-current' : '';
      const status = i < current ? 'completed' : i === current ? 'current step' : 'upcoming';
      const glyph = i < current ? '✓' : String(i + 1);
      const marker = i < current
        ? `<button type="button" class="marker" data-go="${i}" aria-label="Back to step ${i + 1}, ${name}, completed">${glyph}</button>`
        : `<span class="marker" aria-hidden="true">${glyph}</span>`;
      const currentAttr = i === current ? ' aria-current="step"' : '';
      return `<li class="step ${state}"${currentAttr}>${marker}` +
             `<span class="label">${name}<span class="sr-only"> (${status})</span></span></li>`;
    }).join('');
    title.textContent = `Step ${current + 1} of ${steps.length}: ${steps[current]}`;
    body.textContent = 'Panel content for ' + steps[current] + '.';
    document.getElementById('back').disabled = current === 0;
    document.getElementById('next').disabled = current === steps.length - 1;
    if (moveFocus) title.focus({ preventScroll: true });
  }
  list.addEventListener('click', e => {
    const btn = e.target.closest('[data-go]');
    if (btn) { current = Number(btn.dataset.go); render(true); }
  });
  document.getElementById('next').addEventListener('click', () => {
    if (current < steps.length - 1) { current++; render(true); }
  });
  document.getElementById('back').addEventListener('click', () => {
    if (current > 0) { current--; render(true); }
  });
  render(false);
</script>
</body>
</html>
```

Sequence notes:

- Advancing flips the old current step to `is-done`, which starts its connector fill (400ms) while its marker becomes a check; the new current marker pops with the ring. To stage the pop exactly at fill end −50ms, add `transition-delay: 350ms` to the current marker's transform only on forward moves — in practice the overlapping version above reads as one gesture and is the common implementation.
- The drain is faster (200ms ease-in) than the fill — asymmetry is deliberate.
- Fill uses `transform: scaleX`, never width — the snippet height/width version layout-thrashes.
- Partial fill variant — set the fill's scale to a real fraction (e.g. `scaleX(0.5)`) only when within-step progress is genuinely measurable.

## Mobile / touch

Horizontal steppers compress — hide all labels except the current one (recipe does this under 560px), or collapse entirely to "Step 2 of 5: Details" plus a segmented bar. Completed markers keep a ≥44px hit area even at 32px visual size (the recipe's `::after` inset). Pending steps are never tappable — no skipping ahead. Vertical variant suits long forms, with the body slot under each step and `scaleY` connectors.

## Accessibility

- `<ol>` semantics — it is a sequence. `aria-current="step"` on the current item; every step's status in words ("completed", "current step", "upcoming") via visually-hidden text, because colour and check glyphs alone are not status.
- Only returnable (completed) steps are buttons, in tab order, labelled with where they go. Pending steps are inert text.
- Announce the step change by moving focus to the panel heading (the wizard standard, `tabindex="-1"`), or a polite live region if focus must stay put.
- Reduced motion — connector and check appear in final state instantly, no fill travel, no pop.
- It is not a tablist (sequence ≠ interchangeable panels) and not a `progressbar` unless it is a single measurable task.

## Performance

Trivial — transforms and opacity only, CSS transitions on class change, no JS animation loop. Reserve label space so activation never shifts layout.

## Do / Don't

- Do sequence it — check, then fill, then next dot. Simultaneous everything reads as a colour change, not a journey.
- Do drain faster than you fill.
- Do let users tap back to completed steps; don't make upcoming steps clickable.
- Don't fill a connector for a step that errored or was skipped.
- Don't fake partial progress.

## Combination notes

Micro layer, routed by `micro-interactions` — many per page fine, one craft detail per component; this skill owns the multi-step header. Compose with `checkbox-check` tick language inside markers, `error-shake` + inline messages when a step fails validation (error marker + unfilled connector), and `text-state-swaps` if the panel title swaps phrases. Router disambiguation — *single measurable task = progress bar; sequence of stages = progress-stepper; indeterminate = shimmer-text.*

## What changed from the reel claim

Shiv's reel shows disconnected dots (WITHOUT) vs connected completed steps (WITH); his implementation is not observable and is not claimed. Parameters come from the cited equivalents. One deliberate deviation from a source — the connector fill is taught as `transform: scaleX` rather than the snippet's height/width animation, because width animation layout-thrashes; the visual result is identical.
