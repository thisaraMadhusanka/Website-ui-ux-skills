---
name: spotlight-hover
description: "Build a spotlight-hover scene \u2014 an editorial interior (or product-anatomy) photograph carrying 3\u20136 semantic tags on real pieces; hovering, keyboard-focusing or tapping a tag dims the whole scene except that piece, which stays full-brightness via a registered traced/alpha cutout layer above the dim overlay, while a caption/price card crossfades in a fixed slot. Hover-intent delay, focus-visible parity, tap-toggle on touch, aria-pressed tags and a polite live caption. Hard limits \u2014 one scene per viewport, 3\u20136 pieces max, piece information never hover-only, and this is object isolation, not a pointer-following torch (that is spotlight-mask-reveal)."
---

# Spotlight Hover (object isolation in a scene)

Semantic, object-aware isolation — not a radial torch. A scene photo carries
tags anchored to actual pieces (sofa, lamp, table, artwork); engaging a tag
dims the room and leaves only that piece lit. The craft details AI usually
skips: **registration** — the lit piece is a second copy of the exact same
image, clipped to the piece's traced silhouette or exported as an alpha
cutout, sitting above the dim overlay at identical size/crop so edges never
ghost; **a fixed caption slot** — name/spec/price crossfade in one corner
instead of chasing the tag, so layout never jumps; and **hover intent** — a
60–100ms delay before switching pieces, so sweeping across the room doesn't
strobe the dim on and off. This is one effect: combine with at most 3–4
effects total on the page, and never with a second pointer-chaser in the
same viewport.

## When to use

- Shoppable room / lookbook scenes: furniture, lighting, kitchen, workspace
  — "shop the room" where each piece has a name, spec and price.
- Product anatomy: one hero product with tagged parts (materials, controls,
  finishes) isolated in place instead of exploded diagrams.
- Editorial features where the scene itself is the navigation and the
  caption card carries the story per piece.

## When NOT to use

- A feathered disc of light following the pointer over two registered
  layers → `spotlight-mask-reveal`. Router: pointer-position torch =
  spotlight-mask-reveal; "point at the piece, the room goes dark" =
  spotlight-hover. This skill knows objects and tags; the torch knows
  nothing about either.
- Swapping which whole image is shown on hover → `hover-image-reveal`.
- A grid of separate cards where hovering one quiets its siblings — that is
  the sibling-dim pattern (`:has()` + `:not()`), not a scene; don't build
  cutout layers for cards.
- More than 6 pieces, or pieces too small/overlapping to trace cleanly —
  split into multiple scenes or use a list. Tags past six read as clutter.
- Information that must be visible without interaction (specs tables,
  safety, pricing comparisons) — dimming is decorative emphasis, never the
  only route to the content.

## Reference examples

- Den Kravchu reel "9 web effects that make sites feel alive" (GetLayers
  templates, comment funnel) — slot 7: point at a tag in an interior scene,
  everything but that piece dims. Reel internals NOT claimed; mechanism
  rebuilt below from canonical equivalents.
