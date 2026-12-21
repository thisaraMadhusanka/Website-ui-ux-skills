---
name: number-pop-in
description: "Build a number pop-in or odometer digit reel \u2014 an inline UI value (balance, price, stat, cart total) changes digit by digit, each changed digit popping, or rolling in a 1em overflow-hidden window over a 0\u20139 strip (duplicated 0 for 9\u21920 wrap, gradient-masked reel depth), with a stagger instead of the whole number hard-swapping or plainly counting. Use on value change or first in-view, 500\u2013800ms per digit pop / 1.2\u20131.6s odometer roll, stagger 0.04\u20130.09s, only changed digits move, separators stay static; scroll-scrubbed odometer only for marketing stat sections. Never for headline message boards (split-flap), never announce ticking counters to screen readers, and reduced motion means the instant final value."
---

# Number Pop-in

The primary motion is a number changing value — any AI build gives you that, usually as a hard text swap or a plain count-up tween. The secondary craft detail it skips: **each digit moves separately, staggered**, so 65.05 → 77.05 reads as a physical object updating (units first, like a carry rippling through), with a small spring overshoot on landing. The stagger is the whole effect; a whole-number fade is not this skill.

This is a micro-interaction, not a hero effect. Many can live on one page (every balance, price and stat), but each component gets exactly one craft detail — if the number pops, the card around it does not also bounce. Route page-level decisions through the `micro-interactions` router skill.

## When to use

- Balances, prices, cart totals, scores, follower counts — any inline value that changes because of a user action or fresh data.
- Hero stats on first scroll into view (once), at the slower 1.2–1.6s register.
- Frequent live updates, shortened to 300–400ms and interruptible (a new value retargets mid-flight).

## When NOT to use

- Headline message boards spelling words/numbers in fixed cells — that is `09-split-flap` (mechanical drum, no bounce). Router rule: board spells messages = split-flap; number value changes in UI = number-pop-in.
- Ticking clocks / timers updating every second — constant digit theatre is noise; swap plainly or roll only the seconds.
- Values the user is typing or editing — never animate under the caret.
- Scroll-scrubbed counters for UI numbers. Scrub (odometer recipe, mode b) belongs to marketing stat sections with a 150–250vh runway, not components.

## Reference examples (researched 2026-12-12)

Honesty note: Charles Liu's reel demo (65.05 → 77.05) is not linked, so his internals were not observable; every parameter below comes from these public equivalents, read at search-extract level.

- **NumberFlow** (Maxwell Barvian; via Prism UI docs) — per-digit spin, spinTiming 750ms, transformTiming 500ms ease-out, trend direction, Intl formatting, reduced-motion respected: https://www.prismui.tech/docs/components/number-flow
- **Spring Number Flow** — 750ms duration, 350ms opacity, spring overshoot, 0.25em mask: https://www.aaezekiel.co/notes/spring-number-flow
- **MadeForAward Odometer Counter** — 1.5s, stagger 0.07s/digit, only changed digits move, screen-reader plain number: https://www.madeforaward.com/ui/text/odometer-counter
- **DiMaac Odometer** — 1.6s, stagger 0.06s, static separators, mask-faded edges: https://ui.dimaac.com/components/odometer
- **GSAP Vault Odometer Ticker** — place-keyed reels, carry travel, sr-only readout, reduced-motion instant: https://gsapvault.com/ui-elements/odometer-number-ticker
- Pack #12 (Den Kravchu reel, odometer digit reels; reel internals not claimed, synthesis labelled [S] in research): rolling odometer CSS [snippet, MIT] — reel structure, tabular-nums, stagger ceiling, overshoot ease: https://goodhandover.co.uk/web-effects/rolling-number-counter/ ; scroll-synced odometer [snippet] — progress×digit formula, sticky window, masks: https://webdevpuneet.com/ui-snippets/scroll-number-odometer/ ; odometer counter [snippet] — Intl formatting, rebuild on shape change, IntersectionObserver once, reduced motion: https://www.webtopic.com/counters/odometer-rolling-counter/

## Design tokens

| Token | Value |
|---|---|
| Digit duration | 500–800ms UI value change; 1.2–1.6s hero stat; 300–400ms frequent live updates |
| Stagger | 0.04–0.08s per digit pop (0.06–0.07 canonical), units-first; odometer cascade 40–90ms/digit, ≤120ms ceiling (above feels sluggish on 7 digits) |
| Pop (variant B) | scale 0.6 → 1, y 0.3em → 0, blur 4px → 0, spring overshoot, landing scale ≤ 1.08 |
| Roll window (variant A, odometer) | 1em window (1–1.2em line box), 0–9 strip + duplicated 0, `translateY(calc(var(--d)*-1em))` (= −10% of the 10em strip), gradient mask top/bottom, tabular-nums mandatory |
| Easing | pop: spring (stiffness ~170, damping ~20) or expo/power3.out; odometer: overshoot `cubic-bezier(.22,1.24,.36,1)` mechanical settle, or damped ease for dashboard weight |
| Changed digits only | yes — currency, separators, decimal point, suffix never animate |
| Total budget | ≤ ~900ms for a UI value change |
| Reduced motion | instant final value |

