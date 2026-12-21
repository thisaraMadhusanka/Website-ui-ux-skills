---
name: particle-feedback
description: "Build a tiny particle burst (10\u201316 dots and strips, under 1s) from a button on repeatable success \u2014 add-to-cart, claim, task complete, copy, save \u2014 whose craft detail is causality, particles spawning on the control edge with even-spread angles plus jitter while the control recoils. Hard limits \u2014 fire only on confirmed success, never on click intent, error or destructive actions, cap live particles near 56, and never use it for toggles (like-button) or real achievements (confetti-burst)."
---

# Particle Feedback

Primary motion: a small burst of particles flies out of a button, arcs slightly under gravity, and fades in under a second. **Craft detail: causality — the particles visibly come *from* the control, and the control recoils as they leave.** Spawn on the button's edge in each particle's flight direction (centre for round icon buttons), spread angles evenly with jitter rather than pure random (pure random clumps and leaves bald patches), and give the button a small squash-pop so cause and effect weld into one event. A burst floating near a button, or one the button ignores, reads as decoration pasted on.

This is the middle tier of celebration, and its defining contract is **repeatability**: it may fire on every successful action, so it must stay small, capped, and non-blocking. That contract is what separates it from its neighbours — `like-button` is toggle-only choreography, `confetti-burst` is rationed to once per achievement. This is a component-level micro-interaction; the `micro-interactions` router decides when this layer applies, this skill is the recipe.

## When to use

- Repeatable, non-toggle success — add-to-cart, claim/redeem, task/checklist complete, copy, save, follow, upvote-confirm.
- Paired with a real state change the burst punctuates — count +1, check appears, label swaps to "Added".
- Frequent actions where a state swap alone feels dead but confetti would be absurd by the third click.

## When NOT to use

- Toggles (like, favourite, bookmark) — that's `like-button`, whose ring/dip choreography and celebrate-only-on-the-way-in rule this burst doesn't have.
- Real achievements, purchases, milestones — that's `confetti-burst`; a 14-particle puff undersells them.
- On click intent before the action confirms. A failed add-to-cart must not celebrate — fire on success, not on press.
- Errors, destructive actions (delete, remove), or anything the user might regret.
- As the only success signal. The state change and its announcement carry the meaning; particles are punctuation.
- Every button on a page. One or two celebrated actions per screen, or the tier inflates to noise.

## Reference examples (researched 2026-12-14)

Opened in full:
- **GSAP Prompt Library BTN-24 Click Burst** — 14 particles, gravity 600px/s², velocity 150–350px/s, max-live cap 60, angle = even spread + ±12° jitter, spawn on button edge, size 4–8px (45% strips / 55% dots), duration 0.9–1.2s, scale-in 0.12s, fade from 40% of flight, `aria-hidden` layer, `pointer-events: none`, overflow visible required, reduced motion = fading outline ring instead of particles. https://gsap.brxprod.com/effects/btn-24/

Snippet-only (corroborating, not opened):
- **WebDevPuneet particle explosion button** — Canvas 2D, 12–20 particles, gravity + life decay, button squash-recoil, lazy rAF loop. https://webdevpuneet.com/ui-snippets/particle-explosion-button/
- **Paradigma GSAP DOM particles (like button)** — Physics2D DOM particle recipe; note Physics2D is a premium GSAP plugin, hand-rolled integration avoids it. https://en.paradigmadigital.com/dev/how-use-gsap-create-particle-effects-dom/

Library neighbours (read):
- **`like-button`** — 8 particles alternating 20/26px, ring + dip + overshoot ≤600ms, toggle-only, "past ~14 particles becomes confetti".
- **`confetti-burst`** — 60–100 pieces, settle on the button, once per achievement, "never on every click, never likes".

⚠️ Honesty: Shiv's (@shiv.remastered) demo internals are not observable and are never claimed here; all numbers come from the references above, with build values labelled as recommendations or synthesis where they interpolate between sources.

## Design tokens

