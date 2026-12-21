---
name: pinning
description: "Build a pinned scroll section with GSAP ScrollTrigger \u2014 a 100vh stage stays fixed while scroll progress drives a scrubbed timeline of steps inside it, then releases. Use for ONE narrative sequence per page (feature showcase, product tour, horizontal gallery stage, scrolltelling chapter); two pinned sections per page is the hard production budget, one is the norm. Pin distance is viewport-relative (+=200% to +=300%), never a bare pixel value; no pinning below ~768px and none at all for reduced-motion users, who get the complete static page. Includes the labelled stage-timeline variant (pack #12): 3\u20136 stages with dwell/transition segments, a progress rail, stage labels and a stepped counter all synced to one progress value."
---

# Pinning

Pinning turns a section into a stage: when the section's top reaches the top of the viewport, ScrollTrigger fixes it in place, inserts a *pin-spacer* that holds its space plus the pin distance, and maps the scroll that follows onto a timeline playing inside the frozen stage. Scroll distance becomes time — the user trades ~100vh of scroll per story step — until the pin releases and the following content catches up. It is the Apple product-page pattern, and it is the load-bearing technique underneath several other effects in this pack (Scrolltelling, Horizontal Scroll, Image Sequence on Scroll).

This skill is one effect only. For a full page, combine it with at most 3–4 other effects from the pack (one hero effect maximum) — and count every pin: two per page is the budget, one is the norm.

## When to use

- One narrative sequence that must unfold in place: a feature showcase where steps replace each other, a product tour, a pinned horizontal-gallery stage, an image-sequence scrub, a scrolltelling chapter.
- A hero that tells a short story (headline exits, next enters) before the page lets go — the one-pin agency pattern.
- Content that fits comfortably inside 100vh: one idea on screen at a time, large sparse type, short lines.

## When NOT to use

- More than 2 sections per page — every pin costs the scroll thread, and a page that keeps trapping the user feels stuck. One is the norm.
- Long copy or content taller than the viewport: while fixed, the user can never scroll the overflow into view — it simply reads as broken.
- Inside another pin (never nest pins), inside a transformed/filtered/perspective ancestor (breaks `position: fixed` behaviour), or in a `containerAnimation` trigger (pinning is unavailable there).
- On mobile below ~768px, and for reduced-motion users — both get the stacked fallback, no exceptions (see below).
- As decoration: a pin with nothing sequenced inside it is just a pause in the page.

## Reference examples (researched 2026-12-10)

