---
name: curved-wipe
description: "Build a curved wipe transition \u2014 a full-screen sheet with a bulging curved edge that covers the page, swaps the content at full cover, then leaves with the curve reversed, the destination name shown on the sheet during the hold. Use for page transitions and preloader exits on agency/portfolio sites. Hard limits: the full cycle is ~2.2s (0.9s is one leg, not the whole transition), the bulge itself must animate, content swaps only at full cover, and under reduced motion there is no sheet travel at all \u2014 a crossfade instead."
---

# Curved Wipe Transition

A sheet of flat brand colour sweeps across the whole screen — but its leading edge is not straight. The edge bulges like cloth as the sheet accelerates, flattens as it arrives, overshoots a hair and settles with a small elastic give. Under full cover the page swaps and the destination's name sits on the sheet; then the sheet leaves the other way, its trailing edge curving in reverse, like the cloth peeling off. The bulge-and-settle is half the signature — a static curved shape glued to a sliding rectangle is only the other half.

This skill is one effect only. For a full page, combine it with at most 3–4 other effects from the pack (one hero effect maximum) — the wipe lives between pages and on load, not inside sections.

## When to use

- Page transitions on agency, portfolio and studio sites where navigation should feel like one continuous brand gesture (cover → name → reveal).
- The preloader exit: the sheet starts covering the page, then wipes away once to reveal the site (one leg only, ~0.8–0.95s).
- Major transitions — home → work, index → case study — where a ~2s ceremony is earned by the destination.

## When NOT to use

- Every minor navigation. A full cycle is ~2.2s; charging that for every click gets old fast. Award sites shorten or skip the wipe for minor transitions.
- Content swaps that cannot be guaranteed fast: the hold must stay at its designed length, so the incoming page must be prefetched — if the swap can stall, the sheet becomes a wall.
- As a straight rectangle wipe with a curve drawn on: if the bulge does not animate (grow mid-travel, flatten, overshoot, settle), it is not this effect.
- Under reduced motion — no sheet travel at all; crossfade the swap (see Accessibility).
- With `clip-path: ellipse` in production: it cannot bulge one edge while the other stays flat, cannot overshoot/settle, and cannot do the trailing-edge reverse curve. Demo-grade only.

## Reference examples (researched 2026-12-10)

