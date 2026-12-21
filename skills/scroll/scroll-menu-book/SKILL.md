---
name: scroll-menu-book
description: "Build a scroll-driven 3D book whose leaves turn as the user scrolls \u2014 restaurant menu, product catalogue, lookbook, event programme, portfolio or annual report. Each leaf has front/back faces, section height viewport*(1+pages*0.8), smoothed progress lerp 0.09, per-leaf eased turn with sin(pi*t) lift, bend and darkening, flat leaves rendered with NO transform/depth for pixel-sharp text, only the top leaf of each pile drawn, whole-pixel recentring closed vs open spread, chapter chips that smooth-scroll to spreads, hover peek, and a phone pin-end pull-up. CSS 3D transforms only, no WebGL. Never gate prices/content behind finishing the scroll, never blur resting text with a permanent transform."
---

# Scroll Menu Book

A printed object on a web page. The visitor scrolls and the book does what a
hand would do: the cover lifts, a leaf rises, bends in the middle of its arc,
darkens as it turns away from the light, and settles flat on the other pile.
Resting pages are not 3D at all — they are plain flat DOM, so type is as sharp
as anywhere else on the site. Only the one leaf currently in the air pays for
`transform-style: preserve-3d`, perspective and shading.

The name says menu because that is the sharpest use case — a menu *is* a book
people already know how to read — but nothing here is food-specific. The same
mechanism serves a product catalogue, a fashion lookbook, a theatre programme,
a hotel services directory, a portfolio or a short annual report. Swap the
chapter names and the page content; the physics stays.

This is one effect. On a full page combine it with at most 3–4 other effects
from the packs (one hero effect maximum), and let the book be the hero.

## When to use

- Content that is genuinely paginated in real life: menu, catalogue, lookbook,
  programme, price list, brochure, short report — 4 to 10 leaves (8–20 faces).
- A brand story where "open the book" is the metaphor and each spread is a
  chapter the visitor should read in order, but may also jump between.
- Pages where the copy must stay real, selectable, indexable DOM text — prices,
  allergens, sizes, dates — not baked into images or a canvas.
- A single strong centrepiece section, with ordinary flat sections before and
  after it for booking, ordering, contact and legal copy.

## When NOT to use

- Long documents. Past ~10 leaves the scroll distance becomes a chore and the
  pile illusion needs more leaves than anyone will turn. Use a normal list.
- Content people scan, filter or search (large catalogues, comparison tables).
  A book forces sequence; search-and-filter forces the opposite.
- When every spread must be visible at once for comparison, or when the page
  is conversion-first and the primary CTA would sit behind a page turn.
- As decoration around content that is not paginated. A book that turns to
  reveal three generic marketing paragraphs reads as a gimmick.
- If you cannot keep resting text transform-free (see tokens) — a permanently
  transformed, slightly soft menu is worse than a flat one.

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Leaves | **4–10** (cover + content leaves) | Each leaf = 2 faces. Below 4 it is a card flip; above 10, scroll fatigue. |
| Section height | **`100svh * (1 + pages * 0.8)`** | One viewport to arrive, then 0.8 viewport of scroll per leaf turn. 6 leaves ≈ 580svh. |
| Sticky stage | `position: sticky; top: 0; height: 100svh` inside the tall section | Native scroll stays the source of truth; no scroll-jacking library required. |
| Progress smoothing | **lerp 0.09** per animation frame toward raw scroll progress | `smooth += (raw - smooth) * 0.09`. Heavy paper feel; 0.15+ feels like a slideshow, 0.05 feels laggy. |
| Per-leaf turn | Leaf `i` turns over progress window `[i, i+1]` in leaf units; `t = clamp(progress - i, 0, 1)`, then eased | Turns are sequential, never overlapping by more than the smoothing tail. |
| Turn easing | `easeInOutCubic` (or `t*t*(3-2t)` smoothstep) | Slow lift, fast middle, gentle landing — like paper, not a door. |
| Rotation | `rotateY(-180deg * eased)` about the spine (`transform-origin: left center` for a right-hand leaf) | Sign flips if the spine is on the other side; keep one convention. |
| Lift | `translateZ(sin(pi * t) * 46px)` plus slight `translateY(-sin(pi*t) * 6px)` | The leaf rises off the pile mid-turn and settles back. `sin(pi*t)` is 0 at both rests, 1 mid-arc. |
| Bend | Inner wrapper `rotateY(sin(pi*t) * -7deg)` with origin at the fore-edge, or a two-segment leaf | Fakes paper flex. Keep ≤8deg or text visibly warps. |
| Darkening | Shade overlay opacity `sin(pi*t) * 0.28` on the turning leaf; spine gradient always present | Light falls off as the face turns away. Overlay is a plain div, cheaper than filters. |
| Flat-leaf rule | **Resting leaves: no `transform`, no `translateZ`, no `will-change`** | Any permanent transform forces a compositing layer and softens text. Flat = pixel-sharp. |
| Pile rendering | **Only the top leaf of the left pile and top leaf of the right pile are drawn** (`visibility: hidden` beneath) | Buried leaves cost paint and show through at edges. Two faces + turning leaf is the whole render. |
| Recentring | Book x-offset interpolates closed (centred single page) ↔ open (centred spread), **rounded to whole px** | Fractional offsets shimmer text during the shift. `Math.round()` every frame. |
| Perspective | `perspective: 1600px` on the stage; `perspective-origin: 50% 42%` | Slightly above centre reads as looking down at a table. Below 1000px turns look like doors. |
| Page size | `min(88vw, 520px)` wide per page desktop; aspect ≈ 1 : 1.35 (portrait) | Two pages + spine must fit with margins; cap height at `78svh`. |
| Chapter chips | One chip per spread; click smooth-scrolls to that spread's scroll offset | Chips are real `<button>`s; active chip follows smoothed progress. |
| Hover peek | Pointer over fore-edge lifts next leaf `rotateY(-9deg)` over 240ms | Precise pointers only; never on touch. A promise, not a turn. |
| Phone pin-end | At section end, stage releases with a **pull-up**: book scales to 0.94 and fades as next section slides over | Prevents the hard sticky-release jump on small screens. |
| Spine shadow | 24–40px gradient each side of the fold, `rgba(0,0,0,.18)` → transparent | Sells the gutter. Static gradient, never animated per frame. |

