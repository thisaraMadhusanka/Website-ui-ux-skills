---
name: blurred-page-slide
description: Build blurred page slides for app navigation — the next view slides in from the side matching navigation direction (forward from the right, back from the left) with a transient blur peaking at 6-12px mid-slide and sharpening on arrival, while the outgoing view slides the opposite way, dims and blurs out at about 75% of the enter duration. View Transitions API first (named stage or root snapshots, mix-blend-mode normal opaque stack, forward/back types), two-panel WAAPI fallback with identical keyframes. 280-400ms, 24-60px partial travel, cubic-bezier(.22,1,.36,1), reveal gate for entrance staggers, mid-transition clicks ignored, modifier clicks untouched; reduced motion is a cut or 140ms crossfade. Never a marketing page wipe, never blur left on live text.
---

# Blurred Page Slide — navigation you can feel the direction of

The primary motion is a view sliding in along the axis of navigation: forward (list →
detail, step 1 → step 2) enters from the right, back enters from the left, so direction
itself tells the user where they are in the hierarchy. The **secondary craft detail is
the transient blur**: it peaks mid-slide (6–12px) and sharpens to zero exactly on
arrival, while the outgoing view counter-slides, dims and blurs away. The blur is a
motion-blur stand-in — it sells speed the way a camera would, and it hides the seam
where one view becomes another. A plain slide without it reads as a carousel; a fade
without direction reads as nothing happening. Slide + blur + dim, all resolving together,
is the ask.

This is a page-level navigation system, not a component micro-interaction. Budget: **one
transition system per app, one transition at a time**, 280–400ms per navigation. It owns
route changes; everything inside a view (staggers, hovers, icon swaps) stays subordinate
and waits for the reveal gate (below) rather than competing with the slide.

## When to use

- App-style navigation with a real hierarchy: list → detail → edit, settings index →
  settings pane, onboarding steps, checkout steps, drill-down menus.
- Anywhere "forward" and "back" are meaningful and users navigate repeatedly — direction
  legibility compounds: after two uses, users feel depth without reading headers.
- SPA route changes (View Transitions on a named stage, or WAAPI two-panel) and
  document-to-document navigation (`@view-transition { navigation: auto }` with the same
  keyframes on `root`).
- Modal-adjacent full-screen flows (a pushed sheet that is really a page) where a slide
  says "deeper" better than a scale/fade says "dialog".
- Lateral tab switches at reduced travel (24–32px): same system, smaller voice — tabs
  are siblings, not depth, so they must not borrow the full forward slide.

## When NOT to use

- Marketing page transitions, hero-to-hero wipes, or scroll-driven section changes.
  Those are the wipe family (`curved-wipe`, `brushstroke-wipe`, `colour-flood`,
  `pixel-wipe`): spectacle with no navigation-direction contract. This skill is for
  getting somewhere, not for showing off on the way.
- Per-element entrances: a heading sharpening from blur is `text-reveal` (blur-focus per
  character/word); a card rising is a stagger. Blurring a whole view for a component
  entrance is the wrong scale.
- Navigation with no direction semantics — random-access jumps from a global search,
  deep links landing cold, anchor jumps within a page. Cut or crossfade; a slide would
  claim a hierarchy that does not exist.
- Very frequent, tiny state swaps (tab panels flipping every second, filter results
  updating): 360ms of slide per keystroke-filter is a tax. Instant or ≤140ms fade.
- When the incoming view is not ready (data still loading): never slide to a spinner
  and then pop content in. Wait, skeleton in place, or slide only once content exists —
  the sharpen-on-arrival beat promises "this is the page, resolved".
- As a loading curtain or preloader. If it plays before content exists, it is a
  different skill with a different contract.

## Reference examples