- **GSAP ScrollTrigger — official documentation** (the canonical reference: pin-spacer mechanics, `pinSpacing`, `anticipatePin`, `scrub`, `snap`): https://gsap.com/docs/v3/Plugins/ScrollTrigger/
- **DigitalItUp — ScrollTrigger Pinning, Explained Simply** (plain-language mechanism: fixed element + spacer padding, pin duration is scroll distance not seconds, ~100vh per story step, the pitfalls list): https://market.digitalitup.co.in/blog/scrolltrigger-pin-explained
- **code-and-design.org — Scroll as a Design Material** (pattern library: "Pin + Timeline is the scrollytelling signature move — the Apple product page pattern, deconstructed", with `start: 'top top'`, `end: '+=200%'`, `scrub: 1`, and the standard mobile matchMedia pattern): http://code-and-design.org/tutorials/gsap-scrolltrigger-tutorial/
- **Will Spurlock — Prompting GSAP ScrollTrigger** (agency production architecture: three-breakpoint `gsap.matchMedia()` — desktop pinned at 200% scroll distance, tablet parallax without pinning, mobile no pinning at all): https://williamspurlock.com/blog/gsap-scrolltrigger-architecture-scroll-storytelling/
- **taste-gsap — Pin & Scrub Hygiene** (distilled practice rules: "Max two pinned sections per page… Two is the budget; one is the norm", pin distances `"+=200%"` to `"+=300%"`, `scrub: 0.6–1` on heavy sections): https://skills.cat/skills/mrthnn77-collab/webdep/taste-gsap

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Pin distance (`end`) | **`"+=200%"` to `"+=300%"`** of viewport height | ≈100vh per story step. **Never a bare pixel constant** — the original recipe's `"+=1500"` is ~200% only on a 750px viewport, ~139% on 1080p (too fast) and ~225% on a phone (too long). Function-based ends are allowed with `invalidateOnRefresh: true`. |
| Start | **`"top top"`** | The pinning default. |
| Scrub | **`scrub: 1`** (band 0.5 tight – 1.5 floaty) | The recipe omitted scrub entirely — pinning is almost always paired with it. `scrub: true` (direct lock) only for trivial tweens, or when a smooth-scroll library (Lenis) already smooths; a scrubbed tween without smoothing fights the scroll. Heavy sections: 0.6–1. |
| `anticipatePin` | **1** | Counters the ~1-frame flash of unpinned content when the pin engages on fast scroll (browsers repaint scroll on a separate thread). Absent from the original recipe; a production default. |
| `pinSpacing` | **`true`** (default — keep it) | `false` only for deliberate overlap layouts; in a `display: flex` container its behaviour changes and manual spacing may be needed. |
| Stage height | **100vh**, content must fit *inside* it | On mobile browsers the dynamic address bar makes 100vh unstable — one more reason mobile gets no pin (or use dvh/svh awareness where a pin survives). |
| What animates | **Children only** — never the pinned element itself | Transform + opacity only. Typical internal steps: `opacity 0, y 30`, duration 1 each in timeline units, sequenced across the pin. Background-colour scene changes are tweened on a *child* stage element, with type contrast checked at every stop. |
| Easing inside | Per-tween shape, not playback — the scrollbar is the playback | `power`-family for reveals; `none` (linear) for scroll-mapped motion like horizontal translation. |
| Snap (optional) | Snap to timeline labels/steps for stepped stories | Common in product pages; not required for free-scroll showcases. |
| Pins per page | **Max 2, norm 1** | Independently stated as a production budget in multiple sources. |
| Breakpoint | Pin at **≥769px** only, via `gsap.matchMedia()` | With cleanup functions per breakpoint (not the deprecated `ScrollTrigger.matchMedia`). |
| Refresh discipline | `ScrollTrigger.refresh()` after `window.load` **and** `document.fonts.ready`; fixed image dimensions in markup | Stale measurements misplace every subsequent pin — the #1 cause of "pinning is buggy" reports. |

## Build recipe

GSAP + ScrollTrigger via CDN. The discipline that makes this recipe production-grade rather than demo-grade: **all hidden/stepped states are set inside the matchMedia block with `gsap.set`** — so with no JS, on mobile, or under reduced motion, the page simply shows every step stacked and complete. The pin is an enhancement layered on a finished page, never a requirement for reading it.

```html
<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/ScrollTrigger.min.js"></script>

<section class="stage" id="stage">
  <div class="stage-inner">
    <article class="step">
      <p class="step-no">Step 01</p>
      <h2>First idea, stated large</h2>
      <p>One short supporting line. The stage holds one idea at a time.</p>
    </article>
    <article class="step">
      <p class="step-no">Step 02</p>
      <h2>Second idea replaces it</h2>
      <p>The scroll the user spends here is time inside this scene.</p>
    </article>
    <article class="step">
      <p class="step-no">Step 03</p>
      <h2>Third idea, then release</h2>
      <p>After this step the pin lets go and the page catches up.</p>
    </article>
  </div>
</section>
```