Pick one sub-mechanic: **A) digit roll / odometer reel** (1em window + 0–9 strip, direction = sign of change) for stats and dashboards — full recipe below; **B) digit pop** (scale/y/blur swap) for small UI numbers where a full roll is theatre.

## Build recipe — B) digit pop

Self-contained vanilla HTML/CSS/JS. Digits are place-keyed spans; only changed places animate; formatting characters are static spans; width is reserved with tabular figures so nothing shifts.

```html
<p class="balance" aria-hidden="true" id="balanceVisual"></p>
<span class="sr-only" id="balanceSr">$65.05</span>
<button id="payBtn" type="button">Simulate payment</button>

<style>
  .balance{
    font: 600 2rem/1.2 system-ui, sans-serif;
    font-variant-numeric: tabular-nums; /* reserve width, no layout shift */
    display:flex; margin:0;
  }
  .balance .digit{
    display:inline-block; will-change: transform, opacity, filter;
  }
  .balance .digit.pop{ animation: digitPop 650ms cubic-bezier(.22,1.4,.36,1) both; }
  @keyframes digitPop{
    from{ transform: translateY(.3em) scale(.6); opacity:0; filter: blur(4px); }
    70% { transform: translateY(-.02em) scale(1.08); opacity:1; filter: blur(0); }
    to  { transform: translateY(0) scale(1); opacity:1; filter: blur(0); }
  }
  .sr-only{ position:absolute; width:1px; height:1px; overflow:hidden;
            clip:rect(0 0 0 0); white-space:nowrap; }
  @media (prefers-reduced-motion: reduce){
    .balance .digit.pop{ animation:none; }
  }
</style>

<script>
  const visual = document.getElementById('balanceVisual');
  const sr = document.getElementById('balanceSr');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fmt = new Intl.NumberFormat('en-US',
    { style:'currency', currency:'USD' });
  let current = 65.05;

  // Render as place-keyed spans; separators/currency are static.
  function render(value, animateFrom){
    const text = fmt.format(value);
    const prev = animateFrom == null ? null : fmt.format(animateFrom);
    visual.textContent = '';
    // Stagger units-first: count digit places from the right.
    const digitTotal = (text.match(/\d/g) || []).length;
    let digitIndex = 0;
    [...text].forEach((ch, i) => {
      const span = document.createElement('span');
      span.textContent = ch;
      if (/\d/.test(ch)) {
        span.className = 'digit';
        const placeFromRight = digitTotal - 1 - digitIndex++;
        const changed = !prev || prev[prev.length - 1 - (text.length - 1 - i)] !== ch;
        if (changed && !reduced.matches) {
          span.classList.add('pop');
          span.style.animationDelay = (placeFromRight * 60) + 'ms'; // 0.06s stagger
          span.addEventListener('animationend',
            () => { span.classList.remove('pop'); span.style.willChange = 'auto'; },
            { once:true });
        }
      }
      visual.appendChild(span);
    });
    sr.textContent = text; // plain formatted value for assistive tech
  }

  function setValue(next){
    const from = current;
    current = next;
    render(next, from);
  }

  render(current, null); // initial paint, no animation
  document.getElementById('payBtn').addEventListener('click',
    () => setValue(current + 12));
</script>
```

Notes: re-rendering on each change keeps it interruptible — a new value replaces in-flight spans and the latest value wins. Stagger and changed-only rules are identical for variant A.

## Build recipe — A) odometer digit reels (full recipe, pack #12)

Each digit is a 1em `overflow:hidden` window holding a vertical 0–9 strip
plus a duplicated 0 at the end (11 cells) so 9→0 rolls forward onto the
duplicate, then snaps transition-free back to position 0 — never a reverse
spin through 8…1 [S]. Showing digit `d` is
`transform: translateY(calc(var(--d) * -1em))` (equivalently −10% of the
10em 0–9 strip; −1em stays correct with the duplicated cell).
`font-variant-numeric: tabular-nums` is mandatory or column widths jitter.
Separators/currency are static spans between windows. Top/bottom gradient
masks on the window give reel depth (digits fade as they leave). Final
value lives in sr-only text, windows `aria-hidden`, announce the committed
value once, never ticking. Rebuild the windows when the formatted shape
changes (digit count/separators, via `Intl.NumberFormat`); otherwise reuse
columns so only changed digits move.

