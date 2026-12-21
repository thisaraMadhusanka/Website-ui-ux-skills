---
name: image-sequence-scroll
description: "Build an image sequence on scroll \u2014 a pinned canvas that scrubs through a numbered frame sequence (flipbook) as the user scrolls, for product rotation, opening, exploded-view and assembly reveals. Use for ONE hero product moment per page. WebP frames (never JPG), linear playhead with scrub 0.5, priority loading with a nearest-loaded-frame fallback instead of a progress bar, a separate portrait set on mobile, and a collapsed single-poster mode for reduced motion."
---

# Image Sequence on Scroll

Scrolling becomes the product demo: a canvas stays pinned for a long runway of scroll while the scroll position drives a playhead through 60–200 still frames — the product rotates, the case opens, the mechanism explodes and reassembles. Scroll up and it plays backwards, frame-perfect in both directions, which is exactly what video scrubbing cannot do.

This skill is one effect only. For a full page, combine it with at most 3–4 other effects from the pack, and this one is almost always the page's **one hero effect** — never put two sequences in one pinned section, and never share one pin across two sequence sections.

## When to use

- A hero product reveal where the object itself is the story: rotation, opening, exploded view, assembly, a state change (the AirPods Pro lightpass is the canonical case).
- A single centrepiece scrollytelling beat where frame-accurate reverse playback matters.
- Products with a render pipeline: frames can be exported from 3D/video at a known rate (≈6s at 24–25fps ≈ 144–150 frames).

## When NOT to use

- When a scrubbed video would honestly do — if you don't need reverse precision or frame stepping, video is a fraction of the bytes.
- On slow-connection or low-data audiences without the static fallback: a hero sequence is 2–15 MB by design.
- More than one sequence per pin, or several naive sequences per page (one research screenshot showed 1,609 requests / 55.8 MB).
- Anywhere the frame background cannot exactly match the section background — the canvas will show as a hard-edged rectangle.
- For reduced-motion users as a scroll experience at all: they get the poster mode (see Accessibility).

## Reference examples (researched 2026-12-10)

