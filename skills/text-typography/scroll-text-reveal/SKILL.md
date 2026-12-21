---
name: scroll-text-reveal
description: "Build a scroll text reveal \u2014 one short manifesto paragraph whose words ink in one by one (opacity, optional blur and rise) as scroll drives the timeline, fully reversible. Use for the single belief-carrying paragraph of a page \u2014 manifesto, mission, about intro, product thesis. Scrub 0.6 (never scrub:true), stagger 0.1\u20130.16 at duration 1, fluid clamp() type, a dwell beat at the end, and under reduced motion \u2014 or no-JS \u2014 the paragraph is simply fully legible and static. Also covers gradient-fill mode \u2014 a colour front sweeping through headline glyphs via background-clip text."
---

# Scroll Text Reveal

A paragraph starts as a ghost — every word at low opacity — and scrolling inks it in, word by word, at the reader's own pace. Scroll is not the trigger; scroll is the animation's clock. Scroll up and the words un-ink in reverse, so re-reading is free. Done well, with a touch of blur and rise per word, it reads as *focusing* rather than fading.

This skill is one effect only. For a full page, combine it with at most 3–4 other effects from the pack (one hero effect maximum), and use it **once per page**: one paragraph, given a whole quiet section to itself.

## When to use

- The one paragraph that carries the brand's belief: manifesto, mission statement, founder statement, about-page intro, product thesis.
- Early-to-mid page, surrounded by generous empty space, usually the only text in its section — often after a small eyebrow/badge and before the content the statement introduces (work list, services, stacking cards).
- Short copy: **13–40 words** is the working range (13 shipped in the reference build; 20–40 recommended).

## When NOT to use

- Scannable or factual copy — pricing, specs, docs, dashboards, e-commerce — anywhere users hunt for a specific answer.
- Long copy: beyond ~50 words the per-word slice of progress gets so thin the effect turns into a continuous gradient and the scroll distance becomes tedious.
- More than one paragraph per page, or a paragraph containing links/buttons/form fields (the split would bury focusable elements in a hidden copy).
- With the dim state as the default CSS: if JS fails, the user must never be left reading 0.15-opacity text.
- Back-to-back with other pinned/sticky sections — the reader feels trapped.

## Reference examples (researched 2026-12-10)

