---
name: theme-switch-reveal
description: "Build a theme toggle whose new theme ripples out as a clean circle from the toggle's exact centre using the View Transitions API \u2014 clip-path circle on the new snapshot, radius computed to the farthest corner, 420\u2013560ms ease-out, default cross-fade killed. Use for light/dark toggles in apps and sites. Never bounce the edge, never animate on page load, and always fall back to an instant finished swap when the API is missing or reduced motion is on."
---

# Theme Switch Reveal

The craft detail is **causality**: the new theme does not snap or cross-fade, it grows out of the control you just pressed. A circle clipped from the toggle's centre expands until it covers the viewport, so the button visibly *causes* the change. The old theme stays fully rendered underneath and only the new snapshot's clip grows — there is never a muddy intermediate blend of two palettes.

This is one micro-interaction only. It belongs to the `micro-interactions` router layer — many per page are fine, one craft detail per component. Pair the sun/moon glyph change with `icon-swap`.

## When to use

- Any light/dark (or brand-theme) toggle in an app shell, docs site, or marketing page.
- A low-frequency control — once per session is typical — so a celebration-grade 420–560ms is affordable here, unlike 150–200ms menus.
- When both themes are complete token sets and the swap is a class/attribute change on the root.

## When NOT to use

- Navigation or page transitions where paint floods and stays — that is `colour-flood-transition`, which explicitly requires a noise-displaced paint edge and the flood colour becoming the destination. A plain expanding circle is this skill, not that one.
- On page load or when applying a stored/system theme. The transition is only for the user's toggle; load applies instantly before first paint.
- If either theme fails contrast on its own. The reveal never fixes a bad palette, and mid-flight text sits half on old, half on new background.
- Rapid-fire theme pickers (colour-swatch grids clicked repeatedly) — use instant swaps there; a half-second ripple per click becomes a queue.

## Reference examples (researched 2026-12-14)

Honesty note — Shiv's (@shiv.remastered) internals are not observable and are never claimed here; parameters come from the equivalents below, all read at snippet/search-extract level.

- **Simon Lund — Clip-Path Theme Switcher** (snippet): View Transitions, kill the default cross-fade, animate `clip-path: circle()` on `::view-transition-new(root)`, origin = toggle centre, radius = hypot to farthest corner, 520ms, icon gets its own `view-transition-name`, reduced-motion/unsupported = instant. https://simon-lund.com/blog/1n6f8kj/clip-path-theme-switcher/
- **WebDevPuneet — Circular Reveal Theme Toggle** (snippet): `--x/--y` from `getBoundingClientRect()` centre, circle 0%→150%, feature-detect guard. Its "Chromium only" claim is stale — see support below. https://webdevpuneet.com/ui-snippets/circular-reveal-theme-toggle/
- **DEV/RAXXO View Transitions patterns** (snippet): 420ms ease-out circle wipe from click coords, radius to viewport diagonal. https://dev.to/raxxostudios/view-transitions-api-5-patterns-i-use-across-raxxo-sites-in-2026-3ki6
- **Support** (snippet, MDN compat data via secondary guides, checked 2026-11): same-document `document.startViewTransition` in Chrome/Edge 111, Safari 18, Firefox 144 — Baseline newly available. The browser does **not** auto-disable it for reduced motion; you must gate it yourself. https://webdesignerwall.com/tutorials/view-transitions

## Design tokens

| Token | Value |
|---|---|
| Origin | toggle rect centre (not click point — keyboard activation has no click point) |
| Radius end | `hypot(max(x, W−x), max(y, H−y))` px, computed at toggle time |
| Duration | 420–560ms (520 canonical), ease-out / `cubic-bezier(0.16,1,0.3,1)` |
| Overshoot | none — a bouncing theme edge reads broken |
| Layers | new snapshot clipped, z above old; both default animations killed |
| Fallback | instant swap (unsupported API, reduced motion, in-app webview) |
| Persistence | localStorage choice + `prefers-color-scheme` default, applied pre-paint |

## Build recipe

Complete working example. The toggle flips `data-theme` on `<html>`; CSS variables do the rest.

