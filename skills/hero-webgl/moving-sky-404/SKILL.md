---
name: moving-sky-404
description: "Build a moving-sky 404 page \u2014 the error page as a living landscape painting: a full-viewport illustrated sky, CSS clouds drifting on three depth planes, the 404 numerals as part of the scene, and one quiet way home. Use for the 404/error page of a brand, portfolio, studio or content site that wants being lost to feel calm. Pure CSS, zero JS required; never delay or block the home link, and freeze to the composed still painting under reduced motion."
---

# Moving Sky 404

The 404 page is not a message on a blank page — it is a place. A full-viewport illustrated sky fills the screen, clouds drift across it continuously on layered depth planes (near clouds bigger and faster, far clouds smaller and slower), the "404" sits inside the scene as giant scene-textured numerals, and one foreground accent — a balloon, a bird, a falling drop — moves slowly in front. The visitor is lost *somewhere calm*, not in front of an error. Motion is ambient and autonomous: it runs whether or not anyone interacts, and the only required UI is a way home.

This skill is a **404-page treatment**, not a general page effect: it applies to the error page (and only the error page) of a site. It does not combine with other pack effects on the same page — the scene is the whole page. Build the rest of the site with at most 3–4 other effects and one hero effect as usual; this page stands apart.

## When to use

- The 404 (or offline / not-found) page of a brand, portfolio, studio, travel or content site whose tone allows warmth.
- Sites where the error page gets real traffic (shared links, old bookmarks, content archives) and a dead-end apology page wastes it.
- As the calm counterweight to an otherwise high-motion site: the fastest, cheapest page in the project still feels art-directed.

## When NOT to use

- Functional app error states (dashboards, checkout, banking, forms): users there need clarity and speed, not a landscape. Keep those plain and instant.
- When the 404 must carry recovery tooling (search results, popular links, support chat) as the primary content — a small scene header is fine, a full painting fights the tools.
- Dark, urgent or error-critical contexts (security warnings, payment failures): a drifting sky reads as "nothing is wrong" and undermines the message.
- If the home link cannot be in the first paint. If the art would delay the exit, drop the art, not the exit.

## Reference examples (researched 2026-12-10)

**Honesty note:** this effect comes from Charles Liu's reel "10 website effects that hit different". The reel's demo-site links are lead-gen (comment "STANDOUT"), so **the original site shown in the reel is UNIDENTIFIED**. Every reference below is an **equivalent** — a real, openable example of the same effect family found by research — not the site in the reel.

