---
name: spotlight-mask-reveal
description: "Build a spotlight / torch two-layer mask reveal \u2014 two perfectly registered layers (dim to vivid, sketch to final, grey to colour, portrait to gold duotone) where a soft feathered radial CSS mask centred on the eased pointer reveals the second layer inside a disc of light, radius 80px panel / 180-260px image / clamp(190px,27vw,400px) hero, solid core 0-35% feathering through 0.72/0.36/0.10 alpha stops, exponential follow tau ~210ms, bloom in 450ms out 300ms. Cheap CSS, no WebGL, native cursor stays visible. One torch per viewport; headings and CTA never only readable inside the disc; reduced motion gets a static composed disc plus a reveal-all toggle."
---

# Spotlight Mask Reveal (Torch Two-Layer)

Two perfectly registered copies of the same scene are stacked; the top
one is masked by a soft radial disc that follows the pointer with a
slight lag, so moving the mouse feels like sweeping a torch across the
image — inside the light the scene is vivid/gold/finished, outside it
stays dim/sketch/grey. The craft is registration and feathering: same
crop on both layers or the edge jumps, and a multi-stop alpha falloff
or it reads as a hard circular cutout instead of light.

Pairings that work: dim→vivid, grey→colour, sketch→final render,
wireframe→render, day→night, portrait→gold duotone, outlined
type→photo-filled type. Inverse form (dark cover with a hole at the
pointer) is the same maths with opposite stacking.

## When to use

- Photographer / portfolio / product hero where one image has two states
  worth comparing by exploration ("Stories in Light" register).
- Before/after that should feel discovered, not slider-dragged.
- Supporting panel effect (80px torch over a card grid cell or map).
- Text variant: outlined headline, photo-filled copy revealed by disc.

## When NOT to use

- The disc should bend/warp the same photo optically — that is
  `cursor-lens-refraction` (WebGL, one layer).
- Cards unmasking once on scroll — `mask-reveal`.
- Swapping *which* image shows on hover — `hover-image-reveal`.
- Information only exists inside the disc. The base layer must compose
  and pass contrast on its own; the reveal is a reward, not a gate.
- Two torches in one viewport, or a page-sized masked layer (perf).

## Reference examples

- [opened] DEV — spotlight image reveal with CSS masks: radius
  `clamp(190px,27vw,400px)`, stops `#000 0–32%, 72% @52%, 36% @70%,
  10% @86%, transparent 100%`, exponential follow `1−exp(−dt/210ms)`,
  dt cap 64ms, static baseline, keyboard alternative, pause offscreen.
  https://dev.to/leoniebuilds/build-a-spotlight-image-reveal-with-css-masks-40l7
- [snippet] Reveal-hover contract: radius 260px desktop, stops
  1/1/0.75/0.4/0.12/0 at 0/40/60/75/88/100%, identical
  object-fit/position, collapse mask on exit, CSS mask not canvas.
  https://www.agskills.dev/MengTo/Skills/reveal-hover-effect
- [snippet] Gradient spotlight: `mask: radial-gradient(circle 80px at
  var(--mx) var(--my), black 30%, transparent 100%)`; 40–60px torch,
  120–200px halo; no-mask fallback = top layer fully visible.
  https://effect-labs.com/en/effects/backgrounds/gradient-spotlight.html
- [snippet] Cursor reveal image: size 180px default (40–500), softness
  0.4, lag 0.18 lerp, grow-when-still; touch reveals under finger.
  https://goodhandover.co.uk/web-effects/image-mask-reveal/
- [snippet] Spotlight text reveal: photo `background-clip:text` masked
  by radial at --x/--y, `@property` radius tween 0.55s bloom,
  `:focus-visible` floods fully lit.
  https://codefronts.com/motion/css-text-hover-effects/mask-spotlight-text-reveal/
- [snippet] Framer Spot Mask Reveal: cover-layer inverse form, shapes
  circle/ring/blob/text.
  https://www.framer.com/marketplace/components/spot-mask-reveal/

Spotted source: SceneAI "Stories in Light" free preview (dark
photographer hero, spotlight reveals gold over portrait). Internals
never claimed; parameters are from the canonical implementations above.

## Design tokens