## Build recipe

Structure: a tall section, a sticky stage, a book, leaves with two faces, and
chapter chips. Content is authored once as spreads in HTML; JS only moves
leaves. Order faces so leaf `i` front = right page of spread `i`, leaf `i`
back = left page of spread `i+1`.

```html
<section class="book-section" id="menu">
  <div class="book-stage">
    <nav class="book-chapters" aria-label="Chapters">
      <button data-spread="0">Cover</button>
      <button data-spread="1">Starters</button>
      <button data-spread="2">Mains</button>
      <button data-spread="3">Desserts</button>
    </nav>
    <div class="book" id="book">
      <div class="leaf" data-leaf="0">
        <div class="face face-front"><!-- cover --></div>
        <div class="face face-back"><!-- inside cover / starters left --></div>
        <div class="leaf-shade" aria-hidden="true"></div>
      </div>
      <div class="leaf" data-leaf="1">
        <div class="face face-front"><!-- starters right --></div>
        <div class="face face-back"><!-- mains left --></div>
        <div class="leaf-shade" aria-hidden="true"></div>
      </div>
      <!-- one .leaf per turn; last leaf back = back cover -->
    </div>
    <p class="book-hint">Scroll to turn the pages</p>
  </div>
</section>
```

```css
.book-section { position: relative; } /* height set by JS: 100svh*(1+pages*0.8) */
.book-stage {
  position: sticky; top: 0; height: 100svh;
  display: grid; place-items: center;
  perspective: 1600px; perspective-origin: 50% 42%;
  overflow: hidden;
}
.book {
  position: relative;
  width: min(88vw, 1040px);           /* two pages */
  height: min(78svh, 720px);
  transform-style: preserve-3d;
}
.leaf {
  position: absolute; top: 0; left: 50%;
  width: 50%; height: 100%;
  transform-origin: left center;      /* the spine */
  transform-style: preserve-3d;
}
.leaf.is-flat { transform: none; will-change: auto; } /* resting: pixel-sharp */
.face {
  position: absolute; inset: 0;
  backface-visibility: hidden;
  background: #f7f2e7; color: #1d1a14;
  padding: clamp(20px, 4vw, 44px);
  overflow: hidden;
}
.face-back { transform: rotateY(180deg); }
.leaf-shade {
  position: absolute; inset: 0; pointer-events: none;
  background: linear-gradient(90deg, rgba(0,0,0,.35), rgba(0,0,0,.05));
  opacity: 0;
}
.book-chapters { position: absolute; top: 20px; left: 50%; transform: translateX(-50%);
  display: flex; gap: 8px; z-index: 5; }
.book-chapters button[aria-current="true"] { font-weight: 700; text-decoration: underline; }
```

