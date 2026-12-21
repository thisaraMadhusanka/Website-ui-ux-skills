---
name: stack-shuffle
description: "Build a stack shuffle \u2014 a pinned deck of 4\u20137 cards where each scroll segment sends the top card out on a sideways arc, swaps its z-index to the back exactly at the arc apex, and settles it behind while the remaining cards promote one slot forward, cycling until the original order is restored. Use for a finite set the visitor cycles through (testimonials, a seasonal menu, portfolio pieces, field notes) in one editorial section. Hard limits \u2014 4\u20137 cards maximum, one pinned deck per page, transform/opacity/z-index only, the swap happens at the apex and nowhere else, scroll-up must reverse the same arc exactly, and under prefers-reduced-motion or no-JS the deck becomes a plain readable list with no pin."
---

# Stack Shuffle

A deck of cards sits in one pinned stage. Scroll, and the top card lifts out sideways on an arc — rotating, scaling up a touch toward you, its shadow deepening — and at the **apex** of that arc, the one moment it is fully clear of the deck, its `z-index` drops to the back. It then settles in behind the others, peeking out at the back slot's offset and scale, while every remaining card promotes one slot forward. Scroll again and the next card shuffles. After the last card, the original order is restored and the pin releases.

The swap moment is the entire craft. Swap the z-index too early and the outgoing card visibly clips *through* the deck it is still overlapping; swap too late and it pops behind after it has already started coming back. Everything else — the arc, the lift, the promotion — exists to earn that one invisible frame. The second craft point is that the whole deck is a **pure function of scroll progress**: every card's transform is computed from progress, never accumulated from events, so scrolling up runs the exact same arc backwards, card rising from the back slot to the top along the path it left by. If your implementation cannot reverse frame-for-frame, it is not this effect, it is a slideshow with extra steps.

This is one section effect. It is the page's pinned moment; do not stack a second pinned deck or another scroll-scrubbed hero on the same page.

## When to use

- A **finite set the visitor cycles through**: 4–7 testimonials, a seasonal menu, portfolio pieces, product variants, field notes, itinerary stops.
- An editorial section that deserves a tactile, physical metaphor — a deck of cards being shuffled is understood instantly, with no instructions.
- Content where each card is independently readable in a dwell beat, and order is a loop rather than a narrative (any card can be "first" again).
- Brands with a paper/print register: restaurants, studios, publishers, hotels, galleries — anywhere a physical card stack is already in the visual vocabulary.

## When NOT to use

- **More than 7 cards, or content that must all be visible at once** (comparison tables, pricing, specs). Buried cards are hidden cards; if hiding is a problem, use a grid.
- **Accumulating stories** where each new card should cover and retire the last — that is `stacking-cards`, a different mechanism (see Combination notes).
- **Hover teasers** — a fan-out on pointer-over is `card-stack-hover`; it collapses back and was never meant for scroll.
- Long-form reading inside cards. The dwell is a few seconds of scroll; if a card needs a paragraph of study, it needs a page, not a deck.
- Anything transactional on buried cards. Only the top card is interactive; a buy button on card three is a buy button nobody can reach without shuffling.
- Pages that already have a pinned hero or horizontal-scroll section. One pin per page, or the scroll itself starts to feel like it is fighting the visitor.

## Reference examples (researched for pack #12)

Honesty labels: the Den Kravchu reel that prompted this skill shows the effect; its internals were **not** observable and are **not claimed** here. The mechanism below is corroborated by the canonical implementations, and every value marked **[S]** is synthesis — a reasoned parameter, not a measured one from any source.

