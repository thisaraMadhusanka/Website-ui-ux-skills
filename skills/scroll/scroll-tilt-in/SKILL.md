---
name: scroll-tilt-in
description: "Build a scroll tilt-in \u2014 a dashboard/product panel that starts tilted back in CSS 3D (perspective 1200px on the wrapper, rotateX 42deg hinged on its bottom edge, scale 0.92, y 80) and flattens to face the reader under a GSAP ScrollTrigger scrub (ease none, top bottom to top 35%, scrub 0.8), shadow deepening as it lands. Use for one SaaS/product hero panel, or per-card with stagger \u226480ms; pinned variant flattens in the first 40% of a pin then holds for feature captions. Never gate information on the tilted state, never pin on mobile (rotateX \u226424deg there), and never transform the panel under reduced motion or no-JS \u2014 it ships flat and JS adds the tilt."
---

# Scroll Tilt-In

A product panel lying back like a screen resting on a desk, lifted upright by the scrollbar itself. The panel starts tilted away in real CSS 3D — top edge far, bottom edge near, hinged on that bottom edge — and as the reader scrolls it rotates flat to face them, growing slightly and rising into place, its shadow deepening as it lands. No WebGL, no canvas: one perspective wrapper, one transformed panel, one scrubbed tween. The craft is in the hinge. Rotate around the centre and the panel floats like a playing card; hinge it on `transform-origin: 50% 100%` and it reads as a physical object being stood up on the page — which is why this entrance sells software better than fade-up ever will: the product arrives as a thing, then becomes readable as a screen.

This skill is one effect only. For a full page, combine it with at most 3–4 other effects from the packs (one hero effect maximum), and let this be the single product moment — everything around it stays quiet so the flattening reads.

## When to use

- A SaaS/product landing page whose hero or first feature section is a dashboard, app window or product screenshot that deserves a physical arrival.
- A pinned feature story: the panel flattens in the first 40% of a pin, then holds flat while captions cycle beside it (see pinned variant in the recipe).
- A small set of product/feature cards (2–4) flattening in sequence, per-card triggers, stagger ≤80ms.
- A phone mockup moment at the dramatic end of the range (rotateX up to 55deg) where illegibility-while-tilted is clearly a teaser, not a barrier.

## When NOT to use

- Content the reader must read *while* it is tilted. Tilted text is unreadable by design; the panel is a teaser until flat, so never gate information, prices, or CTAs on the tilted state.
- Long grids of cards. One hero panel, or a handful of cards — dozens of perspective-transformed panels is visual noise and compositor load.
- Pointer-driven tilt (card follows the mouse) — that is `holographic-card`, a different mechanism and a different skill.
- A 180° flip to reveal a back face on hover — that is `3d-product-flip`.
- Anywhere the panel must be flat and legible the instant it enters (docs, pricing tables, comparison charts). Scrub means mid-scroll states exist; if mid-states are unacceptable, use a plain reveal.
- Mobile pinning. On phones: shallower angle, no pin, shorter trigger (see Mobile).

## Reference examples (honesty-labelled)

- **Kinepage — GSAP scroll stories without WebGL** (snippet-level: rotateX 55→0, perspective 1200, origin 50% 100%, scrub): https://kinepage.app/guides/gsap-scroll-stories-without-webgl
- **WebDevPuneet — scroll 3D cards** (snippet-level: rotateX −55, perspective 1100, per-card trigger top 88%→45%): https://webdevpuneet.com/ui-snippets/scroll-3d-cards/

