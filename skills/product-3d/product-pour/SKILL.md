---
name: product-pour
description: "Build a product pour / liquid-fill hero \u2014 liquid pours from above into a traced product silhouette (bottle, can, glass, jar) and fills it with a live wave surface, level rising because of the pour, tapered wobbling stream with impact ripple sync, flavour switches draining and refilling in the new colour. Surface tiers flat rect / sine wave (default, amplitude 4-10px) / spring columns (48 desktop, 24 coarse, tension 0.021, damping 0.968); scroll fill 0.08 to 0.86 over ~1.8 viewport heights or load-in 1.2-2.0s to rest 0.55-0.75; reduced motion is a designed still at rest level 0.55, never empty, never mid-pour. One liquid hero per viewport."
---

# Product Pour / Liquid-Fill Hero

Liquid pours into the product itself: a tapered stream falls from above,
strikes the surface with a ripple, and the level inside the bottle
silhouette rises *because* of the pour. Two coupled mechanisms — fill
inside a clip silhouette with a live wave surface, plus the stream —
and the stream is what separates a pour hero from a liquid gauge.
Drinks, beauty and food product pages are the home register.

## When to use

- Beverage/beauty/food hero where the product vessel is the subject and
  fill level is theatre: flavour colour, freshness, abundance.
- Flavour/colourway switcher: drain, refill in the new colour, page
  accent follows.
- Scroll story: fill scrubbed 0.08→0.86 across a pinned runway, scroll
  speed sloshing the surface (spring tier).

## When NOT to use

- Paint flooding the *page* and becoming the destination —
  `colour-flood-transition`. Fence: flood leaves the vessel = flood;
  liquid stays in the silhouette = this.
- Cursor-spilled ink over a word, no vessel — `liquid-ink-reveal`.
- Unbounded GPU dye stirred by cursor — `fluid-sim` (no solver needed).
- Level must encode a real percentage: label it and use a gauge /
  `progress-stepper` pattern; here level is theatre, not data.
- Another liquid hero in the same viewport.

## Reference examples

- [opened] GSAP Vault Liquid Fill Reveal: height-field water, 48
  coupled spring columns (24 coarse), fixed 1/60 step, neighbour
  exchange waves reflecting off walls; pinned scrub fill 0.08→0.86
  over ~1.8vh, scrub 0.4s, tension 0.021, damping 0.968, DPR cap 2,
  reduced-motion rest level 0.55, ticker stops off-screen/settled;
  same samples drive canvas + clip-path inversion of content copy.
  https://gsapvault.com/effects/liquid-fill-reveal
- [snippet] Effect.Labs SVG fill: bottle clipPath, gradient rect
  translating to `--flb-level` over 1.25s ease-in-out; unique ids per
  instance; flat surface reads as gauge unless dressed.
  https://effect-labs.com/en/effects/svg/svg-fill-animation.html
- [snippet] WebDevPuneet wave loaders: sine surface resampled per frame
  (24 points), level and wave independent systems — wave keeps rolling
  at rest, never flat; two opposite waves; swap clip, fill any outline.
  https://webdevpuneet.com/ui-snippets/wave-loader/
- [snippet] SR7 Shakky case study: filmed/AI liquid pours surging with
  scroll speed — production often cheats with media; code liquid first.
  https://sr7webdesign.co.uk/our-work/shakky/

Spotted source: header.design free previews "PITH"/"Yuzen"; internals
never claimed. Stream craft tokens are synthesis (no canonical code
source opened), marked as such.

## Design tokens

| Token | Value |
|---|---|
| fill range (scroll) | 0.08 → 0.86 over ~1.8vh pinned, scrub 0.4s; never 1.0 in a neck |
| load-in fill | 1.2–2.0s ease-in-out to rest 0.55–0.75 |
| rest level (reduced motion) | 0.55, level surface, no stream/pin/ticker |
| sine tier (default) | amplitude 4–10px hero, wavelength 0.6–1.2× width, 24 samples, two layers |
| spring tier (award) | 48 columns / 24 coarse, tension 0.021, damping 0.968 |
| stream | tapered (wide at source, narrowing as it falls), sine wobble growing downward |
| stream grow / stop | 150–250ms reveal downward / thin from top, never pop whole |
| impact | ripple + surface impulse synced to stream start; rise rate ∝ stream width |
| flavour switch | drain 0.4–0.6s or dip + refill; colour = flavour, name text changes too |
| bubbles | 8–20 slow-rising, carbonation register only |
| viscosity | water thin/fast/splashy vs smoothie thick/slow/glossy — one per brand |
| mobile | amplitude −30%, no spray, runway 1.2–1.5vh, product ≤70vh, vertical compose |

## Build recipe

