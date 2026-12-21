---
name: parallax-layers
description: "Build a parallax-layers section \u2014 background, mid and foreground cards in one editorial section each travelling Y at a different rate on one linear scroll scrub, declared per element with data-speed (max 3 tiers, adjacent ratio \u22643:1 [S], total differential travel \u2264120px desktop / \u226460px phone [S]). Every layer is offset by amp \u00d7 (0.5 \u2212 progress) so the designed composition is exactly aligned at progress 0.5 (section centre) and shears apart only entering/leaving; gap compensation (oversized background, reserved section padding, inner-image scale 1.15) stops edges opening. GSAP ScrollTrigger or vanilla rAF, transform only, amplitudes halved on mobile, fully off under reduced motion. For a giant outlined word behind a subject use letter-parallax instead \u2014 one parallax system per section."
---

# Parallax Layers (data-speed depth tiers)

Cards and layers inside one section each scroll at their own rate, so the
section reads as shallow depth rather than a flat stack: scenery drifts
least, photographs more, foreground caption/stat cards most. Three craft
rules separate this from the usual wobbly-template parallax:

1. **Aligned at progress 0.5.** Every layer's offset is
   `amp × (0.5 − p)`, where `p` is the section's transit progress
   (`top bottom → bottom top`). At `p = 0.5` — section centred in the
   viewport — every offset is `0` and the composition is exactly the one
   you designed in static CSS. Entering (`p → 0`) layers sit low by up to
   `amp/2`; leaving (`p → 1`) they sit high by up to `amp/2`. This is the
   `letter-parallax` aligned beat generalised from letters to layers, and
   it doubles as the no-JS / reduced-motion state: the static layout *is*
   the design, not a broken version of it.
2. **Differential travel is capped, not per-element travel.** What the eye
   (and the vestibular system) feels is layers moving *against each
   other*. Keep fastest-minus-slowest total travel ≤120px desktop /
   ≤60px phone [S], at most 3 speed tiers per section, adjacent-tier
   ratio ≤3:1 [S]. Beyond that, layout gaps open, cards collide with
   headings, and people get motion-sick.
3. **Headroom is built into the layout, not patched after.** Background
   layers are oversized (115–130% height), the section reserves padding
   ≥ the largest half-amplitude, and inner images are scaled 1.15 inside
   `overflow: hidden` frames. Transforms never move layout, so every gap
   a transform can open must already be covered by static geometry.

`data-speed` is a *relative weight*, not a literal scroll-speed
multiplier: `1.0` does not lock an element to the viewport, it just gets
the full amplitude `K`. Speed `0` (or no attribute) is the static anchor
tier — headings and body copy belong there.

## When to use

- One editorial section that should feel layered: a scenery/texture
  background, one or two photo cards, a short foreground note/stat/quote
  card overlapping them (the recipe below).
- Portfolio / studio / hospitality / property pages where depth supports
  the story and the section is a chapter break, not a data surface.
- A hero-adjacent section (second screen) where a pinned hero would be
  too much machinery but flat scrolling feels dead.
- Anywhere you would otherwise hand-write three separate scrubbed tweens
  with magic numbers — declare `data-speed` tiers once, let one system
  own the math and the caps.

## When NOT to use

- **One giant outlined word behind a subject** → `letter-parallax`
  (alternate-sign letters, depth sandwich, same aligned-at-0.5 beat).
  Router: giant word → `letter-parallax`; scene/cards depth → this skill.
  Never both in one section — one parallax system per section.
- Long body copy, forms, navigation, pricing tables, anything read or
  operated while moving. Parallax the scenery and the short cards;
  reading text stays on the static anchor tier. A primary CTA inside a
  fast foreground card is a moving click target — keep it static.
- Every section on the page. Continuous differential motion is the
  motion-sickness failure mode. Budget: 2–3 parallax sections per page
  maximum [S], separated by static sections.
- Negative speeds / layers travelling opposite directions. That is the
  letter-shear language of `letter-parallax`; here all tiers travel the
  same direction at different rates so depth order stays legible.
- `background-attachment: fixed` "parallax" — broken/janky on iOS,
  repaints constantly, and has no aligned state. Not this skill.
- Horizontal galleries, pinned storytelling, stacking cards — different
  scroll systems (`18-horizontal-scroll`, `13-pinning`,
  `04-stacking-cards`); do not stack two scroll systems on one section.