- SNIPPET: web-craft `:has()` + `:not()` hovering-one-row-quiets-others —
  sibling opacity .35, `@media (hover:hover)` guard against latched touch
  hover, focus-visible twin rule
  (https://web-craft.net/elements/hovering-one-row-quiets-the-others/).
- SNIPPET: CSS-Tricks pure-CSS gallery focus with `:not` — siblings at
  opacity 0.3, pointer-events none/auto container fix
  (https://css-tricks.com/a-pure-css-gallery-focus-effect-with-not/).
- SNIPPET: DEV dim-other-cards pure CSS — `:has(.card:hover)
  .card:not(:hover)` at opacity .5, .3s transition
  (https://dev.to/edriso/dim-other-cards-on-hover-with-pure-css-35p8).
- SNIPPET: card-grid hover focus dim — siblings opacity .4 +
  `blur(1.5px) saturate(.7) scale(.97)`, coordinated 0.3s timing
  (https://webdevpuneet.com/ui-snippets/card-grid-hover-focus-dim/).
- LIBRARY, READ: `spotlight-mask-reveal` — two-layer registration
  discipline (identical crop/size on every layer) carried over to cutouts.
- Synthesis values below are labelled [S]; reel timings/counts unknown.

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Pieces / tags | 3–6 per scene | >6 clutters; split scenes |
| Dim overlay | black or scene-tinted, opacity 0.45–0.60 | Fade 350–500ms ease-out; never snap |
| Active piece | full brightness, `saturate(1.05–1.12)` | Plus warm glow `drop-shadow` 24–40px at ~25% alpha so it reads lit, not pasted [S] |
| Cutout edge | alpha feathered 1–3px | Hard traced edges halo against the dim |
| Inactive tags | opacity 0.35–0.5 while one is active | Sibling-dim band from references (.3–.5) |
| Tag dot | 28–36px visual, ≥44px hit area | Pulsing ring ~2s at rest; pulse stops once any tag engages |
| Tag label | chip expands on hover/focus/active | Flip side near scene edges so it never overflows |
| Caption card | fixed corner slot, solid background | Content crossfade 180–240ms; text never sits on the dimmed photo |
| Hover intent | 60–100ms before switching active piece | Anti-flicker on sweeps; leave grace ~140ms [S] |
| Leave | dim + caption fade ~300ms | Return to pinned piece if one is pinned |
| Registration | every layer same size, crop, `object-fit` | %-based tag anchors; art-direct coordinates per breakpoint crop |

## Build recipe

Two tiers. **Tier A (award tier, recipe below): registered cutout layers.**
Base scene; a dim overlay above it; above that, one copy of the same scene
per piece, each clipped to that piece (`clip-path: polygon(...)` traced, or
preferably a PNG/WebP alpha cutout exported from the same crop — alpha wins
where pieces overlap, e.g. a table in front of a sofa). No active tag → dim
and cutouts at opacity 0. Active tag *i* → dim fades in, cutout *i* fades in
above it at full brightness; the rest stay hidden. For a photograph, every
cutout is the same `<img src>` (browser cache serves one file) with its own
clip; the demo below uses an inline SVG interior, where each cutout clone
keeps only its named piece group — the exact alpha-cutout equivalent — so
the recipe renders correctly with no external photo. Never scale or nudge
the active cutout: any transform breaks registration and the piece ghosts
against its dimmed self.

**Tier B (cheap tier, note only): radial pool.** One dim overlay with a
radial-gradient mask hole centred on the active piece
(`mask-image: radial-gradient(circle at var(--pool-x) var(--pool-y),
transparent 0 18%, black 34%)`, `--pool-x/y` set per piece). No tracing,
but light spills onto neighbours — acceptable for soft scenes, wrong for
hard-edged furniture. If the spill is visible, you needed Tier A.

State machine (all three inputs, one `active` piece): hover (fine pointer
only, after intent delay), keyboard focus (immediate, exact parity), and
tap/click which *pins* the piece so it survives pointer-leave; tapping the
pinned tag again, tapping the scene, or pressing Esc clears. Hovering a
different piece previews it and returns to the pinned piece on leave.

Complete working page — editorial interior, four tagged pieces, fixed
caption slot, piece index below for no-hover information parity:

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Atelier Nord — The Autumn Room</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;1,9..144,400&family=IBM+Plex+Mono:wght@400;500&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<style>
  :root{
    --bone:#f3ede1; --ink:#211c16; --muted:#6f6455;
    --clay:#b4552d; --olive:#5c6248; --brass:#c49a4a;
    --card:#fffaf0; --line:rgba(33,28,22,.14);
    --dim:rgba(16,12,8,.56);
  }
  *{box-sizing:border-box}
  body{margin:0;background:var(--bone);color:var(--ink);
    font-family:Inter,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
  .wrap{max-width:1180px;margin:0 auto;padding:28px 24px 64px}
  header{display:flex;justify-content:space-between;align-items:baseline;
    gap:16px;padding-bottom:18px;border-bottom:1px solid var(--line)}
  .brand{font-family:"IBM Plex Mono",monospace;font-size:12px;
    letter-spacing:.22em;text-transform:uppercase}
  .brand b{color:var(--clay)}
  .head-note{font-family:"IBM Plex Mono",monospace;font-size:11px;
    letter-spacing:.14em;text-transform:uppercase;color:var(--muted)}
  h1{font-family:Fraunces,serif;font-weight:400;font-size:clamp(34px,5.4vw,64px);
    line-height:1.02;margin:34px 0 10px;max-width:14ch}
  h1 em{font-style:italic;color:var(--clay)}
  .lede{color:var(--muted);max-width:52ch;line-height:1.55;margin:0 0 26px}

  /* ---------- scene stack: base / dim / cutouts / tags / caption ---------- */
  .stage{position:relative}
  .scene{position:relative;aspect-ratio:16/10;border-radius:18px;
    overflow:hidden;background:#e8dcc6;box-shadow:0 30px 60px -30px rgba(33,28,22,.45)}
  .layer{position:absolute;inset:0;pointer-events:none}
  .layer svg{display:block;width:100%;height:100%}
  .layer.base{z-index:1}
  .vignette{z-index:2;background:radial-gradient(120% 90% at 50% 42%,
    transparent 55%,rgba(33,24,14,.28) 100%)}
  .dim{z-index:3;background:var(--dim);opacity:0;
    transition:opacity 450ms ease-out}
  .scene.is-active .dim{opacity:1}
  .cutout{z-index:4;opacity:0;transition:opacity 450ms ease-out;
    filter:saturate(1.08) drop-shadow(0 0 30px rgba(255,196,120,.38))}
  .cutout.is-on{opacity:1}

  /* ---------- tags ---------- */
  .tag{position:absolute;z-index:5;left:var(--x);top:var(--y);
    width:44px;height:44px;margin:-22px 0 0 -22px;padding:0;border:0;
    background:none;cursor:pointer;border-radius:50%;
    transition:opacity 300ms ease}
  .tag .dot{position:absolute;inset:7px;border-radius:50%;
    background:rgba(255,250,240,.92);border:1px solid rgba(33,28,22,.25);
    display:grid;place-items:center;
    font-family:"IBM Plex Mono",monospace;font-size:11px;color:var(--ink);
    transition:background 250ms ease,color 250ms ease,transform 250ms ease}
  .tag .dot::after{content:"";position:absolute;inset:-7px;border-radius:50%;
    border:1px solid rgba(255,250,240,.85);animation:pulse 2s ease-out infinite}
  @keyframes pulse{0%{transform:scale(.72);opacity:.9}
    70%{transform:scale(1.18);opacity:0}100%{opacity:0}}
  .scene.is-active .tag .dot::after{animation:none;opacity:0}
  .tag .chip{position:absolute;left:40px;top:50%;transform:translate(-6px,-50%);
    white-space:nowrap;background:var(--ink);color:var(--bone);
    font-size:12px;font-weight:500;letter-spacing:.02em;
    padding:6px 11px;border-radius:999px;opacity:0;pointer-events:none;
    transition:opacity 220ms ease,transform 220ms ease}
  .tag--flip .chip{left:auto;right:40px;transform:translate(6px,-50%)}
  .tag:hover .chip,.tag:focus-visible .chip,.tag.is-active .chip{
    opacity:1;transform:translate(0,-50%)}
  .tag.is-active .dot{background:var(--clay);color:#fff;transform:scale(1.12)}
  .scene.is-active .tag:not(.is-active){opacity:.4}
  .tag:focus-visible{outline:3px solid var(--clay);outline-offset:2px}

  /* ---------- caption: fixed slot, content crossfades ---------- */
  .caption{position:absolute;z-index:6;left:22px;bottom:22px;
    width:min(330px,calc(100% - 44px));background:var(--card);
    border:1px solid var(--line);border-radius:14px;padding:18px 20px;
    box-shadow:0 18px 40px -18px rgba(33,28,22,.5)}
  .caption-inner{transition:opacity 200ms ease,transform 200ms ease}
  .caption-inner.is-swapping{opacity:0;transform:translateY(4px)}
  .cap-kicker{font-family:"IBM Plex Mono",monospace;font-size:10.5px;
    letter-spacing:.2em;text-transform:uppercase;color:var(--clay);margin:0 0 6px}
  .cap-name{font-family:Fraunces,serif;font-size:26px;line-height:1.1;margin:0 0 6px}
  .cap-spec{font-size:13.5px;line-height:1.5;color:var(--muted);margin:0 0 14px}
  .cap-row{display:flex;justify-content:space-between;align-items:center;gap:12px}
  .cap-price{font-family:"IBM Plex Mono",monospace;font-size:14px}
  .cap-cta{font-size:13px;font-weight:600;color:var(--ink);
    text-decoration:none;border-bottom:2px solid var(--clay);padding-bottom:2px}
  .cap-cta:focus-visible{outline:3px solid var(--clay);outline-offset:3px}

  /* ---------- piece index: information parity without hover ---------- */
  .index{list-style:none;margin:22px 0 0;padding:0;
    display:grid;grid-template-columns:repeat(4,1fr);gap:0;
    border-top:1px solid var(--line)}
  .index li{padding:14px 16px 4px 0;font-size:13px;line-height:1.45}
  .index .no{font-family:"IBM Plex Mono",monospace;font-size:11px;color:var(--clay)}
  .index b{display:block;font-family:Fraunces,serif;font-weight:600;font-size:17px}
  .index span{color:var(--muted)}

  @media (max-width:720px){
    .wrap{padding:20px 16px 48px}
    .head-note{display:none}
    .scene{margin-inline:-16px;border-radius:0}
    .tag .chip{display:none}              /* dots only; caption carries the name */
    .caption{position:static;width:auto;margin-top:14px;min-height:150px}
    .index{grid-template-columns:1fr 1fr}
  }
  @media (prefers-reduced-motion:reduce){
    .dim,.cutout,.tag,.tag .dot,.tag .chip,.caption-inner{transition:none}
    .tag .dot::after{animation:none;opacity:0}
  }
</style>
</head>
<body>
<div class="wrap">
  <header>
    <p class="brand">Atelier <b>Nord</b></p>
    <p class="head-note">Autumn collection — shop the room</p>
  </header>

  <h1>The room, <em>piece by piece.</em></h1>
  <p class="lede">Four pieces, one quiet room. Point at a tag — or tab to it,
    or tap it — and everything else steps back.</p>

  <div class="stage">
  <div class="scene" id="scene">
    <!-- Base scene. For a photograph this is one <img>; each cutout layer is
         the same img clipped to a traced polygon or an alpha cutout.
         Here the SVG groups marked data-piece-group are the alpha source. -->
    <div class="layer base" id="baseLayer" aria-hidden="true">
      <svg viewBox="0 0 1200 750" preserveAspectRatio="xMidYMid slice" role="presentation">
        <defs>
          <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#ead9bd"/><stop offset="1" stop-color="#dcc39c"/>
          </linearGradient>
          <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#a97c50"/><stop offset="1" stop-color="#7d5636"/>
          </linearGradient>
          <linearGradient id="sofaG" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#6b7255"/><stop offset="1" stop-color="#4c523c"/>
          </linearGradient>
          <radialGradient id="glow" cx=".5" cy=".5" r=".5">
            <stop offset="0" stop-color="#ffd9a0" stop-opacity=".85"/>
            <stop offset="1" stop-color="#ffd9a0" stop-opacity="0"/>
          </radialGradient>
        </defs>

        <g data-bg>
          <rect width="1200" height="560" fill="url(#wall)"/>
          <rect y="560" width="1200" height="190" fill="url(#floor)"/>
          <g stroke="rgba(90,60,35,.35)" stroke-width="2">
            <path d="M0 600h1200M0 648h1200M0 702h1200"/>
            <path d="M180 560 60 750M470 560 420 750M760 560 790 750M1020 560 1130 750"/>
          </g>
          <g stroke="rgba(120,92,58,.4)" stroke-width="3" fill="none">
            <rect x="60" y="60" width="1080" height="440"/>
          </g>
          <ellipse cx="605" cy="672" rx="380" ry="58" fill="#c8b18a"/>
          <ellipse cx="605" cy="672" rx="330" ry="46" fill="none"
            stroke="#a98f63" stroke-width="3"/>
          <!-- plant, background dressing -->
          <g>
            <path d="M105 640c-4-70 6-120 30-165M118 640c14-60 40-100 78-128M95 640c-22-52-20-96-4-140"
              stroke="#55613f" stroke-width="7" fill="none" stroke-linecap="round"/>
            <path d="M62 640h96l-12 78H74z" fill="#9a4a2a"/>
          </g>
        </g>

        <g data-piece-group="artwork">
          <rect x="150" y="105" width="250" height="325" fill="#3a2f24"/>
          <rect x="166" y="121" width="218" height="293" fill="#f0e4cc"/>
          <circle cx="275" cy="225" r="58" fill="#b4552d"/>
          <path d="M166 340c60-70 110-70 218 0v74H166z" fill="#5c6248"/>
          <path d="M166 385c70-45 140-45 218 0v29H166z" fill="#c49a4a"/>
        </g>

        <g data-piece-group="lamp">
          <circle cx="925" cy="225" r="150" fill="url(#glow)"/>
          <path d="M1015 645V300c0-78-38-112-92-118" fill="none"
            stroke="#8a6a34" stroke-width="9" stroke-linecap="round"/>
          <path d="M862 252l26-78h74l26 78z" fill="#c49a4a"/>
          <ellipse cx="925" cy="252" rx="63" ry="10" fill="#e8c987"/>
          <ellipse cx="1015" cy="650" rx="52" ry="11" fill="#6e5327"/>
        </g>

        <g data-piece-group="sofa">
          <rect x="372" y="348" width="466" height="205" rx="42" fill="url(#sofaG)"/>
          <rect x="398" y="372" width="196" height="128" rx="26" fill="#646c4e"/>
          <rect x="614" y="372" width="196" height="128" rx="26" fill="#646c4e"/>
          <rect x="336" y="425" width="86" height="185" rx="34" fill="#525a40"/>
          <rect x="788" y="425" width="86" height="185" rx="34" fill="#525a40"/>
          <rect x="410" y="498" width="190" height="62" rx="20" fill="#707857"/>
          <rect x="610" y="498" width="190" height="62" rx="20" fill="#707857"/>
          <rect x="448" y="428" width="86" height="86" rx="16" fill="#b4552d"
            transform="rotate(-7 491 471)"/>
          <rect x="688" y="432" width="82" height="82" rx="16" fill="#e6d7b8"
            transform="rotate(6 729 473)"/>
          <path d="M400 610l-10 42M810 610l10 42" stroke="#4a3a28"
            stroke-width="10" stroke-linecap="round"/>
        </g>

        <g data-piece-group="table">
          <path d="M478 640l-16 62M732 640l16 62" stroke="#5d4028"
            stroke-width="12" stroke-linecap="round"/>
          <ellipse cx="605" cy="632" rx="196" ry="36" fill="#7d5636"/>
          <ellipse cx="605" cy="622" rx="196" ry="36" fill="#96693f"/>
          <rect x="512" y="588" width="86" height="16" rx="3" fill="#b4552d"
            transform="rotate(-4 555 596)"/>
          <path d="M668 606c0-26 10-38 24-38s24 12 24 38z" fill="#e6d7b8"/>
          <path d="M692 570c2-22 12-36 28-46M692 570c-8-20-22-30-40-34"
            stroke="#55613f" stroke-width="5" fill="none" stroke-linecap="round"/>
        </g>
      </svg>
    </div>

    <div class="layer vignette" aria-hidden="true"></div>
    <div class="layer dim" aria-hidden="true"></div>
    <!-- Cutout layers are cloned here by JS, above the dim, below the tags. -->

    <button type="button" class="tag" data-piece="artwork"
      style="--x:23%;--y:30%" aria-pressed="false"
      aria-label="Dune Study print — highlight">
      <span class="dot">1</span><span class="chip">Dune Study print</span>
    </button>
    <button type="button" class="tag" data-piece="sofa"
      style="--x:50%;--y:56%" aria-pressed="false"
      aria-label="Moss three-seat sofa — highlight">
      <span class="dot">2</span><span class="chip">Moss sofa</span>
    </button>
    <button type="button" class="tag tag--flip" data-piece="lamp"
      style="--x:77%;--y:30%" aria-pressed="false"
      aria-label="Arc floor lamp — highlight">
      <span class="dot">3</span><span class="chip">Arc floor lamp</span>
    </button>
    <button type="button" class="tag" data-piece="table"
      style="--x:50%;--y:85%" aria-pressed="false"
      aria-label="Walnut coffee table — highlight">
      <span class="dot">4</span><span class="chip">Walnut coffee table</span>
    </button>
  </div>

    <div class="caption" aria-live="polite">
      <div class="caption-inner" id="captionInner">
        <p class="cap-kicker" id="capKicker">The autumn room</p>
        <p class="cap-name" id="capName">Four pieces, one room</p>
        <p class="cap-spec" id="capSpec">Hover, tab to, or tap a numbered
          tag and the room dims around that piece.</p>
        <div class="cap-row">
          <span class="cap-price" id="capPrice"></span>
          <a class="cap-cta" id="capCta" href="#pieces">Piece index</a>
        </div>
      </div>
    </div>
  </div>

  <ul class="index" id="pieces">
    <li id="piece-artwork"><span class="no">01</span><b>Dune Study print</b>
      <span>Giclée on cotton rag, oak frame — €240</span></li>
    <li id="piece-sofa"><span class="no">02</span><b>Moss three-seat sofa</b>
      <span>Wool bouclé, feather wrap — €2,890</span></li>
    <li id="piece-lamp"><span class="no">03</span><b>Arc floor lamp</b>
      <span>Brushed brass, linen shade — €640</span></li>
    <li id="piece-table"><span class="no">04</span><b>Walnut coffee table</b>
      <span>Solid American walnut, oil finish — €780</span></li>
  </ul>
</div>

<script>
(function () {
  'use strict';
  var scene = document.getElementById('scene');
  var base = document.getElementById('baseLayer');
  var tags = Array.prototype.slice.call(scene.querySelectorAll('.tag'));
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fineHover = window.matchMedia('(hover: hover) and (pointer: fine)');

  var PIECES = {
    artwork: { kicker: '01 — Wall', name: 'Dune Study print',
      spec: 'Giclée on cotton rag in a solid oak frame, 70 × 100 cm.',
      price: '€240' },
    sofa: { kicker: '02 — Seating', name: 'Moss three-seat sofa',
      spec: 'Wool bouclé over a feather wrap; solid beech feet.',
      price: '€2,890' },
    lamp: { kicker: '03 — Lighting', name: 'Arc floor lamp',
      spec: 'Brushed brass arc with a linen shade and foot dimmer.',
      price: '€640' },
    table: { kicker: '04 — Tables', name: 'Walnut coffee table',
      spec: 'Solid American walnut, hand-oiled, 110 cm across.',
      price: '€780' }
  };
  var IDLE = { kicker: 'The autumn room', name: 'Four pieces, one room',
    spec: 'Hover, tab to, or tap a numbered tag and the room dims around that piece.',
    price: '' };

  /* Tier A cutouts: clone the registered base once per piece and keep only
     that piece — the alpha-cutout equivalent. For a photograph, each layer
     is the same <img> with clip-path: polygon(...) traced to the piece, or
     an alpha PNG/WebP exported from the identical crop. Same size, same
     crop, no transform: registration is the whole effect. */
  var cutouts = {};
  tags.forEach(function (tag) {
    var id = tag.getAttribute('data-piece');
    var layer = base.cloneNode(true);
    layer.removeAttribute('id');
    layer.className = 'layer cutout';
    layer.setAttribute('aria-hidden', 'true');
    layer.querySelectorAll('[data-bg]').forEach(function (g) { g.remove(); });
    layer.querySelectorAll('[data-piece-group]').forEach(function (g) {
      if (g.getAttribute('data-piece-group') !== id) g.remove();
    });
    scene.insertBefore(layer, tags[0]);
    cutouts[id] = layer;
  });

  var inner = document.getElementById('captionInner');
  var cap = {
    kicker: document.getElementById('capKicker'),
    name: document.getElementById('capName'),
    spec: document.getElementById('capSpec'),
    price: document.getElementById('capPrice'),
    cta: document.getElementById('capCta')
  };
  var swapToken = 0;
  function setCaption(id) {
    var data = id ? PIECES[id] : IDLE;
    var token = ++swapToken;
    function apply() {
      cap.kicker.textContent = data.kicker;
      cap.name.textContent = data.name;
      cap.spec.textContent = data.spec;
      cap.price.textContent = data.price;
      cap.cta.textContent = id ? 'View piece' : 'Piece index';
      cap.cta.setAttribute('href', id ? '#piece-' + id : '#pieces');
      inner.classList.remove('is-swapping');
    }
    if (reduced) { apply(); return; }
    inner.classList.add('is-swapping');
    setTimeout(function () { if (token === swapToken) apply(); }, 110);
  }

  /* One active piece, three inputs. Priority: hover preview > keyboard
     focus > pinned (tap/click). Leaving a preview returns to the pin. */
  var hoverId = null, focusId = null, pinnedId = null, activeId = null;
  function render() {
    var next = hoverId || focusId || pinnedId;
    if (next === activeId) return;
    activeId = next;
    scene.classList.toggle('is-active', !!next);
    tags.forEach(function (tag) {
      var on = tag.getAttribute('data-piece') === next;
      tag.classList.toggle('is-active', on);
      tag.setAttribute('aria-pressed', String(on));
    });
    Object.keys(cutouts).forEach(function (id) {
      cutouts[id].classList.toggle('is-on', id === next);
    });
    setCaption(next);
  }

  /* Hover intent: 80ms before a piece takes over, 140ms grace on leave,
     so sweeping across tags never strobes the dim. Fine pointers only —
     latched touch hover would leave the room dimmed. */
  var intentTimer = 0, leaveTimer = 0;
  tags.forEach(function (tag) {
    var id = tag.getAttribute('data-piece');
    tag.addEventListener('pointerenter', function () {
      if (!fineHover.matches) return;
      clearTimeout(leaveTimer);
      clearTimeout(intentTimer);
      intentTimer = setTimeout(function () { hoverId = id; render(); }, 80);
    });
    tag.addEventListener('pointerleave', function () {
      if (!fineHover.matches) return;
      clearTimeout(intentTimer);
      leaveTimer = setTimeout(function () {
        if (hoverId === id) { hoverId = null; render(); }
      }, 140);
    });
    /* Keyboard parity: focus is hover, immediately and exactly. */
    tag.addEventListener('focus', function () { focusId = id; render(); });
    tag.addEventListener('blur', function () {
      if (focusId === id) { focusId = null; render(); }
    });
    /* Tap / click pins; tapping the pinned tag again clears. On touch the
       tap also focuses the button, so clearing must blur too or focusId
       would keep the piece lit. */
    tag.addEventListener('click', function () {
      if (pinnedId === id) {
        pinnedId = null;
        if (!fineHover.matches) { focusId = null; tag.blur(); }
      } else {
        pinnedId = id;
      }
      render();
    });
  });
  scene.addEventListener('pointerleave', function () {
    clearTimeout(intentTimer);
    hoverId = null;
    render();
  });
  /* Tap the room itself to clear a pin (not the caption or a tag). */
  scene.addEventListener('click', function (e) {
    if (e.target.closest('.tag')) return;
    pinnedId = null;
    if (!fineHover.matches) {
      focusId = null;
      if (document.activeElement && document.activeElement.blur) {
        document.activeElement.blur();
      }
    }
    render();
  });
  scene.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    pinnedId = null; hoverId = null; focusId = null;
    if (document.activeElement && document.activeElement.blur) {
      document.activeElement.blur();
    }
    render();
  });
})();
</script>
</body>
</html>
```

Photo production notes: trace each piece at 200% zoom, feather the alpha
1–3px, export cutouts as WebP at the scene's displayed size (piece bounding
box crops, positioned by %, beat full-frame alpha files); keep every layer
on the same `object-fit: cover` crop and re-trace for the portrait crop —
a landscape cutout stretched over a portrait crop misregisters instantly.
Tag anchors are %-based so they track the crop; re-place them per
breakpoint art direction, not by scaling.

## Mobile / touch

- No hover: tap a tag to pin its piece, tap it again or tap the scene to
  clear. Hover rules are gated behind `(hover: hover) and (pointer: fine)`
  in JS — latched touch hover is the classic bug that leaves the room
  dimmed after the finger lifts.
- Tags keep ≥44px hit areas even as the visual dot shrinks; label chips
  hide on small screens and the caption card carries the name.
- Caption leaves the scene and becomes a reserved-height row below it
  (bottom-sheet register) so it never covers the lit piece; min-height
  prevents layout jump between pieces.
- Portrait crop = new art direction: its own tag coordinates and its own
  traced cutouts. Don't reuse landscape polygons on a portrait crop.
- Scene goes edge-to-edge on phones to give the pieces maximum size.

## Accessibility / reduced motion

- Tags are real `<button>`s with `aria-pressed` and descriptive labels
  ("Moss three-seat sofa — highlight"); tab order follows the index order.
- Keyboard focus produces exactly the hover state (same dim, same cutout,
  same caption) via the focus handler — no hover-only information.
- Caption region is `aria-live="polite"` so piece changes are announced;
  the crossfade is visual only, text swaps once.
- Dimming is decorative emphasis: every piece's name, spec and price also
  exist in the static index list below the scene, reachable with no
  interaction at all.
- Caption text sits on a solid card, never on the dimmed photo; inactive
  tags at 0.4 opacity are still focusable and announce normally.
- Esc clears the pin and returns the room to full brightness.
- `prefers-reduced-motion`: transitions and the pulse ring are removed and
  the caption swaps instantly — isolation itself stays, because it is
  information, not motion. State changes become instant swaps.

## Performance

- Tier A is N+1 copies of one image: reuse the same `src` so the browser
  caches a single file; alpha cutouts stay small as bounding-box crops.
  Animate `opacity` only — cutout layers are composited, no layout, no
  per-frame JS, no WebGL.
- The `drop-shadow` glow is the one paint-expensive piece; keep it on the
  single active layer, static (never animate its radius), and drop it
  first on low-end devices.
- `:has()` sibling-dim is free on this small subtree; don't lift the
  pattern onto huge lists without scoping.
- Preload cutouts after hero paint (`loading="lazy"` is wrong for layers
  that must fade in without popping; decode them up front instead).
- One scene per viewport: two dimming scenes competing on screen reads as
  a rendering bug, not a feature.

## Do / Don't

- Do trace silhouettes tightly and feather 1–3px; a loose polygon lights a
  halo of neighbouring furniture and the illusion dies.
- Do keep the caption in a fixed slot and crossfade its contents.
- Do add the warm glow — a cutout at flat full brightness reads pasted-on.
- Do gate hover behind `(hover: hover) and (pointer: fine)` and give touch
  an explicit tap-toggle with a scene-tap clear.
- Don't scale, lift or translate the active piece — any transform breaks
  registration against its dimmed self and edges ghost.
- Don't chase the tag with the caption/tooltip; layout jump on every
  switch is the amateur tell.
- Don't dim below ~0.45 or above ~0.60: too light is no isolation, too
  dark loses the room the piece lives in.
- Don't put essential specs only in the lit state; the index list is part
  of the pattern, not an afterthought.
- Don't use Tier B's radial pool on hard-edged furniture — spill onto
  neighbours reads as a torch, which is a different skill.

## Combination notes

One scene per viewport, 3–4 effects max on the page. Pairs with:
`design-md` identity tokens (rebind bone/clay/olive to brand),
`text-reveal` headline above the scene, `micro-interactions` on the
caption CTA, `mask-reveal` for the scene's entrance. Router:
pointer-following torch disc → `spotlight-mask-reveal`; semantic piece
isolation with tags + caption → spotlight-hover; whole-image swap →
`hover-image-reveal`; card-grid sibling dim → plain `:has()` pattern, no
cutout layers. Never run spotlight-hover and spotlight-mask-reveal in the
same viewport — two competing light logics confuse the eye.

## What changed / spotted-source note

Pack #11 (2026-12-17), from Den Kravchu's "9 web effects that make sites
feel alive" reel slot 7 (GetLayers templates). No prompts, code or assets
copied; GetLayers/reel internals unknown and not claimed — the reel shows
the behaviour (tag a piece, room dims), and the mechanism here is rebuilt
from the canonical sibling-dim references above plus the library's
`spotlight-mask-reveal` registration discipline, with synthesis values
labelled [S]. Dedup: NEW — `spotlight-mask-reveal` is pointer-position
driven with no objects, tags or caption system; this is semantic,
object-driven isolation for shoppable scenes and product anatomy. Name
collision with the `spotlight-*` family is accepted, with the router rule
stated in When NOT to use.
