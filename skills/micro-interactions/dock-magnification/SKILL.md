---
name: dock-magnification
description: "Build a macOS-style magnifying dock \u2014 a glass row of icon buttons where each icon grows and lifts as a smooth cosine/squared function of pointer distance (peak 1.6, reach 120px), with a tooltip label above the hovered or focused icon. Use for a small launcher or primary nav of 5\u201311 icon items on desktop. Icons only, never text links; no magnification at all on touch or for reduced-motion users."
---

# Dock Magnification

The macOS Dock effect: a row of icons on a translucent glass shelf, where magnification is not a hover state but a *hill* — every icon's scale is recomputed each frame as a smooth function of its distance from the pointer, so the icon under the cursor swells to its peak, its neighbours swell less, and the hill travels with the pointer. The growing icon also *lifts* off the baseline, and a small tooltip names it. Underneath the theatre, every item is an ordinary, fully working button at rest size.

This skill is one effect only. For a full page, combine it with at most 3–4 other effects from the pack (one hero effect maximum), and remember this one is navigation chrome — it should never upstage the hero.

## When to use

- A launcher or primary navigation with a small, stable set of destinations or tools: 5–11 icon items.
- App-like landing pages, portfolios with a floating bottom nav, product dashboards with a tool rail.
- Desktop-first pages where a fine pointer is the main input, and a glass shelf over a colourful or photographic background will actually read as glass.

## When NOT to use

- Text links — no text-link dock exists in the wild; if the items need visible words, build a normal nav (Text Roll on Hover fits it better).
- More than ~11 items, or items users must read rather than recognise — icons only work when the glyph is known at rest size.
- Touch-primary navigation: there is no hover on touch, so there is no magnification; if the dock is the main mobile nav, a plain bottom bar is the honest form.
- Flat, plain-colour backgrounds where `backdrop-filter` blur shows nothing and the "glass" reads as a grey box.
- Reduced-motion users: return early, no magnification (see Accessibility).

## Reference examples (researched 2026-12-10)

- **macOS Dock (the origin)** — icons near the pointer grow with smooth distance falloff, the dock widens, a label appears above the hovered icon; magnification is an opt-in system setting with a size slider. Every recreation below measures itself against it.
- **DesignDrastic — macOS Dock Magnification in CSS** (live demo + code; glass pill, distance→scale implementation, idle wave when the pointer is away): https://www.designdrastic.com/snippet/macos-dock-magnification
- **WebDevPuneet — Floating Dock** (full recreation: Gaussian proximity formula, vertical lift, WAAPI click bounce, tooltip, glassmorphism, separator, zero dependencies): https://webdevpuneet.com/ui-snippets/floating-dock/
- **Goodhandhover — Magnifying Dock Hover Effect** (playground exposing the real parameter space — magnification, reach, smoothing — and the collision warning above ~2.5×): https://goodhandover.co.uk/web-effects/magnifying-icon-dock/
- **KATA UI — Dock** (minimal production component: the linear formula, 140ms ease-out, tooltip from `data-label`, explicit reduced-motion early return): https://kata-ui.dev/components/dock/
- **rdloom — Dock** (WCAG 2.2 AA React spec whose defaults independently match the tokens: magnification 1.6, distance 120px, off on touch and reduced motion): https://rdloom.vimalbhatt.com/components/dock

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Base icon size | **56px** (range 40–56px) | 56px is the common large size; 44–46px in compact production components. Rest size must stay tappable. |
| Peak scale | **1.6** for a web nav dock | Wild range 1.55–2.0 (playgrounds default up to 1.9; playful app-launcher heroes may go ~2). Above ~2.5 neighbours collide and click targets shift. |
| Reach (influence radius) | **120px** | The modal default (rdloom, KATA). 140–150px is the generous variant. At 56px icons + gap, 120px ≈ hovered icon ± ~2 neighbours. |
| Falloff curve | **Cosine bell or squared (t²)** — not linear | `influence = cos((d / reach) × π/2)`, or `t = 1 − d/reach; influence = t²`. Linear falloff (the original recipe) reads mechanical — it is the effect's main fidelity gap. Neighbour scales (~1.3, ~1.1) *fall out of the curve* at ~64px pitch; derive them, never hard-code per position. |
| Lift | **8–18px at peak**, proportional to influence | Missing from the original recipe; every polished reference has it. `transform-origin: bottom center` + `align-items: flex-end` keeps the baseline stable while the hill rises. |
| Tracking transition | **120ms linear – 140ms ease-out**, or rAF lerp smoothing **0.25** | "A long ease fights the pointer — the pointer is already an ease." Never a bouncy ease on the tracking itself. The recipe's 0.15s sits at the very top of the range. |
| Trigger | One `pointermove` listener on the **container**, applied to all icons every frame | A per-icon CSS `:hover` scale never looks like the original — the hill is the effect. |
| Tooltip | ~**11px** type, weight ~550, dark pill, white text, ~9px above the icon | System sans stack (`-apple-system` / SF-like) is the authentic choice. The label hangs off the *slot*, not the scaled button, so it never scales. Shows on hover **and** keyboard focus. |
| Glass shelf | Translucent white/dark, hairline border, `backdrop-filter: blur(16–25px)` | Needs colour or imagery behind it to read. Blur radius is the main performance risk — keep it moderate. |
| Layout mode | **Transform-only**: icons scale in place, layout never shifts | Accessible specs require hit areas to stay put (≥24px). The expanding-dock variant (slots widen like macOS) is more faithful but shifts neighbours' targets while moving. |
| Separator | Thin divider line for 8+ item docks | Groups app items vs. utility items. |
| Click feedback (optional) | WAAPI bounce: glyph +15% scale, −8px extra lift, spring `cubic-bezier(.34,1.56,.64,1)` | The real dock bounces icons on launch. Garnish, not core. |