```css
.stage { background:#0a0a0a; color:#f4f2ed; }
.stage-inner { position:relative; min-height:100vh; display:grid; align-content:center; gap:48px; padding:96px 6vw; }
.step h2 { font:600 clamp(34px, 6vw, 72px)/1.05 "Space Grotesk",sans-serif; margin:0 0 12px; }
.step p { font:400 17px/1.55 "Inter",sans-serif; opacity:.75; max-width:52ch; margin:0; }
.step .step-no { font:600 12px/1 "Inter",sans-serif; letter-spacing:.18em; text-transform:uppercase; opacity:.5; margin:0 0 14px; }
/* No pin-specific CSS at all: the absolute stacking of the steps is applied by
   GSAP inside matchMedia (see the script). With no JS, on mobile, or under
   reduced motion, this stylesheet alone renders all three steps stacked in
   flow — the complete, readable page. */
```

```js
gsap.registerPlugin(ScrollTrigger);

const mm = gsap.matchMedia();

// Desktop + full motion only. Every other context keeps the stacked page.
mm.add('(min-width: 769px) and (prefers-reduced-motion: no-preference)', () => {
  const steps = gsap.utils.toArray('.step');
  // Step states are set HERE, never in CSS — no-JS / mobile / reduced-motion
  // visitors must see the complete page with nothing hidden.
  gsap.set(steps, { position: 'absolute', left: '6vw', right: '6vw', top: '50%', yPercent: -50 });
  gsap.set(steps.slice(1), { autoAlpha: 0, y: 30 }); // steps 2+ start hidden & low
  gsap.set(steps[0], { autoAlpha: 1 });

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: '#stage',
      start: 'top top',
      end: '+=200%',          // viewport-relative: ~100vh per story step. NEVER "+=1500".
      scrub: 1,               // 1s catch-up smoothing (band 0.5–1.5)
      pin: true,
      pinSpacing: true,       // keep the default
      anticipatePin: 1,       // no 1-frame flash of unpinned content on fast scroll
      invalidateOnRefresh: true
    }
  });
  // Animate CHILDREN only — never the pinned element itself.
  steps.forEach((step, i) => {
    if (i === 0) return;
    tl.to(steps[i - 1], { autoAlpha: 0, y: -30, duration: 1, ease: 'power2.inOut' })
      .fromTo(step, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 1, ease: 'power2.out' }, '<0.35');
  });
  tl.to({}, { duration: 0.6 }); // a beat of dwell on the last step before release

  return () => { /* matchMedia cleanup: kills this breakpoint's triggers/tweens */ };
});

// Tablet pattern (optional middle tier): parallax WITHOUT pinning.
// mm.add('(min-width: 481px) and (max-width: 768px)', () => { ...simple yPercent parallax... });

// Refresh discipline: stale measurements misplace every pin on the page.
window.addEventListener('load', () => ScrollTrigger.refresh());
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
```

Notes on the recipe:

- **Two different y's:** the set call's `yPercent: -50` centres each step on the stage, while `y` is the animation offset (30 in, −30 out) the timeline tweens. Keep them separate — collapsing them into one property is how pinned steps end up off-centre.
- **Horizontal gallery variant:** pin the section and translate the track child on x with a function-based end — `end: () => '+=' + (track.scrollWidth - window.innerWidth)` plus `invalidateOnRefresh: true`. That is the Horizontal Scroll skill's recipe; this skill is the general stage.
- **`pinType` diagnosis:** if a pin jumps or the stage won't fix, check for a `transform`, `filter`, or `perspective` on an ancestor — it breaks `position: fixed`; ScrollTrigger falls back to `pinType: "transform"` for transformed containers. Fix the ancestor where you can.
- **Overflow traps:** `overflow: hidden` on `html`/`body`, and late-loading images without dimensions, are the other classic pin-breakers — both are refresh-discipline problems, solved by the load/fonts refresh above plus fixed image boxes.
- **Never** start a second pin before the first pin's spacer ends, and never animate the pinned element itself — children only.

## Mobile / touch replacement

