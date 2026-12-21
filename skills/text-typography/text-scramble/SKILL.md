---
name: text-scramble
description: "Build a text scramble (decode) effect \u2014 headline letters churn through random glyphs, then lock in one by one behind a front sweeping left to right, with the unresolved glyphs rendered as a muted noise layer. Use for ONE headline, name, role-rotator or nav/CTA rollover on technical, precise, underground-feeling brands. Monospace uppercase by default, strings \u2264 ~40 chars on one line, duration 1\u20132.5s with ease \"none\", and under prefers-reduced-motion there is no scramble at all \u2014 the final text appears instantly. The scrambling layer is always aria-hidden with the real text available to assistive tech."
---

# Text Scramble

A headline resolves out of noise: every character cycles through random glyphs while a lock front sweeps across the string — everything behind the front is final text, everything ahead of it churns — until the whole line has locked in, left to right. It reads as a system decoding its own output: technical, precise, a little underground. The glyphs that haven't locked yet are not decoration at full strength; they sit in a muted "dud" layer so the eye tracks the locked text, not the noise.

This skill is one effect only. For a full page, combine it with at most 3–4 other effects from the packs (one hero effect maximum) — and this one is seasoning on a headline, never the hero effect itself and never body copy.

## When to use

- A portfolio or studio headline / name treatment — the GetLayers "Creative Director" pattern: one display line over an ambient background.
- Role/word rotators ("Designer → Developer → Director") where each new phrase decodes in, with a calm hold between cycles.
- Nav links and CTA rollovers, in the short form (~0.6–1s): the library docs literally recommend it — "great for rollovers".
- Any brand whose voice is terminal, hacker, lab, or broadcast-system — the charset *is* the voice (see tokens).

## When NOT to use

- Body copy, long strings, or anything over ~40 characters / one line. The effect is per-character DOM churn; long strings are a legibility and performance failure.
- Critical information as the *only* copy (prices, names, deadlines) without the accessible real-text layer — and even then, think twice.
- Proportional display fonts you refuse to compromise on: every glyph swap changes character width, so the line jitters and can re-wrap mid-scramble. Monospace exists in this recipe for a functional reason.
- Looping on a timer, or re-scrambling on every scroll pass. Once on entry, or on deliberate hover — phrase rotation is the only sanctioned loop.
- Under `prefers-reduced-motion` — never, in any softened form (see Accessibility).

## Reference examples (researched 2026-12-10)

