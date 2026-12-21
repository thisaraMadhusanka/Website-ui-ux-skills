---
name: crt-effect
description: "Build a CRT effect \u2014 scanlines, phosphor glow, a slow rolling band and a safe, slow flicker layered over a framed retro screen (terminal, game or music player, Y2K/retro hero). Use for retro, gaming, Y2K and music pages, as one framed screen inside the page \u2014 never as a whole-site skin and never over body copy. Hard safety limit: flicker is a ~4s stepped cycle with brief dips, never more than 3 flashes per second, and all motion is removed under prefers-reduced-motion."
---

# CRT Effect

A framed screen that looks like an old cathode-ray tube: fine horizontal scanlines over the picture, text glowing with the two-step bloom of a phosphor coating, a faint vignette darkening the corners like curved glass, one slow bright band rolling down the screen, and a flicker so slow and shallow it reads as mains hum rather than flashing. The CSS tier is two gradient overlays and one stepped animation — no JavaScript is required for the look itself.

This skill is one effect only. For a full page, combine it with at most 3–4 other effects from the pack (one hero effect maximum), and keep the CRT inside its frame — the rest of the page stays clean and modern unless the whole product is deliberately a retro world.

## When to use

- A framed screen inside the page: a hero terminal, a game or music player window, a video window, a retro product demo, a Y2K/retro campaign section.
- Short lines of monospace text — boot messages, track listings, scores, status readouts — where the glow is the typography treatment.
- Retro, gaming and music brands where the tube *is* the brand signal, with the frame (bezel, rounded corners, inset glow) selling the object.

## When NOT to use

- Whole-site skins on ordinary pages, and never over body copy or long reading text — scanlines plus glow plus aberration stack destroys legibility.
- Small text with chromatic aberration: aberration is a headline-only trick (1–2px), off below display sizes.
- Any audience or context where flashing content is unacceptable and you cannot guarantee the reduced-motion path — if in doubt, ship the static frame with no flicker at all.
- Serious, trust-led pages (finance, health, government): the effect reads playful/retro and undercuts the register. (Poolsuite FM is the deliberate exception — a whole retro *product world*, not decoration on a serious page.)
- True tube curvature or per-channel RGB split on imagery — CSS cannot do those; they need the WebGL shader tier (see notes), which is a different budget.

## Reference examples (researched 2026-12-10)

