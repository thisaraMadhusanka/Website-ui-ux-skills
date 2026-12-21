---
name: inline-images
description: "Build a manifesto headline where small photos sit inline between words like words themselves \u2014 media chips sized in em (0.82em tall, pill or soft-rect, baseline-aligned) inside a fluid sentence, revealed unit-by-unit in reading order with words rising/fading and each chip popping in with a slight overshoot and rotation settle. DOM is the layout, so chips wrap with lines and scale with type; plain-sentence aria-label, fully visible static sentence with no JS or under reduced motion. For hero/about manifesto lines with 3\u20135 chips; not for status labels, long paragraphs, or media that carries essential information."
---

# Inline Images (photos as words)

A sentence types/staggers in and the photos are *part of the sentence* —
small image chips sitting on the text baseline between words, read in the
same left-to-right pass as the type. The craft AI usually gets wrong:
**size chips in `em`, never px** — a fixed 50px chip looks right at one
viewport and broken at every other; at `height:0.82em` the chip is
cap-height-ish at any fluid size and wraps with the lines for free.
Second: **one unit list in reading order** — words and chips collected
interleaved from the DOM and staggered as a single sequence, so a chip
lands exactly when the reader's eye reaches it, with a small extra beat
and an overshoot pop that words don't get. Third: **nothing is hidden in
CSS** — the authored HTML is a complete, readable sentence with chips
visible; JS arms the hidden state only when it is about to animate, so
no-JS and reduced-motion visitors get the finished headline, not a blank.

## When to use

- Manifesto / about / hero statement lines: "We build [photo] brands
  people [photo] remember…" — studios, portfolios, food, travel, fashion,
  places, teams: anything where the photos *are* the nouns.
- Section statements further down the page (scroll-triggered once),
  testimonial pull-lines, a founder's one-sentence intro with portrait
  and place chips.
- Brand register: big editorial type (serif or tight grotesk) on a calm
  ground; chips supply all the colour and texture.

## When NOT to use

- A label whose text *changes state* ("Saving… → Saved", rotating role
  words) → `text-state-swaps` (word-by-word replacement, no media).
- Masked line-by-line headline entrances with no media → `text-reveal`.
- Long body copy: chips in paragraphs wreck line rhythm and reading
  speed. Headlines/statements only, ≤ ~14 words, 3–5 chips [S].
- The image carries essential information (product detail, chart, face
  that must be recognised): a 0.82em chip is a flavour token, not a
  figure. Give it a real figure with caption instead.
