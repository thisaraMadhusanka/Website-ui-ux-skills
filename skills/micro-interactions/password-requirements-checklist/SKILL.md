---
name: password-requirements-checklist
description: "Build a new-password field with a live requirements checklist \u2014 2\u20135 rules visible upfront in neutral pending state, each ticking live in 180\u2013240ms as it is satisfied and reverting quietly in 120\u2013160ms when broken, never red and never shaking while typing. Use for signup and password-reset forms. Requirements are hard pass/fail and separate from any strength meter, announcements fire only on threshold crossings, and a failed submit composes with error-shake naming the first unmet rule."
---

# Password Requirements Checklist

The craft detail is **timing doctrine**: rules are shown before they can be failed, and they tick live as they are satisfied. The pending state is neutral grey — unmet is not failed until a submit attempt — so the user is guided instead of scolded. This is the one input where live-while-typing feedback is correct, the named exception to validate-on-blur.

This is one micro-interaction only, routed by the `micro-interactions` layer — many per page are fine, one craft detail per component. It borrows the tick language of `checkbox-check` at 16px and composes with `error-shake` on failed submit.

## When to use

- Signup, password reset, and change-password forms with hard composition or length rules.
- Other rule-bound inputs by extension — username format, code format — where 2–5 synchronous predicates define validity. Password is the flagship.

## When NOT to use

- Login fields. Never show requirements (or which rule failed) on sign-in — that leaks policy and helps guessing. Login failure is one generic message.
- As a strength meter. Requirements are pass/fail gates; strength (zxcvbn-style advice bar + band text) is a separate optional layer. Conflating them is the classic bug — a password can meet every rule and still be weak, and the UI must not claim otherwise.
- Composition-rule theatre. NIST SP 800-63B favours length plus breach screening over symbol/uppercase puzzles. Prefer few, meaningful rules — length first — over a long checklist that trains `Password1!`.
- Hiding rules behind a link, tooltip, or info icon. If a rule can fail the submit, it is visible before typing.
- Celebrating. No confetti on a password field; the all-met moment is a quiet settle.

## Reference examples (researched 2026-12-14)

Honesty note — Shiv's internals are not observable and are never claimed; parameters come from the equivalents below, all read at snippet/search-extract level.

- **JS Form Validation — Live Password Requirements Checklist** (snippet): one rule table drives checklist + `setCustomValidity` + tests; update on `input`; `aria-describedby` wiring; no live region per keystroke; 2–5 rules; neutral pending before typing (no red crosses on an empty field); network rules (breach check) as a pending item after debounce. https://www.js-form-validation.com/validating-common-input-types/password-validation-patterns/live-password-requirements-checklist/
- **NN/g — Password Creation** (snippet): show rules upfront and keep them visible while the field is selected; allow unmasking via show-password toggle; a strength meter motivates stronger passwords. https://www.nngroup.com/articles/password-creation/
- **Client-Side Form — Accessible Password Strength Meters** (snippet): requirements vs strength are different things; state in text ("Met:" / "Not met:") not colour alone; announce only threshold crossings; NIST SP 800-63B favours length + breach screening; allow paste. https://www.client-side-form.com/accessibility-and-error-ux/aria-live-regions-for-form-errors/accessible-password-strength-meters/

## Design tokens

| Token | Value |
|---|---|
| Rules | 2–5 hard predicates; optional strength advice kept separate |
| States | pending neutral grey → met (tick); failed styling only after submit |
| Tick flip / revert | 180–240ms ease-out pop or stroke draw / 120–160ms, no shake, no red flash |
| Encoding | colour + icon + text prefix, triple-encoded always |
| Reveal | visible upfront, or expand on focus 200–250ms if space is tight |
| Network rule | breach/common check debounced 400–600ms or on blur, shown as checking |
| Announcements | threshold crossings only ("All requirements met"), throttled |

## Build recipe

