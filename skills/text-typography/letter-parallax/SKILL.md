---
name: letter-parallax
description: "Build a letter-parallax section \u2014 one giant outlined word (4\u20139 letters) behind a subject image in a depth sandwich (background \u2192 word \u2192 subject \u2192 foreground copy), each letter translating Y at its own alternate-sign rate on one linear scroll scrub (total travel 30\u201390px, \u22640.35em), shearing apart as the section enters/leaves and clicking into a perfectly aligned readable word at progress 0.5, subject drifting at a slower third rate. Includes a portrait cutout / solid sandwich mode (pack #12): giant solid word behind a cut-out portrait/product, optional second word in front, pointer parallax separating the layers. Mobile amplitude cut 40%, static aligned composition under reduced motion. Decorative word only \u2014 never the page's only heading."
---

# Letter Parallax (differential-speed giant word)

One giant display word sits **behind** the subject — house, product, person —
in a depth sandwich: background → outlined word → subject image → foreground
copy. As the section scrolls through the viewport, alternate letters travel
Y at different signed rates, so the word shears apart into a skyline entering
and leaving, and **re-forms into the perfectly set, readable word exactly at
section centre (progress 0.5)**. That aligned beat is the craft detail AI
usually skips: random per-letter drift with no aligned state reads as broken
type, while a word that clicks into place mid-scroll reads as designed. The
second detail is **relative motion**: the subject parallaxes at a third,
slower rate (or stays fixed), so letters visibly move *against* it and get
occluded by it — the occlusion is what sells the depth, not the travel alone.
Third: parallax is **linear in scroll** (`ease: none`) — any easing curve on a
scrub feels like lag, because the letters stop tracking the scrollbar.

## When to use

- A brand/product/place section where one short word *is* the statement:
  property and architecture ("HAVEN" behind the house), fashion drops,
  hotels, studios, a product name behind the product shot.
- A mid-page chapter break: one section, one word, one subject, foreground
  copy carrying the actual message and CTA.
- Register: editorial/architectural — outlined stroke type on a quiet ground,
  subject image doing the colour work.

## When NOT to use

- Letters should react to the cursor (variable-font swell near pointer) →
  `text-pressure` (pointer-driven, fitted line, no scroll, no sandwich).
- A paragraph should ink in word-by-word on scrub (opacity/blur front) →
  `10-scroll-text-reveal` (reveal, not differential travel).
- The word is long, multi-word, or must be read at all times (headline,
  instructions, legal) — sheared letters are deliberately unreadable at the
  extremes; this word is decoration.
- No subject to occlude the word: letters drifting behind empty space is
  just wobbly type. Without the sandwich, pick another effect.
- More than one such section per page — the aligned beat is a signature;
  repeating it turns it into wallpaper. (Two maximum, far apart, different
  words, if the page is long.)

## Reference examples

- Den Kravchu reel "9 web effects that make sites feel alive" (GetLayers
  templates, comment funnel) — slot 8: alternate letters scroll at different
  speeds, giant outlined word behind a house. Reel internals NOT claimed;
  mechanism rebuilt below from the description.
- SNIPPET: GSAP parallax layers `data-speed` — `yPercent` proportional to
  speed, `scrub: true`, `ease: 'none'`, keep differences small (motion
  sickness) — buildmotions.com/blog/gsap-scrolltrigger-examples.
- SNIPPET: layered parallax hero — `shift = (1 − speed) * 50`, `fromTo`
  `yPercent −shift → shift`, trigger clamped top-bottom / bottom-top —
  gsapvault.com/blog/gsap-animation-examples.
- SNIPPET: MotionKit GSAP parallax guide — scrub number = catch-up
  smoothing; background −80…−120px, foreground −150…−200px per viewport;
  transform only — motionkit.io/blog/wordpress-parallax-scrolling-gsap-guide.
  (Those layer travels are far larger than this skill's per-letter cap —
  letters are type, not scenery.)