- **Lookbk — CRT effect guide + CRT Terminal Hero** (CSS overlay values, plus the WebGL tier: barrel distortion, aperture grille, bloom, rolling refresh band, power-on): https://lookbk.dev/effects/crt-effect
- **Effect.Labs — CRT Monitor Effect** (pure CSS, fully measured: scanlines 2px/2px at 15% black, 4s flicker keyframes, vignette to 60%/50% black, `#33ff33` Courier terminal): https://effect-labs.com/en/effects/distortion/crt-monitor-effect.html
- **EzoLab Glitch — Retro Terminal UI in Pure CSS** (scanline safe alpha range, two-step phosphor bloom values for green P31 and amber P3, `steps(1)` cursor): https://glitch.ezolab.dev/guides/retro-terminal-css/
- **Poolsuite FM** (the canonical production retro site — a whole 1980s desktop world; proof the aesthetic works as an interface world, and that mobile re-skins completely rather than shrinking the effect): https://poolsuite.net

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Scanlines | `repeating-linear-gradient`: transparent 0–2px, `rgba(0,0,0,0.25)` 2–4px, on a `pointer-events: none` overlay | 4px period, 0.25 alpha — inside the researched safe range **0.18–0.32 alpha** (Lookbk: 1px/3px at .38; Effect.Labs: 2px/2px at .15). Above 0.32, paragraphs become exhausting. |
| **Flicker (SAFETY-CRITICAL)** | **~4s stepped cycle**, opacity **1 for ~90%** of the cycle, brief dips to **0.7–0.93**, `steps(1)` timing | Effect.Labs: 4s — dip to 0.7 at 93%, 0.8 at 96%. Lookbk: 4s `steps(1)` — dips at 41–43% (0.88) and 77% (0.93). **Never more than 3 flashes/second** (the WCAG photosensitivity line). Flicker snaps — stepped keyframes, never smooth easing. |
| Rolling band | One subtle bright band travelling vertically, **8s loop** | Keep amplitude tiny. Killed under reduced motion. |
| Phosphor — green P31 | Text `#5cff9d` (or classic `#33ff33` on `#0a0a0a`, ≈14:1), background radial `#0b2a14 → #031008` | Pick one green system per screen. |
| Phosphor — amber P3 | Text `#ffb84d` | The alternative classic; do not mix phosphors on one screen. |
| Phosphor bloom | **Two-step** `text-shadow`: `0 0 4px` at .7 alpha (core) + `0 0 16px` at .25–.28 alpha (scatter), in the phosphor colour | A single shadow looks flat. Amber scatter uses `rgba(255,140,0,.28)`. Keep glowing text short — bloom repaints on any change. |
| Chromatic aberration | `text-shadow: 2px 0 red, -2px 0 cyan` — **headlines only, 1–2px max** | The crude text-only version. Real RGB split on imagery needs the WebGL tier. Never on body or small text. |
| Vignette | `radial-gradient`: transparent to **58–60%**, then black **0.5–0.6** at the edges | Plus rounded corners **20–28px** on the screen to fake tube curvature. |
| Frame | Bezel `#2a2a2a` dark (or beige `#cfc6b0` retro-PC), ~8px frame, inner inset glow `inset 0 0 60px rgba(0,255,0,.1)` | The frame sells the object; a frameless overlay reads as a dirty page. |
| Typography | Monospace only inside the screen: `ui-monospace`/Menlo, Courier New, or a terminal webfont (VT323, IBM Plex Mono); 14–20px, line-height 1.5–1.6, **32–64 characters per line** | Text stays real HTML (selectable, screen-reader readable) with the effect layered over it — never render text into an image or canvas in the CSS tier. |
| Blinking cursor | Block 0.6em × 1.05em, `steps(1)`, 1s period | If the screen is a terminal. |

## Build recipe

Structure: a `.crt` frame (position relative, overflow hidden, rounded) containing real HTML text, plus two overlay layers above it — scanlines/vignette (static gradients) and the rolling band — all `pointer-events: none`. The flicker animates the *content wrapper's* opacity on the safe 4s stepped cycle. The small JS block is only the optional power on/off toggle; with reduced motion it does nothing and the screen is simply on and static.

```html
<div class="crt" id="crtScreen">
  <div class="crt-content">
    <pre class="crt-text">POOLSIDE OS v2.1
READY.
&gt; play summer_tape_04.mp3<span class="crt-cursor"></span></pre>
  </div>
  <div class="crt-band" aria-hidden="true"></div>
  <div class="crt-overlay" aria-hidden="true"></div>
</div>
<button class="crt-power" id="crtPower" type="button">Power</button>
```

