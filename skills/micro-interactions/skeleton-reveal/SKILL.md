---
name: skeleton-reveal
description: "Build a skeleton loader whose grey bones match the real layout 1:1 and hand over via a blurred cross-fade (skeleton blur 0\u21924px out in 200ms, content blur 6px\u21920 + 4px rise in 250\u2013300ms, same grid cell, zero layout shift), gated by a ~300ms show delay and 400\u2013500ms minimum display. Use for known-shape content loading (cards, lists, profiles); indeterminate status text is shimmer-text, unknown shape is a spinner, and reduced motion gets static bones with an instant swap."
---

# Skeleton Reveal

A skeleton screen is a promise about shape: grey bones where the avatar, title and lines will be. The **craft detail is the handover** — instead of a hard swap (grey, flash, content), skeleton and content cross-fade *through blur*: the bones soften and dissolve (blur 0→4px) while the real content resolves from a slight blur and 4px rise (blur 6px→0). The blur bridges the grey→real discontinuity so there is no hard edge and no flash. Two timing gates protect it: don't show a skeleton for loads under ~300ms, and once shown, keep it at least 400–500ms — a skeleton that flickers is worse than none.

This is a micro-interaction: a loading-state system for one region. It belongs to the micro-interactions router layer — pick it wherever known-shape content loads asynchronously.

## When to use

