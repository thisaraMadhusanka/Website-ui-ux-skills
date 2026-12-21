---
name: error-shake
description: "Build a form error shake whose amplitude decays (\u22128/+7/\u22125/+3/\u22121px over 400ms) so it reads as a human head-shake, not a robotic alarm, always paired with red border, icon and a fix-it message wired with aria-invalid and aria-describedby. Use for failed validation on submit or blur; never shake on every keystroke, never without a text message, and never under reduced motion."
---

# Error Shake

The primary motion is trivial — wiggle the field. The **craft detail is decay**: three equal shakes read as a machine alarm, but a shake that loses energy (−8 → +7 → −5 → +3 → −1 → 0) reads as a person shaking their head "no". That smaller last shake is the whole effect. The shake itself communicates nothing, though: it is an attention pointer, and the error is carried by the border, icon and a message that says how to fix it, all landing *with* the shake, not after it.

This is a micro-interaction: component-level, many per page is fine, one craft detail per component. It belongs to the micro-interactions router layer — pick it when a form exists, not as a page hero.

## When to use

- Validation failure on submit or on blur (field completed): email format, required field left empty at submit, wrong code, declined value.
- Login / payment forms where the whole card may shake (amplitude up to 10–12px, ≤500ms) when the failure is about the whole form, not one field.
- Multiple invalid fields: shake each, staggered ~70ms top-to-bottom, leading the eye down the fix list.

## When NOT to use

- While typing. Validating (and shaking) before the user has finished entering is hostile; NN/g: validate after field completion. Exception: live rule checklists (password strength), which show rules, not shakes.
- As the only error signal. Motion + colour alone fails WCAG 3.3.1 — there must be a text message identifying the error and, per 3.3.3, suggesting the fix.
- For non-error attention ("look at this promo"). Shaking means "wrong"; spending it elsewhere devalues the signal.
- Under `prefers-reduced-motion`: no shake at all — static border, icon and message carry it.
- Vertical shake or rotation >0.5°. Rotation reads playful; errors are not playful.

## Reference examples (researched 2026-12-12)

- **WhatTheFrontend — Error shake** (opened): 0.4s keyframes, ±8px peak, remove class on `animationend` so it can re-fire, disable under reduced motion, pair with text error + `aria-invalid`. https://www.whatthefrontend.com/effects/error-shake/
- **Motion library — error shake** (snippet): decaying keyframes 0.4s ease-in-out, −7/+6/−5/+3px — the craft pattern found in the wild. https://motion-library.natsapp.workers.dev/motions/error-shake/
- **NN/g — 10 Design Guidelines for Reporting Errors in Forms** (snippet): inline validation after completion, message next to the field, explicit/polite/precise/constructive, colour + iconography/subtle animation for scanning. https://www.nngroup.com/articles/errors-forms-design-guidelines/
- **CodeFronts — CSS shake animations** (snippet): `:user-invalid` zero-JS variant, multi-field stagger 70ms, every demo pairs motion + colour + border + `aria-invalid`. https://codefronts.com/motion/css-shake-animation/
- ⚠️ Honesty note: Charles Liu's reel shows the decreasing shake; his exact keyframes are not observable. Values here come from the equivalents above.

## Design tokens

| Token | Value |
|---|---|
| Amplitude sequence | −8 / +7 / −5 / +3 / −1 / 0 px (decaying — the craft detail) |
| Small / PIN inputs | scale sequence to ~4px peak |
| Whole-card shake | 10–12px peak, only for whole-form failure |
| Duration | 400ms per field; ≤500ms whole form |
| Easing | ease-in-out overall (per-segment decay approximates shortening swings) |
| Multi-field stagger | ~70ms, top → bottom |
| Message entrance | 200–300ms fade/slide, persists until fixed |
| Error styling | red border + soft ring/tint + icon, lands with the shake |
| Reduced motion | shake off entirely; border + icon + text remain |

## Build recipe

Complete working example: email field, validates on submit and on blur-after-touch, clears the error as soon as the value becomes valid.