- **Disable pinning entirely below ~768px.** Production consensus is stronger than the original recipe's "reduce the distance": mobile gets simple fade reveals (toggleActions, no scrub) or just the stacked steps — `gsap.matchMedia()` with per-breakpoint cleanup is the mechanism, as in the recipe.
- The fallback is a normal vertical stack where every step is visible and readable; content must be fully understandable with no pin, because for mobile users there *is* no pin.
- Tablet (481–768px) may keep light parallax without pinning — motion, but no scroll trapping.

## Accessibility

- Gate **all** pinning behind `(prefers-reduced-motion: no-preference)`. A pinned, scroll-hijacking sequence is precisely the vestibular-risk pattern the preference exists to prevent — there is no "gentler pin" variant.
- Reduced-motion users get the static, complete page: no pin, no scrub, every step rendered in normal flow. The recipe guarantees this by setting hidden states only inside the no-preference matchMedia.
- Keep pinned-stage type large, sparse, and `clamp()`/vh-scaled so it fits the shortest expected viewport; long copy belongs in a scrolling column (Scrolltelling layout), never on the fixed stage.
- Scroll-jacking cost is an accessibility issue in itself: honour the 2-pin budget and ~100vh-per-step distance so users always know how much scroll a scene will take.

## Performance

- The pin itself is cheap (one fixed element + spacer); what it *stages* is not — scrubbed timelines repaint transforms every scroll frame. Transform/opacity only, never top/left/width/height/filter.
- Scrub smoothing (0.6–1 on heavy sections) avoids fighting the scroll thread; each pin "costs the scroll thread", which is the mechanical reason behind the 2-pin budget.
- Don't spray `will-change` on pinned children permanently — GSAP manages promotion during tweens.
- Long pin distances on mobile multiply jank — another reason mobile gets no pin rather than a shorter one.
- Late layout shift (webfonts, lazy images) is a *correctness* cost here, not just perf: it moves every pin after it. Fixed dimensions + the refresh calls are part of the effect's performance budget.

## Do / Don't

- ✅ Do use viewport-relative ends (`"+=200%"`–`"+=300%"`, ~100vh per step) and `anticipatePin: 1`, `scrub: 1`, `pinSpacing: true` as defaults.
- ✅ Do set every hidden state inside matchMedia, so the unpinned page is complete and readable.
- ✅ Do call `ScrollTrigger.refresh()` after load and fonts, and give images fixed dimensions.
- ✅ Do spend the budget on one great pin rather than three weak ones.
- ❌ Don't use a bare pixel end like `"+=1500"` — it changes meaning on every screen size.
- ❌ Don't pin on mobile, under reduced motion, inside another pin, or inside a transformed ancestor.
- ❌ Don't animate the pinned element itself, hide content in CSS that only JS can reveal, or pin a section with nothing sequenced inside it.

## Variant — labelled stage timeline (pack #12)

