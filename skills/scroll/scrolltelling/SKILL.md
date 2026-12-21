---
name: scrolltelling
description: "Build scrolltelling (scrollytelling) \u2014 a sticky full-viewport graphic stage beside a scrolling text column, where each text step swaps the graphic to exactly one matching state as it crosses the centre of the viewport. Use for product tours, data stories and long explainers where the author owns the reading order. Step-triggered, never scrubbed; the stage must release at the section end; a stacked static fallback is mandatory for mobile, reduced motion and no-JS."
---

# Scrolltelling

Text scrolls in one column while a graphic stage sticks beside it. As each text step crosses the centre of the viewport, the graphic changes to the one state that step is about — a chart gaining a series, a product view changing, a map zooming. Scroll back up and the graphic changes back. The graphic holds still while its step is read, then the stage unsticks at the end of the section and scrolls away with the page.

This skill is one effect only. For a full page, combine it with at most 3–4 other effects from the pack (one hero effect maximum) — scrolltelling is a section pattern, not a whole page, and it must never sit back-to-back with another pinned section.

## When to use

- A product tour or "how it works" walkthrough: one feature claim per step, one product state per claim.
- A data story where a chart is unreadable all at once but trivially readable one series at a time (the Bloomberg "What's Really Warming the World?" pattern).
- A long explainer, report or editorial piece where the author controls the order the reader meets the evidence.
- Any narrative where each paragraph genuinely *changes* the picture — if a step produces no visible change, that step has not earned its scroll.

## When NOT to use

- Dashboards, tools, forms, pricing, docs — anything the user operates or scans rather than reads in order.
- Steps that don't change the graphic. Three consecutive steps over an unchanged figure teach the reader to skim.
- As a scrub effect. Scrub (scroll position = playhead) is for continuous change — image sequences, product rotation. Scrolltelling state changes are discrete and step-triggered; a scrubbed swap freezes mid-state when the wheel stops.
- Without the fallback: if the page cannot show every graphic statically in document order with JS off, the build is wrong.

## Reference examples (researched 2026-12-10)

- **The Pudding / Scrollama** — the canonical sticky-graphic pattern; step triggers via IntersectionObserver, graphic container set to 100% of viewport height: https://pudding.cool/process/introducing-scrollama/
- **Bloomberg — "What's Really Warming the World?"** — one sticky chart, candidate causes layered in one step at a time (cited as a pattern reference via the canon analysis): https://scrollytelling.ai/famous-scrollytelling-examples/
- **GSAP SCR-16 — Sticky Scroll Image Swap** — the closest published code match to this recipe: pinned panel, `start: "top center"`, `onEnter` + `onEnterBack`, crossfade constants, built-in reduced-motion path: https://gsap.brxprod.com/effects/scr-16/
- Supporting: GSAP Vault Editorial Scrollytelling (variable-length sections, CSS sticky rail, Flip frame morph) https://gsapvault.com/effects/editorial-scrollytelling · GSAP ScrollTrigger docs https://gsap.com/docs/v3/Plugins/ScrollTrigger/

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Sticky stage | **`position: sticky; top: 0; height: 100svh`** | Corrected: the original recipe's 50vh was the *graphic's* size, not the stage's. Every reference makes the stage a full viewport tall. Use `svh`, not `vh`, so mobile browser chrome doesn't resize it mid-story. |
| Graphic inside stage | Centred, sized by aspect ratio, **often ≈50vh tall in practice** | The graphic's size is independent of the stage. Give each layer its own opaque background or a wipe reads as a crossfade. |
| Step height | **`min-height: 100vh`** per step (85–100svh range) | Corrected from a fixed 80vh: at 80vh two steps can crowd the centre trigger band. 80vh is the floor, not the target. Editorial/long-copy variant: no fixed height — variable sections, hold time = reading time. |
| Trigger line | **Viewport centre** | ScrollTrigger `start: "top center"`, `end: "bottom center"`; Scrollama `offset: 0.5`; IntersectionObserver `rootMargin: "-45% 0px -45% 0px"` (a 10%-tall centre band — only one step can occupy it, guaranteeing one active state). |
| Direction wiring | **`onEnter` AND `onEnterBack` → same swap function** | Corrected: the original named only `onEnter`. Without the back direction, scrolling up leaves the wrong graphic on screen. |
| Crossfade | **0.3s out / 0.4s in, 0.1s overlap delay, `overwrite: true`** | SCR-16's named constants. Always kill/overwrite the in-flight swap — fast scrolling fires adjacent steps in quick succession and competing tweens strand the wrong image. |
| Data/chart morph | **300–700ms**; reference build **0.8s `cubic-bezier(.22,1,.36,1)`** | Longer than a photo swap because the reader must track the change. Out-curves dominate (fast start, long settle). No bounce or elastic on data graphics. |
| Step dimming | Inactive steps **opacity 0.3–0.4**, active **1**, ~0.3s transition | A hierarchy device: past/future steps read as grey context. Never hide inactive steps. |
| Pin route (alternative) | ScrollTrigger `pin`, `start: "top top"`, `end: "bottom bottom"`, `anticipatePin: 1` | Only when CSS sticky is structurally impossible. Pin range = exactly the text column's height — then it **releases**. |
| Layout invariants | Parent **`align-items: start`**; **no `overflow: hidden` ancestor** (use `overflow-x: clip`) | A stretched grid item gives sticky no room to travel; an overflow-hidden ancestor silently stops sticking. These are the two classic "it won't stick" bugs. |
| Breathing room | **~50vh padding** before the first step / after the last | So the first state is already centred when the stage sticks, and the last state can centre before the stage releases. |
| Accent | One accent colour, three jobs | Progress bar, active step marker, wipe edge — the reader learns the colour means "current state". Stage background, axes and reference series stay constant across steps; only the active state's colour changes. |
| Step text | Reading type ~17–20px / 1.5–1.6 line-height; step headings ~24–32px | Short steps on data-dense graphics (a claim + 1–3 sentences). Product-tour variant inverts it: the claim itself is display type, one claim per stop. |
| Progress bar | Thin, edge-mounted, driven by **overall section progress** | Optional chrome in the canon, not a step indicator. Clickable step marks with an `aria-live` announcement are the more functional navigation form. |