```css
.crt {
  position: relative; overflow: hidden; border-radius: 24px;
  background: radial-gradient(ellipse at center, #0b2a14 0%, #031008 70%);
  border: 8px solid #2a2a2a;
  box-shadow: inset 0 0 60px rgba(0, 255, 0, .1);
  max-width: 720px;
}
.crt-content { padding: 32px; animation: crt-flicker 4s steps(1) infinite; }
.crt-text {
  margin: 0; font-family: ui-monospace, Menlo, "Courier New", monospace;
  font-size: 16px; line-height: 1.6; color: #5cff9d;
  text-shadow: 0 0 4px rgba(92,255,157,.7), 0 0 16px rgba(57,255,136,.25); /* two-step bloom */
  white-space: pre-wrap;
}
.crt-cursor { display: inline-block; width: .6em; height: 1.05em; background: #5cff9d;
  vertical-align: text-bottom; animation: crt-blink 1s steps(1) infinite; }
@keyframes crt-blink { 50% { opacity: 0; } }

/* SAFE flicker: ~4s cycle, opacity 1 for ~90%, two brief shallow dips. Never faster. */
@keyframes crt-flicker {
  0%, 40%, 44%, 76%, 78%, 92%, 94%, 96%, 100% { opacity: 1; }
  41%, 43% { opacity: .88; }
  77% { opacity: .93; }
  93% { opacity: .7; }
  95% { opacity: .8; }
}

/* Scanlines + vignette: static gradients, never animated */
.crt-overlay {
  position: absolute; inset: 0; pointer-events: none;
  background:
    radial-gradient(ellipse at center, transparent 58%, rgba(0,0,0,.55) 100%),
    repeating-linear-gradient(to bottom, transparent 0 2px, rgba(0,0,0,.25) 2px 4px);
}
/* Rolling band: one subtle bright stripe, slow loop */
.crt-band {
  position: absolute; left: 0; right: 0; height: 90px; pointer-events: none;
  background: linear-gradient(to bottom, transparent, rgba(255,255,255,.045), transparent);
  animation: crt-band 8s linear infinite;
}
@keyframes crt-band { from { top: -90px; } to { top: 100%; } }

.crt.is-off .crt-content, .crt.is-off .crt-band { display: none; }
.crt.is-off { background: #0a0a0a; }

@media (prefers-reduced-motion: reduce) {
  .crt-content, .crt-band, .crt-cursor { animation: none; } /* static finished frame */
}
```

```js
// Optional power toggle ONLY — the effect itself needs no JS.
// Under reduced motion the toggle still works (it is a state change, not an animation),
// and no flicker/band/cursor animation is ever re-enabled from here.
const screen = document.getElementById('crtScreen');
const powerBtn = document.getElementById('crtPower');

powerBtn.addEventListener('click', () => {
  const off = screen.classList.toggle('is-off');
  powerBtn.setAttribute('aria-pressed', String(off));
  powerBtn.textContent = off ? 'Power on' : 'Power';
});
```

Notes on the recipe:

- **The flicker numbers are a safety boundary, not a style choice.** The original recipe's 0.1s loop is 10 flashes per second — unreadable and a photosensitivity risk. The researched implementations (Effect.Labs, Lookbk) both use a ~4s stepped cycle that sits at full opacity ~90% of the time with brief dips to 0.7–0.93. Never exceed 3 flashes/second, and never "smooth" the flicker with easing — real CRT flicker snaps, hence `steps(1)`.
- **Do not animate the scanline gradient.** Animating `background-position` on a full-screen repeating gradient repaints every frame (Effect.Labs' VHS variant is the anti-example for cost *and* comfort). Scanlines are static; only the content opacity and the band move.
- **Aberration variant:** for a display headline inside the screen, add `text-shadow: 2px 0 rgba(255,0,0,.6), -2px 0 rgba(0,255,255,.6)` *instead of* part of the bloom — headlines only, 1–2px, and drop it entirely on small screens.
- **WebGL tier (different budget):** true barrel distortion, aperture grille, per-channel RGB split and a power-on collapse-to-a-bright-line need a shader sampling the rendered screen (Lookbk's CRT Terminal Hero). Choose it only when the screen is the page's hero effect, and cap DPR at 1–1.5 with pause-when-off-screen.

## Mobile / touch replacement

- Scanlines are sized in CSS pixels; at some zoom levels/DPRs fixed-px lines alias into moiré — test at 100% and 125% zoom. On small screens reduce scanline contrast toward the 0.18 end of the safe range and drop chromatic aberration entirely.
- The framed screen goes full-width (`max-width: 100%`); the frame and vignette stay — they are what makes it read as an object at small sizes.
- Poolsuite's lesson: on mobile a full retro *world* re-skins completely (theirs becomes a Nokia-style phone) rather than shrinking the desktop effect. For a single framed screen, the shrink-with-less-contrast route above is enough.
- There is no touch interaction to replace: content under the overlays must remain tappable and selectable — every overlay is `pointer-events: none`.

## Accessibility

- `prefers-reduced-motion: reduce` = **flicker, rolling band, cursor blink and any power-on animation OFF**; one static finished frame remains. This is mandatory, not optional — flashing content is a WCAG 2.3.1 issue, and every researched implementation kills the flicker entirely rather than softening it.
- Even for motion-ok users, the 3-flashes-per-second ceiling is absolute; the token cycle stays near one shallow dip per ~2 seconds.
- Text inside the screen is real HTML text — selectable, zoomable, screen-reader readable. Keep contrast at terminal levels (`#33ff33` on `#0a0a0a` measures ≈14:1); the dimmer P31 green system must still clear 4.5:1 for its text size.
- Do not put essential content *only* inside a CRT screen if the surrounding page has none — the treatment taxes reading; critical information also belongs in clean page text.

## Performance

- CSS tier is effectively **free**: two pseudo-element/overlay gradients plus one stepped opacity animation, no JS, no images. The compositor handles the opacity flicker.
- The two costs to avoid: animating the scanline gradient itself (full-screen repaint per frame) and `text-shadow` bloom over large text blocks (repaints on any change) — keep glowing text short.
- WebGL tier: one fullscreen shader pass per frame — fine on a desktop GPU, real battery/heat cost on mobile; cap DPR at 1–1.5 and pause when off-screen or the tab is hidden.

## Do / Don't

- ✅ Do frame the screen — bezel, rounded corners, inset glow, vignette — and keep the rest of the page clean.
- ✅ Do use the two-step phosphor bloom and one phosphor system (green P31 *or* amber P3) per screen.
- ✅ Do keep lines short (32–64 characters), monospace, and real HTML text.
- ✅ Do ship the reduced-motion static frame and test the flicker cycle against the 3/sec ceiling.
- ❌ Don't use the original 0.1s flicker — 10 flashes/second is a photosensitivity risk, full stop.
- ❌ Don't apply CRT to a whole site or over body copy; don't stack aberration + scanlines + glow on small text.
- ❌ Don't animate the scanline gradient's position, and don't render screen text into an image or canvas.
- ❌ Don't mix phosphor colours on one screen, and don't let a stray modern UI element sit inside a committed retro world.

## Combination notes

- Pairs well with: Split-Flap Display (same retro-hardware family — a departures board beside a terminal screen), Text Roll on Hover and Magnetic Button in the clean page *outside* the frame (modern page, retro object), Curved Wipe Transition in a retro brand colour for page changes.
- Clashes with: Liquid Metal (two competing "material" heroes — chrome vs phosphor), Holographic Card (rainbow foil and phosphor glow fight for the same iridescent attention), Scrolltelling or Image Sequence on Scroll in the same viewport (the screen should own its moment).
- Page budget: as a framed hero screen this can be the page's one hero effect; as a small section accent it counts as a supporting effect. Either way it never spreads beyond its frame.

## What changed from the original pack recipe

Researched corrections baked into this skill (full evidence in the pack's research file `17-crt-effect.md`): the flicker is **corrected hard — the original 0.1s loop (10 flashes/sec, a photosensitivity risk) is replaced by a ~4s stepped cycle, opacity 1 for ~90% of it with brief dips to 0.7–0.93, under a never-exceed-3-flashes/second rule**; chromatic aberration confirmed but scoped to headlines only at 1–2px (real RGB split needs WebGL); the vignette quantified (transparent to 58–60%, black 0.5–0.6 at edges, 20–28px corners). Added from research: the two-step phosphor bloom with measured green P31 (`#5cff9d`) and amber P3 (`#ffb84d`) values, the frame/bezel treatment, monospace typography limits (32–64 chars/line, real HTML text), the mobile moiré warning, and the mandatory reduced-motion rule (flicker/band/power-on off, static frame remains). Confirmed as-is: the scanline recipe (2px/2px at 0.25 sits inside the researched 0.18–0.32 safe alpha range), the 8s rolling band, and hero/section-only scope.