- SNIPPET: ScrollEffect `data-speed`/`data-lag` demo (speed 0.7 slower,
  1.2 faster + lag) — gsap4-demos.webflow.io/scroll-trigger.
- Per-letter split discipline (aria-hidden spans + real heading for screen
  readers) carried over from library `text-pressure` /
  `10-scroll-text-reveal`.
- Synthesis values below are labelled [S]; reel amplitudes/speeds unknown.

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Word | 4–9 letters, one word | Shorter reads at a glance in the aligned beat |
| Font size | `clamp(6rem, 22vw, 20rem)` [S] | Display ≥96px; `white-space: nowrap` |
| Letter travel | 30–90px **total** across the scroll range, alternate sign | Extreme offset is half: ±15–45px |
| Travel cap | total ≤ 0.35em | Cap wins over px on small display sizes |
| Amplitude pattern | even letters +full, odd −0.75× [S] | Asymmetry stops a mechanical zipper look |
| Aligned state | progress 0.5 → every letter `y = 0` | The craft beat; non-negotiable |
| Scrub | one linear scrub, catch-up smoothing 0.6–1 (GSAP) or dt-lerp (vanilla) | `ease: 'none'` — linear in scroll |
| Range | section top-bottom → bottom-top (full pass) | Progress 0.5 = section centre = viewport centre |
| Subject rate | 0–0.4× letter rate [S] | Relative motion is the effect; recipe uses ~0.3× |
| Stroke | `-webkit-text-stroke` 1.5–2.5px, fill transparent or ≤12% tint [S] | Fallback: solid low-opacity fill |
| Depth order | bg → word (z1) → subject (z2) → copy (z3) | Subject occludes middle letters |
| Mobile | amplitude × 0.6 (−40%) under 768px | Same px travel feels bigger on a phone |
| Overflow | section `overflow: clip` | Letters never cause x-scroll |

## Build recipe

Complete working page (vanilla scroll progress — no dependency; GSAP mapping
at the end). Lead and outro sections exist so the full pass can be scrolled;
on a real page the letter section sits between normal content. The giant word
is split by JS into per-letter spans inside an `aria-hidden` container; the
real heading is the visible foreground `<h2>`, so screen readers never meet
the sheared letters. Hidden/offset states are applied by JS only — no-JS and
reduced-motion visitors get the aligned composition.

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Haven — letter parallax</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@500;800;900&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet">
</head>
<body>
<header class="nav">
  <a class="brand" href="#">HAVEN<sup>®</sup></a>
  <nav aria-label="Primary"><a href="#stay">Stay</a><a href="#house">House</a><a href="#book">Book</a></nav>
</header>

<main>
  <section class="lead">
    <p class="kicker">Scroll — the word sets itself at centre</p>
    <h1>A quiet house,<br>held by light.</h1>
  </section>

  <!-- Depth sandwich: word (z1) → subject (z2) → copy (z3) -->
  <section class="lp" id="house" aria-labelledby="lp-heading">
    <div class="lp-word" data-word="HAVEN" aria-hidden="true"></div>

    <figure class="lp-subject" id="lpSubject">
      <img src="https://picsum.photos/seed/haven-house/1200/1500"
           alt="The Haven house at dusk, warm light in every window"
           width="1200" height="1500" loading="lazy" decoding="async">
    </figure>

    <div class="lp-copy">
      <p class="kicker">01 — The house</p>
      <h2 id="lp-heading">Haven — a house that holds the light</h2>
      <p>Five rooms, one long window wall, and a garden that does the
         decorating. Sleeps eight; mornings included.</p>
      <a class="cta" id="book" href="#stay">Check dates</a>
    </div>

    <p class="lp-state" id="lpState" aria-hidden="true">sheared</p>
  </section>

  <section class="outro" id="stay">
    <p class="kicker">02 — Stay</p>
    <h2>Past centre, the letters shear away again.</h2>
    <p>Scroll back up: the word re-forms at the same centre point, every
       time. That repeatability is the difference between parallax and drift.</p>
  </section>