## Build recipe

Default route: **CSS sticky + IntersectionObserver** — no pinning, no scroll listeners, no per-tick JS, and the page is already correct with JS off. The fallback is the default markup: every step carries its own inline graphic; JS enhancement hides those and switches on the sticky stage.

```html
<section class="st" id="story">
  <div class="st-grid">
    <div class="st-steps">
      <article class="st-step">
        <h3>One claim</h3>
        <p>One short paragraph. This step owns exactly one graphic state.</p>
        <img class="st-inline" src="state-1.jpg" alt="State 1 description">
      </article>
      <article class="st-step">
        <h3>The next claim</h3>
        <p>The graphic visibly changes when this step centres. If it wouldn't, cut the step.</p>
        <img class="st-inline" src="state-2.jpg" alt="State 2 description">
      </article>
      <article class="st-step">
        <h3>The payoff</h3>
        <p>The final state, held long enough to read before the stage releases.</p>
        <img class="st-inline" src="state-3.jpg" alt="State 3 description">
      </article>
    </div>
    <div class="st-stage" aria-hidden="true">
      <img class="st-layer is-active" src="state-1.jpg" alt="">
      <img class="st-layer" src="state-2.jpg" alt="">
      <img class="st-layer" src="state-3.jpg" alt="">
      <div class="st-progress"><span></span></div>
    </div>
  </div>
</section>
```

```css
/* Fallback first: no JS / reduced motion = plain article, every graphic visible in order */
.st-inline { display: block; width: 100%; height: auto; margin-top: 16px; border-radius: 12px; }
.st-stage { display: none; }

/* Enhanced layout — only when JS adds .st-on (motion allowed) */
.st-on .st-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 48px; align-items: start; }
.st-on .st-inline { display: none; }
.st-on .st-step { min-height: 100vh; display: flex; flex-direction: column; justify-content: center;
  opacity: .35; transition: opacity .3s ease; }
.st-on .st-step.is-active { opacity: 1; }
.st-on .st-stage { display: flex; align-items: center; justify-content: center;
  position: sticky; top: 0; height: 100svh; }
.st-layer { position: absolute; max-width: 88%; max-height: 60svh; border-radius: 16px;
  opacity: 0; transition: opacity .4s ease; }
.st-layer.is-active { opacity: 1; }
.st-progress { position: absolute; right: 0; top: 20%; height: 60%; width: 3px; background: rgba(127,127,127,.25); }
.st-progress span { display: block; width: 100%; height: 0; background: #4d7cff; }

/* Mobile: one column, stage sticks to the TOP over an opaque ground, prose scrolls under it */
@media (max-width: 820px) {
  .st-on .st-grid { grid-template-columns: 1fr; gap: 0; }
  .st-on .st-stage { order: -1; height: 46svh; background: var(--st-bg, #0a0a0a); z-index: 2; }
  .st-layer { max-height: 42svh; }
  .st-progress { display: none; }
}
```