- One pill image that expands full-bleed on scroll — that is a different
  effect (GSAP Vault's Inline Image Headline, snippet-level below), not
  this typing/stagger register. Don't bolt expansion onto this recipe.

## References (honesty)

- **Opened in full:** GSAP CodePen "SplitText & Inline Images"
  (codepen.io/GreenSock/embed/preview/YPKYNPN) — text segments and `img`s
  interleaved in the DOM, SplitText chars collected with each `img`
  pushed into the same array in reading order, one stagger tween
  (opacity 0, y 20, duration 0.15, stagger 0.015), imgs `inline-block`
  50×50. This skill keeps the interleaved-unit mechanism and replaces
  fixed px with em sizing [S] and char stagger with word stagger [S].
- **Snippet-level:** GSAP Vault Inline Image Headline (one pill image as
  a word, cap-height tied, expands full-bleed on scroll — different
  effect, expansion not typing); GSAP Vault text-category listing
  confirms the naming only.
- Den Kravchu pack #12 brief: headline/sentence reveals word by word
  with small photos inline between words on the baseline. Reel internals
  NOT claimed; mechanism rebuilt below. Synthesis values labelled [S].

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Chip height | `0.82em` | Cap-height-ish; scales with fluid type [S; ref fixed 50px] |
| Chip aspect | `4/3` default, `1/1` square variant | Width derives from height via `aspect-ratio` |
| Chip radius | `999px` pill, or `0.18em` soft-rect | Pick one per site; pill = friendly, rect = editorial [S] |
| Chip alignment | `vertical-align:-0.08em` | Sits on baseline, slight optical drop [S] |
| Chip margin | `0 0.06em` | Word-space comes from real spaces in the text; margin is only optical air [S] |
| Chips per headline | 3–5 | More reads as a sticker sheet, not a sentence [S] |
| Type size | `clamp(2.4rem, 6.2vw, 5.4rem)`, line-height 1.12 (≥1.15 mobile) | Chips must never collide across lines |
| Word reveal | y `0.35em→0`, opacity 0→1, blur 6px→0, 550ms | Ease `cubic-bezier(.22,1,.36,1)` [S] |
| Chip pop | scale `0.6→1`, rotate `-4°→0`, opacity 0→1, 650ms | Overshoot `cubic-bezier(.34,1.56,.64,1)` ≈ back.out(1.6) [S] |
| Stagger | 60ms per word (45–80 range), chip +30ms extra beat | Total ≤ ~2.2s for a 14-word line [S] |
| Char variant | stagger 12–20ms, short lines only | Ref: 0.015; long lines become a crawl |
| Trigger | Hero on load; below-fold once when top crosses 70% viewport | IntersectionObserver `rootMargin: 0 0 -30%` [S] |
| Skip | Click/tap headline finishes instantly | Never trap the reader in an animation [S] |
| Image source | ≤400px wide, `srcset`, `decoding="async"` | Chip renders ~90–140px; 2–3× for retina is enough |
| Ground / ink | Paper `#f4efe6`, ink `#171410`, accent `#e8490f` | Rebind to `design-md` tokens; chips carry the colour |

## Build recipe

Complete working page: nav, hero manifesto with four seeded chips, lede
+ CTA, a second statement section (scroll-triggered, square/rect chips),
footer. Authored HTML is the finished sentence — JS walks the inner
span's child nodes, wraps words, collects **units in reading order**
(words and `.chip` elements interleaved, the CodePen pattern), arms the
hidden state, then staggers with the Web Animations API. No library
needed; GSAP SplitText is the same mechanism with char splitting added.

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Studio North — brands people remember</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,500;1,9..144,500&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<style>
  :root{
    --paper:#f4efe6; --ink:#171410; --muted:#6f675a; --accent:#e8490f;
    --line:rgba(23,20,16,.14);
  }
  *{box-sizing:border-box}
  html{scroll-behavior:smooth}
  body{margin:0;background:var(--paper);color:var(--ink);
       font-family:Inter,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
  .wrap{max-width:1180px;margin:0 auto;padding:0 clamp(20px,5vw,56px)}
  nav{display:flex;justify-content:space-between;align-items:center;
      padding:22px 0;border-bottom:1px solid var(--line);
      font-size:13px;letter-spacing:.14em;text-transform:uppercase}
  nav .brand{font-weight:600}
  nav a{color:var(--muted);text-decoration:none;margin-left:28px}
  nav a:hover{color:var(--ink)}
  .hero{padding:clamp(64px,12vh,140px) 0 clamp(56px,10vh,110px)}
  .kicker{font-size:12px;letter-spacing:.22em;text-transform:uppercase;
          color:var(--accent);font-weight:600;margin:0 0 28px}

  /* ---- the effect ---- */
  .inline-headline{
    font-family:Fraunces,Georgia,serif;font-weight:500;
    font-size:clamp(2.4rem,6.2vw,5.4rem);line-height:1.12;
    letter-spacing:-.015em;margin:0;max-width:14ch;text-wrap:balance;
  }
  .inline-headline em{font-style:italic;color:var(--accent)}
  .chip{
    display:inline-block;height:.82em;aspect-ratio:4/3;
    border-radius:999px;overflow:hidden;vertical-align:-.08em;
    margin:0 .06em;background:#ddd2bf; /* reserved box: zero reflow */
  }
  .chip--square{aspect-ratio:1/1}
  .chip--rect{border-radius:.18em}
  .chip img{width:100%;height:100%;object-fit:cover;display:block;
            transition:transform .5s cubic-bezier(.22,1,.36,1)}
  .chip:hover img{transform:scale(1.08)}
  .ih-word{display:inline-block;will-change:transform,opacity}
  /* Hidden state exists ONLY when JS armed it (never in base CSS),
     so no-JS / reduced-motion render the finished sentence. */
  .is-armed .ih-unit{opacity:0}
  /* ---- /effect ---- */

  .lede{max-width:52ch;color:var(--muted);font-size:clamp(1rem,1.4vw,1.125rem);
        line-height:1.65;margin:36px 0 0}
  .cta{display:inline-flex;gap:10px;align-items:center;margin-top:34px;
       background:var(--ink);color:var(--paper);text-decoration:none;
       padding:14px 26px;border-radius:999px;font-weight:500;font-size:15px}
  .cta:hover{background:var(--accent)}
  section.statement{border-top:1px solid var(--line);
                    padding:clamp(72px,14vh,150px) 0}
  section.statement .inline-headline{font-size:clamp(2rem,4.6vw,3.9rem);max-width:18ch}
  footer{border-top:1px solid var(--line);padding:28px 0 40px;
         color:var(--muted);font-size:13px;display:flex;
         justify-content:space-between;flex-wrap:wrap;gap:12px}
  @media (max-width:640px){
    .inline-headline{line-height:1.18}   /* chips clear the line above */
    nav a{margin-left:16px}
    nav a.hide-s{display:none}
  }
  @media (prefers-reduced-motion:reduce){
    html{scroll-behavior:auto}
    .chip img{transition:none}
    .chip:hover img{transform:none}
  }
</style>
</head>
<body>
<div class="wrap">
  <nav>
    <span class="brand">Studio North</span>
    <span>
      <a href="#work" class="hide-s">Work</a>
      <a href="#studio" class="hide-s">Studio</a>
      <a href="#contact">Contact</a>
    </span>
  </nav>

  <header class="hero">
    <p class="kicker">Brand &amp; digital studio</p>
    <!-- aria-label = the plain sentence; inner span is presentational,
         so screen readers never meet word spans or chip images.
         Chips are decorative here (alt="") because the sentence reads
         complete without them. -->
    <h1 class="inline-headline" data-inline
        aria-label="We build brands people remember, products people love, and stories worth sharing.">
      <span class="ih-inner" aria-hidden="true">We build
        <span class="chip"><img src="https://picsum.photos/seed/north-brand/320/240"
          srcset="https://picsum.photos/seed/north-brand/320/240 320w,
                  https://picsum.photos/seed/north-brand/480/360 480w"
          sizes="140px" width="320" height="240" alt="" decoding="async"></span>
        <em>brands</em> people
        <span class="chip"><img src="https://picsum.photos/seed/north-people/320/240"
          srcset="https://picsum.photos/seed/north-people/320/240 320w,
                  https://picsum.photos/seed/north-people/480/360 480w"
          sizes="140px" width="320" height="240" alt="" decoding="async"></span>
        remember, products people
        <span class="chip"><img src="https://picsum.photos/seed/north-product/320/240"
          srcset="https://picsum.photos/seed/north-product/320/240 320w,
                  https://picsum.photos/seed/north-product/480/360 480w"
          sizes="140px" width="320" height="240" alt="" decoding="async"></span>
        love, and stories worth
        <span class="chip"><img src="https://picsum.photos/seed/north-story/320/240"
          srcset="https://picsum.photos/seed/north-story/320/240 320w,
                  https://picsum.photos/seed/north-story/480/360 480w"
          sizes="140px" width="320" height="240" alt="" decoding="async"></span>
        sharing.</span>
    </h1>
    <p class="lede">A small team of designers and engineers. The photos in
      that sentence are the point: work you can picture, for people you
      can picture using it.</p>
    <a class="cta" href="#contact">Start a project →</a>
  </header>

  <section class="statement" id="studio">
    <p class="kicker">The studio</p>
    <h2 class="inline-headline" data-inline
        aria-label="Based in the hills, working with teams everywhere the light is good.">
      <span class="ih-inner" aria-hidden="true">Based in the
        <span class="chip chip--rect"><img src="https://picsum.photos/seed/north-hills/320/240"
          width="320" height="240" alt="" loading="lazy" decoding="async"></span>
        hills, working with
        <span class="chip chip--square"><img src="https://picsum.photos/seed/north-team/240/240"
          width="240" height="240" alt="" loading="lazy" decoding="async"></span>
        teams everywhere the
        <span class="chip chip--rect"><img src="https://picsum.photos/seed/north-light/320/240"
          width="320" height="240" alt="" loading="lazy" decoding="async"></span>
        light is good.</span>
    </h2>
  </section>

  <footer id="contact">
    <span>© Studio North</span>
    <span>hello@example.com</span>
  </footer>
</div>

<script>
(function () {
  'use strict';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var headlines = document.querySelectorAll('[data-inline]');
  if (reduced || !headlines.length) return; /* static sentence stands */

  var WORD_MS = 60;      /* stagger per word [S] */
  var CHIP_BEAT = 30;    /* extra beat before a chip lands [S] */
  var WORD_EASE = 'cubic-bezier(.22,1,.36,1)';
  var POP_EASE = 'cubic-bezier(.34,1.56,.64,1)'; /* ≈ back.out(1.6) */

  /* Walk child nodes in DOM order: text -> word spans, .chip -> itself,
     inline elements (<em>) recursed in place. The returned array is the
     sentence in reading order, chips interleaved where they are read. */
  function collectUnits(node, units) {
    Array.prototype.slice.call(node.childNodes).forEach(function (child) {
      if (child.nodeType === 3) {                       /* text node */
        var parts = child.textContent.split(/(\s+)/);
        var frag = document.createDocumentFragment();
        parts.forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) {
            frag.appendChild(document.createTextNode(' '));
          } else {
            var w = document.createElement('span');
            w.className = 'ih-word ih-unit';
            w.textContent = part;
            frag.appendChild(w);
            units.push({ el: w, chip: false });
          }
        });
        node.replaceChild(frag, child);
      } else if (child.nodeType === 1) {                /* element */
        if (child.classList.contains('chip')) {
          child.classList.add('ih-unit');
          units.push({ el: child, chip: true });
        } else {
          collectUnits(child, units);                  /* <em> etc. */
        }
      }
    });
    return units;
  }

  function reveal(headline) {
    var inner = headline.querySelector('.ih-inner');
    if (!inner || headline.dataset.done) return;
    headline.dataset.done = '1';
    var units = collectUnits(inner, []);
    headline.classList.add('is-armed');   /* hide only now, JS present */

    var animations = [];
    var delay = 0;
    units.forEach(function (unit) {
      if (unit.chip) delay += CHIP_BEAT;
      var frames = unit.chip
        ? [{ opacity: 0, transform: 'scale(.6) rotate(-4deg)' },
           { opacity: 1, transform: 'scale(1) rotate(0deg)' }]
        : [{ opacity: 0, transform: 'translateY(.35em)', filter: 'blur(6px)' },
           { opacity: 1, transform: 'translateY(0)', filter: 'blur(0)' }];
      animations.push(unit.el.animate(frames, {
        duration: unit.chip ? 650 : 550,
        delay: delay,
        easing: unit.chip ? POP_EASE : WORD_EASE,
        fill: 'backwards'          /* first frame holds during delay */
      }));
      delay += WORD_MS;
    });

    var finished = false;
    function finish() {             /* skip: click/tap, or natural end */
      if (finished) return;
      finished = true;
      animations.forEach(function (a) { a.cancel(); });
      headline.classList.remove('is-armed');
      headline.removeEventListener('click', finish);
    }
    headline.addEventListener('click', finish);
    var last = animations[animations.length - 1];
    if (last) last.onfinish = finish;
    /* Safety: never leave a headline armed-hidden. */
    setTimeout(finish, delay + 1200);
  }

  /* Hero reveals on load; below-fold lines once, when their top crosses
     70% of the viewport. IO fires immediately for already-visible lines,
     so one path serves both. */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          io.unobserve(entry.target);
          reveal(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -30% 0px', threshold: 0 });
    headlines.forEach(function (h) { io.observe(h); });
  } else {
    headlines.forEach(reveal);
  }
})();
</script>
</body>
</html>
```

Key details not to "simplify" away:

- **Spaces are real text nodes** between word spans — wrapping, line
  breaking and `text-wrap:balance` behave exactly as plain type. Never
  use flex/grid for the sentence; that kills natural wrapping.
- **Chip box is reserved in CSS** (`height` + `aspect-ratio` +
  placeholder background, `width`/`height` attrs on the `img`), so lines
  never reflow as images arrive — the sentence's shape is final on
  first paint, which the stagger timing depends on.
- **`fill:'backwards'` + `.is-armed`** together: armed class hides units
  before their delay elapses, backwards fill holds each first frame.
  On finish both are removed/cancelled, leaving clean static DOM.
- **Seeded placeholder photos** (`picsum.photos/seed/…`) are stand-ins
  with stable crops — swap in real brand photography at the same
  aspect; never ship random unseeded images in a client headline.

Variants: **char-level** for a short line (≤6 words) — split words into
char spans in `collectUnits`, stagger 12–20ms (ref 0.015), chips still
one unit with the pop; **literal typewriter** — monospace register, a
caret bar element moved after the last revealed unit, chips "type" as
one unit, total ≤2.2s, skip on click/scroll [S]; **chip cycling** —
crossfade a chip's image on hover or a slow interval (two stacked
`img`s, opacity only), paused off-screen and under reduced motion [S];
**GSAP route** — SplitText chars + push each chip into the same array
(the opened CodePen), one tween, `stagger:0.015`, if the page already
ships GSAP.

## Mobile / touch

- Fluid `clamp()` type does the work: chips are em-sized, so a 360px
  phone gets proportionally smaller chips on more lines, automatically.
- Line-height ≥1.15 on small screens — at tighter leading a 0.82em chip
  on one line visually crowds descenders on the line above.
- Cap chips at 3 on narrow viewports if the sentence wraps past ~5
  lines; author the short version rather than hiding chips with CSS
  (hidden chips still download, and the aria-label must match what's
  shown).
- No hover dependency: chip hover zoom is decoration; tap = skip
  animation, which is the touch gesture that matters. Nothing about the
  effect blocks scroll — reveal is IO-triggered, not scroll-jacked.

## Accessibility / reduced motion

- Heading carries `aria-label` with the **plain sentence**; the inner
  span is `aria-hidden="true"`, so assistive tech reads one clean
  sentence — never word spans, never chip filenames.
- Chip `alt=""` when the sentence reads complete without them (the
  usual case). If a chip genuinely carries meaning ("our founder
  [portrait] leads…"), the meaning still belongs in the aria-label
  sentence, not in a separate alt announcement mid-headline.
- `prefers-reduced-motion`: JS returns before arming — full sentence
  and chips visible statically, no stagger, no pop, no hover zoom.
- No-JS: identical static result; nothing is hidden in base CSS.
- The animation never gates content: click/tap skips, a safety timeout
  force-finishes, and text is in the DOM (selectable, findable,
  indexable) from first paint.

## Performance

- Transform/opacity only, plus a short blur on words — blur is the one
  paint cost; drop it (keep y+opacity) for >14-word lines or low-end
  targets. Chips animate transform only; the `img` inside never resizes.
- Chips render ~90–140px wide: serve ≤400px sources with `srcset`,
  `decoding="async"`, hero chips eager, below-fold chips
  `loading="lazy"`. Four hero chips ≈ four small thumbnails, not a
  gallery payload.
- One-shot IO reveal, no scroll listeners, no rAF loop, animations
  cancelled and classes removed on finish — zero idle cost after ~2s.
- Reserved chip boxes = zero CLS from this component; keep it that way
  when swapping in real photos (same aspect-ratio, same attrs).

## Do / Don't

- Do size chips in `em` and align `-0.08em`; do collect units in DOM
  reading order and give chips the extra beat + overshoot pop — that
  asymmetry (words glide, photos land) is the whole effect.
- Do write the sentence so it reads perfectly with chips deleted; chips
  illustrate nouns, they never replace words the reader needs.
- Do keep 3–5 chips, one radius language, one aspect family per site.
- Don't hide the headline in CSS and reveal with JS — no-JS and
  slow-JS visitors get a blank hero. Arm from JS only.
- Don't use fixed-px chips, flex rows of "word + image" groups, or
  background-image divs (no alt path, no reserved box, wrapping dies).
- Don't stagger chars on a long sentence, loop the reveal, or re-run it
  on scroll-back — once, then it's just a headline.
- Don't let chips be links/buttons inside the heading; interactive
  elements inside an aria-labelled heading are unreachable/confusing.

## Combination notes

Pairs with: `design-md` identity tokens (rebind paper/ink/accent, chip
radius follows brand geometry), `micro-interactions` for CTA/nav layer,
`text-reveal` for *other* headlines on the same page (one register per
headline — don't stack masked lines under a chip sentence),
`10-scroll-text-reveal` for the paragraph that follows the statement.
Router: status/label text changing word-by-word → `text-state-swaps`;
masked line entrance, no media → `text-reveal`; paragraph ink-in under
scrub → `10-scroll-text-reveal`; **manifesto sentence with photo words →
inline-images**.

## What changed / spotted-source note

Pack #12 (Den Kravchu 20-effect set), item 20. Mechanism from the opened
GSAP CodePen "SplitText & Inline Images" (interleaved DOM units, single
stagger); GSAP Vault headline is snippet-level and a different
(expansion) effect, not built here. Em sizing, word-level stagger,
chip beat/pop values, trigger and skip behaviour are synthesis [S]
tuned for a manifesto register; reel internals unknown and not claimed.
No prompts, code or assets copied. Dedup: NEW — `text-state-swaps`
replaces label phrases with no media, `text-reveal` masks lines with no
chips, `10-scroll-text-reveal` inks paragraphs under scrub; none teaches
media-as-word inline layout + interleaved unit stagger.