- **Apple AirPods Pro hero, reverse-engineered by CSS-Tricks** — the canonical case: **148 frames** (`frameCount = 148`), 500vh runway in the whole-page rebuild, canvas centred and capped at 100vw/100vh: https://css-tricks.com/lets-make-one-of-those-fancy-scrolling-animations-used-on-apple-product-pages/
- **GSAP imageSequence helper + official demo** — playhead `{frame: 0}` → `images.length - 1`, `ease: "none"`, cover-fit draw, redraw only when the frame changes; demo uses 120 of the Apple frames: https://gsap.com/docs/v3/HelperFunctions/helpers/imageSequence (demo: https://codepen.io/GreenSock/embed/preview/yLdVdGY)
- **Francesco Castronuovo — Webflow rebuild** — 147 frames from a ~6s clip at 24fps, section at exactly **300vh** with a sticky 100vh container, per-orientation fit overrides: https://francescocastronuovo.com/learn/lessons/apple-style-image-sequence-webflow/
- **FlowEdge AI — production React rebuild** — shipped **64 frames, 350vh, `scrub: 0.8`**, WebP q65 ≈ 44 KB/frame ≈ 2.77 MB total, with a measured payload table: https://www.flowedgeai.com/en/insights/apple-scroll-animation-engineering
- Supporting: Edok Studio (production budgets to 443–691 frames, coarse-to-fine loading, DPR cap) https://motion.edokstudio.com/guides/canvas-image-sequence-nextjs · Wensity (100–200 frames, WebP cut a 150-frame set from 5.3 MB JPEG to 1.8 MB) https://ui.wensity.com/blog/how-to-recreate-apples-scroll-driven-product-pages-in-react
- Caution: the live apple.com/airpods-pro page no longer uses canvas (it ships pinned video) — "Apple-style" names the technique's origin, not what apple.com runs today.

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Frame count | **~100–150 for a hero; 60 minimum, 200 maximum** before windowing | Corrected: the canonical AirPods sequence is **147–148 frames**, above the original recipe's 120 ceiling. Production outliers reach 443–691 frames at 17–26 MB — only with two-tier loading and memory windowing. |
| Format | **WebP (or AVIF), quality 60–70** | Corrected from JPG: WebP cut one measured 150-frame set from 5.3 MB to 1.8 MB. q<55 shows artefacts, q>75 balloons. Export at display size, never source size. |
| Runway | **300vh minimum; 300–400vh typical** | 300vh confirmed (Francesco, Wensity `travel = 3`); published range 300–500vh. If it feels rushed, **raise the runway before adding frames**. |
| Playhead ease | **`ease: "none"` — always** | Every serious implementation. Any ease on the playhead decouples frame from scrollbar and breaks the 1:1 flipbook feel. Easing lives only in smoothing and overlay copy. |
| Scrub smoothing | **`scrub: 0.5`** (production standard) | Corrected/added: `scrub: true` (GSAP's demo) is hard 1:1 and steppy on wheel notches; 0.5s catch-up is the de-facto production value (0.8 at FlowEdge). |
| Frame mapping | `frame = min(count − 1, floor(progress × count))`, redraw **only when the integer frame changes** | Or the tweened playhead + `Math.round`. Skip-the-draw is a named optimisation in every production source. |
| Canvas | Cover-fit `drawImage` maths, backing store = CSS size × DPR, **DPR capped at 2** | `contain` when the whole product must stay visible; per-orientation fit overrides (cover on landscape, contain on portrait) are a production pattern. |
| Loading | **Priority order: binary subdivision / coarse-to-fine** (every 16th frame → 8th → 4th → 2nd → all), concurrency ~6, `img.decode()` before a frame is drawable | A usable coarse animation exists within ~200ms–2s. Draw the **nearest loaded frame** when the requested one isn't in — the canvas never blanks. |
| Progress bar | **None** | Corrected: shipped builds do not show a percentage bar. Frame 1 renders immediately as the poster/LCP image. If an indicator is unavoidable, it sits over the poster, completes at "first frames ready", and never blocks scroll. |
| Text beats | **Hand-picked progress windows**, not 25/50/75 | Corrected: beats land where the visual changes state (case opens, rotation completes). A current example uses four beats at 10/35/60/85%. 25/50/75 is only a starter grid for three beats. Beats fade/translate in and out — never hard-cut. |
| Background | **Frame background colour === section CSS background, exactly** | The single most common visual failure. Render frames on a flat solid background; avoid alpha (weight multiplier; needs `clear: true` + `clearRect` per frame). |
| Type over the stage | One neutral sans, headline 600, body 400; display ~56–96px, line-height 1.05–1.07, tracking −0.005em to −0.03em; body 17–21px | Apple grammar: an eyebrow + a one-line claim per beat, centred or lower-third, `pointer-events: none` on the copy layer. The accent colour lives in links/CTAs, never inside the stage. |
| Weight budget | Total = frames × per-frame size — **budget it like a video file** | ~35–50 KB/frame at ~1024–1200px wide (WebP q65); 148 × 50 KB ≈ 7.4 MB. Assumes HTTP/2/3 multiplexing from a CDN. |

## Build recipe

GSAP pin form (use the sticky form — tall section + `position: sticky` inner stage — when the sequence stands alone with no shared overlay timeline). Frames are your own rendered/exported assets; the pattern below assumes `frames/frame-0001.webp …` exported at display size on a background that matches `--seq-bg`.

```html
<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/ScrollTrigger.min.js"></script>

<section class="seq" id="seq">
  <img class="seq-poster" src="frames/frame-0001.webp"
       alt="Product, fully assembled — rotating it reveals the mechanism inside.">
  <canvas class="seq-canvas" aria-hidden="true"></canvas>
  <div class="seq-copy" aria-hidden="true">
    <div class="seq-beat" data-from="0.02" data-to="0.30"><p class="seq-kicker">Rotate</p><h2>One piece of aluminium</h2></div>
    <div class="seq-beat" data-from="0.35" data-to="0.60"><p class="seq-kicker">Open</p><h2>The case splits on a hidden hinge</h2></div>
    <div class="seq-beat" data-from="0.65" data-to="0.95"><p class="seq-kicker">Inside</p><h2>Every layer, exposed</h2></div>
  </div>
  <p class="seq-sr">Scrolling rotates the product, opens the case and reveals the internal layers in sequence.</p>
</section>
```

```css
.seq { --seq-bg: #000; position: relative; height: 100svh; background: var(--seq-bg); overflow: hidden; }
.seq-poster { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; }
.seq-canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: none; }
.seq-on .seq-canvas { display: block; }
.seq-on .seq-poster { display: none; }
.seq-copy { position: absolute; inset: 0; display: none; pointer-events: none; }
.seq-on .seq-copy { display: block; }
.seq-beat { position: absolute; left: 0; right: 0; bottom: 12%; text-align: center; color: #f5f5f7; opacity: 0; }
.seq-beat h2 { font: 600 clamp(32px, 6vw, 72px)/1.06 "Inter", sans-serif; letter-spacing: -0.02em; margin: 8px 0 0; }
.seq-kicker { font: 500 14px/1 "Inter", sans-serif; letter-spacing: .14em; text-transform: uppercase; color: #86868b; margin: 0; }
.seq-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
```

```js
gsap.registerPlugin(ScrollTrigger);

// Reduced motion: this block never runs — poster + normal-height section remain.
const mm = gsap.matchMedia();
mm.add('(prefers-reduced-motion: no-preference)', () => {
  const section = document.querySelector('#seq');
  const canvas = section.querySelector('.seq-canvas');
  const ctx = canvas.getContext('2d');
  const beats = Array.from(section.querySelectorAll('.seq-beat'));
  const portrait = window.matchMedia('(orientation: portrait)').matches;
  const COUNT = portrait ? 74 : 148;                 // mobile set: see Mobile section
  const DIR = portrait ? 'frames-mobile' : 'frames';
  const url = (i) => `${DIR}/frame-${String(i + 1).padStart(4, '0')}.webp`;

  section.classList.add('seq-on');
  const images = new Array(COUNT);
  const loaded = new Set();
  const load = (i) => {
    if (i < 0 || i >= COUNT || images[i]) return;
    const img = new Image();
    img.src = url(i);
    images[i] = img;
    img.decode().then(() => loaded.add(i)).catch(() => loaded.add(i));
  };
  // Priority loading: coarse-to-fine (every 16th, 8th, 4th, 2nd, then the rest)
  [16, 8, 4, 2, 1].forEach((step) => { for (let i = 0; i < COUNT; i += step) load(i); });

  const nearest = (f) => { // closest loaded frame, prefer the one just behind
    if (loaded.has(f)) return f;
    for (let d = 1; d < COUNT; d++) {
      if (loaded.has(f - d)) return f - d;
      if (loaded.has(f + d)) return f + d;
    }
    return -1;
  };

  let lastDrawn = -1;
  const draw = (f) => {
    const n = nearest(f);
    if (n < 0 || n === lastDrawn) return;            // skip if frame unchanged
    lastDrawn = n;
    const img = images[n];
    const cw = canvas.width, ch = canvas.height;
    const scale = Math.max(cw / img.naturalWidth, ch / img.naturalHeight); // cover fit
    const w = img.naturalWidth * scale, h = img.naturalHeight * scale;
    ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
  };
  const fit = () => { // DPR-aware backing store, capped at 2; assigning size clears — redraw
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
    lastDrawn = -1;
    draw(Math.round(playhead.frame));
  };

  const playhead = { frame: 0 };
  const tween = gsap.to(playhead, {
    frame: COUNT - 1, ease: 'none',
    onUpdate: () => draw(Math.round(playhead.frame)),
    scrollTrigger: {
      trigger: section, start: 'top top', pin: true, scrub: 0.5,
      end: '+=300%',                                  // 300vh runway; raise before adding frames
      invalidateOnRefresh: true,
      onUpdate: (self) => {                           // hand-picked beat windows
        const p = self.progress;
        beats.forEach((b) => {
          const from = parseFloat(b.dataset.from), to = parseFloat(b.dataset.to);
          const edge = 0.05;
          let o = 0;
          if (p >= from && p <= to) o = Math.min(1, (p - from) / edge, (to - p) / edge);
          b.style.opacity = o.toFixed(2);
          b.style.transform = `translateY(${((1 - o) * 24).toFixed(1)}px)`;
        });
      }
    }
  });

  fit();
  window.addEventListener('resize', fit);
  return () => { window.removeEventListener('resize', fit); tween.scrollTrigger.kill(); tween.kill(); };
});
```

Notes on the recipe:

- **Sticky form:** for a standalone sequence, skip ScrollTrigger — a 300–400vh section with a `position: sticky; top: 0; height: 100svh` stage and progress = `−rect.top / (sectionHeight − innerHeight)` does the same job with no pin-spacer. Use the pin form when overlay copy or neighbouring scenes share the timeline.
- **Frame prep is half the build:** extract at 24–25fps from a ~6s clip, export WebP q60–70 at display size (desktop + separate portrait set), on a flat background equal to `--seq-bg`. Never sacrifice frame count for file size — halving 64 → 32 saves ~1.5 MB and is visibly choppy; compress harder instead.
- **Do not swap in a video.** Keyframe-based MP4/WebM scrubbing seeks from the nearest keyframe and stutters, worst in reverse. An all-intra re-encode (`ffmpeg -g 1`) makes it possible but much larger — last-resort prototype route only.
- **One sequence per pin**, each with its own canvas, frame set and ScrollTrigger. **Never hijack scroll** — read position, don't own it ("the scrollbar is the thumb"); sync any smooth-scroll library to ScrollTrigger's rAF and disable it for reduced-motion users.

## Mobile / touch replacement

- Touch is not the problem — the sequence is native-scroll driven, no hover or pointer handlers. **Bandwidth and memory are the problem**, and the remedies have a researched order:
  1. **Separate, smaller portrait frame set (9:16)** chosen once at mount via `matchMedia('(orientation: portrait)')` — cropping landscape frames for a phone throws away most of the picture. Resolution matched to the screen, DPR capped at 2.
  2. **Compress harder / shrink dimensions** (WebP q60–70) before touching frame count.
  3. **A modest frame cut** (e.g. every other frame, 148 → ~74) on top of the above.
  4. **Slow-connection fallback: a single static image** replaces the whole sequence — this is what Apple itself served on slow 3G.
  5. Scrubbed video is the *last* resort, not a peer option (see notes).
- Prefer the sticky form on mobile, or verify the GSAP pin on real devices; stage height in `100svh`, and redraw on resize (assigning canvas width/height clears it).
- Memory ceiling: frames far from the playhead may need releasing on very long sequences — production builds window HD frames in and out rather than holding 400+ decoded frames.

## Accessibility

- `prefers-reduced-motion: reduce` = **no pin, no sequence.** Gate setup in `gsap.matchMedia('(prefers-reduced-motion: no-preference)')` as the recipe does. The fallback: load **one poster frame only** (first frame, or the final frame as the still), **collapse the section to a single screen** (no 300–400vh of still image to scroll through), show all overlay copy as ordinary stacked static text, and disable smooth-scroll. Large scroll-coupled full-screen motion is precisely what the preference exists to opt out of (vestibular discomfort).
- The canvas is meaningless to assistive tech: `aria-hidden="true"` on the canvas plus a visually-hidden text equivalent of the sequence's message (the recipe's `.seq-sr`), or `role="img"` with an aria-label. Every beat's claim must also exist as readable copy in the fallback — no information may live only inside scroll-timed fades.
- The same collapsed poster layout serves no-JS and GSAP-CDN-failure cases: the section must be complete and honest before any script runs.