- **Animorio — The curved-edge transition** (live demo with all constants published: cover 0.9s, hold 0.35s, leave 0.95s, bulge 0.16 × height, elastic settle): https://animorio.com/en/animations/curved-edge-transition/
- **Codrops — Custom Page Transitions in Astro with Barba.js and GSAP** (production transition system; Transition #3 morphs a single SVG path in a `0 0 100 100` viewBox, exact path states published): https://tympanus.net/codrops/2026/04/08/creating-custom-page-transitions-in-astro-with-barba-js-and-gsap/
- **GSAP Vault — Curved Lift Transition** (velocity-driven variant: curve depth fed by a damped spring on the panel's measured speed; entry 0.55s, exit 0.8s, preloader hold min 1.2s / max 4s, 5s CSS fail-safe): https://gsapvault.com/effects/curved-lift-transition
- Supporting: MadeForAward Next.js SVG Wave page transition (3 staggered layers; reduced-motion → native crossfade): https://www.madeforaward.com/collections/component-0039/nextjs-page-transition-gsap-svg-wave-shape-overlay-route-change-animation/code

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Structure | **COVER → HOLD → REVEAL** — three phases, always | Content swaps **only at full cover**. The name/logo shows during the hold. |
| Cover (rise) | **0.9s, `power3.inOut`** on the travel | Animorio's measured constant. Snappier systems exist (Vault entry 0.55s) — 0.9s is the stately default. |
| Hold | **0.35s** (transition) · preloader: **min 1.2s, hard max 4s** | The hold is sized so the name reads. Prefetch on link hover/focus so the hold never stretches waiting for content. |
| Leave | **0.95s, `power3.inOut`** | Vault exit 0.8s is the snappy variant. **Full cycle ≈ 2.2s** — that total, not 0.9s, is what users feel. |
| Travel ease | **`power3.inOut`** | The researched standard (Codrops' first transition also 1.25s `power3.inOut`). The original recipe's `power4.inOut` is stronger than any reference uses. |
| **Bulge (the core technique)** | Peaks at **~0.16 × height** mid-travel, **~0 at both ends**; cap height at `min(H, 0.9 × W)` so tall phones don't get a steep dome | Grows with `power2.out` over the first ~45% of travel, flattens with `power2.inOut`, overshoots **~2px** past flat, settles **`elastic.out(1, 0.4)` over 0.55s**. Trailing edge mirrors this on the way out. |
| Path construction | Animate **numbers, not the `d` string**: keep edge position + bulge as numbers, rebuild `d` on every `onUpdate` from the *current* viewport size | Quadratic `Q` control point moves **2× the wanted bulge** (the curve passes halfway to it). The rebuild survives mid-transition resize/rotation and avoids the paid MorphSVG plugin. |
| Overlay | One fixed full-viewport SVG, **`100dvh`/`100lvh`**, z-index 100–1000, **present in HTML from first paint** | No flash of uncovered content on load. `pointer-events: none` at rest, `auto` while covering (blocks clicks mid-transition). |
| Sheet colour | **One flat brand colour** + one ink colour for the name + optional single hairline accent on the edge (Animorio: black sheet, vermilion hairline) | Must contrast with *both* pages it covers. Multi-layer multi-colour sheets (MadeForAward: 3 layers, 0.19s apart) are a different, louder register — choose deliberately. |
| Name on the sheet | Destination name, masked-slot rise **`expo.out` 0.7s**; variable font **width 62% → 125%, weight 300 → 620** across the hold (`power2.inOut`); exits up **`power3.in` 0.45s** | Codrops pattern: uppercase, ~5vw, centred, line-height 1. New page's lines then reveal staggered 0.08s, `expo.out` 1.1s, starting when the sheet is ~⅓ out. |
| Fail-safe | CSS drops the cover at **5s** if JS never runs (Vault pattern); no-JS = ordinary links, sheet never covers | A sheet that can trap the page is the worst failure mode. |
| Reduced motion | **Crossfade swap ~0.5s, no sheet travel** | Unanimous across all references. Gate before building the timeline. |

## Build recipe

GSAP via CDN. One fixed SVG overlay in the HTML from first paint. The path is rebuilt per frame from four numbers (viewport W/H, edge position, bulge) — never tween a baked `d`. The demo wiring intercepts links with `data-wipe`, runs cover → swap (here: a content swap callback; in production: your router/Barba swap + history + focus move) → leave.

```html
<svg class="wipe" id="wipe" aria-hidden="true" focusable="false">
  <path id="wipePath" d=""></path>
</svg>

<nav>
  <a href="#studio" data-wipe data-name="Studio">Studio</a>
  <a href="#work" data-wipe data-name="Work">Work</a>
</nav>
<main id="pageMain">
  <h1 id="pageTitle">Home</h1>
</main>
<p class="wipe-status" role="status" aria-live="polite" id="wipeStatus"></p>
```

```css
.wipe {
  position: fixed; inset: 0; width: 100%; height: 100dvh;
  z-index: 1000; pointer-events: none; display: block;
}
.wipe path { fill: #0a0a0a; } /* the one flat brand colour */
.wipe-name {
  position: fixed; inset: 0; z-index: 1001; display: grid; place-items: center;
  pointer-events: none; overflow: hidden;
}
.wipe-name span {
  font-family: "Archivo", sans-serif; font-size: 5vw; line-height: 1;
  text-transform: uppercase; color: #f4f2ed; display: block;
  /* parked below its mask by GSAP at setup: gsap.set(span, { yPercent: 120 }) */
}
.wipe-status { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
```

```html
<div class="wipe-name" aria-hidden="true"><span id="wipeName">Studio</span></div>
```

```js
// GSAP via CDN: https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js
const svg = document.getElementById('wipe');
const path = document.getElementById('wipePath');
const nameEl = document.getElementById('wipeName');
const status = document.getElementById('wipeStatus');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

let W = window.innerWidth;
let H = window.innerHeight;
// edge: cover phase = sheet's top edge (H -> 0); leave phase = sheet's bottom edge (H -> 0)
const s = { edge: H, bulge: 0, leaving: false };
const peak = () => 0.16 * Math.min(H, 0.9 * W); // bulge cap: tall phones get no steep dome

function draw() {
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const mid = W / 2;
  if (!s.leaving) {
    // Sheet occupies edge..H; control point sits 2x the bulge above the edge.
    path.setAttribute('d', `M 0 ${H} L 0 ${s.edge} Q ${mid} ${s.edge - 2 * s.bulge} ${W} ${s.edge} L ${W} ${H} Z`);
  } else {
    // Sheet occupies 0..edge; trailing edge bows the opposite way.
    path.setAttribute('d', `M 0 0 L ${W} 0 L ${W} ${s.edge} Q ${mid} ${s.edge + 2 * s.bulge} 0 ${s.edge} Z`);
  }
}

function sizeOverlay() {
  W = window.innerWidth;
  H = window.innerHeight;
  if (s.edge > H && !s.leaving) s.edge = H;
  draw();
}
window.addEventListener('resize', sizeOverlay);
draw(); // at rest: edge = H, sheet covers nothing
gsap.set(nameEl, { yPercent: 120 }); // name parked inside its mask (the .wipe-name overflow)

let busy = false;

function playWipe(destinationName, swapFn) {
  if (busy) return; // double-clicks ignored
  if (reduced.matches) { // no sheet travel — crossfade the swap only
    swapFn();
    status.textContent = destinationName;
    return;
  }
  busy = true;
  svg.style.pointerEvents = 'auto'; // block clicks while covering
  nameEl.textContent = destinationName;
  s.leaving = false;
  s.edge = H;
  s.bulge = 0;
  draw();

  const tl = gsap.timeline({
    onComplete: () => {
      busy = false;
      svg.style.pointerEvents = 'none';
      gsap.set(nameEl, { yPercent: 120 });
    }
  });

  // COVER — travel 0.9s power3.inOut; bulge grows, flattens, overshoots, settles
  tl.to(s, { edge: 0, duration: 0.9, ease: 'power3.inOut', onUpdate: draw }, 0);
  tl.to(s, { bulge: peak(), duration: 0.4, ease: 'power2.out', onUpdate: draw }, 0);
  tl.to(s, { bulge: -2, duration: 0.5, ease: 'power2.inOut', onUpdate: draw }, 0.4);
  tl.to(s, { bulge: 0, duration: 0.55, ease: 'elastic.out(1, 0.4)', onUpdate: draw }, 0.9);

  // HOLD (0.35s) — swap at full cover, name rises in its masked slot
  tl.add(() => {
    swapFn();
    status.textContent = destinationName;
  }, 1.0);
  tl.to(nameEl, { yPercent: 0, duration: 0.7, ease: 'expo.out' }, 1.0);

  // LEAVE — trailing edge curves the other way; name exits up first
  tl.to(nameEl, { yPercent: -120, duration: 0.45, ease: 'power3.in' }, 1.8);
  tl.set(s, { leaving: true, edge: H, bulge: 0 }, 1.8);
  tl.to(s, { edge: 0, duration: 0.95, ease: 'power3.inOut', onUpdate: draw }, 1.8);
  tl.to(s, { bulge: peak(), duration: 0.42, ease: 'power2.out', onUpdate: draw }, 1.8);
  tl.to(s, { bulge: 0, duration: 0.53, ease: 'power2.inOut', onUpdate: draw }, 2.22);
}

// Demo wiring: intercept marked links; swapFn is where a router swap belongs.
document.querySelectorAll('[data-wipe]').forEach((link) => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    const name = link.dataset.name || link.textContent.trim();
    playWipe(name, () => {
      document.getElementById('pageTitle').textContent = name;
      document.title = name;
      history.pushState(null, '', link.getAttribute('href'));
    });
  });
});
```

Notes on the recipe:

- **One transform system:** GSAP owns the name's transform — it is parked with `gsap.set(nameEl, { yPercent: 120 })` at setup and the `.wipe-name` container's `overflow: hidden` is the mask. Never park it with a CSS transform as well; the two fight.
- **Variable-font name:** with a variable font (Archivo variable in the reference), tween `fontVariationSettings` across the hold — width axis 62% → 125%, weight 300 → 620, `power2.inOut` — instead of only moving the word. With a static font, the masked rise alone is the honest version.
- **Production plumbing (what demos skip):** prefetch the destination on link hover/focus; swap **only** at full cover; update `document.title`, history and scroll restoration in the swap; move focus to the new page's `h1` and announce via a polite live region (the `.wipe-status` element above); make the transition interruptible — retarget while covered, reverse while leaving, and the Back button must always land on the address-bar page. Barba.js (per the Codrops reference) is the standard fetch-and-swap layer.
- **Preloader variant:** sheet starts at full cover (set `s.edge = 0` before first paint), hold between the 1.2s minimum and 4s maximum while the page readies, then run only the LEAVE leg. Add the Vault fail-safe: a CSS rule that drops the cover at 5s if JS never runs.
- **Velocity-spring variant (GSAP Vault):** instead of keyframing the bulge, drive it from the panel's measured velocity through a damped spring each ticker frame — deepens with speed, settles with give. More organic, more code; choose it when transitions fire at variable speeds (drag/scrub contexts), keyframes when they fire at fixed ones (navigation).

## Mobile / touch replacement

- The sheet must be `100dvh`/`100lvh`: a sheet sized to a desktop `100vh` can be shorter than the visible viewport under mobile browser chrome and **leak the page swap** — the worst possible failure of this effect.
- Bulge is capped by width (`min(H, 0.9 × W)` in the peak formula) so tall phones get a shallow curve, not a steep dome; the name scales down with its vw sizing.
- Tap targets are unchanged — the sheet is non-interactive and only blocks input while it is actively covering.
- There is no touch gesture version; taps trigger the same timeline as clicks.

## Accessibility

- `prefers-reduced-motion: reduce` = **no sheet travel at all**: swap pages with a ~0.5s crossfade (Animorio), or a native View-Transition crossfade (MadeForAward). Gate with `matchMedia` *before* building the timeline — the recipe's `playWipe` checks it on every run.
- The swap must be announced: update the title, move focus to the new page's main heading, and post the destination name to a polite live region. A silent full-screen swap strands screen-reader users on a page that changed underneath them.
- The overlay and name are `aria-hidden` decoration; the live region carries the information.
- Never trap the user: hard maximum hold on preloaders (4s), a 5s CSS fail-safe if JS dies, and ordinary working links with no JS.

## Performance

- The cost is one fixed SVG path redrawn per frame — rebuilding `d` is a cheap string write and the GPU rasterises one flat shape. The reference demo totals 6.1KB gz + GSAP (~28KB, normally already on the page).
- The numbers-rebuild route avoids the MorphSVG Club plugin licence that pre-baked path morphing needs (and GSAP's plain attr-tween on `d` only works when point counts match).
- The real performance risk is the *page swap hidden under the hold* — fetch, parse, image decode. Prefetch on hover/focus so the hold stays at its designed 0.35s instead of stretching.
- Apply `will-change` only during the transition; kill timelines and clear props afterwards.

## Do / Don't

- ✅ Do animate the bulge itself — peak mid-travel (~0.16 × height), flat at both ends, 2px overshoot, elastic settle.
- ✅ Do budget the full ~2.2s cycle and reserve it for major transitions; shorten or skip for minor ones.
- ✅ Do swap only at full cover, prefetch on hover, and keep the overlay in the HTML from first paint at `100dvh`.
- ✅ Do rebuild the path from numbers per frame, with the `Q` control point at 2× the bulge.
- ❌ Don't quote 0.9s as the transition length — it is one leg; and don't use `power4.inOut` when every reference travels on `power3.inOut`.
- ❌ Don't ship `clip-path: ellipse` as the production curve, and don't tween a baked `d` string across resizes.
- ❌ Don't use a straight rectangle wipe — and don't fake the curve with a static shape on a sliding div; the curve is only half the signature.
- ❌ Don't let the sheet trap the page: no fail-safe, no ship.

## Combination notes

- Pairs well with: Scroll Text Reveal and split-text entrances on the *incoming* page (the wipe and the type reveal are one choreographed system — new lines rise staggered 0.08s, `expo.out` 1.1s, as the sheet leaves), Magnetic Button and Text Roll on Hover (calm in-page effects that never compete with a between-pages gesture), CRT Effect (a retro brand colour sheet is a natural match).
- Clashes with: Reveal Footer over-used on the same page (two big "reveal" ceremonies — one at the end of the page, one between pages — dilute each other), Image Trail / Hover Image Reveal firing during the hold (pointer effects must pause while the sheet owns the screen), a second transition system (router default transitions + wipe = double animation).
- Page budget: the wipe spends no in-page effect budget — it is the connective tissue between pages — but it taxes *time* on every navigation, which is the budget to watch.

## What changed from the original pack recipe

Researched corrections baked into this skill (full evidence in the pack's research file `19-curved-wipe.md`): the timing is **corrected — 0.9s is one leg, not the whole transition** (measured full cycle: cover 0.9s + hold 0.35s + leave 0.95s ≈ 2.2s), and the travel ease is corrected from `power4.inOut` to the researched `power3.inOut`; `clip-path: ellipse` is **downgraded to demo-grade** — all production references use the SVG path. Added from research, as the recipe's missing core: **the curve itself animates** — bulge peaking at ~0.16 × height mid-travel (capped at `min(H, 0.9W)`), growing `power2.out`, flattening `power2.inOut`, overshooting ~2px and settling `elastic.out(1, 0.4)`, with the `Q` control point moving 2× the bulge and the path rebuilt from numbers per frame instead of tweening a baked `d`; plus the production plumbing (swap only at full cover, prefetch on hover, preloader min hold 1.2s / max 4s, 5s CSS fail-safe, interruptibility, focus/live-region handling) and the mandatory reduced-motion crossfade. Confirmed as-is: the full-screen SVG overlay with a quadratic-curve edge, the logo/name in the centre during the wipe, use on load and on link clicks, and "do not use a straight rectangle wipe — the curve is the signature" (strengthened: a static curve is only half the signature; the bulge-and-settle is the other half).
