---
name: orbit-statement
description: "Build an orbit statement \u2014 a pinned, scroll-scrubbed section where a centred statement sits inside a thin circle that draws itself, 3\u20135 mono labels travel around the circumference, and the statement phrase matching the active label brightens while the rest dims, before the circle breaks into arcs. Use for a \"how we work\" section whose 3\u20135 stages form a cycle or a whole. One per page, counts as THE pin (max 2 pins/page); no pin below 768px; nothing set up under reduced motion."
---

# Orbit Statement

A full-screen pinned sequence: the statement fades and unblurs in at the centre of a thin circle that draws itself around it. As you scroll, numbered mono labels travel around the circle's circumference, each arriving in turn at the top; the phrase in the statement that the active label names brightens to full white while the rest dims. At the end the circle breaks into arcs and the pin releases. The circle is the argument — these stages form a closed loop, everything connected.

This skill is one effect only. For a full page, combine it with at most 3–4 other effects from the pack (one hero effect maximum). It consumes one pin slot and is usually the page's only pin.

## When to use

- A "how we work / what we do" section with 3–5 named stages that form a cycle or a whole (research → manufacturing → commercialisation; design → build → ship → support).
- Statement copy of 13–30 words that contains each stage phrase verbatim, so the highlight lands on words the labels name.

## When NOT to use

- A linear funnel with no cyclic meaning — a list or scrolltelling serves better; don't force a circle onto a straight line.
- More than 5 stages (pin length `N × 100%` hits `+=500%` and the reader feels trapped), or labels longer than ~24 characters (they collide at the side positions).
- Back-to-back with another pinned section, or as a second pin on a page that already has one heavy pin.
- Below 768px as a pin — mobile gets the static composition (see Mobile).
- Reduced motion: set up nothing; the static finished section is the design (see Accessibility).

## Reference examples (researched 2026-12-11)

- **Nova Pharmaceuticals** (observed live 2026-12-11; Awwwards nominee): https://novapharm.com.au — the composition this skill is modelled on: deep-navy pinned stage, statement unblurs in, thin white circle draws, three labels orbit on scroll, matching statement word brightens, circle breaks into arcs under a liquid-horizon wipe. Observed behaviour only; its internal implementation is not claimed — every parameter below comes from the equivalents opened, with synthesis labelled.
- **Kirupa — Move an Element Along a Circular Path** (orbit maths, counter-rotation): https://www.kirupa.com/animations/move_element_along_circular_path.htm
- **WebDevPuneet — Scroll Text Clip Reveal** (pinned statement, colour brightening under scrub): https://webdevpuneet.com/ui-snippets/scroll-text-clip-reveal/
- **Codrops / Thibault Guignand — From Shader Uniforms to Clip-Path Wipes** (production SVG circle traced by one scrubbed ScrollTrigger): https://tympanus.net/codrops/2026/05/06/from-shader-uniforms-to-clip-path-wipes-how-gsap-drives-my-portfolio/
- Supporting: WebDevPuneet Scroll SVG Path Draw https://webdevpuneet.com/ui-snippets/scroll-svg-path-draw/ · GSAP T-05 Scroll-Scrubbed Text https://gsap.brxprod.com/effects/t-05/