```js
// SCROLL MENU BOOK — scroll turns leaves; resting leaves stay flat and sharp.
const section = document.querySelector('.book-section');
const book = document.getElementById('book');
const leaves = [...book.querySelectorAll('.leaf')];
const chips = [...document.querySelectorAll('.book-chapters button')];
const PAGES = leaves.length;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function sizeSection() {
  section.style.height = `${window.innerHeight * (1 + PAGES * 0.8)}px`;
}
sizeSection();
addEventListener('resize', sizeSection);

function rawProgress() {
  const rect = section.getBoundingClientRect();
  const travel = section.offsetHeight - window.innerHeight;
  return clamp01(-rect.top / Math.max(1, travel)) * PAGES; // in leaf units
}

let smooth = rawProgress();
let raf = null;

function render() {
  const p = smooth; // 0 = closed cover, PAGES = back cover
  leaves.forEach((leaf, i) => {
    const t = clamp01(p - i);
    const shade = leaf.querySelector('.leaf-shade');
    // Only the top leaf of each pile is drawn; buried leaves are hidden.
    const isTopRight = i === Math.floor(p) && t < 1;
    const isTopLeft = i === Math.ceil(p) - 1 && t > 0;
    const turning = t > 0 && t < 1;
    leaf.style.visibility = (isTopRight || isTopLeft || turning) ? 'visible' : 'hidden';
    if (!turning) {
      // Flat rest state: NO transform, NO depth — text stays pixel-sharp.
      leaf.classList.add('is-flat');
      leaf.style.transform = t >= 1 ? 'rotateY(-180deg)' : '';
      // A fully turned leaf rests on the left pile; keep it flat by mirroring
      // via the back face instead of holding a live transform where possible.
      if (t >= 1) leaf.style.transform = 'rotateY(-180deg)';
      leaf.style.zIndex = t >= 1 ? String(i) : String(PAGES - i);
      shade.style.opacity = '0';
      return;
    }
    leaf.classList.remove('is-flat');
    const e = easeInOut(t);
    const lift = Math.sin(Math.PI * t); // 0 at rests, 1 mid-arc
    leaf.style.zIndex = String(PAGES + 1); // turning leaf above both piles
    leaf.style.transform =
      `translateZ(${lift * 46}px) translateY(${-lift * 6}px) ` +
      `rotateY(${-180 * e}deg)`;
    shade.style.opacity = String(lift * 0.28); // darken away from the light
  });
  // Recentre: closed book sits right-of-centre, open spread is centred.
  // Whole pixels only, or resting text shimmers during the shift.
  const openness = clamp01(p) * clamp01(PAGES - p + 1);
  const pageW = book.offsetWidth / 2;
  const x = Math.round(-pageW / 2 * (1 - Math.min(1, openness)));
  book.style.transform = `translateX(${x}px)`;
  const spread = Math.round(p);
  chips.forEach((c, i) => c.toggleAttribute('aria-current', i === spread));
}

function tick() {
  const target = rawProgress();
  smooth += (target - smooth) * 0.09; // heavy-paper smoothing
  if (Math.abs(target - smooth) < 0.0005) smooth = target;
  render();
  raf = Math.abs(target - smooth) > 0.0005 ? requestAnimationFrame(tick) : null;
}
function wake() { if (!raf && !reduced) raf = requestAnimationFrame(tick); }
addEventListener('scroll', wake, { passive: true });
render(); wake();

// Chapter chips smooth-scroll to the spread's scroll offset.
chips.forEach((chip) => chip.addEventListener('click', () => {
  const spread = Number(chip.dataset.spread);
  const top = section.offsetTop +
    (section.offsetHeight - window.innerHeight) * (spread / PAGES);
  scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
}));

// Hover peek: fore-edge hover promises the next turn (precise pointers only).
if (matchMedia('(pointer: fine)').matches && !reduced) {
  book.addEventListener('pointermove', (e) => {
    const r = book.getBoundingClientRect();
    const nearEdge = e.clientX > r.right - 56 && e.clientX < r.right;
    const next = leaves[Math.floor(smooth)];
    if (next && clamp01(smooth - Math.floor(smooth)) === 0) {
      next.style.transition = 'transform 240ms ease';
      next.style.transform = nearEdge ? 'rotateY(-9deg)' : '';
    }
  });
  book.addEventListener('pointerleave', () => render());
}
```

Notes on the recipe:

- **Bend** is the one flourish left as an exercise in layering: wrap each face
  in an inner div and apply `rotateY(sin(pi*t) * -7deg)` to it during the turn,
  origin at the fore-edge. Add it only after the base turn reads well; bend
  without lift looks like a hinge, lift without bend looks like a door.
- **Fully turned leaves** rest mirrored on the left pile. If holding
  `rotateY(-180deg)` softens that page's text in your browser, swap the resting
  left page to a separate flat element and hide the leaf — the rule that
  matters is *resting text carries no live transform*, however you achieve it.