Honesty labels: this skill comes from a Charles Liu reel slot (item 2, "select an option
and the next page slides in blurred"). The reel's internals — durations, blur radius,
travel, implementation — were not observable and are **never claimed below**. The
mechanism is rebuilt from the canonical public equivalents:

- **lade.digital view-transition build — opened and read.** The production details this
  skill adopts from it: snapshot-based transitions, `mix-blend-mode: normal` so the two
  snapshots stack opaquely instead of double-exposing, a reveal gate so entrance
  animations do not play behind the transition curtain, and the promise trap —
  `transition.finished` rejects when a transition is skipped/interrupted, so cleanup
  must live in `finally` with a swallowed rejection, never in a bare `await`. Its
  ~0.95s full-width sheet travel is cinematic page-turn territory and is explicitly
  **not** copied: too slow for app navigation.
- **glinui blur-fade — snippet-level only [S].** A blur-fade at 8px / 500ms seen in
  search snippets; it anchors the blur-peak default (8px) and the top of the duration
  range for page-level use. Not opened, no code copied.
- **transition-kit — snippet-level only [S].** 200ms out / 300ms in with 60px travel in
  snippets; anchors the exit-shorter-than-enter ratio (~75%) and the top of the partial
  travel range. Not opened.
- **earezki view-transition recipes — snippet-level only [S].** Directional
  forward/back typing patterns seen in snippets; the type names and keyframes here are
  this skill's own. Not opened.

Everything else — depth/order direction logic, the two-panel WAAPI fallback, scroll and
focus handling — is synthesis for live app use, marked [S] where a token rests on it.

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Enter duration | 360ms default; 280–400ms product UI, up to 500ms full page [S] | Under 280ms the blur peak is imperceptible; over 500ms navigation feels gated |
| Exit duration | ~75% of enter (270ms at default) [S] | Outgoing view leaves faster than the new one arrives; equal durations feel like a carousel |
| Blur peak | 8px default, 6–12px range [S] | Peaks ~40% into the slide, zero on arrival. On the snapshot/panel only — never left on live text |
| Travel | 48px default; 24–60px partial [S] | Partial travel is the premium register. 100%-width sheet travel is cinematic and slow; reserve for page-turn moments |
| Lateral travel | 24–32px | Tab/sibling switches: same direction logic by tab order, smaller voice |
| Outgoing travel | ~60% of incoming, opposite sign | Plus dim to opacity 0; the old view recedes, it does not mirror |
| Easing | `cubic-bezier(.22,1,.36,1)` (ease-out quint-ish) | Fast start, long settle; the sharpen lands in the settle. No bounce, no spring overshoot on pages |
| Direction | Sign from depth difference, else sibling order | Forward = enter from right (+1); back = enter from left (−1). Depth beats order when both differ |
| Stack | Opaque views, `mix-blend-mode: normal` on snapshots | Default `plus-lighter` double-exposes and washes out mid-blur; opaque background on every view |
| Reveal gate | Entrance staggers delayed ≥ enter duration | Secondary content animates as the curtain lifts, never behind it |
| Input lock | Clicks ignored while `busy`; modifier/new-tab clicks untouched | One transition at a time; the browser's own open-in-new-tab is never hijacked |
| Reduced motion | Cut, or 140ms opacity-only crossfade | No slide, no blur. See Accessibility |

Direction is data, not decoration: keep a depth (and sibling order) per route —
`home: depth 0`, `detail: depth 1`, `settings: depth 0, order 1` — and derive the sign.
Hard-coding "this button slides left" per link breaks the moment the same view is
reached from somewhere else, and breaks browser Back completely.

## Build recipe

Complete working example: a three-view app shell (Home list → Detail, plus a lateral
Settings sibling) with hash routing, history Back support, scroll restoration, focus
management, View Transitions where available and an identical-keyframe WAAPI two-panel
fallback where not. The stage carries `view-transition-name: bps-stage` so the header
chrome stays pinned; for document-level navigation, drop the name and retarget the
pseudo-elements to `(root)` — keyframes unchanged.

```html
<div class="bps-app" id="bpsApp">
  <header class="bps-header">
    <span class="bps-brand">Northwind</span>
    <nav aria-label="Primary">
      <a href="#/home" data-nav="home" aria-current="page">Home</a>
      <a href="#/settings" data-nav="settings">Settings</a>
    </nav>
  </header>

  <main class="bps-stage" id="bpsStage">
    <section class="bps-view" data-view="home" aria-labelledby="bpsHomeH">
      <h1 id="bpsHomeH" tabindex="-1" data-focus>Projects</h1>
      <p class="bps-lede">Pick a project to open it. Forward slides in from the
        right, blurred until it lands; Back reverses.</p>
      <div class="bps-stagger">
        <a class="bps-card" style="--i:0" href="#/detail" data-nav="detail"
           data-title="Aurora Rebrand">
          <strong>Aurora Rebrand</strong><span>Identity · In review</span>
        </a>
        <a class="bps-card" style="--i:1" href="#/detail" data-nav="detail"
           data-title="Fern &amp; Co. Storefront">
          <strong>Fern &amp; Co. Storefront</strong><span>Commerce · Building</span>
        </a>
        <a class="bps-card" style="--i:2" href="#/detail" data-nav="detail"
           data-title="Atlas Field Guide">
          <strong>Atlas Field Guide</strong><span>Editorial · Draft</span>
        </a>
      </div>
    </section>

    <section class="bps-view" data-view="detail" aria-labelledby="bpsDetailH" hidden>
      <a class="bps-back" href="#/home" data-nav="home">&larr; Projects</a>
      <h1 id="bpsDetailH" tabindex="-1" data-focus>Project</h1>
      <p class="bps-lede">The heading was already sharp in the snapshot; the rows
        below waited for the reveal gate, so their stagger plays as the slide
        settles instead of behind it.</p>
      <div class="bps-stagger">
        <div class="bps-row" style="--i:0"><span>Status</span><strong>In review</strong></div>
        <div class="bps-row" style="--i:1"><span>Owner</span><strong>M. Perera</strong></div>
        <div class="bps-row" style="--i:2"><span>Due</span><strong>Friday</strong></div>
        <div class="bps-row" style="--i:3"><span>Files</span><strong>14</strong></div>
      </div>
    </section>

    <section class="bps-view" data-view="settings" aria-labelledby="bpsSettingsH" hidden>
      <h1 id="bpsSettingsH" tabindex="-1" data-focus>Settings</h1>
      <p class="bps-lede">A sibling of Home, not deeper than it — so this switch
        travelled 28px, not 48px.</p>
      <div class="bps-stagger">
        <label class="bps-row" style="--i:0"><span>Email summaries</span>
          <input type="checkbox" checked></label>
        <label class="bps-row" style="--i:1"><span>Weekly digest</span>
          <input type="checkbox"></label>
      </div>
    </section>
  </main>
</div>

<style>
.bps-app{--bps-dir:1;--bps-travel:48px;--bps-ease:cubic-bezier(.22,1,.36,1);
  display:flex;flex-direction:column;height:min(720px,100dvh);max-width:860px;
  margin:0 auto;background:#faf9f7;color:#1c1917;border:1px solid #e7e2da;
  border-radius:20px;overflow:hidden;font-family:system-ui,sans-serif}
.bps-header{display:flex;align-items:center;justify-content:space-between;
  padding:14px 20px;border-bottom:1px solid #e7e2da;background:#faf9f7;z-index:3}
.bps-brand{font-weight:700;letter-spacing:.02em}
.bps-header nav{display:flex;gap:6px}
.bps-header nav a{padding:8px 14px;border-radius:999px;color:#57534e;
  text-decoration:none;font-size:14px;min-height:36px;display:inline-flex;align-items:center}
.bps-header nav a[aria-current="page"]{background:#1c1917;color:#faf9f7}
.bps-header a:focus-visible,.bps-card:focus-visible,.bps-back:focus-visible{
  outline:3px solid #4da3ff;outline-offset:2px}
/* The stage is the transitioning surface; header chrome stays pinned. */
.bps-stage{position:relative;flex:1;min-height:0;overflow:hidden;
  view-transition-name:bps-stage;background:#faf9f7}
.bps-view{position:absolute;inset:0;overflow-y:auto;padding:28px 24px 40px;
  background:#faf9f7;overscroll-behavior:contain}
.bps-view[hidden]{display:none!important}
.bps-view h1{margin:0 0 8px;font-size:30px;line-height:1.15;outline:none}
.bps-lede{margin:0 0 22px;color:#57534e;line-height:1.55;max-width:52ch}
.bps-back{display:inline-block;margin-bottom:16px;color:#44403c;text-decoration:none;
  font-size:14px;padding:6px 0}
.bps-card{display:flex;flex-direction:column;gap:3px;padding:18px;margin-bottom:12px;
  background:#fff;border:1px solid #e7e2da;border-radius:14px;color:inherit;
  text-decoration:none}
.bps-card span{color:#78716c;font-size:14px}
.bps-row{display:flex;justify-content:space-between;align-items:center;gap:16px;
  padding:15px 2px;border-bottom:1px solid #e7e2da}
.bps-row span{color:#57534e}
/* Reveal gate: stagger delay starts after the 360ms slide, so entrances play
   as the curtain lifts. First paint (.is-first) has no curtain to wait for. */
.bps-view.is-revealed .bps-stagger>*{animation:bps-rise .45s var(--bps-ease) both;
  animation-delay:calc(330ms + var(--i,0)*55ms)}
.bps-view.is-first .bps-stagger>*{animation-delay:calc(var(--i,0)*55ms)}
@keyframes bps-rise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
.bps-app.is-transitioning .bps-view{pointer-events:none}

/* --- View Transitions path --------------------------------------------- */
/* Types carry direction semantically; --bps-dir/--bps-travel are also set
   inline by JS so engines without type support still slide correctly. */
html:active-view-transition-type(bps-forward){--bps-dir:1}
html:active-view-transition-type(bps-back){--bps-dir:-1}
::view-transition-group(bps-stage){animation-duration:.36s}
::view-transition-old(bps-stage),::view-transition-new(bps-stage){
  mix-blend-mode:normal;               /* opaque stack, no double exposure */
  animation-timing-function:cubic-bezier(.22,1,.36,1);
  animation-fill-mode:both}
::view-transition-old(bps-stage){animation-name:bps-out;animation-duration:.27s}
::view-transition-new(bps-stage){animation-name:bps-in;animation-duration:.36s}
@keyframes bps-in{
  0%{transform:translateX(calc(var(--bps-dir,1)*var(--bps-travel,48px)));
     filter:blur(3px);opacity:0}
  40%{filter:blur(8px);opacity:1}      /* blur peaks mid-slide */
  100%{transform:none;filter:blur(0);opacity:1}}   /* sharp on arrival */
@keyframes bps-out{
  0%{transform:none;filter:blur(0);opacity:1}
  100%{transform:translateX(calc(var(--bps-dir,1)*var(--bps-travel,48px)*-.6));
       filter:blur(8px);opacity:0}}    /* counter-slide, dim, blur away */
@media (prefers-reduced-motion:reduce){
  .bps-view.is-revealed .bps-stagger>*{animation:none}
  ::view-transition-old(bps-stage),::view-transition-new(bps-stage){animation:none}
}
</style>

<script>
const ROUTES = {                       // depth = hierarchy, order = sibling rank
  home:     { depth: 0, order: 0, title: 'Projects — Northwind' },
  detail:   { depth: 1, order: 0, title: 'Project — Northwind' },
  settings: { depth: 0, order: 1, title: 'Settings — Northwind' },
};
const app = document.getElementById('bpsApp');
const views = {};
document.querySelectorAll('.bps-view').forEach(el => { views[el.dataset.view] = el; });
const reducedMQ = matchMedia('(prefers-reduced-motion: reduce)');
const EASE = 'cubic-bezier(.22,1,.36,1)';
let current = 'home', busy = false;
const scrollPos = {};

function directionFor(from, to) {
  const a = ROUTES[from], b = ROUTES[to];
  if (b.depth !== a.depth) return { dir: Math.sign(b.depth - a.depth), lateral: false };
  return { dir: Math.sign(b.order - a.order) || 1, lateral: true };
}

async function navigate(to, opts = {}) {
  if (busy || to === current || !ROUTES[to]) return;
  busy = true;
  const from = current, fromEl = views[from], toEl = views[to];
  const { dir, lateral } = directionFor(from, to);
  const travel = lateral ? 28 : 48;
  scrollPos[from] = fromEl.scrollTop;
  current = to;
  if (opts.push !== false) history.pushState({ view: to }, '', '#/' + to);
  app.classList.add('is-transitioning');
  app.setAttribute('aria-busy', 'true');

  const prepare = () => {              // everything except visibility
    if (opts.title) toEl.querySelector('[data-focus]').textContent = opts.title;
    document.title = opts.title ? opts.title + ' — Northwind' : ROUTES[to].title;
    document.querySelectorAll('.bps-header nav a').forEach(a => {
      if (a.dataset.nav === to) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    toEl.scrollTop = opts.restore ? (scrollPos[to] || 0) : 0;
    toEl.classList.remove('is-first', 'is-revealed');
    void toEl.offsetWidth;             // restart the gated stagger
    toEl.classList.add('is-revealed');
  };
  const swap = () => { prepare(); fromEl.hidden = true; toEl.hidden = false; };

  try {
    if (reducedMQ.matches) {
      swap();                          // cut + 140ms opacity-only crossfade
      await toEl.animate([{ opacity: 0 }, { opacity: 1 }],
        { duration: 140, easing: 'ease-out' }).finished.catch(() => {});
    } else if ('startViewTransition' in document) {
      document.documentElement.style.setProperty('--bps-dir', String(dir));
      document.documentElement.style.setProperty('--bps-travel', travel + 'px');
      let transition;
      try {
        transition = document.startViewTransition({
          update: swap,
          types: [dir > 0 ? 'bps-forward' : 'bps-back'],
        });
      } catch (err) {                  // engine without types support
        transition = document.startViewTransition(swap);
      }
      // finished REJECTS if the transition is skipped — swallow, clean up in finally.
      await transition.finished.catch(() => {});
    } else {
      // WAAPI two-panel fallback: identical keyframes on the live panels.
      prepare();
      toEl.hidden = false;
      fromEl.style.zIndex = '1'; toEl.style.zIndex = '2';
      fromEl.style.willChange = toEl.style.willChange = 'transform, filter';
      const incoming = toEl.animate([
        { transform: 'translateX(' + dir * travel + 'px)', filter: 'blur(3px)', opacity: 0, offset: 0 },
        { filter: 'blur(8px)', opacity: 1, offset: 0.4 },
        { transform: 'none', filter: 'blur(0px)', opacity: 1, offset: 1 },
      ], { duration: 360, easing: EASE, fill: 'both' });
      const outgoing = fromEl.animate([
        { transform: 'none', filter: 'blur(0px)', opacity: 1 },
        { transform: 'translateX(' + dir * travel * -0.6 + 'px)', filter: 'blur(8px)', opacity: 0 },
      ], { duration: 270, easing: EASE, fill: 'both' });
      await Promise.all([incoming.finished, outgoing.finished]).catch(() => {});
      fromEl.hidden = true;
      fromEl.style.zIndex = toEl.style.zIndex = '';
      fromEl.style.willChange = toEl.style.willChange = '';
      incoming.cancel(); outgoing.cancel();
    }
  } finally {
    busy = false;
    app.classList.remove('is-transitioning');
    app.removeAttribute('aria-busy');
    if (opts.focus !== false) {
      toEl.querySelector('[data-focus]').focus({ preventScroll: true });
    }
  }
}

document.addEventListener('click', e => {
  const link = e.target.closest('a[data-nav]');
  if (!link || e.defaultPrevented) return;
  // Never hijack the browser's own gestures: new tab/window, download, etc.
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  if (link.target === '_blank' || link.hasAttribute('download')) return;
  e.preventDefault();
  if (busy) return;                    // ignore clicks mid-transition
  navigate(link.dataset.nav, { title: link.dataset.title });
});

addEventListener('popstate', e => {
  const to = (e.state && e.state.view) || location.hash.replace('#/', '') || 'home';
  // Back during a transition: the URL already changed, so retry once it settles
  // rather than dropping the navigation and desyncing URL from view.
  if (busy) setTimeout(() => navigate(to, { push: false, restore: true }), 400);
  else navigate(to, { push: false, restore: true });
});

// Initial view from the URL, no transition, stagger ungated (.is-first).
const initial = location.hash.replace('#/', '');
if (ROUTES[initial] && initial !== 'home') {
  views.home.hidden = true; views[initial].hidden = false; current = initial;
}
history.replaceState({ view: current }, '', '#/' + current);
document.querySelectorAll('.bps-header nav a').forEach(a => {
  if (a.dataset.nav === current) a.setAttribute('aria-current', 'page');
  else a.removeAttribute('aria-current');
});
views[current].classList.add('is-revealed', 'is-first');
document.title = ROUTES[current].title;
</script>
```

Notes that matter in production:

- **Root vs named stage.** The recipe names the stage so app chrome stays pinned. For
  document-to-document navigation add `@view-transition { navigation: auto; }` in both
  documents' CSS, remove `view-transition-name`, and retarget every pseudo-element to
  `::view-transition-old(root)` / `::view-transition-new(root)`. Same keyframes, same
  tokens; direction then comes from `:active-view-transition-type()` set by the
  `pageswap`/`pagereveal` events instead of JS route data.
- **The blur lives on snapshots or panels, never on live text.** In the VT path the
  filter animates on the pseudo-element snapshot — the real DOM is already swapped and
  sharp underneath. In the WAAPI path the filter is on the panel wrapper and is
  cancelled in cleanup. Either way, no frame of resting UI is ever blurred, and text is
  never re-rasterised at intermediate blur radii after arrival.
- **Opaque or it breaks.** Every view needs an opaque background and snapshots need
  `mix-blend-mode: normal`. The default blend (`plus-lighter`) plus two blurred
  snapshots double-exposes into a washed-out smear, and a transparent view lets the
  outgoing page ghost through the incoming one.
- **The promise trap.** `transition.finished` (and WAAPI `.finished`) reject when the
  transition is skipped — a second navigation, a hidden tab, an engine bail-out. Bare
  `await` then throws and your `busy` flag never clears: the app looks frozen. Swallow
  the rejection and put all cleanup in `finally`, exactly as the recipe does.
- **Reveal gate, honestly scoped.** Gate only secondary content (rows, cards below the
  heading). The heading and primary content must be present and sharp in the snapshot —
  gating them too means the slide arrives at an empty page that then populates, which
  reads as a second load. Gate delay = enter duration minus ~30ms so the stagger starts
  as the settle begins, not after a dead beat.
- **Interruptibility.** Mid-transition clicks are ignored, not queued — a queued
  navigation firing 360ms later feels like the app acting on its own. If your product
  needs interruptible navigation (rapid tab tapping), cancel into the new transition
  from the current visual state instead; do not just drop the `busy` guard, or two
  swaps will interleave and corrupt scroll/focus state.

## Mobile / touch

- Height in `100dvh`, never `100vh`: the collapsing browser chrome otherwise resizes
  the stage mid-slide and the snapshot stretches. Respect `env(safe-area-inset-*)` on
  the header/footer chrome that stays pinned outside the stage.
- Do not hijack edge swipes. The OS/browser back gesture owns the screen edges; this
  transition is the *result* of navigation, not a gesture handler. If you add
  swipe-to-go-back, it must be cancellable and drive the same keyframes by progress —
  a separate half-implemented gesture slide fighting this one is worse than none.
- `overflow-x: hidden` on the stage (the recipe's `overflow: hidden`) and
  `overscroll-behavior: contain` on views, so a 48px travel never creates a horizontal
  scrollbar flash or chains scroll to the page behind.
- Tap targets ≥44px and the input lock is short (360ms) — but a tap during it is
  dropped, so keep the lock exactly the transition length, never padded "for safety".
  Dropped taps on a slow device read as a broken app.
- Blur is the expensive part on low-end GPUs (see Performance). On coarse-pointer /
  small-screen devices, dropping the peak to 6px and travel to 36px keeps the feel and
  halves the raster cost; do it with a media query on the tokens, not a JS branch.

## Accessibility

- **Reduced motion: cut or 140ms opacity-only crossfade.** No slide, no blur, no
  stagger. Enforced in JS (the VT/WAAPI slide paths never run) and in CSS (pseudo-
  element and stagger animations removed) so neither layer alone can reintroduce it.
  Check `matchMedia` at navigation time, not once at load — the recipe holds the
  `MediaQueryList` and reads `.matches` per navigation, so an OS toggle mid-session is
  honoured.
- **Focus moves with the view.** After navigation, focus lands on the new view's heading
  (`tabindex="-1"`, `preventScroll`) so keyboard and screen-reader users start at the
  top of the new page, not stranded on a link in a hidden view. Never leave focus
  inside a `hidden` subtree.
- `aria-current="page"` tracks the active nav item; `aria-busy` marks the app during
  the 360ms swap. The transition itself needs no live-region announcement — the focus
  move plus `document.title` update already announce the new view.
- Direction is never the only signal: headings, back links and breadcrumbs carry the
  hierarchy in text. A user who cannot perceive the slide loses nothing.
- Blur never rests on content, so there is no contrast or legibility state to audit at
  rest; mid-transition frames are transient and non-interactive (pointer-events off).
- Keyboard activation (Enter on a link) goes through the same click handler with
  `button === 0` semantics preserved; modifier-click and middle-click keep their
  native behaviour because the handler returns before `preventDefault`.

## Performance

- The VT path animates composited snapshots — transform, opacity and filter on two
  stage-sized layers. Filter is the cost: an 8px blur over a full viewport re-rasters
  every frame on some engines. Cap the peak at 8px (12px only for small stages),
  keep travel partial, and keep view backgrounds flat colours under the blur — busy
  photographic backgrounds under a full-screen blur are the jank case.
- WAAPI fallback: `will-change: transform, filter` is set only for the 360ms of the
  transition and cleared in cleanup. A permanent `will-change` on every view keeps
  stage-sized layers alive forever for a once-per-navigation effect.
- No layout animation anywhere: transform/filter/opacity only, views absolutely
  positioned in a fixed stage, so a navigation triggers zero reflow of surrounding UI.
- One transition at a time is also the performance budget — the `busy` guard prevents
  stacked blurs. Idle cost is zero: no rAF loop, no scroll listener, no timers.
- Snapshot size follows the stage: a named stage smaller than the viewport (app shell
  with pinned chrome) is cheaper than `root` on a full page. Prefer the smallest
  surface that still reads as "the page".
- If a low-end device still stutters, cut in this order: blur peak 8→6px, travel
  48→32px, duration 360→300ms. Never cut the direction logic or the cleanup.

## Do / Don't

- Do derive direction from route depth/order data, so Back, deep links and alternate
  entry points all slide the correct way without per-link flags.
- Do keep exit ~75% of enter and the outgoing travel ~60% with a dim — asymmetry is
  what makes it read as depth instead of a carousel.
- Do sharpen exactly on arrival: blur 0 and opacity 1 in the final keyframe, ease-out
  settle. Arriving still-soft then snapping sharp is the cheap version of this effect.
- Do gate secondary staggers behind the slide; do keep headings in the snapshot.
- Don't blur live text at rest, leave a filter on a view after cleanup, or use
  `backdrop-filter` to fake this — the blur belongs to the transition surface only.
- Don't slide to unready content, queue mid-transition clicks, or hijack
  modifier/middle clicks and edge-swipe back.
- Don't use full-width (100%) travel or >500ms durations for routine app navigation;
  that register is a cinematic page turn and taxes every tap.
- Don't add bounce/spring overshoot, rotation, or scale to the page slide. One axis,
  one blur, one dim — extra axes turn navigation into a demo.

## Combination notes

Router — which slide/wipe/blur skill is this?

| Ask | Skill | Why |
|---|---|---|
| Marketing page change, curved/brushstroke/colour/pixel wipe spectacle | `curved-wipe` / `brushstroke-wipe` / `colour-flood` / `pixel-wipe` | Page wipes with no navigation-direction or blur contract |
| Heading or line sharpening from blur, per character/word | `text-reveal` | Blur-focus at text scale, entrance not navigation |
| Play/pause, copy/copied glyph crossfading with scale+blur in a fixed slot | `icon-swap` | Binary state glyph; blur is a garnish, no travel, no hierarchy |
| Dialog arriving/leaving fast with scale and fade | `fast-exit-modal` | Overlay contract; a modal is not a deeper page |
| Cards/rows rising in sequence inside a view | staggered-fade family | Component entrance — here it is the gated secondary layer, not the transition |
| App view → deeper/back/sibling view, directional slide, blur peaks mid-flight | **`blurred-page-slide`** (this) | Navigation direction + transient blur + dim, VT first, WAAPI fallback |

- **Composes with:** the gated stagger inside each view (its delay is defined relative
  to this skill's enter duration — change one, change both), `icon-swap` controls in
  the pinned chrome, and scroll-reveal content *below the fold* of the incoming view
  (it triggers on scroll, after arrival, so no gate conflict).
- **Does not compose with:** another page-transition system on the same routes (wipe
  *or* slide, never both), a preloader curtain over the same navigation, or
  parallax/hero motion on the incoming view's first screen — the slide already owns
  that 360ms.
- Budget check: if a screen also has a hero effect, the slide stays at the quiet end
  (300ms, 32px, 6px blur). Navigation is infrastructure; it should be felt as
  orientation, not remembered as an effect.

## What changed from the reel claim

The Charles Liu reel slot shows the idea — select an option, the next page slides in
blurred — but its internals were not observable, so nothing here is attributed to it:
durations, blur radius, travel and easing are synthesis from the canonical equivalents
(lade.digital's opened view-transition build for the snapshot/blend/gate/promise
mechanics; glinui blur-fade 8px/500ms and transition-kit 200/300ms + 60px at
snippet level [S] for the token ranges). Three deliberate departures from a literal
reel recreation, each needed for live use: travel is partial (48px) and duration
capped at 360ms instead of the cinematic full-width ~0.95s sheet seen in the opened
reference; direction is derived from route depth/order so Back and lateral tabs behave
correctly, not just the forward tap the reel shows; and a WAAPI two-panel fallback with
identical keyframes covers engines without View Transitions, with reduced motion
reduced to a cut/140ms crossfade. The honesty guard for reuse: present this as
"directional blurred page slide, parameters tuned for app navigation", never as a
recreation of the reel's exact effect.