No opened reference ships the full composition — the choreography is labelled synthesis assembled from these verified parts.

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Pin | `start: "top top"`, `end: "+=300%"` for 3 labels; scale `"+=" + (N × 100) + "%"`, N ≤ 5 | ~100vh of scroll per story step. Entrance/exit shares come out of the same budget, not added on top. |
| Scrub | **0.6–1** (recipe: 0.8) | Never `scrub: true` — the smoothing is what makes the ring feel weighted. One timeline carries orbit, highlight and draw so they can never drift apart. |
| Beat shares | Entrance + draw **0–15%**, segments **15–90%**, exit **90–100%** | Synthesis. Each segment: motion/highlight in the first ~⅔, dwell (everything settled, phrase readable) for the last ~⅓. |
| Circle | Diameter `min(78vmin, 720px)`, stroke **1–1.5px**, white on navy | SVG `<circle pathLength="100">`, `stroke-dasharray: 100`, tween `stroke-dashoffset: 100 → 0`, `ease: "none"` — the scrollbar is the pen. Rotate the SVG −90° so the draw starts at top, where the first label lands. |
| Labels | N = **3–5**, step **360/N** (120° at N=3), mono uppercase **11–13px**, tracking 0.12–0.2em, ≤ ~24 chars | Sit ON the circumference with a stage-coloured backdrop so the stroke breaks behind the text. Number in accent, name white/dim. |
| Counter-rotation | **Mandatory**: each label rotates `−(ring + its angle)` | Labels stay upright at every point. Tangent rotation is for circular badge text; bottom labels would read upside-down. |
| Orbit travel | One step per segment, **(N−1) × step** total; active label lands at top (−90°) | Label 1 starts at top; stop at the last label — a closing full 360° is usually wasted scroll. |
| Statement | 13–30 words, N phrase spans, `clamp(28px, 4.5vw, 56px)`, weight ~300–400, max-width ~56% of circle diameter (≈34ch) | Text must never touch the ring. Hierarchy by dimming, not weight. |
| Highlight | Animate `color` dim → white, `ease: "none"`, first ⅔ of segment | Colour, not opacity/mask — crisp at every scroll position, paint-only. Dim floor ≥ ~0.45-equivalent contrast: the statement stays readable if scroll stops mid-segment. Accent colour is for label numbers only, never the phrase. |
| Entrance | Whole statement once: `blur(10px) → 0` + opacity, labels fade in at start angles | 6–10px blur band. After entrance only colour changes — never re-blur per segment; remove `filter` entirely when the beat ends. |
| Exit arcs | Dash gaps open into N arcs (arc + gap = 100/N), slight rotate + fade | Synthesis. If a liquid wipe follows, arcs finish as the wipe edge arrives — never two animations fighting over the same pixels. |
| Palette (tokenise per project) | Deep navy stage, white ring/bright text, pale periwinkle dim, one electric accent | Nova-observed. Faint radial glow behind centre optional. |
| Progress affordance | The active label + bright phrase IS the indicator | Optional mono counter (01/03). No dots or bars — the ring already shows state. |

## Build recipe

Static-first: the markup below IS the finished section — statement fully bright, circle fully drawn, labels a real list. JavaScript (desktop, motion allowed) adds the live class, applies dim states, and builds one pinned timeline. Nothing is hidden by default CSS.

```html
<section class="orbit" id="how-we-work">
  <div class="orbit-stage">
    <svg class="orbit-svg" viewBox="0 0 100 100" aria-hidden="true">
      <circle class="orbit-circle" cx="50" cy="50" r="49.5" pathLength="100"
              fill="none" stroke="currentColor" stroke-width="0.2"/>
    </svg>
    <p class="orbit-statement"
       aria-label="From research and development to manufacturing and commercialisation, we bring medicine closer.">
      <span aria-hidden="true">From
        <span class="orbit-phrase">research and development</span> to
        <span class="orbit-phrase">manufacturing</span> and
        <span class="orbit-phrase">commercialisation</span>,
        we bring medicine closer.</span>
    </p>
    <ul class="orbit-labels">
      <li class="orbit-label"><span><b>01</b> Research &amp; Development</span></li>
      <li class="orbit-label"><span><b>02</b> Manufacturing</span></li>
      <li class="orbit-label"><span><b>03</b> Commercialisation</span></li>
    </ul>
  </div>
</section>
```