| Token | Value |
|---|---|
| Count | 10–16 per burst (14 canonical); 8–10 on small screens / low-end |
| Live cap | ~48–60 particles alive at once across all bursts; excess bursts are dropped or trimmed, never queued |
| Size | 3–7px; mix dots (~55%) and short strips (~45%, 2–3px × 6–8px) |
| Colours | Brand accent + 2–3 companions, or single-hue tints for restraint; never rainbow-by-default |
| Origin | Button edge in flight direction (ellipse point); centre for round icon buttons |
| Angle | Even spread `360 / count` per particle + jitter ±12° |
| Velocity | 140–320px/s initial, randomised per particle |
| Gravity | 400–700px/s² — a gentle arc, not confetti rain |
| Travel | ~40–90px from the control; drag/decay caps it |
| Life | 600–1000ms total; scale 0→1 in 100–120ms; fade + shrink from ~40% of life |
| Rotation | Strips rotate ±270° over flight; dots don't need it |
| Recoil | Button scale 0.96→1.02→1 in ~250ms, **or** an icon pop — one of the two, not both at full strength |
| Throttle | Rapid repeats closer than ~120ms merge into the live burst instead of stacking new ones (synthesis) |
| Layer | `aria-hidden`, `pointer-events: none`, overflow visible inside an `overflow-x: clip` page shell |
| Reduced motion | No flying particles — a brief outline-ring fade (~450ms) or the state swap alone |

## Build recipe

Add-to-cart button with cart count. Hand-rolled physics sampled into WAAPI keyframes — no plugin, no canvas, no rAF loop to babysit. The burst fires only after the (stubbed) async action resolves; swap `addToCart()` for the real call and keep the ordering.