Two drive modes: **(a) value-change** — roll to the new total, only changed
digits move, direction = sign of change (recipe below), 1.2–1.6s, cascade
40–90ms/digit left-to-right or units-last, ≤120ms/digit ceiling;
**(b) scroll-scrub** — marketing stats only: position =
`progress × finalDigit` per column, recomputed from scroll inside a
150–250vh runway [S] with a sticky stat block, reverse exact, optional
`Math.floor` for click-into-place. Carry realism: lower places travel
further/faster (10:1 gearing in pure-CSS counters) — in scrub mode that
means deriving each column from `progress × finalValue ÷ placeValue`
mod 10 instead of the flat per-digit product when true carry matters.
Transform only, no layout; `will-change` only during the roll.

```html
<p class="odo" aria-hidden="true" id="odoVisual"></p>
<span class="sr-only" id="odoSr">12,480</span>

<style>
  .odo{font:600 3rem/1 system-ui,sans-serif;display:flex;margin:0;
    font-variant-numeric:tabular-nums} /* mandatory: no width jitter */
  .odo .win{height:1em;overflow:hidden; /* 1em window, 1-1.2em line box */
    -webkit-mask-image:linear-gradient(180deg,transparent,#000 18%,#000 82%,transparent);
            mask-image:linear-gradient(180deg,transparent,#000 18%,#000 82%,transparent)}
  .odo .strip{display:flex;flex-direction:column;
    transform:translateY(calc(var(--d,0) * -1em));
    transition:transform 1.4s cubic-bezier(.22,1.24,.36,1)} /* mechanical settle;
    swap a damped ease for dashboard weight */
  .odo .strip span{height:1em;line-height:1;text-align:center}
  .odo .sep{align-self:flex-end}
  .sr-only{position:absolute;width:1px;height:1px;overflow:hidden;
    clip:rect(0 0 0 0);white-space:nowrap}
  @media (prefers-reduced-motion:reduce){.odo .strip{transition:none}}
</style>

<script>
  const odoVisual = document.getElementById('odoVisual');
  const odoSr = document.getElementById('odoSr');
  const odoReduced = matchMedia('(prefers-reduced-motion: reduce)');
  const odoFmt = new Intl.NumberFormat('en-US');
  let odoShape = '', odoCols = [], odoValue = 12480;

  function odoBuild(text){ /* rebuild only when formatted shape changes */
    odoVisual.textContent = ''; odoCols = [];
    [...text].forEach(ch => {
      if (/\d/.test(ch)) {
        const win = document.createElement('span'); win.className = 'win';
        const strip = document.createElement('span'); strip.className = 'strip';
        [...'01234567890'].forEach(d => { /* duplicated 0: 9->0 wrap cell */
          const cell = document.createElement('span'); cell.textContent = d;
          strip.appendChild(cell);
        });
        strip.style.setProperty('--d', ch); strip.dataset.pos = ch;
        win.appendChild(strip); odoVisual.appendChild(win);
        odoCols.push(strip);
      } else {
        const sep = document.createElement('span');
        sep.className = 'sep'; sep.textContent = ch; /* static separator */
        odoVisual.appendChild(sep);
      }
    });
    odoShape = text.replace(/\d/g, '#');
  }

  function odoSet(next){ /* mode (a): value-change roll */
    const text = odoFmt.format(next);
    const dir = Math.sign(next - odoValue) || 1;
    if (text.replace(/\d/g, '#') !== odoShape) odoBuild(text); /* shape change: rebuild at final digits, new column has no previous */
    const digits = text.match(/\d/g) || [];
    odoCols.forEach((strip, i) => {
      const target = +digits[i];
      const prev = +strip.dataset.pos % 10;
      if (target === prev && +strip.dataset.pos !== 10) return; /* unchanged: still */
      strip.style.willChange = 'transform';
      strip.style.transitionDelay = (i * 60) + 'ms'; /* 40-90ms cascade, <=120 ceiling */
      if (odoReduced.matches) {
        strip.style.setProperty('--d', target); strip.dataset.pos = target;
      } else if (dir > 0 && prev === 9 && target === 0) {
        strip.style.setProperty('--d', 10); strip.dataset.pos = 10; /* onto duplicated 0 */
        strip.addEventListener('transitionend', () => {
          strip.style.transition = 'none';
          strip.style.setProperty('--d', 0); strip.dataset.pos = 0;
          requestAnimationFrame(() => { strip.style.transition = ''; });
        }, { once:true });
      } else if (dir < 0 && prev === 0 && target === 9) {
        strip.style.transition = 'none'; /* park on duplicated 0, roll down to 9 */
        strip.style.setProperty('--d', 10); strip.dataset.pos = 10;
        void strip.offsetHeight; /* reflow so the snap is not animated */
        strip.style.transition = '';
        strip.style.setProperty('--d', 9); strip.dataset.pos = 9;
      } else {
        strip.style.setProperty('--d', target); strip.dataset.pos = target;
      }
      if (!odoReduced.matches) strip.addEventListener('transitionend',
        () => { strip.style.willChange = 'auto'; }, { once:true });
      else strip.style.willChange = 'auto';
    });
    odoValue = next;
    odoSr.textContent = text; /* committed value, announced once at most */
  }

  odoBuild(odoFmt.format(odoValue)); /* initial paint at final digits */

  /* Mode (b): scroll-scrub (marketing stat in a 150-250vh runway, sticky
     block). progress 0..1 from the runway; reverse is exact. Drop the
     transition while scrubbing; Math.floor gives click-into-place. */
  function odoScrub(progress){
    const digits = (odoFmt.format(odoValue).match(/\d/g) || []).map(Number);
    odoCols.forEach((strip, i) => {
      strip.style.transition = 'none';
      const pos = odoReduced.matches ? digits[i] : progress * digits[i];
      strip.style.setProperty('--d', pos); /* or Math.floor(pos) to click */
    });
  }
</script>
```