| Token | Value |
|---|---|
| radius | 80px panel / 180–260px image / `clamp(190px,27vw,400px)` hero / 50vw phone |
| core / feather stops | solid 0–35%, then 0.72 @55%, 0.36 @72%, 0.10 @88%, 0 @100% |
| follow | exponential tau 210ms (or lerp 0.12–0.2/frame), dt cap 64ms |
| bloom in / out | radius 0→full 450ms ease-out / collapse 300ms on leave |
| grow-when-still | +20% over 1.2s, resets on move (optional invitation) |
| rest state | static disc parked on focal point (~64%/42%) — never blank |
| mobile | drag reveal (`touch-action: pan-y`) or 6–10s auto-tour until first touch |
| reduced motion | static disc at focal point, no follow/grow/tour, toggle reveals all |

## Build recipe

Complete hero: dim grayscale base, vivid top layer masked by the disc,
eased follow, bloom on enter, collapse on leave, reveal-all toggle,
auto-tour on coarse pointers until first touch, static disc under
reduced motion. Both layers use the *same* image URL, size and
`object-fit/position` — registration is non-negotiable. Swap the top
layer's filter for duotone/sketch variants; keep geometry identical.

```html
<section class="torch" id="torch">
  <img class="layer base" src="https://picsum.photos/seed/torch9/1600/1000" alt="">
  <img class="layer top"  src="https://picsum.photos/seed/torch9/1600/1000" alt="" aria-hidden="true">
  <div class="copy">
    <p class="kicker">Photography — Stories in Light</p>
    <h1>Move the light.</h1>
    <button id="revealAll" aria-pressed="false">Reveal all</button>
  </div>
</section>
<style>
  .torch{position:relative;height:92svh;overflow:hidden;background:#0b0b0d;
    --x:64%;--y:42%;--r:0px}
  .torch .layer{position:absolute;inset:0;width:100%;height:100%;
    object-fit:cover;object-position:center}
  .torch .base{filter:grayscale(1) brightness(.45) contrast(1.05)}
  .torch .top{
    -webkit-mask-image:radial-gradient(circle var(--r) at var(--x) var(--y),
      #000 0 35%, rgba(0,0,0,.72) 55%, rgba(0,0,0,.36) 72%,
      rgba(0,0,0,.10) 88%, transparent 100%);
            mask-image:radial-gradient(circle var(--r) at var(--x) var(--y),
      #000 0 35%, rgba(0,0,0,.72) 55%, rgba(0,0,0,.36) 72%,
      rgba(0,0,0,.10) 88%, transparent 100%)}
  .torch.revealed .top{-webkit-mask-image:none;mask-image:none}
  .torch .copy{position:absolute;left:6vw;bottom:8vh;color:#f5efe4;z-index:2}
  .torch h1{font:300 clamp(44px,7vw,96px)/1.02 Georgia,serif;margin:.2em 0}
  .torch .kicker{font:11px/1 ui-monospace,monospace;letter-spacing:.28em;
    text-transform:uppercase;opacity:.75}
  .torch button{background:none;border:1px solid #f5efe488;color:inherit;
    border-radius:999px;padding:10px 18px;cursor:pointer}
  .torch button:focus-visible{outline:2px solid #e8b34b;outline-offset:3px}
  @media (prefers-reduced-motion:reduce){.torch{--r:clamp(190px,27vw,400px)}}
</style>
<script>
  const el=document.getElementById('torch'), btn=document.getElementById('revealAll');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse=matchMedia('(pointer: coarse)').matches;
  const R=()=>Math.min(400,Math.max(190,innerWidth*.27))*(coarse?1.4:1);
  let tx=.64,ty=.42,x=tx,y=ty,r=0,targetR=reduced?R():0,last=performance.now(),raf=0,touched=false,t0=performance.now();
  function frame(now){
    const dt=Math.min(64,now-last);last=now;
    if(coarse&&!touched&&!reduced){const t=(now-t0)/8000*Math.PI*2;
      tx=.5+Math.cos(t)*.22;ty=.45+Math.sin(t*1.3)*.16;targetR=R();}
    const k=1-Math.exp(-dt/210);x+=(tx-x)*k;y+=(ty-y)*k;
    r+=(targetR-r)*(1-Math.exp(-dt/(targetR>r?150:100)));
    el.style.setProperty('--x',(x*100)+'%');el.style.setProperty('--y',(y*100)+'%');
    el.style.setProperty('--r',r.toFixed(1)+'px');
    if(Math.abs(tx-x)+Math.abs(ty-y)>.0004||Math.abs(targetR-r)>.5||(coarse&&!touched))
      raf=requestAnimationFrame(frame);else raf=0;
  }
  const kick=()=>{if(!raf&&!reduced){last=performance.now();raf=requestAnimationFrame(frame);}};
  function point(e){const b=el.getBoundingClientRect();
    tx=(e.clientX-b.left)/b.width;ty=(e.clientY-b.top)/b.height;}
  el.addEventListener('pointermove',e=>{touched=true;point(e);targetR=R();kick();});
  el.addEventListener('pointerenter',e=>{point(e);targetR=R();kick();});
  el.addEventListener('pointerleave',()=>{if(!coarse){targetR=0;kick();}});
  el.style.touchAction='pan-y';
  btn.addEventListener('click',()=>{const on=el.classList.toggle('revealed');
    btn.setAttribute('aria-pressed',on);btn.textContent=on?'Dim again':'Reveal all';});
  btn.addEventListener('focus',()=>{targetR=R()*3;kick();}); // keyboard flood
  btn.addEventListener('blur',()=>{targetR=coarse?R():0;kick();});
  if(reduced){el.style.setProperty('--r',R()+'px');}
  else if(coarse){kick();}
  else{targetR=R();kick();setTimeout(()=>{if(!touched){targetR=0;kick();}},2600);}
</script>
```