```html
<div class="shell">
  <div class="burst-wrap">
    <button id="addBtn" type="button">Add to cart</button>
    <div class="burst-layer" id="burstLayer" aria-hidden="true"></div>
  </div>
  <p class="cart">Cart <span id="cartCount">0</span></p>
  <p class="status" id="status" role="status"></p>
</div>

<style>
  .shell { overflow-x: clip; font: 400 15px/1.5 system-ui, sans-serif; padding: 48px; }
  .burst-wrap { position: relative; display: inline-block; }
  #addBtn {
    font: inherit; font-weight: 600; cursor: pointer;
    padding: 12px 22px; border: 0; border-radius: 999px;
    background: #6d28d9; color: #fff;
  }
  #addBtn:focus-visible { outline: 3px solid #a78bfa; outline-offset: 3px; }
  .burst-layer {
    position: absolute; inset: 0; overflow: visible;
    pointer-events: none; /* decoration never eats a click */
  }
  .particle { position: absolute; border-radius: 999px; will-change: transform, opacity; }
  .ring {
    position: absolute; inset: 0; border-radius: 999px;
    border: 2px solid #6d28d9; pointer-events: none;
  }
  .status { min-height: 1.5em; color: #444; }
  @media (prefers-reduced-motion: reduce) {
    /* Recoil is WAAPI-driven and skipped in JS; nothing to neutralise here
       beyond guaranteeing no CSS transition sneaks motion back in. */
    #addBtn { transition: none; }
  }
</style>

<script>
  const btn = document.getElementById('addBtn');
  const layer = document.getElementById('burstLayer');
  const countEl = document.getElementById('cartCount');
  const statusEl = document.getElementById('status');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const COLOURS = ['#6d28d9', '#f59e0b', '#10b981', '#ec4899'];
  const LIVE_CAP = 56;
  let live = 0, cart = 0, lastBurst = 0;

  // Stand-in for the real request. The burst must wait for this to resolve:
  // celebrating a failed action is the one unforgivable version of this effect.
  function addToCart() {
    return new Promise(resolve => setTimeout(resolve, 160));
  }

  btn.addEventListener('click', async () => {
    await addToCart();               // success confirmed first…
    cart += 1;
    countEl.textContent = String(cart);
    statusEl.textContent = 'Added to cart';   // announcement carries meaning
    burst();                          // …particles only punctuate it
  });

  function burst() {
    const now = performance.now();
    if (now - lastBurst < 120) return;        // throttle rapid repeats
    lastBurst = now;

    if (reduced.matches) { ringFade(); return; }

    // Control recoil: squash, overshoot, settle (~250ms).
    btn.animate(
      [{ transform: 'scale(0.96)' }, { transform: 'scale(1.02)', offset: 0.45 },
       { transform: 'scale(1)' }],
      { duration: 250, easing: 'ease-out' }
    );

    const small = matchMedia('(max-width: 600px)').matches;
    const count = Math.min(small ? 9 : 14, LIVE_CAP - live);
    if (count <= 0) return;                    // cap reached: drop, don't queue
    const w = btn.offsetWidth, h = btn.offsetHeight;

    for (let i = 0; i < count; i++) {
      // Even spread + jitter: coverage without clumps or bald patches.
      const angle = (360 / count) * i + (Math.random() * 24 - 12);
      const rad = angle * Math.PI / 180;
      const velocity = 140 + Math.random() * 180;      // 140–320px/s
      const gravity = 400 + Math.random() * 300;       // 400–700px/s²
      const life = 600 + Math.random() * 400;          // 600–1000ms
      const strip = Math.random() < 0.45;
      const size = 3 + Math.random() * 4;              // 3–7px
      const spin = strip ? (Math.random() * 540 - 270) : 0;

      const p = document.createElement('span');
      p.className = 'particle';
      p.style.width = (strip ? size * 0.45 : size) + 'px';
      p.style.height = (strip ? size * 1.8 : size) + 'px';
      p.style.background = COLOURS[i % COLOURS.length];
      // Spawn on the button's edge, in this particle's flight direction.
      p.style.left = (w / 2 + Math.cos(rad) * w / 2) + 'px';
      p.style.top = (h / 2 + Math.sin(rad) * h / 2) + 'px';
      layer.append(p);
      live += 1;

      // Sample velocity + gravity into keyframes; WAAPI plays them back.
      const steps = 12, frames = [];
      for (let s = 0; s <= steps; s++) {
        const t = (s / steps) * (life / 1000);
        const drag = 1 - 0.35 * (s / steps);          // travel caps ~40–90px
        const x = Math.cos(rad) * velocity * t * drag;
        const y = Math.sin(rad) * velocity * t * drag + 0.5 * gravity * t * t;
        const grow = Math.min(1, (s / steps) / 0.14);  // scale in ~first 100ms
        const fade = s / steps < 0.4 ? 1 : 1 - (s / steps - 0.4) / 0.6;
        frames.push({
          transform: `translate(-50%,-50%) translate(${x}px,${y}px) ` +
                     `rotate(${spin * (s / steps)}deg) scale(${grow * (0.4 + 0.6 * fade)})`,
          opacity: fade
        });
      }
      const anim = p.animate(frames, { duration: life, easing: 'linear' });
      anim.onfinish = () => { p.remove(); live -= 1; };
    }
  }

  // Reduced motion: a fading outline ring, no flight (BTN-24 pattern).
  function ringFade() {
    const ring = document.createElement('span');
    ring.className = 'ring';
    layer.append(ring);
    const anim = ring.animate(
      [{ opacity: 0.9, transform: 'scale(1)' },
       { opacity: 0, transform: 'scale(1.12)' }],
      { duration: 450, easing: 'ease-out' }
    );
    anim.onfinish = () => ring.remove();
  }
</script>
```

Variants: icon buttons spawn from centre with the same spread and an icon pop instead of button recoil; copy/save buttons pair the burst with a label swap ("Copy" → "Copied") and revert the label on a timer; single-hue tints of the accent read calmer in dense tool UIs. Canvas only earns its keep with many simultaneous emitters — DOM spans are fine at ≤16 per burst under the cap.

## Mobile / touch