## Build recipe

Slot/button separation is the structural idea: the *slot* is a fixed-size, unmoving hit area that owns the tooltip; the *button* inside it scales and lifts. Centres are cached (never measured per move), writes are transform-only, and the whole effect early-returns for touch and reduced motion.

```html
<nav class="dock" id="dock" aria-label="Primary">
  <span class="slot">
    <button class="dock-btn" type="button" aria-label="Home">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11 12 3l9 8v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" fill="currentColor"/></svg>
    </button>
    <span class="tip" aria-hidden="true">Home</span>
  </span>
  <span class="slot">
    <button class="dock-btn" type="button" aria-label="Work">
      <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="7" width="18" height="13" rx="2" fill="currentColor"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" stroke="currentColor" stroke-width="2" fill="none"/></svg>
    </button>
    <span class="tip" aria-hidden="true">Work</span>
  </span>
  <span class="slot">
    <button class="dock-btn" type="button" aria-label="Photos">
      <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" fill="currentColor" opacity=".35"/><circle cx="9" cy="10" r="1.6" fill="currentColor"/><path d="m5 17 4.5-4.5 3 3L16 12l3 3.5" stroke="currentColor" stroke-width="2" fill="none"/></svg>
    </button>
    <span class="tip" aria-hidden="true">Photos</span>
  </span>
  <span class="slot">
    <button class="dock-btn" type="button" aria-label="Music">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V5l10-2v13" stroke="currentColor" stroke-width="2" fill="none"/><circle cx="6.5" cy="18" r="2.5" fill="currentColor"/><circle cx="16.5" cy="16" r="2.5" fill="currentColor"/></svg>
    </button>
    <span class="tip" aria-hidden="true">Music</span>
  </span>
  <span class="slot">
    <button class="dock-btn" type="button" aria-label="Contact">
      <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" fill="currentColor" opacity=".35"/><path d="m4 7 8 6 8-6" stroke="currentColor" stroke-width="2" fill="none"/></svg>
    </button>
    <span class="tip" aria-hidden="true">Contact</span>
  </span>
</nav>
```

