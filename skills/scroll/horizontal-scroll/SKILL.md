---
name: horizontal-scroll
description: "Build a horizontal scroll section \u2014 a pinned viewport where vertical scrolling drives a track of panels sideways, with a progress bar or count as the orientation device. Use for galleries, timelines, journeys and film-strip portfolios where the sideways axis itself means something. Hard limits \u2014 distance is always computed (scrollWidth \u2212 innerWidth), never hard-coded; one section per page; below 768px or under reduced motion it becomes a native swipe rail or stacked panels \u2014 the pin never runs on touch. Award-tier options covered \u2014 panel snap, per-panel parallax, background colour morph."
---

# Horizontal Scroll

One section of the page pins to the viewport while the visitor keeps scrolling vertically — and instead of moving up, a wide track of panels glides sideways under the pinned frame. Scrolling down walks the story from left to right; a thin progress bar or a fraction count (`01 / 05`) is the only orientation device, because the native scrollbar no longer describes where you are.

This skill is one effect only. For a full page, combine it with at most 3–4 other effects from the pack (one hero effect maximum) — and this section is normally that one big scroll moment: one horizontal section per page is the researched norm.

## When to use

- The sideways axis *means* something: a film strip of work (portfolios), a journey or procession (a trip, a race day, a process), a timeline, or a scale/number line. This is the strongest finding in the research — earned axes delight, decorative ones resent.
- Galleries and case-study runs of 3–5 large panels (70–100vw each) where each panel is a chapter, with a chapter label or count to navigate by.
- A single mid-page set piece on an otherwise vertical page, with vertical sections before and after it.

## When NOT to use