Press-triggered, so behaviour is identical — no hover dependency to lose. Halve-ish the count on small screens (8–10) as in the recipe, and mind the edges: a button near the viewport edge will throw particles off-screen, which is fine visually as long as it never causes horizontal scroll — keep the layer overflow-visible inside an `overflow-x: clip` page shell, or clamp the angle cone away from the nearest edge for corner-docked buttons. Particles are `pointer-events: none`, so they never block the next tap in a rapid-repeat sequence.

## Accessibility

- Pure decoration: the layer is `aria-hidden`, particles are never focusable, and there is **no live region per burst**. The underlying state change carries the announcement — cart count, "Added" status text, checked state.
- Never the only success signal; pair with a visible state change (count, check, label) that persists after the particles are gone.
- Reduced motion, concretely: check `matchMedia('(prefers-reduced-motion: reduce)')` at fire time (not just load, so OS toggles mid-session apply) and replace the burst with the ~450ms outline-ring fade or nothing beyond the state swap; skip the recoil too. The recipe does both.
- Never on destructive or error actions — celebration grammar on a delete is both confusing and, for motion-sensitive users, an ambush.
- Photosensitivity: ≤16 small particles, no flashing or strobing; safe at these counts. Don't scale count up into strobe territory.
- Focus is untouched: the button keeps focus through the burst, and the recoil transform must not shift layout or the focus ring's position.

## Performance

DOM spans at ≤16 per burst with a hard live cap (~48–60) and removal on `onfinish`; transform/opacity only, so no layout or paint per frame. Sampled WAAPI keyframes avoid a rAF loop entirely — the lazy-canvas alternative (snippet reference) is only worth it for many simultaneous emitters. No physics plugin needed: GSAP Physics2D is premium, and velocity + gravity integration is a dozen lines. Throttle rapid repeats (~120ms) so a click-spammer gets one lively burst, not a particle fountain or a jank spike. Avoid permanent `will-change` on the button; particles are short-lived enough to earn theirs.

## Do / Don't

- ✅ Spawn on the control's edge, even-spread angles with ±12° jitter, recoil the control.
- ✅ Fire on confirmed success, paired with a persistent state change and announcement.
- ✅ Cap live particles, throttle repeats, halve count on small screens.
- ❌ Pure-random angles (clumps), centre-spawn from a wide button (particles emerge through the label).
- ❌ Firing on click intent, on errors, or on delete; burst as the only feedback.
- ❌ Count creep past ~16 — that's confetti's tier, and it breaks the repeatability contract.
- ❌ Both full recoil *and* full icon pop; pick one cause signal.

## Combination notes

Micro layer, routed by `micro-interactions`; one craft detail per component — the celebrated button gets the burst *or* a beam/tilt/shimmer, not a stack of them. The celebration ladder is the router rule:

- **Toggle** (like/favourite, celebrate only on the way in) → `like-button` (8 particles, ring + dip).
- **Repeatable small success** (add-to-cart, claim, complete, copy — may fire every time) → `particle-feedback` (10–16, edge spawn, capped).
- **Real achievement** (purchase, milestone, once) → `confetti-burst` (60–100, rationed).

Borrowing a neighbour instead of using this tier violates its stated limits: like-button's choreography assumes a toggle, confetti's rationing forbids per-click use. Pairs well downstream of `success-check` (in-place confirmation, then burst) and before a `toast` for the record; don't run burst + toast + check all at full strength for one save.

## What changed from the reel claim

The reel names one item ("particle feedback" / tiny celebration). Research showed the effect only works inside a repeatability contract the reel doesn't state: a live-particle cap and repeat throttle so every-click firing stays cheap, success-confirmed timing so failures never celebrate, edge spawning with even-spread-plus-jitter so causality reads, and a reduced-motion ring fallback. It also sits in a fenced ladder — the library's `like-button` and `confetti-burst` both explicitly forbid this use case, which is what justifies a narrow standalone skill rather than borrowing either. Synthesis labels: the ~120ms throttle and the 48–60 cap band interpolate between BTN-24's cap of 60 (opened) and the snippet sources; Shiv's own parameters are unknown and unclaimed.