Complete working example — one rule table drives the checklist, validity, and the submit message.

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Password Requirements Checklist</title>
<style>
  * { box-sizing: border-box; }
  body { font-family: system-ui, sans-serif; margin: 0; padding: 32px 20px; color: #16181d; }
  form { max-width: 380px; margin: 0 auto; }
  label { font-weight: 600; display: block; margin-bottom: 8px; }
  .field { display: flex; gap: 8px; }
  input { flex: 1; min-height: 44px; padding: 0 12px; font: inherit;
          border: 1px solid #c9ccd4; border-radius: 10px; }
  input[aria-invalid="true"] { border-color: #dc2626; }
  #toggle { min-width: 44px; min-height: 44px; border: 1px solid #c9ccd4;
            border-radius: 10px; background: #fff; cursor: pointer; font: inherit; }
  .rules { list-style: none; margin: 12px 0 0; padding: 0; }
  .rules li { display: flex; align-items: center; gap: 8px; padding: 3px 0;
              font-size: 14px; color: #6b707c; transition: color 180ms ease-out; }
  .rules .icon { width: 16px; height: 16px; flex: none; display: grid; place-items: center;
                 border-radius: 999px; border: 1.5px solid #c9ccd4; font-size: 10px; color: transparent;
                 transition: background 180ms ease-out, border-color 180ms ease-out, transform 180ms ease-out; }
  .rules li.is-met { color: #15803d; }
  .rules li.is-met .icon { background: #16a34a; border-color: #16a34a; color: #fff;
                           animation: pop 200ms ease-out; }
  .rules li.is-failed { color: #dc2626; }
  .rules li.is-failed .icon { border-color: #dc2626; color: #dc2626; }
  @keyframes pop { 0% { transform: scale(.6); } 100% { transform: scale(1); } }
  .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  #message { min-height: 20px; color: #dc2626; font-size: 14px; }
  button[type="submit"] { width: 100%; min-height: 44px; margin-top: 8px; border: 0;
                          border-radius: 10px; background: #4f46e5; color: #fff;
                          font: inherit; font-weight: 600; cursor: pointer; }
  @media (prefers-reduced-motion: reduce) {
    .rules li, .rules .icon { transition: none; animation: none; }
  }
</style>
</head>
<body>
<form id="form" novalidate>
  <label for="password">Create password</label>
  <div class="field">
    <input id="password" name="password" type="password" autocomplete="new-password"
           aria-describedby="rules message">
    <button id="toggle" type="button" aria-pressed="false">Show</button>
  </div>
  <ul class="rules" id="rules"></ul>
  <p id="message" role="alert"></p>
  <p class="sr-only" aria-live="polite" id="announcer"></p>
  <button type="submit">Create account</button>
</form>
<script>
  const input = document.getElementById('password');
  const list = document.getElementById('rules');
  const message = document.getElementById('message');
  const announcer = document.getElementById('announcer');
  const toggle = document.getElementById('toggle');
  let submitted = false;
  let wasAllMet = false;

  // One rule table drives checklist, validity and messages.
  const rules = [
    { id: 'length', label: 'At least 12 characters', test: v => v.length >= 12 },
    { id: 'letter', label: 'Contains a letter', test: v => /[A-Za-z]/.test(v) },
    { id: 'number', label: 'Contains a number', test: v => /\d/.test(v) }
  ];
  list.innerHTML = rules.map(r =>
    `<li data-rule="${r.id}"><span class="icon" aria-hidden="true">✓</span>` +
    `<span><span class="sr-only">Not met: </span>${r.label}</span></li>`).join('');
  const items = [...list.children];

  function evaluate() {
    const value = input.value;
    let firstUnmet = null;
    rules.forEach((rule, i) => {
      const met = rule.test(value);
      if (!met && !firstUnmet) firstUnmet = rule;
      items[i].classList.toggle('is-met', met);
      items[i].classList.toggle('is-failed', !met && submitted);
      items[i].querySelector('.sr-only').textContent = met ? 'Met: ' : 'Not met: ';
    });
    const allMet = !firstUnmet;
    if (allMet && !wasAllMet) announcer.textContent = 'All requirements met';
    wasAllMet = allMet;
    return firstUnmet;
  }
  input.addEventListener('input', () => {
    evaluate();
    if (submitted && !evaluate()) { message.textContent = ''; input.removeAttribute('aria-invalid'); }
  });
  toggle.addEventListener('click', () => {
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    toggle.textContent = show ? 'Hide' : 'Show';
    toggle.setAttribute('aria-pressed', String(show));
    input.focus();
  });
  document.getElementById('form').addEventListener('submit', e => {
    e.preventDefault();
    submitted = true;
    const firstUnmet = evaluate();
    if (firstUnmet) {
      input.setAttribute('aria-invalid', 'true');
      message.textContent = 'Password needs: ' + firstUnmet.label.toLowerCase() + '.';
      input.focus();
    } else {
      message.textContent = '';
      input.removeAttribute('aria-invalid');
      announcer.textContent = 'Password accepted';
    }
  });
  evaluate();
</script>
</body>
</html>
```

Doctrine notes:

- **Neutral until submit.** Unmet rules are grey with an empty circle, never red crosses on an empty field. Red (`is-failed`) appears only after a submit attempt — that is the difference between guidance and scolding.
- **Asymmetry.** Ticking in pops at 180–240ms; breaking a rule by deleting reverts quietly and faster, no shake, no red flash.
- **All-met settle.** When every rule is met the list may collapse or fade to a single "Password meets requirements" line on blur; keep it visible while focused or non-empty-and-invalid. Never confetti.
- **Network rules** (breach/common-password screening) are a pending checklist item — "checking…" after a 400–600ms debounce or on blur — never a blocker on typing.
- Paste is always allowed, `autocomplete="new-password"` is set, and there is no silent max-length truncation.

## Mobile / touch

Checklist sits under the field at ≥14px text with fixed height, so live ticking never resizes layout under the virtual keyboard. Scroll the field into view on focus so the list and submit are not pushed off-screen unnoticed. Show-password toggle is ≥44px and returns focus to the field.

## Accessibility

- `aria-describedby` points at the checklist container so rules are heard on field entry; per-rule state is text ("Met:" / "Not met:" visually-hidden prefixes), never colour or icon alone.
- No `aria-live` per keystroke. Announce only threshold crossings that matter ("All requirements met") via a polite region, throttled.
- `aria-invalid` only after a submit attempt or blur-with-value, not while first typing. Error message plus checklist together satisfy WCAG 3.3.1 / 3.3.3.
- Show/hide toggle is a real button with `aria-pressed`, and focus returns to the input after toggling.
- Reduced motion — ticks swap instantly, checklist appears without height animation.

## Performance

Trivial — DOM class flips on `input`, predicates are O(n) on a short string. Debounce any network rule and never block typing on it.

## Do / Don't

- Do show rules upfront and keep them visible while the field is focused.
- Do keep pending neutral; don't paint unmet rules red before a submit attempt.
- Do name the first unmet rule in the submit message.
- Don't shake, flash, or scold while typing — failed validation theatre belongs to submit (`error-shake`).
- Don't merge requirements and strength into one bar, and don't block paste.

## Combination notes

Micro layer, routed by `micro-interactions` — many per page fine, one craft detail per component; this skill owns the new-password field. Compose with `error-shake` on failed submit (shake + message naming first unmet rule, checklist stays visible), `checkbox-check` tick language at 16px, and `icon-swap` if the show/hide glyph animates. Router disambiguation — *failed validation = error-shake; rules being satisfied live = password-requirements-checklist.*

## What changed from the reel claim

Shiv's reel shows hidden rules failing at submit (WITHOUT) vs live ticking feedback (WITH); his implementation is not observable and is not claimed. The existing `error-shake` skill already named live rule checklists as its exception but carried no recipe — this skill is that exception, built from the cited equivalents. Rule choice follows the NIST direction in the sources (length first, few rules) rather than maximal composition puzzles.