</main>
</body>
</html>
```

```css
:root{
  --ground:#101312; --ink:#f2efe9; --muted:#a8a49a;
  --accent:#e8b34b; --line:rgba(242,239,233,.16);
}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;background:var(--ground);color:var(--ink);
  font-family:"Archivo",system-ui,sans-serif;line-height:1.55}
.nav{position:fixed;inset:0 0 auto;z-index:10;display:flex;
  justify-content:space-between;align-items:center;
  padding:1rem clamp(1rem,4vw,3rem);mix-blend-mode:difference}
.nav a{color:var(--ink);text-decoration:none;font-weight:800;letter-spacing:.08em}
.nav nav{display:flex;gap:1.5rem}
.nav nav a{font-family:"IBM Plex Mono",monospace;font-weight:400;
  font-size:.78rem;text-transform:uppercase}
.kicker{font-family:"IBM Plex Mono",monospace;font-size:.75rem;
  letter-spacing:.22em;text-transform:uppercase;color:var(--accent);margin:0 0 1rem}
.lead,.outro{min-height:92svh;display:flex;flex-direction:column;
  justify-content:center;padding:6rem clamp(1rem,6vw,5rem)}
.lead h1,.outro h2{font-size:clamp(2.6rem,7vw,6rem);line-height:.98;
  letter-spacing:-.02em;margin:0;max-width:12ch}
.outro p{color:var(--muted);max-width:46ch}

