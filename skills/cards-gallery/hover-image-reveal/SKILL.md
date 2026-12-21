---
name: hover-image-reveal
description: "Build a hover image reveal list \u2014 an editorial text-only index (projects, services, posts) where hovering a row makes one floating image preview chase the cursor with lag and velocity tilt, while the other rows dim. Use for scannable title lists on desktop fine-pointer setups, with all preview images preloaded. Never the only way to see an image: touch gets inline thumbnails, keyboard focus gets an anchored reveal, and reduced-motion users get the static thumbnail mode with no follower."
---

# Hover Image Reveal

The Awwwards agency list: a deliberately text-only, editorial index — big titles, mono index numbers, categories, years, hairline dividers — and a single floating image preview that belongs to no row and every row. It follows the cursor with a soft lag (lerp ≈ 0.12 per frame), leans into the movement with velocity-driven tilt, crossfades to each hovered row's image, and dims every row except the active one, whose title nudges sideways. The list stays light and scannable; the imagery is a reward for exploring, never the content itself — all information lives in the row text.

This skill is one effect only. For a full page, combine it with at most 3–4 other effects from the pack (one hero effect maximum), and keep this one in a single list section — it is a supporting effect, not a hero.

## When to use

- Browsing an index where titles scan faster than thumbnails: project/work lists, service lists, blog and article indexes, property listings.
- Long lists that would be heavy as a grid of images but light as text — the preview gives the visual payoff without the visual weight.
- Editorial, agency-style pages with big type, restrained colour, and imagery that supplies all the colour.

## When NOT to use

- Content users must compare visually — use a grid (or Cover Flow for a browsable collection). A floating preview shows one image at a time, at the cursor's mercy.
- Touch-primary pages as the only image presentation: no hover means no preview, so rows must carry inline thumbnails there (see Mobile).
- Rows whose text alone is meaningless — the preview is `aria-hidden` decoration; if the title doesn't inform, the effect hides the content.
- Anywhere near another cursor-chaser in the same viewport (Image Trail, Magnetic Button) — one pointer, one follower.

## Reference examples (researched 2026-12-10)

