---
name: gooey-plus-reveal
description: "Build a gooey plus reveal \u2014 a plus/FAB button expands into 3\u20136 speed-dial actions that ooze out of the trigger through a liquid neck (SVG goo filter, feGaussianBlur + feColorMatrix alpha threshold 18\u22127 / 19\u22129) that stretches, thins and pinches off, instead of icons merely fading in. Use for one primary-create affordance per screen, split-layer architecture (filtered blobs + unfiltered buttons/labels/focus), stagger 50\u201380ms, overshoot easing, plus rotates 45\u00b0 to X. Never more than 6 actions (use a menu), never text/icons inside the filtered layer, never display:none the defs SVG, and reduced motion removes goo and travel entirely \u2014 actions fade in place."
---

# Gooey Plus Reveal

The primary motion is a plus button expanding to reveal action icons — a plain speed dial, which any AI build produces with fade/slide. The secondary craft detail it skips: **the icons ooze out of the button**. A liquid neck stretches between trigger and each emerging icon, thins, and pinches off with a snap; closing sucks them back in. The neck is not keyframed — it emerges from an SVG goo filter (blur + alpha threshold) applied to the container, so its snap timing is real (if cartoon) physics: distance × speed × blur radius.

This is a micro-interaction with a strict budget: one dial per screen, as the primary-create affordance. The component gets this one craft detail and no other. Route page-level decisions through the `micro-interactions` router skill.

## When to use

- One primary-create FAB per screen expanding to 3–6 related actions (compose, upload, new page…).
- Creative/consumer/social products where playful liquid motion is on-brand.
- Vertical stack (bottom-right FAB), horizontal row, or radial fan where space allows.

## When NOT to use

- More than 6 actions — MUI/Material guidance: use a menu instead (that is `dropdown-morph` territory).
- Dense enterprise UI, where the honest form is the same speed dial without goo.
- Essential or destructive actions hidden icon-only inside the dial without labels — liquid motion + icon-only is the least legible combination.
- Anywhere the no-goo fallback would be broken: design the clean speed dial first, goo is an enhancement (Safari can drop the filter — see Performance).

## Reference examples (researched 2026-12-12)

Honesty note: Charles Liu's reel demo is not linked, so his internals were not observable; parameters come from the canonical public lineage below.

Opened in full:
- **CSS-Tricks — The Gooey Effect** (Lucas Bebber) — stdDeviation 10, alpha row 18−7, "fancy goo" 19−9 + feComposite atop, transparent-background requirement: https://css-tricks.com/gooey-effect/?ref=sidebar
- **Codrops — Creative Gooey Effects** — the worked example is literally this effect: plus toggle + 3 icon items, filter 19−9 on the container; warns the filter is resource-intensive on large areas: https://tympanus.net/codrops/2015/03/10/creative-gooey-effects/
- **Enrichr — Gooey Effect With an SVG Filter, Explained** — stdDeviation 10 (try 6–15), multiplier 20, threshold −8; two-layer split for sharp icons; per-frame re-filter cost: https://enrichr.dev/blog/gooey-effect-svg-filter.html
- **MUI Speed Dial** — pattern + accessibility contract: 3–6 actions, aria-haspopup/expanded/controls, menu roles, Escape returns focus: https://v5.mui.com/material-ui/react-speed-dial/

Snippet-only (search extract, page not opened):
- **Bebber gooey menu v2** (CodePen) — 80px balls, open-distance 105px, trigger scale 1.1 → 0.8 on open, `cubic-bezier(0.175,0.885,0.32,1.275)` 400ms: http://codepen.io/lbebber/pen/RNgBPP
- **Gooey radial pen** — 90px circles, radius 120px ("smaller = sticky"), stagger 80ms, icons in a separate unfiltered layer fading in +100ms after their blob: https://codepen.io/kokuou/embed/preview/xbvMeJ?default-tabs=css%2Cresult&
- **WebKit bug 322588** — Safari silently drops `filter:url()` on compositor-owned elements: https://bugs.webkit.org/show_bug.cgi?id=322588
- **Mozilla bug 2007256** — Firefox ignores the filter if the defs `<svg>` is `display:none`: https://bugzilla.mozilla.org/show_bug.cgi?id=2007256

## Design tokens