- Known-shape waits: profile cards, feed items, product grids, list rows — you know the layout, just not the data.
- Above-the-fold regions first; match bone count to expected item count (don't show 9 bones for 2 results).

## When NOT to use

- Indeterminate status with no known shape ("Searching the web", AI thinking) — that's `shimmer-text`.
- Button/action waits (submit, save) — spinner or progress inside the button; known duration — determinate progress bar.
- Loads that usually finish under ~300ms. The skeleton itself becomes the flash.
- Forever: a timeout/error state with retry must replace the skeleton. Never shimmer indefinitely.
- Full-page blur cross-fades. Blur is small-area and brief, or it reads as a focus problem.

## Reference examples (researched 2026-12-12)

- **Capture Motion — Skeleton loading animation in CSS** (opened, full build): shimmer 1.5s linear with pixel-sized gradient band, pulse 1.6s, 300ms show delay, min display 400–500ms, skeleton out 200ms / content in 250ms + 4px rise, same grid cell overlap, `aria-busy` + `role=status`, reduced-motion static. https://capturemotion.dev/blog/skeleton-loading-animation-css/
- **Stellae — Skeleton pattern guide** (snippet): crossfade 200–300ms, match dimensions exactly, stagger above-fold first, never show skeleton after content. https://www.stellae.design/components/skeleton
- **Appetite UI — skeleton vs spinner** (snippet): skeleton when layout shape is known, spinner when unknown, progress when duration known; announce once on the container. https://www.appetiteui.com/glossary/skeleton-screen
- ⚠️ Honesty note: the blurred cross-fade is labelled synthesis layered on the opened crossfade build; Charles Liu's exact blur/duration values are not observable from the reel.

## Design tokens

| Token | Value |
|---|---|
| Show delay | ~300ms (faster loads render content directly) |
| Minimum display | 400–500ms once shown |
| Bones | exact content geometry; line widths varied (92/74/60/38%), radius matches content |
| Shimmer | 1.5s linear, **200px fixed band** (percent sizing desyncs bones), alpha ~0.09 |
| Pulse alternative | 1.6s ease-in-out, opacity 1→0.5 — pick one per product |
| Skeleton out (craft) | 200ms ease-out, opacity 1→0, blur 0→4px |
| Content in (craft) | 250–300ms ease-out, opacity 0→1, blur 6px→0, rise 4px→0 |
| Overlap | content starts ~50ms before skeleton fully gone |
| Layout | same grid cell, reserved height — CLS ≈ 0 |
| Reduced motion | static bones, instant swap, no shimmer/blur/rise |

## Build recipe

Complete working example: profile card with show-delay + min-display gates and the blurred cross-fade. Replace the fake fetch with your data call.

```html
<section class="card-region" id="profileRegion" aria-busy="true">
  <div class="stack">
    <!-- Bones: decorative, hidden from AT -->
    <div class="card skeleton" id="skeleton" aria-hidden="true" hidden>
      <div class="bone avatar"></div>
      <div class="lines">
        <div class="bone line" style="width:62%"></div>
        <div class="bone line" style="width:92%"></div>
        <div class="bone line" style="width:74%"></div>
      </div>
    </div>
    <!-- Real content: same geometry, stacked in the same cell -->
    <article class="card content" id="profileCard" hidden>
      <img class="avatar" src="https://i.pravatar.cc/96?img=12" alt="" width="64" height="64">
      <div class="lines">
        <h3>Amaya Fernando</h3>
        <p>Product designer crafting calm interfaces for busy teams.</p>
        <p class="meta">Colombo · Available for freelance</p>
      </div>
    </article>
  </div>
  <p class="visually-hidden" role="status" id="profileStatus">Loading profile</p>
</section>

<style>
  .stack { display: grid; }
  .stack > * { grid-area: 1 / 1; }          /* same cell = zero layout shift */
  .card {
    display: flex; gap: 16px; max-width: 440px; padding: 20px;
    border: 1px solid #e4e7ec; border-radius: 16px; background: #fff;
  }
  .avatar { width: 64px; height: 64px; border-radius: 50%; flex: none; }
  .lines { flex: 1; display: grid; gap: 10px; align-content: start; }
  .lines h3, .lines p { margin: 0; }
  .bone { background: #e9ecf1; border-radius: 6px; position: relative; overflow: hidden; }
  .bone.line { height: 14px; }
  .bone::after {                              /* shimmer band, fixed 200px */
    content: ""; position: absolute; inset: 0;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,.55), transparent);
    background-size: 200px 100%; background-repeat: no-repeat;
    animation: bone-shimmer 1.5s linear infinite;
  }
  @keyframes bone-shimmer {
    from { background-position: -200px 0; }
    to   { background-position: calc(100% + 200px) 0; }
  }
  /* The craft detail: blurred cross-fade, slight overlap, no flash */
  .skeleton.is-leaving {
    transition: opacity .2s ease-out, filter .2s ease-out;
    opacity: 0; filter: blur(4px); pointer-events: none;
  }
  .content { opacity: 0; filter: blur(6px); translate: 0 4px; }
  .content.is-in {
    transition: opacity .28s ease-out, filter .28s ease-out, translate .28s ease-out;
    opacity: 1; filter: blur(0); translate: 0 0;
  }
  .visually-hidden { position: absolute; width: 1px; height: 1px;
    overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  @media (prefers-reduced-motion: reduce) {
    .bone::after { animation: none; }
    .skeleton.is-leaving, .content.is-in { transition: none; }
    .content { filter: none; translate: none; }
  }
</style>

<script>
  const region = document.getElementById('profileRegion');
  const skeleton = document.getElementById('skeleton');
  const card = document.getElementById('profileCard');
  const status = document.getElementById('profileStatus');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  async function loadProfile(fetchData) {
    const started = performance.now();
    // Gate 1: don't show a skeleton for fast loads
    const showTimer = setTimeout(() => { skeleton.hidden = false; }, 300);
    let shownAt = null;
    const markShown = setTimeout(() => { shownAt = performance.now(); }, 300);

    try {
      const data = await fetchData();
      clearTimeout(showTimer); clearTimeout(markShown);
      // Gate 2: minimum display once shown
      if (shownAt) {
        const wait = 450 - (performance.now() - shownAt);
        if (wait > 0) await new Promise(r => setTimeout(r, wait));
      }
      reveal(data);
    } catch {
      clearTimeout(showTimer); clearTimeout(markShown);
      skeleton.hidden = true;
      region.setAttribute('aria-busy', 'false');
      status.textContent = 'Profile could not be loaded.';
      // render your error + retry UI here — never shimmer forever
    }
  }

  function reveal(data) {
    card.querySelector('h3').textContent = data.name;
    card.hidden = false;
    region.setAttribute('aria-busy', 'false');
    status.textContent = 'Profile loaded';
    if (reduced.matches || skeleton.hidden) {
      skeleton.hidden = true;
      card.classList.add('is-in');
      return;
    }
    requestAnimationFrame(() => {
      card.classList.add('is-in');            // content resolves from blur
      setTimeout(() => skeleton.classList.add('is-leaving'), 50);
      setTimeout(() => { skeleton.hidden = true; }, 320);
    });
  }

  // Demo fetch — swap for your real call:
  loadProfile(() => new Promise(r =>
    setTimeout(() => r({ name: 'Amaya Fernando' }), 1400)));
</script>
```

Geometry contract: bones must equal content size (avatar 64px, line heights matching text lines, container height reserved) so the swap changes pixels only, never layout. Hidden layer gets `hidden`/`visibility` flipped so invisible content can't intercept clicks or tab focus. Dark mode: bone grey slightly lighter than the surface, shimmer alpha lower.

### Shape-morph variant (unknown-size content)

The base contract assumes bones can match content geometry 1:1. When they genuinely can't — variable text length, unknown image aspect, a card whose height depends on data — a morph is the rescue, not the default: measure the real content off-screen, animate the skeleton block's geometry to the measured size, then let the content blur-resolve (blur 6px→0 + fade, 200–250ms) as in the base handover. Two-phase and explicitly different from the same-size cross-fade; if you *can* build matching bones, do that instead — morphing introduces the layout movement this skill exists to prevent.

- **Mechanism:** FLIP (transform scale from measured old→new rect) or a View Transitions shared-element name (`view-transition-name` on the block, morph on `::view-transition-group`) — never raw `width`/`height` transitions across a grid of bones; that is layout thrash. One or two blocks animating height is tolerable, a feed of them is not.
- **Timing:** morph phase 350–500ms ease-out, then the existing blur-resolve. All base gates unchanged — ~300ms show delay, 400–500ms minimum display, timeout/error exit.
- **Cap:** ≤3 morphing blocks per region, staggered 40–60ms. More than that reads as the page melting.
- **Give-up threshold:** if the size delta is >~40% in either dimension, abandon the morph and use the plain blurred cross-fade — past that ratio the interpolation reads as distortion, not growth.
- **Prefer reservation:** for unknown-aspect images and media, reserve an `aspect-ratio` box in the skeleton instead of morphing — cheaper, zero CLS, and the bone is honest about the space. Morph is for when even the ratio is unknown.
- **Accessibility:** inherits the base contract wholesale (`aria-busy` flip, one `role="status"` announcement, bones `aria-hidden`). Reduced motion: no morph, instant swap. The morph must never move focus or reading order.
- **Mobile:** morph cost is higher on low-end devices — transform/VT only, `will-change` removed after; aspect-ratio reservation wins wherever it applies.

## Mobile / touch

Same pattern; prefer the pulse variant (opacity, composited) over background-position shimmer on low-end Android, or a transform-translated band. Pause shimmer offscreen (IntersectionObserver) in long lists; stop all animation on load.

## Accessibility

- `aria-busy="true"` on the region while loading → `"false"` when done.
- Bones `aria-hidden="true"` — decorative; shimmer never conveys state to AT.
- One visually-hidden `role="status"` announcement per region ("Loading profile" → "Profile loaded"), not per card.
- Content is not focusable while hidden; error state is announced and offers retry.
- Reduced motion: static bones, instant swap — no shimmer, blur or rise.

## Performance

Background-position shimmer repaints every frame: fine for a card or short list, expensive for long ones — use pulse or a transform band there. The blur cross-fade is brief (≤300ms) and small-area; never blur a full-page skeleton. Remove the skeleton from layout after the fade so it stops costing paint.

## Do / Don't

- ✅ Match bone geometry to content exactly; vary line widths like real text.
- ✅ Respect both gates: ~300ms show delay, 400–500ms minimum display.
- ✅ Fixed 200px shimmer band so bones of different widths stay in sync.
- ❌ Show a skeleton for sub-300ms loads, or flash one for 100ms.
- ❌ Shimmer forever on error; identical-width lines that read as a table.
- ❌ Blur >6px or a long blur — it reads as broken focus, not craft.

## Combination notes

Micro layer, chosen by the `micro-interactions` router wherever async known-shape content loads. Router rule: *known layout = skeleton-reveal · measurable duration = progress · indeterminate verb-ing status ("Searching…") = shimmer-text · unknown shape/action = spinner.* Pairs with `input-clear-dissolve` (results reload after clear) and `text-reveal` (greeting resolves once data lands — don't run both blurs on the same element).

## What changed from the reel claim

The reel shows grey skeleton → real card with a blurred cross-fade. Research confirmed the crossfade build and added the system around it: show-delay/min-display gates, the fixed-band shimmer fix, geometry/CLS contract, `aria-busy` pattern and error exit. Blur values are labelled synthesis on top of the opened reference; Charles's internals are not observable.