- **Phone pin-end pull-up:** in the last 12% of section travel, scale the book
  to `0.94` and fade the hint, so the sticky release reads as the book being
  put down while the next section arrives. On desktop the same release is
  usually fine unadorned.
- **Images on pages:** use `loading="lazy"` and fixed aspect boxes; a page
  whose image loads mid-turn must not reflow the leaf.

## Mobile / touch replacement

- One page, not a spread: below ~720px show a single page width
  (`width: min(92vw, 460px)`), leaves turn about the left edge, and the
  recentring offset is zero. Type gets the full width instead of half.
- Scroll is already the touch input — no swipe handler, no drag-to-turn.
  Fighting native scroll momentum with a custom gesture always loses.
- Shorten the travel: `0.65` viewport per leaf on phones (thumb scrolls are
  shorter than wheel scrolls), keeping the same lerp so the paper still feels
  heavy.
- Chapter chips become a horizontally scrollable row pinned under the stage
  top; tap targets ≥44px. Hover peek is disabled — there is no hover.
- Keep the pin-end pull-up (scale 0.94 + fade) so the book hands over to the
  booking/contact section without a sticky-release jump.

## Accessibility

- `prefers-reduced-motion: reduce` is mandatory: no smoothed lag, no lift,
  bend, darkening or peek. Leaves swap instantly at spread boundaries (or the
  section becomes a plain stacked list of spreads) and chip jumps are instant
  (`behavior: 'auto'`). Content order in the DOM is reading order either way.
- All page copy is real DOM text — selectable, zoomable, screen-reader
  readable in source order. Never render menu text into images to make the
  turn easier.
- Chapter chips are real buttons with `aria-current` on the active spread, so
  keyboard and assistive-tech users can jump without scrolling 580svh.
- The tall scroll section must not trap anyone: content after the book is
  reachable by normal scrolling, and a visible "skip to booking/contact" link
  before the section is good practice on long books.
- Focus must never land on a hidden buried leaf: buried leaves are
  `visibility: hidden`, which also removes their links from tab order. Check
  any links inside pages still work on the top leaves.

## Performance

- The render set is tiny by design: two resting faces + one turning leaf.
  Buried leaves are `visibility: hidden` and cost no paint.
- Animate only `transform` and the shade overlay's `opacity`. No filters, no
  box-shadow animation, no `background-position` shading per frame.
- The rAF loop runs only while smoothed progress is still catching up, then
  stops. A resting book costs zero frames.
- `will-change: transform` belongs on the turning leaf only, added at turn
  start and removed at rest — permanent `will-change` on every leaf recreates
  exactly the soft-text layer problem the flat-leaf rule exists to avoid.
- Cap page images to the rendered size (≤2× for retina); a book of 20
  full-resolution photos is a download problem disguised as a design.

## Do / Don't

- ✅ Do keep resting leaves transform-free and buried leaves hidden; sharp text
  is the whole point of building this in DOM instead of WebGL.
- ✅ Do use `sin(pi*t)` for lift, bend and darkening so every flourish is zero
  at both rests and peaks mid-arc.
- ✅ Do round recentring to whole pixels and give every spread a chapter chip.
- ✅ Do generalise the content (catalogue, lookbook, programme) before
  generalising the physics.
- ❌ Don't gate prices, booking or contact behind finishing the book; the
  section after it must be reachable and the chips must jump.
- ❌ Don't overlap turns, add page-curl shaders, or chase realism past the
  point where text warps.
- ❌ Don't hijack scroll, add drag-to-turn on touch, or make the section
  taller than `1 + pages*0.8` viewports to feel "cinematic".
- ❌ Don't put essential copy only on a back face that a reduced-motion or
  no-JS visitor would never see — DOM order must tell the whole story.

## Combination notes

- Start from the **3d-product-site-playbook** router to decide whether the
  book is the hero or a mid-page chapter, and what may sit beside it.
- Pairs well with: `magnetic-button` (the one booking/order CTA after the
  book), `scroll-text-reveal` (a manifesto line before the cover),
  `reveal-footer` (the book closes, the footer is revealed),
  `image-trail` used sparingly in a flat section elsewhere.
- Clashes with: `gallery-corridor-walk` and `3d-page-flythrough` (three
  scroll-driven spatial metaphors on one page is two too many),
  `horizontal-scroll` (competing scroll directions), `stacking-cards` for the
  same content (pick one paginated metaphor).
- Page budget: the book is the heavy, hero effect. Everything else stays light
  DOM, and the sections before/after it should be deliberately plain.

## Source note

Mechanism inspired by the alagappan567 showcase repositories (scroll-driven
menu-book concept); source is private. This skill is an original
implementation written from the observed behaviour — no source text, assets or
brand material copied, and no brand defaults baked in.