- **Lorenzo Satta Chiris — "Cool 404 Landing Page" (CodePen)** — the closest mechanical equivalent: five pure-CSS cloud objects drifting across a sky-blue page at different durations and scales over a giant wave-filled "404": https://codepen.io/Lorenzofeuheiufe/embed/preview/poEXVZp?default-tabs=css%2Cresult
- **Adam A. — "Animated 404 page fun" (CodePen)** — the layered-painting variant: static painted landscape + a repeating cloud band scrolling over 50s + a hot-air balloon rocking on a 3s loop in front: https://codepen.io/adamaoc/embed/preview/nzpxXB?&default-tabs=css%2Cresult
- **"Middle of Nowhere" — Yijia Xie** (real production 404, A' Design Award Silver 2022) — the concept taken literally: generated landscape "paintings" of places that exist nowhere, so being lost becomes calm exploration: project https://www.designstudios.biz/?D=137451 · award record https://competition.adesignaward.com/design-encyclopedia.php?e=450166
- Supporting: The Falling Page (Canvas 2D parallax sky 404) confirms a canvas route exists, but it is a game — for the calm "live painting" the CSS layered route above is the honest equivalent: https://www.getly.store/product/the-falling-page-interactive-animated-404-error-page-html-css-js-ai-prompt

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Depth planes | **3** (far / mid / near) | Depth is faked by pairing scale with duration: bigger = faster. |
| Cloud objects | **4–7 total** across the planes | Each a CSS shape (div + 2 pseudo-element puffs) or inline SVG. Flat, **2 tones max** (white → `#f1f1f1` shading). Photoreal cloud photos break the painting read. |
| Traverse duration | far **30–50s** · mid **20–30s** · near **18–25s**, all `linear infinite` | Never ease cloud drift — easing reads as accelerating weather. Differing durations mean the composition never visibly repeats. |
| Cloud scale | far **0.5–0.7** · mid **0.8–1.0** · near **1.1–1.4** | Paired with duration above. |
| Sky | Static vertical gradient (or one painted scene image) | Only elements *in* the sky move; the gradient itself never animates. |
| Foreground accent | **Exactly 1** (balloon / bird / drop), **3–6s `ease-in-out`** loop | One accent only — the sky stays calm. |
| 404 numerals | **20–35vw**, heavy display weight, part of the artwork | Scene-textured fill optional (gradient via `background-clip: text`; the reference uses a wave-filled duplicate layer). |
| Copy | **1 line + 1 home link** | Small neutral sans; check contrast against the *brightest* sky area the text sits on, not the average. |
| Motion property | **`transform` only** | The reference pens animate `margin-left` — legacy; it forces layout. Do not copy that part. |
| Scene size | `100svh`, full viewport, clouds behind the numerals | Content in a centred safe area; sky extends past it for portrait crops. |
| Exit | Real `<a href="/">`, present in the **first paint** | Never JS-only, never delayed by art loading. |

## Build recipe

Pure CSS — zero JS required for the core effect. Clouds are positioned at composed `left` spots (so the reduced-motion still frame is already the designed painting) and drift via `transform: translateX` across the full width on their plane's duration.

```html
<main class="sky-scene">
  <div class="sky-clouds" aria-hidden="true">
    <span class="cloud plane-far"  style="--x:8%;  --y:12%"></span>
    <span class="cloud plane-far"  style="--x:62%; --y:6%"></span>
    <span class="cloud plane-mid"  style="--x:30%; --y:22%"></span>
    <span class="cloud plane-mid"  style="--x:78%; --y:30%"></span>
    <span class="cloud plane-near" style="--x:48%; --y:16%"></span>
    <span class="balloon"></span>
  </div>
  <section class="sky-copy">
    <h1 class="sky-code">404</h1>
    <p>You've wandered off the map.</p>
    <a class="sky-home" href="/">Take me home</a>
  </section>
</main>
```

```css
.sky-scene {
  position: relative; min-height: 100svh; overflow: hidden; display: grid; place-items: center;
  background: linear-gradient(180deg, #7db9e8 0%, #a8d0f0 45%, #eaf5fc 100%);
  font-family: "Inter", sans-serif;
}
.sky-clouds { position: absolute; inset: 0; }
.cloud {
  position: absolute; left: var(--x); top: var(--y); width: 120px; height: 36px;
  background: linear-gradient(180deg, #ffffff, #f1f1f1); border-radius: 999px;
}
.cloud::before, .cloud::after {
  content: ""; position: absolute; background: inherit; border-radius: 50%;
}
.cloud::before { width: 56px; height: 56px; top: -26px; left: 16px; }
.cloud::after  { width: 38px; height: 38px; top: -16px; right: 14px; }
/* Scale is baked into each plane's keyframes — an animation on transform would
   override a scale set on the element itself. */
.plane-far  { animation: drift-far 42s linear infinite; opacity: .85; }
.plane-mid  { animation: drift-mid 28s linear infinite; }
.plane-near { animation: drift-near 20s linear infinite; }
@keyframes drift-far  { from { transform: translateX(-45vw) scale(.6); }  to { transform: translateX(55vw) scale(.6); } }
@keyframes drift-mid  { from { transform: translateX(-45vw) scale(.9); }  to { transform: translateX(55vw) scale(.9); } }
@keyframes drift-near { from { transform: translateX(-45vw) scale(1.25); } to { transform: translateX(55vw) scale(1.25); } }

.balloon { /* the one foreground accent */
  position: absolute; left: 68%; top: 34%; width: 44px; height: 54px; border-radius: 50% 50% 50% 50% / 55% 55% 45% 45%;
  background: linear-gradient(180deg, #ff6b4a, #e04a26);
  animation: rock 3.5s ease-in-out infinite;
}
.balloon::after { /* basket */
  content: ""; position: absolute; left: 50%; bottom: -14px; width: 12px; height: 9px;
  transform: translateX(-50%); background: #6b4226; border-radius: 2px;
}
@keyframes rock { 0%,100% { transform: translateY(0) rotate(-2deg); } 50% { transform: translateY(-10px) rotate(2deg); } }

.sky-copy { position: relative; text-align: center; padding: 24px; }
.sky-code {
  margin: 0; font-size: clamp(120px, 28vw, 340px); font-weight: 800; line-height: .95; letter-spacing: -.02em;
  background: linear-gradient(180deg, #ffffff 30%, #bcd9f2); -webkit-background-clip: text; background-clip: text; color: transparent;
  text-shadow: none;
}
.sky-copy p { color: #173a52; font-size: 17px; margin: 8px 0 20px; }
.sky-home {
  display: inline-block; padding: 13px 26px; border-radius: 999px; background: #173a52; color: #fff;
  text-decoration: none; font-weight: 600;
}
.sky-home:focus-visible { outline: 3px solid #173a52; outline-offset: 3px; }

@media (prefers-reduced-motion: reduce) {
  .cloud, .balloon { animation: none; } /* clouds rest at their composed --x/--y spots: the still painting */
}
.sky-scene.paused .cloud, .sky-scene.paused .balloon { animation-play-state: paused; }
```

```js
// Optional only: pause the sky while the tab is hidden (free insurance, ~6 lines).
// The effect itself is CSS-only — delete this block and nothing changes visually.
const scene = document.querySelector('.sky-scene');
if (scene) {
  document.addEventListener('visibilitychange', () => {
    scene.classList.toggle('paused', document.hidden);
  });
}
```

Notes on the recipe:

- **Scale lives in the keyframes, not on the element** — an `animation` on `transform` replaces the element's own `transform`, so a cloud with `transform: scale(.6)` and a translate-only keyframe would lose its scale the moment the animation starts. Each plane gets its own keyframe with its scale baked in (shown above).
- **Tiling-band variant:** for a painted-scene version (reference 2), replace the discrete clouds with one repeating cloud strip as a background layer and animate `background-position` over ~50s linear. Cheaper (one layer) but flatter — use it as the top band over a scene image, not as the whole sky.
- **Wave-filled numerals:** the reference's signature is a duplicate numeral layer whose fill is an animated wave. The gradient `background-clip: text` in the recipe is the lightweight stand-in; only build the wave layer if the numerals are the page's hero moment.
- **Optional pointer parallax:** layered scenes commonly add small pointer parallax (layers translating ~6–32px at different factors, ~0.06/frame lerp). It is an upgrade, never a requirement — and it must vanish on touch and under reduced motion.

## Mobile / touch replacement

- Same scene, fewer clouds: drop the smallest/farthest plane objects first (the recipe's two far clouds can go to one), and let traverse durations lengthen slightly.
- Portrait crop is the real risk: keep the horizon/numeral composition in a centred safe area with extendable sky around it, so a tall phone screen crops sky, not meaning.
- Touch needs no interaction at all. Optional pointer parallax is simply absent — never gate content or the home link on it.
- The home link must be a comfortable tap target (the recipe's pill is ~46px tall) and reachable without waiting for anything to load.

## Accessibility

- `prefers-reduced-motion: reduce` = **stop all drift and render the composed still painting.** That is why the clouds sit at designed `--x/--y` positions in the markup: with animations off, the page is already the finished artwork, not a half-animated scene.
- The scene layer is `aria-hidden` — it is decoration. The real content is the heading, the one line, and the home link, in normal document order.
- Contrast is checked against the **brightest** sky area behind the text, not the average sky: clouds pass behind the copy zone, so pick copy colours that survive a white cloud drifting under them (the recipe's ink `#173a52` does; pale grey text would not).
- Correct HTTP 404 status, a real `<a href="/">`, and a visible focus state on the link — the page still has a job, and the job outranks the painting.
- The gradient-clipped numerals: keep a solid-colour fallback in mind — if `background-clip: text` is unsupported, `color: transparent` would hide the 404 entirely, so feature-check it or accept the risk consciously on a decorative page.

## Performance

- The cheapest hero-class effect in either pack: pure CSS keyframes on `transform`, zero JS required, 4–7 small elements.
- Never animate `margin` (the legacy pens do; it forces layout on every frame). `transform: translateX` is compositor-only.
- Painted-scene route: one optimised image (or inline SVG) plus the cloud layer. A canvas route is only justified if real interactivity is added — otherwise it is cost without benefit.
- The tab-hidden pause in the optional JS block is the only runtime management the effect needs; a 404 has no scroll, so browsers already throttle it off-screen.

## Do / Don't

- ✅ Do make the scene a *place* — horizon, depth planes, one accent — not an error graphic with clouds pasted on.
- ✅ Do pair every cloud's scale with its speed (bigger = faster); that pairing is the entire depth illusion.
- ✅ Do design the still frame first: the reduced-motion and no-animation state is the same composition, frozen.
- ✅ Do ship the home link in the first paint, as a real link.
- ❌ Don't ease the cloud drift, add a second foreground accent, or animate the sky gradient itself.
- ❌ Don't copy the reference pens' `margin-left` animation.
- ❌ Don't use photoreal cloud photos — flat two-tone illustration only, or the painting read breaks.
- ❌ Don't let the scene delay, cover, or outrank the way home.

## Combination notes

- This treatment **replaces** the page it is on — do not stack other pack effects onto the 404 itself. Its "combination" is at site level: the rest of the site may use at most 3–4 other effects with one hero effect (e.g. Image Sequence on Scroll, Liquid Metal, Fluid Sim), and this page is the calm counterpoint to all of them.
- Closest relatives: Hand Behind the Glass (another scene-as-page treatment — pick one scene page per site, not both on adjacent routes), Frosted Glass Glow (a quiet ambient light — fine elsewhere on the site), Curved Wipe (a wipe *into* a still 404 is fine; a wipe into a drifting scene plus a page transition is two motions competing — prefer the plain load here).
- If the site already has a heavy hero effect, this cheap CSS page is the right place to spend the *art-direction* budget instead of the motion budget.

## What changed from the reel's description

The reel describes the effect accurately at the concept level — a 404 as a live painting with drifting clouds — and research confirmed the model (3 depth planes, autonomous linear drift, one accent, numerals as artwork). What research corrected is the *build*: the best-known reference implementations animate `margin-left`, which forces layout — the skill mandates `transform`-only drift with each plane's scale baked into its keyframes. Research also added the rules the reel never mentions: the home link in the first paint as a real href, the reduced-motion still-painting fallback (which dictates the composed cloud positions in the markup), contrast checked against the brightest sky, and the mobile crop safe area. The reel's original demo site could not be verified (lead-gen links), so all parameters come from the equivalent references above, marked as equivalents.