## Reference examples

- **Den Kravchu reel** (GetLayers templates, comment funnel; pack #12
  research slot 07) — cards/layers in one section each scrolling at a
  different rate. ⚠️ Honesty: reel internals were **not observed**; no
  speeds, amplitudes or implementation are claimed from the reel. The
  mechanism below is rebuilt from the slot description plus the
  snippet-level references, with synthesis values labelled [S].
- **BuildMotions — GSAP ScrollTrigger examples** (snippet-level):
  declarative `data-speed` pattern, `yPercent = −speed × 12`, small
  differences between layers, explicit motion-sickness warning —
  https://buildmotions.com/blog/gsap-scrolltrigger-examples
- **webdevpuneet — scroll parallax layers** (snippet-level):
  `yPercent = −40 × speed`, full-transit trigger
  (`top bottom → bottom top`) so motion spans the whole pass —
  https://webdevpuneet.com/ui-snippets/scroll-parallax-layers/
- **Library precedent:** `letter-parallax` supplies the aligned-at-0.5
  craft beat and the one-system-per-section router; this skill is the
  general data-speed system it deliberately was not (precedent for the
  split: `blueprint-line-draw` vs `svg-line-draw`).
- Note on units: the snippets express amplitude as `yPercent`
  proportional to speed (×12, ×40). This skill translates that to a px
  amplitude `amp = speed × K` [S] because the safety caps and gap
  compensation below are px quantities — a `yPercent` of a tall card and
  a short chip are different travels, which silently breaks the
  differential cap. Proportional-to-speed is the researched pattern;
  the px `K` values are synthesis.

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Declaration | `data-speed="0.15"` etc. per element | Relative weight, clamped 0–1.2 in code. No attribute = static anchor. |
| Tiers (max 3 per section) | background **0.1–0.3** · mid **0.4–0.6** · foreground cards **0.8–1.2** [S] | Recipe uses 0.15 / 0.45 / 0.9. Adjacent ratio ≤3:1 [S] (0.15→0.45 is exactly 3:1; 0.45→0.9 is 2:1). |
| Amplitude | `amp = speed × K`, **K = 120px desktop / 60px phone** [S] | Snippet band for K is 12–40 `yPercent` depending on section height; px translation per honesty note above. Total travel of a layer = its `amp` (from `+amp/2` to `−amp/2`). |
| Offset formula | **`y = amp × (0.5 − p)`**, `p` = transit progress | `p=0.5` ⇒ `y=0`, designed composition. Non-negotiable; do not use one-way `fromTo` drifts with no aligned state. |
| Differential cap | fastest − slowest total travel **≤120px desktop / ≤60px phone** [S] | Recipe: (0.9−0.15)×120 = 90px desktop, 45px phone. Code auto-scales all amps down proportionally if authored speeds breach the cap. |
| Trigger | section **`top bottom` → `bottom top`**, `ease: 'none'` | Motion spans the full transit; any easing on a scrub reads as lag because layers stop tracking the scrollbar. |
| Scrub | `scrub: 0.5` (GSAP) or direct rAF (vanilla) | 0.5s catch-up smoothing softens trackpad steps; `scrub: true` (locked) is the alternative. Never above ~0.5 — layers must stay glued to scroll intent. |
| Gap compensation — section | extra `padding-block` ≥ `amp_max/2` = **56px desktop / 28px phone** [S] on top of normal section padding | Foreground card extremes are ±54px desktop (±27px phone) from its layout box; reserved padding is what it travels into instead of the heading or next section. |
| Gap compensation — background | oversize to **115–130% height** (`top:-12%; bottom:-12%` = 124%) | Background amp/2 is small (9px desktop) but it moves against the *static section edge*; overshoot guarantees no edge ever shows. `overflow: clip` on the section. |
| Gap compensation — neighbours | relative displacement at extremes = `\|amp_a − amp_b\| / 2` (recipe: bg↔mid 18px, mid↔fg 27px desktop) | Design overlaps/gaps at the aligned state to tolerate this: intentional overlap with z-index, or static gaps larger than the relative displacement. Never negative-margin "fixes" after the fact. |
| Inner image variant | frame `overflow: hidden`, img **scale 1.15**, `y = amp_img × (p − 0.5)` (opposite sign) | Image drifts *down* inside its frame while the frame travels up — apparent slower motion. Slack = (1.15−1)/2 = 7.5% of frame height each way; cap `amp_img ≤ 13% of frame height` (and ≤64px desktop / 32px phone [S]) so max offset 6.5% never exposes an edge. |
| Z-order & shadow | z-index follows tier (bg 0, mid 1, fg 2); shadow deepens with tier | Occlusion + shadow sell depth more than travel does. |
| Static anchor | heading, lede, CTA: no `data-speed` | Reading/operating surfaces do not move. This also gives the eye a fixed reference that makes differential motion readable. |