```css
.dock {
  position:fixed; left:50%; bottom:18px; transform:translateX(-50%);
  display:flex; align-items:flex-end; gap:8px; padding:10px 12px; border-radius:22px;
  background:rgba(20,20,22,.42); border:1px solid rgba(255,255,255,.22);
  backdrop-filter:blur(20px); -webkit-backdrop-filter:blur(20px);
}
.slot { position:relative; width:56px; height:56px; flex:none; } /* hit area never moves */
.dock-btn {
  width:56px; height:56px; border:0; border-radius:14px; cursor:pointer; color:#f4f2ed;
  background:rgba(255,255,255,.14); display:flex; align-items:center; justify-content:center;
  transform-origin:bottom center; transition:transform .13s ease-out; will-change:transform;
}
.dock-btn svg { width:30px; height:30px; pointer-events:none; }
.dock-btn:focus-visible { outline:2px solid #d4ff3f; outline-offset:2px; }
.tip {
  position:absolute; left:50%; bottom:calc(100% + 9px); transform:translateX(-50%);
  font:550 11px/1 -apple-system,"Segoe UI",sans-serif; color:#fff; background:rgba(15,15,17,.92);
  padding:4px 9px; border-radius:6px; white-space:nowrap; opacity:0; pointer-events:none;
  transition:opacity .15s ease;
}
.slot:hover .tip, .slot:focus-within .tip { opacity:1; }
@media (prefers-reduced-motion: reduce) { .dock-btn, .tip { transition:none; } }
```

```js
const dock = document.getElementById('dock');
const slots = [...dock.querySelectorAll('.slot')];
const btns = slots.map((s) => s.querySelector('.dock-btn'));
const REACH = 120, PEAK = 1.6, LIFT = 18;
const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
// Touch and reduced motion: attach nothing — the dock stays a plain, working nav.
if (fine.matches && !reduced.matches) {
  let centres = [];
  const measure = () => { // cache centres; re-measure only when layout changes
    centres = slots.map((s) => {
      const r = s.getBoundingClientRect();
      return r.left + r.width / 2;
    });
  };
  measure();
  window.addEventListener('resize', measure);

  const apply = (x) => {
    btns.forEach((b, i) => {
      const d = Math.abs(x - centres[i]);
      const influence = d >= REACH ? 0 : Math.cos((d / REACH) * Math.PI / 2); // cosine bell
      const scale = 1 + (PEAK - 1) * influence;
      b.style.transform = `translateY(${(-LIFT * influence).toFixed(2)}px) scale(${scale.toFixed(3)})`;
    });
  };
  const reset = () => btns.forEach((b) => { b.style.transform = ''; });

  dock.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    apply(e.clientX);
  });
  dock.addEventListener('pointerleave', reset);

  // Keyboard parity: the focused icon magnifies as if the pointer were there.
  btns.forEach((b, i) => {
    b.addEventListener('focus', () => {
      btns.forEach((o, j) => {
        const steps = Math.abs(j - i);
        const influence = steps === 0 ? 1 : steps === 1 ? 0.45 : steps === 2 ? 0.12 : 0;
        o.style.transform = `translateY(${(-LIFT * influence).toFixed(2)}px) scale(${(1 + (PEAK - 1) * influence).toFixed(3)})`;
      });
    });
    b.addEventListener('blur', reset);
    // Optional launch bounce, on the glyph so it never fights the magnification transform.
    b.addEventListener('click', () => {
      b.querySelector('svg').animate(
        [{ transform: 'translateY(0) scale(1)' },
         { transform: 'translateY(-8px) scale(1.15)' },
         { transform: 'translateY(0) scale(1)' }],
        { duration: 450, easing: 'cubic-bezier(.34,1.56,.64,1)' });
    });
  });
}
```

Notes on the recipe:

- **Squared falloff variant:** replace the cosine line with `const t = Math.max(0, 1 - d / REACH); const influence = t * t;` — nearby icons grow fast, distant ones barely move. Both curves are researched defaults; linear is the fallback only for the most minimal builds.
- **Smoothing:** the 0.13s ease-out CSS transition *is* the smoothing here. If you drive it with GSAP instead, use `quickTo` setters — never allocate a tween per `pointermove`. A rAF lerp at 0.25 smoothing is the third confirmed school.
- **Playful variant:** PEAK 1.9 and REACH 140 suit an app-launcher hero; keep 1.6 / 120 for navigation, and never pass ~2.5.
- **Expanding dock:** if slots must widen like real macOS, you are animating layout and shifting click targets as the pointer moves — the accessible specs advise against it; the transform-only version above is the pack default.
- **Idle wave:** some recreations run a gentle wave animation while the pointer is away. If you add one, kill it the instant the dock is hot (wave + pointer transforms compose into jitter) and never run it under reduced motion.