- **Alexander Smith — "Scrub"** — shipped production source from a live homepage: words start `opacity: 0.12 + blur(6px) + y: 10px`, `scrub: 0.6`, `ease: "none"`, a ~26% dwell beat, 245svh sticky track (explicitly *not* GSAP pin), statement type `clamp(34px, 6vw, 108px)`: https://www.alexandersmith.dev/lab/scrub
- **UI Incubator — About Scroll Reveal** — the Framer Motion version of the Dior.com pattern (Dior, Stripe, Lusion cited as users): each word owns range `[i/total, (i+1)/total]` of scroll progress mapped to opacity `[0.15, 1]`, type `clamp(1.5rem, 3.5vw, 2.75rem)`, 20–40 words recommended: https://ui-incubator.com/en/catalog/about/about-scroll-reveal
- **BYQ Supply — Scroll Blur Reveal** — production GSAP gem: `opacity: 0.12, blur(10px), y: 0.3em`, `stagger: 0.16`, `scrub: 0.6`, `start: "top 92%"`, `end: "bottom 85%"`, type `clamp(1.75rem, 1rem + 2.8vw, 3.4rem)`, line-height 1.22, max-width 30ch, `<em>` words keep their accent colour: https://app.byq.supply/gems/scroll-blur-reveal-01
- Supporting: GSAP Prompt Library T-05 (hardened spec — dim floor corrected **up to 0.45** for readability, `stagger: { each: 0.15 }`, `scrub: 1`) https://gsap.brxprod.com/effects/t-05/ · Trapti SplitText tutorial (older pinned variant, floor 0.5, stagger 0.1) https://www.trapti.dev/blog/reveal-paragraph-with-highlighted-text-on-scroll-using-scrolltrigger-with-&-without-splittext-plugin/ · WebDevPuneet vanilla colour-scrub variant (160vh sticky section, no library) https://webdevpuneet.com/ui-snippets/text-reveal-scroll/

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Dim floor | **0.15 default look; working range 0.12–0.15** | Exact 0.15 confirmed (Framer/UI Incubator); shipped GSAP builds use 0.12 (Smith, BYQ). **Readable-floor variant: 0.4–0.45** (T-05: never below 0.4) when the dim state must stay legible / pass contrast scrutiny. The floor is an accessibility trade-off, not a constant — pick it deliberately. |
| Scrub | **`scrub: 0.6`** (range 0.5–1) | Corrected from `scrub: true`: the numeric lag is what reads as weight and settles after the wheel stops. `true` feels hard/mechanical, especially with smooth-scroll. |
| Word tween | Duration **1** (timeline beats), **`ease: "none"`** | The reader's hand supplies the easing; a curve makes words accelerate through constant-speed scroll. No power3/4, back or elastic on scrubbed words. BYQ's mild `power1.out` is the only researched exception. |
| Stagger | **`each: 0.1–0.16`** at duration 1 | Corrected from 0.05 — no reference uses it; at 0.05 the words blur into a near-simultaneous fade. What matters is overlap = stagger ÷ duration: 0.1–0.2 = clear one-by-one read; up to 0.5 (Smith) = flowing ink, 2–3 words always mid-transition. Stagger = duration queues words like a slideshow; stagger 0 fades the whole sentence at once. Non-GSAP builds instead give each word an equal `1/N` slice of progress, so pacing auto-scales with copy length. |
| Polish channels | `blur(6–10px) → 0` and `y: 10px / 0.3em → 0` alongside opacity | Optional but decisive: it is what separates "inking/focusing" from a plain grey fade (Smith 6px, BYQ 10px). First thing to drop on mobile/low-power (see Performance). |
| Trigger range | **Explicit start/end — never "centre of viewport"** | Corrected from the recipe's vague centre point. In-flow family: `start: "top 92%"`, `end: "bottom 85%"` (BYQ — finishes before the paragraph leaves the reading zone); `top bottom+=100 → bottom top-=100` (T-05); Framer offsets `start 0.8 → end 0.3`. |
| Scroll distance | **≥80vh of travel; 120–245svh for the pinned/sticky experience** | Slowness = scroll distance, not duration. 160vh sticky section (vanilla), 245svh track (Smith). Too short a range is exactly the "too fast" failure. |
| Dwell beat | **~25% of the timeline** with the finished sentence motionless | Added — the original omitted it. Without a hold (~26% in Smith: empty 2.5 beats of a 9.5-beat timeline) the last word completes at the exact moment the section leaves and the reader never sees the finished statement at rest. Unpinned builds get it free if `end` finishes early. |
| Type size | **`clamp(26px, 4vw, 48px)`** for a paragraph | Corrected from fixed 32–48px: every reference is fluid (24–44px, 28–54px, 22–54px). A short statement (≤15 words) may run display scale, 54–108px. Regular weight 400 carries it; bold + blur at low opacity muddies. Tracking −0.01em to −0.02em. |
| Line height | **1.15–1.25** at 28–48px | Corrected from 1.3: references run 1.22 (BYQ) and 1.04–1.08 at display sizes. 1.3 only at the small/mobile end of the clamp. |
| Measure | **~20–35ch, and ≤900px at paragraph scale** | Restated from the recipe's flat 900px: real controls are character-based — 30ch (BYQ) is a deliberately dramatic narrow column; 1180px only works because the type is 108px (Smith). Short lines keep the reveal front readable. |
| Colour | Scrub **opacity**, never a grey-to-black colour tween | The word's own colour never changes; alpha over the background is what *looks* like grey → ink (on dark backgrounds the same code reads dim grey → white). `<em>` words keep their accent colour as their destination and scrub opacity/blur only. A true colour-scrub variant exists (class toggle + 0.25s CSS colour transition) but is stepped, not continuous, and cannot carry blur. |
| Section layout | Centred column, vertical padding `clamp(60px, 12svh, 140px)` | Tall track + `position: sticky` panel (100svh) for the pinned read, *or* a normal-flow section where the reveal completes during natural transit (lighter, less scroll-jacking feel). |

