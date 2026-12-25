---
name: rim-glow-button
description: Build a rim-glow button — a 1.5-3px conic-gradient border whose angle is animated via a registered @property custom property (3s linear infinite for a button, 4s for a card, seam closed by matching first/last stops), with a blurred copy of the same gradient behind it as a synced glow (inset 6px, blur 10-16px, opacity 0.55-0.6), plus a beam variant (mostly transparent conic, one short bright arc travelling the rim, mask-composite ring for translucent fills) and a static-gradient fallback where @property is unsupported. Use for one primary CTA (max 1-2 per screen); never as the focus indicator, never under 2s per revolution, and reduced motion gets a static rim.
---

# Rim-Glow Button — a travelling light around the edge

The effect is a border that is not a colour but a *position*: a conic gradient wrapped
around the button's rim, rotating slowly, with a blurred copy of the same gradient
bleeding out behind it as glow. The craft detail is **sync** — rim and glow must read
the exact same angle every frame, or the glow lags the bright part of the rim and the
button looks like it has a coloured shadow instead of light coming off its edge. That
sync is why the angle lives on a wrapper and is registered with `inherits: true` (see
the trap in the recipe): one animated value, two readers.

A plain gradient border is what AI gives by default, and a rotating `hue-rotate`
filter over the whole button is the cheap imitation — it recolours the label too.
Here only the rim moves; fill and text stay put.

This is a component-level micro-interaction, routed by the `micro-interactions` skill.
Unlike most micro-interactions it is *ambient* — it loops forever — so its budget is
strict: 1–2 elements per screen, paused off-screen.

## When to use

- The one primary CTA on a dark hero / pricing / signup surface ("Start free",
  "Upgrade") where the page has exactly one action you want the eye to land on.
- A highlighted pricing card or featured plan (4s revolution, thinner rim) among
  otherwise quiet cards — the travelling rim says "this one" without a badge.
- AI / developer-tool / music / gaming brands where a spectral or neon rim is already
  in the visual language; use brand stops, not a default rainbow.
- The **beam variant** when a full spectrum rim is too loud: mostly transparent rim,
  one short bright arc travelling around it, like a light running along the edge.
  Quieter, works on light surfaces too, pairs with a translucent/glass fill.
- A "live / generating / processing" affordance where slow motion itself is the
  message — but then stop it when the state ends; ambient loops must mean something
  or be the single hero accent.

## When NOT to use

- Every button in a toolbar, form, or button row. Two rims per screen is the ceiling;
  a row of spinning borders is a casino. Secondary actions stay flat.
- As the focus indicator, hover state, or selected state. The glow is decoration;
  `:focus-visible` gets its own separate outline (see Accessibility). A rim that only
  appears on focus is also too slow to read as focus.
- Light, dense, or data-heavy product UI (tables, settings, admin): perpetual motion
  next to reading material, and the glow washes out on white unless it is the beam
  variant at low opacity.
- Under 2s per revolution, or with easing. Fast = flicker/alarm; eased = the light
  visibly speeds up and slows down each lap, which reads as a loading spinner.
  Always `linear`, 3–6s.
- Where the parent clips (`overflow: hidden` cards, carousels, sticky bars with no
  padding): the glow is cut off in a hard rectangle and looks broken. Give it room
  (≥24px clearance) or drop the glow and keep only the rim.
- As a loading spinner substitute on a disabled button without also changing the
  label/state — users must not have to decode motion to know the button is busy.

## Reference examples

Honesty labels: this skill comes from Charles Liu reel `1252324413985023`, item 3
("glow around button edge slowly changes colour"). The reel's internals — technique,
period, stops, whether the angle rotates or only the colours shift — were not
observable and are **never claimed below**. Parameters come from the public
equivalents that could be checked, plus synthesis marked [S].

- capturemotion.dev, animated gradient border — **opened in full**. Source of the
  core recipe shape: `@property`-registered angle, conic gradient as border via
  padding-box/border-box backgrounds, blurred duplicate for glow, period and
  performance guidance, static fallback where `@property` is unsupported.
