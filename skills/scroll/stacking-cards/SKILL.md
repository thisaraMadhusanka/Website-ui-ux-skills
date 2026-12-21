---
name: stacking-cards
description: "Build stacking cards \u2014 a deck of large cards that stick as you scroll, each new card sliding over the last while the covered card scales down and dims, scrubbed 1:1 to scroll position. Use for 3\u20136 sequential items (services, features, process steps, case studies) on desktop. Below ~768px it must collapse to a plain column, sticky-breaking overflow ancestors are forbidden, and reduced motion drops the scale/dim tween. Also covers full-bleed chapter sections sliding over each other (section mode, 100svh, no peek strips)."
---

# Stacking Cards

Scroll, and the first card sticks. The next card slides up over it — and as it arrives, the card underneath shrinks slightly and dims, as if pressed down into the deck. Card after card, a stack builds, each covered card's top strip still peeking out above the next, until the whole deck sits in front of you before the page moves on. It turns a list of services or steps into something with weight and order: not six boxes in a grid, but a pile you physically scrolled into existence.

This skill is one effect only. For a full page, combine it with at most 3–4 other effects from the pack (one hero effect maximum); this section is a scroll centrepiece, not a page-wide system.

## When to use

- Services, features, process steps or case studies — sequential content of **3–6 items** where order matters and one-at-a-time focus helps.
- Sections where each item deserves near-full-screen attention but the *set* should also read as one connected deck.
- Content where each card can be summarised as: one idea, one short headline, at most two lines of body (the peek strip only shows the top edge once covered).

## When NOT to use

- More than ~6 cards — the deck gets heavy, the scroll gets long, and later cards wait too long in dimness.
- Content users must compare side by side (pricing tiers, spec tables) — covered cards are deliberately hard to read.
- Pages with an ancestor that has `overflow: hidden` or `overflow: auto` anywhere above the stack — it silently breaks `position: sticky`. (Use `overflow-x: clip` on the page instead.)
- Mobile as a stacked deck: below ~768px the researched pattern is a plain column (see below). Shipping sticky stacking to small screens with shifting `vh` units is the classic broken version.
- Essential text that must stay readable in the *covered* state — dimming drops contrast on purpose.

## Reference examples (researched 2026-12-10)

