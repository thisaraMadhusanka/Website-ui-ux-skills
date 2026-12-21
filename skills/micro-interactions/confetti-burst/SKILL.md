---
name: confetti-burst
description: "Build a confetti burst anchored to the button that earned it (Publish, purchase, completion), where pieces launch in an upward cone, fall back under gravity and settle on the button's top edge before fading \u2014 the landing is the craft detail a plain library burst skips. Use once per real achievement, 60\u2013100 pieces, \u226430 settled, gravity 900\u20131400px/s\u00b2, restitution 0.25\u20130.4, hold 0.6\u20131.2s then fade. Never on every click, never from screen centre, never under reduced motion (success state + aria-live instead), and canvas-confetti alone cannot settle \u2014 that tier needs the custom collision recipe."
---

# Confetti Burst

The primary motion is confetti exploding on Publish — any AI build drops in a library burst and calls it celebration. The secondary craft detail it skips: **the confetti lands on the button and settles there**, pieces coming to rest along its top edge with gravity, a small bounce and friction, holding a beat, then fading. That landing welds the celebration to the exact control the user pressed; confetti that falls past and vanishes could have come from anywhere.

This is a micro-interaction, but a rationed one: once per achievement, not a per-click garnish. It pairs with a real state change (label swap, success check) — confetti alone, with nothing actually accomplished, is noise. Route page-level decisions through the `micro-interactions` router skill.

## When to use

- Publish / save / purchase / course-complete / goal-reached moments — real achievements only.
- Anchored to the acted-on button (causality), apex ~80–160px above it so the fall-back onto the button reads.
- As the celebration layer over a `text-state-swaps` label change or `success-check`.

## When NOT to use

- Every click, likes, navigation, form submits that merely succeeded technically. Rationing is what keeps it meaningful.
- Screen-centre or full-screen rain for a component-level action — wrong causality, wrong scale.
- Error, warning or destructive flows. Ever.
- Under `prefers-reduced-motion`: no confetti at all (see Accessibility).

## Reference examples (researched 2026-12-12)

Honesty note: Charles Liu's reel demo (confetti landing on the Publish button) is not linked, so his internals were not observable; parameters come from these public equivalents, read at search-extract level.

- **canvas-confetti** (catdad, canonical library) — particleCount, angle 90, spread 45, startVelocity 45, decay 0.9, gravity 1, ticks 200, origin {x,y} 0–1, worker rendering. Key finding: **no collision/floor/settle option exists in the API** — particles only fade by ticks: https://github.com/catdad/canvas-confetti
- **Goodhandover confetti** — 180 default count (150–300 full, >800 drops fps on low phones), spread 80°, gravity 0.7, flutter/spin/drag; "real achievements only": https://goodhandover.co.uk/web-effects/confetti-burst/
- **GSAP ADV-13 Physics2D** — 40 DOM particles, velocity 150–400px/s upward, gravity 600px/s², keyboard origin = button centre, reduced-motion count 0: https://gsap.brxprod.com/effects/adv-13/
- **WebDevPuneet confetti button** — 80 DOM pieces, duration 0.8–1.6s, cleanup on animationend: https://webdevpuneet.com/ui-snippets/confetti-button/
- **Falling Particles colliders** — elements as solid rects, bounce 0.6 default (0.3 = lands/settle/stays), gravity 900px/s². Proof the settle needs a collision system: https://assetsforwp.com/assets/falling-particles/

## Design tokens

Two tiers. **Tier A, library burst** (canvas-confetti): origin = button centre normalised, particleCount 60–120 micro / 150–300 celebration, spread 60–90, startVelocity 25–40 (button scale, not full-screen 45), gravity 0.8–1.1, decay 0.9, ticks 180–260, scalar 0.8–1.1, 3–5 brand colours. Falls past the button and fades — acceptable when settle is not the point. **Tier B, settle version** (the craft detail; recipe below):

| Token | Value |
|---|---|
| Count | 60–100 launched, ≤ 30 settle on the button (readability cap) |
| Launch | upward cone from button centre, velocity 250–450px/s, spread ±35° from vertical |
| Gravity | 900–1400px/s², plus air drag and flutter (sine sway + rotation + scaleX flip) |
| Landing | floor = button top edge; restitution 0.25–0.4, friction on land, rest at random rotation |
| Pieces outside button width | fall past, fade out below |
| Timing | burst + fall 900–1400ms, settle hold 600–1200ms, fade 300ms |
| Piece size | 4–9px, per-piece variance in size/rotation/flutter phase (uniform reads CG) |
| Button itself | press scale 0.97 → 1 spring + label swap |
| Mobile | count −50%, scalar down |
| Reduced motion | none — success state + aria-live instead |

## Build recipe

Self-contained Tier B: one fixed canvas, `pointer-events:none`, custom particles with a floor collision at the button's top edge. No library needed; Tier A is a five-line canvas-confetti call if you accept no settle.

