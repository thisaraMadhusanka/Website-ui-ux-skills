---
name: colour-flood-transition
description: "Build a colour flood transition \u2014 paint floods radially out of a causal origin (bucket, clicked swatch/card, tap point) with a noise-displaced paint edge, and the flood colour becomes the destination page itself, with no drain leg. Use for major navigation or product/colourway changes where each destination owns a colour and arrival should feel physical. HARD LIMIT \u2014 all three are mandatory: (1) radial flood from a causal origin, (2) noise-displaced edge (feTurbulence + feDisplacementMap), (3) flood colour === destination background, no drain. A plain expanding clip-path circle interstitial is NOT this skill; use Curved Wipe instead. Flood 0.8\u20131.1s; reduced motion gets a fade or instant swap, never a slower flood."
---

# Colour Flood Transition

Paint pours out of a bucket — or out of the swatch you just clicked — spreads across the screen with a wobbling, lobed rim, and when it settles you are simply *on* the new page: the flood colour is the destination's background, its content emerging over the settled paint. There is no curtain and no second leg. The colour arriving is the page arriving, and the colour carries information — each destination owns one.

**This skill is conditional.** It exists only while all three of these hold: **(1)** a radial flood from a causal origin (bucket mouth, clicked element, tap point — origin is part of the meaning); **(2)** a noise-displaced paint edge, so the rim lobes and fingers like liquid instead of reading as a geometric iris; **(3)** the flood colour becomes the destination page, with no drain/leave leg. Drop the wobble and the colour-stays model and what remains — a plain expanding `clip-path: circle()` interstitial — collapses into a variant of Curved Wipe / Mask Reveal. Build that with those skills instead; do not ship it under this name.

This skill is one effect only. For a full page, combine it with at most 3–4 other effects from the pack (one hero effect maximum) — and reserve the flood for section/product-level moves, not every click.

## When to use

- Major navigation or product/colourway changes where arrival should feel physical: paint poured, room repainted, colourway swapped.
- Commerce/editorial sites where each destination owns a saturated colour and navigation literally repaints the screen in it.
- A bucket/swatch composition already on the page, so the flood has a visible source.

## When NOT to use

- Every minor navigation. A ~1s flood on every click fatigues exactly like a 2.2s wipe, just slower to notice. Minor moves get a crossfade or a shortened 0.5s flood.
- No causal origin: a flood from screen centre with no source reads as a generic iris reveal and forfeits the effect's identity.
- Destinations whose backgrounds cannot be the flood colour (busy photographic pages; near-identical adjacent colours make it invisible).
- As a loading veil with an unbounded hold: if the swap can stall, the flood becomes a wall of paint. Prefetch, cap the hold, fail safe to ordinary navigation.
- Reduced motion: no spreading edge at all (see Accessibility).

## Reference examples (researched 2026-12-11)

Source reel: SmartDuke Technologies (@smartduketech), "10 website effects that don't feel like AI slop" — the "Plumb" colour flood. Demo internals are not linked and are not invented here (a snippet lists a SmartDuke "Plumb" commerce template; unopened, it verifies no mechanics). Parameters come from these opened equivalents:

- **inkblot — Erwann Mest** (closest equivalent: "a hand-inked page transition: a turbulence-edged circle of colour that spills from a click, in pure CSS and SVG"): https://kud.io/projects/inkblot — cover/reveal/veil modes, promise-based `await spill(...)`, bfcache `pageshow` clear, reduced motion becomes a plain fade. Durations/filter constants unpublished — not attributed to it.
- **Liquid Image Reveal — DiMaac UI** (the verified organic-edge parameter set; an image reveal, not a page transition): https://ui.dimaac.com/components/liquid-image-reveal — baseFrequency 0.02, octaves 3, displacement 80px, radius = farthest-corner hypot + 0.6 × displacement, filter-region padding, keyboard origin fallback.
- **CodyHouse — Ink Transition Effect** (the classic paint/ink flood, sprite route): https://codyhouse.co/gem/ink-transition-effect/ — 25-frame alpha sprite, 0.8s cover. Proves the look and timing; the SVG-filter route is the modern build.
- **Thomas Alex — Flooding the page with a new theme** (clean-circle flood, honest timing comparison): https://www.thomasalex.in/lab/theme-flood — 800ms circle `cubic-bezier(.45,.05,.2,1)`, radius hypot + 60px, blob seam failure, and the retired 1.7s WebGL blot ("a long time to wait for a colour" — the duration ceiling).

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Structure | **FLOOD → (swap at full cover, if any) → CONTENT EMERGES**; **no drain leg** | The destination model. Total perceived ~1.2–1.6s vs Curved Wipe's ~2.2s cover→hold→leave. |
| Origin | Bucket mouth / clicked element / tap point; keyboard (`event.detail === 0`) → element centre | Causal and readable, or it is not this effect. Clamp to viewport. |
| Radius | `hypot(max(x, W−x), max(y, H−y)) + overshoot`; overshoot **0.6 × displacementScale** (organic) or **+60px** (clean fallback) | Displacement pulls parts of the rim inward; without overshoot corners leak. Avoid `circle(150%)` — it wastes the last part of the animation off-screen. |
| Progress model | Tween 0→1, **recompute radius per frame** from live viewport size | Rotation/resize mid-flood still ends at full cover. |
| Flood duration | **0.8–1.1s** desktop, **0.7–0.9s** mobile | CodyHouse ink 0.8s; Thomas circle 0.8s. 2.2s is image-reveal pacing, not navigation; 1.7s was retired for slowness. |
| Flood ease | `power2.out` or `cubic-bezier(.45,.05,.2,1)` | Slow start so the first frames read as a drop landing, not a wipe starting. Avoid `expo.out` (paint teleports) and symmetric `inOut` (delays the drop read). |
| Edge wobble | `feTurbulence` fractalNoise, baseFrequency **0.01–0.02**, octaves **3** (2 mobile), displacement **40–90px** desktop / 30–50px mobile, `colorInterpolationFilters="sRGB"` | Verified working point 0.02 / 3 / 80px on a component box; viewport scaling is the adaptation. Low frequency = broad lobes, not ripples. |
| Filter region pad | `ceil(displacementScale) + 2`px every side | Otherwise the noise pulls in transparency and tears holes at the edges. |
| Hold | **0–0.25s**; swap only at full cover; prefetch on hover/focus/touchstart | No name-reading hold needed — the colour is the destination. |
| Content emergence | Stagger from **~70–85% coverage**; flood colour **=== destination background exactly** | Starting everything after full cover wastes the flood's energy. Any mismatch (grain, gradient) shows a seam when the overlay is removed. |
| Colour | One flat saturated paint colour per destination; destination palette designed *from* it; contrast-verified ink | Flat fill, not gradient — paint is opaque and even. Adjacent destinations must not have near-identical colours. |
| At full cover | **Remove the filter/overlay**; page background takes over | A full-viewport turbulence filter left running under the new page is pure waste. |
| Overlay size | `100dvh` / `100lvh` | Mobile browser chrome must not leak the swap at the bottom edge. |
| Drain (interstitial variant only) | 0.6–0.9s `power2.in` back to origin | Only if you deliberately build the cover→swap→drain curtain model — and then reconsider whether Curved Wipe is the honest skill. |

## Build recipe

Two content models: **clipped destination** (the new page itself is revealed through the growing organic circle — live from frame one, no hidden swap) and **swap-at-full-cover, colour stays** (paint covers, DOM swaps underneath, overlay removed onto an identical background). The recipe below is the second, self-contained: colourway buttons flood from their own centre and repaint the stage. For multi-page use, swap the stage mutation for your router's navigation at full cover — the plumbing notes after the code cover that.

```html
<main class="flood-stage" id="floodStage">
  <p class="flood-kicker" id="floodKicker">Colourway 01</p>
  <h1 id="floodTitle">Plumb</h1>
  <p id="floodBody">Paint floods out of the swatch and becomes the page.</p>
  <nav class="flood-swatches" aria-label="Colourways">
    <button type="button" data-colour="#5b2a86" data-name="Plumb" data-kicker="Colourway 01" style="--c:#5b2a86">Plumb</button>
    <button type="button" data-colour="#0e6e5c" data-name="Verdigris" data-kicker="Colourway 02" style="--c:#0e6e5c">Verdigris</button>
    <button type="button" data-colour="#c2451e" data-name="Ochre Rust" data-kicker="Colourway 03" style="--c:#c2451e">Ochre Rust</button>
  </nav>
</main>
<p class="visually-hidden" role="status" aria-live="polite" id="floodLive"></p>
```

```css
.flood-stage {
  min-height: 100dvh; padding: 8vh 6vw; box-sizing: border-box;
  background: #5b2a86; color: #fdf8ef; /* flood colour === stage background, always */
  font-family: "Inter", sans-serif;
}
.flood-stage h1 { font-size: clamp(48px, 9vw, 120px); margin: .1em 0; line-height: .95; }
.flood-kicker { letter-spacing: .16em; text-transform: uppercase; font-size: 12px; }
.flood-swatches { display: flex; gap: 12px; margin-top: 40px; flex-wrap: wrap; }
.flood-swatches button {
  min-width: 44px; min-height: 44px; padding: 12px 18px; border-radius: 999px;
  border: 2px solid currentColor; background: var(--c); color: #fdf8ef; cursor: pointer;
  font: 600 14px "Inter", sans-serif;
}
.flood-overlay { position: fixed; inset: 0; width: 100%; height: 100dvh; z-index: 60; pointer-events: none; }
.visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
```

