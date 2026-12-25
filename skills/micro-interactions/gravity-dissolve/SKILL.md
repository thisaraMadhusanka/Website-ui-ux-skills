---
name: gravity-dissolve
description: Build a delete/dismiss dissolve where a photo or card breaks into its own sampled pixels and falls away with accelerating gravity (900–1600ms, grain 3–5px, release sweep, particle cap ~8–15k on phone) while the layout slot collapses and an undo toast restores it. State commits immediately — the animation never delays delete or undo. Destructive actions only, always with undo; never on every delete in dense lists. Hero portrait atomising is grain-dissolve-reveal, input text evaporating is input-clear-dissolve.
---

# Gravity Dissolve — deletion that falls apart

The primary motion is an item disappearing. The **secondary craft detail is that it
breaks into its own pixels and falls**: each particle keeps the colour it had in the
photo, crumbles loose in a sweep, then accelerates downward under gravity. A fade says
"gone"; a gravity dissolve says "destroyed" — which is exactly the weight a destructive
action should feel like, and exactly why it must come with undo.

Component-level micro-interaction, routed by `micro-interactions`. One dissolve at a
time; reserve it for deletions that matter.

## When to use

- Deleting a photo, file, card, or draft where the item has visual identity worth
  dissolving (its own colours are the effect).
- Occasional, deliberate deletions — a gallery, a media library, a board.
- Always paired with an undo toast (5–10s) or a trash/archive destination.

## When NOT to use

- Dense lists with frequent deletes (inbox triage, log cleanup) — 1.2s of theatre per
  row becomes punishment. Plain collapse + undo there.
- Any delete without undo. Irreversible + spectacular is a dark pattern.
- Text-heavy DOM with no image: snapshot capture (html2canvas-type) is heavy and
  imperfect; a photo/card with a real `<img>` samples directly and cleanly.
- As a loading or entrance effect — that is `grain-dissolve-reveal` (hero, reforming).

## Reference examples

Charles Liu's reel internals are not claimed; mechanism rewritten from public
equivalents, synthesis values marked [S].

- Goodhandover text-dissolve particles — **opened**. Pixel sampling, release sweep,
  typed-array particle store, grain/perf limits; MIT, mechanism rewritten.
  https://goodhandover.co.uk/web-effects/text-dissolve-particles/
- Aghajari Thanos effect — **snippet-only**. Snapshot → every-Nth-pixel → gravity update
  loop.
- Google Thanos snap (2019 easter egg) — **snippet-only**. Layered canvas, staggered
  crumble across the element.
- Promter particle prompt — **snippet-only, values [S] only**. Tile 4–8px, gravity
  tokens; a prompt site, not evidence.

## Design tokens

| Token | Value |
|---|---|
| Duration | 900–1600ms delete tier (hero dust 1.2–2.2s is the other skill) |
| Grain | 3–5px photo; 2px fine on desktop; raise grain to cap particles |
| Particle cap | ~8–15k phone, ~30k desktop [S] |
| Gravity | ~900–1400 px/s², scaled to element size |
| Initial velocity | 20–120 px/s outward/random, drag ~0.97/frame |
| Release sweep | per-particle release time by position/noise, spread ~40% of duration |
| Fade | shrink + fade over last 40% of each particle's life |
| Slot collapse | neighbours FLIP up after ~150ms, or immediately under reduced motion |

## Build recipe

Sample the image into a canvas overlay exactly covering the element, hide the original,
integrate particles with real gravity (`vy += g·dt` — the accelerating fall is the
signature), collapse the slot, show undo. Data deletion commits immediately; undo
restores data and element, optionally reforming particles in reverse.