## Build recipe

One editorial section: static heading block, oversized gradient scenery
layer (0.15), photo card with inner-image parallax (0.45), foreground
note card + stat chip (0.9). Pick **one** of the two scripts — GSAP if
the page already loads it, vanilla otherwise. Never run both: two
systems writing the same transform is the classic double-parallax bug.

```html
<section class="plx" data-parallax aria-labelledby="plx-title">
  <div class="plx-bg" data-speed="0.15" aria-hidden="true"></div>
  <div class="plx-inner">
    <header class="plx-head">
      <p class="plx-eyebrow">Field notes — 03</p>
      <h2 id="plx-title">The slow coast, in layers</h2>
      <p class="plx-lede">Heading and lede are the static anchor: they
        carry the reading, so they do not move. Everything below them
        drifts at its own rate and re-aligns at section centre.</p>
    </header>
    <div class="plx-stage">
      <figure class="plx-card plx-photo" data-speed="0.45">
        <div class="plx-frame">
          <img data-parallax-img
               src="https://picsum.photos/seed/slow-coast/1200/900"
               alt="Fishing boats resting on wet sand at low tide"
               loading="lazy" decoding="async">
        </div>
        <figcaption>Low tide, 06:40 — the harbour empties twice a day.</figcaption>
      </figure>
      <aside class="plx-card plx-note" data-speed="0.9">
        <p>“You don't visit this coast. You wait for it to let you in.”</p>
        <p class="plx-note-by">— harbour log, kept since 1962</p>
      </aside>
      <div class="plx-chip" data-speed="0.9">
        <strong>6.2 m</strong><span>tidal range</span>
      </div>
    </div>
  </div>
</section>
```

```css
.plx {
  position: relative; isolation: isolate; overflow: clip;
  /* Normal section padding PLUS gap compensation ≥ amp_max/2
     (54px desktop). The foreground card travels into this reserve. */
  padding-block: calc(clamp(72px, 10vw, 128px) + 56px);
  background: #101820; color: #eef2f0;
}
.plx-bg { /* scenery tier: 124% height, edges can never show */
  position: absolute; left: 0; right: 0; top: -12%; bottom: -12%;
  z-index: 0; pointer-events: none;
  background:
    radial-gradient(60% 50% at 78% 22%, rgba(94,164,178,.38), transparent 70%),
    radial-gradient(50% 42% at 12% 82%, rgba(214,164,92,.26), transparent 70%),
    linear-gradient(180deg, #14202b, #0d151d);
}
.plx-inner { position: relative; z-index: 1; width: min(1180px, 92vw); margin-inline: auto; }
.plx-head { max-width: 42rem; margin-bottom: clamp(40px, 6vw, 72px); }
.plx-eyebrow { letter-spacing: .18em; text-transform: uppercase; font-size: .78rem; opacity: .75; }
.plx-head h2 { font-size: clamp(2.2rem, 5.5vw, 4rem); line-height: 1.02; margin: .35em 0; }
.plx-lede { font-size: 1.05rem; line-height: 1.65; opacity: .88; }

.plx-stage { display: grid; grid-template-columns: repeat(12, 1fr); align-items: start; }
.plx-card { border-radius: 20px; }
.plx-photo { grid-column: 1 / 9; z-index: 1; margin: 0;
  box-shadow: 0 24px 60px rgba(0,0,0,.35); }
.plx-frame { overflow: hidden; border-radius: 20px; aspect-ratio: 4 / 3; background: #22303c; }
.plx-frame img { width: 100%; height: 100%; object-fit: cover; display: block;
  transform: scale(1.15); /* inner-parallax slack; JS adds translateY */
}
.plx-photo figcaption { padding: 14px 6px 0; font-size: .92rem; opacity: .8; }
.plx-note { grid-column: 8 / 13; z-index: 2; margin-top: clamp(48px, 8vw, 110px);
  background: #f4efe4; color: #1c2420; padding: clamp(22px, 3vw, 36px);
  box-shadow: 0 32px 80px rgba(0,0,0,.45); font-size: 1.15rem; line-height: 1.55; }
.plx-note-by { font-size: .88rem; opacity: .7; margin-bottom: 0; }
.plx-chip { grid-column: 2 / 5; z-index: 2; margin-top: -34px; /* designed overlap */
  display: flex; gap: .6rem; align-items: baseline;
  background: rgba(16,24,32,.82); border: 1px solid rgba(238,242,240,.22);
  border-radius: 999px; padding: 12px 20px; backdrop-filter: blur(8px); }
.plx-chip strong { font-size: 1.3rem; }
.plx-chip span { font-size: .85rem; opacity: .8; }

/* will-change only while the system is live, and only on layers (≤8). */
.plx.is-on [data-speed], .plx.is-on [data-parallax-img] { will-change: transform; }

@media (max-width: 768px) {
  .plx { padding-block: calc(clamp(56px, 12vw, 88px) + 28px); } /* amp_max/2 phone */
  .plx-photo { grid-column: 1 / 13; }
  .plx-note { grid-column: 2 / 13; margin-top: -28px; }
  .plx-chip { grid-column: 1 / 8; margin-top: 18px; }
}
@media (prefers-reduced-motion: reduce) {
  .plx-frame img { transform: none; } /* full frame, no crop, no motion */
}
```