- Pure decoration — "a carousel with a superiority complex": if the content reads just as well stacked vertically, stack it. Users resent a hijacked scroll that buys them nothing.
- Text-heavy or form content that must be scanned, compared or completed — pinning strands keyboard and assistive-tech users unless you also build chapter jumps (below).
- More than one pinned horizontal section, or a whole page of mixed axes — repeated axis changes are where usability collapses. (Whole-site horizontal exists — Camille Mormal — but it commits fully, with the gesture itself becoming swipe on phones; that is a site architecture, not this section recipe.)
- Touch devices with the pin enabled: pin + mobile browser chrome + touch scroll = jank and trapped scroll. The pin simply never runs there.
- Long rails without orientation: past ~5 panels a section needs chapters; a ~12,000px rail (Richard Mille's Le Mans essay) only works with a chapter menu.

## Reference examples (researched 2026-12-10)

- **Camille Mormal** (the benchmark horizontal portfolio — whole site as one film strip, progress count as the only orientation device; native swipe on phone): https://camillemormal.com — surveyed at https://dappasol.com/guides/horizontal-scroll-website-examples/
- **Richard Mille — Below the Line at Le Mans Classic** (one continuous ~12,000px sideways photo-essay, chaptered, with a (CHAPTERS) menu): https://lemansclassic.richardmille.com
- **GSAP ScrollTrigger horizontal gallery — official GreenSock CodePen** (the canonical implementation: computed distance, `invalidateOnRefresh`, functional `end`): https://codepen.io/GreenSock/embed/preview/dydpJzY?default-tabs=html%2Cresult&
- **OH Architecture case study** (production GSAP + ScrollTrigger + Lenis rebuild of an Awwwards SOTD site — Lenis synced to the GSAP ticker, numeric progress): https://github.com/j-star-films-studios/creative-web-design/blob/HEAD/Creative%20Web%20Dev/GSAP/_archive/How%20to%20Build%20a%20Smooth%20Horizontal%20Scroll%20with%20GSAP,%20ScrollTrigger,%20and%20Lenis%20(OH%20Architecture%20Case%20Study).md

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Track travel | **`x = -(track.scrollWidth − window.innerWidth)`**, as a function | Never hard-code track width or travel. The original 300vw / −200vw only happens to fit one 3-panel example. |
| Scroll distance | **`end: () => "+=" + (track.scrollWidth − window.innerWidth)`** | A fixed `+=2500` is wrong at every viewport and content size except the one it was tuned on. |
| Pin | `pin: true`, `start: "top top"`, **`anticipatePin: 1`** | anticipatePin removes the 1-frame jump at pin start. |
| Scrub | **`scrub: 1`** (researched range 0.8–1.4) | 1 is the standard centre for cinematic lag; `scrub: true` (1:1) feels mechanical on award sites. With Lenis, smoothness = Lenis duration ~1.1–1.2 + scrub ~1. |
| Ease on the track tween | **`ease: "none"` — always** | Any ease on a scrub fights the scroll mapping. Eases (`power3.out` etc.) belong to inner reveals inside panels. |
| Refresh | **`invalidateOnRefresh: true`** + `ScrollTrigger.refresh()` after fonts/images load | Resize, font swaps and image loads recompute the distance; skipping this is the classic wrong-distance bug. |
| Section height | Pinned viewport **100vh** (use `100svh`/`100dvh` where mobile browsers are in play) | Track is `display: flex; width: fit-content` — width is content, never a declared vw number. |
| Panels | **70–100vw** each, with a gap; intro panel often exactly 100vw; **max ~4–5 panels** per section | Researched range confirmed; more needs chapters. |
| Progress | Thin bar **or** fraction count (`01 / 05`), driven by the same ScrollTrigger's `onUpdate` progress | One accent or the page ink colour; never multicoloured. |
| Velocity feedback (optional, award tier) | Skew panels ≈ **±3–6deg** proportional to scroll velocity, settling flat on stop | Replaces the scrollbar's speed information (Aristide Benoist pattern). Keep subtle. |
| Pin budget | **1 horizontal section per page** (absolute max 2 pinned sections of any kind) | Every pin costs the scroll thread. |
| Enable gate | Pin only at **≥768px** AND `prefers-reduced-motion: no-preference`, via `gsap.matchMedia()` | Below the gate: native swipe rail with scroll-snap, or vertical stacking (see Mobile). |

## Build recipe

GSAP + ScrollTrigger via CDN. The pin is created inside `gsap.matchMedia()` so the same code ships the desktop pinned version and the small-screen/reduced-motion fallbacks: below 768px the track becomes a native `overflow-x` swipe rail with scroll-snap; under reduced motion the panels stack vertically and everything is simply visible.

```html
<section class="hscroll" id="hscroll">
  <div class="hscroll-track" id="hsTrack">
    <article class="hs-panel hs-intro"><h2>The journey</h2><p>Scroll — the road runs sideways.</p></article>
    <article class="hs-panel"><h3>Chapter 01</h3></article>
    <article class="hs-panel"><h3>Chapter 02</h3></article>
    <article class="hs-panel"><h3>Chapter 03</h3></article>
    <article class="hs-panel"><h3>Chapter 04</h3></article>
  </div>
  <div class="hscroll-progress" aria-hidden="true"><span id="hsBar"></span></div>
  <p class="hscroll-count" aria-hidden="true"><span id="hsCount">01</span> / 05</p>
</section>
```

```css
.hscroll { position: relative; overflow: hidden; background: #0a0a0a; }
.hscroll-track { display: flex; width: fit-content; gap: 4vw; padding: 0 6vw; will-change: transform; }
.hs-panel {
  flex: 0 0 auto; width: 70vw; height: 100svh;
  display: flex; flex-direction: column; justify-content: flex-end;
  color: #f4f2ed;
}
.hs-intro { width: 100vw; justify-content: center; }
.hs-panel h2 { font-size: clamp(48px, 9vw, 120px); line-height: .95; margin: 0; }
.hscroll-progress { position: absolute; left: 6vw; right: 6vw; bottom: 28px; height: 2px; background: rgba(244,242,237,.2); }
.hscroll-progress span { display: block; height: 100%; width: 100%; background: #d4ff3f;
  transform: scaleX(0); transform-origin: left; }
.hscroll-count { position: absolute; right: 6vw; bottom: 36px; color: #f4f2ed; font-size: 13px; letter-spacing: .12em; }

/* Fallback rail (added by JS below 768px): native swipe + snap */
.hscroll.is-rail { overflow-x: auto; }
.hscroll.is-rail .hscroll-track { scroll-snap-type: x mandatory; will-change: auto; }
.hscroll.is-rail .hs-panel { scroll-snap-align: start; height: auto; min-height: 70svh; }

/* Reduced motion / no-JS: panels stack, everything visible */
.hscroll.is-stacked .hscroll-track { flex-direction: column; width: auto; }
.hscroll.is-stacked .hs-panel { width: auto; height: auto; min-height: 60svh; }
.hscroll.is-stacked .hscroll-progress, .hscroll.is-stacked .hscroll-count { display: none; }
```

```js
// GSAP + ScrollTrigger via CDN:
// https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js
// https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js
gsap.registerPlugin(ScrollTrigger);

const section = document.getElementById('hscroll');
const track = document.getElementById('hsTrack');
const bar = document.getElementById('hsBar');
const count = document.getElementById('hsCount');
const panels = track.children.length;

const mm = gsap.matchMedia();

mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
  const distance = () => track.scrollWidth - window.innerWidth;
  const tween = gsap.to(track, {
    x: () => -distance(),
    ease: 'none', // never ease a scrub — it fights the scroll mapping
    scrollTrigger: {
      trigger: section,
      start: 'top top',
      end: () => '+=' + distance(),
      pin: true,
      scrub: 1,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        bar.style.transform = `scaleX(${self.progress})`;
        const idx = Math.min(panels, Math.floor(self.progress * panels) + 1);
        count.textContent = String(idx).padStart(2, '0');
      }
    }
  });
  return () => { gsap.set(track, { clearProps: 'x' }); };
});

mm.add('(max-width: 767px) and (prefers-reduced-motion: no-preference)', () => {
  section.classList.add('is-rail'); // native swipe rail with scroll-snap
  return () => section.classList.remove('is-rail');
});

mm.add('(prefers-reduced-motion: reduce)', () => {
  section.classList.add('is-stacked'); // no pin, no scrub — static and complete
  return () => section.classList.remove('is-stacked');
});

// Distances are only true once fonts and images have landed.
window.addEventListener('load', () => ScrollTrigger.refresh());
```

Notes on the recipe:

- **Compute, never declare:** both the travel (`x`) and the scroll length (`end`) are functions of the *measured* track. If you add a panel, the section gets longer on its own. `invalidateOnRefresh: true` plus a `refresh()` after load is what keeps that true after fonts and images arrive.
- **Lenis (optional):** if the page uses Lenis smooth scroll, it must share the GSAP ticker — `lenis.on('scroll', ScrollTrigger.update)` and `gsap.ticker.lagSmoothing(0)`. Two rAF loops desync the scrub.
- **Inner panel reveals** (titles rising, images unclipping as their panel enters) are separate triggered tweens with their own eases, keyed to the same ScrollTrigger via `containerAnimation` — never put an ease on the track tween itself.
- **Keyboard access:** panels stay in normal DOM order, so tab reaches them in reading order; for rails longer than ~5 panels add chapter anchor links (the Le Mans (CHAPTERS) pattern) that jump-scroll to each panel's scroll position.
- **Type stays live text** at any scroll speed — never bake panel titles into images.

## Mobile / touch replacement

- The pin **never runs on touch**. Gate it with `gsap.matchMedia()`: pinned scrub version only at `(min-width: 768px)` and `prefers-reduced-motion: no-preference`.
- Below the gate, pick one of two researched fallbacks: **(a) native swipe rail** — unpin, let the track scroll in `overflow-x: auto` with `scroll-snap-type: x mandatory`, so it behaves like every native carousel; or **(b) stack the panels vertically** — the safest choice for text-heavy panels (Scrollytelling.ai's explicit advice: "stack the panels on phones"). The recipe ships (a) and uses (b) for reduced motion.
- Use `100svh`/`100dvh` panel heights so mobile browser chrome does not resize panels mid-scroll.
- Keep edge zones gesture-safe: browser back-swipe and overscroll gestures fight horizontal surfaces.
- Whole-site horizontal (Mormal) is the exception that works on phones — because there the *gesture itself* is the swipe, unlike a pinned section inside a vertical page where vertical touch must be converted.

## Accessibility

- `prefers-reduced-motion: reduce` = **no pin, no scrub**: panels stacked (or a native rail), content fully visible statically. Gate it in the same `gsap.matchMedia()` call, not as an afterthought.
- Keyboard/AT users must not be stranded by the pin: panels remain in DOM tab order, the section is reachable by anchor/chapter jumps, and no content is *only* reachable by scrubbing to a precise scroll offset.
- The progress bar and count are decorative orientation aids (`aria-hidden`) — the panels' own headings carry the structure for screen readers.
- Keep the sideways travel honest: focus order follows the DOM (left-to-right panel order), never the visual trick.

## Performance

- One pinned section = one extra composited full-screen layer plus continuous transform updates during scroll — cheap *if* the track moves by `transform` only (never `left`) and `will-change: transform` is on the track only for the pin's duration.
- Panel images are the real cost: a multi-viewport track of full-screen images must be lazy-loaded or progressively preloaded, or the pin stutters on entry. Decode ahead of the pin, not during it.
- Pin budget from GSAP craft guidance: max 2 pinned sections per page, 1 is the norm — and this effect should be that one.
- A stale distance (fonts/images loaded after setup) is the classic jank/bug source: `invalidateOnRefresh` + a post-load `ScrollTrigger.refresh()` are part of the recipe, not optional extras.

## Do / Don't

- ✅ Do give the axis a meaning — journey, timeline, film strip, scale — and say it in the intro panel.
- ✅ Do compute travel and `end` from `scrollWidth − innerWidth`, with `invalidateOnRefresh: true`.
- ✅ Do ship a progress bar or count, and chapter jumps on longer rails.
- ✅ Do keep panels at 70–100vw, max ~4–5 per section, type as live text.
- ❌ Don't hard-code 300vw track width, −200vw travel, or a fixed `+=2500` end.
- ❌ Don't ease the scrubbed track tween, and don't run two scroll rAF loops (Lenis off-ticker).
- ❌ Don't run the pin on touch or under reduced motion — rail or stack instead.
- ❌ Don't pin a second horizontal section, and don't mix axes repeatedly down the page.

## Combination notes

- Pairs well with: Pinning (the same ScrollTrigger discipline — but count both against the 2-pin page budget), Scrolltelling (a vertical scrolly section before the sideways one, one axis change only), Text Roll on Hover and Magnetic Button in the vertical sections around it, Cover Flow inside a panel (a small 3D carousel riding the track).
- Clashes with: Image Sequence on Scroll (two heavy scrubbed set pieces — pick one as the page's scroll moment), Reveal Footer as the immediate next section (axis change + curtain = two endings), Stacking Cards in the same scroll region (two pinned/sticky mechanics competing).
- Page budget: this is a heavy supporting effect that usually *is* the page's one big scroll moment — if it is used, the hero effect budget should go quiet (type- or image-led hero, no second scrubbed spectacle).

## Award-tier options (added 2026-12-14)

From pack #6 research into Den Kravchu's "horizontal scroll" reel effect: the reel's pinned-panel-sideways-travel is this skill's core recipe verbatim, so no new skill — but public award-tier equivalents carry four options the base recipe lacks. All are optional layers on the same computed-distance, `scrub: 1`, `ease: "none"` core; none changes the mobile rail, reduced-motion stack, or one-section-per-page rules.

**Snap mode.** When panels are equal width and chapter-like, `snap: 1 / (panels - 1)` settles the track on panel boundaries. Only then — unequal panels snap to wrong places. Snap fights free scrubbing and velocity skew, so pick one grammar: snapped chapters *or* continuous travel with skew, never both. Keep snap duration short (GSAP's default ~0.3–0.5s) so it never fights keyboard focus scrolling, and it never runs under reduced motion (no pin there anyway).

```js
// Merge into the existing ScrollTrigger config — equal-width panels only:
const snapOption = { snap: 1 / (track.children.length - 1) };
```

**Per-panel parallax.** Inner images drift against the track via `containerAnimation` (the main track tween, kept in a variable): image `xPercent` from −12 to +12 across its panel's crossing. Oversize the image (~120% of panel width, offset −10%) so edges never show. One cheap transform tween per panel; decode images at display size as usual.

```js
const scrollTween = gsap.to(track, { /* existing x / ease / scrollTrigger config */ });
gsap.utils.toArray('.panel img').forEach((img) => {
  gsap.fromTo(img, { xPercent: -12 }, {
    xPercent: 12, ease: 'none',
    scrollTrigger: {
      trigger: img.closest('.panel'),
      containerAnimation: scrollTween,
      start: 'left right', end: 'right left', scrub: true,
    },
  });
});
```

**Background colour morph.** Interpolate the pinned section's background between panel palettes on the same progress, so the frame itself changes mood as panels pass. Flat colour only — this repaints the full viewport every frame, so never over imagery — and check text contrast at every stop, including mid-morph blends.

```js
// Same trigger window as the track tween; one stop per panel palette.
gsap.timeline({ scrollTrigger: { trigger: section, start: 'top top',
    end: () => '+=' + (track.scrollWidth - innerWidth), scrub: true } })
  .to(section, { backgroundColor: '#101820', ease: 'none' })
  .to(section, { backgroundColor: '#1c1410', ease: 'none' });
```

**`ignoreMobileResize`.** One line of global config — `ScrollTrigger.config({ ignoreMobileResize: true })` — prevents refreshes and pin jumps when browser chrome collapses on ≥768px touch laptops/tablets where the pin survives. (Below 768px the pin never runs, per the base recipe, so this is a tablet-width guard, not a mobile licence.)

Drag-to-scroll (Draggable synced to the ScrollTrigger position via a drag ratio) exists in award-tier builds as a desktop extra; it is rarely worth the complexity and the focus-management cost — note only, no recipe. If a brief demands it, keyboard chapter jumps and the progress device still ship.

## What changed from the original pack recipe

Researched corrections baked into this skill (full evidence in the pack's research file `18-horizontal-scroll.md`): the hard-coded geometry is **corrected throughout — track width 300vw, travel −200vw and `end: "+=2500"` are replaced by computed values** (`x = -(scrollWidth − innerWidth)`, `end: () => "+=" + (scrollWidth − innerWidth)`, `invalidateOnRefresh: true`); added from research: `ease: "none"` on the track tween, `anticipatePin: 1`, the Lenis-on-GSAP-ticker sync rule, the ≥768px `gsap.matchMedia` gate with the sharpened mobile fallbacks (native swipe rail *with scroll-snap*, or vertical stacking for text panels), the reduced-motion unpinned layout, optional velocity skew, and chapter/anchor jumps for keyboard users. Confirmed as-is: `scrub: 1` (centre of the researched 0.8–1.4 range), the bottom progress bar (bar or `01/05` count), 70vw cards (inside the researched 70–100vw panel range), and the four-panels-at-most guidance for a single section.

**Pack #6 update (2026-12-14) — Horizontal Scroll:** verdict **duplicate, small update only** — the reel's pinned panel turning vertical scroll into sideways travel is this skill's definition and core recipe verbatim, so no new skill; the award-tier options public equivalents carry (snap `1/(panels−1)`, per-panel parallax via `containerAnimation`, background colour morph, `ignoreMobileResize`) were added as the subsection above. Full evidence in pack #6 research file `08-horizontal-scroll.md` (~/workspace/den-kravchu-effects-pack-6/research/).