- **Codrops — Creating a Menu Image Animation on Hover** (the canonical tutorial, after Marvin Schwaibold's portfolio; per-item reveal elements at 220×320 portrait, clip-reveal inner wrapper, GSAP follow with velocity "swing", images preloaded on load): https://tympanus.net/codrops/2020/07/01/creating-a-menu-image-animation-on-hover/
- **UI Incubator — React Portfolio List with Cursor-Follow Preview** (the agency pattern in Framer Motion: 280×200 preview, spring stiffness 200 / damping 25 / mass 0.5, non-hovered rows dim to 0.3, mono index + title + category + year rows): https://ui-incubator.com/en/catalog/portfolio/portfolio-cursor-follow
- **Goodhandhover — Floating Image Preview List** (playground exposing velocity tilt and spring lag, default 9 of 3–18; touch limits, pre-decode rule): https://goodhandover.co.uk/web-effects/magnetic-image-preview-list/
- **Goodhandhover — Hover Image Reveal: Project List with Preview** (mechanics stated precisely; keyboard focus shows the preview beside the row): https://goodhandover.co.uk/web-effects/interactive-case-study-card/
- **WhatTheFrontend — Hover Image Preview** (minimal vanilla reference: one shared element, 220×150, lerp 0.15, fade/scale from 0.9; reduced-motion off-switch): https://www.whatthefrontend.com/effects/hover-preview/
- **design.dev — Hover Image Reveal List** (high-spec version: cover clamped 220–340px, rows to 28%, active name shifts 14px, difference-blend type — and the fallback as a first-class mode): https://design.dev/templates/components/hover-reveal-list/

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Preview element | **One shared** floating element, `position: fixed`, `pointer-events: none`, `aria-hidden`, high z-index, opacity 0 at rest | The modern consensus. Per-item reveal elements are the Codrops clip-wipe variant only — heavier DOM. |
| Size — landscape | **280–320 × 200–220px** | The project/portfolio canon (recipe's 320×220 confirmed; UI Incubator 280×200). Responsive answer: width `clamp(220px, 26vw, 340px)`. |
| Size — portrait | **220 × 320px** | Codrops menu / fashion-editorial format. Pick orientation by use case, not by habit. |
| Follow smoothing | **Lerp 0.12** per frame (band 0.10–0.15) | WhatTheFrontend uses 0.15. Framer Motion spring equivalent: stiffness 200, damping 25, mass 0.5. Lower = floatier, higher = tighter. |
| Tilt | **Velocity-driven**, clamped **±6–12°**, easing back to 0 at rest | The recipe's constant −4° is corrected in kind: tilt ∝ horizontal velocity is the signature (playground range 0–22°). A constant few degrees is an acceptable resting tilt / cheap approximation. |
| Enter / exit | Opacity 0→1 with scale **0.85–0.9 → 1**, **0.25–0.35s ease-out** | Row-to-row moves **crossfade** — never fade fully out and back in between adjacent rows. Exit is faster and simpler. |
| Row dimming | Inactive rows to **opacity 0.28–0.3** while one is active | Half the effect, and missing from the original recipe. |
| Active title shift | **8–14px** right, ~0.25–0.3s, optionally brand-accent colour | Arrow highlights with it. Transitions ~0.25–0.3s across the row choreography. |
| Row anatomy | Zero-padded **mono index** (01, 02…), **large title** (40px+ desktop), category, year, ↗ arrow at the right edge, hairline dividers | The list is a typography layout; the preview carries no text. |
| Preview styling | Radius 6–8px, soft drop shadow | A hard shadow makes the floating card feel like a sticker. |
| Positioning | Centred on cursor, or offset up-right; **clamped inside the viewport** either way | Never let the preview slide off-edge at list borders. |
| Palette | Restrained ground (e.g. off-white `#f7f7f5`, ink `#111214`, hairlines ~12%) — images supply the colour | `mix-blend-mode: difference` type over the image is a desktop-only advanced variant (see Performance). |

## Build recipe

One shared preview, one rAF loop that sleeps when no row is active, all images preloaded before first hover, and the fallback modes (touch thumbnails, focus anchor, reduced-motion static) built in — not bolted on. Preview images below are seeded placeholders; replace with preview-sized project images (never full-size originals).

```html
<ul class="hvr-list" id="hvrList">
  <li><a class="hvr-row" href="#work-1" data-img="https://picsum.photos/seed/hvr1/640/440">
    <span class="hvr-idx">01</span>
    <span class="hvr-thumb"><img src="https://picsum.photos/seed/hvr1/112/140" alt=""></span>
    <span class="hvr-title">First Project Title</span>
    <span class="hvr-cat">Branding</span><span class="hvr-year">2026</span>
    <span class="hvr-arrow" aria-hidden="true">↗</span></a></li>
  <li><a class="hvr-row" href="#work-2" data-img="https://picsum.photos/seed/hvr2/640/440">
    <span class="hvr-idx">02</span>
    <span class="hvr-thumb"><img src="https://picsum.photos/seed/hvr2/112/140" alt=""></span>
    <span class="hvr-title">Second Project Title</span>
    <span class="hvr-cat">Web Design</span><span class="hvr-year">2025</span>
    <span class="hvr-arrow" aria-hidden="true">↗</span></a></li>
  <li><a class="hvr-row" href="#work-3" data-img="https://picsum.photos/seed/hvr3/640/440">
    <span class="hvr-idx">03</span>
    <span class="hvr-thumb"><img src="https://picsum.photos/seed/hvr3/112/140" alt=""></span>
    <span class="hvr-title">Third Project Title</span>
    <span class="hvr-cat">Editorial</span><span class="hvr-year">2025</span>
    <span class="hvr-arrow" aria-hidden="true">↗</span></a></li>
</ul>
<div class="hvr-preview" id="hvrPreview" aria-hidden="true"><img id="hvrImg" alt=""></div>
```

```css
.hvr-list { list-style:none; margin:0; padding:0; background:#f7f7f5; color:#111214; }
.hvr-row {
  display:flex; align-items:baseline; gap:20px; padding:26px 4vw; text-decoration:none; color:inherit;
  box-shadow:0 -1px 0 rgba(17,18,20,.12); transition:opacity .3s ease;
}
.hvr-idx { font:500 12px/1 ui-monospace,monospace; opacity:.55; }
.hvr-title { font:600 clamp(26px, 4vw, 44px)/1.1 "Space Grotesk",sans-serif; flex:1; transition:transform .25s ease; }
.hvr-cat, .hvr-year { font:400 13px/1 "Inter",sans-serif; opacity:.6; }
.hvr-arrow { font-size:20px; transition:transform .25s ease; }
.hvr-thumb { display:none; } /* touch / reduced-motion mode shows it (below) */
.hvr-thumb img { width:56px; height:70px; object-fit:cover; border-radius:4px; display:block; }
/* Row choreography: dim the inactive rows, shift the active title */
.hvr-list.is-active .hvr-row { opacity:.29; }
.hvr-list.is-active .hvr-row.is-current { opacity:1; }
.hvr-row.is-current .hvr-title { transform:translateX(10px); }
.hvr-row.is-current .hvr-arrow { transform:translate(3px,-3px); }
.hvr-preview {
  position:fixed; left:0; top:0; width:clamp(220px, 26vw, 320px); aspect-ratio:320/220;
  border-radius:7px; overflow:hidden; pointer-events:none; z-index:60; opacity:0;
  box-shadow:0 24px 60px rgba(10,10,10,.28); will-change:transform;
  transition:opacity .3s ease-out;
}
.hvr-preview img { width:100%; height:100%; object-fit:cover; display:block; }
.hvr-preview.show { opacity:1; }
@media (hover: none) { .hvr-thumb { display:block; } }        /* touch: inline thumbnails */
body.hvr-static .hvr-thumb { display:block; }                 /* reduced motion: same mode */
body.hvr-static .hvr-preview { display:none; }
.hvr-row:focus-visible { outline:2px solid #111214; outline-offset:-2px; }
```

```js
const list = document.getElementById('hvrList');
const preview = document.getElementById('hvrPreview');
const img = document.getElementById('hvrImg');
const rows = [...list.querySelectorAll('.hvr-row')];
const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

// Preload + decode every preview image up front — a swap must never flash white.
rows.forEach((r) => { const im = new Image(); im.src = r.dataset.img; if (im.decode) im.decode().catch(() => {}); });

if (!fine.matches || reduced.matches) {
  document.body.classList.add('hvr-static'); // inline-thumbnail mode; no follower, ever
} else {
  const LERP = 0.12;                       // researched band 0.10–0.15
  let tx = 0, ty = 0, x = 0, y = 0;        // target / current preview centre
  let tilt = 0, lastX = 0, raf = 0, active = false;

  const clampT = () => {                   // keep the preview inside the viewport
    const hw = preview.offsetWidth / 2, hh = preview.offsetHeight / 2, m = 12;
    tx = Math.max(hw + m, Math.min(window.innerWidth - hw - m, tx));
    ty = Math.max(hh + m, Math.min(window.innerHeight - hh - m, ty));
  };
  const loop = () => {
    x += (tx - x) * LERP;
    y += (ty - y) * LERP;
    const vx = x - lastX; lastX = x;       // horizontal velocity drives the tilt
    const targetTilt = Math.max(-10, Math.min(10, vx * 0.45)); // clamp ±6–12°
    tilt += (targetTilt - tilt) * 0.1;     // …and it settles back to 0 at rest
    const s = active ? 1 : 0.9;
    preview.style.transform =
      `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) rotate(${tilt.toFixed(2)}deg) scale(${s})`;
    if (active || Math.abs(tx - x) > 0.3 || Math.abs(ty - y) > 0.3) {
      raf = requestAnimationFrame(loop);
    } else { raf = 0; }
  };
  const wake = () => { if (!raf) raf = requestAnimationFrame(loop); };

  const setCurrent = (row) => {
    rows.forEach((r) => r.classList.toggle('is-current', r === row));
    if (img.getAttribute('src') !== row.dataset.img) img.src = row.dataset.img; // preloaded, so the swap is instant — no flash
  };

  list.addEventListener('pointermove', (e) => { tx = e.clientX; ty = e.clientY; clampT(); wake(); });
  rows.forEach((row) => {
    row.addEventListener('pointerenter', (e) => {
      setCurrent(row);
      list.classList.add('is-active');
      tx = x = e.clientX; ty = y = e.clientY; clampT();
      active = true; preview.classList.add('show'); wake();
    });
    // Keyboard parity: focus reveals the preview ANCHORED beside the row — it does not chase.
    row.addEventListener('focus', () => {
      setCurrent(row);
      list.classList.add('is-active');
      const r = row.getBoundingClientRect();
      tx = x = r.right - preview.offsetWidth / 2 - 24;
      ty = y = r.top + r.height / 2;
      clampT();
      active = true; preview.classList.add('show'); wake();
    });
    row.addEventListener('blur', () => {
      list.classList.remove('is-active');
      active = false; preview.classList.remove('show'); wake();
    });
  });
  list.addEventListener('pointerleave', () => {
    list.classList.remove('is-active');
    active = false; preview.classList.remove('show'); wake();
  });
}
```

Notes on the recipe:

- **Portrait variant:** change `.hvr-preview` to `aspect-ratio: 220/320; width: clamp(180px, 20vw, 220px)` for Codrops-style menus and fashion editorial — same JS, untouched.
- **Clip-wipe variant:** Codrops' original gives each item its own reveal element with an `overflow: hidden` inner wrapper so the image can wipe in. Only take that route when the wipe is the point — it is heavier DOM than the shared element.
- **Crossfade purists:** with preloaded images the single-`img` swap above is instant and flicker-free in practice; if you see any flash on slower devices, stack two `img` layers and alternate their opacity instead of swapping `src`.
- **Blend-mode garnish:** `mix-blend-mode: difference` type (design.dev's signature) forces repaint of the text layer over a moving image — desktop-only, dropped in every fallback mode, as that demo itself does. WebGL bend variants are an order of magnitude heavier — never the default.

## Mode B — Anchored / sliding preview (filmstrip)

The same effect with the opposite motion model, from the **GetLayers "Haldan"** furniture list (Sofas, Chairs, Tables…) in Den Kravchu's reel — researched in `d9-hover-preview.md`, verdict: **a variant of this skill, not a separate one**. Component-library evidence agrees: Nuxt Motion's Hover Image List ships both behaviours as one component with a `revealMode: 'cursor' | 'fixed'` prop. Everything above about typography, colour, row choreography, preload and the accessibility contract applies unchanged — only the preview's mechanics differ.

**How Mode B works:**

- The preview **lives in the layout**: a clipped window beside the list (or above it on small screens) — real estate you design, not an overlay. It needs a **resting state**: the first row's photo, or a neutral brand panel, shown before any hover.
- Inside the window, **all rows' photos are mounted as one vertical strip**. Activating row *i* translates the strip by **−i × windowHeight** so that row's photo arrives in the window. State is the discrete `activeIndex` — there is **no `pointermove` handler, no rAF loop, no lerp, no velocity tilt, no viewport clamping**.
- Travel uses a travel-grade ease (`cubic-bezier(0.76, 0, 0.24, 1)` class) over **~0.5–0.8s**, and the incoming photo **settles from scale ~1.06–1.1 to 1** as it lands. For jumps of more than one row, shorten the travel (or crossfade instead) so skimming the list doesn't scrub the strip back and forth.
- Rows keep the Mode A choreography: inactive rows dim to **0.28–0.3**, the active title shifts **8–14px**, ~0.25–0.3s.
- Keep the window in view on long lists with `position: sticky` — if the window scrolls away, the row↔photo mapping breaks.
- **Touch and keyboard use Mode B by default** (the Nuxt component forces its fixed mode for both): tap or focus sets `activeIndex` exactly as hover does — no special anchored-focus hack needed, the preview is already where those users need it.
- **Reduced motion converts Mode A into Mode B**: under `prefers-reduced-motion`, stop the follower and show this anchored preview with instant / zero-duration-fade swaps and no scale settle (the Nuxt component's documented behaviour). Content parity, no travel.
- Cost profile inverts Mode A's: strictly cheaper per interaction (one transition per row change, zero per-frame writes), but **all photos are mounted at once**, so image weight is the budget — preview-sized files, decoded up front, `translate3d` on the strip only.

```html
<div class="hvrb">
  <div class="hvrb-window" aria-hidden="true">
    <div class="hvrb-strip">
      <img src="sofas.jpg" alt="" decoding="async">
      <img src="chairs.jpg" alt="" decoding="async">
      <img src="tables.jpg" alt="" decoding="async">
    </div>
  </div>
  <ul class="hvrb-list">
    <li><a class="hvrb-row" href="/sofas"><span class="hvrb-title">Sofas</span></a></li>
    <li><a class="hvrb-row" href="/chairs"><span class="hvrb-title">Chairs</span></a></li>
    <li><a class="hvrb-row" href="/tables"><span class="hvrb-title">Tables</span></a></li>
  </ul>
</div>
```

```css
.hvrb { display: grid; grid-template-columns: minmax(240px, 340px) 1fr; gap: 48px; align-items: start; }
.hvrb-window { position: sticky; top: 96px; aspect-ratio: 4 / 3; overflow: hidden; border-radius: 12px; background: #eceae4; }
.hvrb-strip { display: flex; flex-direction: column; will-change: transform;
  transition: transform 0.65s cubic-bezier(0.76, 0, 0.24, 1); }
.hvrb-strip.is-jumping { transition-duration: 0.3s; } /* multi-row jumps: shorter travel */
.hvrb-strip img { flex: none; width: 100%; aspect-ratio: 4 / 3; object-fit: cover;
  transition: transform 0.65s cubic-bezier(0.76, 0, 0.24, 1); }
.hvrb-list { list-style: none; margin: 0; padding: 0; }
.hvrb-row { display: block; padding: 18px 0; text-decoration: none; color: inherit;
  transition: opacity 0.3s ease; }
.hvrb-title { display: inline-block; transition: transform 0.3s ease; }
.hvrb-list.is-active .hvrb-row { opacity: 0.29; }
.hvrb-list.is-active .hvrb-row.is-active { opacity: 1; }
.hvrb-list.is-active .hvrb-row.is-active .hvrb-title { transform: translateX(10px); }
@media (max-width: 760px) { /* window above the list; this mode is the touch default */
  .hvrb { grid-template-columns: 1fr; gap: 20px; }
  .hvrb-window { position: static; }
}
@media (prefers-reduced-motion: reduce) {
  .hvrb-strip, .hvrb-strip img, .hvrb-row, .hvrb-title { transition: none; }
}
```

```js
// Mode B — anchored filmstrip preview. No pointermove, no rAF: state is the active index.
const root = document.querySelector('.hvrb');
if (root) {
  const win = root.querySelector('.hvrb-window');
  const strip = root.querySelector('.hvrb-strip');
  const imgs = strip.querySelectorAll('img');
  const list = root.querySelector('.hvrb-list');
  const rows = list.querySelectorAll('.hvrb-row');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = -1;

  function activate(i) {
    if (i === current) return;
    const jump = current >= 0 && Math.abs(i - current) > 1;
    current = i;
    strip.classList.toggle('is-jumping', jump);
    strip.style.transform = `translate3d(0, ${-i * win.clientHeight}px, 0)`;
    if (!reduced.matches) { // incoming photo settles 1.08 -> 1 as it lands
      const img = imgs[i];
      img.style.transition = 'none';
      img.style.transform = 'scale(1.08)';
      requestAnimationFrame(() => requestAnimationFrame(() => {
        img.style.transition = '';
        img.style.transform = 'scale(1)';
      }));
    }
    rows.forEach((row, j) => row.classList.toggle('is-active', j === i));
    list.classList.add('is-active');
  }

  rows.forEach((row, i) => {
    row.addEventListener('pointerenter', () => activate(i)); // mouse hover
    row.addEventListener('focus', () => activate(i));        // keyboard: same index state
    row.addEventListener('click', () => activate(i));        // touch tap updates the window
  });
  window.addEventListener('resize', () => { // keep the strip aligned to the window height
    if (current >= 0) strip.style.transform = `translate3d(0, ${-current * win.clientHeight}px, 0)`;
  });
  activate(0); // resting state: first row's photo
}
```

**When to choose Mode B over Mode A:** long lists near a page edge, e-commerce category browsing where the photo is the merchandise and deserves a bigger, calmer, editorial window, and any layout where a chasing overlay would cover the text being read. Choose Mode A for short, atmospheric index lists where the follower's playfulness is the point.

## Mobile / touch replacement

- No hover = no floating preview, unanimously. The fallback, in order of quality: **(1) inline thumbnails inside each row** — the recipe's `(hover: none)` mode shows the 56×70 thumb in every row; (2) a centred/static preview on tap or focus; (3) a plain list — acceptable only if rows are fully informative, which they must be anyway.
- Never require hover to reveal the only copy of an image.
- Keep rows fully tappable and the row text complete on touch: index, title, category, year all survive with the preview gone.

## Accessibility

- The preview is decoration: `aria-hidden="true"`, `pointer-events: none`, and **all information in the row text** — links carry full names, never "click here" plus an image.
- `prefers-reduced-motion: reduce`: turn the follower off entirely (the recipe's static mode). If a preview is shown at all, it appears statically beside the row — no lerp, no tilt, no wipe. Thumbnail mode is the researched default.
- Keyboard: `:focus-visible` on a row triggers the same reveal, anchored beside the focused row rather than chasing a pointer that isn't moving — implemented in the recipe for both Tab focus and blur.
- Contrast and dimming: inactive rows at 0.28–0.3 opacity is a *hover-state* treatment while one row is active — ensure the dimmed text is transient (it restores on leave) and that the resting list passes contrast on its own.

## Performance

- One rAF loop, transform-only positioning, and the loop **sleeps** when no row is hovered. Never write styles directly in `pointermove` — update the target, let the tick write.
- The real cost is the preload bargain: every row's image is fetched and decoded up front so swaps never flash. Mitigate with preview-sized images (not full-size originals) and, for long lists, lazy-preloading after initial render.
- `mix-blend-mode: difference` over a moving image repaints the text layer continuously — treat it as desktop garnish, off in fallbacks.
- Keep the preview ≤ ~340px wide: larger floats repaint more per frame and start covering the text they are meant to preview.

## Do / Don't

- ✅ Do preload and decode all preview images before the first hover.
- ✅ Do choreograph the rows — dim inactive to ~0.3, shift the active title 8–14px — the list animating is half the effect.
- ✅ Do make tilt velocity-driven and let it settle to flat at rest; clamp the preview inside the viewport.
- ✅ Do give focus the same reveal as hover, anchored to the row.
- ❌ Don't fetch or decode an image on hover — the white flash kills the effect.
- ❌ Don't keep a constant rotation as the main tilt, hide essential content in the preview, or let the preview reflow the list.
- ❌ Don't run the follower on touch or for reduced-motion users — ship the thumbnail mode instead.

## Combination notes

- Pairs well with: Text Roll on Hover in the same list's nav (quiet pointer detail, different viewport role), Scroll Text Reveal in a manifesto above the list, Magnetic Button on the section's one CTA *below* the list (separated, not adjacent), FLIP Animation if the same index also needs category filtering (filter reorders the rows; the reveal still works per row).
- Clashes with: Image Trail (two cursor followers, one pointer), Dock Magnification at the bottom of the same viewport, Cover Flow in the same section (two competing "one image at a time" systems), Holographic Card grids (3D tilt everywhere at once).
- Page budget: a supporting section effect. It never counts as the hero effect — the hero keeps its own single big effect (Scrolltelling, Liquid Metal, Image Sequence on Scroll).

## What changed from the original pack recipe

Researched corrections baked into this skill (full evidence in the pack's research file `14-hover-image-reveal.md`): the constant −4° rotation **corrected to velocity-driven tilt** (clamped ~±6–12°, settling to 0 — the signature feel); the **row choreography added** (inactive rows dim to 0.28–0.3, active title shifts 8–14px — the recipe omitted it entirely); a **portrait format added** (220×320, Codrops) beside the confirmed landscape canon, with a responsive 220–340px width clamp; enter/exit specified (scale 0.85–0.9→1 over 0.25–0.35s ease-out, crossfade between rows); and the missing operational rules added — preload/decode up front, viewport clamping, keyboard-focus reveal, touch = inline thumbnails, reduced motion = static thumbnail mode. Confirmed as-is: one shared fixed preview with `pointer-events: none` and opacity 0, the 320×220 landscape size, lerp 0.12 in an rAF loop (wild band 0.10–0.15), the title + category + arrow row anatomy (extended with mono index and year), and "not too big, never cover the text".

- **GetLayers reel check (2026-12-10):** Den Kravchu's "Hover Preview" (Haldan) was researched against this skill (research file `d9-hover-preview.md`) — verdict: **a variant, not a separate skill**. It is now documented above as **Mode B — Anchored / sliding preview (filmstrip)**: same list, same row choreography, opposite motion model (index-driven strip in a layout window instead of a cursor follower).