```css
.orbit { background: #070d24; color: #fff; }
.orbit-stage {
  position: relative; min-height: 100svh; display: flex; flex-direction: column;
  align-items: center; justify-content: center; gap: 2rem; overflow: hidden;
  --d: min(78vmin, 720px);            /* circle diameter */
  --dim: #8b93b8; --accent: #2f6bff;  /* periwinkle dim, electric accent */
}
.orbit-svg {
  position: absolute; left: 50%; top: 50%; width: var(--d); height: var(--d);
  transform: translate(-50%, -50%) rotate(-90deg); color: #fff; pointer-events: none;
}
.orbit-statement {
  position: relative; max-width: min(calc(var(--d) * 0.56), 34ch); margin: 0;
  text-align: center; font: 300 clamp(28px, 4.5vw, 56px)/1.15 "Inter", sans-serif;
  letter-spacing: -0.01em;
}
.orbit-labels { /* static / no-JS / mobile: a numbered mono list under the statement */
  position: relative; display: flex; flex-wrap: wrap; gap: 1rem 2rem;
  justify-content: center; margin: 0; padding: 0 1rem; list-style: none;
  font: 500 12px/1 "IBM Plex Mono", monospace; letter-spacing: 0.16em; text-transform: uppercase;
}
.orbit-label b { color: var(--accent); font-weight: 500; margin-right: 0.6em; }

/* Live mode (JS, ≥768px, motion allowed): labels ride the circumference */
.orbit--live .orbit-labels {
  position: absolute; left: 50%; top: 50%; width: var(--d); height: var(--d);
  transform: translate(-50%, -50%); padding: 0; --ring: 0deg;
}
.orbit--live .orbit-label {
  position: absolute; left: 50%; top: 50%; width: 0; height: 0; opacity: 0.55;
  transform: rotate(var(--a)) translateX(calc(var(--d) / 2));
}
.orbit--live .orbit-label > span {
  display: block; white-space: nowrap; background: #070d24; padding: 0.35em 0.7em;
  transform: translate(-50%, -50%) rotate(calc(-1 * (var(--a) + var(--ring))));
}
.orbit--live .orbit-label.is-active { opacity: 1; }
```