Complete hero at the sine tier: traced bottle silhouette as clip,
two-layer sine surface that never goes flat, tapered pour stream with
impact ripple, load-in fill, flavour buttons that drain/refill, bubbles
while filling, designed still under reduced motion. Swap the bottle
path for your product outline; keep ids unique per instance.

```html
<section class="pour" id="pour">
  <div class="copy">
    <p class="kicker">Cold-pressed — 350ml</p>
    <h1 id="flavourName">Blood Orange</h1>
    <div class="flavours" role="group" aria-label="Flavour">
      <button data-c="#e2543e" data-n="Blood Orange" aria-pressed="true">Blood Orange</button>
      <button data-c="#7fae3e" data-n="Green Apple" aria-pressed="false">Green Apple</button>
      <button data-c="#7b4ba8" data-n="Black Grape" aria-pressed="false">Black Grape</button>
    </div>
  </div>
  <svg viewBox="0 0 300 560" aria-hidden="true">
    <defs>
      <clipPath id="bottleClip">
        <path d="M132 70 h36 v46 c26 14 40 34 40 66 v300 q0 34 -34 34 h-48 q-34 0 -34 -34 v-300 c0 -32 14 -52 40 -66 z"/>
      </clipPath>
      <linearGradient id="liq" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fff" stop-opacity=".35"/>
        <stop offset=".25" stop-color="#fff" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <path id="stream" fill="#e2543e" opacity="0" d=""/>
    <g clip-path="url(#bottleClip)">
      <rect x="80" y="60" width="140" height="470" fill="#ffffff14"/>
      <path id="waveBack" fill="#000" opacity=".18" d=""/>
      <path id="wave" fill="#e2543e" d=""/>
      <path id="sheen" fill="url(#liq)" d=""/>
      <g id="bubbles" fill="#fff" opacity=".5"></g>
    </g>
    <ellipse id="ripple" cx="150" cy="200" rx="0" ry="0" fill="none"
      stroke="#fff" stroke-opacity=".7" stroke-width="2"/>
    <path d="M132 70 h36 v46 c26 14 40 34 40 66 v300 q0 34 -34 34 h-48 q-34 0 -34 -34 v-300 c0 -32 14 -52 40 -66 z"
      fill="none" stroke="#f5efe4" stroke-opacity=".55" stroke-width="2"/>
    <rect x="126" y="44" width="48" height="28" rx="6" fill="#f5efe4"/>
    <path d="M108 210 q6 140 2 270" stroke="#fff" stroke-opacity=".35"
      stroke-width="7" fill="none" stroke-linecap="round"/>
  </svg>
</section>
<style>
  .pour{display:grid;grid-template-columns:1fr auto;align-items:center;gap:4vw;
    min-height:92svh;padding:6vh 6vw;background:#14100d;color:#f5efe4}
  .pour svg{height:min(78svh,640px);width:auto}
  .pour h1{font:300 clamp(44px,7vw,96px)/1.02 Georgia,serif;margin:.15em 0 .4em}
  .pour .kicker{font:11px/1 ui-monospace,monospace;letter-spacing:.28em;
    text-transform:uppercase;opacity:.7}
  .flavours{display:flex;gap:10px;flex-wrap:wrap}
  .flavours button{background:none;border:1px solid #f5efe455;color:inherit;
    border-radius:999px;padding:10px 16px;cursor:pointer}
  .flavours button[aria-pressed="true"]{background:#f5efe4;color:#14100d}
  .flavours button:focus-visible{outline:2px solid #e8b34b;outline-offset:3px}
  @media(max-width:720px){.pour{grid-template-columns:1fr;justify-items:center;text-align:center}}
</style>
<script>
  const $=id=>document.getElementById(id);
  const wave=$('wave'),back=$('waveBack'),sheen=$('sheen'),stream=$('stream'),
        ripple=$('ripple'),bub=$('bubbles'),nameEl=$('flavourName');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TOP=120,BOT=516; // liquid travel inside silhouette (viewBox units)
  let level=reduced?.55:.06,target=.72,colour='#e2543e',pouring=0,phase=0,last=performance.now();
  const bubbles=Array.from({length:14},()=>{const c=document.createElementNS(
    'http://www.w3.org/2000/svg','circle');
    c.setAttribute('r',1.5+Math.random()*3);bub.append(c);
    return{el:c,x:105+Math.random()*90,y:BOT-Math.random()*300,s:14+Math.random()*26};});
  function surface(amp,ph,off){
    const y=BOT-(BOT-TOP)*level+off;let d=`M80 ${y.toFixed(1)}`;
    for(let i=1;i<=24;i++){const x=80+140*i/24;
      d+=` L${x.toFixed(1)} ${(y+Math.sin(i/24*Math.PI*2.2+ph)*amp).toFixed(1)}`;}
    return d+` L220 530 L80 530 Z`;
  }
  function frame(now){
    const dt=Math.min(50,now-last)/1000;last=now;phase+=dt*2.2;
    level+=(target-level)*(1-Math.exp(-dt/0.55));
    const amp=(reduced?0:5)+pouring*5;
    wave.setAttribute('d',surface(amp,phase,0));wave.setAttribute('fill',colour);
    back.setAttribute('d',surface(amp*.7,-phase*.8,7));
    sheen.setAttribute('d',surface(amp,phase,0));
    const sy=BOT-(BOT-TOP)*level;
    if(pouring>0.01&&!reduced){ // tapered stream, wobble grows downward
      const w=7*pouring,wob=Math.sin(phase*3)*3;
      stream.setAttribute('d',
        `M${150-w} 0 L${150+w} 0 L${150+w*.45+wob} ${sy} L${150-w*.45+wob} ${sy} Z`);
      stream.setAttribute('fill',colour);stream.setAttribute('opacity',.92);
      const rp=(now%700)/700;
      ripple.setAttribute('cy',sy);ripple.setAttribute('rx',6+rp*30);
      ripple.setAttribute('ry',2+rp*7);
      ripple.setAttribute('stroke-opacity',.7*(1-rp));
    }else{stream.setAttribute('opacity',0);ripple.setAttribute('stroke-opacity',0);}
    for(const b of bubbles){b.y-=b.s*dt*(pouring>.1?1.6:.35);
      if(b.y<sy+8){b.y=BOT-6;b.x=105+Math.random()*90;}
      b.el.setAttribute('cx',b.x);b.el.setAttribute('cy',b.y);}
    if(!reduced)requestAnimationFrame(frame);
  }
  function pour(to){target=to;pouring=1;
    setTimeout(()=>{const iv=setInterval(()=>{pouring*=.82;
      if(pouring<.02){pouring=0;clearInterval(iv);}},40);},900);}
  document.querySelectorAll('.flavours button').forEach(b=>b.addEventListener('click',()=>{
    document.querySelectorAll('.flavours button').forEach(x=>x.setAttribute('aria-pressed','false'));
    b.setAttribute('aria-pressed','true');nameEl.textContent=b.dataset.n;
    if(reduced){colour=b.dataset.c;level=.55;frame(performance.now());return;}
    target=.18; // drain dip, then refill in new colour
    setTimeout(()=>{colour=b.dataset.c;pour(.72);},480);
  }));
  frame(performance.now());
  if(!reduced)setTimeout(()=>pour(.72),350);
</script>
```

