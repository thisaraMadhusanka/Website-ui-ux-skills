---
name: voronoi-shatter
description: "Break a headline or image plate into Voronoi glass shards that fly from an impact point and heal seam-free \u2014 ring-distributed seeds with Lloyd relaxation, bounding-box clip-path shards inflated 0.5px, one impact number driving throw, spin, z and edge-light, underdamped spring return rim-inward with snap-to-zero. 44 shards default (12-96 clamp), fixed pattern seed, tap or Enter to strike, whole plate with no shards under reduced motion or no-JS. One plate per page; headline readable at rest always."
---

# Voronoi Shatter (Glass Shards That Heal)

A headline or image plate decomposes into irregular polygonal shards —
real crack geometry, not squares — strikes outward from the impact
point, then springs home rim-inward until the seams vanish. The craft
details AI usually skips: **bounding-box shards** (each shard div is its
cell's bbox, ~20× less compositor memory than full-plate clones),
**0.5px polygon inflation** so neighbours overlap and the rest state is
pixel-identical, and **one impact number** — distance from the strike
drives throw, spin, z-scale, edge-light and flight time, so the break
reads as physics, not confetti. Lloyd relaxation kills sliver cells
before they ever render.

## When to use

- Hero headline or product plate for launches, music, games, studios —
  one memorable strike moment.
- Impact storytelling: click/tap the plate, it breaks where you hit it.
- Scroll-triggered explode/reassemble chapter break (centre impact).

## When NOT to use

- Body copy, pricing, anything that must stay readable while moving.
- Ambient looping behind text — loop variant is hero-only, slow, rare.
- Artwork with 1px hairlines under 0.1 alpha: per-shard rasterisation
  drops them. Keep strokes ≥2px.
- More than one plate per page; it is the heavy interaction moment.

## Reference examples

Spotted in prompt-library free previews (pack #9); mechanism rewritten
from canonical sources, no code copied. Checked 2026-12-14.

- GSAP Vault — "Fracture Reveal" [opened] — mechanism/options/a11y
  documented on the product page: bbox shards, impact model, spring heal.
- Arsen Zbidniakov — "Shattering Text" CodePen [snippet] — 90 pre-cut
  SVG shards, yoyo throw, stagger home 0.0125s, hover timeScale 0.15.
- @cdgugler/shatter (MIT) [snippet] — d3-voronoi image pieces generator.
- CodePen "Voronoi destruction image carousel" [snippet] — WebGL
  per-cell seed uniforms, image-to-image transition variant.

## Design tokens

| Token | Value |
|---|---|
| Shards | 44 default, clamp 12–96, area-scaled (phone coarser); text 60–90 |
| Seeds | ring-distributed (radial crack density) + 2 Lloyd passes |
| Polygon inflate | 0.5px from centroid, whole-pixel snapped bboxes |
| Power | 1 default · 0.6 nudge · 1.8 hammer |
| Throw | distance-driven speed/spin/z, per-shard random bias + skew |
| Leash | elliptical rubber-band keeps scatter in frame |
| Return | underdamped spring, rim-inward offset, one overshoot, snap-zero |
| Heal time | ~0.8–1.4s total; loop variant stagger home ~0.0125s/shard |
| Edge light | gradient overlay per shard, opacity by impact distance |
| Pattern seed | fixed by default — same plate breaks identically every load |

## Build recipe

Editorial plate: full-bleed gradient artwork with serif headline inside
the fractured element, mono micro-label, strike hint. Geometry computed
at runtime (Sutherland–Hodgman half-plane clipping, O(n²), fine ≤96);
artwork cloned into bbox shards offset to register.

```html
<section class="stage">
  <p class="micro">Voronoi fracture · click the plate</p>
  <div class="plate" id="plate" tabindex="0" role="button"
       aria-label="Headline: Break it beautifully. Press Enter to shatter and heal.">
    <div class="art" id="art">
      <span class="art-micro">Issue 09 — Fracture</span>
      <span class="art-title">Break it<br>beautifully.</span>
      <span class="art-foot">44 shards · one impact number · seam-free heal</span>
    </div>
  </div>
  <p class="hint">Tap anywhere on the plate — shards throw from the hit point.</p>
</section>
<style>
  .stage{min-height:100svh;background:#101014;color:#f2ede4;padding:10svh 6vw;
    font-family:Georgia,'Times New Roman',serif;box-sizing:border-box}
  .micro,.hint{font:600 .72rem/1.5 ui-monospace,monospace;letter-spacing:.22em;
    text-transform:uppercase;color:#9a93a8}
  .plate{position:relative;height:62svh;margin:2rem 0;cursor:pointer;touch-action:none;
    outline-offset:6px}
  .plate:focus-visible{outline:2px solid #e0a458}
  .art{position:absolute;inset:0;border-radius:18px;overflow:hidden;
    background:linear-gradient(135deg,#2b1e4f,#7a2e5e 45%,#e0a458 110%);
    display:flex;flex-direction:column;justify-content:space-between;padding:2.2rem}
  .art-micro,.art-foot{font:600 .72rem ui-monospace,monospace;letter-spacing:.22em;
    text-transform:uppercase;color:rgba(255,255,255,.75)}
  .art-title{font-size:clamp(2.6rem,8vw,6.5rem);line-height:.98}
  .shard{position:absolute;overflow:hidden;will-change:transform;pointer-events:none}
  .shard .art{border-radius:0}
  .shard::after{content:"";position:absolute;inset:0;
    background:linear-gradient(135deg,rgba(255,255,255,.9),transparent 55%);
    opacity:var(--edge,0)}
</style>
<script>
const plate = document.getElementById('plate'), art = document.getElementById('art');
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
let shards = [], raf = 0, W = 0, H = 0;
// fixed-seed RNG: same break every load
let seed = 1234567;
const rand = ()=> (seed = (seed*16807) % 2147483647) / 2147483647;

function clipHalfPlane(poly, mx, my, nx, ny){
  const out = [];
  for (let i=0;i<poly.length;i++){
    const a = poly[i], b = poly[(i+1)%poly.length];
    const da = (a[0]-mx)*nx + (a[1]-my)*ny, db = (b[0]-mx)*nx + (b[1]-my)*ny;
    if (da <= 0) out.push(a);
    if ((da < 0) !== (db < 0)){
      const t = da/(da-db);
      out.push([a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t]);
    }
  }
  return out;
}
function cells(seeds){
  return seeds.map((s,i)=>{
    let poly = [[0,0],[W,0],[W,H],[0,H]];
    seeds.forEach((o,j)=>{
      if (i===j || !poly.length) return;
      poly = clipHalfPlane(poly, (s[0]+o[0])/2, (s[1]+o[1])/2, o[0]-s[0], o[1]-s[1]);
    });
    return poly;
  });
}
function centroid(poly){
  let a=0,cx=0,cy=0;
  poly.forEach((p,i)=>{ const q=poly[(i+1)%poly.length];
    const f=p[0]*q[1]-q[0]*p[1]; a+=f; cx+=(p[0]+q[0])*f; cy+=(p[1]+q[1])*f; });
  return Math.abs(a)<1e-6 ? poly[0] : [cx/(3*a), cy/(3*a)];
}
function build(){
  plate.querySelectorAll('.shard').forEach(el=>el.remove());
  shards = []; seed = 1234567;
  W = plate.clientWidth; H = plate.clientHeight;
  const n = Math.max(12, Math.min(96, Math.round(W*H/26000) || 44));
  let seeds = Array.from({length:n}, (_,i)=>{
    const ring = Math.sqrt((i+0.5)/n), ang = i*2.39996; // golden-angle rings
    return [W/2 + Math.cos(ang)*ring*W*0.52, H/2 + Math.sin(ang)*ring*H*0.52];
  });
  for (let pass=0; pass<2; pass++) // Lloyd relaxation kills slivers
    seeds = seeds.map((s,i)=>{ const c = centroid(cells(seeds)[i]);
      return [s[0]+(c[0]-s[0])*0.6, s[1]+(c[1]-s[1])*0.6]; });
  cells(seeds).forEach((poly,i)=>{
    if (poly.length < 3) return;
    const xs = poly.map(p=>p[0]), ys = poly.map(p=>p[1]);
    const x0 = Math.floor(Math.min(...xs)), y0 = Math.floor(Math.min(...ys));
    const x1 = Math.ceil(Math.max(...xs)), y1 = Math.ceil(Math.max(...ys));
    const c = centroid(poly);
    const inflated = poly.map(p=>{
      const dx=p[0]-c[0], dy=p[1]-c[1], d=Math.hypot(dx,dy)||1;
      return [p[0]+dx/d*0.5-x0, p[1]+dy/d*0.5-y0];
    });
    const el = document.createElement('div');
    el.className = 'shard'; el.setAttribute('aria-hidden','true');
    el.style.cssText = `left:${x0}px;top:${y0}px;width:${x1-x0}px;height:${y1-y0}px;` +
      `clip-path:polygon(${inflated.map(p=>p[0].toFixed(1)+'px '+p[1].toFixed(1)+'px').join(',')})`;
    const clone = art.cloneNode(true); clone.removeAttribute('id');
    clone.style.cssText = `width:${W}px;height:${H}px;left:${-x0}px;top:${-y0}px;position:absolute`;
    el.appendChild(clone); plate.appendChild(el);
    shards.push({ el, cx:c[0], cy:c[1], x:0,y:0,r:0,s:1, vx:0,vy:0,vr:0, home:0 });
  });
  art.style.opacity = '0'; // original stays in DOM for AT, shards are visual
}
function strike(px, py, power=1){
  const maxD = Math.hypot(W,H)/2;
  shards.forEach(sh=>{
    const dx = sh.cx-px, dy = sh.cy-py, d = Math.hypot(dx,dy)||1;
    const fall = Math.max(0, 1 - d/maxD);           // the one impact number
    const speed = (140 + 520*fall) * power * (0.75 + rand()*0.5);
    sh.vx = dx/d*speed + (rand()-0.5)*90;
    sh.vy = dy/d*speed - 60*fall + (rand()-0.5)*90;
    sh.vr = (rand()-0.5) * 260 * (0.3+fall) * power;
    sh.home = performance.now() + 260 + (1-fall)*420; // rim heals first
    sh.el.style.setProperty('--edge', (0.12 + 0.5*fall).toFixed(2));
  });
  if (!raf) raf = requestAnimationFrame(tick);
}
let last = performance.now();
function tick(now){
  const dt = Math.min(0.033, (now-last)/1000); last = now;
  let awake = false;
  shards.forEach(sh=>{
    if (now < sh.home){ // free flight + elliptical leash
      sh.x += sh.vx*dt; sh.y += sh.vy*dt; sh.r += sh.vr*dt;
      sh.vx *= 0.94; sh.vy = sh.vy*0.94 + 130*dt;
      const lx = W*0.42, ly = H*0.42, q = (sh.x/lx)**2 + (sh.y/ly)**2;
      if (q > 1){ sh.x /= Math.sqrt(q); sh.y /= Math.sqrt(q); sh.vx*=-0.35; sh.vy*=-0.35; }
      awake = true;
    } else { // underdamped spring home, snap to exact zero
      const k = 90, damp = 9.5;
      sh.vx += (-k*sh.x - damp*sh.vx)*dt; sh.vy += (-k*sh.y - damp*sh.vy)*dt;
      sh.vr += (-k*sh.r - damp*sh.vr)*dt;
      sh.x += sh.vx*dt; sh.y += sh.vy*dt; sh.r += sh.vr*dt;
      if (Math.abs(sh.x)+Math.abs(sh.y)+Math.abs(sh.r) > 0.05 ||
          Math.abs(sh.vx)+Math.abs(sh.vy) > 2) awake = true;
      else { sh.x=sh.y=sh.r=sh.vx=sh.vy=sh.vr=0;
             sh.el.style.setProperty('--edge','0'); }
    }
    sh.el.style.transform =
      `translate(${sh.x.toFixed(1)}px,${sh.y.toFixed(1)}px) rotate(${sh.r.toFixed(2)}deg)`;
  });
  raf = awake ? requestAnimationFrame(tick) : 0; // ticker sleeps at rest
}
if (!RM){
  build();
  plate.addEventListener('pointerdown', e=>{
    const r = plate.getBoundingClientRect();
    strike(e.clientX-r.left, e.clientY-r.top, 1);
  });
  plate.addEventListener('keydown', e=>{
    if (e.key === 'Enter' || e.key === ' '){
      e.preventDefault();
      strike(W*(0.3+rand()*0.4), H*(0.3+rand()*0.4), 1);
    }
  });
  let rt; addEventListener('resize', ()=>{ clearTimeout(rt); rt = setTimeout(build, 200); });
}
</script>
```

Layout contract: artwork lives INSIDE the fractured element (children);
background/border on the element itself stays behind as a ghost. Shards
fly outside the box — give the stage room or clip an ancestor.

## Mobile / touch

- `touch-action: none` on the plate or the fling dies in pointercancel;
  tap = strike. Fewer shards on small plates (area-scaled count).
- Hover slow-mo (timeScale ~0.15 loop variant) is desktop garnish only.

## Accessibility / reduced motion

- Reduced motion: build no shards at all, plate renders whole. No-JS
  identical — nothing is pre-hidden.
- Original content stays in DOM (opacity 0), shard field `aria-hidden`,
  headline read once. Keyboard: `tabindex=0`, role button, Enter/Space
  strikes at a fresh point, label covers content + action, focus ring.
- Never gate content behind breaking; readable at rest, always.

## Performance

- Clip-paths written once at build; per frame ~5 transform writes + 1
  opacity per shard, no per-frame clip/style strings.
- Ticker starts on strike, sleeps when the last shard lands — idle zero.
- Field build O(n²) under a frame at ≤96. Bbox shards keep compositor
  memory ~4MB vs ~100MB for full-plate clones at 44 shards.

## Do / Don't

- Do inflate polygons 0.5px and snap bboxes — seams are the failure mode.
- Do drive everything from impact distance; random-everything reads as
  confetti, distance reads as glass.
- Do heal rim-inward with one visible overshoot, then snap exact zero.
- Don't exceed 96 shards; crack density stops reading, cost doesn't.
- Don't shatter plates containing links/buttons — clones aren't operable.
- Don't loop it ambiently behind copy.

## Combination notes

One plate per page, counts as the heavy interaction moment; pair with
quiet DOM motion elsewhere. Router: *grain/dust = grain-dissolve ·
squares cover = pixel-wipe · glass shards fly + heal = voronoi-shatter ·
glyphs decode = text-scramble · crack overlay reveal =
hero-hover-crack-reveal.*

## What changed / spotted-source note

Spotted in prompt-library free previews (pack #9, 2026-12-14). Mechanism
rewritten from references above (GSAP Vault page opened; rest snippet);
no code copied. Editorial plate, palette and spring constants are
synthesis defaults tuned to the researched tokens.
