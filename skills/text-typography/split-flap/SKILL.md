---
name: split-flap
description: "Build a split-flap (Solari) display \u2014 rows of mechanical character cells that flip through their drum to spell a message, for clocks, countdowns, rotating headlines and status boards. Use for ONE headline-scale board per page where \"something just changed / is live\" is the message. Authentic builds cycle forward through intermediate characters with gravity easing \u2014 no bounce \u2014 keep simultaneous flipping cells under ~50, and under reduced motion the value swaps instantly with a proper screen-reader readout."
---

# Split-Flap Display

Letters flip like an old airport departures board. Each character lives on a drum of hinged flaps; when the message changes, every changed cell steps **forward through its intermediate characters** — space, A, B, C… — one mini-flip per step, until it lands. Cells with further to travel keep flipping after their neighbours stop. That asynchronous settling, not any left-to-right delay, is the signature cascade.

This skill is one effect only. For a full page, combine it with at most 3–4 other effects from the pack (one hero effect maximum) — a split-flap board is a single display moment: one board, headline length, per page.

## When to use

- A clock or countdown (the flip-clock use is the most shipped form of the effect).
- A rotating headline or status line that changes on a cycle — departures, release boards, product status, "now showing".
- A schedule/status board in a hero or section header, framed as a physical object with a chassis and a caps mono label.
- An editorial/studio statement where the mechanical, concourse character *is* the brand voice.

## When NOT to use

- Body text, paragraphs, or anything longer than a headline: one board, 5–22 characters per row, 1–6 rows. More destroys legibility and performance.
- More than one board per page, or boards that flip continuously — the *hold* between messages is part of the effect.
- Wired to scroll/scrub: nothing in any reference maps scroll position to flip progress. It is a discrete, timed, value-change transition.
- With proportional type: the illusion depends on fixed-width cells (see Typography).
- With sound on by default: sound is opt-in only, and browsers require a user gesture for AudioContext anyway.

## Reference examples (researched 2026-12-10)