Spring tier upgrade: replace sine surface with 48/24 coupled columns
(tension 0.021, damping 0.968, fixed 1/60 step, two neighbour-exchange
passes); scroll speed and pointer become slosh impulses, waves reflect
off walls, and the same samples can write a clip-path polygon inverting
copy below the waterline. Flat-rect tier only at small scale with
gradient + meniscus + bubbles, or it reads as a gauge.

## Mobile / touch

- Coarse pointers: 24 spring columns, no spray, amplitude −30%.
- Scroll runway 1.2–1.5vh on phone or load-in fill instead of pin;
  product ≤70vh, copy never behind liquid without contrast check.
- Compose vertically (stream source top-centre) at 360px width.

## Accessibility / reduced motion

- Reduced motion: designed still at rest level ~0.55, level surface,
  no stream/pin/ticker — never empty bottle, never mid-pour freeze.
- Liquid SVG `aria-hidden`; product, flavour and CTA in DOM; flavour
  buttons carry pressed state and the flavour *name* changes, colour
  is never the only signal.
- Text over/below the waterline checked in both schemes.
- No-JS: static silhouette with fill shown; nothing gated.

## Performance

- Sine tier: one path rebuild per frame, trivial. Spring tier: 24–48
  columns fixed-step, one canvas + one clip-path write per frame.
- DPR cap 2; ticker pauses off-screen and after settle; idle ripple
  may drop to ~30fps below the fold.
- Filmed-liquid is a media budget decision, not the default.

## Do / Don't

- Do trace the real product outline; glass shading above the liquid.
- Do taper and wobble the stream; sync ripple to impact; rise ∝ width.
- Do keep the surface alive at rest (wave never fully flat).
- Do pick one viscosity register per brand.
- Don't fill to 1.0 in a necked bottle or pop the stream in/out whole.
- Don't use a constant-width rectangle stream (reads as a stick).
- Don't reuse clip/gradient ids across instances.

## Combination notes

One hero effect; never with `fluid-sim` or another liquid hero in the
same viewport. Composes with `colour-flood-transition` only when the
flood leaves the bottle on flavour change; inside-silhouette colour
change is this skill. Micro layer (buttons, toast) budgets separately.

## What changed / spotted-source note

Spotted in header.design free previews "PITH"/"Yuzen"; internals never
claimed. Surface physics tokens from the opened GSAP Vault
implementation; stream taper/impact/viscosity tokens are synthesis,
marked as such in research.