```html
<form id="signup" novalidate>
  <div class="field" id="emailField">
    <label for="email">Email</label>
    <div class="control">
      <input id="email" name="email" type="email" autocomplete="email"
             placeholder="name@example.com">
      <span class="field-icon" aria-hidden="true">!</span>
    </div>
    <p class="field-error" id="emailError" hidden></p>
  </div>
  <button type="submit">Create account</button>
</form>
<p class="visually-hidden" role="alert" id="formAlert"></p>

<style>
  .field { max-width: 360px; }
  .control { position: relative; }
  .control input {
    width: 100%; box-sizing: border-box; padding: 12px 36px 12px 12px;
    border: 1.5px solid #b6bcc6; border-radius: 10px; font: inherit;
  }
  .field-icon {
    position: absolute; right: 10px; top: 50%; translate: 0 -50%;
    width: 18px; height: 18px; border-radius: 50%;
    background: #d92d20; color: #fff; font-size: 12px; font-weight: 700;
    display: grid; place-items: center; opacity: 0; scale: .6;
    transition: opacity .2s ease-out, scale .2s ease-out;
  }
  .field-error { color: #b42318; font-size: 14px; margin: 6px 2px 0;
    animation: error-in .25s ease-out; }
  @keyframes error-in { from { opacity: 0; translate: 0 -3px; } }

  .field.is-invalid input {
    border-color: #d92d20;
    box-shadow: 0 0 0 3px rgba(217, 45, 32, .15);
  }
  .field.is-invalid .field-icon { opacity: 1; scale: 1; }

  /* The craft detail: amplitude DECAYS. Equal ±8px swings read robotic. */
  .field.is-shaking .control { animation: error-shake .4s ease-in-out; }
  @keyframes error-shake {
    0%, 100% { transform: translateX(0); }
    15% { transform: translateX(-8px); }
    35% { transform: translateX(7px); }
    55% { transform: translateX(-5px); }
    75% { transform: translateX(3px); }
    90% { transform: translateX(-1px); }
  }
  .visually-hidden { position: absolute; width: 1px; height: 1px;
    overflow: hidden; clip-path: inset(50%); white-space: nowrap; }

  @media (prefers-reduced-motion: reduce) {
    .field.is-shaking .control { animation: none; }
    .field-error { animation: none; }
    .field-icon { transition: none; }
  }
</style>

<script>
  const form = document.getElementById('signup');
  const field = document.getElementById('emailField');
  const input = document.getElementById('email');
  const error = document.getElementById('emailError');
  const alertBox = document.getElementById('formAlert');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let touched = false;

  const valid = () => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());

  function showError(message) {
    field.classList.add('is-invalid');
    input.setAttribute('aria-invalid', 'true');
    input.setAttribute('aria-describedby', 'emailError');
    error.textContent = message;
    error.hidden = false;
    if (!reduced.matches) {
      // Re-trigger cleanly on every failed attempt:
      field.classList.remove('is-shaking');
      void field.offsetWidth;              // restart the animation
      field.classList.add('is-shaking');
    }
  }
  function clearError() {
    field.classList.remove('is-invalid', 'is-shaking');
    input.removeAttribute('aria-invalid');
    input.removeAttribute('aria-describedby');
    error.hidden = true;
  }
  field.addEventListener('animationend', () =>
    field.classList.remove('is-shaking'));

  input.addEventListener('blur', () => {
    if (!touched && !input.value) return;  // don't scold an untouched field
    touched = true;
    if (!valid()) showError('Enter an email like name@example.com.');
  });
  input.addEventListener('input', () => {
    if (field.classList.contains('is-invalid') && valid()) clearError();
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    touched = true;
    if (!valid()) {
      showError('Enter an email like name@example.com.');
      alertBox.textContent = 'There is a problem: enter a valid email.';
      input.focus();                        // first invalid field gets focus
    } else {
      clearError();
      alertBox.textContent = '';
      form.submit();                        // or your real submit handler
    }
  });
</script>
```

Multi-field: collect invalid fields, call `showError` on each with `setTimeout(..., i * 70)`, focus the first, and put a summary in the `role="alert"` region ("2 fields need attention") for long forms — supplementing, never replacing, the inline messages.

## Mobile / touch

Same shake; 6px peak is plenty on a phone. Put `overflow-x: clip` on the form container so a full-width field shaking ±8px cannot create horizontal page scroll. Keep the user's typed value — never clear a field as punishment. Focus moving to the first invalid field also scrolls it into view; use `focus({ preventScroll: false })` default behaviour deliberately, or `scrollIntoView({ block: 'center' })` for long forms.

## Accessibility

- `aria-invalid="true"` on the field only after a failed attempt — not on empty required fields before submit.
- Message linked with `aria-describedby` (or `aria-errormessage`); announced on submit via a pre-existing `role="alert"` region, polite live region for blur-time inline errors.
- Message says how to fix ("Enter an email like name@example.com"), not just "Invalid" (WCAG 3.3.1 identification, 3.3.3 suggestion).
- Never colour or motion alone: border + icon + text. Icon is `aria-hidden` decoration; the text carries the meaning.
- Reduced motion: shake removed entirely (CSS above); everything else identical.

## Performance

Transform-only keyframes — compositor-cheap, no library needed. GSAP yoyo/repeat actually fights the decay detail (equal amplitude) unless hand-keyframed; CSS keyframes are the right tool. Remove the shaking class on `animationend` so no stale state lingers.

## Do / Don't

- ✅ Decay the amplitude; let the last shake be visibly smaller.
- ✅ Land border + icon + message with the shake; persist until corrected; clear on input once valid.
- ✅ Re-fire on every failed submit (remove class + reflow + re-add).
- ❌ Equal-amplitude shakes, >500ms, or shaking on each keystroke.
- ❌ Shake without a text message, or a message that vanishes on a timer.
- ❌ Clear the user's input, or shake fields that are actually valid.

## Combination notes

Micro layer, chosen by the `micro-interactions` router when a form exists. Pairs naturally with `checkbox-check` (same form, success-side draw), `success-check` (the positive counterpart after a corrected submit) and `toast` (form-level outcome). Router rule: *validation failed and the user must notice + fix = error-shake, always with a text message; never shake for non-error attention.* One craft detail per component — the shake is this field's detail; don't also bounce its label.

## What changed from the reel claim

The reel's claim is the decreasing shake itself, and research confirmed it exists in the wild (−7/+6/−5/+3px decaying keyframes). What the reel doesn't show is the contract around it: NN/g timing (validate after completion, not while typing), the message/icon/ARIA wiring that actually communicates the error, re-trigger mechanics, and reduced-motion removal. Charles's exact keyframe values are not observable; the sequence here is from researched equivalents.