## Performance

- Why canvas: `drawImage()` is one paint operation — no layout, no flicker, GPU-composited. Swapping an `<img src>` per frame triggers decode + layout and flashes; video can't random-access frames in reverse.
- Decoded memory is the hidden cost: one 1200×750 frame ≈ 3.6 MB RAM, one 1920×1080 frame ≈ 8.3 MB. A few hundred frames can reach several hundred MB — hence mobile-sized sets, the DPR cap, and windowing on long sequences (`createImageBitmap` windows must `close()` bitmaps or a phone runs out of memory).
- Main-thread discipline: read scroll once per rAF; never read layout inside the draw loop — cache dimensions, update on resize only; skip the draw when the integer frame is unchanged; await `img.decode()` so decode cost never lands inside `drawImage`.
- Loading discipline: limited concurrency (~6), poster frame eager and treated as the LCP image, lazy-start sequences far down the page. Preloading must never block first paint or scroll.

## Do / Don't

- ✅ Do budget the sequence like a video file (frames × per-frame KB) and state the total before building.
- ✅ Do render frame 1 immediately, load coarse-to-fine, and draw the nearest loaded frame — no progress bar.
- ✅ Do match the frame background to the section background exactly, and pick beats where the visual changes state.
- ✅ Do raise the runway (300 → 400vh) before raising the frame count when it feels rushed.
- ❌ Don't use JPG frames, invented frame URLs, or 4K frames in a small canvas.
- ❌ Don't put an ease on the playhead, a percentage preload bar over the page, or interactive elements inside the pinned stage.
- ❌ Don't cut frames first on mobile, and don't present scrubbed video as an equal fallback.
- ❌ Don't claim "Apple uses this on apple.com today" — the technique is Apple-style; the live page has moved on.