- **MotionPrompts — Sticky Stacking Cards on Scroll (GSAP)** (documented minimal build + Phive / BrandAppart / Ashfall variants; the covered-card tween keyed to the *next* card, scale → 0.9, brightness → 0.6, `ease: "none"`, scrubbed): https://motionprompts.dev/how-to/gsap-sticky-stacking-cards/
- **WebDevPuneet — Scroll Sticky Stack + Stacking Cards section template** (snippet: covered card to **0.86** + brightness 0.6; template: the production shape — pinned stepped offsets of **90px + 22px per card** from 768px up, plain column below 768px, `gsap.matchMedia` with reduced-motion respect): https://webdevpuneet.com/ui-snippets/scroll-sticky-stack/ · https://webdevpuneet.com/website-section-templates/scroll-stack/
- **AlrdyAnimate — `aa-stack` component** (Webflow/GSAP library; three-phase lifecycle — scrubbed in, discrete lock at the stick point, scrubbed out — and the explicit rule that un-stacking at a breakpoint must revert `position` in CSS): https://animate.alrdy.de/animations/components/stack/

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Covered-card end state | Scale **1 → 0.86–0.90**, dim to **brightness 0.6** equivalent | One animated state per covered card, scrubbed by the *next* card — not a static per-depth scale ladder. 0.86 (Puneet) and 0.9 (MotionPrompts) bracket the production range. |
| Dim implementation | **Black overlay div, opacity → 0.4** (default) | `filter: brightness()` repaints the whole card every scroll frame; an overlay at 0.4 opacity gives the same read (1 − 0.4 = 0.6) on the compositor. Filter is the documented alternative for small stacks. |
| Tween trigger | **The NEXT card**: `start: "top bottom"`, `end: "top top"` (or `"top 10%"`), `scrub: true`, **`ease: "none"`** | The load-bearing technique, agreed by all references. Triggering off the card itself desyncs with variable card heights. Ease must be none so scale/dim map 1:1 to scroll. |
| Transform origin | **`center top` (50% 0)** | The covered card shrinks *down into* its top edge, keeping the peek strip aligned. |
| Sticky offsets | **Stepped: base ~90px + ~22px per card index** | Same `top` for all cards = no visible peek — the cards land exactly on each other. Stepped offsets are what award sites actually show. A per-card CSS var is the clean implementation. (AlrdyAnimate's default sticky top is a single 25vh var in its simpler architecture.) |
| Card height | **70–80vh — use `svh`** (80vh is most common; 70vh leaves more context) | `vh` shifts with the collapsing mobile address bar; `svh`/`dvh` don't. Near-full is fine — the rule is leaving the peek strip + section context visible, not a magic number. |
| Card chrome | Radius **16–24px** (24px = generous end), **1px border + soft shadow** | Border/shadow are the layer separators when two card colours are close. Never animate shadow or radius across the stack. |
| Card count | **3–6** | Below 3 there is no deck; above 6 the scroll tax exceeds the payoff. |
| Card colour | **Each card gets its own distinct background** (e.g. light / tinted / dark rotation), saturated enough to survive 0.6 dimming | Colour difference is what makes the stack read as a deck rather than one long card. |
| Card content | Eyebrow/index, one short display headline, **≤2 lines** body; **index + label in the top strip** | The top strip is all that survives covering — put the 01/02/03 numeral and the card's name there. |
| Last card | **Trailing space after the deck** (or a brief whole-stack pin) | Nothing covers the last card; without trailing room the deck is never seen complete before the section scrolls away. |

## Build recipe

Structure: plain CSS `position: sticky` does the sticking (compositor-handled, free), with a **stepped top offset per card** via a `--i` custom property. GSAP ScrollTrigger (CDN) adds only the covered-card tween — each card's inner wrapper scales and its overlay dims, triggered by the *next* card, scrubbed with `ease: "none"`. `gsap.matchMedia` gates the whole thing: no tweens below 769px or under reduced motion, and CSS alone reverts the cards to a normal column in both cases.

```html
<section class="stack" id="services">
  <article class="stack-card" style="--i:0">
    <div class="stack-inner tint-a">
      <header><span class="stack-index">01</span><span>Strategy</span></header>
      <h3>Find the one thing worth saying</h3>
      <p>Research, positioning and a message your buyers repeat back to you.</p>
      <div class="stack-dim" aria-hidden="true"></div>
    </div>
  </article>
  <article class="stack-card" style="--i:1">
    <div class="stack-inner tint-b">
      <header><span class="stack-index">02</span><span>Design</span></header>
      <h3>Make it impossible to ignore</h3>
      <p>Identity, web and campaign design built as one system, not six files.</p>
      <div class="stack-dim" aria-hidden="true"></div>
    </div>
  </article>
  <article class="stack-card" style="--i:2">
    <div class="stack-inner tint-c">
      <header><span class="stack-index">03</span><span>Build</span></header>
      <h3>Ship it fast, ship it clean</h3>
      <p>Production builds with the motion baked in — no handoff losses.</p>
      <div class="stack-dim" aria-hidden="true"></div>
    </div>
  </article>
  <div class="stack-tail" aria-hidden="true"></div>
</section>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js"></script>
```

```css
html, body { overflow-x: clip; } /* NEVER overflow:hidden on an ancestor of a sticky stack */
.stack { max-width: 1080px; margin: 0 auto; padding: 0 20px; }
.stack-card { position: sticky; top: calc(90px + var(--i) * 22px); /* stepped peek offsets */
  padding-bottom: 24px; }
.stack-inner { position: relative; overflow: hidden; height: 76svh; border-radius: 24px;
  border: 1px solid rgba(0,0,0,.14); box-shadow: 0 24px 60px rgba(0,0,0,.18);
  padding: 28px clamp(20px, 4vw, 48px); transform-origin: center top; }
.stack-inner header { display: flex; gap: 14px; align-items: baseline;
  font: 600 13px/1 "Space Grotesk", sans-serif; letter-spacing: .18em; text-transform: uppercase; }
.stack-index { font-size: 28px; letter-spacing: 0; }
.stack-inner h3 { font: 600 clamp(30px, 4.6vw, 52px)/1.05 "Space Grotesk", sans-serif; margin: 18px 0 10px; }
.stack-inner p { font: 400 17px/1.55 "Inter", sans-serif; max-width: 46ch; margin: 0; }
.stack-dim { position: absolute; inset: 0; background: #000; opacity: 0; pointer-events: none; }
.tint-a { background: #f4f2ed; color: #141310; }
.tint-b { background: #d4ff3f; color: #141310; }
.tint-c { background: #17150f; color: #f4f2ed; }
.stack-tail { height: 12svh; } /* room to admire the finished deck */
/* Mobile + reduced-motion shape: a plain column (JS gate below matches this) */
@media (max-width: 768px) {
  .stack-card { position: static; }
  .stack-inner { height: auto; min-height: 0; }
}
```

```js
gsap.registerPlugin(ScrollTrigger);
const mm = gsap.matchMedia();
// Desktop, motion-OK only. Below 768px and under reduced motion the CSS column stands.
mm.add('(min-width: 769px) and (prefers-reduced-motion: no-preference)', () => {
  const cards = gsap.utils.toArray('.stack-card');
  cards.forEach((card, i) => {
    const next = cards[i + 1];
    if (!next) return; // the last card is never covered — nothing to tween
    const inner = card.querySelector('.stack-inner');
    const dim = card.querySelector('.stack-dim');
    // The NEXT card drives this card's covered state, scrubbed 1:1, ease none.
    gsap.to(inner, {
      scale: 0.88, ease: 'none',
      scrollTrigger: { trigger: next, start: 'top bottom', end: 'top top', scrub: true }
    });
    gsap.to(dim, {
      opacity: 0.4, ease: 'none', // overlay route to brightness(0.6) — compositor, no repaint
      scrollTrigger: { trigger: next, start: 'top bottom', end: 'top top', scrub: true }
    });
  });
});
```

Notes on the recipe:

- **Pure-sticky vs pinned architecture:** this recipe is the light one — CSS sticky + scrubbed tweens. The alternative (Puneet template) has ScrollTrigger *pin* each card at the stepped offset with `pinSpacing: false` and scrubs the inner wrapper. Pinning buys exact offset control at the cost of wrappers and resize recalculation; choose it only if sticky's behaviour fights your layout.
- **The lock moment:** AlrdyAnimate adds a small discrete "lock" animation as a card reaches its stick point (a settling nudge), between the scrubbed-in and scrubbed-out phases. Nice polish; skip it under reduced motion (the gate already does).
- **Stronger variants:** Phive folds the covered card back in 3D with a dark overlay; BrandAppart flies the front card up and away like a dealt deck; Ashfall centres the pile with slight rotation. All keep the same trigger rule — only the covered state changes.
- **Refresh discipline:** images or fonts loading inside cards change heights — call `ScrollTrigger.refresh()` after load, and prefer fixed `svh` card heights so there is nothing to recalculate.

## Mobile / touch replacement

- **Below ~768px: a normal column.** This is the dominant production pattern, not a compromise — cards become static blocks in order, full contrast, no sticky, no tweens. The CSS above reverts `position` in the media query itself; JS values alone won't un-stick a card (AlrdyAnimate documents this explicitly).
- Use `svh`/`dvh` units for card height and offsets wherever the deck *does* run, so the collapsing address bar never makes cards jump mid-stack.
- Touch scrolling drives the scrub exactly like a mouse wheel — no separate touch handling exists or is needed on the sizes where the deck runs.

## Accessibility

- Reading order is document order: covered cards remain in the DOM in sequence, so screen readers read the section cleanly with no ARIA intervention.
- Reduced motion: the stacking layout is scroll-position, not time-based, so references keep it simple — **drop the lock/entry animations and the scale/dim tween** (the `matchMedia` gate does this), leaving cards to overlap statically, or fall back to the plain column. Either is acceptable; a scrubbed dim tween is not.
- Contrast duty: dimming is deliberate, so ensure no essential text is *meant* to be read in the covered state, and that every card at full contrast (its active moment, and the mobile column) comfortably passes.
- Keyboard users scroll the same page — nothing in the deck may require hover or a pointer to reveal content.

## Performance

- `position: sticky` is compositor-handled — the sticking itself is free.
- `transform: scale` on the covered card is cheap. **`filter: brightness()` is not** — it repaints the whole card every scroll frame, which is why the recipe dims with an overlay's `opacity` instead. Reserve the filter route for small, image-light stacks.
- Never animate `box-shadow` or `border-radius` across the stack.
- The pinned architecture costs more than sticky (extra wrappers, resize recalculation) — another reason sticky is the default.

## Do / Don't

- ✅ Do trigger each covered-card tween from the **next** card, scrubbed, `ease: "none"`, origin `center top`.
- ✅ Do step the sticky offsets (~90px + 22px per card) so every covered card peeks.
- ✅ Do give each card its own saturated background colour and put its index + name in the top strip.
- ✅ Do add trailing space after the last card so the finished deck gets its moment.
- ❌ Don't use a static scale ladder (1 / 0.96 / 0.92) — the covered state is one animated tween to 0.86–0.90 + dim, regardless of depth.
- ❌ Don't put `overflow: hidden/auto` on any ancestor — it silently kills sticky. Use `overflow-x: clip`.
- ❌ Don't ship the deck to small screens or animate `filter: brightness()` over image-heavy cards.
- ❌ Don't exceed ~6 cards, and don't bury essential text where only the dimmed state will show it.

## Combination notes

- Pairs well with: Scroll Text Reveal (a manifesto that hands off into the deck), Pinning (the deck as the pinned stage's payload — but count your pins), Hover Image Reveal (case-study cards whose rows also preview), Magnetic Button (the deck's closing CTA).
- Clashes with: Horizontal Scroll in the same section (two scroll-hijack grammars fighting), Image Sequence on Scroll back-to-back (two long scrubbed sections exhaust the scroll budget), Cover Flow inside a card (a carousel trapped in a deck card serves neither).
- Page budget: a strong section effect, not the hero effect — unless the deck *opens* the page, in which case it takes the hero slot and the hero gets nothing else big.

## Variant — Full-bleed section mode / chapters (added 2026-12-14)

From pack #6 research into Den Kravchu's "stacking sections" reel effect ("new sections slide over and shrink the previous one"; GetLayers demo internals not exposed, parameters from public equivalents): the **same mechanism** as deck mode — sticky element, next element slides over, covered element scales down and dims scrubbed 1:1 keyed to the incoming element — in the register deck mode forbids: full-screen chapters instead of cards in a deck. Use it for chaptered landing pages (story, process, product acts) where each section is a full-viewport scene with its own background; the colour change between chapters is half the effect, so sections must be fully opaque and visually distinct or the slide-over is invisible. Order and pacing are forced — good for narrative, bad for reference content users scan or compare.

**Geometry deltas vs deck mode** (everything not listed — trigger logic, overlay-dim rule, sticky pitfalls — is inherited unchanged):

| Parameter | Deck mode | Section mode |
|---|---|---|
| Height | 70–80svh cards | `100svh` chapters |
| Sticky offset | stepped ~90px + 22px, peek strips | `top: 0` for all, no peek |
| Transform origin | `center top` | `center` (symmetric margins, no strip to align) |
| Covered scale | 0.86–0.90 | **0.88–0.95** (gentler — full screen moves more) |
| Radius | 16–24px static, never animated | **0 → 16–24px animated** as it shrinks, so the receding plane reads as a card — this mode only, overriding deck mode's rule; repaint cost noted below |
| Count | 3–6 cards | **3–5 chapters** (each costs 100vh of scroll) |

```css
.chapter { position: sticky; top: 0; height: 100svh; overflow: hidden; }
.chapter .dim { position: absolute; inset: 0; background: #000; opacity: 0; pointer-events: none; }
```

```js
// Section mode: same next-element trigger as deck mode, chapter geometry.
const chapters = gsap.utils.toArray('.chapter');
chapters.forEach((chapter, i) => {
  chapter.style.zIndex = i + 1;                    // rising with DOM order
  const next = chapters[i + 1];
  if (!next) return;                               // last chapter: no tween, stack releases
  gsap.timeline({
    scrollTrigger: {
      trigger: next, start: 'top bottom', end: 'top top', scrub: true,
      onUpdate: (self) => { chapter.inert = self.progress > 0.98; },
    },
    defaults: { ease: 'none' },
  })
    .to(chapter, { scale: 0.92, borderRadius: 20, transformOrigin: 'center center' }, 0)
    .to(chapter.querySelector('.dim'), { opacity: 0.35 }, 0);
});
```

**Content contract.** Each chapter's content must fit one viewport — a section taller than the screen breaks the sticky read (its bottom is unreachable before the next chapter covers it). Verify at 360px wide with `svh` (dynamic browser chrome); if content can't fit, gate the effect to desktop and ship plain stacked sections below ~768px. Nothing essential may live only in a covered state, and anchor links into mid-stack chapters land oddly against sticky offsets — test them. Add normal content after the last chapter so the stack releases into the page.

**Focus / `inert` for covered chapters.** The classic stacking a11y bug: keyboard tabbing lands on links inside a covered, invisible chapter. Toggle `inert` on the covered chapter once the incoming one fully covers it (the `onUpdate` above; remove it again on scroll-up, which the progress check does automatically), or keep interactive elements out of chapters that get covered. Document order stays reading order either way.

**Performance & reduced motion.** Dim with the black overlay (opacity 0 → ~0.35), not `filter: brightness()` + blur over a full-viewport layer — that repaints a huge layer every scroll frame; blur only ≤2px and desktop-only if at all. Animating `border-radius` on a full-screen layer also repaints: acceptable over flat colour, costly over photos — drop the radius tween there. `will-change: transform` on the covered chapter only while its tween is active, and the wrapper must have no `overflow: hidden/auto` ancestor (`overflow-x: clip` on body), same as deck mode. Reduced motion: drop the scale/dim/radius tween — chapters simply slide over, or unstick to plain flow; content fully readable either way, never gated behind the shrink. Touch scroll stays native in this sticky route — no hijack, no pin.

**Router:** deck of items with peek strips = deck mode (this skill's base recipe); full-screen chapters sliding over each other = section mode (this variant); footer only = reveal-footer; staged steps inside one frozen screen = pinning. The pinned-stage architecture (one stage, panels `yPercent: 100 → 0`) also produces this read but counts against the pin budget — sticky is the default.

## What changed from the original pack recipe

Researched corrections baked into this skill (full evidence in the pack's research file `04-stacking-cards.md`): the static per-depth scales (1 / 0.96 / 0.92) **corrected** — the covered card animates **1 → 0.86–0.90 with dimming to brightness 0.6**, scrubbed by the next card regardless of depth; same-`top: 80px`-for-all **corrected** to **stepped offsets (~90px + 22px per card)** — same-top stacking shows no peek; "darker shade" reframed as the animated dim (overlay route for performance) **plus** distinct base colours per card; the trigger made precise — **next card, `start "top bottom"`, `end "top top"`, `scrub: true`, `ease: "none"`, origin center top**. Confirmed as-is: `position: sticky`, card height in the 70–80vh band (with `svh` substituted), radius 24px, 1px border + shadow, and "never full screen" refined to "leave the peek strip + context visible". Added that the original missed: the **<768px column fallback**, the `overflow-x: clip` warning, last-card trailing space, the filter-vs-overlay performance choice, and 3–6 card count guidance.

**Pack #6 update (2026-12-14) — Stacking Sections:** verdict **variant, not a new skill** — "new sections slide over and shrink the previous" is deck mode's mechanism (sticky, next slides over, covered scales + dims scrubbed keyed to the incoming element) in a full-bleed register, so it was folded in as the section-mode variant above (100svh chapters, `top: 0`, scale 0.88–0.95, animated radius 0→20px, chapter content contract, `inert` handling for covered chapters). Deck mode's "never full screen" now reads as deck-mode-only. Full evidence in pack #6 research file `07-stacking-sections.md` (~/workspace/den-kravchu-effects-pack-6/research/).