- **SolariDisplay — Jaume Sanchez / spite** — the canonical web Solari board: forward-cycling drums, `perspective: 400px`, default cells 70×120, value sets for letters/numbers/hours/minutes: https://spite.github.io/SolariDisplay/
- **Hello Mat / @daformat/react-split-flap-display** — the realistic drum model (flaps really rotate on a drum, forward-only, per-slot character sets), `flipDuration 800`, easeOutQuint timing, `perspective: 550px`, crease parameter: https://hello-mat.com/design-engineering/split-flap-display
- **Goodhandover — Mechanical Solari Departure Board** — playable 3×12 rail-departures demo; flip cadence 35–150ms (default 65ms) per intermediate glyph, ~50 simultaneous-cell ceiling, documented aria/reduced-motion pattern: https://goodhandover.co.uk/web-effects/split-flap-departure-board/
- Supporting: Aduok split-flap clock tutorial (`FLIP_MS = 420`, `perspective: 260px`, gravity bezier) https://www.aduok.in/blog/how-to-build-split-flap-clock · Oceanswave Solari (3.2 kB, synthesised opt-in click, whole-board `scale` prop) https://oceanswave.github.io/solari-split-flap/ · Vestaboard physical benchmark (6×22 flagship, colour blocks as drum values) https://www.modernfurnishings.com/blogs/news/vestaboard-split-flap-display-guide

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Model | **Drum (authentic) or single-flip (clock) — pick one, never mix** | Drum: each cell steps forward through a fixed ordered character set until it lands. Clock: one leaf flips old → new directly. The original recipe described the clock model's halves while naming the drum effect. |
| Drum order | `' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,:;!?\'-'` (40 chars, leading space) | Per-slot sets: letters for destinations, digits-only for clock positions, a static `:` slot that never flips. **Forward only.** Cap a trip at **~14 steps** — skip ahead on longer jumps. Uppercase only; uppercase targets in code. |
| Direct flip duration | **0.35–0.45s** (0.4s confirmed) | Flip clocks run 300ms; Aduok 420ms. This is the duration of one complete old→new change in the clock model. |
| Drum step duration | **50–90ms per intermediate glyph** (defaults ~65–90ms) | Corrected: 0.4s is *not* a per-step value — at 0.4s/step a 10-glyph cycle takes 4s+ per character. Hello Mat's 800ms is a full-drum-model parameter, the slow theatrical end for short headlines. |
| Easing | **Gravity, no bounce** | Corrected from "slight bounce": real flaps fall and stop dead. Fall: `cubic-bezier(.6, .04, .4, 1)` (Aduok — quick drop, soft catch), Hello Mat default `cubic-bezier(.215, .61, .355, 1)` (easeOutQuint), or plain `ease-in`. Across a drum trip, steps *decelerate* as the target approaches. At most one small settle wobble in a decorative version; never elastic/spring. |
| Start stagger | **20–40ms per cell** | Observed: ~22ms/column + 50ms/row (Goodhandover), 24ms/cell, 60ms/index. 40ms (original) is in range for short headlines; prefer **20–30ms for long rows**. The bigger cascade source is distance-based settling, not stagger. |
| Cell geometry | Portrait, **aspect ≈ 3:4 to 2:3**; gap 3–6px; rows gap 9–12px | SolariDisplay 70×120, Aduok 78×112, Goodhandover `aspect-ratio: 3/4`. Glyph rendered at full cell height in both halves and clipped; bottom glyph offset by exactly −50% of cell height; line-height = cell height. |
| Perspective | **220–550px; default ~350–400px** at headline size | 220–260px small cells, 400px board container (SolariDisplay), 550px (Hello Mat). Lower = more exaggerated fold. |
| Layers per cell | **4** (static top, static bottom, moving front, moving back) | Halves are full-height glyphs clipped by `overflow: hidden` 50%-height containers. Hinges: top flap pivots on its **bottom** edge, bottom flap on its **top** edge; single-leaf model: one leaf `rotateX(0 → -180deg)`, `transform-origin: bottom center`, back face pre-rotated 180°, bottom half swapped at the edge-on midpoint. |
| Cell budget | **≤ ~50 simultaneously flipping cells** | Goodhandover's stated paint limit, × 4 layers each. A headline board (≤ ~30 cells) is comfortable; a 6×22 board is 528+ layers — don't. |
| Typography | **Monospace (functional requirement)**, weight **700–800**, uppercase, slightly condensed character | Every drum is the same width; a proportional face makes the box jump between wide and narrow glyphs and the illusion dies. Digits-only may use a proportional face with `tabular-nums`. Working stack: `ui-monospace, SFMono-Regular, Menlo, monospace` at `clamp(13px, 2.5vw, 26px)` (Goodhandover) up to display sizes. Board labels: 700 11px mono, letter-spacing .18em, uppercase. |
| Colour — board | Layered blacks, **not flat #111** | Corrected: chassis `#121316`–`#1d1d20` (2px `#27272a` border, inset top highlight, deep shadow), page behind darker still `#09090b`–`#0e0e10`. Cell face: a vertical gradient split at the middle — `linear-gradient(180deg, #202228 0%, #18191e 49%, #111216 51%, #191b21 100%)` — top half marginally lighter, which sells two separate flaps at rest. |
| Colour — text | White `#f8fafc` default; **amber `#fbbf24` / `#ffb238`** is the classic station colour; signal green `#34d399` a common status variant | Per-line colour is legitimate (status lines differ on real boards). A full-cell colour *flap value* can mimic physical colour blocks for accent rows. |
| Centre seam | **1–2px near-black line at exactly 50%** (`#09090b` / `#000`), sometimes a 1px light shadow beneath | Confirmed everywhere. Parameterised as a ~1px "crease" gap in Hello Mat. Cell corners: slight rounding (4–5px), outer corners only per half. |
| Hold time | **3–5s minimum** after settling before the next message | Hello Mat holds 5s, chained from an `onFullyFlipped`-style completion callback — the correct hook for the next message or a synced caption. |
| Sound | **Off by default, opt-in only** | Where it exists it is synthesised: Web Audio white-noise burst → highpass filter → exponential gain decay, per flap. No audio file, no autoplay. |

## Build recipe