| Token | Value |
|---|---|
| Actions | 3–6 (else a menu) |
| Sizes | trigger 56px FAB (80px in demos); actions 44–56px, hit area ≥ 44px |
| Blur `stdDeviation` | 10 @ 80px balls; scale ≈ diameter/8 → 6–7 @ 56px; range 6–15 |
| Alpha row | 18−7 basic / 19−9 menu-with-atop / 20−8; threshold ≈ 0.39–0.47 |
| Filter region | x/y −35%…−50%, w/h 170–200%; container bleed ≥ 2× stdDeviation or blur clips (the #1 visual bug) |
| Container background | **transparent — required**; solid fills only inside the filtered layer |
| Defs SVG | `width=0 height=0 position:absolute`, never `display:none`; `color-interpolation-filters="sRGB"` |
| Final spacing | rim-to-rim daylight ≥ ~1.5–2× stdDeviation, or blobs stay permanently sticky |
| Item timing | 200–300ms, overshoot `cubic-bezier(0.175,0.885,0.32,1.275)` |
| Stagger | 50–80ms/item opening (goo needs it — simultaneous emergence is one merged mass), reverse on close |
| Trigger | shrinks as it gives up mass (Bebber 1.1 → 0.8; recipe 1 → 0.92), plus glyph rotates 45° to X over 200ms, accessible name swaps Create ↔ Close |
| Icon fade | +100ms after its blob (split layer) |
| Close | ~200ms ease-in suction; outside tap / Escape / choosing an action closes |
| Reduced motion | no filter, no travel, no rotation — actions fade in place |

Blur and threshold are a coupled pair: retune both when button size changes. Thresholding shrinks shapes slightly (rim alpha below ~0.4 is cut) — budget +2–4px on blobs or accept it. All blobs one colour reads best; different colours muddy the neck.

## Build recipe

Split-layer architecture (the robust default): a filtered blob layer (`aria-hidden`) mirrors an unfiltered layer holding the real buttons, icons, label chips and focus rings — text/icons never pass through the filter, so no stroke erosion. Vertical stack, 56px trigger, 48px actions, stdDeviation 7.

```html
<!-- Goo filter defs: zero-size, NEVER display:none -->
<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
  <defs>
    <filter id="goo" x="-50%" y="-50%" width="200%" height="200%"
            color-interpolation-filters="sRGB">
      <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="blur"/>
      <feColorMatrix in="blur" mode="matrix"
        values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 19 -9"/>
    </filter>
  </defs>
</svg>

<div class="gooey-dial" id="dial">
  <!-- filtered blob layer (decorative) -->
  <div class="blob-layer" aria-hidden="true">
    <span class="blob blob-trigger"></span>
    <span class="blob" style="--i:0"></span>
    <span class="blob" style="--i:1"></span>
    <span class="blob" style="--i:2"></span>
  </div>
  <!-- unfiltered interactive layer -->
  <div class="action-layer" role="menu" aria-orientation="vertical" id="dialMenu">
    <button class="action" role="menuitem" style="--i:0" tabindex="-1">
      <span class="chip">New page</span><span class="glyph">▢</span>
    </button>
    <button class="action" role="menuitem" style="--i:1" tabindex="-1">
      <span class="chip">Upload file</span><span class="glyph">⬆</span>
    </button>
    <button class="action" role="menuitem" style="--i:2" tabindex="-1">
      <span class="chip">Add link</span><span class="glyph">🔗</span>
    </button>
  </div>
  <button class="trigger" id="dialTrigger" aria-haspopup="menu"
          aria-expanded="false" aria-controls="dialMenu" aria-label="Create">
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
      <path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.4"
            stroke-linecap="round" fill="none"/>
    </svg>
  </button>
</div>

<style>
  .gooey-dial{
    position:fixed; right:calc(20px + env(safe-area-inset-right));
    bottom:calc(20px + env(safe-area-inset-bottom));
    width:56px; height:56px; --step:66px; /* centre spacing: rim gap ≈14px = 2×stdDev */
  }
  .blob-layer{
    position:absolute; inset:-24px; /* bleed ≥2×stdDeviation */
    filter:url(#goo); background:transparent; /* transparent REQUIRED */
    pointer-events:none;
  }
  .blob{
    position:absolute; left:50%; top:50%; border-radius:50%;
    background:#111; /* solid fill only */
    width:48px; height:48px; margin:-24px;
    transform: translateY(0) scale(.5);
    transition: transform 280ms cubic-bezier(.175,.885,.32,1.275);
    transition-delay: calc((2 - var(--i)) * 60ms); /* reverse stagger closing */
  }
  .blob-trigger{ width:56px; height:56px; margin:-28px; transform:scale(1); }
  .gooey-dial.open .blob:not(.blob-trigger){
    transform: translateY(calc(var(--step) * (var(--i) + 1) * -1)) scale(1);
    transition-delay: calc(var(--i) * 60ms);       /* 60ms stagger opening */
  }
  .gooey-dial.open .blob-trigger{ transform:scale(.92); }
  .action-layer{ position:absolute; inset:0; }
  .action{
    position:absolute; left:50%; top:50%; width:48px; height:48px; margin:-24px;
    border:0; border-radius:50%; background:transparent; color:#fff;
    display:grid; place-items:center; cursor:pointer;
    transform: translateY(0) scale(.5); opacity:0;
    pointer-events:none; visibility:hidden;
    transition: transform 280ms cubic-bezier(.175,.885,.32,1.275),
                opacity 160ms ease 100ms, visibility 0s 300ms;
    transition-delay: calc((2 - var(--i)) * 60ms), calc(var(--i) * 60ms + 100ms), 300ms;
  }
  .gooey-dial.open .action{
    transform: translateY(calc(var(--step) * (var(--i) + 1) * -1)) scale(1);
    opacity:1; pointer-events:auto; visibility:visible;
    transition-delay: calc(var(--i) * 60ms), calc(var(--i) * 60ms + 100ms), 0s;
  }
  .action .chip{
    position:absolute; right:calc(100% + 10px); white-space:nowrap;
    background:#111; color:#fff; font:500 .8rem system-ui,sans-serif;
    padding:.35em .7em; border-radius:999px;
  }
  .action:focus-visible{ outline:3px solid #3a86ff; outline-offset:3px; }
  .trigger{
    position:absolute; inset:0; border:0; border-radius:50%;
    background:transparent; color:#fff; display:grid; place-items:center;
    cursor:pointer;
  }
  .trigger svg{ transition: transform 200ms ease; }
  .gooey-dial.open .trigger svg{ transform: rotate(45deg); } /* plus → X */
  .trigger:focus-visible{ outline:3px solid #3a86ff; outline-offset:3px; }

  @media (prefers-reduced-motion: reduce){
    .blob-layer{ filter:none; }                 /* no goo */
    .blob, .action, .trigger svg{ transition: opacity 150ms ease; }
    .gooey-dial.open .trigger svg{ transform:none; }
    .action{ transform: translateY(calc(var(--step) * (var(--i) + 1) * -1)); }
    .gooey-dial:not(.open) .action{ opacity:0; }
    .blob:not(.blob-trigger){
      transform: translateY(calc(var(--step) * (var(--i) + 1) * -1)) scale(1);
    }
    .gooey-dial:not(.open) .blob:not(.blob-trigger){ opacity:0; }
  }
</style>

<script>
  const dial = document.getElementById('dial');
  const trigger = document.getElementById('dialTrigger');
  const actions = [...dial.querySelectorAll('.action')];
  let open = false;

  function setOpen(next, focusFirst){
    open = next;
    dial.classList.toggle('open', open);
    trigger.setAttribute('aria-expanded', String(open));
    trigger.setAttribute('aria-label', open ? 'Close' : 'Create');
    actions.forEach(a => { a.tabIndex = -1; });   // roving tabindex
    if (open && focusFirst) { actions[0].tabIndex = 0; actions[0].focus(); }
  }

  trigger.addEventListener('click', () => setOpen(!open, false));
  trigger.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp') { e.preventDefault(); setOpen(true, true); }
  });
  dial.addEventListener('keydown', e => {
    const i = actions.indexOf(document.activeElement);
    if (e.key === 'Escape' && open) { setOpen(false); trigger.focus(); }
    if (i < 0) return;
    let next = null;
    if (e.key === 'ArrowUp')   next = Math.min(i + 1, actions.length - 1);
    if (e.key === 'ArrowDown') next = Math.max(i - 1, 0);
    if (e.key === 'Home') next = 0;
    if (e.key === 'End')  next = actions.length - 1;
    if (e.key === 'Tab')  setOpen(false);
    if (next !== null) {
      e.preventDefault();
      actions.forEach(a => { a.tabIndex = -1; });
      actions[next].tabIndex = 0;
      actions[next].focus();
    }
  });
  document.addEventListener('pointerdown', e => {
    if (open && !dial.contains(e.target)) setOpen(false);
  });
  actions.forEach(a => a.addEventListener('click', () => {
    setOpen(false); trigger.focus();   // run the real action here
  }));
</script>
```

Single-layer alternative: one filtered layer + `feComposite operator="atop"` restores sharp icons (Codrops). Split layer is preferred — focus rings and label chips must live outside the filter anyway.

## Mobile / touch

Tap toggles (no hover-open). Trigger 56px, actions 48px with ≥44px hit areas in the unfiltered layer. Label chips stay visible while open on touch (persistent, per MUI) — no long-press tooltips. Safe-area insets applied in the recipe; check the fan doesn't run off the top of short viewports and flip direction near edges. Filtered area is one small dial, so mobile cost is viable — test on a low-end Android.

## Accessibility

Menu-button pattern (MUI contract):
- Trigger is a real `<button>` with an accessible name, `aria-haspopup="menu"`, `aria-expanded` synced on every toggle, `aria-controls` to the menu; name swaps Create ↔ Close with state.
- Actions container `role="menu"` + `aria-orientation`; each action a real button with `role="menuitem"` and its own name (visible chip text).
- Keyboard: Enter/Space toggle, arrows move (direction follows layout), Home/End first/last, **Escape closes and returns focus to the trigger**, Tab closes and moves on. One tab stop via roving tabindex — or use a plain disclosure pattern with all actions tabbable; don't mix half of each.
- Closed actions unreachable: `tabindex="-1"` + `pointer-events:none` + `visibility:hidden` (invisible-but-focusable is the classic speed-dial bug).
- Focus ring renders in the unfiltered layer — a ring inside the goo gets thresholded away.
- Blob layer `aria-hidden="true"`; defs SVG `focusable="false"`.
- `prefers-reduced-motion`: no filter, no travel, no rotation; actions fade in place, plus/X swaps instantly. The menu still fully works.

## Performance

Cost = filtered region area × frames in motion; the container re-filters every frame a child moves. Keep the container tight around the dial (never full-screen goo — that is canvas/WebGL territory), stdDeviation as low as the look allows (6–7 at 56px, not the 10 copied from 80px demos). Optionally apply the filter only while open/animating, toggling at animation boundaries to avoid pops. One `<filter>` definition per document.

Safari honesty: `filter:url()` on HTML elements has historically been flaky in Safari, and it is silently dropped on compositor-owned elements (WebKit 322588). The mitigation is architectural: if the filter drops, the split-layer build degrades to a clean speed dial with solid blobs — never to broken or invisible actions. Test on real iOS Safari; if goo is brand-critical cross-browser, the fallback is inline-SVG shapes or a WebGL metaball, both heavier. `will-change:filter` claims in snippets are unverified — test, don't cargo-cult. Shadows: `box-shadow` inside the filtered layer gets gooed; use `drop-shadow()` on an unfiltered wrapper or accept flat blobs.

## Do / Don't

- Do design the no-goo speed dial first; add goo as enhancement.
- Do stagger 50–80ms so each neck forms and snaps separately; reverse on close.
- Do shrink the trigger slightly as actions emerge — conservation of goo.
- Don't put text, icons, gradients or semi-transparent fills inside the filtered layer.
- Don't give the filtered container a background — it becomes one giant blob.
- Don't `display:none` the defs SVG (Firefox drops the filter).
- Don't space final slots so close the neck never pinches off (sticky merged blob).

## Combination notes

Micro layer with a hard budget: one gooey dial per screen, and it is the screen's primary-create moment — don't also run a magnetic hero CTA competing with it. Pairs with `toast` (close the dial when a toast arrives so they don't overlap) and `icon-swap` is *not* needed for plus→X (rotation does it). Neighbours that are different mechanisms: `07-magnetic-button` (cursor lean, no menu), `12-dock-magnification` (always-visible icon row), `dropdown-morph` (anchored menu for >6 actions or non-create menus). The `micro-interactions` router arbitrates.

## What changed from the reel claim

The reel shows the liquid stretch; it does not publish filter values. The goo parameters (stdDeviation scaled ≈ diameter/8, alpha 19−9, bleed and region rules), stagger band and trigger-shrink are from the Bebber/CSS-Tricks/Codrops lineage and MUI's contract, not measured from Charles Liu's demo. The split-layer architecture and reduced-motion/no-goo fallbacks are production requirements the reel does not show.
