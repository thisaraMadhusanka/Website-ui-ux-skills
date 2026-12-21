---
name: text-pressure
description: "Build a text pressure headline \u2014 per-letter spans of a variable font (Roboto Flex wdth/wght/slnt) swell wider, heavier and slanted near the pointer and squeeze back at rest, optionally fitted so total line width stays constant like a poster. Use for ONE display headline hero of 1\u20134 short lines. Hard limits \u2014 needs a real wdth+wght variable font (transform scaleX fakes look wrong), \u2264 ~60 characters total, never body copy, links or buttons, and reduced motion gets a fitted static frame with no idle wave."
---

# Text Pressure

Letters behave like they are under physical pressure: the ones near the cursor
bulge wider and heavier, the rest compress to make room. The craft detail is
the **fitted line** — hot letters expand while distant letters squeeze, so the
line's total width never changes and the poster composition holds. Without
that constraint the headline just grows and shrinks like a balloon.

One effect only. Combine with at most 3–4 others per page, one hero effect max.

## When to use

- Poster-style hero headline, 1–4 lines, display size (≥ 48px), short words.
- Brand moments where typography *is* the visual (studio, fashion, event).
- A single interactive wordmark or section title on an otherwise calm page.

## When NOT to use

- Body copy, UI labels, navigation, links or buttons — never split interactive
  text into letter spans.
- Long headlines (> ~60 characters total) — per-letter cost and visual noise.
- When the brand font has no `wdth` + `wght` axes. Pick Roboto Flex or
  Anybody for this headline, or choose a different effect. A `scaleX` fake
  distorts stems and counters and reads as a bug.
- Reading-first pages where the headline must stay perfectly still.

## Reference examples

Honesty labels: opened = read in full; snippet = search extract only.
SmartDuke's internals are never claimed; parameters come from equivalents.

- SmartDuke Text pressure page (opened, catalogue copy only): fitted lines,
  Roboto Flex wdth 25–151 / wght 100–1000 / slnt −10–0, width model measured
  once, idle wave, touch follows finger, reduced motion = fitted still frame,
  screen readers get plain words — https://smartduke.studio/components/text-pressure
- WebberUI TextPressure (snippet): radius 180px, weight range [200, 900],
  smoothing 0.18, smoothstep falloff, sr-only + aria-hidden layers —
  https://webberui.com/docs/text-pressure
- React Bits TextPressure (snippet): Roboto Flex axes, radius/smoothing props,
  ported from a JuanFuentes CodePen —
  https://www.registry.directory/DavidHDev/react-bits/TextPressure-TS-CSS
- FramerHub guide (snippet): wght 100–900 reads dramatic, 400–500 barely
  moves; rAF + direct DOM writes, never framework state per mousemove —
  https://agent.framerhub.io/blog/text-pressure-effect-framer

## Design tokens

| Token | Value |
|---|---|
| Font | Roboto Flex (wdth 25–151, wght 100–1000, slnt −10–0) or Anybody |
| Radius | 140–220px (180 canonical), scale with font size |
| Weight | rest 200–400 → hot 800–900 |
| Width | rest ~60–80 → hot 120–151 (fitted mode solves the rest value) |
| Slant | 0 → −10 at full pressure |
| Falloff | smoothstep of `1 − distance / radius`, clamped 0–1 |
| Smoothing | pointer lerp 0.15–0.2 per frame |
| Idle | slow sine pressure wave travelling the line when no pointer |
| Letters | ≤ ~60 total; measure on load/resize/font-ready only |

Colour: single ink on a quiet ground. An optional pressure tint on hot letters
is allowed but keep it subtle — the axes already do the talking.

## Build recipe

Fitted mode: each letter's advance width is measured once at rest and hot
settings (offscreen span, on load/resize only). Per frame, pressure `p` per
letter is computed from the smoothed pointer, then a single baseline offset is
solved so the summed widths equal the target line width — hot letters gain,
the rest pay. Only `font-variation-settings` is written in the loop; no layout
reads per frame.

