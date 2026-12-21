---
name: reveal-footer
description: "Build a reveal footer (curtain footer) \u2014 the page's main content slides up at the end of scroll to uncover a footer parked behind it, designed as a destination with a giant contact line. Use for the closing section of agency, portfolio and studio landing pages. Hard limits: footer must be shorter than the viewport, curtain disabled below 768px, and never reveal a generic link-dump footer."
---

# Reveal Footer

The footer sits parked behind the page. As the visitor reaches the bottom, the main content — a solid, opaque panel with rounded bottom corners and a soft shadow — slides up and uncovers it, like a curtain lifting on a stage. The reveal itself is pure layout: the footer was always there, and scroll uncovers it 1:1. There is no tween on the reveal; the polish is an optional, subtle rise of the footer's inner content as it appears.

This skill is one effect only. For a full page, combine it with at most 3–4 other effects from the pack (one hero effect maximum), and let this be the page's closing move — nothing comes after it.

## When to use

- The end of an agency, studio, portfolio or product landing page where the footer is designed as a closing statement: one giant contact line ("Let's talk", a huge email), a status row, then quiet link columns.
- Pages with enough scroll height that the reveal feels earned, and a strong colour contrast between page and footer (light page → dark footer, or the reverse) so the uncovering reads as an event.
- As the standard footer treatment for pages built with this pack — it replaces the ordinary "page just ends" footer.

## When NOT to use

- The footer is a generic utilitarian link dump. Every reference agrees: revealing an ordinary footer is an anti-climax — the mechanic promises a destination.
- The footer is taller than the viewport (stacked mobile footers almost always are). A too-tall footer shows its bottom first or clips its top and reads as a bug, not an effect.
- Short pages with little scroll — the curtain needs travel to register.
- Page and footer share the same background colour — with no contrast flip, nothing appears to be revealed.
- The main content has any transparency: the parked footer bleeds through mid-page and the illusion is gone.

## Reference examples (researched 2026-12-10)

