---
name: elastic-overscroll
description: "Build elastic overscroll for a custom drag surface or app panel \u2014 content pulled past its end against growing rubber-band resistance (Apple c about 0.55, or capped 64\u2013110px stretch), then a critically damped velocity-aware spring back over 0.3\u20130.4s, paired with overscroll-behavior contain. Custom drag surfaces and app-shell panels only, never hand-rolled over native page scroll. Reduced motion is a hard stop with zero stretch, and overscroll never gates an action."
---

# Elastic Overscroll

The craft detail is that the boundary is **felt**: content pulled past the end of a list resists more the further you pull, saturating asymptotically, then springs back on release. End-of-list is communicated physically — no "you've reached the end" label needed, and no dead hard stop.

Scope guardrail, frontmatter-level: **custom drag surfaces and app panels only.** Native scrollers already rubber-band on iOS and macOS trackpads; hand-rolling overscroll over native page scroll fights the platform and produces double bounce, broken momentum, and scroll chaining. This skill is for surfaces where you own the gesture — carousels, sheets, swipe rows, canvas lists, inner app panels.

This is one micro-interaction only, routed by the `micro-interactions` layer — many per page are fine, one craft detail per component. It supplies the damping maths `swipe-actions` borrows.

## When to use

- Custom drag surfaces — carousels, bottom sheets, swipe rows, drag lists — where the gesture is yours and the end needs to feel like an end.
- Inner app-shell panels that must also stop scroll chaining and pull-to-refresh (`overscroll-behavior: contain`), where you supply the boundary feel yourself.
- Short lists where the stretch/spread variant (gaps opening between items) is deliberate brand garnish, capped at ~30 items.

## When NOT to use

- Over native page scroll. If the platform already bounces, let it — pick native plus `contain`, never native plus custom.
- As pull-to-refresh. That is the neighbouring pattern (threshold + spinner + action); overscroll alone triggers nothing and must never secretly fire a refresh or load.
- While infinite-scroll content is loading — if a skeleton is the end state, overscroll must not fire against it.
- Wheel/trackpad hijacking. At most a brief damped stretch that yields after ~140ms idle, and never block page scroll.
- As the only end signal. Overscroll is a hint; the content itself (last item, end cap, fade) still communicates the boundary, and it never gates an action.

## Reference examples (researched 2026-12-14)

Honesty note — Shiv's internals are not observable and are never claimed; parameters come from the equivalents below, all read at snippet/search-extract level.

- **GuiBai — Apple scroll physics** (snippet): four layers (1:1 tracking, overscroll resistance, spring rebound, momentum); rubber-band formula `offset = limit + (overshoot·d·c)/(d + c·|overshoot|)`, c≈0.55, d = container dimension; critically damped spring response 0.3–0.4s; no transition during drag, spring only after release. https://guibai.dev/a/7706952180382285862/en/
- **Animacious — Elastic Overscroll** (snippet): web implementation, max stretch default 110px, resistance `MAX·(1−1/(a/(MAX·1.6)+1))`, pieces spread with weighted gaps, spring back outElastic(1,.55), wheel overscroll springs back after 140ms idle. https://animacious.com/elastic-overscroll
- **Vitrine — Rubber-Band Overscroll** (snippet): Motion `dragElastic 0.2`, bounceStiffness 400 / bounceDamping 40, reduced motion → dragElastic 0, touch-action cross-axis. https://vitrine-three-pearl.vercel.app/design/rubber-band
- **overscroll-behavior** (snippet): `contain` stops chaining + pull-to-refresh but keeps local bounce/glow; `none` also kills bounce; Safari 16+ partial. https://css.dev/properties/overscroll-behavior

## Design tokens

| Token | Value |
|---|---|
| Resistance | Apple c≈0.55 formula, or capped MAX 64–110px list / dragElastic 0.15–0.25 drag surfaces |
| Feel | first px nearly 1:1, asymptote never reached |
| Spring back | critically damped 0.3–0.4s, stiffness ~300–400, damping ~35–40, velocity-aware |
| Playful variant | one small overshoot only, never elastic wobble on serious surfaces |
| Container | `overscroll-behavior: contain`, `touch-action` preserves cross-axis native scroll |
| During drag | direct mapping, zero transition or lag; transform on one wrapper |
| Reduced motion | hard stop, zero stretch (dragElastic 0) |

## Build recipe