### Script A — GSAP + ScrollTrigger

One scrubbed proxy tween per section; `onUpdate` applies the aligned
formula to every layer. `gsap.matchMedia` owns the mobile/reduced
branches and all cleanup.

```js
// GSAP + ScrollTrigger via CDN:
// https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js
// https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js
(() => {
  const sections = document.querySelectorAll('[data-parallax]');
  if (!sections.length || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  const mm = gsap.matchMedia();
  mm.add({
    desktop: '(min-width: 769px)',
    reduce: '(prefers-reduced-motion: reduce)',
  }, (ctx) => {
    if (ctx.conditions.reduce) return; // static aligned composition
    const desktop = ctx.conditions.desktop;
    const K = desktop ? 120 : 60;               // px amplitude at speed 1 [S]
    const CAP = desktop ? 120 : 60;             // differential cap [S]
    const cleanups = [];

    sections.forEach((section) => {
      const layers = [...section.querySelectorAll('[data-speed]')].map((el) => ({
        el,
        amp: Math.min(Math.max(parseFloat(el.dataset.speed) || 0, 0), 1.2) * K,
      }));
      if (!layers.length) return;
      // Enforce the differential cap even if authored speeds breach it:
      // scale every amplitude down proportionally, ratios preserved.
      const amps = layers.map((l) => l.amp);
      const diff = Math.max(...amps) - Math.min(...amps);
      if (diff > CAP) layers.forEach((l) => { l.amp *= CAP / diff; });

      const imgs = [...section.querySelectorAll('[data-parallax-img]')]
        .map((el) => ({ el, amp: 0 }));
      const cacheImgAmps = () => imgs.forEach((im) => {
        const frameH = im.el.parentElement.clientHeight;
        // ≤13% of frame height total travel: max offset 6.5% < 7.5% slack.
        im.amp = Math.min(desktop ? 64 : 32, frameH * 0.13);
      });

      // Initialise from current geometry so a mid-page load / anchor
      // jump lands at the correct offset, not the p = 0 extreme.
      const rect = section.getBoundingClientRect();
      const state = { p: Math.min(1, Math.max(0,
        (window.innerHeight - rect.top) / (window.innerHeight + rect.height))) };
      const apply = () => {
        // Aligned at p = 0.5: every offset is 0 at section centre.
        layers.forEach(({ el, amp }) =>
          gsap.set(el, { y: amp * (0.5 - state.p) }));
        // Inner image: opposite sign, drifts down inside its frame.
        imgs.forEach(({ el, amp }) =>
          gsap.set(el, { y: amp * (state.p - 0.5), scale: 1.15 }));
      };

      section.classList.add('is-on');
      cacheImgAmps();
      gsap.to(state, {
        p: 1, ease: 'none', onUpdate: apply,
        scrollTrigger: {
          trigger: section, start: 'top bottom', end: 'bottom top',
          scrub: 0.5,
          onRefresh: (self) => { cacheImgAmps(); state.p = self.progress; apply(); },
        },
      });
      apply();
      cleanups.push(() => {
        section.classList.remove('is-on');
        gsap.set([...layers.map((l) => l.el), ...imgs.map((i) => i.el)],
          { clearProps: 'transform' });
      });
    });

    return () => cleanups.forEach((fn) => fn());
  });

  // Late fonts/images change section geometry: re-measure triggers.
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => ScrollTrigger.refresh());
  }
})();
```