```html
<button id="publishBtn" type="button">Publish</button>
<p class="sr-only" aria-live="polite" id="publishLive"></p>

<style>
  #publishBtn{
    font: 600 1rem system-ui, sans-serif;
    padding: .8em 1.6em; border: 0; border-radius: 999px;
    background:#111; color:#fff; cursor:pointer;
    transition: transform 180ms cubic-bezier(.22,1.4,.36,1);
  }
  #publishBtn:active{ transform: scale(.97); }
  .sr-only{ position:absolute; width:1px; height:1px; overflow:hidden;
            clip:rect(0 0 0 0); white-space:nowrap; }
</style>

<script>
  const btn = document.getElementById('publishBtn');
  const live = document.getElementById('publishLive');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const COLORS = ['#ff2a1f', '#ffb800', '#2fbf71', '#3a86ff', '#ffffff'];
  let running = false;

  function burst(){
    if (running) return;               // throttle repeat clicks
    running = true;
    const rect = btn.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    Object.assign(canvas.style, {
      position:'fixed', inset:'0', pointerEvents:'none', zIndex:'9999'
    });
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    document.body.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    const floorY = rect.top;                       // button top edge
    const count = innerWidth < 640 ? 45 : 85;      // mobile −50%
    let settled = 0;
    const pieces = Array.from({ length: count }, () => {
      const angle = (-90 + (Math.random() * 70 - 35)) * Math.PI / 180;
      const speed = 250 + Math.random() * 200;     // 250–450px/s
      return {
        x: rect.left + rect.width / 2, y: rect.top + rect.height / 2,
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        w: 4 + Math.random() * 5, h: 3 + Math.random() * 4,
        rot: Math.random() * Math.PI, vr: (Math.random() - .5) * 12,
        phase: Math.random() * Math.PI * 2,
        color: COLORS[(Math.random() * COLORS.length) | 0],
        state: 'fly', restAt: 0, alpha: 1
      };
    });

    const GRAVITY = 1150;                          // px/s², in 900–1400 band
    let last = performance.now();
    function frame(now){
      const dt = Math.min((now - last) / 1000, .032);
      last = now;
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      let alive = false;
      for (const p of pieces) {
        if (p.state === 'fly') {
          p.vy += GRAVITY * dt;
          p.vx *= (1 - 1.6 * dt);                  // air drag
          p.x += p.vx * dt + Math.sin(now / 90 + p.phase) * 22 * dt; // flutter
          p.y += p.vy * dt;
          p.rot += p.vr * dt;
          const overButton = p.x > rect.left + 4 && p.x < rect.right - 4;
          if (p.vy > 0 && overButton && p.y >= floorY - 2 && settled < 30) {
            if (p.vy > 260) {                      // bounce once, restitution ~0.3
              p.vy = -p.vy * 0.3; p.vx *= .5; p.y = floorY - 2;
            } else {                               // settle on the top edge
              p.state = 'rest'; p.y = floorY - 2; p.restAt = now; settled++;
            }
          } else if (p.y > innerHeight + 20) {
            p.state = 'gone';
          }
        } else if (p.state === 'rest') {
          const held = now - p.restAt;
          if (held > 900) p.alpha = Math.max(0, 1 - (held - 900) / 300);
          if (p.alpha === 0) p.state = 'gone';
        }
        if (p.state !== 'gone') {
          alive = true;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.scale(Math.cos(now / 110 + p.phase), 1); // paper flip
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
        }
      }
      if (alive) requestAnimationFrame(frame);
      else { canvas.remove(); running = false; }
    }
    requestAnimationFrame(frame);
  }

  btn.addEventListener('click', () => {
    btn.textContent = 'Published';        // real state change first
    live.textContent = 'Published successfully';
    if (!reduced.matches) burst();        // reduced motion: no confetti
  });
</script>
```

Keyboard activation works unchanged — origin is the button rect, not the pointer. Settled pieces rest on the top edge, never covering the label; the 900ms hold + 300ms fade clears them before the user needs to re-read or re-click.

## Mobile / touch

Count halved under 640px (recipe), canvas is `pointer-events:none` so touch is never blocked, DPR capped at 2. Apex height scales with launch velocity; on short viewports keep velocity at the low end so pieces don't leave the screen.

## Accessibility

- Purely decorative: canvas `aria-hidden="true"`; success announced via `aria-live` text and the button's own label change.
- `prefers-reduced-motion`: **no confetti** — the success state (label swap / success-check) plus announcement carries the moment.
- No flashing/strobing; small area, brand colours at normal luminance — photosensitivity-safe.
- Settled pieces never obscure the label or focus ring, and fade on a fixed schedule (not user-dependent).

## Performance

Single canvas overlay, removed after the burst; ≤ ~100 pieces, one rAF loop, no DOM particles. Repeat clicks ignored while running. Tier A alternative: canvas-confetti with its worker if you need many simultaneous bursts — at the cost of the settle.

## Do / Don't

- Do anchor origin and floor to the actual button rect at click time (scroll-safe).
- Do vary size, rotation, flutter phase and drag per piece.
- Don't settle more than ~30 pieces or cover the label.
- Don't fire confetti without a real, announced state change.
- Don't reuse for likes/favourites — that is the smaller `like-button` particle burst.

## Combination notes

Micro layer, but rationed: one burst per achievement, and not alongside another celebration on the same component. Pairs with `text-state-swaps` (Publish → Published) and `success-check` — pick confetti **or** a big success pop as the celebration, not both at full size. Sibling: `like-button` particles are the same physics at 8-piece scale with no settle. The `micro-interactions` router decides which moments earn it.

## What changed from the reel claim

The reel shows confetti landing and settling on the button; it does not publish physics. The key research finding is that the canonical library (canvas-confetti) **cannot** produce the settle — no collision API — so Tier B's gravity/restitution/friction values are synthesised from collider references (bounce 0.3 = settle, gravity 900px/s²) and tuned to the researched bands, not measured from Charles Liu's demo.