```js
// Enhancement gate: reduced motion (or no JS) keeps the static fallback above.
const stSection = document.querySelector('.st');
const stReduced = window.matchMedia('(prefers-reduced-motion: reduce)');

if (stSection && !stReduced.matches) {
  const steps = Array.from(stSection.querySelectorAll('.st-step'));
  const layers = Array.from(stSection.querySelectorAll('.st-layer'));
  const bar = stSection.querySelector('.st-progress span');
  let current = -1;

  stSection.classList.add('st-on'); // only now do the sticky styles apply

  const setState = (i) => { // one function, called from BOTH scroll directions
    if (i === current) return;
    current = i;
    layers.forEach((el, j) => el.classList.toggle('is-active', j === i));
    steps.forEach((el, j) => el.classList.toggle('is-active', j === i));
  };
  setState(0);

  // Centre-band observer = onEnter + onEnterBack in one: it fires both ways.
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) setState(steps.indexOf(en.target));
    });
  }, { rootMargin: '-45% 0px -45% 0px', threshold: 0 });
  steps.forEach((s) => io.observe(s));

  // Progress: read scroll once per rAF, only while the section is on screen.
  let ticking = false;
  const updateBar = () => {
    ticking = false;
    if (!bar) return;
    const r = stSection.getBoundingClientRect();
    const total = r.height - window.innerHeight;
    const done = Math.min(1, Math.max(0, -r.top / (total || 1)));
    bar.style.height = (done * 100).toFixed(1) + '%';
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(updateBar); }
  }, { passive: true });
}
```

Notes on the recipe:

- **ScrollTrigger pin variant:** when sticky is structurally impossible, pin the panel instead — `ScrollTrigger.create({ trigger: textCol, start: "top top", end: "bottom bottom", pin: panel, anticipatePin: 1 })` — and wire one trigger per step with `start: "top center"`, `end: "bottom center"`, with **both** `onEnter` and `onEnterBack` calling the same swap. In GSAP, animate the swap explicitly (0.3s out / 0.4s in / 0.1s delay, `overwrite: true`) instead of the CSS transition above. Gate the whole setup in `gsap.matchMedia()` with a reduce condition that builds nothing.
- **Data graphics:** if the "graphic" is a chart, morph it (300–700ms, or 0.8s `cubic-bezier(.22,1,.36,1)`) rather than crossfading screenshots of it — labels and series animate as one state change, and essential values must exist as real text, not only inside a frame.
- **Rich editorial variant:** variable-length sections (hold = reading time), the frame morphing aspect ratio (21:9 → 3:4 → 3:2) with a direction-aware wipe, image settling just after the frame. A garnish on this recipe, not a different effect.
- **Never scrub the swap.** A secondary layer (slight drift, progress fill) may be scrubbed — the *state change* stays discrete. Reserve space up front (explicit stage height, width/height on images) so pin start and late loads never shift layout.

## Mobile / touch replacement

- The two-column layout does not survive a phone. In order of preference: **(1) stack + sticky-on-top** — graphic sticks to the top of the viewport on an opaque page background (plus a short gradient fade at its lower edge) while prose scrolls underneath; secondary motion (velocity skew/smear) is dropped, touch inertia makes it noisy. **(2) Full-screen overlay** — stage becomes a sticky 100svh background and steps float over it as cards on a solid/semi-opaque ground (~0.82 alpha) — more cinematic, higher contrast risk. **(3) Inline fallback** — no sticky at all; each step shows its own static graphic, article-style. Cheapest and safest for data stories.
- Stage height in `svh`/`dvh` everywhere; recalculate trigger positions on resize/refresh — the mobile address bar sliding away changes the viewport mid-story.
- Prefer CSS sticky over JS pinning on mobile: transform/fixed pins are the classic source of pin wobble and jump. Never hijack or smooth-replace native touch scrolling for a stepped story.
- Steps must settle correctly under fling scrolling: `overwrite: true` on swaps, centre-band triggers (never pixel-exact lines), and the end state must always be the step currently centred.
- Payload is part of the mobile design: ship per-breakpoint crops (`srcset`), lazy-load later steps' media as the reader approaches. Measured phone totals in research: a lean Pudding-style piece ≈1.3 MB full scroll; Apple-scale builds reach 17 MB+ — copy the pacing, not the payload.

## Accessibility