```js
const stage = document.getElementById('floodStage');
const live = document.getElementById('floodLive');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
let flooding = false;

const SVGNS = 'http://www.w3.org/2000/svg';
function buildOverlay(colour, scale, octaves) {
  const svg = document.createElementNS(SVGNS, 'svg');
  svg.setAttribute('class', 'flood-overlay');
  svg.setAttribute('aria-hidden', 'true');
  const pad = Math.ceil(scale) + 2; // filter region pad token
  svg.innerHTML =
    '<defs><filter id="floodWobble" x="' + (-pad) + '" y="' + (-pad) + '"' +
    ' width="' + (innerWidth + pad * 2) + '" height="' + (innerHeight + pad * 2) + '"' +
    ' filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">' +
    '<feTurbulence type="fractalNoise" baseFrequency="0.015" numOctaves="' + octaves + '" seed="7"/>' +
    '<feDisplacementMap in="SourceGraphic" scale="' + scale + '" xChannelSelector="R" yChannelSelector="G"/>' +
    '</filter></defs>' +
    '<circle r="0" fill="' + colour + '" filter="url(#floodWobble)"/>';
  document.body.appendChild(svg);
  return { svg, circle: svg.querySelector('circle') };
}

function applyDestination(btn) {
  stage.style.background = btn.dataset.colour; // identical to flood colour: no seam
  document.getElementById('floodTitle').textContent = btn.dataset.name;
  document.getElementById('floodKicker').textContent = btn.dataset.kicker;
  live.textContent = btn.dataset.name; // polite announcement of the swap
}

function flood(btn, originX, originY) {
  if (flooding) return; // ignore double-clicks; queue at most one navigation
  if (reduced.matches) { applyDestination(btn); return; } // fade/instant, never a slower flood
  flooding = true;
  const mobile = innerWidth < 720;
  const scale = mobile ? 40 : 72;               // displacement token band
  const { svg, circle } = buildOverlay(btn.dataset.colour, scale, mobile ? 2 : 3);
  svg.style.pointerEvents = 'auto';             // block input while flooding
  const t0 = performance.now();
  const DUR = mobile ? 800 : 950;               // 0.8–1.1s / 0.7–0.9s bands
  let swapped = false;
  const failSafe = setTimeout(() => {           // stuck-overlay fail-safe (~5s pattern)
    applyDestination(btn); svg.remove(); flooding = false;
  }, 5000);
  const frame = (now) => {
    const k = Math.min(1, (now - t0) / DUR);
    const eased = 1 - Math.pow(1 - k, 2);       // power2.out — drop lands, then surge
    // Radius recomputed per frame from live viewport; + 0.6 × displacement overshoot
    const farthest = Math.hypot(Math.max(originX, innerWidth - originX),
                                Math.max(originY, innerHeight - originY));
    circle.setAttribute('cx', originX);
    circle.setAttribute('cy', originY);
    circle.setAttribute('r', (farthest + scale * 0.6) * eased);
    if (k >= 1 && !swapped) {
      swapped = true;
      applyDestination(btn);                    // swap ONLY at full cover
      clearTimeout(failSafe);
      svg.remove();                             // kill the filter; background takes over
      flooding = false;
      return;
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

document.querySelectorAll('.flood-swatches button').forEach((btn) => {
  btn.addEventListener('click', (e) => {
    let x = e.clientX, y = e.clientY;
    if (e.detail === 0 || !x) {                 // keyboard activation: element centre
      const r = btn.getBoundingClientRect();
      x = r.left + r.width / 2; y = r.top + r.height / 2;
    }
    flood(btn, x, y);
  });
});

// bfcache restore must never return to a page still covered in paint
window.addEventListener('pageshow', (e) => {
  if (e.persisted) document.querySelectorAll('.flood-overlay').forEach((el) => el.remove());
});
```

Notes on the recipe — the shared plumbing (cross-referenced from Curved Wipe, not re-derived):

- **Prefetch on intent:** hover/focus/touchstart on the link or swatch starts loading the destination, so the hold never stretches. Hard-cap any loading hold and fail safe to ordinary navigation.
- **Swap discipline:** update title/history/scroll inside the swap, move focus to the new page's heading, announce via a polite live region (as above). The overlay is `aria-hidden` decoration. In the clipped-destination variant there is no hidden swap at all — the real new page is visible inside the flood from frame one (View-Transition style).
- **Content emergence:** stagger the destination's headline/hero in from ~70–85% coverage, not after full cover. Disable any global body colour transition during the flood, or circle + fade double up and look like a mistake.
- **Interruptibility:** a second navigation mid-flood should retarget from current coverage, not restart from zero. The recipe's ignore-while-flooding is the floor, not the ceiling.
- **Back button / reverse:** drain toward the original origin, or flood the previous page's colour from the same point. The `pageshow` + `persisted` clear above is mandatory.
- **Fallback ladder:** displaced circle → clean `clip-path: circle()` (radius hypot + 60px, same origin/colour model — still reads as a flood) → crossfade → plain navigation with no JS. Choose by capability, reduced motion, or a frame-time check on low-end phones.
- **Optional paint behaviours** (each costs): satellite droplets merging via the gooey blur + alpha-threshold filter, a darker wet edge ring, drips after cover. Droplets are the first mobile cut. Displacement noise stays static — drifting `seed` is CPU work.