```html
<figure class="photo" id="photo">
  <img src="https://picsum.photos/seed/dissolve/480/320" alt="Harbour at dusk" crossorigin="anonymous">
  <button id="del">Delete photo</button>
</figure>
<div class="toast" id="toast" hidden>Photo deleted <button id="undo">Undo</button></div>
<style>
  .photo{position:relative;width:480px;max-width:90vw}
  .photo img{width:100%;display:block;border-radius:16px}
  .photo canvas{position:absolute;inset:0;pointer-events:none}
  .toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);
    background:#111;color:#fff;padding:12px 16px;border-radius:12px}
</style>
<script>
  const fig = document.getElementById('photo'), img = fig.querySelector('img');
  const toast = document.getElementById('toast');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.getElementById('del').addEventListener('click', ()=>{
    // commit deletion to state/API NOW; animation is presentation only
    toast.hidden = false;
    if (reduced){ fig.style.transition='opacity .2s'; fig.style.opacity='0';
      setTimeout(()=>fig.remove(), 220); return; }
    const w = img.clientWidth, h = img.clientHeight;
    const src = document.createElement('canvas'); src.width = w; src.height = h;
    const sctx = src.getContext('2d'); sctx.drawImage(img, 0, 0, w, h);
    let data; try { data = sctx.getImageData(0, 0, w, h).data; }
    catch { fig.remove(); return; }              // tainted canvas: plain delete
    const grain = Math.max(3, Math.ceil(Math.sqrt(w * h / 12000)));
    const P = [];
    for (let y = 0; y < h; y += grain) for (let x = 0; x < w; x += grain){
      const i = (y * w + x) * 4; if (data[i + 3] < 10) continue;
      P.push({ x, y, r: data[i], g: data[i+1], b: data[i+2],
        vx: (Math.random() - .5) * 60, vy: -Math.random() * 40,
        rel: (x / w) * 450 + Math.random() * 200, life: 900 + Math.random() * 500 });
    }
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h + 160; cv.setAttribute('aria-hidden', 'true');
    fig.appendChild(cv); img.style.visibility = 'hidden';
    document.getElementById('del').remove();
    const ctx = cv.getContext('2d'), t0 = performance.now(); let last = t0;
    (function frame(now){
      const dt = Math.min(32, now - last) / 1000; last = now;
      ctx.clearRect(0, 0, cv.width, cv.height); let alive = false;
      for (const p of P){
        const age = now - t0 - p.rel; if (age < 0){ alive = true;
          ctx.fillStyle = `rgb(${p.r},${p.g},${p.b})`; ctx.fillRect(p.x, p.y, grain, grain); continue; }
        if (age > p.life) continue; alive = true;
        p.vy += 1150 * dt; p.vx *= 0.97;
        p.x += p.vx * dt; p.y += p.vy * dt;
        const fade = 1 - Math.max(0, (age / p.life - .6) / .4);
        ctx.globalAlpha = fade;
        ctx.fillStyle = `rgb(${p.r},${p.g},${p.b})`;
        ctx.fillRect(p.x, p.y, grain, grain);
      }
      ctx.globalAlpha = 1;
      if (alive) requestAnimationFrame(frame); else fig.remove();
    })(t0);
  });
  document.getElementById('undo').addEventListener('click', ()=>location.reload());
  // real undo: restore data + element from state, never reload
</script>
```

Notes: canvas is taller than the element so particles can fall past the slot; keep the
slot's height until particles mostly clear, then collapse with a FLIP so neighbours
glide up instead of snapping. Cross-origin images need CORS or sampling throws — the
recipe falls back to a plain delete, which must always work.

## Mobile / touch

Same effect, grain raised by the particle cap (recipe computes it). Delete still needs
a deliberate tap target and the undo toast must be reachable one-handed, above the
bottom safe area. Never trigger dissolve from a swipe alone without the undo toast.

## Accessibility

- Deletion is announced ("Photo deleted, undo available") via the toast's live region;
  canvas is `aria-hidden`, particles are pure decoration.
- Focus moves to the undo button or the next item — never lost to `<body>`.
- `prefers-reduced-motion`: plain 200ms fade/collapse, no particles (recipe does this).
  The information — deleted, undo offered — is identical.
- Undo window 5–10s minimum, longer if the toast can be missed; keyboard shortcut
  (Ctrl/Cmd+Z) where the app supports it.

## Performance

Typed arrays or flat objects, one canvas, `fillRect` per particle — 12k particles is
comfortable; 50k is not on phones. Cap by grain, not by hoping. Stop the rAF loop when
all particles die; remove the canvas and element from the DOM. One dissolve at a time —
queue or plain-delete extras.

## Do / Don't

- Do commit state immediately; undo restores state, not pixels.
- Do keep each particle's own colour — grey dust reads as a generic effect, own-colour
  reads as *this* photo being destroyed.
- Don't delay the delete, the collapse, or navigation for the animation.
- Don't use it where deletes are routine, or without undo, ever.
- Don't sample at 1px grain for "quality" — nobody sees it, every phone feels it.

## Combination notes

Slot collapse is `15-flip-animation`; the undo toast is `toast`; swipe-to-delete entry
is `swipe-actions` (swipe reveals, tap deletes, dissolve confirms). Router boundaries:
hero portrait atomise/reform = `grain-dissolve-reveal`; words evaporating in an input =
`input-clear-dissolve`; celebration burst = `confetti-burst`; shard physics =
`voronoi-shatter`.

## What changed from the reel claim

Reel showed the crumble-and-fall only. Added from research: own-colour sampling, grain/
particle caps, gravity token, release sweep, immediate state commit, mandatory undo,
CORS fallback, focus management, reduced-motion plain delete.