- **Scroll Card Deck Shuffle — webdevpuneet** (riffle + fan phases on a scrubbed timeline, z-index set by function, fully reversible — the closest published match to the apex-swap discipline): https://webdevpuneet.com/ui-snippets/scroll-card-deck-shuffle/ — ⚠️ snippet extract only; phase timings read from the extract, not from running the demo.
- **Stacked Cards Scroll Effect — rationalgo.ai** (sticky deck, behind-cards shrink 1 → 0.92, reverse-stack z rule): https://rationalgo.ai/resources/app-builder/ui-and-motion/stacked-cards-scroll-effect-with-ai — ⚠️ snippet; used for the slot scale/shrink band, not the shuffle itself (it accumulates, it does not cycle).
- **Sticky Cards Tutorial — adambagusm.com** (segment progress and the behind-card promotion maths this recipe's slot interpolation follows): https://www.adambagusm.com/gsap-tutorials/sticky-cards-tutorial.html — ⚠️ snippet extract.

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Card count | **4–7** | Below 4 the cycle feels trivial; above 7 the back slots peek into mush and layer cost grows. 5 is the sweet spot. |
| Stage | Pinned (`pin: true`), `end: += cards × 80–100%` of viewport height **[S]** | One segment of scroll per shuffle. Shorter and cards blur past; longer and the pin feels like a trap. |
| Scrub | **0.6–1** (recipe uses 0.7) | A little smoothing so the arc feels weighted; `scrub: true` (0) makes the card feel glued to the wheel. |
| Segment structure | **Dwell 35%**, shuffle 65% **[S]** | The dwell is when the top card is read. No dwell = a deck nobody can read; dwell over ~50% = dead scroll. |
| Slot peek (y) | **10–16px per depth** (recipe 14px) **[S]** | The visible stair-step behind the top card. This peek is what sells "deck" before anything moves. |
| Slot scale | **1 − 0.04 × depth** (back of 5 ≈ 0.84) **[S]** | Matches the researched 1 → 0.92 shrink band across the deck. |
| Slot rotation | Alternate **±1–2°** by depth **[S]** | A perfectly aligned deck reads as a UI widget; a slightly imperfect one reads as paper. Top card stays near-level (≤1°) for reading. |
| Arc travel (x) | **±55–75% of card width** at apex (recipe 65%), direction alternates per segment **[S]** | Must clear the deck's silhouette before the swap. Alternating direction keeps the cycle from feeling like a conveyor belt. |
| Arc rotation | **±6–10°** at apex, same sign as travel **[S]** | The card tips as it leaves, like a thumb flicked it. |
| Lift scale | **1.02** at apex **[S]** | The card comes *toward* the viewer as it leaves, then shrinks into the back slot. Skipping the lift makes it slide like a drawer. |
| **Z-swap point** | **Exactly at apex** — shuffle progress `t = 0.5`, outgoing z goes from `cards + 1` to `0` | The one non-negotiable. Early = clips through the deck; late = visible pop. |
| Shadow | Pre-rendered pseudo-element, **opacity only** (0.25 resting → 0.55 at apex) | Deepens on lift, softens on settle. Never animate `box-shadow` blur or `filter` per frame. |
| Easing | Out-phase `power2.out`, settle/promotion `power2.inOut` shape (recipe: equivalent cubic functions, since render is a pure function) | Fast leave, gentle landing. Linear anywhere reads mechanical. |
| Animated properties | **`transform`, `opacity`, `z-index` only** | Nothing that triggers layout or paint of the card's contents. |
| Snap (optional) | Snap to dwell centres `(i + 0.175) / cards` | Off by default in the recipe — dwell already gives reading room, and snap can fight the exit at both ends of the pin. Enable only if testing shows visitors landing mid-arc. |

## Build recipe

A complete, working editorial section for a fictional brand — **Fern & Fable**, a hillside kitchen cycling its seasonal tasting cards. The architecture that matters: **one `render(progress)` function computes every card's transform, z-index, shadow and interactivity from progress alone.** GSAP ScrollTrigger supplies the pin and the smoothed progress; it does not own per-card tweens. That is what makes reversal exact, the apex swap a single line, and the state at any scroll position reproducible (including mid-arc, on resize, and on refresh).

Progressive enhancement is structural, not bolted on: the base HTML/CSS is a plain readable list of all five cards. JS adds `.is-enhanced` only when motion is allowed and GSAP loaded, converting the list into the pinned deck. No-JS and reduced-motion visitors never see a hidden card.

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Fern &amp; Fable — The Seasonal Deck</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,650&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<style>
  :root{
    --ink:#1d2419; --paper:#f4efe4; --card:#fffdf6;
    --accent:#b3542e; --muted:#6b7161; --line:#ddd3bd;
  }
  *{box-sizing:border-box}
  body{margin:0;background:var(--paper);color:var(--ink);
       font-family:Inter,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
  .deck-section{padding:96px 24px 120px;overflow:clip}
  .deck-head{max-width:1120px;margin:0 auto 48px;display:flex;
             flex-wrap:wrap;gap:16px 48px;align-items:end;justify-content:space-between}
  .eyebrow{font-size:12px;letter-spacing:.22em;text-transform:uppercase;
           color:var(--accent);font-weight:600;margin:0 0 12px}
  h2{font-family:Fraunces,serif;font-weight:650;font-size:clamp(34px,5vw,58px);
     line-height:1.02;margin:0;max-width:12ch}
  .deck-head p.lede{max-width:38ch;color:var(--muted);line-height:1.6;margin:0}

  /* ---- Base (no-JS / reduced motion): every card readable, plain list ---- */
  .deck{max-width:520px;margin:0 auto;display:grid;gap:24px;list-style:none;padding:0}
  .card{background:var(--card);border:1px solid var(--line);border-radius:20px;
        overflow:hidden;position:relative}
  .card img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover}
  .card-body{padding:26px 28px 30px}
  .card .no{font-size:12px;letter-spacing:.2em;text-transform:uppercase;
            color:var(--accent);font-weight:600}
  .card h3{font-family:Fraunces,serif;font-weight:650;font-size:30px;margin:8px 0 10px}
  .card p{color:var(--muted);line-height:1.65;margin:0 0 18px}
  .card a{color:var(--ink);font-weight:600;text-underline-offset:4px}
  .deck-controls{display:none} /* controls exist only for the enhanced deck */

  /* ---- Enhanced: pinned cyclic deck ---- */
  .is-enhanced .deck{position:relative;height:min(600px,74svh);
                     width:min(520px,86vw);touch-action:pan-y}
  .is-enhanced .card{position:absolute;inset:0;will-change:transform;
                     transform-origin:50% 60%}
  /* Shadow is a pre-rendered pseudo-element; only its opacity animates. */
  .is-enhanced .card::after{content:"";position:absolute;inset:0;border-radius:inherit;
    box-shadow:0 34px 60px -18px rgba(29,36,25,.45);
    opacity:var(--shadow-o,.25);pointer-events:none}
  .is-enhanced .deck-controls{display:flex;align-items:center;justify-content:center;
    gap:20px;margin-top:56px}
  .deck-btn{min-width:48px;min-height:48px;padding:0 20px;border-radius:999px;
    border:1px solid var(--ink);background:transparent;color:var(--ink);
    font:600 14px Inter,sans-serif;cursor:pointer}
  .deck-btn:hover{background:var(--ink);color:var(--paper)}
  .deck-btn:focus-visible{outline:3px solid var(--accent);outline-offset:3px}
  .deck-count{font-variant-numeric:tabular-nums;color:var(--muted);
              font-size:14px;min-width:52px;text-align:center}
  .visually-hidden{position:absolute;width:1px;height:1px;overflow:hidden;
                   clip-path:inset(50%);white-space:nowrap}
  @media (max-width:640px){
    .deck-section{padding:64px 16px 88px}
    .is-enhanced .deck{height:min(560px,72svh)}
    .card h3{font-size:26px}
  }
</style>
</head>
<body>

<section class="deck-section" id="seasonal-deck" aria-labelledby="deck-title">
  <div class="deck-head">
    <div>
      <p class="eyebrow">Fern &amp; Fable · Hillside Kitchen</p>
      <h2 id="deck-title">Five cards, one season.</h2>
    </div>
    <p class="lede">Our tasting menu is written on index cards, one per course.
       Scroll to shuffle the deck — after the fifth card, the season starts again.</p>
  </div>

  <ol class="deck" id="deck">
    <li class="card">
      <img src="https://picsum.photos/seed/fern-fable-1/1040/585" alt="Charred leeks on a ceramic plate" loading="lazy" decoding="async">
      <div class="card-body">
        <span class="no">Course 01 · Garden</span>
        <h3>Charred leek, whey &amp; thyme</h3>
        <p>Leeks buried in embers until the outer leaves blacken, split open over
           cultured whey with thyme oil from the kitchen garden.</p>
        <a href="#seasonal-deck">Read the course notes</a>
      </div>
    </li>
    <li class="card">
      <img src="https://picsum.photos/seed/fern-fable-2/1040/585" alt="Hand-cut noodles in a shallow bowl" loading="lazy" decoding="async">
      <div class="card-body">
        <span class="no">Course 02 · Grain</span>
        <h3>Hand-cut noodles, brown butter</h3>
        <p>Egg noodles rolled each afternoon, glossed with brown butter and
           toasted seeds, finished with a squeeze of preserved lemon.</p>
        <a href="#seasonal-deck">Read the course notes</a>
      </div>
    </li>
    <li class="card">
      <img src="https://picsum.photos/seed/fern-fable-3/1040/585" alt="Slow-cooked lamb with herbs" loading="lazy" decoding="async">
      <div class="card-body">
        <span class="no">Course 03 · Hearth</span>
        <h3>Lamb shoulder, green sauce</h3>
        <p>Six hours by the hearth, pulled at the table and dressed with a
           sharp sauce of parsley, capers and the pan juices.</p>
        <a href="#seasonal-deck">Read the course notes</a>
      </div>
    </li>
    <li class="card">
      <img src="https://picsum.photos/seed/fern-fable-4/1040/585" alt="Poached pear with cream" loading="lazy" decoding="async">
      <div class="card-body">
        <span class="no">Course 04 · Orchard</span>
        <h3>Poached pear, bay &amp; cream</h3>
        <p>Pears from the two old trees behind the kitchen, poached in bay
           syrup and served with barely whipped cream.</p>
        <a href="#seasonal-deck">Read the course notes</a>
      </div>
    </li>
    <li class="card">
      <img src="https://picsum.photos/seed/fern-fable-5/1040/585" alt="A small cup of herbal tea" loading="lazy" decoding="async">
      <div class="card-body">
        <span class="no">Course 05 · Closing</span>
        <h3>Garden tea &amp; honey cake</h3>
        <p>Whatever is flowering, steeped in a pot for the table, with a slice
           of honey cake still warm from the oven.</p>
        <a href="#seasonal-deck">Read the course notes</a>
      </div>
    </li>
  </ol>

  <div class="deck-controls">
    <button class="deck-btn" id="deck-prev" type="button">Previous card</button>
    <span class="deck-count" id="deck-count" aria-hidden="true">1 / 5</span>
    <button class="deck-btn" id="deck-next" type="button">Next card</button>
  </div>
  <p class="visually-hidden" role="status" id="deck-status"></p>
</section>

<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js"></script>
<script>
(function () {
  'use strict';
  var section = document.getElementById('seasonal-deck');
  var deck = document.getElementById('deck');
  var cards = Array.prototype.slice.call(deck.querySelectorAll('.card'));
  var countEl = document.getElementById('deck-count');
  var statusEl = document.getElementById('deck-status');
  var N = cards.length;
  var DWELL = 0.35;                 // share of each segment spent readable
  var PEEK = 14;                    // px of y offset per depth slot
  var SLOT_ROT = [-1, 1.5, -2, 2, -1.5, 1.5, -2]; // authored per depth [S]

  // Reduced motion or missing GSAP: leave the plain readable list untouched.
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !window.gsap || !window.ScrollTrigger || N < 2) return;
  gsap.registerPlugin(ScrollTrigger);
  section.classList.add('is-enhanced');

  function slot(depth) {
    return { y: depth * PEEK, scale: 1 - 0.04 * depth,
             rot: SLOT_ROT[Math.min(depth, SLOT_ROT.length - 1)] };
  }
  function clamp01(v) { return Math.max(0, Math.min(1, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function easeInOut(t) { return t < 0.5 ? 4 * t * t * t
                                          : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  var topIndex = -1; // identity of the interactive card; updated only on change

  // Pure function of progress: same progress in => same deck out, either direction.
  function render(progress) {
    var segFloat = clamp01(progress) * N;              // one segment per card
    var seg = Math.min(Math.floor(segFloat), N - 1);
    var local = segFloat - seg;                        // 0..1 within segment
    if (progress >= 1) { seg = N - 1; local = 1; }     // order fully restored
    var t = clamp01((local - DWELL) / (1 - DWELL));    // shuffle phase 0..1
    var dir = seg % 2 === 0 ? 1 : -1;                  // alternate arc side
    var cardW = deck.clientWidth;
    var small = window.innerWidth <= 640;
    var arcX = dir * Math.min(cardW * 0.65, small ? window.innerWidth * 0.18
                                                  : cardW * 0.75);
    var liftY = small ? -84 : -28;                     // phones arc mostly upward
    var back = slot(N - 1);
    var promote = easeInOut(t);

    for (var depth = 0; depth < N; depth++) {
      var card = cards[(seg + depth) % N];             // order at segment start
      var x = 0, y, scale, rot, z, shadow;
      if (depth === 0) {                               // the outgoing top card
        if (t < 0.5) {                                 // phase A: lift out
          var u = easeOut(t * 2);
          x = arcX * u;
          y = lerp(slot(0).y, liftY, u);
          rot = lerp(slot(0).rot, dir * 8, u);
          scale = lerp(1, 1.02, u);
          z = N + 1;                                   // above the whole deck
        } else {                                       // phase B: settle behind
          var v = easeInOut((t - 0.5) * 2);
          x = arcX * (1 - v);
          y = lerp(liftY, back.y, v);
          rot = lerp(dir * 8, back.rot, v);
          scale = lerp(1.02, back.scale, v);
          z = 0;        // <-- THE APEX Z-SWAP: t crossed 0.5, card is clear
        }               //     of the deck, so it drops behind in one frame.
        shadow = 0.25 + 0.3 * Math.sin(Math.PI * t);   // deepens, then softens
      } else {                                         // everyone else promotes
        var from = slot(depth), to = slot(depth - 1);
        y = lerp(from.y, to.y, promote);
        scale = lerp(from.scale, to.scale, promote);
        rot = lerp(from.rot, to.rot, promote);
        z = N - depth + (t >= 0.5 ? 1 : 0);
        shadow = 0.25;
      }
      card.style.transform =
        'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0)' +
        ' rotate(' + rot.toFixed(2) + 'deg) scale(' + scale.toFixed(4) + ')';
      card.style.zIndex = String(z);
      card.style.setProperty('--shadow-o', shadow.toFixed(3));
      card.style.opacity = '1';
    }
    // The readable/interactive card is the outgoing one until the apex,
    // then the card that has just been promoted to the top slot.
    var newTop = (seg + (t >= 0.5 ? 1 : 0)) % N;
    if (progress >= 1) newTop = 0;
    if (newTop !== topIndex) {
      topIndex = newTop;
      cards.forEach(function (c, i) {
        var active = i === topIndex;
        c.inert = !active;                             // buried cards unreachable
        if (active) c.removeAttribute('aria-hidden');
        else c.setAttribute('aria-hidden', 'true');
      });
      countEl.textContent = (topIndex + 1) + ' / ' + N;
      statusEl.textContent = 'Card ' + (topIndex + 1) + ' of ' + N + ': ' +
        cards[topIndex].querySelector('h3').textContent;
    }
  }

  var trigger = ScrollTrigger.create({
    trigger: section,
    start: 'top top',
    end: function () { return '+=' + Math.round(window.innerHeight * N * 0.9); },
    pin: true,
    anticipatePin: 1,
    scrub: 0.7,
    invalidateOnRefresh: true,
    onUpdate: function (self) { render(self.progress); },
    onRefresh: function (self) { render(self.progress); }
  });
  render(0);

  // Buttons move the scroll position to a segment's dwell centre; the deck
  // itself never animates independently of scroll, so state stays truthful.
  function goToSegment(index) {
    var wrapped = ((index % N) + N) % N;
    var targetProgress = (wrapped + DWELL / 2) / N;
    var y = trigger.start + (trigger.end - trigger.start) * targetProgress;
    window.scrollTo({ top: y, behavior: 'smooth' });
  }
  function currentSegment() {
    return Math.min(Math.floor(trigger.progress * N), N - 1);
  }
  document.getElementById('deck-next').addEventListener('click', function () {
    goToSegment(currentSegment() + 1);
  });
  document.getElementById('deck-prev').addEventListener('click', function () {
    goToSegment(currentSegment() - 1);
  });

  // Optional swipe: horizontal intent only; vertical scroll is never hijacked
  // (touch-action: pan-y on the deck, and we require |dx| >> |dy|).
  var startX = 0, startY = 0;
  deck.addEventListener('pointerdown', function (e) {
    startX = e.clientX; startY = e.clientY;
  });
  deck.addEventListener('pointerup', function (e) {
    var dx = e.clientX - startX, dy = e.clientY - startY;
    if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 2) {
      goToSegment(currentSegment() + (dx < 0 ? 1 : -1));
    }
  });
})();
</script>
</body>
</html>
```

Notes on the recipe:

- **Why a pure render function instead of per-card GSAP tweens:** a timeline of tweens with `.set()` z-index swaps *can* scrub backwards, but the swap frame, mid-arc resize, and refresh-restore all become special cases. Computing every transform from progress makes reversal, resize (`invalidateOnRefresh` + `onRefresh` re-render) and the apex swap (`t >= 0.5` → `z = 0`) true by construction. GSAP still earns its place: pinning, scrub smoothing, and refresh maths are exactly what ScrollTrigger is for.
- **Continuity is exact:** at `t = 1` the outgoing card sits precisely on the back slot and every other card precisely on the slot above its start — which is precisely the next segment's starting order. There is no pop at segment boundaries, in either direction.
- **Cyclic, then release:** after the last segment the order is the original order again, and the pin lets go. The visitor is never trapped in an endless deck; "Next card" from the last segment wraps by scrolling back to the first dwell.
- **Buttons scroll, they don't animate:** controls move the page to a dwell centre and let scrub do the rest, so button state, scroll state and deck state can never disagree.
- **Images** are `picsum.photos` seeds as placeholders — swap in real photography at the same aspect ratio. Never use deprecated random-image source services (unreliable, unseeded).

## Mobile / touch

- **The arc turns upward.** A 65%-of-card-width sideways arc does not fit a phone, so at ≤640px the horizontal travel is capped at **18vw** and the lift grows to −84px: the card rises above the deck, swaps at the top of that rise, and settles behind. Same mechanism, rotated emphasis — the apex is still the clear-of-the-deck moment.
- **Pin length stays, controls appear.** Scroll is still the primary input, but Previous/Next buttons (≥48px targets) are always visible in the enhanced deck, because a pinned section on a phone must offer an explicit way through that is not "keep swiping and hope".
- **Swipe is horizontal-only and optional.** `touch-action: pan-y` keeps vertical scrolling native; a swipe must travel >56px and be at least twice as horizontal as vertical before it shuffles. Never hijack the vertical gesture the pin depends on.
- `overflow: clip` on the section plus the capped arc means the travelling card can never cause horizontal page scroll — test this specifically, it is the classic mobile failure of every deck effect.
- Card height uses `svh`, not `vh`, so mobile browser chrome collapsing does not resize the deck mid-shuffle.

## Accessibility

- **`prefers-reduced-motion: reduce` = no pin, no deck.** The script returns before adding `.is-enhanced`, so all cards render as the plain list/grid from the base CSS — every card readable, in order, with its links working. This is concrete, not a slowed-down shuffle: a pinned scrubbed deck has no acceptable reduced-motion variant, so it is removed, not softened. (If the preference changes mid-session, a reload applies it; do not live-toggle a pin.)
- **No-JS is the same list.** The hidden/buried state only ever exists after JS enhances; content is never gated on the effect.
- **Only the top card is in the accessibility tree.** Buried cards get `inert` (unfocusable, unclickable) and `aria-hidden="true"`; both flip at the apex, when the promoted card becomes the readable one. Keyboard users tab to the top card's link and the Previous/Next buttons — never into a buried card.
- **Changes are announced politely.** A visually-hidden `role="status"` region announces "Card 3 of 5: Lamb shoulder, green sauce" on each top-card change; the visible counter is `aria-hidden` so it is not read twice.
- **Reading order survives the cycle.** DOM order never changes — only transforms and z-index do — so screen-reader order in the list fallback and find-in-page stay sane.
- Buttons are real `<button>`s with visible `:focus-visible` rings and ≥48px targets; the deck itself is not a tab stop and has no keyboard trap.

## Performance

- **7 layers maximum, transform/opacity/z-index only.** No layout, no paint of card contents per frame. `will-change: transform` is set on the cards only in the enhanced deck — do not promote the whole page.
- **Shadows are pre-rendered.** The deep lift shadow lives on a `::after` pseudo-element; only its `opacity` animates (via the `--shadow-o` custom property). Animating `box-shadow` blur or `filter: drop-shadow()` on a large card every scrub frame is the known jank source for this effect.
- `render()` does O(cards) arithmetic and style writes per ScrollTrigger update — trivially cheap; the cost is compositing the card layers, which is why card count and card size are the budget. Keep card images right-sized (the recipe's 1040px-wide seeds are already generous for a 520px card).
- Scrub smoothing (0.7) means render runs on GSAP's ticker, not raw scroll events — no scroll listener of your own, ever.
- One pinned deck per page also caps the pin-spacer and refresh cost; `invalidateOnRefresh` handles resize/orientation without stale measurements.

## Do / Don't

- ✅ Do swap the z-index **at the apex** (`t = 0.5`), when the card is clear of the deck silhouette — and verify by scrubbing slowly through that frame in both directions.
- ✅ Do keep a real dwell (≈35% of each segment) so the top card is readable before it leaves.
- ✅ Do alternate the arc direction per segment, and lift to scale 1.02 before settling into the back slot.
- ✅ Do author slot transforms per depth (peek, scale, slight rotation) so the resting deck already looks like paper.
- ✅ Do ship the list fallback first and enhance it; test with JS off and reduced motion on before testing the shuffle.
- ❌ Don't swap z-index at the start or end of the shuffle "because it looked fine at full speed" — slow scrub is where clipping and popping show.
- ❌ Don't accumulate state from scroll events, timers or click counters; if progress alone cannot reproduce the deck, reversal will drift.
- ❌ Don't exceed 7 cards, put essential actions on buried cards, or pin a second deck on the page.
- ❌ Don't animate `box-shadow`, `filter`, `width`/`height` or `top`/`left` — transform, opacity, z-index, nothing else.
- ❌ Don't hijack vertical touch scrolling for swipe-to-shuffle; horizontal intent only, buttons always available.

## Combination notes

**Router — three deck effects, three different mechanisms; pick by what the deck *does*:**

- **`stacking-cards`** — *accumulate*: each new card slides over and covers the previous one, which scales/dims in place; the deck grows and never cycles. Choose for a narrative sequence with a beginning and an end (steps, chapters, a story that builds).
- **`card-stack-hover`** — *fan teaser*: pointer-over fans the stack out, pointer-out collapses it; explicitly never for scroll decks. Choose for a compact preview that invites a click through to a full gallery.
- **`stack-shuffle`** (this skill) — *cycle*: a finite deck, top card to the back at the apex, order restored after the last card. Choose when the set is a loop and every card deserves its turn on top.
- (Neighbour, for completeness: cover-flow is horizontal browsing through many items — a shelf, not a deck.)

Pairs well with: a quiet text reveal for the section head, a marquee or rule-line divider above/below the pin, and `mask-reveal` for imagery elsewhere on the page (different viewport, different job). Clashes with: any other pinned/scrubbed section, horizontal-scroll galleries, and hover-fan decks in the same view — two deck metaphors at once reads as indecision. Page budget: this **is** the page's one pinned moment.

## What changed / source note

Source: Den Kravchu reel, pack #12 research (`05-stack-shuffle.md`). The reel shows the effect; its internals were not observable and are **not claimed** — no parameter here is attributed to the reel. What research added: the mechanism decomposition (pinned stage, per-segment arc, apex z-swap, slot promotion, cyclic restore, exact reversal), corroborated against the webdevpuneet deck-shuffle snippet, the rationalgo stacked-cards shrink band, and the adambagusm promotion maths (all snippet extracts, labelled as such above). Values marked **[S]** are synthesis — reasoned parameters within the researched bands (peek 10–16px, scale 1 − 0.04×depth, arc 55–75%, dwell 35%, lift 1.02), not measurements. The pure-function `render(progress)` architecture, the list-first progressive enhancement, the apex-flipped `inert`/`aria-hidden` discipline, and the mobile up-arc are this skill's own construction, built to satisfy the researched mechanism with exact reversibility.