- coyoteconcept, beam border — **snippet-level only**. Confirms the beam variant's
  construction: mostly transparent conic with a short bright arc, ring cut with a
  mask at ~1.5px. Arc length/opacity in the recipe are tuned [S], not copied.
- neko-note — **snippet-level only**. Surfaced the `inherits: true` trap: register
  the angle with `inherits: false` and pseudo-elements / children see the initial
  value, so the glow freezes while the rim spins. The wrapper-owns-the-angle design
  below exists because of this.
- glitch.ezolab — **snippet-level only**; another conic-rim implementation, used only
  as existence confirmation, no values taken.
- Colour-change-only variant (animate hue/stops, angle fixed) — **[S] synthesis**,
  offered because the reel description says "changes colour", which may be all the
  original does. It is the calmer option and is included as a variant, not claimed
  as the reel's mechanism.

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Rim width | 1.5–3px (2px button, 1.5px beam/card) | Thicker reads as a frame, not a rim; beam stays thin or the arc becomes a blob |
| Period | Button 3s, card 4s, range 3–6s | `<2s` flickers; `>6s` looks static/broken. Always `linear infinite` |
| Angle property | `@property --rim-angle`, `syntax:"<angle>"`, `inherits:true`, `initial-value:0deg` | Registration is what makes keyframes interpolate instead of flipping at 50%. `inherits:true` is load-bearing for glow sync |
| Stops | 3–5 brand colours, **first stop = last stop** | The seam rule: unmatched ends show a hard line travelling around the rim |
| Glow | Same conic, `inset:6px`, `filter:blur(10–16px)`, `opacity:.55–.6`, `z-index:-1` in an isolated wrapper | Inset + blur spreads light outward without a hard halo edge; opacity above .6 looks like a drop shadow in colour |
| Beam arc | Transparent ~0–72%, colour ~86%, near-white core ~92%, transparent 100% [S] | Short arc = travelling light; long arc = gradient border again. Keep a bright core stop |
| Hover | Speed up via WAAPI `playbackRate` 1→1.4 [S], or resume if paused-at-rest | Changing `animation-duration` on hover jumps the angle; `playbackRate` does not |
| Focus | `outline:2–3px solid`, `outline-offset:4px`, own colour | Separate from and outside the glow; never replaced by it |
| Budget | 1–2 animated rims per screen | Each one repaints a conic + a blur every frame (see Performance) |
| Fallback | Static conic border at a fixed angle, static soft glow | No-`@property` browsers get a good-looking still button, not a broken one |
| Reduced motion | `animation:none`, rim frozen at a flattering angle (e.g. 135deg) | Static rim keeps the identity, drops the motion |

Stop-picking notes:

- Two adjacent brand hues + one bright accent beats a full rainbow on a real product.
  Rainbow is for demos and AI-tool clichés; if the brand has no spectrum, inventing
  one for a button is a brand decision, not a button decision.
- Keep one stop noticeably brighter — the eye tracks it around the rim, which is the
  motion cue. Five equal stops rotating can look like nothing is moving.
- Dark fill inside the rim (near-black / deep brand tint) makes the rim read as
  light. A white fill inside a glowing rim reads as a sticker.
- On light surfaces use the beam variant or drop glow opacity to ~.35; a saturated
  blur on white looks like a printing error.

## Build recipe