```html
<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Theme Switch Reveal</title>
<script>
  // Apply stored/system theme before first paint — no transition, no FOUC.
  try {
    var stored = localStorage.getItem('theme');
    if (stored) document.documentElement.dataset.theme = stored;
    else if (matchMedia('(prefers-color-scheme: dark)').matches)
      document.documentElement.dataset.theme = 'dark';
  } catch (e) {}
</script>
<style>
  :root, [data-theme="light"] { --bg:#fafafa; --fg:#16181d; --card:#ffffff; --line:#e3e5ea; }
  [data-theme="dark"] { --bg:#101216; --fg:#f2f3f7; --card:#1a1d24; --line:#2a2e38; }
  * { box-sizing: border-box; }
  body { margin:0; font-family: system-ui, sans-serif; background:var(--bg); color:var(--fg); }
  header { display:flex; justify-content:space-between; align-items:center;
           padding:16px 20px; border-bottom:1px solid var(--line); }
  main { padding:24px 20px; max-width:640px; margin:0 auto; }
  .card { background:var(--card); border:1px solid var(--line); border-radius:14px; padding:20px; }
  #theme-toggle { width:44px; height:44px; border-radius:999px; border:1px solid var(--line);
                  background:var(--card); color:var(--fg); cursor:pointer; font-size:18px;
                  view-transition-name: theme-toggle; }
  /* Kill the default cross-fade; the circle is the whole effect. */
  ::view-transition-old(root), ::view-transition-new(root) { animation: none; mix-blend-mode: normal; }
  ::view-transition-old(root) { z-index: 1; }
  ::view-transition-new(root) { z-index: 2; }
  @media (prefers-reduced-motion: reduce) {
    ::view-transition-old(root), ::view-transition-new(root) { animation: none !important; }
  }
</style>
</head>
<body>
<header>
  <strong>App</strong>
  <button id="theme-toggle" type="button" aria-pressed="false" aria-label="Switch to dark theme">☾</button>
</header>
<main><div class="card"><h1>Hello</h1><p>The new theme ripples out of the toggle.</p></div></main>
<script>
  const root = document.documentElement;
  const toggle = document.getElementById('theme-toggle');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  function syncToggle() {
    const dark = root.dataset.theme === 'dark';
    toggle.setAttribute('aria-pressed', String(dark));
    toggle.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    toggle.textContent = dark ? '☀' : '☾';
  }
  function applyTheme(next) {
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
    syncToggle();
  }
  toggle.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    // Fallback must look finished, not broken.
    if (!document.startViewTransition || reduced.matches) { applyTheme(next); return; }
    const rect = toggle.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const radius = Math.hypot(
      Math.max(x, innerWidth - x),
      Math.max(y, innerHeight - y)
    );
    const transition = document.startViewTransition(() => applyTheme(next));
    transition.ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 520, easing: 'cubic-bezier(0.16,1,0.3,1)',
          pseudoElement: '::view-transition-new(root)' }
      );
    });
  });
  syncToggle();
</script>
</body>
</html>
```

Notes on the recipe:

- Origin from the **rect centre**, never the click point — keyboard and switch-device activation have no click point, and the rect works for both.
- Radius to the **farthest corner** or the far corners pop in at the end. `150%` is the lazy equivalent; computed px is exact.
- Only two snapshots get names: root (implicit) and the toggle icon, so the button stays crisp above the ripple. Every extra `view-transition-name` is another snapshot to composite.
- Frameworks with their own view transitions (Astro etc.) can double-animate a persisted nav — scope names carefully.

## Mobile / touch

Works identically; origin comes from the rect centre. Measure `innerWidth/innerHeight` at click time because mobile browser chrome resizes the viewport. In-app webviews may lack the API — the instant fallback is a first-class state, not an error.

## Accessibility

- The toggle is a real `<button>`, ≥44px target, with `aria-pressed` reflecting dark-on (or a label swap — pick one contract, not both). The theme change needs no live announcement beyond the pressed state.
- Reduced motion skips the transition entirely: instant swap. A full-screen expanding edge is large-area motion, exactly what reduced-motion users opted out of. The CSS belt-and-braces rule kills pseudo-element animation too.
- Both themes must independently pass contrast. Cap duration at ~560ms so text is never left half on the old background and half on the new for long.
- Respect `prefers-color-scheme` as the default and never override a stored user choice with the system value on later loads.

## Performance

Snapshot-based and cheap: the compositor animates `clip-path` on a static image, with no repaint of the live DOM. Cost is one full-viewport snapshot pair per toggle. Avoid naming many elements, and avoid starting a second transition while one is running — the API skips to the end state, which is acceptable, but rapid clicking should still feel responsive because the theme itself flips inside the callback.

## Do / Don't

- Do compute the radius; don't guess `150%` and hope corners behave on ultrawide.
- Do kill the default cross-fade on both pseudo-elements; don't let fade + circle run together (muddy blend).
- Do apply the stored theme before first paint; don't transition on load.
- Don't bounce, overshoot, or ease the edge elastically.
- Don't use this for navigation — paint that floods and stays is `colour-flood-transition`.

## Combination notes

Micro layer, routed by `micro-interactions`: many per page are fine, one craft detail per component. This skill owns the theme toggle. Compose with `icon-swap` for the sun/moon glyph (blur-masked crossfade riding above the ripple via its own transition name). It does not consume the hero-effect budget (3–5 effects per page, one hero) — but a page should still have only one theme toggle.

## What changed from the reel claim

Shiv's reel shows the WITHOUT (instant snap) vs WITH (reveal from toggle centre) comparison; his implementation is not observable and is not claimed. All parameters above come from the cited equivalents. One correction to the sources themselves — the "Chromium only" support claim in one snippet is stale as of the 2026-11 compat check (Safari 18, Firefox 144 ship same-document view transitions), so the fallback is for older browsers and webviews, not for whole browser families.