Honesty note: both references were read at snippet level, not as full audited implementations, and the source reel's internals were **not** observed or claimed. The angles and ranges in this skill are a **synthesis [S]** around those references — the 42deg default in particular is a chosen middle value, not a measured value from any site. Treat every number below as a tuned starting point to verify against your own panel, not as a copied constant.

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Perspective | **1200px on the wrapper** (band 1000–1400px) | On the parent, never on the panel itself — `perspective` on the element does nothing for its own rotation; the parent property is what creates the shared vanishing point. Lower = more dramatic foreshortening. |
| Start rotation | **rotateX 42deg [S]** → 0 (band 38–55deg) | 55deg is the dramatic end, for phone mockups and hero moments; 38deg is the quiet end for dense dashboards. Positive rotateX tips the top edge away (lying back); negative tips it toward the reader — pick lying-back for the desk-lift read. |
| Hinge | **`transform-origin: 50% 100%`** | The bottom edge. This single value is the difference between "screen stood up" and "card floating". Never centre-origin for this effect. |
| Companion motion | scale **0.92 → 1**, y **80 → 0** (band 60–100) | Same tween, same scrub. The rise sells the lift; without it the panel rotates in place like a trapdoor. |
| Optional tabletop skew | rotateY / rotateZ **±4–8deg → 0** | A whisper of asymmetry for the tabletop read. Above 8deg it looks broken, not styled. Off by default for dashboards; on for device mockups. |
| Shadow | Separate blurred element under the panel, opacity **0.25 → 0.55**, scaleX 0.9 → 1 | Deepening as it flattens is what grounds it. Animate a shadow *element's* opacity/transform, never `box-shadow` itself (paint per frame). |
| Glare sweep (optional) | Linear-gradient sheen, opacity **≤0.18**, translating across as it flattens | Sells the glass. Above 0.18 it reads as a rendering bug. `pointer-events: none`, clipped by the panel's radius. |
| Scrub | **0.8** (band 0.6–1), `ease: "none"` | Scrubbed tweens take no ease — the scrollbar is the easing. The 0.6–1 smoothing is what makes it feel weighted rather than welded. |
| Trigger (default) | **`start: "top bottom"`, `end: "top 35%"`** | Flattening completes by around viewport centre, so the panel is flat and readable while it owns the screen — not still tilting as it leaves. |
| Trigger (per-card) | `start: "top 88%"`, `end: "top 45%"`, stagger ≤80ms | Cards flatten as they climb. Keep the count small. |
| Pinned variant | Pin the stage; flatten in the **first 40%** of the pin distance, hold flat for the remaining 60% | The hold is where feature captions cycle. Pinning mechanics belong to `13-pinning` (see Combination router); this skill owns only the panel motion inside it. |
| Panel content | Real DOM or a screenshot at **final rendered size** | Build the dashboard in DOM when you can (crisp at every angle, no decode jank); if a screenshot, decode it before the trigger (`loading="eager"` for a hero) and size it 1:1 so the flat state is sharp. |
| will-change | `transform` on the panel **only while the section is in view** | Set on enter, clear on leave/complete. A permanent will-change on a hero-sized layer wastes GPU memory for the whole session. |

## Build recipe