## Combination notes

- Pairs well with: Scrolltelling *around* it (stepped sections before/after, with the sequence as the centrepiece — but never two scroll-owning stages back-to-back), Scroll Text Reveal as the claim that introduces it, Pinning (its own mechanic), Magnetic Button on the CTA after the stage releases.
- Clashes with: Horizontal Scroll or a second pinned effect adjacent to it (the reader feels trapped in scroll-jacking), Liquid Metal or any heavy WebGL in the same viewport (GPU + memory contention with hundreds of decoded frames), Image Trail (pointer noise over a scroll-owned stage).
- Page budget: this is the hero effect and the page's weight budget in one. Everything else on the page should be light.

## What changed from the original pack recipe

Researched corrections baked into this skill (full evidence in the pack's research file `08-image-sequence-scroll.md`): frame count corrected to **60–200 with ~100–150 typical** — the canonical AirPods sequence is 147–148 frames, above the original's 60–120 ceiling; format corrected from **JPG to WebP/AVIF q60–70** (5.3 MB → 1.8 MB on a measured 150-frame set); the 300vh pin confirmed only as a **floor** (300–500vh published; raise travel before adding frames); the fixed 25/50/75 text beats replaced with **hand-picked, content-led windows**; the preload progress bar **removed** — shipped builds render frame 1 immediately, load coarse-to-fine and draw the nearest loaded frame; scrub smoothing added (**`scrub: 0.5`**, playhead `ease: "none"`); the mobile remedy order corrected (portrait set + compression first, frame cut second, static image on slow connections, scrubbed video last); and the two additions the original omitted entirely — a **reduced-motion collapsed poster mode** and the **frame-background = page-background** rule. Confirmed as-is: canvas + rAF drawing, progress 0–1 → frame index mapping, and do-not-swap-for-video (strengthened, with the all-intra caveat).

## Variant — Scroll film, showroom grade (added 2026-12-13, pack #5)

For long cinematic films (a walk into a showroom, a product coming apart — 300 frames desktop / 150 phone) the base recipe needs a memory-and-loading discipline on top. Mechanisms distilled from public showcase playbooks (@genz.webdeveloper / alagappan567; source private, this is an original write-up):

- **Tiered frame sets, chosen by viewport shape.** Tall / small / full sets picked at mount and re-picked when the screen changes shape — not one set cropped three ways.
- **Coarse-to-fine with a stopping rule.** Load every 16th frame, then 8th, 4th, 2nd, all — 4 concurrent downloads. On data-saver or a slow connection, stop at every 4th permanently; the film still reads, at quarter resolution in time. If the film is far off screen, hold everything finer than every 8th.
- **Decoded-window cache.** Keep only ~20 decoded frames nearest the playhead, with frames *ahead in the direction of travel* counted as closer than frames behind. Evict decoded frames outside the window; decode missing ones off the main thread (`createImageBitmap`), ~3 at a time. Draw the nearest *decoded* frame — never wait for the exact one.
- **Drop when far.** When the stage is more than one screen away, release the decoded set and pause downloads; re-warm coarse-first on approach (start loading ~2.5 screens out for a hero film).
- **Mouse 1:1, touch smoothed.** With a wheel/trackpad the page already glides, so position = goal exactly. On touch, ease position toward goal each frame with a frame-rate-independent factor (`1 − e^(−13·dt)`), but jump outright if the gap exceeds a third of the film (anchor jumps, find-in-page).
- **Authored narrow-screen pan.** When a wide film must play on a portrait phone, don't crop blindly: author keyframes of (scroll progress → focus point in the frame) — whole subject → detail → along the parts → whole subject — blend focus with an S-curve between keyframes, and cap the effective width (≤ ~2.6 screen widths) so extremities aren't cut off. If the frame is shorter than the screen, extend its edge rows and darken toward the edges rather than letterboxing hard.
- **DPR cap tighter here:** ≤1.5 for film stages (the frames themselves are the detail; backing-store pixels past that buy nothing).
- Reduced motion, poster collapse and background-matching rules from the base skill apply unchanged. For labelled part separation on top of a film, see `exploded-view-scroll`; for the full-site workflow this sits inside, see `3d-product-site-playbook`.
