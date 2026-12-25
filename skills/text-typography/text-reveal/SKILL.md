---
name: text-reveal
description: Build a trailing-line text reveal — a 2–4 line greeting or headline where each line rises from behind a clipped mask (yPercent 110→0, expo.out) and the second line trails 60–120ms behind the first, overlap ratio 0.1–0.2, once on arrival, never scrubbed. Includes a blur-focus mode (pack #12): headline chars sharpen from blur(12–20px) to 0 with a 24–45ms stagger, plus an SVG gooey focus tier — mask rise is editorial, blur focus is cinematic/tech. Use for greetings, hero headline+subline and section title+standfirst; image cards unmasking is mask-reveal, a paragraph inking under scroll is 10-scroll-text-reveal, and reduced motion gets the text immediately. Includes an answer-stream mode (pack #13): streaming tokens queue and only new words fade in (180ms, 15ms stagger, caret, aria-busy), plus static word-fade tokens.
---

# Text Reveal

A greeting that fades in as one block is the AI default. The **craft detail is the trail**: line one rises from behind an invisible clipped edge, and line two follows 60–120ms later *while line one is still moving* — small stagger relative to duration (overlap ratio ≈ 0.1–0.2), long expo.out tail, so the eye reads a cascade settling in reading order, not two events and not one block. Stagger ≥ duration reads as a slideshow; stagger 0 reads as a block. The trail lives in the settle, not just the start.

This is a micro-interaction: a small entrance for a text block, repeatable per section. It belongs to the micro-interactions router layer — pick it for greeting/header blocks, not as a page hero effect.

## When to use

- Greeting/header blocks ("Morning, Charles / 2 reels go out at 10 AM"), hero headline + subline, section title + standfirst, empty-state heading + hint, onboarding step title + body.
- 2–4 lines total, where the trailing line is the secondary one — the trail reinforces reading order.

## When NOT to use

- Image cards unmasking on scroll — that's `mask-reveal` (clip-path + photo settle), which explicitly excludes text blocks.
- A manifesto paragraph inking word-by-word under the scrollbar — that's `10-scroll-text-reveal` (scroll-scrubbed, reversible). This skill is time-based, once-only, line-level.
- More than ~4 lines: line stagger makes the block feel slow. Use one block fade, or word stagger for a headline.
- Text the user is waiting to read under time pressure (errors, prices, form labels), or re-running on every data refresh — first mount / route change only.
- If line 2 is the important line, don't trail it; reveal together.
- Scrubbing or re-triggering on scroll-up. Entrance fires once and completes whether or not the user scrolls.

## Reference examples (researched 2026-12-12)

- **Good Fella Lab — GSAP Text Animation: SplitText Guide** (opened in full): line-mask pattern `yPercent:110 → 0`, duration 1.0, stagger 0.1, `expo.out`; word blur variant `blur(4px)`, y:20, 0.5s, stagger 0.04; wait for `document.fonts.ready`; aria-label/aria-hidden fix; reduced-motion gate. https://lab.good-fella.com/blog/gsap-text-animation-splittext-guide
- **Skillopedia — kinetic-typography** (snippet): per-fragment 400–600ms, line stagger 60–100ms, easeOutExpo `cubic-bezier(0.16,1,0.3,1)`, mask child `translateY(110%)→0` over 0.6s, line 2 delay 0.08s. https://www.skillopedia.ai/skills/kinetic-typography
- **Annnimate — Split text reveal with GSAP** (snippet): `mask:'lines'`, `yPercent:100`, 0.8s, `expo.out`, pre-built paused timeline. https://annnimate.com/learn/text/split-text-reveal
- ⚠️ Honesty note: Charles Liu's internals are not observable from the reel; the UI-greeting compression (0.45–0.6s) is labelled synthesis from the bands above.

## Design tokens

| Token | Value |
|---|---|
| Unit | Lines (2–4); words only for headlines; chars never for a greeting |
| Mask | wrapper `overflow:hidden/clip`; line `translateY(110%) → 0` |
| Duration per line | 0.6–1.0s display; 0.45–0.6s UI greeting |
| Stagger (the trail) | 0.08–0.12s display; 0.06–0.09s UI; overlap ratio 0.1–0.2 |
| Ease | `expo.out` / `cubic-bezier(0.16,1,0.3,1)`; `power3.out` softer |
| Blur variant | `blur(4–8px)→0`, `y 12–20px→0`, opacity 0→1, per line |
| Blur-focus mode | per char `blur(12–20px)→0` (≈0.18em [S], cap 24px; phone cap 14px), opacity 0→1, optional `y 8–16px→0` / `scale 1.04→1`, stagger 24–45ms (phone 18ms), 0.7–1.0s, `power3.out`/`expo.out`; total ≤1.4s for ≤40 chars |
| Trigger | mount, or `top 85%` if below fold; once; never scrub |
| Total settle | ≈0.7–1.1s display; time-to-readable ≤ ~1s |
| Reduced motion | text present immediately (≤150ms fade max) |

## Build recipe

Complete working example, no library needed: lines are real text in clipped wrappers, hidden state applied by JS only (no-JS and reduced-motion visitors get plain legible text).

```html
<header class="greeting" id="greeting">
  <span class="line-mask"><span class="line line-1">Morning, Charles</span></span>
  <span class="line-mask"><span class="line line-2">2 reels go out at 10 AM</span></span>
</header>

<style>
  .greeting { font-family: system-ui, sans-serif; }
  .line-mask {
    display: block; overflow: hidden;
    /* room for descenders (g/y/p) so tails aren't shaved at rest */
    padding-bottom: .12em; margin-bottom: -.12em;
  }
  .line { display: block; will-change: transform; }
  .line-1 { font-size: clamp(28px, 5vw, 44px); font-weight: 650; }
  .line-2 { font-size: clamp(15px, 2.4vw, 18px); color: #5b6472; }

  /* Hidden state exists ONLY when JS adds .is-armed */
  .greeting.is-armed .line {
    transform: translateY(110%);
  }
  .greeting.is-in .line {
    transform: translateY(0);
    transition: transform .85s cubic-bezier(0.16, 1, 0.3, 1); /* expo.out */
  }
  .greeting.is-in .line-2 { transition-delay: .1s; }  /* the trail */
  /* UI greeting register: swap in .55s duration + .07s delay */

  @media (prefers-reduced-motion: reduce) {
    .greeting .line { transform: none !important; transition: none !important; }
  }
</style>

<script>
  const greeting = document.getElementById('greeting');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  async function revealGreeting() {
    if (reduced.matches) return;              // plain text, immediately
    await document.fonts.ready;               // measure/settle with real font
    greeting.classList.add('is-armed');       // JS-only hidden state
    requestAnimationFrame(() => requestAnimationFrame(() => {
      greeting.classList.add('is-in');        // lines rise, line 2 trails
      greeting.addEventListener('transitionend', () => {
        greeting.querySelectorAll('.line')
          .forEach(l => l.style.willChange = 'auto');
      }, { once: true });
    }));
  }
  revealGreeting();

  // Below-the-fold variant: arm first, then observe once —
  // const io = new IntersectionObserver(([e]) => {
  //   if (e.isIntersecting) { revealGreeting(); io.disconnect(); }
  // }, { rootMargin: '0px 0px -15% 0px' });  // ≈ top 85%
  // io.observe(greeting);
</script>
```

Soft variant (blur/rise instead of mask): lines start `opacity:0; translate:0 16px; filter:blur(6px)` and resolve with the same stagger — blur sells "focusing" rather than "sliding", at filter-paint cost. Apply per line, not per word, or the greeting becomes a word cascade (that's text-state-swaps territory). GSAP SplitText route: `type:'lines'`, `mask:'lines'`, `yPercent:110`, `duration:1.0`, `stagger:0.1`, `ease:'expo.out'`, `split.revert()` after settle; line splits are fragile on resize — use `autoSplit`/`observeChanges` (GSAP 3.13+, SplitText free since 3.13) or re-split on resize. Hand-authored line wrappers (recipe above) avoid all of that when copy is known.

## Blur-focus mode (pack #12)

Router inside this skill: **mask rise = editorial** (greetings, section titles, the recipe above); **blur focus = cinematic/tech** (one display headline per viewport, letters sharpening like a focus pull). Same slot — headline entrance, once on enter, staggered, never scrubbed (a focus pull is a timed beat, not a scroll position). This is the one place per-char splitting is allowed here, and only for a headline: never body copy, never a greeting, never more than one headline per viewport. (`10-scroll-text-reveal` also blurs, but that's scrubbed word ink-in for manifesto paragraphs — different owner.)

Split the headline into char spans (`aria-hidden` spans + sr-only/aria-label real text, revert after settle so text stays selectable). Each char: `filter: blur(12–20px) → 0`, `opacity 0→1`, optional `y 8–16px→0` or `scale 1.04→1`, stagger 24–45ms [S], duration 0.7–1.0s, ease `power3.out`/`expo.out`. Blur start scales with font size — ~0.18em [S], cap 24px — and total reveal stays ≤1.4s for ≤40 chars; compress the stagger for longer headlines rather than letting it sprawl. On complete, clear `filter` and `will-change` entirely: `blur(0)` still costs a repaint layer, and blur layers are expensive.

```js
// Blur-focus mode: chars sharpen one by one. Vanilla WAAPI, no library.
// el = headline element; hidden state is JS-applied only.
async function blurFocusReveal(el) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; // sharp text immediately
  await document.fonts.ready;
  const text = el.textContent;
  el.setAttribute('aria-label', text);
  el.textContent = '';
  const fontPx = parseFloat(getComputedStyle(el).fontSize) || 48;
  const phone = innerWidth < 768;
  const blurPx = Math.min(phone ? 14 : 24, Math.max(12, fontPx * 0.18));
  const chars = [...text].map((ch) => {
    const s = document.createElement('span');
    s.textContent = ch === ' ' ? '\u00A0' : ch;
    s.setAttribute('aria-hidden', 'true');
    s.style.display = 'inline-block';
    s.style.opacity = '0';
    el.appendChild(s);
    return s;
  });
  // Compress stagger so the whole reveal stays <= 1.4s.
  const duration = 850;
  const stagger = Math.min(phone ? 18 : 36, Math.max(8, (1400 - duration) / Math.max(1, chars.length - 1)));
  const anims = chars.map((s, i) => {
    s.style.willChange = 'filter, opacity, transform';
    return s.animate(
      [
        { filter: `blur(${blurPx}px)`, opacity: 0, transform: 'translateY(12px) scale(1.04)' },
        { filter: 'blur(0px)', opacity: 1, transform: 'translateY(0) scale(1)' },
      ],
      { duration, delay: i * stagger, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'forwards' }
    );
  });
  await Promise.all(anims.map((a) => a.finished.catch(() => {})));
  el.textContent = text; // revert split: selectable, no filter/will-change left behind
  el.removeAttribute('aria-label');
}
```

**Award tier — SVG gooey focus.** Instead of CSS fog, run the line through an SVG filter: `feGaussianBlur` + `feColorMatrix` alpha threshold (×20, −8) so letters blob together while blurred instead of fogging, and animate `stdDeviation` 50→0 per line (opacity untouched). It reads as liquid type condensing into letters. Reserve it for a single hero line — the filter region repaints the whole line every frame — and remove the filter attribute on complete, same as the CSS mode.

References (snippet-level, reel internals not claimed): Codrops Trionn BlurTextReveal (SplitText chars, stagger 0.08, blur+opacity, reduced-motion centralised) https://tympanus.net/codrops/2026/07/15/the-architecture-behind-trionn-coordinating-gsap-three-js-lenis-and-web-audio/ · Codrops bleibtgleich gooey blur (`feGaussianBlur` + `feColorMatrix` 20/−8, `stdDeviation` 50→0) https://tympanus.net/codrops/2026/09/23/bleibtgleich26-a-180-turn-from-brutalism-to-minimalism/

## Mobile / touch

Same effect, compressed: duration −20–30%, stagger 0.05–0.08s. Drop the blur variant first on mobile (filter cost on low-end Android); mask + transform/opacity is compositor-cheap and safe. Blur-focus mode on phone: cap blur at 14px, stagger 18ms, keep char count low — filter animation repaints, so promote only during the tween and remove the filter at the end. Reduced motion: sharp text immediately, no split.

## Accessibility

- Lines stay real text nodes — screen readers read the greeting normally; no aria surgery needed for hand-authored lines.
- If you split programmatically (SplitText chars/words), set `aria-label` with the full string on the container and `aria-hidden="true"` on fragments, and revert splits after settle so text is selectable/copyable.
- Hidden initial state is JS-applied only, gated by the reduced-motion check *before* hiding — no-JS and reduced-motion both get legible text.
- Transient partial opacity/blur during the trail is fine; the resting state must meet normal contrast — never leave line 2 dim.

## Performance

Transform/opacity only = compositor-cheap. Blur is the expensive channel: small areas, short durations, drop on mobile/low-power. `will-change` only during the animation, removed after (recipe does this). Don't arm many blocks at load; reveal near viewport.

## Do / Don't

- ✅ Stagger small against duration (overlap 0.1–0.2); expo.out long tail.
- ✅ Pad the mask wrapper so descenders aren't clipped at rest.
- ✅ Fire once on arrival; complete even if the user scrolls away.
- ❌ Fade the whole block (the default this skill exists to replace).
- ❌ Stagger ≥ duration (slideshow), per-char greeting, or scrubbed lines.
- ❌ Blur-focus on body copy, more than one headline per viewport, or leaving `blur(0)`/`will-change` on after settle.
- ❌ Hide text in default CSS — a JS failure must never blank the greeting.

## Combination notes

Micro layer, chosen by the `micro-interactions` router for greeting/header blocks. Router rule: *image unmasks = mask-reveal · paragraph inks under scroll = 10-scroll-text-reveal · greeting lines trail in on arrival = text-reveal.* Pairs with `skeleton-reveal` (greeting resolves when data lands — one blur owner per element) and `shimmer-text` (status line under the greeting). One craft detail per component: the trail is this block's detail.

## What changed from the reel claim

The reel's detail — second line trailing — is confirmed as standard premium practice (stagger 0.08–0.1s in every reference). What research added: the overlap-ratio rule that makes the trail read as cascade rather than sequence, descender-clip protection, fonts-ready gating, and the router boundary against mask-reveal and scroll-text-reveal. Charles's exact values are not observable.

**Pack #12 verdict (2026-12-21):** blur-in text (research `08-blur-in-text.md`) is a **variant of this skill, not a standalone** — same headline-entrance slot (once, staggered) as the masked line rise, and `10-scroll-text-reveal` already owns scrubbed blur for paragraphs. New material folded in as the Blur-focus mode above: per-char focus-pull parameters and the SVG gooey tier. Router: mask rise = editorial, blur focus = cinematic/tech.

## Answer-stream mode (pack #13)

For a streaming AI answer (or any text arriving token by token): queue incoming
tokens and reveal at a steady rate — **only new words animate**, earlier text never
re-animates, and a half-received last word is held until complete. Each new word
fades in over **180ms** with a **15ms stagger** within a burst and a ~1px rise [S];
reveal rate ~60 tokens/s (char mode ~240/s) [S]. An optional caret follows the last
token (blink 500/500ms, hides when done). Reserve min-height so the block does not
jump as it grows. Accessibility: sr-only full text or `aria-live="polite"` with
`aria-busy="true"` until the stream completes; reduced motion shows words without
fade. Static variant (whole text known, reveal once): word spans, opacity 0→1
(+ optional blur 8–12px→0, y +4–18px→0), duration **700–900ms**, stagger
**60–140ms**, ease `cubic-bezier(.16,1,.3,1)`; cap total delay ~0.3s on long text
by shrinking the stagger. Router: *AI still working = `shimmer-text` · answer
arriving = answer-stream mode · headline entrance = mask rise / blur-focus.*
Reference opened: TentUI Stream Text (queue, 180ms/15ms, caret, aria); other
values synthesis [S], reel internals not claimed.

```html
<p id="answer" aria-live="polite" aria-busy="true" style="min-height:4.5em"></p>
<script>
const el = document.getElementById('answer');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const queue = []; let timer = null;
function pushTokens(text) { queue.push(...text.split(/(\s+)/).filter(Boolean)); drain(); }
function drain() {
  if (timer) return;
  timer = setInterval(() => {
    const tok = queue.shift();
    if (tok === undefined) { clearInterval(timer); timer = null; return; }
    const s = document.createElement('span');
    s.textContent = tok;
    if (!reduced && tok.trim()) s.animate(
      [{ opacity: 0, transform: 'translateY(1px)' }, { opacity: 1, transform: 'none' }],
      { duration: 180, easing: 'ease-out' });
    el.append(s);
  }, 1000 / 60);
}
function finishStream() { el.setAttribute('aria-busy', 'false'); }
</script>
```

**Pack #13 verdict (2026-12-25):** staggered fade-in (research
`06-staggered-fade-in.md`) is a **variant of this skill, not a standalone** — same
word-unit stagger family. Folded in as the answer-stream mode above.