- **GetLayers — Creative Director** (the reel's reference; Portfolio template whose catalogue description foregrounds its molten-red, film-grain background — the scramble is the headline treatment riding on top of that separate ambient effect): https://getlayers.ai/layer/creative-director — ⚠️ honesty note: GetLayers layer pages expose catalogue copy only to a fetch; the demo does not render, so no charset, duration or lock-order parameter is claimed from GetLayers itself. The left-to-right lock behaviour is from the reel, and every parameter below comes from the canonical implementations that follow.
- **Justin Windle — TextScramble (the classic implementation, 2016)** (the per-character queue almost every decode tutorial copies; unresolved chars in a muted `<span class="dud">`; demo in Roboto Mono): CodePen by Justin Windle, source mirrored at https://gist.github.com/crazy4groovy/ca6c81f13c4dffa72c1c57805a457bec
- **GSAP — ScrambleTextPlugin (official docs, read in full)** (the production-library model: directional lock as a tween property; free for commercial use since April 2025): https://gsap.com/docs/v3/Plugins/ScrambleTextPlugin/
- **GSAP Prompt Library T-08 — Custom Glyph Scramble** (maintained production pattern: ScrollTrigger "top 80%", duration 2.5s, speed 0.3, revealDelay 0.2, plus the dual-layer accessibility trick): https://gsap.brxprod.com/effects/t-08/
- **Annnimate — ScrambleText guide** (confirms `ease: "none"` and the reduced-motion + screen-reader patterns used below): https://annnimate.com/learn/text/scrambletext

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Default model | **Directional lock, left → right** (the reel / GSAP model) | A progress front sweeps the string; behind it locked, ahead of it churning. `rightToLeft` is the optional reversal. The Windle random-lock model (below) is the glitchier alternative, not the default. |
| Charset — classic | `!<>-_\\/[]{}—=+*^?#________` | 26 glyphs, underscore repeated 8× so blank-ish glyphs are statistically common — keeps noise density low instead of a solid block. |
| Charset — agency symbols | `` !@#$%^&*<>?/\|\{}[]~` `` | The T-08 default. Symbols = tech/hacker voice. |
| Charset — presets | `"upperCase"` (GSAP default), `"lowerCase"`, `"upperAndLowerCase"`, `"numbers"`, or any custom string (`"01"`, `"XO"`, katakana) | Same-case letters = editorial decode; binary = cliché unless the brand is literally about code. Choose the charset like a typeface. |
| Churn rate | GSAP `speed` **0.2–0.3** for premium/calm (default 1 is frantic); classic model refreshes each unresolved glyph with **p ≈ 0.28 per frame** | Too fast = TV static; too slow = characters feel stuck. ~17 glyph changes/sec per char is the classic restraint. |
| Duration | **1–1.5s** hover / short lines; **1.5–2.5s** headline reveal; hard ceiling ~3s | Past ~3s a reveal becomes a wait. Classic model self-limits to ~80 frames ≈ 1.3s at 60fps. |
| Reveal delay | 0 default; **0.2 of the tween** (T-08) up to ~0.5s of pure noise before the front starts | A beat of pure noise first makes the lock-in read as decoding rather than typing. |
| Ease | **`"none"` — never ease the lock front** | An easing curve fights the internal lock cadence (both production sources insist). |
| Trigger | Scroll-into-view (ScrollTrigger **"top 80%"** / IntersectionObserver), hover (short form), or text change (rotators) | One element at a time; stagger multiple lines as a sequence, never simultaneously. |
| Phrase hold | **≥ 800ms** calm after a phrase resolves before the next cycle (2s is calmer) | The only sanctioned loop. Pause rotation when off-screen. |
| Noise styling | Unresolved glyphs in a separate class (`.dud`), **muted ~40–55% strength** — resolved colour at reduced opacity, or a fixed muted grey | Never a second hue. On a coloured/moving ground (Creative Director's molten reds), noise = the resolved light tone, dimmer. |
| Type | **Monospace, uppercase**, one line, **≤ ~40 chars** | Roboto Mono is the classic demo face. Uppercase glyphs have uniform height and read as system output. |
| Classic-model window (fallback recipe) | Per char: `start = rand(0–40)` frames, `end = start + rand(0–40)` frames | The Windle model — random lock order. Use when a glitchier read is intended, or as the historical reference for the queue structure. |

## Build recipe

Structure: the headline carries two layers — a visually-hidden span with the **real final text** (what assistive tech and no-JS get) and an `aria-hidden` scrambling layer on top. The script below is the directional-lock model, hand-rolled, no library needed; the GSAP plugin variant is in the notes.

```html
<h1 class="scramble" data-scramble="CREATIVE DIRECTOR">
  <span class="sr-only">CREATIVE DIRECTOR</span>
  <span class="fx" aria-hidden="true"></span>
</h1>
```

```css
.scramble {
  font-family: "Roboto Mono", ui-monospace, monospace; /* mono is functional: no width jitter */
  text-transform: uppercase; letter-spacing: .02em;
}
.scramble .dud { opacity: .45; } /* the muted noise layer — never a second hue */
.sr-only {
  position: absolute; width: 1px; height: 1px; overflow: hidden;
  clip-path: inset(50%); white-space: nowrap;
}
```

```js
const CHARS = '!@#$%^&*<>?/|\\{}[]~`'; // agency-symbols charset (see tokens for alternatives)

class TextScramble {
  constructor(el) {
    this.el = el;
    this.frame = 0;
    this.raf = 0;
    this.resolve = null;
    this.update = this.update.bind(this);
  }
  setText(newText) {
    const oldText = this.current || '';
    const length = Math.max(oldText.length, newText.length);
    // Directional lock: char i locks at frame lockStart + i * framesPerChar.
    const framesPerChar = 3;                       // ~20 chars/sec of front travel
    this.queue = [];
    for (let i = 0; i < length; i++) {
      this.queue.push({
        to: newText[i] || '',
        from: oldText[i] || '',
        lock: 6 + i * framesPerChar,              // 6-frame pure-noise beat (reveal delay)
        char: '',
      });
    }
    this.frame = 0;
    cancelAnimationFrame(this.raf);
    return new Promise((res) => { this.resolve = res; this.raf = requestAnimationFrame(this.update); });
  }
  update() {
    let out = '';
    let locked = 0;
    for (const q of this.queue) {
      if (this.frame >= q.lock) {
        locked++;
        out += q.to === ' ' ? ' ' : q.to;
      } else {
        // Churn with restraint: refresh a glyph only ~28% of frames (Windle's p).
        if (!q.char || Math.random() < 0.28) {
          q.char = q.to === ' ' ? ' ' : CHARS[Math.floor(Math.random() * CHARS.length)];
        }
        out += q.to === ' ' ? ' ' : '<span class="dud">' + q.char + '</span>';
      }
    }
    this.el.innerHTML = out;
    this.current = this.el.textContent;
    if (locked === this.queue.length) { this.resolve(); return; } // loop stops dead — no idle rAF
    this.frame++;
    this.raf = requestAnimationFrame(this.update);
  }
}

// Gates: reduced motion means NO scramble — final text instantly.
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

document.querySelectorAll('[data-scramble]').forEach((h) => {
  const fx = h.querySelector('.fx');
  const finalText = h.dataset.scramble;
  if (reduced) { fx.textContent = finalText; return; }
  const scrambler = new TextScramble(fx);
  // Trigger once, when scrolled into view (the "top 80%" pattern).
  new IntersectionObserver(([entry], obs) => {
    if (!entry.isIntersecting) return;
    obs.disconnect();
    scrambler.setText(finalText);
  }, { rootMargin: '0px 0px -20% 0px' }).observe(h);
  // Hover re-run (short form) — for nav/CTA use; remove if the headline should fire once only.
  h.addEventListener('pointerenter', () => scrambler.setText(finalText));
});
```

Notes on the recipe:

- **GSAP variant:** if GSAP is already on the page, `gsap.to(el, { duration: 1.8, ease: "none", scrambleText: { text: finalText, chars: "!@#$%^&*<>?/|\\{}[]~`", speed: 0.3, revealDelay: 0.2 } })` is the same model with the plugin's bookkeeping (ScrambleTextPlugin, free since April 2025). Keep the dual-layer accessibility structure either way — the plugin rewrites `textContent`, so the real-text layer is still mandatory.
- **Rotator variant:** cycle phrases by awaiting `setText(next)` and holding **≥ 800ms** (2s is calmer) between phrases; pause the cycle when the element is off-screen.
- **Layout stability:** the element's box is the final string's box; monospace + the reserved box means zero layout shift. If a brand grotesque must be used, keep it uppercase, one short line, and accept slight jitter knowingly.
- **Spaces never scramble** in the recipe (they render as spaces in both states) — scrambling word gaps destroys word shape and readability.

## Mobile / touch replacement

- The effect needs no pointer, so it works on mobile — but trigger on **scroll-into-view**, not hover (there is no hover), and keep duration at the short end of the band.
- Tap targets never wait for a scramble: a link or button is clickable from frame zero, whatever its label is currently showing.
- Phrase rotation on mobile pauses when off-screen (battery and attention), and stops entirely under reduced motion.

## Accessibility

- `prefers-reduced-motion: reduce` = **do not scramble at all** — set the final text instantly. A screen of churning glyphs is exactly the class of motion the preference exists to stop; there is no "gentler scramble" variant.
- Screen readers: a naive implementation rewrites the text every frame and assistive tech can announce gibberish. The recipe's structure is the fix and is **mandatory, not optional**: scrambling layer `aria-hidden="true"`, real final text present from the start in the visually-hidden layer.
- Never scramble the only copy of critical information; the page must read identically with the final text simply present.
- Keep contrast discipline: the muted noise layer is transient, but locked text must meet normal contrast requirements at all times.

## Performance

- Cost is tiny at headline scale: one rAF loop rewriting one element for 1–2.5s, and it **stops dead** when the last character locks — no idle loop, ever.
- `innerHTML` rebuild per frame is fine at ≤ ~40 chars; beyond that it thrashes layout — which is one more reason for the length cap. (The GSAP model rewrites `textContent`, cheaper still.)
- Never run concurrent scrambles down a page: stagger multiple lines as one sequence (the GreenSock demo runs 5 lines as a timeline, not simultaneously).
- Kill or pause the loop when the element leaves the viewport mid-scramble.

## Do / Don't

- ✅ Do default to the directional left-to-right lock — it reads as intentional decoding; random lock reads as glitch.
- ✅ Do treat the charset as brand voice, and keep the noise layer muted in the same hue family.
- ✅ Do use monospace, uppercase, one short line — and reserve the final string's box.
- ✅ Do fire once on entry (or on deliberate hover), with a calm hold if phrases rotate.
- ❌ Don't ease the lock front, scramble body copy, or loop a headline on a timer.
- ❌ Don't ship it without the `aria-hidden` + real-text layer pair.
- ❌ Don't soften it for reduced motion — replace it with the final text, instantly.
- ❌ Don't run two scrambles at once, or let a tap target wait for its label to resolve.

## Combination notes

- Pairs well with: Halftone Shader (decode headline over a dot-field portrait — one "print + terminal" register), CRT Effect (scramble is the CRT hero's natural headline treatment — but keep CRT's flicker rules from pack #1), Text Roll on Hover (scramble for the one headline, roll for the quiet nav), Magnetic Button (the CTA stays calm while the headline performs).
- Clashes with: Split-Flap Display (two mechanical character displays — pick one character system per page), Scroll Text Reveal as a second headline treatment in the same viewport (two competing ways of reading the same line), Image Trail (pointer noise plus glyph noise is just noise).
- Page budget: a supporting effect. The hero effect owns the viewport; the scramble owns one line inside it.

## What changed from the reel's description

The reel's description — letters cycle through random characters, then lock in one by one left-to-right — is accurate, and research confirmed it names the *directional* model specifically. What research added: (1) **There are two lock-order models**, and the classic implementation (Windle, 2016) is not the reel's — it locks in *random* order with per-char windows of `rand(0–40)` frames; the skill defaults to the GSAP/reel directional model and keeps Windle's as the documented alternative. (2) **No parameters exist on the GetLayers page** (catalogue copy only, which actually foregrounds Creative Director's molten-red background, not the scramble) — the working numbers (speed 0.2–0.3, duration 1–2.5s, revealDelay ~0.2, charset sets, p ≈ 0.28 churn) come from the GSAP docs and the classic source. (3) The reel never mentions the non-negotiables production sources insist on: `ease: "none"`, monospace as a functional requirement, the muted `.dud` noise layer, the ~40-char ceiling, and the accessibility pair — `aria-hidden` scramble layer plus real text, and **zero** scramble under reduced motion.