### Script B — vanilla (no dependency)

Same math, same caps. Progress is derived from the section rect each
rAF while it is near the viewport; `IntersectionObserver` keeps
off-screen sections out of the frame loop.

```js
(() => {
  const sections = [...document.querySelectorAll('[data-parallax]')];
  if (!sections.length) return;
  const reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  // Vestibular first-off: reduced motion, data-saver, very low memory.
  if (reduceMQ.matches || navigator.connection?.saveData ||
      (navigator.deviceMemory && navigator.deviceMemory <= 2)) return;

  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  let items = [];
  let rafId = 0;

  const measure = () => {
    const desktop = window.innerWidth > 768;
    const K = desktop ? 120 : 60;               // [S]
    const CAP = desktop ? 120 : 60;             // differential cap [S]
    const wasActive = new Map(items.map((i) => [i.section, i.active]));
    items = sections.map((section) => {
      const layers = [...section.querySelectorAll('[data-speed]')].map((el) => ({
        el,
        amp: Math.min(Math.max(parseFloat(el.dataset.speed) || 0, 0), 1.2) * K,
      }));
      const amps = layers.map((l) => l.amp);
      const diff = amps.length ? Math.max(...amps) - Math.min(...amps) : 0;
      if (diff > CAP) layers.forEach((l) => { l.amp *= CAP / diff; });
      const imgs = [...section.querySelectorAll('[data-parallax-img]')].map((el) => ({
        el,
        amp: Math.min(desktop ? 64 : 32, el.parentElement.clientHeight * 0.13),
      }));
      section.classList.add('is-on');
      return { section, layers, imgs, active: wasActive.get(section) || false };
    });
  };

  const update = () => {
    rafId = 0;
    const vh = window.innerHeight;
    items.forEach(({ section, layers, imgs, active }) => {
      if (!active) return;
      const rect = section.getBoundingClientRect();
      // p = 0 when section top meets viewport bottom,
      // p = 1 when section bottom meets viewport top.
      const p = clamp01((vh - rect.top) / (vh + rect.height));
      layers.forEach(({ el, amp }) => {
        el.style.transform = `translate3d(0, ${(amp * (0.5 - p)).toFixed(2)}px, 0)`;
      });
      imgs.forEach(({ el, amp }) => {
        el.style.transform =
          `translate3d(0, ${(amp * (p - 0.5)).toFixed(2)}px, 0) scale(1.15)`;
      });
    });
  };
  const requestUpdate = () => { if (!rafId) rafId = requestAnimationFrame(update); };

  measure();
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const item = items.find((i) => i.section === entry.target);
      if (item) item.active = entry.isIntersecting;
    });
    requestUpdate();
  }, { rootMargin: '25% 0px' });
  sections.forEach((s) => io.observe(s));

  let resizeTimer = 0;
  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { measure(); requestUpdate(); }, 150);
  }, { passive: true });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => { measure(); requestUpdate(); });
  }
  reduceMQ.addEventListener('change', (e) => {
    if (!e.matches) return; // turning motion back on needs a reload; off is instant
    io.disconnect();
    sections.forEach((s) => {
      s.classList.remove('is-on');
      s.querySelectorAll('[data-speed], [data-parallax-img]')
        .forEach((el) => { el.style.transform = ''; });
    });
  });
  requestUpdate();
})();
```

Notes on the recipe:

- **Why a proxy tween (GSAP) instead of per-element `fromTo`:** one
  trigger per section owns progress; the formula `amp × (0.5 − p)` is
  explicit in code, the differential cap is enforced in one place, and
  adding a layer is adding one attribute. Per-element tweens with
  function-based values are equivalent motion but scatter the caps.
- **Loading mid-page / anchor jump:** `onRefresh` (GSAP) and the rect
  formula (vanilla) both derive `p` from current geometry, so layers
  land at the correct offset for wherever the section actually is —
  never assume the page starts at the top.
- **Authoring speeds:** pick tiers first (bg/mid/fg), then nudge within
  the band. If you find yourself wanting a fourth tier or a ratio above
  3:1, the section wants to be two sections or a different effect.
- **Images:** reserve geometry with `aspect-ratio` on the frame (recipe)
  so lazy images cannot change section height mid-transit; refresh
  triggers after `document.fonts.ready` for the same reason.
- **Inner-image-only variant:** a single photo whose frame is static
  and only the image drifts (`data-parallax-img` with no `data-speed`
  anywhere) is the quietest form of this skill — safe for hero-adjacent
  imagery where card motion would be too much. Keep the same amp cap.

## Mobile / touch replacement

- No hover dependency to replace — the effect is scroll-native on touch.
  Do not hijack scroll, add smoothing libraries, or require
  ScrollSmoother for this; native scroll + scrub is the design.
- **Halve amplitudes:** K 120 → 60px, differential cap 120 → 60px [S]
  (recipe differential on phone: 45px). Phones are held closer, screens
  are taller relative to content, and vestibular discomfort arrives
  sooner — parallax is the first motion to cut, before fades or reveals.
- **Gap compensation halves with it:** reserved section padding 56 →
  28px; inner-image amp cap 64 → 32px. If you change K, change the CSS
  reserve in the same commit — they are one number in two places.
- Stacked single-column layouts collide more easily: check the aligned
  state *and* both extremes (±amp/2) at 360px wide. If the foreground
  card covers the caption at an extreme, drop the foreground tier on
  mobile (two tiers: scenery + photo) rather than shrinking text.
- Browser chrome show/hide resizes the viewport mid-scroll: GSAP
  `ScrollTrigger.refresh()` on resize (built into its resize handling)
  and the vanilla debounced re-measure absorb it; use `svh` units for
  any viewport-height sizing in the section so geometry does not jump.
- Low-end gate (vanilla recipe): `saveData` or `deviceMemory ≤ 2`
  disables the system entirely — static aligned composition, no
  transform writes. Apply the same judgement manually with GSAP if the
  audience is known low-end.

## Accessibility

- **`prefers-reduced-motion: reduce` = fully off.** Not reduced
  amplitude — off. Parallax is vestibular motion (foreground/background
  disagreement is a known nausea trigger, flagged in the BuildMotions
  snippet); the static aligned composition is the accessible design,
  and the inner image also drops its 1.15 crop (`transform: none`).
  Both scripts check before writing any transform, and the vanilla
  script tears down live if the preference flips mid-session.
- No-JS shows the identical static composition — nothing is hidden,
  offset or clipped waiting for a script. The aligned state is the
  baseline, which is the whole point of the 0.5 formula.
- DOM order stays reading order (heading → photo + caption → note →
  chip) regardless of visual overlap; decorative scenery is
  `aria-hidden` and `pointer-events: none`.
- Focus visibility: `overflow: clip` on the section can clip a focus
  ring on a link near the section edge. Keep interactive elements on
  the static tier, inset from edges, with `outline-offset` inside the
  card if needed — and test keyboard focus at both scroll extremes.
- Alt text describes the photo as usual; the drift does not change its
  meaning. Text inside moving cards must still meet contrast against
  whatever layer passes behind it at the extremes, not only aligned.

## Performance

- **Transform only.** Never animate `top`/`left`/`margin`/
  `background-position` for parallax — those repaint or reflow every
  frame. `translate3d`/`gsap.set y` stays on the compositor.
- `will-change: transform` only while the system is live (`.is-on`),
  only on layers, **≤8 elements per section** — each one is a retained
  compositor layer with real memory cost on phones. More than 8 moving
  elements means the tier design is wrong, not that will-change needs
  widening.
