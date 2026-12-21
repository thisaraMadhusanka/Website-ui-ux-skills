---
name: dropdown-morph
description: "Build a dropdown/popover that grows out of its trigger \u2014 origin-anchored scale 0.95\u21921 (never scale 0) with transform-origin at the trigger corner, 150\u2013200ms decelerating enter, 100\u2013150ms accelerating exit back into the button; or the true-morph grade where the button surface itself becomes the menu (geometry + border-radius interpolate, items fade in delayed). Use for menus/popovers anchored to a button, FAB or chip. Centred dialogs scale from centre (not this); layout moves between states are the FLIP skill."
---

# Dropdown Morph

Primary motion: a menu appears. **Craft detail: it grows out of the button's own position and shape** — the corner nearest the trigger barely moves while the far corner travels, and on close it reverses back *into* the button. CSS's default transform-origin is the centre, which is wrong for anything anchored to a trigger: a centre-scaling menu "comes from nowhere", and the motion actively misleads about which control opened it.

This is a component-level micro-interaction from the high-craft pack: many micro details may share a page, one craft detail per component. The `micro-interactions` router skill decides when this layer applies; this skill is the recipe.

**Two grades — don't conflate them:**
1. **Origin-anchored scale** (production default, 90% of cases): separate menu element, `scale(0.95→1) + opacity`, origin at the trigger corner. If you use Radix/shadcn/Base UI, the craft is *using* their origin variables plus a faster exit.
2. **True morph** (the reel's demo grade): one surface interpolates width/height/border-radius from button box to menu box; items fade in delayed so text never stretches. For a distinct object trigger (FAB, plus button, avatar, chip) where the morph is the brand moment.

**Router rule:** *panel anchored to a trigger = dropdown morph (this), origin at trigger · centred dialog = modal scale-from-centre, not this · element moves between layouts = `15-flip-animation` skill (the mechanism Grade 2 uses, without the menu/origin/focus contract).*

## When to use

- Menus, popovers, and anchored panels opened from a button/chip/avatar — orientation is the job of the motion.
- Grade 2 when the trigger is a distinct object and the morph itself is a brand moment (plus button → create menu).
- Any design-system dropdown where origin variables exist but nobody wired them up.

## When NOT to use

- Centred modals/dialogs — no anchor beside them, they scale from centre by a different rule.
- Menus opened 100×/day (command palettes, dense toolbars) beyond a ≤150ms origin fade-scale. Frequency kills craft.
- `scale(0)` entrances, ever — start ≥0.93 (0.95 typical) or text visibly squashes and the panel comes from nowhere.
- Bouncy/overshoot springs on menus — a menu must not bounce past its own items.

## Reference examples (researched 2026-12-12)

- **Fluke-Motion interaction recipes** (snippet): scale 0.95→1, 150–200ms in / 100–150ms out, `cubic-bezier(0.16,1,0.3,1)` in, origin from trigger via Radix `--radix-popover-content-transform-origin`; Emil Kowalski rules — under 300ms, never scale(0). https://github.com/luthfierlmbang/fluke-motion/blob/HEAD/skills/fluke-motion/references/interaction-recipes.md
- **charles-ux-animation SKILL** (snippet): "Grow popovers from their button… CSS's default origin is the centre, which is wrong for anything anchored to a button." Start scales: menus 0.95, tooltips/modals 0.97. https://github.com/LemonFace0309/charles-skills/blob/main/skills/design/charles-ux-animation/SKILL.md
- **Motion — Layout Animation docs** (snippet): `layoutId` shared-element morph (explicitly button→popover); border-radius corrected only in px. https://motion.dev/docs/react-layout-animations
- **Native Morphing Button** (snippet with source): true morph — width 56→280, height 56→auto, radius 28→16, spring stiffness 300 / damping 30, content delayed 0.1s. https://www.registry.directory/moumen-soliman/uitripled/native-morphing-button-carbon
- **Radix DropdownMenu docs** (snippet): `--radix-dropdown-menu-content-transform-origin` computed from side/align/collision. https://a0c5a54c.radix-vue.pages.dev/components/dropdown-menu
- **UI Hub — Motion that feels right** (snippet): worked CSS, 180ms in / 120ms out, reduced-motion keeps opacity, drops movement. https://ui.incidental.site/kb/note/blog-motion-that-feels-right/
- ⚠️ Honesty: Charles Liu's demo internals are not observable; parameters are from the equivalents above. Item stagger, View Transitions note, and shadow guardrail are labelled synthesis.

## Design tokens

| Token | Grade 1 (origin scale) | Grade 2 (true morph) |
|---|---|---|
| Origin | Trigger corner (library origin var, or hand-set side+align, flip-aware) | Shared surface / FLIP from button rect |
| Start state | `scale .95, opacity 0, translateY(-4px)` — never scale 0 | Button box, e.g. 56×56, radius 28 |
| End state | `scale 1, opacity 1` | Menu box, e.g. 280×auto, radius 16 |
| Enter | 150–200ms `cubic-bezier(0.16,1,0.3,1)` | Spring stiffness ~300, damping ~30 (no overshoot) |
| Exit | 100–150ms accelerating, reverse to origin | Reverse morph into button, faster than enter |
| Content | Optional item stagger 15–25ms after ~40ms | Items fade in delayed ~100ms over 200ms; icon rotates/crossfades |
| Interruptible | Yes — reverse from current state, never queue | Yes — spring retargets |
| Reduced motion | Opacity only | 0.1s / instant, final geometry |

## Build recipe

Grade 1, hand-rolled (with Radix/Base UI, replace `transform-origin` with their origin variable and keep the rest):

```html
<div class="menu-wrap">
  <button id="trigger" aria-haspopup="menu" aria-expanded="false" aria-controls="menu">+ New</button>
  <div id="menu" role="menu" hidden>
    <button role="menuitem" type="button">New page</button>
    <button role="menuitem" type="button">Upload file</button>
    <button role="menuitem" type="button">Add link</button>
  </div>
</div>

<style>
  .menu-wrap { position: relative; display: inline-block; font: 400 14px system-ui, sans-serif; }
  #trigger { padding: 8px 14px; border-radius: 999px; border: 1px solid #d4d4d8; background: #fff; cursor: pointer; }
  #menu {
    position: absolute; top: calc(100% + 6px); left: 0;
    min-width: 200px; padding: 6px;
    background: #fff; border: 1px solid #e4e4e7; border-radius: 14px;
    box-shadow: 0 12px 32px rgb(0 0 0 / 0.12);
    transform-origin: top left; /* the trigger's corner — flip with placement */
    opacity: 0; transform: scale(0.95) translateY(-4px);
    transition: opacity 180ms cubic-bezier(0.16,1,0.3,1),
                transform 180ms cubic-bezier(0.16,1,0.3,1);
  }
  #menu.open { opacity: 1; transform: scale(1) translateY(0); }
  #menu.closing {
    transition-duration: 120ms;
    transition-timing-function: cubic-bezier(0.3,0,0.8,0.15); /* exit accelerates */
  }
  #menu [role="menuitem"] {
    display: block; width: 100%; text-align: left; padding: 9px 10px;
    border: 0; border-radius: 8px; background: none; cursor: pointer; font: inherit;
  }
  #menu [role="menuitem"]:hover, #menu [role="menuitem"]:focus-visible { background: #f4f4f5; }
  @media (prefers-reduced-motion: reduce) {
    #menu { transform: none; transition: opacity 100ms linear; }
    #menu.open { transform: none; }
  }
</style>

<script>
  const trigger = document.getElementById('trigger');
  const menu = document.getElementById('menu');
  const items = [...menu.querySelectorAll('[role="menuitem"]')];
  let open = false, closeTimer;

  function setOpen(next, focusFirst = false) {
    open = next;
    trigger.setAttribute('aria-expanded', String(open));
    clearTimeout(closeTimer);
    if (open) {
      menu.hidden = false;
      menu.classList.remove('closing');
      requestAnimationFrame(() => menu.classList.add('open'));
      if (focusFirst) items[0].focus(); // focus never waits for animation
    } else {
      menu.classList.add('closing');
      menu.classList.remove('open');   // reverses into the trigger
      closeTimer = setTimeout(() => { menu.hidden = true; }, 130);
    }
  }
  trigger.addEventListener('click', () => setOpen(!open));
  document.addEventListener('pointerdown', e => {
    if (open && !e.target.closest('.menu-wrap')) setOpen(false);
  });
  menu.addEventListener('keydown', e => {
    const i = items.indexOf(document.activeElement);
    if (e.key === 'Escape') { setOpen(false); trigger.focus(); }
    if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
  });
  trigger.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true, true); }
  });
</script>
```

Transitions (not keyframes) are load-bearing: re-clicking mid-animation reverses from the current state instead of queueing or jumping.

**Grade 2 notes:** interpolate the surface geometry (button box → menu box, radius 28→16) on a critically damped spring (stiffness ~300, damping ~30) via Motion `layout`/`layoutId` (FLIP under the hood; radius in px for correction) or direct width/height animation on one small surface. Fade items in delayed ~100ms so text never stretches; rotate/crossfade the plus icon out. Collision flipping is manual in this grade — budget for it. *(View Transitions API is the platform-native cousin for same-document morphs — synthesis note.)*

**Flip rule:** near viewport edges the menu opens upward/leftward and the origin must follow the flipped geometry (top-right, bottom-left…) or growth points the wrong way. Library origin variables do this; hand-rolled code must recompute side+align.

## Mobile / touch

Same origin logic; rows ≥44px touch targets. If the menu becomes a bottom sheet, it slides/morphs from the bottom edge — the origin rule transfers to the sheet's anchor. True morph from a FAB is a native-feeling pattern on mobile.

## Accessibility

- Semantics first: `aria-haspopup="menu"`, `aria-expanded`, `role="menu"/"menuitem"`, Esc closes and returns focus to the trigger, arrow-key navigation, typeahead where applicable.
- Animation never delays focusability — items are interactive during the morph, not gated on animation end.
- Focus ring must not be clipped by the morphing surface's overflow; test keyboard-only open/close.
- Final states are DOM states, not animation fill — an interrupted animation must never trap content invisible.
- Reduced motion: keep opacity, drop scale/morph travel; menu appears in final position immediately.

## Performance

Grade 1 is transform/opacity only — compositor, free. Grade 2 width/height animation triggers layout each frame: keep the surface small (one menu) or use FLIP transform inversion to stay on the compositor. Shadow animation is paint-expensive — crossfade shadow via a pseudo-element's opacity or keep it static during the morph *(synthesis guardrail)*. `will-change` only while animating.

## Do / Don't

- ✅ Origin at the trigger corner, flip-aware; close reverses into the button.
- ✅ Start scale 0.95, enter decelerates 150–200ms, exit accelerates 100–150ms.
- ✅ Interruptible transitions; focus moves immediately.
- ❌ Centre-origin scaling on an anchored menu, or `scale(0)` entrances.
- ❌ Overshoot/bounce on a menu; items visible while text is still stretching in Grade 2.
- ❌ Morph theatre on a menu opened 100×/day.

## Combination notes

Micro layer, routed by `micro-interactions`. The morph is this component's one craft detail — don't also magnetise the trigger or tilt the menu. Exit-faster-than-enter here is the same asymmetry the toast skill documents; keep ratios consistent across the product. For the FLIP mechanism in depth (layout moves, shared elements outside menus), see `15-flip-animation`.

## What changed from the reel claim

The reel shows a plus button becoming a menu and names the detail ("grows from the button"). Research split it into two grades that must not be conflated — origin-anchored scale (the production default, mostly about wiring up origin variables libraries already provide) vs true surface morph (the demo grade) — and added the non-negotiables the reel can't show: never scale(0), flip-aware origin, interruptibility, close-as-reverse, and the focus contract.