```js
// GSAP + ScrollTrigger required. Gates: ≥768px and no reduced-motion —
// otherwise the static composition above is the finished section.
gsap.registerPlugin(ScrollTrigger);
const mm = gsap.matchMedia();

mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
  const section = document.querySelector(".orbit");
  const stage = section.querySelector(".orbit-stage");
  const circle = section.querySelector(".orbit-circle");
  const statement = section.querySelector(".orbit-statement");
  const phrases = gsap.utils.toArray(".orbit-phrase", section);
  const labels = gsap.utils.toArray(".orbit-label", section);
  const N = labels.length;                 // 3–5; phrases must match labels 1:1
  const STEP = 360 / N;
  const DIM = "#8b93b8", BRIGHT = "#ffffff";
  const ring = { rot: 0 };                 // one value drives ring + counter-rotation

  section.classList.add("orbit--live");
  labels.forEach((li, i) => li.style.setProperty("--a", `${-90 + i * STEP}deg`));
  const applyRing = () => {
    const labelsEl = section.querySelector(".orbit-labels");
    labelsEl.style.transform =
      `translate(-50%, -50%) rotate(${ring.rot}deg)`;
    labelsEl.style.setProperty("--ring", `${ring.rot}deg`);
  };
  applyRing();

  // Dim states are JS-applied only — no-JS/reduced-motion see full bright.
  gsap.set(phrases, { color: DIM });
  gsap.set(circle, { strokeDasharray: 100, strokeDashoffset: 100 });

  const SEG = 75 / N;                      // segments share 15–90% of the timeline
  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: section, start: "top top",
      end: `+=${N * 100}%`, pin: true, scrub: 0.8,
      onToggle: (self) => {                // will-change only while pinned
        stage.style.willChange = self.isActive ? "transform" : "";
      },
    },
  });

  // Beat 1 (0–15): entrance unblur + circle draw + labels fade in
  tl.fromTo(statement,
      { opacity: 0, filter: "blur(10px)" },
      { opacity: 1, filter: "blur(0px)", duration: 15 }, 0)
    .to(circle, { strokeDashoffset: 0, duration: 15 }, 0)
    .fromTo(labels, { opacity: 0 },
      { opacity: (i) => (i === 0 ? 1 : 0.55), duration: 6 }, 9)
    .set(statement, { clearProps: "filter" }, 15); // blur channel retired

  // Beats 2..N+1 (15–90): one segment per label; motion in first 2/3, dwell last 1/3
  labels.forEach((li, i) => {
    const t = 15 + i * SEG, move = SEG * (2 / 3);
    tl.call(() => labels.forEach((l, j) =>
      l.classList.toggle("is-active", j === i)), null, t);
    if (i > 0) {                           // ring steps so label i reaches the top
      tl.to(ring, { rot: -i * STEP, duration: move, onUpdate: applyRing }, t)
        .to(phrases[i - 1], { color: DIM, duration: move }, t)
        .to(labels[i - 1], { opacity: 0.55, duration: move }, t);
    }
    tl.to(phrases[i], { color: BRIGHT, duration: move }, t)
      .to(labels[i], { opacity: 1, duration: move }, t);
    // remaining SEG/3 is dwell — nothing tweened, phrase readable at rest
  });

  // Exit (90–100): circle breaks into N arcs, slight rotate, content fades.
  // Swap the solid dash for a segmented one first (visually identical),
  // then open the gaps — dasharray tweens need matching segment counts.
  const arc = (100 / N * 0.55).toFixed(1), gap = (100 / N - arc).toFixed(1);
  const solid = Array(N).fill(`${(100 / N).toFixed(1)} 0`).join(" ");
  const arcs  = Array(N).fill(`${arc} ${gap}`).join(" ");
  tl.set(circle, { attr: { "stroke-dasharray": solid } }, 90)
    .to(circle, { attr: { "stroke-dasharray": arcs }, duration: 10 }, 90)
    .to(circle, { rotation: 6, svgOrigin: "50 50", duration: 10 }, 90)
    .to([statement, ...labels], { opacity: 0, duration: 5 }, 95);
  // No wipe following? Drop the fade — release the pin on the finished stage.

  return () => {                           // matchMedia cleanup
    section.classList.remove("orbit--live");
    labels.forEach((li) => li.classList.remove("is-active"));
  };
});
```

Notes on the recipe:

- **One progress value drives everything.** Orbit angle, phrase colour and circle draw all live on the same scrubbed timeline (the Codrops circle pattern), so they cannot drift apart at any scroll position, in either direction.
- **Rotating container, not per-label trig.** The ring container rotates; each label is placed once by `rotate(angle) translateX(R)` and its inner span counter-rotates by `−(angle + ring)` via the `--ring` variable — two transform writes per frame total. CSS `offset-path: circle()` (Safari 18+) and GSAP MotionPath both work but buy nothing on a perfect circle.
- **Angle derives from progress, never per-frame increments** (120Hz runs `+=` twice as fast — Kirupa).
- **Stroke width in viewBox units** (0.2 of 100 ≈ 1.4px at 720px) scales with the circle; avoid `vector-effect: non-scaling-stroke`, which changes effective dash behaviour in some browsers.
- **Connective words** belong to the nearest phrase group or stay permanently mid-dim; in the recipe they stay bright, which reads fine against dimmed phrases.
- **Tablet scrub (optional):** pin kept between 768–1024px ⇒ shorten to `end: "+=200%"`, one step of travel total.

## Mobile / touch replacement

- Below 768px there is **no pin** (pinning rule). The static composition ships: circle behind the statement at `92vw` (set `--d: 92vw` in a media query), statement at reduced size, labels as the numbered mono list beneath — or at their start angles if they genuinely fit without touching the edges.
- Reserve label half-width in the diameter calculation on narrow screens; a label centred on the circumference at the left/right extreme extends past the circle by half its width.
- Touch scrolling is never hijacked — which is exactly why the pin is removed where scroll is the primary gesture.