The drum model, vanilla JS + CSS. Each cell is built from the four-layer structure; JS steps the drum forward one glyph per step interval, restarting the fall animation per step, with a start stagger per cell. Only cells whose character actually changed flip at all.

```html
<div class="sf-board" id="board" role="img" aria-label="Next train: Edinburgh, on time">
  <p class="sf-label">Departures · Solari board</p>
  <div class="sf-row" data-text="EDINBURGH   "></div>
  <div class="sf-row" data-text="ON TIME     "></div>
  <p class="sf-live" aria-live="polite"></p>
  <button class="sf-next" type="button">Next departure</button>
</div>
```

```css
.sf-board { background: #121316; border: 2px solid #27272a; border-radius: 14px; padding: 20px;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.08), 0 30px 60px rgba(0,0,0,.5);
  perspective: 400px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
.sf-label { color: #a1a1aa; font-size: 11px; font-weight: 700; letter-spacing: .18em;
  text-transform: uppercase; margin: 0 0 12px; }
.sf-row { display: flex; gap: 4px; margin-bottom: 10px; }
.sf-cell { position: relative; flex: 1 1 0; aspect-ratio: 3/4; max-width: 54px;
  border-radius: 4px; overflow: hidden; background: #111216;
  font-weight: 800; color: #f8fafc; font-size: clamp(13px, 2.5vw, 26px); }
.sf-cell.amber { color: #fbbf24; }
.sf-half { position: absolute; left: 0; width: 100%; height: 50%; overflow: hidden; }
.sf-half span { display: flex; align-items: center; justify-content: center; height: 200%; }
.sf-top { top: 0; background: linear-gradient(180deg, #202228, #18191e); }
.sf-bottom { bottom: 0; background: linear-gradient(180deg, #111216, #191b21); }
.sf-bottom span { transform: translateY(-50%); }
.sf-cell::after { content: ""; position: absolute; left: 0; right: 0; top: 50%; height: 1.5px;
  background: #09090b; box-shadow: 0 1px 0 rgba(255,255,255,.06); z-index: 3; }
.sf-flipping .sf-top { animation: sf-fall 90ms ease-in; transform-origin: 50% 100%; }
@keyframes sf-fall { from { transform: rotateX(0deg); } to { transform: rotateX(-88deg); } }
.sf-live { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.sf-next { font: inherit; font-size: 13px; margin-top: 6px; cursor: pointer; }
@media (prefers-reduced-motion: reduce) { .sf-flipping .sf-top { animation: none; } }
```

```js
const DRUM = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,:;!?'-";
const STEP_MS = 75;        // per intermediate glyph: 50-90ms band
const STAGGER_MS = 25;     // per cell start delay: 20-30ms for long rows
const MAX_STEPS = 14;      // cap the trip; skip ahead on longer jumps
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

function buildCell(ch) {
  const cell = document.createElement('div');
  cell.className = 'sf-cell';
  cell.setAttribute('aria-hidden', 'true');
  cell.innerHTML =
    '<div class="sf-half sf-top"><span></span></div>' +
    '<div class="sf-half sf-bottom"><span></span></div>';
  setCell(cell, ch);
  cell.dataset.char = ch;
  return cell;
}
function setCell(cell, ch) {
  cell.querySelectorAll('.sf-half span').forEach((s) => { s.textContent = ch; });
}
function flipCellTo(cell, target) {
  target = (target || ' ').toUpperCase();
  const from = DRUM.indexOf(cell.dataset.char || ' ');
  let to = DRUM.indexOf(target);
  if (to < 0) to = 0;
  if (reduced.matches || from === to) { setCell(cell, target); cell.dataset.char = target; return; }
  let steps = (to - from + DRUM.length) % DRUM.length;   // forward only
  let idx = from;
  if (steps > MAX_STEPS) { idx = (to - MAX_STEPS + DRUM.length) % DRUM.length; steps = MAX_STEPS; }
  let n = 0;
  const timer = setInterval(() => {
    idx = (idx + 1) % DRUM.length;
    n++;
    cell.classList.remove('sf-flipping');
    void cell.offsetWidth;                                // restart the fall animation
    setCell(cell, DRUM[idx]);
    cell.classList.add('sf-flipping');
    if (n >= steps) { clearInterval(timer); cell.dataset.char = target; cell.classList.remove('sf-flipping'); }
  }, STEP_MS);
}
function setRow(row, text) {
  const cells = Array.from(row.children);
  const padded = (text || '').toUpperCase().padEnd(cells.length, ' ').slice(0, cells.length);
  cells.forEach((cell, i) => {
    if (cell.dataset.char !== padded[i]) {
      setTimeout(() => flipCellTo(cell, padded[i]), i * STAGGER_MS);
    }
  });
  return padded.trim();
}
function setBoard(board, lines) {
  const rows = Array.from(board.querySelectorAll('.sf-row'));
  const spoken = lines.map((line, i) => (rows[i] ? setRow(rows[i], line) : '')).filter(Boolean).join(', ');
  board.setAttribute('aria-label', spoken);
  const live = board.querySelector('.sf-live');
  if (live) live.textContent = spoken;                    // announce once per settled message
}

const board = document.querySelector('#board');
board.querySelectorAll('.sf-row').forEach((row) => {
  const len = (row.dataset.text || '').length || 12;
  for (let i = 0; i < len; i++) row.appendChild(buildCell(' '));
});
const MESSAGES = [['EDINBURGH', 'ON TIME'], ['LONDON KX', 'BOARDING'], ['CARDIFF', 'DELAYED']];
let msgIndex = 0;
setBoard(board, MESSAGES[0]);
board.querySelector('.sf-next').addEventListener('click', () => {
  msgIndex = (msgIndex + 1) % MESSAGES.length;
  setBoard(board, MESSAGES[msgIndex]);
});
```