## Build recipe

GSAP + ScrollTrigger, in-flow variant with an explicit range and a dwell beat. The paragraph's default CSS state is **full opacity** — the dim state is applied by JS only, inside a `gsap.matchMedia` no-preference gate, after fonts are ready. The splitter preserves inline elements (`<em>`, links) and builds the accessible copy pattern.

```html
<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/ScrollTrigger.min.js"></script>

<section class="str-section">
  <p class="str-eyebrow">Manifesto</p>
  <p class="str-text" data-floor="0.15">We build the quiet tools behind loud launches — software that feels <em>inevitable</em>, made slowly, on purpose, by hand.</p>
</section>
```

```css
.str-section { padding: clamp(60px, 12svh, 140px) 24px; display: grid; justify-items: center; }
.str-eyebrow { font: 600 12px/1 "Inter", sans-serif; letter-spacing: .18em; text-transform: uppercase; opacity: .55; }
.str-text { font: 400 clamp(26px, 4vw, 48px)/1.2 "Inter", sans-serif; letter-spacing: -0.01em;
  max-width: 34ch; margin: 24px 0 0; /* default state: full opacity, full contrast — always */ }
.str-text em { font-style: normal; color: #d4ff3f; }
.str-word { display: inline-block; will-change: opacity, filter, transform; }
.str-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
```

```js
gsap.registerPlugin(ScrollTrigger);

const mm = gsap.matchMedia();
mm.add('(prefers-reduced-motion: no-preference)', () => {
  const el = document.querySelector('.str-text');
  if (!el) return undefined;

  // Accessible copy first: the original stays readable to AT, the clone is hidden from it.
  const sr = document.createElement('span');
  sr.className = 'str-sr';
  sr.textContent = el.textContent;
  el.parentNode.insertBefore(sr, el);
  el.setAttribute('aria-hidden', 'true');

  // Split into word spans, preserving inline elements like <em>.
  const splitWords = (node) => {
    Array.from(node.childNodes).forEach((child) => {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          const s = document.createElement('span');
          s.className = 'str-word';
          s.textContent = part;
          frag.appendChild(s);
        });
        node.replaceChild(frag, child);
      } else if (child.nodeType === 1) splitWords(child);
    });
  };
  splitWords(el);
  const words = el.querySelectorAll('.str-word');
  const floor = parseFloat(el.dataset.floor || '0.15');

  let tween;
  document.fonts.ready.then(() => { // split/measure only after webfonts land
    gsap.set(words, { opacity: floor, filter: 'blur(6px)', y: 10 });
    const beats = 1 + 0.13 * (words.length - 1);      // word tween span at stagger 0.13
    const tl = gsap.timeline({
      scrollTrigger: { trigger: el, start: 'top 92%', end: 'bottom 85%', scrub: 0.6 }
    });
    tl.to(words, { opacity: 1, filter: 'blur(0px)', y: 0,
        duration: 1, ease: 'none', stagger: { each: 0.13 } })
      .to({}, { duration: beats * 0.33 });             // dwell: finished sentence rests (~25%)
    tween = tl;
    ScrollTrigger.refresh();
  });

  return () => { if (tween) { tween.scrollTrigger.kill(); tween.kill(); } };
});
```

Notes on the recipe:

- **Sticky-track variant:** for the slowest, most controlled read, wrap the paragraph in a 160–245svh section with a `position: sticky; top: 0; height: 100svh` centred panel, ScrollTrigger pointed at the track (`start: "top top"`, `end: "bottom bottom"`). Prefer sticky over GSAP `pin` — pin rewrites document height/spacers mid-scroll and fights smooth-scroll libraries; sticky survives mobile URL-bar resize better. `svh`, never `vh`.
- **Per-element isolation:** every revealed paragraph needs its *own* split and its *own* ScrollTrigger — sharing one trigger slaves later paragraphs to the first one's scroll position. (Another reason for one per page.)
- **Readable-floor variant:** set `data-floor="0.45"` when the dim state must remain legible or face contrast scrutiny. Either way, the floor is a deliberate decision, never an accident.
- **Settled-state cleanup:** in hand-rolled variants a word at full progress should end at `filter: none` — a permanent blur(0) filter still costs paint.
- **Never use `autoAlpha`** on split words: `visibility: hidden` drops content from the accessibility tree. Plain `opacity` only. GSAP's SplitText (free since 3.13) has built-in aria handling if you prefer it to the hand splitter.