## Mobile / touch replacement

- Origin = tap point or the bucket/swatch centre; taps work unchanged, no hover dependency. Keep the bucket/swatch a real ≥44px target.
- Overlay sized `100dvh`; displacement ~30–50px and octaves 2 on phones; flood shortened to ~0.7–0.9s.
- Full-viewport SVG turbulence displacement is the perf risk on low-end phones (CPU filter over every pixel, every frame). Use the fallback ladder — the clean circle still reads as a flood if origin and colour-as-destination are kept.
- No-JS: ordinary links, destination background correct on arrival, overlay never covers.

## Accessibility

- `prefers-reduced-motion: reduce` = **no spreading edge at all** — plain fade or instant swap to the destination background. Never a slower flood; a large saturated colour sweeping the whole screen is precisely the vestibular trigger the preference exists for. Gate with `matchMedia` before building anything.
- Keyboard activation has no pointer position: flood from the element's centre (`event.detail === 0`), and keep focus management + live-region announcement identical to pointer use.
- The flood colour becomes a page background, so WCAG contrast applies to everything on it — verify ink against every destination colour, not just the first.
- Block input during the flood, but never trap focus in the overlay; it is `aria-hidden` and removed at full cover.

## Performance

- The organic route re-rasterises the filtered region per frame on CPU. Bound it: octaves ≤3 (2 mobile), frequency low, displacement modest, one flood at a time, **filter removed the moment full cover is reached**. Never leave it running as ambient decoration.
- The clean route (`clip-path: circle()` on the incoming page / View-Transition pseudo-element) is the cheapest and browser-composited — but no wobble, which is why it is the fallback, not the build.
- The sprite route (16000×360px for one baked colour) is historical proof only; the WebGL blot was retired for duration/complexity.
- The hidden cost is the swap under the flood: fetch/parse/image decode. Prefetch on intent so the hold stays designed. `will-change` only during the flood; clear props after.

## Do / Don't

- ✅ Do mandate all three: causal origin, displaced paint edge, colour-becomes-destination with no drain leg.
- ✅ Do give each destination its own flat paint colour and design its palette from that colour.
- ✅ Do prefetch on intent, swap only at full cover, announce the swap, and clear the overlay on bfcache restore.
- ✅ Do kill the filter at full cover and let the page background take over seamlessly.
- ❌ Don't ship a plain expanding circle interstitial under this name — that is a Curved Wipe variant; use that skill.
- ❌ Don't flood from screen centre with no source, or flood on every minor click.
- ❌ Don't let flood colour and destination background differ by even a gradient step — the seam will show.
- ❌ Don't stretch the flood toward 1.7s+, leave the turbulence filter running, or slow-flood under reduced motion.

## Combination notes

- Pairs well with: Mask Reveal card entrances on the destination page (after arrival, not during), Text Roll nav, a Magnetic Button on the colourway CTA. Content stagger inside the flood is part of this skill, not a second effect.
- Clashes with: Curved Wipe on the same site (two page-transition languages — pick one), Brushstroke Transition in the same flow (two paint metaphors), Grain Dissolve as the arrival moment (the flood already is the arrival).
- Page budget: this is a navigation system, not a hero effect — but it spends the page's transition budget entirely. Everything it lands on should be comparatively quiet.

## What changed from the original reel claim

The reel ("Plumb") promises paint flooding out of a bucket to become the next page; the demo is not linked, so its internals are unverified and nothing here invents them. Research turned the claim into a **conditional** skill: the effect only earns its own skill while origin causality, the noise-displaced edge, and the colour-stays destination model all hold — a plain circle interstitial is explicitly fenced out as a Curved Wipe variant. Timing is corrected to navigation scale (0.8–1.1s flood, ~1.2–1.6s total; the 2.2s image-reveal and retired 1.7s WebGL versions are ceilings, not targets), the radius maths gains the +0.6 × displacement overshoot, and the swap plumbing (prefetch, focus/live-region, fail-safe, bfcache `pageshow` clear) is cross-referenced from Curved Wipe rather than re-derived. Full evidence in the pack's research file `09-colour-flood-transition.md`.