Scrub wiring: passive scroll listener + rAF, `progress` = runway scrolled
fraction clamped 0–1; under reduced motion call `odoScrub(1)` once (final
digits, slots preserved). Cap digits ~7 on phone [S]; scales with
font-size. Perf is trivial — transform only.

## Mobile / touch

Same timings, optionally at the short end (500ms). No hover dependency — trigger is value change or first in-view (IntersectionObserver, once). Reserve width with tabular figures so surrounding layout never jumps on narrow screens. Odometer scales with font-size; cap ~7 digits on phone [S]; scroll-scrub runway 150–250vh [S] or it feels rushed.

## Accessibility

- Animated digits are `aria-hidden="true"`; a visually hidden plain formatted value carries the real number (recipe does both).
- `aria-live="polite"` only for meaningful, user-caused changes (a transaction result) — never for ticking/auto-refreshing counters, which become announcement spam.
- Final value present in DOM text for no-JS/SEO; the visual spans are progressive enhancement.
- `prefers-reduced-motion`: instant final value, no pop, no blur, odometer strips jump with no transition (slots preserved) — all references agree on this.

## Performance

Transform/opacity/filter on ≤ ~12 digit spans; `will-change` only during the animation and removed on `animationend`. One render per value change; no per-frame JS. Avoid animating container width — tabular figures prevent the shift instead.

## Do / Don't

- Do stagger units-first; it reads as a carry and feels mechanical in a good way.
- Do animate only changed digits — unchanged digits moving reads as a slot machine.
- Don't animate separators, currency symbols or suffixes.
- Don't overshoot past scale ~1.08 on landing; bigger reads cartoonish for money.
- Don't pair with a bouncing card or counting colour flash on the same component — one craft detail per component.
- Don't reverse-spin 9→0 through the strip — duplicated-0 wrap cell, then snap.
- Don't exceed ~120ms/digit cascade on a 7-digit odometer — sluggish, not mechanical.

## Combination notes

Micro layer: many number-pop-ins per page is fine; stagger across a stat row (each number starts ~80ms after the previous) rather than firing all at once. Pairs naturally with `text-state-swaps` (label says "Payment received" while the balance pops) and `confetti-burst` on a completed purchase — but if confetti fires, keep the pop short. The `micro-interactions` router decides which components earn the detail.

## What changed from the reel claim

The reel shows the pop and names the stagger; it does not publish timings. Durations, the 0.06–0.07s canonical stagger, pop geometry (scale 0.6, y 0.3em, blur 4px) and the roll-window dimensions are synthesised from the references above, not measured from Charles Liu's demo. "Counts up" in the reel caption is loose wording — the crafted version is per-digit pop/roll, not a proxy count-up tween.

- Pack #12 verdict (Den Kravchu reel, odometer digit reels): **variant of
  this skill, not a new skill** — mechanic A was already named here
  (odometer window + 0–9 strip, MadeForAward/DiMaac/GSAP Vault refs,
  stagger 0.06–0.07s) but only pop (B) had a recipe. A is now promoted to
  the full recipe above: reel structure, duplicated-0 wrap handling,
  gradient masks, value-change and scroll-scrub drive modes. Reel
  internals not claimed; pack-#12 parameters are [snippet]/synthesis [S]
  as labelled. Split-flap remains message boards.
