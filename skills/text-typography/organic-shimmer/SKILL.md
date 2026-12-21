---
name: organic-shimmer
description: "Build organic shimmer (border beam) \u2014 light with a bright head, fading tail and halo spill laps one card's border autonomously via a conic-gradient wedge and ring mask, lit arc 15\u201325% of the lap, 4\u201314s per lap. Use for one featured/pricing/AI card per viewport on dark surfaces. Router \u2014 cursor lights a frosted grid = frosted-glass-glow; light laps one card by itself = this. Never on ordinary cards, never multiple beams competing, never the only state indicator, static gradient border under reduced motion."
---

# Organic Shimmer (Border Beam)

Primary motion: a glow travels around a card's border. **Craft detail: it feels like light, not a rotating stripe** — a bright head, a colour-shifted fading tail, and a halo that spills off the edge onto the surroundings, over a faint static hairline so the card edge exists even when the beam is elsewhere. This is the documented "border beam / shine border" family (Magic UI lineage).

This is a component-level micro-interaction from the high-craft pack: many micro details may share a page, but the beam is an attention claim — **one per viewport**. The `micro-interactions` router skill decides when this layer applies; this skill is the recipe.

**Router rule:** *cursor lights the grid = `frosted-glass-glow` · light laps one card by itself = organic shimmer (this) · soft wash across the edge with no distinct head = shine-border variant inside this skill.* Frosted-glass-glow is pointer-driven (a lamp follows the cursor behind frosted tiles; idle = unlit); this is autonomous (light laps on a clock, no pointer, no frost, no grid; idle *is* the effect). They share masked border-ring DNA — cross-referenced, not merged, because the drivers and usage contracts differ.

## When to use

- One hero card, featured pricing tier, AI-result card, or "new" panel per viewport — the beam singles it out.
- Dark surfaces, where glow has darkness to spill into.
- Signalling "special / live / AI" on a single object while its job is active.

## When NOT to use

- Ordinary content cards, form fields, error-adjacent UI — it claims attention those don't deserve.
- Several beams at once (two cancel out; 10+ is also a paint-cost failure). Absolute max ~3, phase-offset so laps never synchronise.
- As the only indicator of state — selected/focus need non-animated cues too.
- Left lapping forever on a settled page. Pause/stop when the card's job is done (e.g. generation finished) or off-screen.
- Light UI without adjustment: use deeper colours and a thinner halo, or skip.

## Reference examples (researched 2026-12-12)

- **Animshelf — Border Beam** (opened + full CSS in snippet): `@property --angle`, conic arc 80deg (`#FFA200 → #FF4AD6`), ring mask trimmed to 1.5px, `drop-shadow(0 0 4px)` glow, 4s linear, reduced-motion stops. https://www.animshelf.dev/animations/border-beam/
- **Magic UI Border Beam** (snippet, registry mirrors): size 50, duration 6s/lap, `#ffaa40 → #9c40ff`, borderWidth 1; newer offset-path variant travels the rounded-rect path. https://shadcn-explorer.inaridiy.com/c/magicui/border-beam
- **Magic UI Shine Border** (snippet): calmer sibling — radial gradient at 300% size washing across and back over 14s, no distinct head. https://www.aicssanimations.com/guides/border-animation-examples
- **Cinematic Effects dev guide** (snippet): guardrails — <1s rotation is strobe territory, ≥50% arc = no beam just a border, not for 10+ instances, don't stack beam+glow+aurora+neon in one viewport. https://camoa.github.io/dev-guides/css/css-craft/cinematic-effects/
- **Sunsided — Border beam** (snippet): mechanism — nothing travels, a conic wedge turns in place and the ring mask shows only the border; blurred copy (`blur(12px)`, opacity .7) as halo. https://sunsided.github.io/web-visual-fx/border-beam
- ⚠️ Honesty: Charles Liu's demo internals are not observable; parameters are from the equivalents above. The off-screen pause guardrail is labelled synthesis.

## Design tokens

| Token | Value |
|---|---|
| Technique | Conic-gradient wedge + `mask-composite: exclude` ring; `@property --angle <angle>` 0→360deg linear infinite |
| Ring width | 1–2px (1.5px typical), radius matches card (14–20px) |
| Lit arc | 15–25% of lap (~60–90deg); rest transparent. ≥50% destroys the beam read |
| Colours | Head → tail → transparent comet (e.g. `#ffaa40 → #9c40ff`); brand accent pair preferred. Symmetric blob = mechanical |
| Lap duration | 4–6s energetic, 12–14s calm; scale with perimeter (constant speed, not constant lap time); never <3s |
| Halo | `drop-shadow(0 0 4px colour)` or blurred ring copy `blur(12px)` opacity ~0.7 |
| Base border | Static hairline under the beam (white 8–18% on dark) |
| Count | 1 per viewport (max ~3 phase-offset); pause off-screen |
| Reduced motion / no `@property` | Static gradient/accent border |

## Build recipe