**Verdict (pack #12): variant of this skill, not a standalone skill.** The
pinned scrubbed stage, steps replacing each other, snap-to-labels, pin
budget and mobile/reduced-motion rules above already cover the mechanism.
What is new is composition only: a linear stage system with a
dwell/transition segment ratio, a progress rail and stepped counter synced
to the same progress, and a stage-label index with active states. Router:
labels arranged on a circle → the orbit-statement cyclic variant; sticky
graphic with text scrolling past it (step-triggered, not scrubbed) →
Scrolltelling; one pinned stage scrubbing through labelled stages in a
line → this variant.

### Composition

A 100svh stage pins (`pin: true`; the pin-spacer holds layout) while
scroll progress scrubs a labelled timeline of **3–6 stages**. Each stage
owns one segment of the timeline, split into:

- a **dwell segment** — the panel is fully readable and nothing moves.
  Reading time is the point, so dwell ≥ transition: a **55/45 split**
  [synthesis] of each unit segment (0.55 dwell, 0.45 transition).
- a **transition segment** — panels crossfade/slide (in `y: 40 → 0` +
  opacity, out `y: 0 → -40`) and any per-stage visual state morphs on the
  same timing. Transitions overlap: inside the 0.45 window each panel
  tween runs 0.30 and the incoming panel starts 0.15 in, so the outgoing
  panel is still leaving as the incoming one arrives (0.15 segment
  overlap [synthesis]) — never a hard cut, never two panels at full
  opacity.

A **progress rail / stage index (01–05)** fills from the same progress
number, and stage labels brighten as their segment activates. Optional
`snap: { snapTo: 'labels' }` settles the scroll on stage boundaries.
**One progress value drives panel, visual, rail and counter — never
separate triggers per stage**, which drift apart. Craft split: the rail
fill is *linear* in progress even though panels ease, and the counter is
*stepped* (it flips at segment boundaries) while the rail is continuous.

### Parameters

| Token | Value | Notes |
|---|---|---|
| Stages | **3–6** | Fewer is a hero beat; more outstays the pin budget. |
| Pin distance | **`+=(stages × 90–110)%`** [synthesis] | ≈100vh per stage, consistent with the table above; 5 stages ≈ `+=500%` is the ceiling of good taste — prefer 90% per stage as stage count grows. |
| Scrub | **0.6–1** | Number = catch-up seconds (ScrollTrigger docs). |
| Snap | `snapTo: 'labels'`, duration `{min: 0.2, max: 0.6}`, delay 0.1–0.2 | Labels sit at each segment start (the dwell), so snapping lands on a readable stage, never mid-transition. |
| Segment split | **0.55 dwell / 0.45 transition** [synthesis] | Panel tweens 0.30 each, incoming offset 0.15 (the overlap). |
| Panel motion | in `y: 40 → 0`, out `y: 0 → -40`, opacity both ways | Children only, never the pinned element; transform/opacity only. |
| Rail | **2px**, `scaleX` = progress, `transform-origin: left` | Linear in progress; do not ease it. |
| Counter | Stepped, `tabular-nums` | `01 / 05` format; tabular figures stop the width jitter on flip. |
| Labels | Dim by default, brighten on `.is-active` | Same index calculation as the counter. |

### Recipe delta

Same stage markup as the build recipe, plus a rail, a counter and a label
list as stage children (all visible/static in the unpinned fallback — the
rail simply reads full or is omitted by the stacked layout; never hide
stage content in CSS). The script replaces the recipe's timeline block,
still inside the `(min-width: 769px) and (prefers-reduced-motion:
no-preference)` matchMedia:

```js
const panels = gsap.utils.toArray('.stage-panel');
const labels = gsap.utils.toArray('.stage-label');
const railFill = document.querySelector('.stage-rail-fill');
const counter = document.querySelector('.stage-counter');
const n = panels.length;

gsap.set(panels, { position: 'absolute', left: '6vw', right: '6vw', top: '50%', yPercent: -50 });
gsap.set(panels.slice(1), { autoAlpha: 0, y: 40 });
gsap.set(panels[0], { autoAlpha: 1, y: 0 });

function syncChrome(progress) {
  // One progress value: rail continuous + linear, counter/labels stepped.
  railFill.style.transform = 'scaleX(' + progress + ')';
  const index = Math.min(n - 1, Math.floor(progress * n));
  counter.textContent = String(index + 1).padStart(2, '0') + ' / ' + String(n).padStart(2, '0');
  labels.forEach((label, i) => label.classList.toggle('is-active', i === index));
}

const tl = gsap.timeline({
  scrollTrigger: {
    trigger: '#stage',
    start: 'top top',
    end: '+=' + n * 100 + '%', // ~100vh per stage (90-110% band)
    scrub: 0.8,
    pin: true,
    pinSpacing: true,
    anticipatePin: 1,
    invalidateOnRefresh: true,
    snap: { snapTo: 'labels', duration: { min: 0.2, max: 0.6 }, delay: 0.15, ease: 'power1.inOut' },
    onUpdate: (self) => syncChrome(self.progress)
  }
});

panels.forEach((panel, i) => {
  const t = i; // one unit segment per stage; label = dwell start
  tl.addLabel('stage-' + (i + 1), t);
  // Dwell: readable, nothing moving. Last stage dwells a full segment as
  // the beat before release, keeping total duration = n so label i sits
  // at progress i/n exactly.
  tl.to({}, { duration: i === n - 1 ? 1 : 0.55 }, t);
  if (i === n - 1) return;
  // Transition window 0.45: 0.30 tweens, incoming offset 0.15 (overlap).
  tl.to(panel, { autoAlpha: 0, y: -40, duration: 0.3, ease: 'power2.inOut' }, t + 0.55)
    .fromTo(panels[i + 1],
      { autoAlpha: 0, y: 40 },
      { autoAlpha: 1, y: 0, duration: 0.3, ease: 'power2.out' },
      t + 0.7);
});
syncChrome(0);
```

Notes:

- **Snap targets dwells, not transitions:** labels sit at segment starts,
  so a snapped rest position always shows a fully readable stage. If snap
  fights free scrolling on trackpads, drop snap before dropping the rail —
  the rail/counter sync is the composition; snap is garnish.
- **Visual state morphs ride the transition window:** a per-stage image,
  colour wash or diagram state crossfades on a child element at
  `t + 0.55` with the panels, from the same timeline — no second trigger.
- **Counter index vs snap:** `floor(progress * n)` flips the counter the
  moment a segment starts, which is where its label (and snap point)
  sits, so counter, label and panel agree at every rest position.
- **Mobile / reduced motion / performance:** unchanged from this skill —
  below 768px no pin, stacked stages each revealed on enter; reduced
  motion gets no pin and no scrub, all stages static in order (rail and
  counter are then decorative chrome over a complete list). One pinned
  timeline counts against the max-2-pins budget; `will-change` only on
  the active panel, if at all; refresh after fonts/images as above.

## Combination notes

- Pairs well with: Scrolltelling (pinning is its engine — the sticky stage here, the scrolling text column there), Horizontal Scroll (a pinned stage whose child track translates), Image Sequence on Scroll (a pinned canvas scrub — the heaviest use, so it must be the page's only pin), Cover Flow or Stacking Cards in *other* sections (they don't pin).
- Clashes with: a second pin-hungry effect beyond the budget (Scrolltelling + Horizontal Scroll + Image Sequence on one page = three pins — pick), Reveal Footer on a page whose pin distances already make it feel long, Sticky Stacking Cards adjacent to a pinned stage (two different "stuck" feelings back to back confuse the scroll rhythm).
- Page budget: a pin is infrastructure for the hero effect or one mid-page chapter. If Pinning *is* the showcase (a pure feature stage), it counts as the page's hero effect.

## What changed from the original pack recipe

Researched corrections baked into this skill (full evidence in the pack's research file `13-pinning.md`): `end: "+=1500"` **corrected to viewport-relative `"+=200%"`–`"+=300%"`** (~100vh per story step, function-based ends with `invalidateOnRefresh`); **scrub added** (`scrub: 1`, band 0.5–1.5 — the recipe omitted it entirely); **`anticipatePin: 1`, `pinSpacing: true`, and `start: "top top"` made explicit defaults**; refresh discipline added (`ScrollTrigger.refresh()` after load/fonts, fixed image dimensions); mobile guidance **strengthened from "reduce or disable" to disable fully below ~768px** via `gsap.matchMedia()` with a stacked fade-reveal fallback; reduced-motion rule added (no pin at all, static complete page); "animate children only, never the pinned element" and "no nested pins / no transformed ancestors" added. Confirmed as-is: the `pin: true` ScrollTrigger mechanism, the 100vh stage (with the content-must-fit and mobile-viewport caveats), animating inside elements from scroll progress, and the max-2-pins-per-page rule — independently stated in production sources as a hard budget, one being the norm.