## Mobile / touch replacement

- Unanimous across every reference: **there is no hover, so there is no magnification.** Phones see the dock at rest size; tapping still works. Do not fake it with tap-and-hold magnification.
- Rest size 40–56px keeps targets tappable; below that, grow the hit area via the slot, not the glyph.
- If the dock is the primary mobile navigation, ship a plain bottom bar instead — the dock form is a desktop garnish on working buttons, not a mobile pattern.

## Accessibility

- `prefers-reduced-motion: reduce` = **early return, no listener, no magnification** — this is explicit in production component source (KATA), not a stylistic choice. Tooltips and focus still work; the pack default is no focus scaling either (label + focus ring only). A running/active indicator dot, if you add one, appears instantly with no animation.
- Every item is a real `<button>` or `<a>` whose accessible name is the same word as its tooltip — icon-only controls with no name are the classic dock failure.
- Keyboard: Tab enters the dock, ←/→ should move between items (roving tabindex toolbar pattern in the accessible implementations), Home/End jump; the tooltip shows on focus and the focused item magnifies in no-preference mode.
- Magnification is visual only: layout does not shift and hit areas stay ≥24px at all times, so a moving pointer never chases a moving target.

## Performance

- One container `pointermove` listener plus cached centres — the naive version calls `getBoundingClientRect()` per icon per move and forces layout reads every frame; cache on enter/resize and write transforms only.
- Transform-only animation composites easily at 60fps for ≤12 icons.
- The real cost is the glass: `backdrop-filter: blur(16–25px)` over a moving or video background repaints continuously. Keep the blur radius moderate and the dock small, especially if it floats over a hero video.
- No per-event allocation: no tweens, no objects in the pointermove path.

## Do / Don't

- ✅ Do make magnification a smooth distance function (cosine or t²) applied to every icon, every frame.
- ✅ Do add the lift (8–18px) with `transform-origin: bottom center` and a flex-end baseline — without it the hill looks pasted on.
- ✅ Do separate slot from button, so tooltips and hit areas never scale or wander.
- ✅ Do keep every button fully usable at rest size, named, and keyboard-reachable.
- ❌ Don't use a per-icon `:hover` scale — a single jumping icon never reads as a dock.
- ❌ Don't hard-code neighbour scales (1.3, 1.1) per position — derive them from the curve.
- ❌ Don't exceed ~2.5× peak, animate the layout width, or put text links in the dock.
- ❌ Don't run any magnification, bounce, or idle wave on touch or under reduced motion.

## Combination notes

- Pairs well with: Magnetic Button's philosophy but not its viewport — keep them apart (see clashes); Liquid Glass-style hero surfaces (the glass shelf rhymes with glass nav), Scroll Text Reveal and Stacking Cards in sections the dock floats over (scroll effects don't fight a fixed pointer element), Text Roll on Hover in a *separate* top nav if the page has both.
- Clashes with: Magnetic Button nearby (two magnets, one pointer — they fight), Image Trail (cursor noise over a precision nav), Hover Image Reveal lists directly under the dock (the floating preview and the lifting icons compete at the bottom edge).
- Page budget: the dock is chrome, a supporting detail — it never counts as the hero effect, and the page still gets only one hero effect (Liquid Metal, Image Sequence on Scroll, Scrolltelling).

## What changed from the original pack recipe

Researched corrections baked into this skill (full evidence in the pack's research file `12-dock-magnification.md`): the **linear falloff was replaced with a cosine/squared curve** — the recipe's main fidelity gap; **lift (8–18px at peak) added**, with `transform-origin: bottom center` and baseline alignment; the glass shelf, slot/button separation (tooltip and hit area never scale), cached centres, and the optional WAAPI click bounce added; reduced-motion (early return) and touch (rest size only) behaviour made explicit from production source. Confirmed as-is: base icon 56px, reach 120px, peak cap 1.6 as the web-nav default (wild range 1.55–2.0), neighbour scales ≈1.3 / ≈1.1 as *outcomes* of the curve, the ~0.15s transition (top of the researched 120–140ms range), the tooltip above the hovered icon (extended to keyboard focus), and icons only — never text links.