/* --- Letter-parallax section --- */
.lp{position:relative;isolation:isolate;overflow:clip;
  min-height:100svh;display:grid;place-items:center;
  padding:7rem clamp(1rem,5vw,4rem);
  background:radial-gradient(90% 70% at 50% 42%,#1b201d 0%,var(--ground) 68%)}
.lp-word{position:absolute;inset:0;z-index:1;display:flex;
  align-items:center;justify-content:center;pointer-events:none;
  font-weight:900;font-size:clamp(6rem,22vw,20rem);line-height:1;
  letter-spacing:.02em;white-space:nowrap;color:transparent;
  -webkit-text-stroke:2px rgba(242,239,233,.55)}
@supports not (-webkit-text-stroke:1px black){
  .lp-word{color:rgba(242,239,233,.14)} /* solid low-opacity fallback */
}
.lp-word span{display:inline-block;will-change:transform}
.lp.is-aligned .lp-word{-webkit-text-stroke-color:var(--accent)}
.lp-subject{position:relative;z-index:2;margin:0;
  width:min(36vw,500px);aspect-ratio:4/5;overflow:hidden;border-radius:6px;
  box-shadow:0 40px 90px rgba(0,0,0,.55)}
.lp-subject img{width:100%;height:100%;object-fit:cover;display:block}
.lp-copy{position:absolute;z-index:3;left:clamp(1rem,5vw,4rem);
  bottom:clamp(1.25rem,5vh,3.5rem);max-width:34ch}
.lp-copy h2{font-size:clamp(1.6rem,3vw,2.4rem);line-height:1.05;margin:0 0 .6rem}
.lp-copy p{color:var(--muted);margin:0 0 1.1rem}
.cta{display:inline-block;padding:.8rem 1.4rem;border:1px solid var(--ink);
  border-radius:999px;color:var(--ink);text-decoration:none;font-weight:800}
.cta:hover,.cta:focus-visible{background:var(--accent);
  border-color:var(--accent);color:#171410}
.lp-state{position:absolute;z-index:3;right:clamp(1rem,5vw,4rem);
  bottom:clamp(1.25rem,5vh,3.5rem);margin:0;
  font-family:"IBM Plex Mono",monospace;font-size:.72rem;
  letter-spacing:.22em;text-transform:uppercase;color:var(--muted)}
.lp.is-aligned .lp-state{color:var(--accent)}

@media (max-width:767px){
  .lp-subject{width:min(74vw,420px)}     /* subject must not swallow the word */
  .lp-word{font-size:clamp(5.5rem,26vw,10rem)}
  .lp-copy{max-width:30ch}
  .lp-state{display:none}
}
@media (prefers-reduced-motion:reduce){
  html{scroll-behavior:auto}
  /* Letters/subject are set static-aligned by JS; nothing animates here. */
}
```

```js
(function () {
  'use strict';
  var section = document.querySelector('.lp');
  var wordEl = section.querySelector('.lp-word');
  var subject = document.getElementById('lpSubject');
  var stateEl = document.getElementById('lpState');
  var reducedMQ = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* Split into per-letter spans. Container is aria-hidden; the real
     heading is the visible foreground <h2>. */
  var letters = wordEl.getAttribute('data-word').split('').map(function (ch) {
    var s = document.createElement('span');
    s.textContent = ch;
    s.setAttribute('aria-hidden', 'true');
    wordEl.appendChild(s);
    return s;
  });

  /* Signed half-travel per letter: even +full, odd -0.75x.
     Total travel = 2 x half, capped at 90px and at 0.35em. */
  var amps = [], subjectAmp = 0;
  function measure() {
    var fontPx = parseFloat(getComputedStyle(wordEl).fontSize) || 160;
    var half = Math.min(45, 0.175 * fontPx);          /* 0.35em total cap */
    if (window.innerWidth < 768) half *= 0.6;         /* mobile -40% */
    amps = letters.map(function (_, i) { return i % 2 === 0 ? half : -half * 0.75; });
    subjectAmp = half * 0.3;                          /* slower third rate */
  }

  /* Progress 0 = section top at viewport bottom, 1 = section bottom at
     viewport top, 0.5 = centres coincide (the aligned beat). */
  function targetProgress() {
    var r = section.getBoundingClientRect();
    var vh = window.innerHeight || 1;
    var p = (vh - r.top) / (vh + r.height);
    return Math.max(0, Math.min(1, p));
  }

  /* Linear mapping, ease none: y = amp * (1 - 2p), so p=0.5 -> y=0. */
  function render(p) {
    var k = 1 - 2 * p;
    for (var i = 0; i < letters.length; i++) {
      letters[i].style.transform = 'translate3d(0,' + (amps[i] * k).toFixed(2) + 'px,0)';
    }
    subject.style.transform = 'translate3d(0,' + (subjectAmp * k).toFixed(2) + 'px,0)';
    var aligned = Math.abs(p - 0.5) < 0.02;
    section.classList.toggle('is-aligned', aligned);
    if (stateEl) stateEl.textContent = aligned ? 'aligned — readable' : 'sheared';
  }

  function setStatic() {           /* reduced motion: aligned, no listeners */
    letters.forEach(function (s) { s.style.transform = ''; });
    subject.style.transform = '';
    section.classList.add('is-aligned');
    if (stateEl) stateEl.textContent = 'aligned — static';
  }

  /* Catch-up smoothing (scrub 0.6-1 equivalent): displayed progress lerps
     toward scroll progress; mapping itself stays linear, and it settles
     exactly on 0.5 when the user stops at centre. */
  var current = targetProgress(), raf = 0, active = false, lastT = 0;
  function frame(t) {
    raf = 0;
    var dt = Math.min(0.05, (t - lastT) / 1000 || 0.016);
    lastT = t;
    var target = targetProgress();
    current += (target - current) * (1 - Math.exp(-dt * 7));
    if (Math.abs(target - current) < 0.0005) current = target;
    render(current);
    if (active && current !== target) raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf && active) { lastT = performance.now(); raf = requestAnimationFrame(frame); } }

  var io = new IntersectionObserver(function (entries) {
    active = entries[0].isIntersecting;
    if (active) kick();
  }, { rootMargin: '20% 0px' });

  function start() {
    measure();
    current = targetProgress();
    render(current);
    io.observe(section);
    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', onResize);
  }
  function stop() {
    io.disconnect();
    window.removeEventListener('scroll', kick);
    window.removeEventListener('resize', onResize);
    if (raf) cancelAnimationFrame(raf);
    raf = 0; active = false;
    setStatic();
  }
  var resizeTimer = 0;
  function onResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { measure(); kick(); }, 150);
  }

  if (reducedMQ.matches) { measure(); setStatic(); } else { start(); }
  reducedMQ.addEventListener('change', function (e) {
    if (e.matches) stop(); else start();
  });
})();
```

GSAP equivalent, if the page already loads ScrollTrigger — same geometry,
`scrub` number is the catch-up smoothing, `ease: 'none'` keeps it linear.
Set initial `y` to `+amp` and tween to `−amp` so progress 0.5 lands on 0:

```js
/* Assumes gsap + ScrollTrigger registered, amps[] measured as above,
   letters = '.lp-word span'. Alternative to the vanilla driver — pick one. */