- `prefers-reduced-motion: reduce` = **no pin, no stacking, no crossfade/morph.** Every step's graphic is shown statically, in document order, beside or under its text. State *information* is preserved; only the motion is removed. Use `gsap.matchMedia()` (with a cleanup that rebuilds if the preference changes) or gate the enhancement as the recipe does.
- The reduced-motion layout **is** the no-JS layout: the base document must be complete and readable before any script runs. Nothing pre-hidden, nothing revealed only by a trigger.
- Keep DOM order = reading order even when the visual order is two-column; pinned/sticky elements must never cover a focused element; headings, values and the final state must be reachable by keyboard, scrollbar drag, find-in-page and screen reader without scrolling through the animation.
- If you add step marks / jump buttons, label each from its step heading, keep them keyboard-operable, and announce section changes in an `aria-live` region (section number + heading).
- Dimmed inactive steps are a visual device only — the text stays in the accessibility tree at full meaning, and the *active* step must meet contrast requirements over whatever the graphic shows in overlay mode (dark scrim / ~0.8-alpha card is the standard fix).

## Performance

- The mechanic is cheap; the media is the cost. Research across 13 measured scrollytelling pages: lightest 0.25 MB, heaviest 74 MB — weight tracks media, not scroll length.
- Trigger cost is near zero in a correct build: step triggers fire **only on state change**. No per-scroll-tick JS, no scroll listeners doing layout work (the progress bar above is rAF-throttled). Budgets: total scroll-animation JS < 50 KB gzipped on mobile, < 10 simultaneously active ScrollTriggers, < 5 `will-change` layers (GSAP + ScrollTrigger ≈ 23–27 KB gz; Scrollama is a thin dependency-free wrapper).
- Animate `transform` and `opacity` only. The one tolerated exception is a frame morph animating width/height *inside a fixed-size container*, where nothing reflows.
- Stacked layers: one slot per step, only the active layer fully opaque, each on its own opaque background. Kill/overwrite in-flight tweens on a new step; recalculate triggers on refresh only; dispose of observers on teardown.
- Test with 4×/6× CPU throttle + Fast-3G on a real low-end Android — thermal throttling after ~30s of scrolling is the failure desktop testing misses. Protect LCP (static-first), INP and CLS (reserved space).

## Do / Don't

- ✅ Do give each step exactly one graphic state — and cut or merge any step that leaves the graphic unchanged.
- ✅ Do make the stage a full 100svh, centre the graphic inside it, and wire both scroll directions to one swap function.
- ✅ Do release the stage at the section end — the page should visibly breathe before the next act.
- ✅ Do build the static, all-graphics-visible document first; the sticky version is an enhancement of it.
- ❌ Don't make the sticky element itself 50vh tall — it will sit at the top, leave the lower screen empty, and can unstick early.
- ❌ Don't scrub the state swap, pin more sections back-to-back, or let a pin run past its own text column.
- ❌ Don't put `overflow: hidden` on an ancestor of the sticky column, or forget `align-items: start` on its parent.
- ❌ Don't change the whole palette per step — keep stage, axes and reference elements constant so the reader can see what actually changed.

## Combination notes

- Pairs well with: Scroll Text Reveal (a manifesto before the tour starts — two reading effects, used in sequence, never overlapping), Pinning (the underlying mechanic, when the pin route is chosen), Cover Flow or Stacking Cards *after* the section as a gallery/summary act, Magnetic Button on the closing CTA once the stage has released.
- Clashes with: Image Sequence on Scroll in the same act (two scroll-owning stages back-to-back trap the reader), Horizontal Scroll adjacent to it (same problem — one scroll-jacking section per page region), Hover Image Reveal inside the steps (the graphic already owns that screen area).
- Page budget: scrolltelling usually *is* the page's heavy section even when it isn't the hero effect — keep the rest of the page's effects quiet around it.

## What changed from the original pack recipe

Researched corrections baked into this skill (full evidence in the pack's research file `06-scrolltelling.md`): the sticky element corrected from 50vh to a **100svh stage with the graphic centred inside** (the recipe conflated graphic with stage); steps corrected from a fixed 80vh to **`min-height: 100vh`** (85–100svh; variable length for editorial); **`onEnterBack` added** — the original's onEnter-only wiring desyncs on scroll-up; crossfade given real numbers (0.3s out / 0.4s in / 0.1s delay, `overwrite: true`; data morphs 300–700ms); the progress bar demoted to optional chrome driven by section progress, with clickable step marks as the functional alternative; trigger tech added (CSS sticky + IntersectionObserver as the lightest default route, ScrollTrigger pin only when sticky is impossible); and the two production requirements the original omitted — a stacked mobile layout and a reduced-motion/no-JS fallback where every graphic is visible in order. Confirmed as-is: the core pattern itself, one step = exactly one graphic state, and the graphic holding while text scrolls — with the missing half added: it must also release.