```html
<h1 class="pressure" id="pressure">
  <span class="sr-only">PRESSURE</span>
  <span class="letters" aria-hidden="true"></span>
</h1>

<style>
  @font-face { /* self-host Roboto Flex variable, all axes */
    font-family: "Roboto Flex";
    src: url("RobotoFlex.woff2") format("woff2-variations");
    font-weight: 100 1000; font-stretch: 25% 151%;
  }
  .pressure { font-family: "Roboto Flex", sans-serif; font-size: clamp(56px, 12vw, 160px);
    line-height: 1; margin: 0; white-space: nowrap; }
  .pressure .letters { display: inline-flex; }
  .pressure .letters span { display: inline-block;
    font-variation-settings: "wdth" 70, "wght" 300, "slnt" 0; }
  .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden;
    clip-path: inset(50%); white-space: nowrap; }
</style>

<script>
  const WORD = "PRESSURE";
  const CFG = { radius: 180, restW: 70, hotW: 140, restWt: 300, hotWt: 880,
                slant: -10, smooth: 0.18, fitted: true };
  const wrap = document.querySelector("#pressure .letters");
  const spans = [...WORD].map(ch => {
    const s = document.createElement("span");
    s.textContent = ch === " " ? "\u00A0" : ch;
    wrap.appendChild(s); return s;
  });
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  let centres = [], widths = [], target = 0;
  function measure() {
    const probe = document.createElement("span");
    probe.style.cssText = "position:absolute;visibility:hidden;white-space:pre";
    probe.style.font = getComputedStyle(wrap).font;
    document.body.appendChild(probe);
    widths = spans.map(s => {
      const out = {};
      for (const [key, wd] of [["rest", CFG.restW], ["hot", CFG.hotW]]) {
        probe.textContent = s.textContent;
        probe.style.fontVariationSettings = `"wdth" ${wd}, "wght" ${CFG.restWt}`;
        out[key] = probe.getBoundingClientRect().width;
      }
      return out;
    });
    probe.remove();
    target = widths.reduce((a, w) => a + w.rest, 0);
    centres = spans.map(s => { const r = s.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  }

  const pointer = { x: -1e4, y: -1e4, tx: -1e4, ty: -1e4, active: false };
  addEventListener("pointermove", e => {
    pointer.tx = e.clientX; pointer.ty = e.clientY; pointer.active = true;
  }, { passive: true });
  addEventListener("pointerleave", () => pointer.active = false);

  const smoothstep = t => t * t * (3 - 2 * t);
  let raf = 0, running = false;
  function frame(now) {
    pointer.x += (pointer.tx - pointer.x) * CFG.smooth;
    pointer.y += (pointer.ty - pointer.y) * CFG.smooth;
    const p = centres.map((c, i) => {
      if (pointer.active) {
        const d = Math.hypot(pointer.x - c.x, pointer.y - c.y);
        return smoothstep(Math.max(0, 1 - d / CFG.radius));
      }
      return 0.35 + 0.35 * Math.sin(now / 900 - i * 0.55); // idle wave
    });
    // Fitted solve: one baseline shift so summed widths hit the target.
    let shift = 0;
    if (CFG.fitted) {
      const sum = p.reduce((a, pi, i) =>
        a + widths[i].rest + (widths[i].hot - widths[i].rest) * pi, 0);
      const slope = widths.reduce((a, w) => a + (w.hot - w.rest), 0);
      shift = slope ? (target - sum) / slope : 0;
    }
    spans.forEach((s, i) => {
      const t = Math.min(1, Math.max(0, p[i] + shift));
      const wd = CFG.restW + (CFG.hotW - CFG.restW) * t;
      const wt = CFG.restWt + (CFG.hotWt - CFG.restWt) * p[i];
      s.style.fontVariationSettings =
        `"wdth" ${wd.toFixed(1)}, "wght" ${wt.toFixed(0)}, "slnt" ${(CFG.slant * p[i]).toFixed(1)}`;
    });
    if (running) raf = requestAnimationFrame(frame);
  }
  function start() { if (!running && !reduced) { running = true; raf = requestAnimationFrame(frame); } }
  function stop() { running = false; cancelAnimationFrame(raf); }

  document.fonts.ready.then(() => { measure(); start(); });
  let rt; addEventListener("resize", () => { clearTimeout(rt);
    rt = setTimeout(measure, 150); });
  new IntersectionObserver(([e]) => e.isIntersecting ? start() : stop())
    .observe(wrap);
  document.addEventListener("visibilitychange", () =>
    document.hidden ? stop() : start());
</script>
```

Free (unfitted) mode: set `fitted: false` and centre the line with flex —
the headline breathes wider near the cursor. Poster register wants fitted.

## Mobile / touch replacement

Touch drags the pressure point with the finger (`pointermove` covers it);
when untouched, the idle wave keeps the headline alive. Keep radius ≥ 140px
so a fingertip still covers 2–3 letters. Never block scrolling for this —
the listener is passive and the headline is not a control.

## Accessibility

- Plain text once for assistive tech (`.sr-only`), letter spans `aria-hidden`.
- Never split links, buttons or form labels this way.
- `prefers-reduced-motion`: fitted static frame at rest settings, no idle
  wave, no pointer response — the recipe never starts the loop.
- Keep contrast at rest weight: thin rest letters (wght 200) on busy
  backgrounds fail; rest 300+ on a quiet ground.

## Performance

- rAF writes `font-variation-settings` only; letter centres and widths are
  cached and re-measured on resize/font-load, never read in the loop.
- ≤ ~60 letters; pause offscreen and on tab blur (recipe does both).
- Self-host the variable font subset to the headline's characters if possible;
  one variable file replaces many static weights.

## Do / Don't

- Do fit the line when the composition matters; do let it breathe when it doesn't.
- Do use the full axis range — small weight deltas read as a rendering glitch.
- Don't fake width with `scaleX`; don't animate `font-size` per letter.
- Don't put a second pointer-chasing effect in the same viewport.
- Don't leave the idle wave running under reduced motion.

## Combination notes

Counts as the page's hero typographic effect. Pairs well with quiet scroll
reveals and a magnetic CTA below. Router: discrete letter swaps =
`03-text-roll` / `text-scramble` / `text-state-swaps`; continuous axis
pressure = this skill. Never with another cursor-reactive hero.

## What changed from the reel's description

The reel (SmartDuke, pack #8) shows the component inside a "300 components /
Fable 5.2" pitch — that framing is marketing, never stated as fact here, and
SmartDuke's internals are not claimed. Parameters are from the catalogue copy
(opened) and canonical equivalents (snippet-labelled). The fitted-width solve
in the recipe is a labelled synthesis of the catalogue's "measured once"
width model.