Notes: entry hint disc blooms once on load then collapses if the user
never moves — the invitation without a stale disc. Text variant: stack
two headline copies, top copy `background-clip:text` with photo/
gradient, same mask vars; base copy outlined/dim and always legible.
Inverse form: mask the *cover* layer with transparent core stops.

## Mobile / touch

- Drag-to-reveal under the finger with `touch-action: pan-y` so vertical
  scroll still works; reveal follows horizontal drag.
- Or auto-tour: disc slowly orbits focal points (6–10s period) until
  first touch, as in the recipe. Radius ~50vw on phone.
- Static composed disc if neither fits the page.

## Accessibility / reduced motion

- If the second layer carries meaning, ship the "Reveal all" toggle and
  alt text describing both states; headings/CTA live outside the mask.
- Keyboard: focus floods the reveal (recipe) or arrow keys move the
  disc; a range input is the alternative for image scenes.
- Reduced motion: static disc at the focal point, no follow lag, grow
  or tour; toggle still reveals all. Base-layer contrast passes alone.
- Native cursor stays visible — the torch is light, not a cursor skin.

## Performance

- CSS mask on one component-sized layer is GPU-composited and cheap;
  never mask a page-sized layer or `will-change` a huge area.
- Both images decoded upfront, same dimensions; no per-frame canvas.
- rAF runs only while the pointer is inside / settling / touring;
  cache the rect on enter/resize if you measure per move.

## Do / Don't

- Do register layers exactly: same size, crop, object-fit/position.
- Do feather with 3–5 alpha stops and a 30–40% solid core.
- Do ease the follow (tau ~210ms); raw pointer tracking feels sticky.
- Do compose the rest state — parked disc or dim scene with a hint.
- Don't hard-stop the gradient (circular cutout, not light).
- Don't hide essential copy inside the disc or remove the toggle when
  the reveal carries meaning.
- Don't run two torches in one viewport.

## Combination notes

Cheap supporting or hero register; counts as the page's pointer-chaser,
so never pair with cursor-lens, image-trail or fluid cursor in the same
viewport. Pairs well with quiet scroll effects below the fold and the
micro-interactions layer. Router: disc *bends* same photo =
`cursor-lens-refraction`; disc *reveals second aligned layer* = this;
card unmasks on scroll = `mask-reveal`.

## What changed / spotted-source note

Spotted in SceneAI's free "Stories in Light" preview during the
prompt-library check; no prompt or code copied. Radius/stop/follow
tokens are from the opened DEV implementation and snippet contracts
above; the load-in hint bloom and auto-tour are synthesis defaults.