Complete working demo page: a dark hero with (1) the primary rim-glow button,
(2) the beam variant on a translucent fill, (3) a rimmed pricing-style card, and
(4) the colour-change-only variant [S] — four on one page **for demonstration only**;
production budget is 1–2 per screen, and the page says so. JS does three jobs:
feature-detect `@property` (adds `.is-fallback`), pause rims off-screen with
IntersectionObserver, and speed the primary up smoothly on hover via `playbackRate`.

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Rim-glow button — demo</title>
<style>
  /* Registered angle: without @property, keyframes cannot interpolate a custom
     property and the rim would flip discretely. inherits:true is the sync trick:
     the wrapper animates, the button border AND the glow ::before both read the
     inherited value, so they can never drift apart. inherits:false (the common
     copy-paste) freezes the glow at 0deg while the rim spins. */
  @property --rim-angle {
    syntax: "<angle>";
    inherits: true;
    initial-value: 0deg;
  }
  @property --rim-hue {
    syntax: "<number>";
    inherits: true;
    initial-value: 0;
  }

  * { box-sizing: border-box; }
  body {
    margin: 0; min-height: 100svh; display: grid; place-items: center;
    background: #0a0a0f; color: #f4f4f5;
    font: 400 16px/1.55 system-ui, sans-serif; padding: 48px 20px;
  }
  main { max-width: 880px; width: 100%; text-align: center; }
  h1 { font-size: clamp(28px, 5vw, 44px); margin: 0 0 10px; letter-spacing: -.02em; }
  .lede { color: #a1a1aa; margin: 0 auto 40px; max-width: 56ch; }
  .row { display: flex; flex-wrap: wrap; gap: 36px; justify-content: center;
         align-items: center; margin-bottom: 44px; }
  .note { color: #71717a; font-size: 13px; max-width: 62ch; margin: 0 auto; }
  .tag { display: block; margin-top: 14px; font-size: 12px; letter-spacing: .08em;
         text-transform: uppercase; color: #71717a; }

  /* ---- shared rim machinery ---- */
  .rim-wrap {
    --rim-angle: 0deg;
    --rim-stops: #22d3ee, #818cf8, #e879f9, #fbbf24, #22d3ee; /* first = last: no seam */
    position: relative; isolation: isolate; display: inline-block;
    animation: rim-spin 3s linear infinite;
  }
  @keyframes rim-spin { to { --rim-angle: 360deg; } }

  /* Glow: blurred copy of the SAME gradient, behind everything in the wrapper.
     inset 6px pulls it inside the silhouette so blur spreads it outward softly. */
  .rim-wrap::before {
    content: ""; position: absolute; inset: 6px; z-index: -1;
    border-radius: 999px;
    background: conic-gradient(from var(--rim-angle), var(--rim-stops));
    filter: blur(14px); opacity: .58;
    pointer-events: none;
  }
  /* Paused off-screen by JS; also the resting state if you prefer hover-to-spin. */
  .rim-wrap.is-paused { animation-play-state: paused; }

  /* ---- 1. primary rim-glow button ---- */
  .rim-btn {
    appearance: none; cursor: pointer;
    border: 2px solid transparent; border-radius: 999px;
    padding: 15px 34px; min-height: 52px;
    font: 600 16px/1 system-ui, sans-serif; color: #fff;
    /* padding-box layer = fill, border-box layer = rim showing through the
       transparent border. This is the whole border trick; no pseudo needed. */
    background:
      linear-gradient(#13131c, #13131c) padding-box,
      conic-gradient(from var(--rim-angle), var(--rim-stops)) border-box;
    transition: transform .18s ease;
  }
  .rim-btn:hover { transform: translateY(-1px); }
  .rim-btn:active { transform: translateY(0) scale(.98); }
  /* Focus ring is its own thing, outside the glow, never the glow itself. */
  .rim-btn:focus-visible { outline: 3px solid #7dd3fc; outline-offset: 5px; }

  /* ---- 2. beam variant: short bright arc, translucent fill ----
     Translucent fill breaks the padding-box trick (rim would show through the
     fill), so the rim becomes a masked ring on ::after instead. */
  .rim-wrap--beam { animation-duration: 3.6s; }
  .rim-wrap--beam::before { opacity: .4; filter: blur(12px);
    background: conic-gradient(from var(--rim-angle),
      transparent 0 72%, #38bdf8 86%, #f0f9ff 92%, transparent 100%); }
  .beam-btn {
    appearance: none; cursor: pointer; position: relative;
    border: 0; border-radius: 999px; padding: 15px 34px; min-height: 52px;
    font: 600 16px/1 system-ui, sans-serif; color: #e0f2fe;
    background: rgb(56 189 248 / .08); /* translucent: mask ring required */
    transition: transform .18s ease, background .18s ease;
  }
  .beam-btn:hover { background: rgb(56 189 248 / .14); transform: translateY(-1px); }
  .beam-btn:active { transform: translateY(0) scale(.98); }
  .beam-btn:focus-visible { outline: 3px solid #7dd3fc; outline-offset: 5px; }
  .beam-btn::after {
    content: ""; position: absolute; inset: 0; border-radius: inherit;
    padding: 1.5px; /* = rim width */
    background: conic-gradient(from var(--rim-angle),
      transparent 0 72%, #38bdf8 86%, #f0f9ff 92%, transparent 100%);
    /* Cut the middle out: content-box mask excluded from full-box mask. */
    -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
            mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
            mask-composite: exclude;
    pointer-events: none;
  }
  /* A faint static track under the beam so the button edge exists between passes. */
  .beam-btn { box-shadow: inset 0 0 0 1px rgb(56 189 248 / .25); }

  /* ---- 3. rimmed card (4s, thinner, squarer) ---- */
  .rim-wrap--card { animation-duration: 4s; display: block; text-align: left; }
  .rim-wrap--card::before { border-radius: 20px; opacity: .45; filter: blur(16px); }
  .rim-card {
    border: 1.5px solid transparent; border-radius: 20px; padding: 26px;
    background:
      linear-gradient(#111118, #111118) padding-box,
      conic-gradient(from var(--rim-angle), var(--rim-stops)) border-box;
  }
  .rim-card h2 { margin: 0 0 6px; font-size: 20px; }
  .rim-card p { margin: 0 0 16px; color: #a1a1aa; }
  .rim-card .price { font-size: 34px; font-weight: 700; color: #fff; }
  .rim-card a { color: #7dd3fc; font-weight: 600; }
  .rim-card a:focus-visible { outline: 3px solid #7dd3fc; outline-offset: 3px; }

  /* ---- 4. colour-change-only variant [S]: angle fixed, hue travels ----
     Closest literal reading of "glow slowly changes colour". Calmer; the bright
     spot stays put, so it suits a button that must not pull the eye around. */
  .rim-wrap--hue { animation: rim-hue 6s linear infinite; }
  @keyframes rim-hue { to { --rim-hue: 360; } }
  /* hue-rotate on the button would recolour the label; instead rebuild the
     stops from the animated hue number. */
  .rim-wrap--hue { --rim-stops:
    hsl(calc(var(--rim-hue)) 90% 65%),
    hsl(calc(var(--rim-hue) + 70) 90% 65%),
    hsl(calc(var(--rim-hue) + 140) 90% 65%),
    hsl(calc(var(--rim-hue)) 90% 65%); }
  .rim-wrap--hue .rim-btn {
    background:
      linear-gradient(#13131c, #13131c) padding-box,
      conic-gradient(from 135deg, var(--rim-stops)) border-box;
  }
  .rim-wrap--hue::before {
    background: conic-gradient(from 135deg, var(--rim-stops));
  }

  /* ---- fallback: no @property ----
     The static conic at 0deg already renders; JS adds .is-fallback only so the
     demo can label it. Nothing breaks, nothing flips: a still gradient rim with
     a still glow is the designed fallback, not an error state. */
  .is-fallback { animation: none; }

  @media (prefers-reduced-motion: reduce) {
    .rim-wrap { animation: none; --rim-angle: 135deg; } /* flattering still angle */
    .rim-btn, .beam-btn { transition: none; }
    .rim-btn:hover, .beam-btn:hover { transform: none; }
  }
</style>
</head>
<body>
<main>
  <h1>One button gets the light.</h1>
  <p class="lede">A conic rim rotating on a registered <code>@property</code> angle,
  with a blurred copy of the same gradient as its glow — one animated value on the
  wrapper, so rim and glow can never drift apart.</p>

  <div class="row">
    <span>
      <span class="rim-wrap" data-rim>
        <button class="rim-btn" type="button">Start free</button>
      </span>
      <span class="tag">Primary · 3s · hover speeds up</span>
    </span>
    <span>
      <span class="rim-wrap rim-wrap--beam" data-rim>
        <button class="beam-btn" type="button">Watch the beam</button>
      </span>
      <span class="tag">Beam · translucent fill · mask ring</span>
    </span>
    <span>
      <span class="rim-wrap rim-wrap--hue" data-rim>
        <button class="rim-btn" type="button">Colour drifts</button>
      </span>
      <span class="tag">Colour-change only [S] · 6s</span>
    </span>
  </div>

  <div class="row" style="max-width:420px;margin-inline:auto">
    <span class="rim-wrap rim-wrap--card" data-rim>
      <article class="rim-card">
        <h2>Pro</h2>
        <p><span class="price">$12</span> / month</p>
        <p>The featured plan gets the rim; its neighbours stay flat.
           Card period is 4s — bigger perimeter, slower lap.</p>
        <a href="#pro">Choose Pro</a>
      </article>
    </span>
  </div>

  <p class="note">Demo shows four variants on one page. In production: 1–2 animated
  rims per screen, paused off-screen, focus ring separate from the glow, static rim
  under reduced motion and where <code>@property</code> is unsupported.</p>
</main>

<script>
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wraps = [...document.querySelectorAll('[data-rim]')];

  // Feature-detect @property registration. CSS.registerProperty existing is the
  // practical signal; where it is missing the static gradient already renders,
  // so the fallback is just: stop pretending to animate, label it for the demo.
  const supportsProperty =
    typeof CSS !== 'undefined' && 'registerProperty' in CSS;
  if (!supportsProperty) {
    wraps.forEach(w => w.classList.add('is-fallback'));
  }

  if (!reduced && supportsProperty) {
    // Pause off-screen: a conic + blur repaint per frame is real paint work,
    // and nobody sees a rim below the fold. Resume on re-entry.
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(entries => {
        entries.forEach(e =>
          e.target.classList.toggle('is-paused', !e.isIntersecting));
      }, { rootMargin: '80px' });
      wraps.forEach(w => io.observe(w));
    }

    // Hover speed-up without the angle jump: changing animation-duration
    // restarts progress calculation and the rim visibly teleports.
    // playbackRate scales time itself, so position is continuous.
    const fineHover = matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (fineHover) {
      wraps.forEach(w => {
        const setRate = rate => w.getAnimations().forEach(a => {
          // updatePlaybackRate keeps currentTime continuous in supporting
          // browsers; plain playbackRate assignment is the fallback.
          if (a.updatePlaybackRate) a.updatePlaybackRate(rate);
          else a.playbackRate = rate;
        });
        w.addEventListener('pointerenter', () => setRate(1.45));
        w.addEventListener('pointerleave', () => setRate(1));
      });
    }
  }
  // Reduced motion / no @property: nothing runs. CSS already froze the rim at a
  // static angle; the buttons are ordinary buttons with ordinary focus rings.
</script>
</body>
</html>
```

Notes that matter in production:

- **The `inherits: true` trap.** Most copy-pasted `@property` snippets register with
  `inherits: false` (the spec's example default). Animate the angle on the button
  itself and its `::before` glow then reads the *initial* value forever — rim spins,
  glow frozen, sync gone. Two fixes: register `inherits: true` and animate a wrapper
  (recipe), or animate button and pseudo with identical animations (drift-prone).
  Wrapper + inherits is the robust one.
- **Seam rule.** First and last conic stops must be the same colour, or a hard edge
  travels around the rim once per lap. With the beam, both ends are `transparent`,
  which satisfies the rule for free.
- **Fill decides the technique.** Opaque fill → padding-box/border-box backgrounds,
  no pseudo-element spent on the rim. Translucent/glass fill → the border-box layer
  would show through the fill, so use the mask-composite ring (`padding` = rim
  width, `mask-composite: exclude`, `-webkit-mask-composite: xor` for Safari).
- **Glow needs room and isolation.** `isolation: isolate` on the wrapper keeps the
  `z-index: -1` glow behind the button but above the page; without it the glow can
  slide behind ancestor backgrounds and vanish. Ancestors need ≥24px clearance or
  the blur clips into a rectangle.
- **Hover speed-up:** never swap `animation-duration` (angle jumps). WAAPI
  `updatePlaybackRate(1.45)` is continuous. The alternative pattern is paused-at-rest
  (`animation-play-state: paused`, resume on hover/focus) — better for secondary
  placements where ambient motion is too much.
- **Fallback is designed, not degraded.** Without `@property` (older Firefox/Safari),
  the keyframes simply do not interpolate and the static conic renders. Test that
  still frame: pick stops that look good frozen, because some users only ever see
  that. A rotating-oversized-pseudo fallback (transform-rotated conic square,
  clipped) exists but complicates glow sync and corner radius — only add it if
  animated-in-every-browser is a hard requirement [S].

## Mobile / touch

- No hover on touch: the rim simply runs at base period, which is the design. The
  `playbackRate` speed-up is bound only under `(hover: hover) and (pointer: fine)`,
  so taps never trigger it.
- Tap feedback is the `:active` scale (.98) plus the platform highlight — keep
  `-webkit-tap-highlight-color` sensible on dark fills; the rim itself must not be
  the only press feedback.
- Hit target ≥44px tall (recipe: 52px). The glow is `pointer-events: none` and must
  never extend the tappable area into neighbouring controls.
- Glow clearance on small screens: page padding ≥20px, and never place the button
  flush against a clipped container edge — a half-clipped glow on a phone reads as
  a rendering bug.
- Battery/thermals: one rim repainting conic+blur at 60fps is measurable on low-end
  Android. The off-screen pause helps; also consider pausing when
  `document.hidden` (browsers throttle, but explicit is cheaper) and dropping glow
  blur to 10px under a `(max-width: 480px)` query.

## Accessibility

- **The glow is never the focus indicator.** `:focus-visible` gets a 3px solid
  outline at 5px offset, in a colour that contrasts with both page and glow. The
  offset puts the ring outside the blur so it stays crisp. Removing the outline
  because "the button already glows" fails keyboard users outright.
- **Meaning is never motion-only.** The label says what the button does; the rim
  adds emphasis, not information. If the rim signals "recommended plan", say
  "Recommended" in text too.
- `prefers-reduced-motion: reduce`: animation off, rim frozen at 135deg, hover lift
  removed. Enforced in CSS alone (JS also skips its bindings), so it holds even if
  scripts fail. The static rim keeps brand identity without movement.
- Contrast: label vs fill ≥4.5:1 as usual — check it against the *fill*, not the
  rim. Rim stops against the page should reach ~3:1 somewhere in the lap so the
  button boundary is perceivable; the beam variant's faint static track
  (`inset` box-shadow) guarantees an edge even when the arc is on the far side.
- Period floor is an accessibility rule too: ≥3s/lap, `linear`, no flashing stops.
  Nothing here strobes, but a 1s rainbow rim next to text is a vestibular and
  attention problem.
- Screen readers: wrapper and glow are plain spans/pseudos with no roles; the button
  announces normally. Do not add `aria-label`s describing the effect.

## Performance

- This is **paint-bound, not compositor-bound**: every frame repaints the conic
  gradient (rim) and a blurred gradient (glow). `will-change` does not fix paint;
  do not blanket-apply it. Budget is the fix: 1–2 per screen.
- Blur is the expensive half. 10–16px over a button-sized box is fine; the same
  trick on a full-width banner or large card is not — cap glow area, or drop the
  glow and keep the rim on big surfaces.
- Pause off-screen (IntersectionObserver, recipe) and let the browser throttle
  hidden tabs. An ambient loop nobody can see is pure battery cost.
- Cheaper alternative when many elements want the look: animate only on
  hover/focus (paused-at-rest pattern), or give secondary elements the static
  gradient rim with no animation at all — most of the identity, zero per-frame cost.
- No JS animation loop, no rAF: CSS keyframes on a registered property, JS only for
  pausing and hover rate. If JS never loads, the rim still spins and the button
  still works.

## Do / Don't

- Do spend the rim on exactly one action per screen; scarcity is what makes it read
  as "the" button.
- Do close the seam (first stop = last stop) and include one brighter stop for the
  eye to track.
- Do register the angle `inherits: true` on a wrapper so rim and glow share one
  value; test the glow actually moves.
- Do design the frozen frame — reduced-motion and no-`@property` users see it
  permanently.
- Don't ease it, don't go under 2s, don't rainbow a brand that has no spectrum.
- Don't let the glow replace the focus outline, clip it with `overflow: hidden`,
  or stack it on a magnetic/tilt/shimmer button — one craft detail per component.
- Don't animate `border-color`/`background-position` imitations or `hue-rotate`
  the whole button (label recolours, text shimmers).
- Don't ship four spinning rims because the demo page has four; that page is a
  catalogue, not a layout.

## Combination notes

Router — which glow/rim skill is this?

| Ask | Skill | Why |
|---|---|---|
| Frosted glass panel with a soft ambient glow behind/around it | `frosted-glass-glow` | Panel material + static glow; nothing travels around an edge |
| HDR bloom / light bleeding in a WebGL scene | `bloom-glow` | Shader post-process, scene-scale, not a DOM border |
| Button pulled toward the pointer, label counter-translates | `magnetic-button` | Pointer attraction; can host a *static* rim, not a spinning one |
| Shimmer sweeping across text or a surface | `shimmer-text` / `organic-shimmer` | Fill/surface effect; the border is not the carrier |
| Conic light travelling around a button/card edge + synced blurred glow, or a single beam arc | **`rim-glow-button`** (this) | `@property` angle, rim + glow sync, 1–2 per screen |

- **Micro-interactions router:** add the row "primary CTA / featured card with a
  travelling conic rim + glow (or beam arc) → `rim-glow-button`". Budget exception
  to note in the router: ambient loop, so 1–2 per screen and pause off-screen,
  unlike one-shot micro-interactions.
- Composes with: a plain hover lift/scale (recipe), scroll-reveal entrance for the
  section (rim starts after reveal), static gradient rims on secondary buttons.
- Does not compose with: magnetic pull, tilt, spotlight-border, or shimmer on the
  same button — pick one detail. A rimmed card containing a rimmed button is also
  two details competing; rim the card *or* its CTA.
- Beam variant is the bridge to glass UI: translucent fill + mask ring sits happily
  next to `frosted-glass-glow` panels, as long as the panel glow is static.

## What changed from the reel claim

The reel shows a glow around a button edge slowly changing colour; its internals
were not observable, so nothing here is attributed to it — not the rotation, not
the period, not the stops. The travelling-angle mechanism, tokens, and fallback are
from the opened capturemotion.dev reference; the beam ring and the `inherits: true`
trap are snippet-level (coyoteconcept, neko-note) with arc values tuned here; the
colour-change-only variant is synthesis [S] included because it is the literal
reading of the reel description and the calmer production option. Additions a live
site needs that no reel shows: off-screen pausing, `playbackRate` hover speed-up
without an angle jump, a focus ring independent of the glow, the 1–2-per-screen
budget, and a designed static frame for reduced motion and no-`@property` browsers.
Honesty guard for reuse: present this as "conic rim-glow button with synced glow,
parameters from public references", never as a recreation of the reel's exact
effect.