## Accessibility

- `prefers-reduced-motion: reduce` = **set up nothing.** No pin, no split-hidden states, no dimming: the original markup is the finished state — statement fully bright, circle fully drawn, labels listed. The `matchMedia` gate in the recipe does this; there is no "gentler orbit".
- Dim/bright states are JS-applied only, never default CSS, so no-JS and reduced-motion visitors never see a half-dimmed statement.
- Screen readers: the statement is real text once (recipe: `aria-label` on the paragraph, split spans `aria-hidden`); labels are a real list in DOM order; the SVG is decorative (`aria-hidden`). The orbiting must not fragment announcement.
- Dim floor: hold dim text at ≥ ~0.45-equivalent contrast against the stage so the statement is readable at any resting scroll position, including mid-segment.
- Nothing focusable lives inside the stage, so the pin traps no focus.

## Performance

- Channels: transform (ring + counter-rotation), `stroke-dashoffset`/`stroke-dasharray`, `color`, `opacity` — all cheap. Blur exists only during the 15% entrance, then `filter` is removed entirely.
- One timeline, one ScrollTrigger; no per-frame layout reads — diameter comes from CSS (`--d`), recomputed by the browser on resize, ScrollTrigger refresh handles the pin.
- `will-change` only while pinned (recipe toggles it in `onToggle`), never permanently.
- No WebGL, no images — a light effect; budget for the hero/wipe sharing the page instead.

## Do / Don't

- ✅ Do write statement copy containing each stage phrase verbatim — the highlight must land on words the labels name.
- ✅ Do keep labels ≤ ~24 characters, mono uppercase, numbered in the accent colour.
- ✅ Do let the active label + bright phrase be the progress indicator.
- ✅ Do end on the arc-break into a colour-flood/curved wipe if the next section needs a handoff — arcs finish as the wipe edge arrives.
- ❌ Don't exceed 5 labels or stretch the pin past `+=500%` — beyond that the reader feels trapped.
- ❌ Don't rotate labels tangentially (badge-style) — bottom labels read upside-down; counter-rotate to upright.
- ❌ Don't re-blur per segment, animate phrase opacity/mask instead of colour, or dim below the readability floor.
- ❌ Don't pin on mobile, set up anything under reduced motion, or hide/dim content in default CSS.
- ❌ Don't add dots, bars or a second progress system — the ring already shows state.

## Combination notes

- Router rule: *words ink in as you read = scroll-text-reveal; steps swap a side graphic = scrolltelling; cards circle a cylinder = 3d-carousel-cylinder; labels orbit a statement and light its phrases = orbit-statement.*
- Pairs well with: colour-flood-transition or curved-wipe as the exit handoff (liquid horizon over the arc-break, as Nova does), mask-reveal card grids and horizontal-scroll product rows in the sections after, a quiet hero above it.
- Clashes with: scrolltelling or horizontal-scroll on the same page (three pinned storytellers — pick one), 3d-carousel-cylinder anywhere nearby (two rings, different mechanics, reads as repetition), scroll-text-reveal for the same statement (one paragraph, one treatment).
- Page budget: this is the page's pin — the hero above stays pointer/entrance-driven, not a second pin.

## What changed from the original observation

Modelled on Nova Pharmaceuticals' pinned orbit section as observed live 2026-12-11 (statement unblur, circle draw, three orbiting labels, phrase brightening, arc-break exit, liquid wipe onward). Nova's internals are not claimed: pin length (`+=300%`, N×100%), scrub (0.8), beat shares (15/75/10 with ⅓ dwell), counter-rotation via a `--ring` variable, dasharray arc-break and the dim floor are synthesis assembled from the researched equivalents — Kirupa's verified orbit maths, WebDevPuneet's pinned colour-brightening, the Codrops scrubbed circle draw, and this library's pinning/scroll-text-reveal conventions. The liquid horizon itself belongs to colour-flood-transition; this skill ends at a clean stage the wipe can cover.
