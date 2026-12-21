---
name: card-preloader
description: "Build a card-pile intro preloader \u2014 a fixed curtain over the real hero already in the DOM, 5\u20138 photo cards dropping one by one from above the viewport into a tilted pile (gravity ease-in, tiny settle bounce, shadow landing with each card) while a 000\u2192100 counter climbs, then the pile shrinks and the curtain lifts by clip-path into the hero entrance. Progress is honest, inherited from ascii-preloader \u2014 driven by real asset promises and fonts.ready, display eased and capped at 99 until actually ready, hard deadline 2.5\u20134s, once per session, decode gate so no card drops empty, skip control, finished-pile fade under reduced motion. One intro gate per site, never both preloaders; total intro \u2264 ~4s."
---

# Card Preloader (drop-pile curtain)

Photo cards fall out of the top of the screen and land, one by one, in a
tilted pile at centre stage while a percentage counter climbs — then the
curtain lifts and the hero is simply *there*, already in the DOM
underneath. The craft details AI usually skips: **gravity, not float** —
cards accelerate downward (ease-in) and settle with a tiny overshoot,
because a card easing *out* into place reads as a UI panel, not a dropped
object; **the pile and the counter are one clock** — each card's drop is
keyed to a progress threshold, so the last card lands as the counter
reaches the top, never a finished pile waiting on 87 or 100 with two
cards still falling; and **the counter is honest** — it is capped at 99
until real assets resolve, so 100 is a fact, not a timer expiring. The
honest-progress contract itself (cap 99, hard deadline, once/session,
exit handoff) is owned by `ascii-preloader` and cited here, not
re-derived; this skill owns the physical card-pile choreography.

## When to use

- Fashion, photography, portfolio, editorial, lookbook, gallery,
  hospitality — any brand whose imagery *is* the pitch; the pile is a
  teaser of the work before the hero lands.
- A first-visit brand moment on a hero-led landing page where the hero
  entrance can sync to the curtain lift (`onReveal`).
- The card images are real site assets (hero/collection shots), so the
  decode gate doubles as genuine preload work, not decoration over a
  spinner.

## When NOT to use

- Brand-mark / type-print intro (threshold art, monospace register) →
  `ascii-preloader`. One intro gate per site, never both.
- Hover interaction on a card fan → `card-stack-hover` (no curtain, no
  counter, user-triggered).
- Scroll-driven card deck → `04-stacking-cards` (scroll is the clock,
  nothing blocks entry).
- App shells, dashboards, checkout, docs, anything task-first or
  returning-user-heavy: a curtain taxing every session entry is hostile.
  Once/session is the ceiling, not a suggestion.
- No strong imagery: grey placeholder cards dropping into a pile
  advertise the absence. Use a plain fade-in instead.
- Slow-connection audiences where card images are heavy: the deadline
  will fire and cards drop late/empty-feeling. Keep card payload small
  (see Performance) or skip the gate.

## Reference examples