- One trigger / one rAF loop per section, sections off-screen cost
  nothing (ScrollTrigger's own toggling; `IntersectionObserver` gate in
  vanilla). Scroll listeners are `passive: true` and only schedule rAF.
- Backdrop blur on a moving chip (recipe) repaints its backdrop every
  frame — acceptable for one small chip, not for a full-width bar.
  Drop the blur first if a low-end phone stutters.
- Refresh discipline: `ScrollTrigger.refresh()` after fonts load and on
  resize; aspect-ratio frames prevent image-load geometry changes.
  Stale trigger positions are the usual cause of "parallax jumps".
- Budget check: if the page already runs a pinned hero or image-sequence
  scrub, this section's layers are additional per-frame transform
  writes — keep total simultaneous scrubbed systems to one per viewport.

## Do / Don't

- ✅ Do design the static composition first, then assign tiers — aligned
  at 0.5 means the design you approved is the design at section centre,
  in no-JS, and under reduced motion.
- ✅ Do keep heading/body/CTA on the static anchor tier and parallax
  scenery, photos and short cards.
- ✅ Do enforce the differential cap in code (both recipes do), so a
  future `data-speed="1.2"` edit cannot silently breach it.
- ✅ Do reserve gap compensation in CSS (padding, oversized bg, image
  scale) in the same change as any K/speed change.
- ❌ Don't exceed 3 tiers, 3:1 adjacent ratio, or 120/60px differential
  [S] — "more depth" past the cap reads as broken layout and sickness.
- ❌ Don't use negative speeds, rotation, or scale on cards in this
  system; same-direction Y tiers only. Shear is `letter-parallax`.
- ❌ Don't animate `top`/`left`, use `background-attachment: fixed`, or
  run GSAP and vanilla (or two parallax plugins) on the same elements.
- ❌ Don't parallax every section, and don't combine with pinning on the
  same section — pinning changes what progress means mid-transit.
- ❌ Don't leave `will-change` on everything permanently, and don't
  scrub with an easing curve — `ease: 'none'` always.

## Combination notes

- **Router:** giant outlined word behind a subject → `letter-parallax`;
  scene/cards at tiered rates → this skill; single image drifting in a
  static frame → this skill's inner-image variant. One parallax system
  per section, whichever you pick.
- Pairs well with: `mask-reveal` as the card *entrance* if the reveal
  owns the wrapper's clip/scale and parallax owns the card's transform
  (nested elements, never two tweens on one transform; reveal finishes
  before differential travel is noticeable); quiet pointer effects
  (`07-magnetic-button`, `03-text-roll`) on static-tier elements in
  other viewports; `scrolltelling` sections elsewhere on the page.
- Clashes with: `letter-parallax` or `layered-image-reveal` in the same
  section (two depth systems), `13-pinning` / `04-stacking-cards` on the
  same section (competing scroll geometry), `18-horizontal-scroll`
  galleries (pick one gallery motion language per page).
- Page budget: this is a *section* effect, not the hero effect, unless
  the layered section is the hero — in which case it counts as the one
  hero moment and everything below stays quieter. 2–3 sections maximum.

## What changed from the reel's description

The reel slot said only: cards/layers in one section each scroll at a
different rate. Reel internals (speeds, amplitudes, library) were not
observed and are not claimed. What research and synthesis added:
snippet-level confirmation of the declarative `data-speed` pattern with
amplitude proportional to speed and a full-transit trigger (BuildMotions
`yPercent −speed×12` with its motion-sickness warning; webdevpuneet
`−40×speed`), translated to a px amplitude `amp = speed × K` [S] so
caps are enforceable; the tier system (background 0.1–0.3, mid 0.4–0.6,
foreground 0.8–1.2 [S], max 3 tiers, adjacent ratio ≤3:1 [S]); the
differential-travel cap (≤120px desktop / ≤60px phone [S]) enforced in
code; the aligned-at-progress-0.5 offset formula `amp × (0.5 − p)`
generalised from `letter-parallax`, making the static/no-JS/reduced
state the designed composition; gap-compensation geometry (115–130%
background oversize, reserved section padding ≥ amp_max/2, inner-image
scale 1.15 with slack-capped opposite-sign drift); mobile halving and
the low-end/reduced-motion full-off rule (parallax is vestibular —
first thing off); and the router against `letter-parallax` so the two
depth systems never share a section.