Notes on the recipe:

- **Glyph alignment:** the halves show one full-height glyph clipped in half — the 200%-height span centres the glyph over the full cell; the top half clips its top, the bottom span is shifted up 50% to show its bottom. Never move the seam off 50% to fix font metrics.
- **Clock model variant:** for a pure clock/countdown, skip the drum: one leaf per digit, `rotateX(0 → -180deg)`, `transform-origin: bottom center`, front = old digit, back (pre-rotated 180°) = new digit, bottom half swapped at the midpoint (~210ms into a 420ms flip, `cubic-bezier(.6, .04, .4, 1)`). Unchanged digits do not flip.
- **Cheaper fallback tier:** at small sizes a `scaleY(1 → .22 → 1)` squash + brightness flash (~140ms/step) reads convincingly and is far lighter — a squash, not a fold; small/secondary boards only.
- **Completion hook:** chain the next message from "all cells settled", not a guessed timeout — fire your own `onFullyFlipped` equivalent after `stagger × cells + steps × STEP_MS` for the longest trip.
- **Sound (opt-in only):** one synthesised click per flap — Web Audio white-noise burst, highpass filter, exponential gain decay; AudioContext only after a user gesture; explicit option, default off.
- **Idle cost must be zero:** no rAF loop, no timers except the message-cycle interval; intervals clear when a cell lands (as above).

## Mobile / touch replacement

- The board is non-interactive display: no touch interaction on the flaps, no swipe-to-flip. Touch targets are only the surrounding controls (Next/message buttons), which stay normal keyboard- and touch-operable buttons.
- Cells must shrink **as one unit**: a fluid grid (`width: min(680px, 96vw)`, cells `repeat(N, minmax(0,1fr))`, font `clamp(13px, 2.5vw, 26px)`, gaps `clamp(3px, .7vw, 6px)`) or a single whole-board `scale` that resizes cells, gaps, padding and font proportionally. A fixed 22-column desktop board will not fit a phone — reduce columns/characters per row on small screens, or scale the whole board down. **Never let rows wrap** — wrapping breaks the drum illusion.
- 3D transforms on mobile GPUs are fine for one board (transform-only, compositor-friendly) as long as the simultaneous-cell budget holds.
- Disable any pointer-tilt flourish on the board on touch (no hover) — it is decorative, never core.

## Accessibility