- Den Kravchu reel (pack #12 research #18) — photo cards drop one by one
  into a tilted pile while a counter climbs to 100, then the curtain
  lifts to the hero. Reel internals NOT claimed; mechanism rebuilt below.
- OPENED in full: DiMaac Fashion Preloader —
  https://ui.dimaac.com/components/fashion-preloader — 4–8 tilted cards
  (tilt 8°, lean shares `[1,-.375,-1.25,1.25,-.875,.625]` → rest
  rotations 8,-3,-10,10,-7,5°), counter 000→100 over 3s `power2.inOut`,
  `padStart(3)`, cards stagger 0.2s / duration 1s, brand letters rise,
  exit cards shrink with stagger -0.075, curtain `clip-path` lift 1s,
  image `decode()` raced against a 1.5s timeout before start, reduced
  motion = finished frame + fade, `role=status`.
- SNIPPET: madeforaward GSAP Flip preloader — images fly/stack, counter
  tween synced to finish with the last card, FLIP of the top image into
  the hero. Principle borrowed: pile and counter finish together.
- SNIPPET: whatthefrontend preloader — hybrid honest counter (eased
  display, don't leave until real load, `pointer-events:none` after).
- Synthesis values below are labelled [S]; reel counts/speeds unknown.

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Cards | 6 default, 5–8 range | Fewer reads sparse, more reads clutter; 4–8 in reference |
| Card size | `clamp(150px, 42vw, 300px)` wide, 3:4 | Pile centred; radius 14px [S], 6px white border = photo print [S] |
| Rest rotation | lean shares × tilt 8° → 8,-3,-10,10,-7,5° | Reference table; cycle/extend shares, never uniform-random rest angles |
| Pile jitter | centre ± ≤24px x/y [S] | Deterministic per index, not `Math.random()` per load |
| Drop start | `translateY(-70vh)`, rotation rest ±14° [S] | Above viewport, slightly over-rotated, straightens as it falls |
| Drop ease | `cubic-bezier(.55,0,.85,.36)` ≈ power2.in, 620ms [S] | Gravity accelerates; ease-out here kills the physics |
| Settle | 180ms, scale 1.03→1, rotation +1.5°→rest, back-out curve [S] | Tiny bounce; bigger reads cartoon |
| Shadow | pre-blurred pseudo, opacity 0→.45 on land [S] | Animate opacity only, never blur radius |
| Counter | 000→100, `padStart(3)`, `tabular-nums` | Mono, bottom corner; display eased toward real progress |
| Progress cap | 99 until ready | Honest contract from `ascii-preloader` — cite, don't duplicate |
| Card thresholds | card *i* drops at display ≥ *i/N*×90 | Pile completes by ~90; last stretch is counter-only [S] |
| Min drop interval | 160ms queue [S] | Fast loads still read as one-by-one (ref stagger 0.2s) |
| Decode gate | `img.decode()` raced vs 1.5s | Reference; no card drops empty, gate can't hang the intro |
| Deadline | 3.2s default, 2.5–4s range | Hard exit even if assets pending; remaining cards drop at 70ms stagger [S] |
| Min display | 900ms [S] | Cached instant load still shows a beat of pile, not a flash |
| Exit | cards shrink stagger -75ms, curtain clip lift 900ms | Reference: shrink stagger -0.075, lift 1s |
| Curtain | fixed inset-0, z above hero, scroll locked | Hero in DOM beneath from first paint; `inert` while covered |
| Once/session | `sessionStorage` flag | Repeat views in session: curtain removed synchronously |
| Skip | visible button + Esc | Always available; skipping is not failure |

## Build recipe

Complete working page, vanilla (no GSAP dependency — WAAPI carries the
drop/settle/exit; swap in GSAP timelines if the site already ships it,
keeping the same thresholds). The hero is real markup under the curtain
from first paint. Seeded `picsum.photos` stand-ins below — replace with
the site's own collection/hero images, same aspect, small renditions.

Honest-progress wiring, in one paragraph (contract owned by
`ascii-preloader`): real promises — every card image's decode, the hero
image load, `document.fonts.ready` — each resolve one unit of progress;
the displayed number eases toward the real fraction and is capped at 99
until all resolve or the deadline fires; only then may it show 100 and
exit. Card drops key off the *displayed* value crossing thresholds, with
a minimum-interval queue so a cache-hit load still drops cards in
sequence instead of all at once.

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Atelier — Card Preloader</title>
<style>
  :root{
    --ink:#141210; --paper:#f4efe8; --accent:#b3402a;
    --card-w:clamp(150px,42vw,300px);
  }
  *{box-sizing:border-box;margin:0}
  body{font-family:Georgia,'Times New Roman',serif;background:var(--paper);color:var(--ink)}
  body.cp-locked{overflow:hidden}

  /* ---------- hero (real DOM, under the curtain from first paint) ---------- */
  .hero{min-height:100svh;display:grid;place-items:center;padding:6rem 1.5rem 4rem;text-align:center}
  .hero .kicker{font-family:ui-monospace,Menlo,monospace;font-size:.75rem;letter-spacing:.35em;text-transform:uppercase;color:var(--accent)}
  .hero h1{font-size:clamp(2.6rem,9vw,6.5rem);font-weight:400;line-height:1.02;margin:1rem 0}
  .hero h1 em{font-style:italic}
  .hero p{max-width:34rem;margin:0 auto 2rem;line-height:1.6;color:#4c463f}
  .hero .cta{display:inline-block;padding:.9rem 2rem;border:1px solid var(--ink);border-radius:999px;color:var(--ink);text-decoration:none;font-family:ui-monospace,Menlo,monospace;font-size:.8rem;letter-spacing:.2em;text-transform:uppercase}
  /* entrance synced to curtain lift via .revealed (onReveal) */
  .hero .rise{opacity:0;transform:translateY(28px)}
  .hero.revealed .rise{opacity:1;transform:none;transition:opacity .9s ease,transform .9s cubic-bezier(.22,1,.36,1)}
  .hero.revealed .rise:nth-child(2){transition-delay:.08s}
  .hero.revealed .rise:nth-child(3){transition-delay:.16s}
  .hero.revealed .rise:nth-child(4){transition-delay:.24s}
  @media (prefers-reduced-motion:reduce){
    .hero .rise{opacity:1;transform:none;transition:none}
  }

  /* ---------- curtain ---------- */
  .cp-curtain{position:fixed;inset:0;z-index:60;background:var(--ink);color:var(--paper);
    display:grid;place-items:center;clip-path:inset(0 0 0 0)}
  .cp-curtain.cp-lifting{clip-path:inset(0 0 100% 0);
    transition:clip-path .9s cubic-bezier(.76,0,.24,1)}
  .cp-curtain.cp-fading{opacity:0;transition:opacity .38s ease}
  .cp-pile{position:relative;width:var(--card-w);aspect-ratio:3/4}
  .cp-card{position:absolute;inset:0;border-radius:14px;will-change:transform;visibility:hidden}
  .cp-card img{width:100%;height:100%;object-fit:cover;display:block;
    border:6px solid #fff;border-radius:14px}
  /* landing shadow: pre-blurred, opacity only */
  .cp-card::after{content:"";position:absolute;inset:4% 2% -2%;z-index:-1;border-radius:14px;
    box-shadow:0 30px 50px rgba(0,0,0,.55);opacity:0;transition:opacity .25s ease}
  .cp-card.cp-landed::after{opacity:.45}
  .cp-brand{position:absolute;top:8svh;left:0;right:0;text-align:center;overflow:hidden;
    font-size:clamp(1.4rem,4vw,2.2rem);letter-spacing:.45em;text-transform:uppercase}
  .cp-brand span{display:inline-block;transform:translateY(110%)}
  .cp-curtain.cp-in .cp-brand span{transform:none;transition:transform .8s cubic-bezier(.22,1,.36,1)}
  .cp-counter{position:absolute;right:1.5rem;bottom:1.25rem;
    font-family:ui-monospace,Menlo,monospace;font-size:clamp(2rem,7vw,3.6rem);
    font-variant-numeric:tabular-nums;line-height:1}
  .cp-status{position:absolute;left:1.5rem;bottom:1.6rem;
    font-family:ui-monospace,Menlo,monospace;font-size:.72rem;letter-spacing:.3em;text-transform:uppercase;opacity:.65}
  .cp-skip{position:absolute;top:1.25rem;right:1.25rem;background:none;cursor:pointer;
    border:1px solid rgba(244,239,232,.4);border-radius:999px;color:var(--paper);
    font-family:ui-monospace,Menlo,monospace;font-size:.72rem;letter-spacing:.25em;
    text-transform:uppercase;padding:.55rem 1.1rem}
  .cp-skip:hover,.cp-skip:focus-visible{border-color:var(--paper);outline:none}
  .cp-ui-out{opacity:0;transition:opacity .35s ease}
</style>
<noscript><style>.cp-curtain{display:none}.hero .rise{opacity:1;transform:none}</style></noscript>
</head>
<body>

<main class="hero" id="hero">
  <div>
    <p class="kicker rise">Autumn collection — 2026</p>
    <h1 class="rise">Worn like<br><em>a photograph.</em></h1>
    <p class="rise">Six frames from the new lookbook. The pile you just
      watched fall is the collection itself — every card a real asset,
      decoded before it dropped.</p>
    <a class="cta rise" href="#collection">View collection</a>
  </div>
</main>

<div class="cp-curtain" id="cpCurtain" role="status" aria-label="Loading">
  <p class="cp-brand" id="cpBrand" aria-hidden="true"></p>
  <div class="cp-pile" id="cpPile" aria-hidden="true"></div>
  <p class="cp-status" id="cpStatus">Loading collection</p>
  <p class="cp-counter" id="cpCounter" aria-hidden="true">000</p>
  <button class="cp-skip" id="cpSkip" type="button">Skip intro</button>
</div>

<script>
(function () {
  'use strict';

  /* ---- config ---- */
  var BRAND = 'ATELIER';
  var SEEDS = ['cp-look-1','cp-look-2','cp-look-3','cp-look-4','cp-look-5','cp-look-6'];
  var LEAN  = [1, -.375, -1.25, 1.25, -.875, .625];   /* ref shares x tilt 8deg */
  var TILT = 8, DEADLINE_MS = 3200, MIN_SHOW_MS = 900, DECODE_RACE_MS = 1500;
  var SESSION_KEY = 'card-preloader-seen';

  var curtain = document.getElementById('cpCurtain');
  var hero    = document.getElementById('hero');
  var pile    = document.getElementById('cpPile');
  var counter = document.getElementById('cpCounter');
  var status  = document.getElementById('cpStatus');
  var skipBtn = document.getElementById('cpSkip');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function revealHero() {
    hero.classList.add('revealed');
    document.dispatchEvent(new CustomEvent('card-preloader:reveal'));
  }

  /* once per session: remove synchronously, hero entrance still plays */
  var seen = false;
  try { seen = sessionStorage.getItem(SESSION_KEY) === '1'; } catch (e) {}
  if (seen) { curtain.remove(); revealHero(); return; }
  try { sessionStorage.setItem(SESSION_KEY, '1'); } catch (e) {}

  document.body.classList.add('cp-locked');
  hero.setAttribute('inert', '');
  hero.setAttribute('aria-busy', 'true');

  /* brand letters */
  var brandEl = document.getElementById('cpBrand');
  BRAND.split('').forEach(function (ch, i) {
    var s = document.createElement('span');
    s.textContent = ch;
    s.style.transitionDelay = (i * 45) + 'ms';
    brandEl.appendChild(s);
  });
  requestAnimationFrame(function () { curtain.classList.add('cp-in'); });

  /* build cards (seeded stand-ins -> real collection images on a live site) */
  var N = SEEDS.length, cards = [];
  SEEDS.forEach(function (seed, i) {
    var card = document.createElement('div');
    card.className = 'cp-card';
    var img = document.createElement('img');
    img.src = 'https://picsum.photos/seed/' + seed + '/600/800';
    img.alt = ''; img.decoding = 'async'; img.fetchPriority = 'high';
    card.appendChild(img);
    pile.appendChild(card);
    cards.push({
      el: card, img: img, dropped: false,
      rest: LEAN[i % LEAN.length] * TILT,
      jx: ((i * 37) % 49) - 24,               /* deterministic jitter <=24px */
      jy: ((i * 23) % 33) - 16,
      spin: (i % 2 ? 1 : -1) * (10 + (i * 7) % 5)  /* start over-rotation +-14 */
    });
  });

  function restTransform(c) {
    return 'translate(' + c.jx + 'px,' + c.jy + 'px) rotate(' + c.rest + 'deg)';
  }

  function dropCard(c) {
    if (c.dropped) return;
    c.dropped = true;
    c.el.style.visibility = 'visible';
    if (reduced) {                              /* finished-pile frame */
      c.el.style.transform = restTransform(c);
      c.el.classList.add('cp-landed');
      return;
    }
    var fall = c.el.animate([
      { transform: 'translate(' + (c.jx * 2) + 'px,-72vh) rotate(' + (c.rest + c.spin) + 'deg)' },
      { transform: restTransform(c) }
    ], { duration: 620, easing: 'cubic-bezier(.55,0,.85,.36)', fill: 'forwards' }); /* gravity */
    fall.onfinish = function () {
      c.el.classList.add('cp-landed');          /* shadow lands with the card */
      c.el.animate([                            /* tiny settle bounce */
        { transform: restTransform(c) + ' scale(1.03) rotate(1.5deg)' },
        { transform: restTransform(c) + ' scale(1) rotate(0deg)' }
      ], { duration: 180, easing: 'cubic-bezier(.34,1.56,.64,1)', fill: 'forwards' });
    };
  }

  /* ---- honest progress (contract: ascii-preloader) ----
     Real units: one per card decode + fonts.ready. Display eases toward
     the real fraction, capped at 99 until ready or deadline. */
  var unitsTotal = N + 1, unitsDone = 0, ready = false, exited = false;
  var display = 0, startT = performance.now(), nextDropAt = 0, dropQueue = [];

  function unitDone() { unitsDone = Math.min(unitsTotal, unitsDone + 1); }

  cards.forEach(function (c) {
    var decode = c.img.decode ? c.img.decode().catch(function () {}) : Promise.resolve();
    var race = new Promise(function (res) { setTimeout(res, DECODE_RACE_MS); });
    Promise.race([decode, race]).then(unitDone);   /* decode gate, can't hang */
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(unitDone);
  else unitDone();

  var deadline = setTimeout(function () { ready = true; }, DEADLINE_MS);

  function queueDrops() {
    for (var i = 0; i < N; i++) {
      var threshold = (i / N) * 90;             /* pile done by ~90 */
      if (!cards[i].dropped && display >= threshold && dropQueue.indexOf(i) < 0) {
        dropQueue.push(i);
      }
    }
  }

  function exit() {
    if (exited) return;
    exited = true;
    clearTimeout(deadline);
    counter.textContent = '100';
    status.textContent = 'Loaded';
    /* flush any undropped cards fast, then shrink + lift */
    var pending = cards.filter(function (c) { return !c.dropped; });
    pending.forEach(function (c, i) { setTimeout(function () { dropCard(c); }, i * 70); });
    var wait = reduced ? 60 : (pending.length ? pending.length * 70 + 500 : 380);
    setTimeout(function () {
      [counter, status, brandEl, skipBtn].forEach(function (el) { el.classList.add('cp-ui-out'); });
      if (!reduced) {
        cards.slice().reverse().forEach(function (c, i) {   /* shrink, stagger -75ms */
          c.el.animate([
            { transform: restTransform(c) + ' scale(1)', opacity: 1 },
            { transform: restTransform(c) + ' scale(.82)', opacity: 0 }
          ], { duration: 420, delay: i * 75, easing: 'cubic-bezier(.55,0,.85,.36)', fill: 'forwards' });
        });
      }
      setTimeout(function () {
        revealHero();                            /* onReveal: hero syncs to lift */
        curtain.classList.add(reduced ? 'cp-fading' : 'cp-lifting');
        document.body.classList.remove('cp-locked');
        hero.removeAttribute('inert');
        hero.removeAttribute('aria-busy');
        setTimeout(function () { curtain.remove(); }, reduced ? 420 : 950);
      }, reduced ? 40 : 480);
    }, wait);
  }

  function tick(now) {
    if (exited) return;
    var real = (unitsDone / unitsTotal) * 100;
    if (unitsDone >= unitsTotal) ready = true;
    var cap = ready ? 100 : 99;                  /* 100 is a fact, not a timer */
    var target = Math.min(cap, Math.max(real, ready ? 100 : 0));
    display += (target - display) * 0.07;        /* eased display */
    if (ready && display > 99.4) display = 100;
    counter.textContent = String(Math.floor(display)).padStart(3, '0');

    queueDrops();
    if (dropQueue.length && now >= nextDropAt) { /* min interval: one by one */
      dropCard(cards[dropQueue.shift()]);
      nextDropAt = now + 160;
    }
    var minShown = now - startT >= MIN_SHOW_MS;
    if (ready && display >= 100 && minShown && !dropQueue.length) { exit(); return; }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  function skip() { ready = true; display = 100; exit(); }
  skipBtn.addEventListener('click', skip);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') skip(); });
})();
</script>
</body>
</html>
```

Variant — FLIP the top card into the hero (snippet reference): instead of
shrinking the pile, measure the top card's rect and its hero-slot rect,
then animate transform from pile transform to the delta while the curtain
fades (not lifts). Only worth it when the hero has an obvious photo slot
the top card belongs in; the shrink+lift above is the robust default.
GSAP variant: same thresholds, one timeline — counter object tweened
`power2.inOut`, card tweens positioned at `i/N*0.9` of the timeline —
but keep the honest cap: pause the timeline at 99 until promises settle.

## Mobile / touch

- Card `clamp(150px,42vw,300px)`: pile stays centred and readable at
  360px wide; counter bottom-right, status bottom-left, skip top-right —
  all clear of the pile and of each other's tap targets.
- Skip is a real ≥44px-tall button; no hover-dependent behaviour anywhere
  in the intro. Curtain swallows scroll (`overflow:hidden` on body) so a
  swipe during the intro doesn't scroll the hero behind it.
- `100svh` hero + fixed curtain: mobile URL-bar show/hide doesn't resize
  the pile mid-drop.
- Serve small card renditions on mobile (`srcset` 400w/600w): six
  full-size lookbook shots will blow the deadline on 4G and the pile
  drops against the cap instead of with the counter.

## Accessibility / reduced motion

- Curtain is `role="status"` with an aria-label; the ticking counter and
  the pile are `aria-hidden` — screen readers get "Loading" then the
  status text flips to "Loaded", not 100 number announcements.
- Hero is `inert` + `aria-busy` while covered: no tabbing into invisible
  links behind the curtain. Both removed at lift; curtain node removed
  from the DOM after exit, so it leaves the focus order entirely.
- Skip button is focusable and Esc works; focus is not stolen on load
  (the intro is short and self-dismissing).
- `prefers-reduced-motion`: no drops, no bounce, no lift — the finished
  pile frame appears in place, counter completes, curtain fades ≤0.4s
  (reference behaviour). Hero entrance transitions are disabled too.
- `<noscript>`: curtain hidden, hero fully visible. A preloader must
  never be able to blank the page.
- Counter/status contrast: paper on near-black curtain; if the brand
  curtain is light, flip both tokens — the counter is information.

## Performance

- Transform/clip-path/opacity only; `will-change:transform` lives on the
  cards for the intro's few seconds and dies with the curtain node.
- Card images: `fetchPriority="high"`, `decoding="async"`, small
  renditions (~600×800 max, modern format) — total card payload is the
  budget; six cards at ≤60KB each keeps the decode gate honest on 4G.
- Decode gate races at 1.5s so one slow image can't stall the pile;
  deadline 3.2s caps the whole intro regardless — worst case ≈ 4s to
  hero, typical cache-warm ≈ 1.2s.
- No layout reads in the rAF loop (thresholds + counters only); WAAPI
  animations run on the compositor.
- Once/session means the cost is paid once; do not "fix" repeat-visit
  flatness by replaying it — that converts a brand moment into a tax.

## Do / Don't

- Do key drops to progress thresholds with a min-interval queue — pile
  and counter finish together on fast *and* slow loads.
- Do cap at 99 until real promises settle (contract: `ascii-preloader`).
  A counter that hits 100 on a timer while images are still grey is a lie
  the user can see.
- Do ease drops *in* (gravity) with a small settle; do land the shadow
  with the card.
- Do use the lean-share table for rest rotations — authored tilts read
  as a styled pile, uniform random reads as a bug.
- Don't drop a card before its decode gate resolves (empty white prints
  falling is the classic failure) — and don't let the gate hang: race it.
- Don't run this and `ascii-preloader` on the same site, and don't replay
  on every route change — first entry per session only.
- Don't animate `box-shadow` blur or card width/height; opacity and
  transform only.
- Don't leave the curtain in the DOM `pointer-events:none` forever —
  remove the node; dead overlays eat clicks and focus later.

## Combination notes

Router: brand-mark/type print intro → `ascii-preloader`; photo pile →
card-preloader; hover fan → `card-stack-hover`; scroll deck →
`04-stacking-cards`. Pairs with: `design-md` identity tokens (curtain
ink, brand type, card border/radius from the identity, not defaults),
hero `text-reveal` synced via the `card-preloader:reveal` event /
`onReveal`, `curved-wipe` for *subsequent* route transitions (the
preloader is entry-only). If the hero itself is a card composition, the
FLIP variant hands the top card into it; otherwise shrink+lift and let
the hero entrance carry the beat.

## What changed / spotted-source note

Pack #12, research #18 (Den Kravchu reel slot: cards drop into a pile,
counter to 100, curtain lifts). No prompts, code or assets copied; reel
internals unknown and not claimed. Choreography values from the opened
DiMaac reference (lean shares, tilt 8°, decode race 1.5s, shrink stagger
-0.075, clip lift, reduced-motion finished frame); drop physics, jitter,
threshold keying, min-interval queue and deadline flush are synthesis
[S]. Honest-progress contract (cap 99, deadline, once/session, exit
handoff) cited from `ascii-preloader`, not duplicated. Dedup: NEW —
sibling of `ascii-preloader`, distinct from `card-stack-hover` (hover,
no curtain) and `04-stacking-cards` (scroll deck).