gsap.set('.lp-word span', { y: function (i) { return amps[i]; } });
gsap.to('.lp-word span', {
  y: function (i) { return -amps[i]; },
  ease: 'none',
  scrollTrigger: { trigger: '.lp', start: 'top bottom', end: 'bottom top', scrub: 0.8 }
});
gsap.fromTo('#lpSubject', { y: subjectAmp }, {
  y: -subjectAmp, ease: 'none',
  scrollTrigger: { trigger: '.lp', start: 'top bottom', end: 'bottom top', scrub: 0.8 }
});
```

Variants: **graded ramp** (amplitude grows left→right, same sign — word
tilts like a ramp instead of skyline shear); **centre-weighted** (middle
letters near-still, edges travel most — calmer, subject stays framed);
**weave** (duplicate 1–2 letters as a foreground layer clipped in front of
the subject, same spans/amps — award tier, registration-critical: the copy
must track its twin to sub-pixel or the seam shows); **one solid letter**
(fill a single letter with the accent, rest outlined — focal point, use
sparingly); **cutout subject** (transparent PNG/WebP person or product
instead of a photo card — stronger occlusion, needs art-directed edges;
full treatment in the portrait cutout / solid sandwich mode below).

## Portrait cutout / solid sandwich mode (pack #12)

Same depth sandwich, different register: a giant **solid filled** word behind a **cut-out portrait or product**, the subject occluding the middle letters, optionally a second word in front so the subject sits between two words. Where the outlined mode is editorial/architectural and scroll-sheared, this mode is the poster/hero register — solid type, photographic subject, layers separated by pointer or scroll parallax rather than per-letter shear. Pick one register per section; don't outline *and* sandwich-front the same word.

**Layer stack (four layers):** backdrop colour/photo plate (z1) → giant word (z2) → subject cutout, alpha WebP/PNG (z3) → foreground copy/CTA, or the optional front word (z4). Same-dimension back/front plates register without offsets — author the cutout on the same canvas as the backdrop plate and the occlusion lands where it was art-directed.

**Cutout quality is the effect.** Clean alpha edge, hair detail intact, feather 1–2px maximum, and a slight drop-shadow from the subject onto the word to sell the separation. A haloed or over-feathered edge reads as a sticker, not depth. Production default is a pre-cut alpha asset; runtime canvas chroma-keying (keying by backdrop-colour distance) only works on plain studio backgrounds and is a fallback, not the pipeline.

**Word rules:** one short word, heavy weight, 16–24vw [S], line-height ~0.85. The subject covers the lower-middle third of the word; covering more than half makes it unreadable. The word must stay guessable from the visible letter parts — test by squinting at the static composition. In this mode the word may be the real `<h1>` (it is meant to be read, unlike the sheared decorative word), but only if it remains legible with the subject in place; otherwise keep the foreground heading carrying meaning as in the main recipe.

**Parallax:** pointer move drives layers at different rates — back word ∓10–26px, subject ±12px, front word ±46px [from ref] — damped with lerp so layers glide rather than track the cursor rigidly; or scroll-scrub the Y rates instead (linear, per the main recipe). Overscan every layer to 104–116% so edges never show at full travel. Front-word variant: two words, one behind and one in front, subject between — the front word gets the largest rate because it's nearest the viewer.

```js
// Solid sandwich pointer parallax: layers drift at different rates,
// damped by lerp. data-depth = px travel at full pointer deflection
// (back word -18, subject 12, front word 46). Overscan layers in CSS
// (scale 1.08+) so edges never show.
(function () {
  'use strict';
  var hero = document.querySelector('.sandwich');
  if (!hero || matchMedia('(prefers-reduced-motion: reduce)').matches) return; // static stack
  var layers = Array.prototype.map.call(hero.querySelectorAll('[data-depth]'), function (el) {
    return { el: el, depth: parseFloat(el.getAttribute('data-depth')) || 0 };
  });
  var tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
  function frame() {
    raf = 0;
    cx += (tx - cx) * 0.08; // damped lerp
    cy += (ty - cy) * 0.08;
    layers.forEach(function (l) {
      l.el.style.transform =
        'translate3d(' + (cx * l.depth).toFixed(2) + 'px,' + (cy * l.depth * 0.6).toFixed(2) + 'px,0)';
    });
    if (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }
  hero.addEventListener('pointermove', function (e) {
    var r = hero.getBoundingClientRect();
    tx = ((e.clientX - r.left) / r.width) * 2 - 1;  // -1..1
    ty = ((e.clientY - r.top) / r.height) * 2 - 1;
    kick();
  }, { passive: true });
  hero.addEventListener('pointerleave', function () { tx = 0; ty = 0; kick(); });
})();
```

**Mobile / reduced motion / performance (this mode):** phone — refit the word in vw, crop the subject larger, pin copy to the bottom; if the crop covers the word, move the copy to the front layer. Pointer parallax simply never fires on touch — the static stack must already look designed (or swap in the scroll-scrub rates). Reduced motion: static stack, no parallax. Performance: two images + text is the cheapest hero in the pack — WebP alpha, `width`/`height` attributes, hero height set in CSS pre-load so there's no CLS. Alt text: describe the subject once; decorative layers get `alt=''`.

References (snippet-level, reel internals not claimed): text-behind-image hero CSS (two-layer cut, z stack, lower-third rule) https://gorkemkara.net/ai/text-behind-image-hero-css · portrait studio hero (behind+front words, runtime keying, parallax rates) https://we.inc/components/hero-sections/portrait-studio-hero-with-a-giant-headline-that-passes-behind-the-sitter-and-in-front-of-her · layered header cost (real text, overscan, reduced motion) https://dev.to/josh_zoerner/what-a-layered-parallax-header-should-cost-in-kb-in-lighthouse-and-for-screen-readers-1al3

## Mobile / touch

- Scroll-driven, no hover: works on touch unchanged. Amplitude × 0.6 under
  768px (recipe `measure()`), because the same px travel on a small viewport
  reads as a bigger, sicker motion — amplitude is the first thing to cut.
- Word may crop at the edges intentionally, but keep ≥70% of it visible at
  the aligned state; check the longest word at 360px wide, not the average.
- Re-art-direct the subject per breakpoint: on portrait it must not cover
  the whole word (recipe: 74vw card, word bumped to 26vw). If the subject
  hides every letter, there is no effect left to see.
- Foreground copy sits low and narrow; keep it clear of the subject card and
  of the letters' travel band so nothing collides mid-shear.
- `100svh` section height and debounced resize re-measure keep the mobile
  URL bar from shifting the aligned point mid-scroll.

## Accessibility / reduced motion

- The giant word is decoration: container and spans `aria-hidden`, real
  heading is the visible foreground `<h2>` (which names the word for screen
  readers). Never the only H1, never the only carrier of the name.
- `prefers-reduced-motion`: letters and subject static at the aligned state,
  no scroll listeners — the composition still looks designed, not broken.
  The recipe also reacts live if the OS setting changes mid-session.
- No pinning: pass-through parallax only, so no scroll trapping and no
  focus-order surprises. Foreground CTA stays reachable and visible.
- Vestibular guard is the amplitude cap (≤0.35em total, −40% mobile) plus
  the reduced-motion off switch; do not raise travel for "more wow".
- Outlined type is low-contrast by design — acceptable only because it is
  decorative. All real copy meets contrast on the ground, never on letters.

## Performance

Transform-only on ≤9 letter spans + subject, one progress computation per
frame, no layout reads in the render loop (`getBoundingClientRect` once per
frame in `targetProgress`, font size read only on measure/resize).
IntersectionObserver gates the rAF loop to when the section is near the
viewport; smoothing loop stops itself once settled. `will-change: transform`
on letters is affordable at this count — remove it if the page already has
many promoted layers. Cheap enough to pair with a heavy hero elsewhere, but
it still counts as this section's one motion idea.

## Do / Don't

- Do design the aligned state first (progress 0.5, all `y = 0`, word
  perfectly set, subject occluding the middle) — then derive the shear.
- Do keep the scrub linear (`ease: 'none'`); easing a scrub feels like lag.
- Do give the subject its own slower rate; letters moving against a static
  page with no occlusion reference reads as a glitch.
- Do cap travel in em as well as px, so small display sizes stay subtle.
- Don't randomise amplitudes per letter — pattern (alternate, ramp,
  centre-weighted) reads as system; noise reads as broken type.
- Don't exceed ~90px total travel or 0.35em; past that it is motion
  sickness, not depth (references agree: keep differences small).
- Don't pin the section to "show off" the shear — pass-through is the
  effect; pinning turns a beat into a hostage situation.
- Don't put essential text in the giant word, and don't duplicate it as the
  H1 for SEO — the foreground heading carries meaning.

## Combination notes

Pairs with: `design-md` identity tokens (rebind ground/stroke/accent to
brand), `mask-reveal` for the subject image entrance (once, before the
shear takes over — don't scrub both), `micro-interactions` on the CTA,
quiet `text-reveal` on the foreground heading. Router: letters react to
cursor → `text-pressure`; paragraph inks in on scrub →
`10-scroll-text-reveal`; giant outlined word shears behind a subject on
scroll and clicks aligned at centre → letter-parallax. One per page; if a
second section needs type motion, vary the mechanism, not just the word.

## What changed / spotted-source note

Pack #11 (2026-12-17), from Den Kravchu's "9 web effects that make sites
feel alive" reel slot 8 (alternate letters at different speeds, giant
outlined word behind a house). No prompts, code or assets copied; GetLayers
internals unknown and not claimed. Mechanism rebuilt from the canonical
parallax references above; font size, stroke width, amplitude pattern,
subject rate and the aligned-at-0.5 geometry are synthesis [S] — the
aligned beat is this skill's craft rule, inferred from the form, not
observed frame-by-frame in the reel. Dedup: NEW — no library skill does
per-letter differential scroll speed with a depth sandwich and an
aligned-state beat (checked `text-pressure`, `10-scroll-text-reveal`,
`13-pinning`, `06-scrolltelling`).

**Pack #12 verdict (2026-12-21):** text-behind-subject (research
`14-text-behind-subject.md`) is a **variant of this skill, not a
standalone** — this skill already owns the depth sandwich
(background → giant word → subject → foreground copy) with occlusion
selling depth. New material folded in as the portrait cutout / solid
sandwich subsection above: solid filled type (vs outlined), the cutout
asset pipeline and edge/shadow craft, the optional front word, and
pointer parallax rates.