- `prefers-reduced-motion: reduce` = **skip the flip entirely and set the final characters instantly** — no intermediate drum steps, no rotation (the recipe checks the preference inside `flipCellTo`). Idle auto-cycling may still change the value, but instantly; sound stays off. Layout and readout are unchanged.
- Per-character tiles destroy the accessible name, so this is mandatory, not optional: tiles `aria-hidden="true"`, and the full readable string on the wrapper (`role="img"` + `aria-label`, as in the recipe) and/or a visually-hidden `aria-live="polite"` node updated **once per completed message** — never per flip.
- A clock must not announce every second: update the hidden readout only when the human-readable string actually changes.
- Interactive triggers stay normal focusable buttons with visible focus outlines.
- Subset/preload any loaded mono font (or use the system mono stack, which costs nothing): a first flip rendered in a fallback face with different metrics is visible precisely because the cells are fixed boxes.

## Performance

- DOM cost is per character × 4 layers: a 6×22 board is 132 cells = 528+ absolutely-positioned 3D layers. Keep **simultaneously flipping cells under ~50**; a headline board (≤ ~30 cells) is comfortable.
- Animate `transform` only (`rotateX`), `backface-visibility: hidden`, `transform-style: preserve-3d`, `will-change` sparingly. The glyph swap is one text change per cell per step — no per-frame JS.
- Only animate while flipping: SolariDisplay's original restyled every flap on every rAF forever; its 2026 fix animates only while a flap moves. Idle boards cost zero.
- Drum stepping multiplies work (each intermediate glyph = a flip cycle + DOM swap per cell): cap steps at ~14, skip ahead on long trips, let the stagger spread repaints across frames.

## Do / Don't

- ✅ Do frame it as an object: chassis panel, caps mono header label, deep shadow — without the chassis it reads as a text effect.
- ✅ Do uppercase everything, pad/truncate messages to the fixed grid, and hold each settled message 3–5s.
- ✅ Do use the drum model for messages and the single-flip model for clocks — and say which one you built.
- ✅ Do keep the board short: one board, headline length, changed cells only.
- ❌ Don't add bounce or elastic easing — real flaps fall under gravity and stop dead.
- ❌ Don't run a drum step at 0.4s, flip all letters at once, or flip cells whose character didn't change.
- ❌ Don't use a proportional font, let rows wrap on mobile, or autoplay sound.
- ❌ Don't announce per-flip to screen readers, or leave a running rAF/timer on an idle board.

## Combination notes

- Pairs well with: CRT Effect (same retro-hardware family — a split-flap board inside a CRT-styled hero is coherent, keep the CRT layer off the board itself for legibility), Curved Wipe Transition (a board revealed by a wipe reads as a station moment), Text Roll on Hover in the surrounding nav (both are typographic, different tempos), Pinning for a section where the board is the pinned stage's single message.
- Clashes with: Scroll Text Reveal (two competing text-reading tempos in one viewport), Image Trail (pointer chaos over a precision grid), Liquid Metal or any busy animated background behind the board (the board needs a calm, dark ground), a second split-flap board anywhere on the page.
- Page budget: this counts as a display/typography moment, not the hero effect — unless the board *is* the hero headline, in which case everything around it stays still.

## What changed from the original pack recipe

Researched corrections baked into this skill (full evidence in the pack's research file `09-split-flap.md`): "slight bounce" **removed** — no authentic implementation bounces; gravity easing (`cubic-bezier(.6, .04, .4, 1)` / easeOutQuint / ease-in) with a dead landing replaces it; 0.4s **confirmed for a direct flip but corrected as a per-step value** — drum steps run 50–90ms; the **drum model added** (forward-only cycling through a fixed ordered character set, per-slot sets, ~14-step cap) — without it the effect is a flip clock, not a Solari board; perspective added (**220–550px**); `#111` corrected to **layered blacks** (chassis `#121316`–`#1d1d20`, two-tone cell gradient split at 49/51%) with amber `#fbbf24` documented as the classic station colour; typography tightened to **monospace as a functional requirement**, weight 700–800, uppercase; and the mandatory additions the original omitted — a **≤ ~50 simultaneous-cell budget** and **reduced-motion instant swap + aria handling**. Confirmed as-is: the two-half flap construction, the centre seam, the 40ms stagger (in range; refined to 20–30ms for long rows), tick sound optional and off by default, and never flipping all letters at once.