- **Design Lounge — Curtain reveal footer** (the most complete public spec: `position: sticky; bottom: 0` footer, 600px tall, 36px rounded curtain edge, giant Archivo Black contact line, CSS scroll-driven inner rise): https://www.designlounge.live/p/footer-curtain-reveal
- **Living with Prompts — Sticky footer reveal** (live on its own site; the legacy `fixed` route with JS-measured margin, inner parallax ~60px, opacity 0.30 → 1): https://livingwithprompts.com/resources/effects/sticky-footer-reveal/
- **CodePen — Fixed Footer Reveal, Thomas Bobs** (minimal canonical version of the original recipe's mechanism): https://codepen.io/thomasbobs/embed/preview/KGyvMx?default-tabs=css%2Cresult&
- Supporting: Hongkiat CSS-only sticky footer tutorial https://www.hongkiat.com/blog/css-only-on-scroll-reveal/ · GetAstroThemes Covena docs (footer reveal gated ≥768px and footer shorter than window) https://docs.getastrothemes.com/covena/customization/footer/

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Implementation | **`position: sticky; bottom: 0`** footer in normal flow after `<main>` | The researched correction to the original `fixed` recipe: no JS height measurement, no spacer margin, correct tab order, immune to mobile viewport-height bugs. |
| Main panel | `position: relative; z-index: 1`, **fully opaque** background | Any transparency lets the footer bleed through mid-page. |
| Footer layer | `z-index: 0`, tucked under main's rounded corners with `margin-top: -36px` | Sits behind the curtain edge. |
| Footer height | **Content-driven and fixed** (references: 600px destination footer; 200px small; 100px minimal) — **always < 100vh** | 60vh from the original recipe is a reasonable middle, but measure the real content; never assume. Hard rule: shorter than the viewport or the curtain is disabled. |
| Curtain edge | Main's bottom corners rounded **36px** desktop / **24px** mobile, shadow `0 24px 40px -16px rgba(8,20,14,.55)` onto the footer | The rounded, shadowed edge is what makes it read as a curtain rather than a seam. Footer `padding-top` = radius + 40px. |
| Inner parallax (optional polish) | `translateY(40–60px)`, `opacity .25–.30 → 1`, optional `scale(.97)`, **linear**, scroll-linked over the reveal range | Via CSS `animation-timeline: scroll(root)` inside `@supports`; without support the content sits at rest — graceful, no JS, no scroll listener. |
| Giant contact line | Archivo Black (or the page's display black), `clamp(46px, 8.8vw, 116px)`, line-height 0.9, tracking −0.035em, two lines, second line in the single accent | One `<a>` inside one `<h2>`. Everything else in the footer stays ≤16px so the display line is the only voice. |
| Footer meta type | Sitemap headings 11px / 600 / +0.14em uppercase; links 15px / 1.5; legal 12px | Small mono or uppercase meta row (local time, availability dot) is the pattern. |
| Colour | Strong contrast flip: page `#F1EEE6` bone → footer deep green `#13261D`, footer text `#EDEFE6`, secondary `#A9B8AC`, **one** accent (lime `#D4F35A`) for line 2, the email pill and hovers only | Set `html { background: <footer colour> }` so overscroll rubber-banding shows the footer colour, not white. |
| Footer micro-interactions | Hover transitions 160ms (fast) / 320ms (mid), `cubic-bezier(.16,1,.3,1)` | e.g. email pill arrow `translateX(4px) rotate(-45deg)` in 320ms. |
| Enable gate | **≥768px wide AND footer height < viewport height** | Below the gate the footer is a normal static block (see Mobile). |

## Build recipe

Structure: `<main>` is the curtain — relative, opaque, rounded bottom corners, shadow. `<footer>` follows it in the DOM, sticky at the bottom, one layer below. A tiny JS guard measures the real footer and only enables the curtain when it fits; the inner rise is pure CSS scroll-driven animation with a static fallback.

```html
<main class="curtain-main">
  <!-- the whole page -->
  <section class="last-section">…</section>
</main>

<footer class="reveal-footer" id="siteFooter">
  <div class="reveal-footer-inner reveal">
    <p class="rf-status"><span class="rf-dot"></span> Available for new projects</p>
    <h2 class="rf-big"><a href="mailto:hello@example.com">Let's talk —<br><span>hello@example.com</span></a></h2>
    <nav class="rf-cols" aria-label="Footer">
      <div><h3>Studio</h3><a href="#">Work</a><a href="#">About</a><a href="#">Contact</a></div>
      <div><h3>Socials</h3><a href="#">Instagram</a><a href="#">LinkedIn</a><a href="#">X</a></div>
    </nav>
    <p class="rf-legal">© 2026 Studio Name — All rights reserved</p>
  </div>
</footer>
```

```css
html { background: #13261d; } /* overscroll shows the footer colour */
body { background: #13261d; margin: 0; }

.curtain-main {
  position: relative; z-index: 1;
  background: #f1eee6;               /* fully opaque — non-negotiable */
  border-radius: 0 0 36px 36px;
  box-shadow: 0 24px 40px -16px rgba(8, 20, 14, .55);
}

.reveal-footer {
  z-index: 0;
  background: #13261d; color: #edeFe6;
  padding: 76px 40px 40px;           /* top = 36px radius + 40px air */
}
/* Curtain ON — added by the JS guard only when it fits (see JS block) */
.reveal-footer.is-curtain {
  position: sticky; bottom: 0;
  margin-top: -36px;                 /* tucks under main's rounded corners */
}
.reveal-footer-inner { max-width: 1200px; margin: 0 auto; }

.rf-big { font-family: "Archivo Black", sans-serif; font-size: clamp(46px, 8.8vw, 116px);
  line-height: .9; letter-spacing: -.035em; margin: 24px 0 48px; }
.rf-big a { color: inherit; text-decoration: none; }
.rf-big span { color: #d4f35a; }     /* the one accent, line 2 only */
.rf-status { font-size: 12px; text-transform: uppercase; letter-spacing: .14em; color: #a9b8ac; }
.rf-dot { display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: #d4f35a; margin-right: 8px; }
.rf-cols { display: grid; grid-template-columns: repeat(4, 1fr); gap: 24px; }
.rf-cols h3 { font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: .14em; color: #a9b8ac; }
.rf-cols a { display: block; font-size: 15px; line-height: 1.5; color: #edefe6; text-decoration: none;
  transition: color 160ms cubic-bezier(.16,1,.3,1); }
.rf-cols a:hover { color: #d4f35a; }
.rf-legal { font-size: 12px; color: #a9b8ac; margin-top: 40px; }

/* Inner rise — scroll-driven, progressive enhancement only */
@supports (animation-timeline: scroll()) {
  .reveal {
    animation: rf-rise linear both;
    animation-timeline: scroll(root);
    animation-range: calc(100% - 600px) 100%; /* the last 600px of scroll */
  }
  @keyframes rf-rise {
    from { transform: translateY(48px) scale(.97); opacity: .25; }
    to   { transform: translateY(0) scale(1); opacity: 1; }
  }
}

@media (max-width: 767px) {
  .curtain-main { border-radius: 0 0 24px 24px; }
  .reveal-footer { padding: 56px 20px 32px; }
  .rf-cols { grid-template-columns: 1fr 1fr; }  /* 2×2 sitemap */
}
@media (prefers-reduced-motion: reduce) {
  .reveal { animation: none; }
  .rf-cols a { transition-duration: 1ms; }
}
```

```js
// Curtain guard: enable the sticky reveal ONLY where it can work —
// wide enough screen AND a footer shorter than the viewport.
// Otherwise the footer stays a normal static block (the mobile pattern).
const footer = document.getElementById('siteFooter');

function fitCheck() {
  const fits = window.innerWidth >= 768 && footer.offsetHeight < window.innerHeight;
  footer.classList.toggle('is-curtain', fits);
}

let resizeTimer = 0;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(fitCheck, 150); // debounced — heights change with fonts/orientation
});
window.addEventListener('load', fitCheck);
fitCheck();
```

Notes on the recipe:

- **Why sticky, not fixed:** the original recipe's `fixed` footer + `margin-bottom` spacer works (CodePen and Living with Prompts prove it), but the margin must exactly equal the footer height, measured in JS and re-measured on resize — and `fixed` breaks with mobile browser chrome, where `100vh` is not the visible height. `sticky; bottom: 0` keeps the footer in flow: no spacer, no measurement for layout, and DOM/tab order stays page-then-footer.
- **The guard is layout insurance, not the effect:** if fonts load late and the footer grows past the viewport, the class drops and the footer becomes static instead of clipping. That failure mode is the whole point.
- **One `<footer>` only:** keep a single body-level footer (the contentinfo landmark). Do not nest a second footer inside `<main>`.
- **Legacy fixed variant:** if a project cannot use sticky (rare wrapper constraints), use the CodePen pattern — footer `position: fixed; bottom: 0; z-index: 0`, main `position: relative; z-index: 1` with `margin-bottom` set from JS to `footer.offsetHeight` on load and debounced resize. Never hard-code the margin.

## Mobile / touch replacement

- **Curtain OFF below 768px** (Design Lounge cuts at 640px; Covena and Living with Prompts agree on ~768px): the footer becomes `position: relative`, a normal block at the end of the page. Mobile footers stack, grow tall, and would exceed the viewport — the #1 pitfall of this effect.
- In static mode: sitemap collapses to 2×2, curtain radius drops to 24px, gutters shrink (56px → 20px in the reference). The giant contact line and colour flip stay — the *design* survives, only the mechanic goes.
- The same static fallback applies at any width when the footer measures taller than the viewport (the JS guard handles it).
- Never ship the `fixed` variant on mobile: dynamic toolbars change the visible viewport mid-scroll, so a fixed footer's top can jump or hide.

## Accessibility

- Sticky keeps natural DOM order, so keyboard tab order reaches footer links only after the page content — in order, and visible when focused. The `fixed` + negative z-index variants can leave links focusable while covered and invisible; avoid them.
- `prefers-reduced-motion: reduce`: the curtain itself is layout, not animation, so it **stays**; remove only the inner rise/parallax and any smooth-scroll behaviour (the reference sets footer transitions to 1ms and drops the `.reveal` animation).
- The giant contact line is a real `<a>` inside an `<h2>` — keep it a working mailto/link, not a decorative div, and keep its contrast at footer-text levels (reference: 14.6:1 for primary text, 8.1:1 for secondary).
- Focus styles inside the dark footer must be visible against the footer colour, not the page colour.

## Performance

- The cheapest effect in the pack: in the sticky + CSS scroll-driven version there are **zero scroll listeners** and the only JS is a load/resize fit check. No layout thrash, no repaint beyond normal scroll compositing.
- The fixed variant costs one height measurement on load + debounced resize if the margin is not hard-coded.
- Keep footer media light: a `fixed`/sticky footer layer is painted even while covered, so heavy video or WebGL down there is a standing paint/memory cost on low-end phones. A large soft shadow on the moving main panel also repaints through the reveal — the token shadow is sized to stay cheap.

## Do / Don't

- ✅ Do design the footer as a destination: status row → giant contact line → quiet sitemap → legal row.
- ✅ Do flip the colour hard between page and footer, and set `html` background to the footer colour for overscroll.
- ✅ Do measure the footer and gate the curtain on "shorter than the viewport".
- ✅ Do round and shadow the main panel's bottom edge — the curtain needs a visible lip.
- ❌ Don't reveal a generic link dump — the anti-climax kills the page's ending.
- ❌ Don't use the `fixed` route with a hard-coded spacer margin; heights change with fonts and content.
- ❌ Don't let the main panel be transparent anywhere, and don't let page and footer share a background colour.
- ❌ Don't force the curtain on mobile or on a taller-than-viewport footer — static is the correct fallback, not a compromise.

## Combination notes

- Pairs well with: Magnetic Button (the giant contact line's email pill is a natural single magnetic target — on desktop only), Text Roll on Hover (footer link columns), Scroll Text Reveal (a manifesto just above the footer builds into the reveal), Pinning (a pinned finale section hands off cleanly to the curtain).
- Clashes with: Horizontal Scroll as the last section (axis change plus curtain reads as two endings — end on one or the other), Curved Wipe Transition over-used on the same page (the page already has one big "reveal" gesture at its end), any second footer-like block (newsletter band + reveal footer = two closings).
- Page budget: this is the closing treatment, not a hero effect — it spends none of the first-viewport budget and should be the last effect the visitor meets.

## What changed from the original pack recipe

Researched corrections baked into this skill (full evidence in the pack's research file `16-reveal-footer.md`): the implementation is **corrected from `position: fixed` to `position: sticky; bottom: 0`** — no JS height measurement, no spacer margin, correct tab order, no mobile viewport bugs; footer height corrected from an assumed 60vh to content-driven and measured, with the hard rule "shorter than the viewport" promoted from a don't-exceed-70vh guideline; the mobile warning strengthened into an explicit gate (curtain disabled ≤640–768px and whenever the footer is too tall, static fallback instead). Added from research: the inner parallax (translateY 40–60px, opacity .25–.30 → 1, optional scale .97, CSS scroll-driven), the curtain edge treatment (36px/24px rounded corners + shadow, footer tucked −36px), the giant contact-line type spec, the contrast-flip colour system, and `html` background set to the footer colour. Confirmed as-is: the core mechanism (footer parked at z-index 0 behind a relative, opaque, z-index 1 main) and the warning to check mobile carefully.