## Mobile / touch replacement

- No pointer dependency — purely scroll-driven, so it works on touch unchanged. The risks are viewport geometry, not input.
- Use `svh` not `vh` for any track/panel: `100vh` is taller than the visible screen while a phone URL bar shows, which breaks the sticky hold (the researched reason Smith's production build switched).
- Fluid `clamp()` type is mandatory — fixed 32–48px overflows a 360px screen; real floors are 22–28px. Line-height may relax toward 1.3 at the small end.
- Tall tracks feel heavier on mobile (a 245svh section is most of a short page): shorten the track or widen the start–end window on small screens via `gsap.matchMedia()` breakpoints rather than disabling the effect outright.
- Word spans must preserve natural wrapping (`inline-block` + real whitespace text nodes, as in the splitter) — splits that break wrapping are the most common mobile bug. Words must re-flow, never be positioned.
- Drop the blur channel on low-power/mobile if frames suffer (see Performance); keep opacity + rise.

## Accessibility

- `prefers-reduced-motion: reduce` = **do not set the effect up at all** — no split, no clone, no dim, no ScrollTrigger, no sticky track (section height `auto`, panel static). The researched pattern is unanimous: gate with `gsap.matchMedia('(prefers-reduced-motion: no-preference)')` so the cleanup also undoes the effect live if the user flips the OS setting mid-session. Reduced-motion users still need the *content* — a full-opacity, full-contrast, static paragraph — which is also the no-JS and CDN-failure state.
- The split destroys the original text node, so ship the two-copy pattern: one untouched accessible copy (visually hidden, `.str-sr` in the recipe) and the split clone marked `aria-hidden="true"`. Screen readers get the sentence once, whole, in order.
- Never split a paragraph containing links, buttons or form fields — keyboard focus must never land inside the hidden clone.
- Contrast honesty: a 0.12–0.15-alpha word over white is far below WCAG contrast for body text. The clone-and-sr-copy pattern keeps that ghost state presentational; if the dim words are the *only* copy (hand-rolled variant), use the 0.4–0.45 floor.

## Performance

- Small but per-word cost: 13–60 word spans each carrying `will-change: opacity` (and `filter, transform` in blur variants) — a layer per word. Fine at manifesto scale (≤ ~50 words); do not reuse this pattern on long articles.
- **Blur is the expensive channel:** animating `filter: blur()` on dozens of inline-blocks forces repaint per word per frame and is the first thing to jank on low-end phones. Keep blur ≤6–10px, drop it on mobile/low-power, and remove filters at the settled end state.
- Scroll handling: ScrollTrigger already throttles via its ticker — one progress value for the whole paragraph beats an IntersectionObserver per word. A vanilla build needs a passive listener + rAF behind a ticking flag, restyling only words whose state changed.
- Split once, after fonts: splitting before webfont load, then swapping fonts, changes line breaks and invalidates trigger positions — wait for `document.fonts.ready`, then `ScrollTrigger.refresh()`. Also refresh on resize/orientation change if pinning.
- No assets: pure type — no images, no video, nothing beyond GSAP + ScrollTrigger (+ the ~30-line hand splitter). One of the cheapest premium effects in the pack if blur is kept in check.

## Do / Don't

- ✅ Do write the copy for the effect: 13–40 words, one belief, display-scale regular-weight type.
- ✅ Do give it scroll room (≥80vh of travel), a numeric scrub (~0.6), `ease: "none"`, and a dwell beat so the finished sentence rests.
- ✅ Do make full opacity the default state and let JS apply the ghost — reduced motion, no-JS and CDN failure all land on a perfect paragraph.
- ✅ Do split after fonts load, preserve `<em>` accents and whitespace, and keep the accessible copy whole.
- ❌ Don't use stagger 0.05, `scrub: true`, or any ease with a curve on the words.
- ❌ Don't fix sizes in px, set line-height 1.3 at display sizes, or constrain by pixels instead of characters.
- ❌ Don't animate a global grey-to-black colour tween — scrub opacity; colour is a per-word destination.
- ❌ Don't use it on factual/scannable copy, on more than one paragraph, or trapped between other pinned sections.

## Combination notes

- Pairs well with: Scrolltelling (the manifesto states the thesis, the tour then proves it — sequential, never overlapping), Stacking Cards or a work list immediately after (the statement introduces them), Magnetic Button on the section's closing CTA, Split-Flap for a contrasting mechanical headline elsewhere on the page.
- Clashes with: a second Scroll Text Reveal (one per page), Image Sequence on Scroll in the same act (two scroll-owned reading experiences competing), Pinning used carelessly around it (double scroll-jacking), Text Roll on Hover on the manifesto itself (the words are already busy).
- Page budget: this is a supporting effect with hero-level attention while it is on screen — keep its section empty of everything else.

## Variant — Gradient-fill mode / headline (added 2026-12-14)

From pack #6 research into Den Kravchu's "text fill" reel effect ("each letter fills in as you scroll"; GetLayers demo internals not exposed, parameters from public equivalents). That wording covers two builds: per-letter/word opacity, which **is** word mode at finer granularity (see below), and a **gradient front** — a colour edge travelling *through* the glyphs via `background-clip: text`, letters half-filled mid-scroll — which word mode excludes. This variant is the gradient build. Same job, placement and budget as word mode (one scroll-paced statement per page, fill completes in the reading zone), different paint mechanism and register: a **display headline of 4–10 words** or a short statement at large type, where the half-filled letter is visible. No DOM splitting — the text stays one node, selectable, searchable, screen-reader clean, markup preserved. Accent-colour fill is allowed here (brand colour sweeping through dim type), overriding word mode's opacity-only colour rule for this mode only; there are no blur/rise channels.

**Paint recipe.** The gradient sits on an **inline span** inside the headline, so the fill runs in reading order line by line; on a block box one front crosses all lines at once. Default state is fully filled (`--p: 1`) — no-JS, no-support and reduced-motion all land on finished text, never dim-unfilled. A soft edge (feather ~4% each side of the front, band 5–10% of width) reads premium; a hard stop reads technical/editorial.

```css
@property --p { syntax: '<number>'; initial-value: 1; inherits: false; }
.fill-headline span {
  --fill: #f2f0eb; --unfilled: #64625d;          /* check contrast in BOTH states */
  color: transparent;
  background-image: linear-gradient(90deg,
    var(--fill) calc(var(--p) * 100% - 4%),
    var(--unfilled) calc(var(--p) * 100% + 4%));
  -webkit-background-clip: text;
  background-clip: text;
}
.fill-headline span::selection { color: #fff; background: var(--fill); }
@media (forced-colors: active) {
  .fill-headline span { color: CanvasText; background: none; }  /* clip-text can vanish */
}
@media (prefers-reduced-motion: reduce) {
  .fill-headline span { --p: 1; animation: none; }              /* filled immediately */
}
```

The `::selection` fix is mandatory — transparent text otherwise selects invisibly. Unfilled contrast must pass on its own (≥3:1 large text, ≥4.5:1 body); the researched example's unfilled `#64625d` at 3.23:1 is large-text only. Direction is a design choice: left→right inline (reading order), or a rotated gradient filling top-to-bottom for a centred statement.

**Drivers — pick one.** ScrollTrigger writing `--p` (works everywhere, optional stay-filled by keeping the furthest progress) or pure CSS view-timeline inside `@supports`, with filled text as the outside-the-gate state. The progress window is the same family as word mode: fill runs from "top at ~80% viewport" to "bottom at ~50% viewport" (or `entry 15% → cover 55%`), completing while the text is in the reading zone, not as it exits. Linear mapping — scroll is the clock; a ×1.4 speed factor (clamped 0–1) is the researched JS-engine option when the window feels long.

```js
// JS driver: scrub --p across the reading-zone window. Default --p:1 keeps no-JS filled.
gsap.fromTo('.fill-headline span', { '--p': 0 }, {
  '--p': 1, ease: 'none',
  scrollTrigger: { trigger: '.fill-headline', start: 'top 80%', end: 'bottom 50%', scrub: 0.6 },
});
```

```css
/* CSS driver (alternative): no JS, but always reverses on scroll-up — no stay-filled.
   Support is Chrome/Edge 115+, Safari 26+, Firefox behind a flag (recheck before
   relying); the filled default above is the fallback everywhere else. */
@supports (animation-timeline: view()) {
  .fill-headline span {
    animation: fill-sweep linear both;
    animation-timeline: view();
    animation-range: entry 15% cover 55%;
  }
  @keyframes fill-sweep { from { --p: 0; } to { --p: 1; } }
}
```

**When NOT to use gradient-fill:** paragraph-length copy (background repaint per scroll frame over a large area, and the front fights reading pace — that's word mode's job), body text, anywhere the unfilled state would fail contrast, and never both modes in one section stack. Mobile is fine — scroll is scroll, no hover dependency — but display type must not wrap mid-word awkwardly; the inline span handles wraps in reading order. Performance: animating the gradient repaints the text layer per frame, trivial at headline size; gate the JS driver with IntersectionObserver so `--p` is only written on screen.

**Per-letter opacity is not a third effect.** "Each letter inks in" is word mode with stagger = 1/N over letter spans — at that granularity the stagger slice is so thin it approximates a gradient anyway, with worse accessibility (split text) than either real mode. If a brief asks for it, use word mode's recipe with letter spans and the two-copy aria pattern, or gradient-fill if the edge-inside-glyphs read is what's wanted.

**Router:** words ink in with blur/rise = word mode (base recipe); colour front sweeps through the letters = gradient-fill mode (this variant); both once per page, never both in one section stack.

## What changed from the original pack recipe

Researched corrections baked into this skill (full evidence in the pack's research file `10-scroll-text-reveal.md`): stagger corrected from 0.05 to **0.1–0.16 at duration 1** (with the overlap reasoning — 0.05 erases the sequence); `scrub: true` corrected to **`scrub: 0.6`** (0.5–1 range); the vague "full opacity near centre of viewport" replaced with **explicit start/end ranges** (`top 92% → bottom 85%` family, or a sticky track); fixed sizes replaced with **`clamp(26px, 4vw, 48px)` type, line-height 1.15–1.25, max-width ~20–35ch / ≤900px**; the dim floor reframed as a **range with an accessibility warning** (0.12–0.15 ghost look vs the 0.4–0.45 readable floor); and the additions the original omitted — **blur + rise polish channels, a ~25% dwell beat, copy length (13–40 words), the two-copy aria pattern, and the hard rule that reduced-motion/no-JS gets a full-opacity static paragraph with nothing set up at all**. Confirmed as-is: word spans, scrubbed (reversible) scroll linkage, the ~0.15 ghost floor as the classic default look, large manifesto type, and "do not make it too fast" — now quantified as scroll distance.

**Pack #6 update (2026-12-14) — Text Fill:** verdict **variant, not a new skill** — per-letter opacity is word mode at finer granularity, and the gradient-front build (colour edge through the glyphs, no DOM split, headline register) shares word mode's job, budget and duties, so it was folded in as the gradient-fill variant above (inline-span reading-order paint, soft-edge stops, `::selection` fix, ScrollTrigger vs view-timeline drivers, contrast in both states, forced-colors reset). Word mode's "never a colour tween" now reads as word-mode-only. Full evidence in pack #6 research file `09-text-fill.md` (~/workspace/den-kravchu-effects-pack-6/research/).