A complete, working page: a fictional SaaS dashboard ("Northloop") built entirely in DOM — sidebar, KPI cards, bar chart, table rows — inside a perspective wrapper, flattened by one scrubbed ScrollTrigger tween. The panel ships **flat in CSS**; JS adds the tilted start state only when motion is allowed, so no-JS and reduced-motion visitors get a normal, readable dashboard. Paste into an `.html` file and open it; scroll to flatten.

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Northloop — scroll tilt-in demo</title>
<style>
  :root{
    --bg:#0b0e14; --panel:#12161f; --panel-2:#171c28; --line:#232a3a;
    --ink:#e8ecf4; --muted:#8b94a7; --accent:#5eead4; --accent-2:#818cf8;
    --radius:16px;
  }
  *{box-sizing:border-box;margin:0}
  body{background:var(--bg);color:var(--ink);
       font:16px/1.55 system-ui,-apple-system,"Segoe UI",sans-serif}
  .spacer{min-height:70vh;display:grid;place-items:center;text-align:center;padding:2rem}
  .spacer h1{font-size:clamp(2rem,6vw,3.5rem);letter-spacing:-.02em}
  .spacer p{color:var(--muted);max-width:34rem;margin-top:.75rem}
  .stage{padding:6vh 1.25rem 14vh}

  /* ---- the effect: perspective lives on the WRAPPER ---- */
  .tilt-wrap{
    perspective:1200px;              /* band 1000–1400; parent, not panel */
    max-width:980px;margin:0 auto;position:relative;
  }
  .tilt-shadow{                      /* separate element: never animate box-shadow */
    position:absolute;left:4%;right:4%;bottom:-26px;height:64px;
    background:radial-gradient(50% 100% at 50% 50%,rgba(0,0,0,.85),transparent 70%);
    filter:blur(18px);opacity:.55;pointer-events:none;
  }
  .tilt-panel{
    position:relative;border:1px solid var(--line);border-radius:var(--radius);
    background:var(--panel);overflow:hidden;
    transform-origin:50% 100%;       /* the hinge: bottom edge */
    /* NO transform here — panel ships flat; JS adds the tilt */
  }
  .tilt-glare{                       /* optional sheen, opacity capped 0.18 */
    position:absolute;inset:-40% -20%;pointer-events:none;opacity:0;
    background:linear-gradient(105deg,transparent 42%,
      rgba(255,255,255,.16) 50%,transparent 58%);
  }

  /* ---- fictional dashboard, built in DOM at final size ---- */
  .dash{display:grid;grid-template-columns:190px 1fr;min-height:480px}
  .side{border-right:1px solid var(--line);padding:1.1rem .9rem;background:var(--panel-2)}
  .logo{font-weight:700;letter-spacing:-.01em;margin-bottom:1.4rem}
  .logo span{color:var(--accent)}
  .side nav{display:grid;gap:.35rem}
  .side a{color:var(--muted);text-decoration:none;padding:.45rem .6rem;border-radius:8px;font-size:.9rem}
  .side a.on{background:#1e2536;color:var(--ink)}
  .main{padding:1.2rem 1.3rem 1.4rem;display:grid;gap:1rem;align-content:start}
  .topbar{display:flex;justify-content:space-between;align-items:center}
  .topbar h2{font-size:1.05rem}
  .pill{font-size:.75rem;color:var(--accent);border:1px solid #1f3d38;
        padding:.25rem .6rem;border-radius:999px}
  .kpis{display:grid;grid-template-columns:repeat(3,1fr);gap:.8rem}
  .kpi{background:var(--panel-2);border:1px solid var(--line);border-radius:12px;padding:.9rem 1rem}
  .kpi small{color:var(--muted);display:block;font-size:.75rem;text-transform:uppercase;letter-spacing:.06em}
  .kpi b{font-size:1.45rem;letter-spacing:-.02em}
  .kpi em{font-style:normal;color:var(--accent);font-size:.8rem;margin-left:.4rem}
  .chart{background:var(--panel-2);border:1px solid var(--line);border-radius:12px;
         padding:1rem;display:flex;align-items:flex-end;gap:6px;height:150px}
  .chart i{flex:1;border-radius:4px 4px 0 0;
           background:linear-gradient(180deg,var(--accent-2),#3b4370)}
  .chart i.hot{background:linear-gradient(180deg,var(--accent),#1d5c52)}
  table{width:100%;border-collapse:collapse;font-size:.88rem}
  td,th{padding:.55rem .4rem;border-bottom:1px solid var(--line);text-align:left}
  th{color:var(--muted);font-weight:500;font-size:.75rem;text-transform:uppercase;letter-spacing:.06em}
  td:last-child,th:last-child{text-align:right}
  .caption{max-width:980px;margin:2.6rem auto 0;color:var(--muted);text-align:center}
  @media (max-width:640px){
    .dash{grid-template-columns:1fr}
    .side{display:none}
    .kpis{grid-template-columns:1fr 1fr}
  }
</style>
</head>
<body>

  <section class="spacer">
    <div>
      <h1>Northloop Analytics</h1>
      <p>Every deploy, funnel and revenue line in one place. Scroll — the product stands itself up.</p>
    </div>
  </section>

  <section class="stage" id="tilt-stage">
    <div class="tilt-wrap">
      <div class="tilt-shadow" aria-hidden="true"></div>
      <div class="tilt-panel" id="tilt-panel">
        <div class="dash">
          <aside class="side">
            <div class="logo">north<span>loop</span></div>
            <nav>
              <a class="on" href="#">Overview</a><a href="#">Funnels</a>
              <a href="#">Deploys</a><a href="#">Revenue</a><a href="#">Alerts</a>
            </nav>
          </aside>
          <div class="main">
            <div class="topbar"><h2>Overview — last 30 days</h2><span class="pill">● Live</span></div>
            <div class="kpis">
              <div class="kpi"><small>Active users</small><b>48,201</b><em>+12.4%</em></div>
              <div class="kpi"><small>Conversion</small><b>3.86%</b><em>+0.4pt</em></div>
              <div class="kpi"><small>MRR</small><b>$92.4k</b><em>+8.1%</em></div>
            </div>
            <div class="chart" aria-hidden="true">
              <i style="height:38%"></i><i style="height:46%"></i><i style="height:42%"></i>
              <i style="height:55%"></i><i style="height:51%"></i><i style="height:63%"></i>
              <i style="height:58%"></i><i class="hot" style="height:74%"></i>
              <i style="height:69%"></i><i class="hot" style="height:86%"></i>
              <i style="height:80%"></i><i class="hot" style="height:97%"></i>
            </div>
            <table>
              <tr><th>Project</th><th>Status</th><th>Deploys</th></tr>
              <tr><td>checkout-web</td><td>Healthy</td><td>142</td></tr>
              <tr><td>mobile-api</td><td>Healthy</td><td>98</td></tr>
              <tr><td>billing-worker</td><td>Watching</td><td>37</td></tr>
            </table>
          </div>
        </div>
        <div class="tilt-glare" id="tilt-glare" aria-hidden="true"></div>
      </div>
    </div>
    <p class="caption">Real DOM, not a screenshot — crisp at every angle, readable the moment it lands flat.</p>
  </section>

  <section class="spacer"><p>End of demo. Scroll back up: the panel lies back down.</p></section>

<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js"></script>
<script>
(function () {
  "use strict";
  var panel  = document.getElementById("tilt-panel");
  var shadow = document.querySelector(".tilt-shadow");
  var glare  = document.getElementById("tilt-glare");
  if (!panel || !window.gsap || !window.ScrollTrigger) return; // ships flat
  gsap.registerPlugin(ScrollTrigger);

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reduced.matches) return; // flat panel, no transform, ever

  var isPhone = window.matchMedia("(max-width: 640px)").matches;
  var startTilt = isPhone ? 24 : 42;        // phone cap 24deg, desktop 42 [S]
  var startY    = isPhone ? 40 : 80;

  // Tilted start state is added by JS only — no-JS visitors see it flat.
  gsap.set(panel, {
    rotationX: startTilt, scale: 0.92, y: startY,
    transformOrigin: "50% 100%", transformPerspective: 1200
  });
  gsap.set(shadow, { opacity: 0.25, scaleX: 0.9 });
  gsap.set(glare,  { xPercent: -60, opacity: 0 });

  var tl = gsap.timeline({
    defaults: { ease: "none" },             // scrubbed: scrollbar is the easing
    scrollTrigger: {
      trigger: "#tilt-stage",
      start: "top bottom",
      end: isPhone ? "top 55%" : "top 35%", // flat by viewport centre
      scrub: 0.8,
      onEnter:     function () { panel.style.willChange = "transform"; },
      onLeave:     function () { panel.style.willChange = ""; },
      onEnterBack: function () { panel.style.willChange = "transform"; },
      onLeaveBack: function () { panel.style.willChange = ""; }
    }
  });

  tl.to(panel,  { rotationX: 0, scale: 1, y: 0 }, 0)
    .to(shadow, { opacity: 0.55, scaleX: 1 }, 0)
    .to(glare,  { xPercent: 60, opacity: 0.18, duration: 0.7 }, 0.15)
    .to(glare,  { opacity: 0, duration: 0.3 }, 0.85);
})();
</script>
</body>
</html>
```

Notes on the recipe:

- `transformPerspective: 1200` in the `gsap.set` mirrors the wrapper's CSS `perspective` so GSAP and CSS agree; keep both, with the same value, so the no-GSAP state and the animated state share one vanishing point.
- The glare is a child of the panel, so it inherits the tilt and is clipped by `overflow: hidden` + radius; its peak opacity is the 0.18 cap from the tokens.
- The shadow is a sibling *behind* the panel inside the wrapper, so it does not tilt with the panel — a shadow that rotates with its object is the fastest way to break the illusion.
- **Pinned variant** (noted, not the default): pin `#tilt-stage` with `end: "+=120%"`, give the timeline a total duration of 1, run the flatten tween over `duration: 0.4` at position 0, then hold — captions fade/swap across positions 0.4–1.0 while the panel stays flat. Desktop only; on mobile fall back to the unpinned recipe above. Pinning setup, spacing and refresh discipline belong to `13-pinning` — consume that skill for the stage, this one for the panel motion.
- **Per-card variant:** one ScrollTrigger per card, `start: "top 88%"`, `end: "top 45%"`, same tween, `delay` stagger ≤80ms between cards entering together. Cap the count at a handful.

## Mobile

- **rotateX ≤24deg.** A phone viewport is tall and narrow; 42deg foreshortens the panel into a sliver and the dashboard is illegible for most of the scroll. 24deg still reads as a lift, and the panel becomes readable much sooner.
- **No pin.** Pinning on mobile fights the URL-bar resize and traps the reader; use the unpinned trigger with a shorter run (`end: "top 55%"`) so flattening completes quickly.
- Reduce the companion motion with the angle: y 40 instead of 80, scale 0.95 instead of 0.92.
- Simplify the dashboard itself (the recipe drops the sidebar under 640px) — a tilted dense UI on a small screen is mush; fewer, larger elements survive the angle.
- Test with the browser chrome collapsing/expanding: ScrollTrigger refreshes on resize, but verify the panel never jumps mid-flatten on a real device.

## Accessibility / reduced motion

- `prefers-reduced-motion: reduce` → **flat panel, no transform, no scrub.** The recipe returns before any `gsap.set`, so the dashboard is simply present and readable. Never a "gentler tilt" — vestibular triggers don't have a safe small dose for large panels.
- The tilted state is decorative; the content is real DOM in reading order, reachable by keyboard and screen reader regardless of scroll position. Nothing focusable should *require* the flat state to be usable — if the panel contains links/buttons, they must work (and show a visible focus ring) even mid-tilt, or be non-interactive demo content as in the recipe.
- Do not put essential copy only inside the panel. Headline, value proposition and CTA live outside it, readable before, during and after the flatten.
- Contrast is judged in the flat state, but check the glare sweep never washes text below readable contrast mid-animation — the 0.18 opacity cap exists for this as much as for taste.
- No-JS = flat panel. The hidden/tilted state is a progressive enhancement added by JS, never a gate on content.

## Performance

- Transform and opacity only. The panel, shadow and glare all animate compositor properties; nothing triggers layout or paint per frame. Never animate `box-shadow`, `filter`, or width/height for this effect.
- `will-change: transform` only while the section is in view (set/cleared in the ScrollTrigger callbacks). A hero-sized permanent layer is GPU memory held for the whole session.
- One hero panel is cheap; per-card mode multiplies large layers. Keep card counts small and card sizes modest, and never scrub a long grid of tilted panels.
- If the panel is a screenshot instead of DOM: decode before the trigger (`loading="eager"` + `decoding="async"` for a hero, sized 1:1 to its rendered box) so a late decode doesn't pop mid-flatten. DOM dashboards avoid this entirely — prefer them.
- `scrub: 0.8` smoothing also smooths the cost: GSAP interpolates on rAF, so fast scroll flicks don't queue transform writes.
- Watch `overflow` on ancestors: `overflow: hidden` on the wrapper or stage can clip the tilted panel's top edge and flatten the 3D read. Give the stage vertical padding (the recipe uses `6vh` top) instead of clipping.

## Do / Don't

**Do**

- Put `perspective` on the wrapper and `transform-origin: 50% 100%` on the panel — every time, no exceptions.
- Finish flattening by viewport centre (`end: "top 35%"`) so the reader gets a flat, readable panel while it owns the screen.
- Deepen a separate shadow element as it lands; add the ≤0.18 glare only if the surface is meant to read as glass.
- Build the dashboard in DOM at final size when you can; otherwise a 1:1, pre-decoded screenshot.
- Ship flat, add tilt with JS, and honour reduced motion by never transforming at all.

**Don't**

- Don't hinge on the centre, put perspective on the panel itself, or animate `box-shadow` — the three classic ways this effect looks wrong or runs slow.
- Don't gate information, prices or CTAs on the tilted state, and don't make mid-tilt the only readable moment.
- Don't exceed 55deg (or 24deg on mobile), add rotateY/Z beyond ±8deg, or let the glare pass 0.18 opacity.
- Don't pin on mobile, scrub a whole grid, or leave `will-change` on permanently.
- Don't stack this with another hero effect competing in the same viewport — one product moment per page.

## Combination router

- **Pinned narrative / feature captions** → `13-pinning` owns the stage (pin, spacing, refresh, caption timing); this skill owns the panel's tilt-flatten inside the first 40% of the pin. Don't re-implement pinning here.
- **Generic scroll stage / chapter system** → `06-scrolltelling` owns the story structure; drop this panel motion into one chapter as its product moment.
- **Pointer-follow tilt, shine tracking the cursor** → `holographic-card`. Scroll-driven flatten and pointer tilt on the same element fight over `transform` — pick one per panel.
- **Hover flip to a back face** → `3d-product-flip`. Different axis of meaning (reveal vs arrival); don't combine on one card.
- **Image cards entering a grid** → `mask-reveal` for the grid, this skill reserved for the one hero panel above it.
- **Headline above the panel** → a quiet text reveal (e.g. blur-in text) finishing *before* the panel starts flattening, so the eye lands on the product as it stands up. Sequence, don't simultaneity.

## Source note

Drafted for pack #12 from the research brief `research/06-scroll-tilt-in.md`. The source reel's internals are **not claimed**: no angle, duration or easing was measured from it. Reference implementations (Kinepage, WebDevPuneet) were read at snippet level only, as labelled above; the parameter ranges are a synthesis [S] around them, with 42deg / 1200px / scrub 0.8 as chosen defaults to verify against the real panel in situ. The Northloop dashboard is fictional demo content built for this recipe. Dedup verdict from research: **NEW** — closest neighbours (`13-pinning`, `06-scrolltelling`) are generic stage systems this skill consumes; no existing scroll-flatten skill covers the hinge-bottom dashboard recipe.