Complete working example — a custom drag list panel. Inside the bounds it tracks 1:1; past either end the Apple rubber-band formula resists; release springs back with the flick's velocity carried in.

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Elastic Overscroll</title>
<style>
  * { box-sizing: border-box; }
  body { font-family: system-ui, sans-serif; margin: 0; padding: 32px 20px; color: #16181d;
         background: #f4f5f8; }
  .panel {
    max-width: 380px; height: 420px; margin: 0 auto; overflow: hidden;
    background: #fff; border: 1px solid #e3e5ea; border-radius: 16px;
    overscroll-behavior: contain; touch-action: pan-x; cursor: grab;
  }
  .panel:active { cursor: grabbing; }
  .content { will-change: transform; }
  .row { padding: 16px 20px; border-bottom: 1px solid #eef0f3; user-select: none; }
  .row:last-child { border-bottom: 0; }
  .end { padding: 16px 20px; color: #8a8f9c; font-size: 13px; text-align: center; }
</style>
</head>
<body>
<div class="panel" id="panel" aria-label="Messages list">
  <div class="content" id="content"></div>
</div>
<script>
  const panel = document.getElementById('panel');
  const content = document.getElementById('content');
  content.innerHTML =
    Array.from({ length: 14 }, (_, i) => `<div class="row">Message ${i + 1}</div>`).join('') +
    '<div class="end">End of list</div>';

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const C = 0.55; // Apple rubber-band constant
  let offset = 0;          // rendered translateY, <= 0
  let startY = 0, startOffset = 0, dragging = false;
  let lastY = 0, lastT = 0, velocity = 0;
  let raf = null;

  const minOffset = () => Math.min(0, panel.clientHeight - content.scrollHeight);
  // Past a limit, extra travel is resisted toward an asymptote.
  function rubberBand(overshoot, dimension) {
    return (overshoot * dimension * C) / (dimension + C * Math.abs(overshoot));
  }
  function clampWithResistance(raw) {
    const min = minOffset(), d = panel.clientHeight;
    if (reduced.matches) return Math.max(min, Math.min(0, raw));
    if (raw > 0) return rubberBand(raw, d);
    if (raw < min) return min - rubberBand(min - raw, d);
    return raw;
  }
  function render() { content.style.transform = `translateY(${offset}px)`; }

  function springBack(initialVelocity) {
    cancelAnimationFrame(raf);
    const min = minOffset();
    const target = Math.max(min, Math.min(0, offset));
    if (reduced.matches || offset === target) { offset = target; render(); return; }
    let v = initialVelocity;           // px per second, carried from the flick
    let last = performance.now();
    const stiffness = 340, damping = 37; // critically damped, ~0.35s settle
    function frame(now) {
      const dt = Math.min(0.032, (now - last) / 1000); last = now;
      const force = -stiffness * (offset - target) - damping * v;
      v += force * dt;
      offset += v * dt;
      render();
      if (Math.abs(offset - target) > 0.1 || Math.abs(v) > 5) raf = requestAnimationFrame(frame);
      else { offset = target; render(); }
    }
    raf = requestAnimationFrame(frame);
  }

  panel.addEventListener('pointerdown', e => {
    dragging = true;
    cancelAnimationFrame(raf);
    panel.setPointerCapture(e.pointerId);
    startY = lastY = e.clientY; startOffset = offset;
    lastT = performance.now(); velocity = 0;
  });
  panel.addEventListener('pointermove', e => {
    if (!dragging) return;
    const now = performance.now();
    const dt = (now - lastT) / 1000;
    if (dt > 0) velocity = (e.clientY - lastY) / dt;
    lastY = e.clientY; lastT = now;
    offset = clampWithResistance(startOffset + (e.clientY - startY));
    render(); // direct mapping — no transition during drag
  });
  function release() {
    if (!dragging) return;
    dragging = false;
    springBack(velocity);
  }
  panel.addEventListener('pointerup', release);
  panel.addEventListener('pointercancel', release);
  render();
</script>
</body>
</html>
```

Notes:

- **No transition during drag, spring only after release.** The resistance formula is the feel; smoothing the drag itself adds lag and kills direct manipulation.
- **Velocity carries into the spring** — a flick into the end bounces back with energy instead of stopping dead. Track pointer velocity and seed the spring with it.
- Pair resistance with a subtle end affordance (end cap or fade) so the boundary reads even without motion.
- Spread variant — gaps between items open with weighted distribution instead of translating the wrapper. Transforming every child caps it at ~30 items; beyond that, translate the wrapper.

## Mobile / touch

Primary habitat. Pointer Events with `setPointerCapture`; axis-lock after ~8–10px so cross-axis native scroll survives (`touch-action` set accordingly — the recipe claims vertical drag and leaves horizontal panning native). Never `preventDefault` native vertical scroll in a page-level list; restrict custom overscroll to app-shell panels and carousels. Test iOS Safari specifically — native bounce plus custom is the double-bounce failure; pick one, usually native plus `contain`.

## Accessibility

- Reduced motion — no stretch, no bounce, hard stop at the boundary (dragElastic 0). Large stretch plus elastic wobble is exactly the motion class reduced-motion users opt out of.
- Keyboard scrolling to the end just stops; the last item stays fully reachable and focus is never trapped by the transform wrapper.
- Overscroll is a hint, never the only end signal and never a gate on an action. Anything reachable by pulling must be reachable without pulling.

## Performance

Transform on one wrapper, rAF-throttled pointermove, spring via rAF or WAAPI — cheap. The spread variant transforms every child, so cap list length or fall back to wrapper translate.

## Do / Don't

- Do saturate resistance asymptotically; don't use linear damping that suddenly hits a wall.
- Do carry flick velocity into the rebound.
- Do pair with `overscroll-behavior: contain` on app panels to stop chaining and refresh.
- Don't hand-roll this over native page scroll — double bounce is the tell.
- Don't trigger refresh, load-more, or any action from overscroll alone.
- Don't wobble elastically on serious surfaces; critically damped is the default.

## Combination notes

Micro layer, routed by `micro-interactions` — many per page fine, one craft detail per component; this skill owns list/carousel/sheet boundaries. Its damping maths is borrowed by `swipe-actions` (overshoot past reveal width) and the wrong-direction friction in `toast` swipe is the same family at single-component scale. Router disambiguation — *pull triggers refresh = pull-to-refresh (not this); boundary just feels elastic = elastic-overscroll.*

## What changed from the reel claim

Shiv's reel shows a dead hard stop (WITHOUT) vs resistance at the list end (WITH); his implementation is not observable and is not claimed. The scoping is the main addition beyond the demo — on the open web the native platform often already provides this feel, so the skill is deliberately restricted to custom drag surfaces and app panels where you own the gesture, with the native-vs-custom decision stated up front.