CSS-only conic wedge + ring mask. Two subtleties that break it if missed: the gradient must be declared **on the ring element itself** (custom-property resolution freezes otherwise), and `@property` needs `inherits: false` so only the ring restyles.

```html
<article class="beam-card">
  <h3>Pro plan</h3>
  <p>The tier the beam is singling out.</p>
</article>

<style>
  @property --angle {
    syntax: "<angle>";
    initial-value: 0deg;
    inherits: false;
  }
  .beam-card {
    position: relative;
    border-radius: 18px;
    padding: 24px;
    background: #101014;
    color: #f2f2f5;
    border: 1px solid rgb(255 255 255 / 0.12); /* static hairline */
    font: 400 15px/1.5 system-ui, sans-serif;
  }
  .beam-card::before {
    content: "";
    position: absolute;
    inset: -1px;
    border-radius: inherit;
    padding: 1.5px; /* ring width */
    background: conic-gradient(
      from var(--angle),
      transparent 0deg,
      transparent 270deg,
      #ffaa40 320deg,   /* tail colour */
      #9c40ff 355deg,   /* bright head */
      transparent 360deg
    );
    -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
    -webkit-mask-composite: xor;
            mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
            mask-composite: exclude;
    filter: drop-shadow(0 0 4px rgb(156 64 255 / 0.55)); /* halo spill */
    pointer-events: none;
    animation: beam-lap 6s linear infinite;
  }
  @keyframes beam-lap {
    to { --angle: 360deg; }
  }
  /* Calm register: 12–14s. Energetic: 4s. Never under 3s. */
  .beam-card.calm::before { animation-duration: 13s; }
  .beam-card.paused::before { animation-play-state: paused; }

  @media (prefers-reduced-motion: reduce) {
    .beam-card::before {
      animation: none;
      background: linear-gradient(135deg, #ffaa40, #9c40ff);
      filter: none;
    }
  }
</style>

<script>
  // Pause the lap when the card is off-screen (synthesis guardrail).
  const card = document.querySelector('.beam-card');
  new IntersectionObserver(([entry]) => {
    card.classList.toggle('paused', !entry.isIntersecting);
  }).observe(card);
</script>
```

**Shine-border variant:** replace the conic wedge with a radial gradient at 300% size, animate `background-position` across and back over ~14s — the whole edge breathes colour, no head. Choose beam for "travelling light", shine for "ambient premium edge".

**Offset-path variant** (Magic UI current): a small gradient element travels `offset-path: rect(...)` around the container — truer constant-speed perimeter travel (conic wedge speed varies with aspect ratio), but needs JS and path sync on resize. CSS wedge is the default.

## Mobile / touch

Works as pure CSS. Reduce halo blur (paint cost), consider a slower lap, and verify the ring mask + radius render identically at small sizes. Where `@property` is unsupported the animation simply doesn't run — the static hairline plus a gradient fallback must still look intentional; test it.

## Accessibility

- Decorative layer: `pointer-events: none`, no text or interactive content in the beam; mark any separate beam element `aria-hidden="true"`.
- Photosensitivity: lap ≥3s, soft arc, no flashing, never multiple fast beams.
- Card text passes contrast against the card background alone — glow never carries legibility.
- On interactive cards, beam colour ≠ focus colour, and the focus-visible ring must stay distinguishable from the beam.
- Reduced motion: no travelling light, no pulse — static gradient border remains.

## Performance

- `@property` angle animation repaints the conic gradient each frame on that element — fine for 1–3 cards, not 10+. `inherits: false` keeps content from restyling.
- Halo is the expensive layer: one blurred copy/drop-shadow max, static blur value; animate opacity only, never shadow blur per-frame.
- Pause off-screen (recipe above); stop entirely when the card's job completes.

## Do / Don't

- ✅ One beam, dark surface, comet head/tail, halo, hairline underneath.
- ✅ Lap time scaled to card perimeter; calm register for premium, faster only for energetic brands.
- ✅ Static gradient border as the reduced-motion/no-`@property` state.
- ❌ Beam on every card in a grid — that's frosted-glass-glow's job, or no effect's.
- ❌ Arc covering half the lap, symmetric blob, or <3s rotation.
- ❌ Beam + glow + aurora + neon stacked in one viewport.

## Combination notes

Micro layer, routed by `micro-interactions`. The beam is this component's one craft detail — don't also give the same card a hover tilt/glare or magnetic pull. It composes with page-level effects (it is not a hero effect and doesn't consume the hero budget), but if `frosted-glass-glow` is lighting a grid in the same viewport, the beam card must not sit inside that grid competing with the cursor lamp.

## What changed from the reel claim

The reel shows a glowing edge moving "organically… like light" with no construction. Research identified it as the border-beam family and added the numbers that make it read as light: 15–25% lit arc, head→tail comet asymmetry, halo spill, static hairline beneath, 4–14s lap scaled to perimeter — plus the one-per-viewport cap and the router split from frosted-glass-glow.
