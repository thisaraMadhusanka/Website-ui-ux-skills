---
name: ambient-shader-background
description: "Build a calm living shader backdrop behind hero content \u2014 caustics light nets, aurora curtains, a low flame bed, god-ray beams from a source above frame, marbled double-domain-warp flow (coffee/ink), or bokeh droplet discs (rim-bright out-of-focus light discs, shader or DOM radial-gradient route, may parallax in the foreground below text) \u2014 six families on one fullscreen fragment shader with a shared chassis: DPR caps, grain, scrim and a frozen-frame fallback. Slow autonomous motion, contrast verified at the brightest frame, paused off-screen, one per page. Cursor stirring dye is fluid-sim; a chrome focal object is liquid-metal; a border beam is organic-shimmer; a frosted panel is frosted-glass-glow."
---

# Ambient Shader Background

One fullscreen fragment shader, slowly alive, never the subject. The
craft detail AI usually skips is the **contract around the shader**:
contrast checked at the brightest animated frame (not the average),
grain to kill banding, DPR and fps caps so a backdrop never cooks a
phone, and a composed frozen frame for reduced motion instead of a
black hole. Six families share the chassis — pick by register:

- **Caustics** — bright light nets like sun through pool water on a
  wall. Spa, hotel, skincare, architecture, calm premium.
- **Aurora** — domain-warped fbm curtains over a dark horizon. SaaS,
  AI, night-sky, launch pages.
- **Flame** — low ember bed anchored to the section bottom. Restaurants,
  energy, heat — the aggressive one, height-capped so it stays ambient.
- **God rays** — sharpened-sine light shafts fanning down from a source
  above frame, dust visible only inside the beams. Stage, sacred,
  underwater, product-reveal drama — light *from above*.
- **Marble / domain warp** — double domain warp (`fbm(p + 4r)`), opaque
  marbled surface, folds coloured by the intermediate warp fields.
  Coffee/cream, ink-in-water, stone, liquid brand texture — the
  heaviest family, cost tier above aurora.
- **Bokeh discs** — out-of-focus light discs with a brighter rim (real
  bokeh edge brightening), low alpha, additive/screen on dark ground;
  slight vertical elongation + specular dot reads as droplets on glass
  [S]. Night city, rain window, celebration, photography. The one
  family that may sit in the foreground — above the background, below
  the text — with depth-tier parallax.

Variant selection: light nets on a wall = caustics; curtains over a
horizon = aurora; heat at the floor = flame; shafts from a source =
god rays; the surface itself flows = marble; soft rim-bright discs
drifting in depth = bokeh. If the register is
"curtain", do not reach for marble — aurora is its single-warp,
cheaper sibling; marble is for when the whole field is the material.

## When to use

- Hero/section backdrop where a static gradient feels dead but a video
  loop feels canned; headline sits in the calm zone.
- Brand colour expressed as light — ramp stops are design tokens,
  rebind to the project palette (`design-md` colours).
- Behind pricing/CTA sections needing warmth without imagery.

## When NOT to use

- Cursor stirs it / dye simulation — `fluid-sim` (interactive hero).
- A chrome object or blob as focal point — `liquid-metal` /
  `metaball-lava`. A glowing card border — `organic-shimmer`.
- Full-screen flame as the hero subject — that is a hero effect with
  its own budget, not ambient; cap flame ≤35% viewport height here.
- Behind dense body copy without a scrim, or stacked with another
  heavy WebGL hero. One ambient shader per page.
- Beams that must be *cut* by a foreground subject's silhouette with
  real occlusion streaks — that is volumetric scattering (award tier,
  see god-rays notes), not the analytic family here.
- A fluid that reacts to the cursor as a simulation — marble only
  *looks* fluid; stirred dye is `fluid-sim`.
- A frosted panel material — `frosted-glass-glow`, not a disc field.
  Spray particles from the cursor — `cursor-mist`, not bokeh.
- If a CSS gradient is honestly enough — shader only for flowing light.

## Reference examples

Spotted in AnimatedWebs free catalogue + SceneAI animated backgrounds
(pack #9); parameters from canonical implementations, no prompts/code
copied. Checked 2026-12-14.

- Animorio pool reflections [opened] — two Voronoi nets min-joined,
  noise-bent, RGB at slightly different scales, screen blending,
  still-light reduced motion, CSS glow fallback:
  animorio.com/en/animations/pool-reflections-on-the-wall-background/
- PRISMA aurora guide [opened] — fbm 5 octaves rotated 0.5 rad, domain
  warp 2.6, bloom pow 2.6, cursor exp-warp low-passed, DPR cap 1.75,
  frozen-frame reduced motion: prisma-light.netlify.app/guide/
- Voronoi caustics with RGB dispersion [snippet] — cell scale <9 on
  older phones, glow >1.9 blows to white, scrim behind headline.
- Aurora shader hero [snippet] — two fbm layers, exponential falloff
  bands, six colour uniforms, fine-pointer cursor bend.
- Flame GLSL [snippet] — fbm 5–6 octaves, upward drift, blackbody
  ramp, additive blending.
- Motion-background doctrine [snippet] — CSS gradient first, pause
  hidden, reduced-motion static.
- Pack #11 (Den Kravchu reel, effects 6 + 9; reel internals not
  claimed, canonical rebuilds, synthesis labelled where used):
  Goodhandover light-rays god-rays shader, MIT [opened] — angle-sine
  layers, Gaussian cone / exp falloff, dust-in-beams, parameter ranges:
  goodhandover.co.uk/web-effects/light-rays/
- Volumetric scattering route [snippet] — Erkaman glsl-godrays and
  Sanglard's light-scattering write-up (Mitchell GPU Gems model:
  density/weight/decay/exposure, 50–100 radial samples, 3 passes).
- Quilez, Warping [snippet] — double domain warp `f(p) = fbm(p + 4r)`,
  `r = fbm2(p + 4q)`, `q = fbm2(p)`, q/r exposed for colouring:
  iquilezles.org/articles/warp/ — plus snippet-level cost accounting
  (warp stages multiply fbm evaluations per fragment).
- Pack #12 (Den Kravchu reel, bokeh droplet discs; reel internals not
  claimed, parameters synthesis [S] where labelled): DOF/bokeh shader
  [snippet] — circle of confusion, highlight boost so lights form discs
  not blur: gamedev.net/shaderlab/56-depth-of-field-and-bokeh/ ; disk
  sampling for bokeh shape [snippet]: iradicator.com/tag/disk/ ; bokeh
  lens params [snippet] — centre vs edge brightening, blade count:
  download.autodesk.com/global/docs/softimage2012/en_us/userguide/files/mentalray_mia_lens_bokeh.htm

## Design tokens

| Token | Value |
|---|---|
| Chassis | Fullscreen triangle, one draw call, raw WebGL; time/resolution/mode uniforms |
| DPR cap / res scale | 1.75 desktop, 1.5 mobile; resolutionScale 0.66–0.75 acceptable (soft fields) |
| Frame rate | 60 desktop, 30 mobile (frame skip — ambient survives 30fps) |
| Grain / scrim | Grain 0.02–0.04 kills banding; scrim so text ≥4.5:1 at brightest frame |
| Caustics | Voronoi F2−F1 edges, line pow(1−edge, 6–14), two nets scale ratio 1.6–2.2 min-joined, cell scale 5–9, chroma offset 0.002–0.006 |
| Aurora | fbm 4–5 octaves, domain warp 2.0–3.0, bloom pow 2.2–2.8, drift 0.03–0.08 uv/s, horizon low |
| Flame | fbm 5–6 octaves, rise 0.8–1.4, blackbody ramp, height ≤35% vh ambient, sparse embers |
| God rays | Angle-from-source layered sines: ray count N=22 (12 stage / 48 underwater-thin), layer freqs N / 0.37N / 2.3N at t·0.6/−0.4/1.1, spread 0.8 (0.3 narrow / 1.4 wide), intensity 1.0, ≤1.5 or headline washes; source uv (0.5, 1.25), Gaussian cone exp(−a²/2·spread²), exp(−r·0.9) falloff; sharpen pow(band, 3–6) (synthesis exponent — the reel's named trick); dust hash step 0.985 × beam brightness; colours #fff1c1 warm / #c7d2fe stage / #99f6e4 teal |
| Marble | Double domain warp, strength 4.0 (2.0–4.0; >4 tears to mush), base scale uv·2.5–4.0, fbm 5 octaves desktop / 4 phone, time drift 0.02–0.06 uv/s inside r, axis-asymmetric; colour 3–4 stops mixed by f, \|q\|, r.x (Quilez colouring); render scale 0.75 desktop / 0.5 phone mandatory — heaviest family |
| Bokeh | Discs 14–30 desktop / 8–16 phone [S], radius 24–180px, alpha 0.05–0.22, rim/centre brightness 1.4–2×, 3 depth tiers only (size/alpha inverse: big = faint), drift loops 12–30s, parallax depth factor 6–24px, DPR cap 1.5 shader route, grain overlay kills banding; discs never over text at >0.15 alpha [S] |
| Colour | 3–6 ramp stops as tokens; screen/soft-light blend caustics, additive flame |
| Pause | IntersectionObserver off-screen + visibilitychange; static after 30s idle on mobile (optional) |
| Reduced motion | One composed frozen frame (t fixed at a good value), loop stopped, embers off |
| No WebGL | CSS gradient in same palette — never a blank/black section |

## Build recipe

Complete live-site hero — one shader, six variants switchable by
buttons (ship one variant; buttons are for choosing), headline in the
calm zone, scrim, DPR/fps caps, pause off-screen, frozen reduced-motion
frame, CSS gradient fallback. All six reuse the same chassis uniforms
(`uRes`/`uTime`/`uMode`/`uMouse`, plus `uDiscs` for the bokeh count),
grain, scrim and pause logic — the families are fragment functions, not
separate systems. Bokeh also has a DOM gradient route (family notes).

```html
<section class="amb">
  <canvas id="amb" aria-hidden="true"></canvas>
  <div class="amb-scrim"></div>
  <div class="amb-copy">
    <p class="amb-eyebrow">Stillwater Spa</p>
    <h1>Light, moving slowly.</h1>
    <p>An ambient shader backdrop — alive, but never the subject.</p>
    <nav class="amb-bar" aria-label="Backdrop variant">
      <button data-mode="0" aria-pressed="true">Caustics</button>
      <button data-mode="1" aria-pressed="false">Aurora</button>
      <button data-mode="2" aria-pressed="false">Flame</button>
      <button data-mode="3" aria-pressed="false">God rays</button>
      <button data-mode="4" aria-pressed="false">Marble</button>
      <button data-mode="5" aria-pressed="false">Bokeh</button>
    </nav>
  </div>
</section>
<style>
  .amb{position:relative;min-height:100svh;overflow:hidden;display:grid;place-items:center;
    background:linear-gradient(180deg,#062a33,#0a4a52 55%,#06222b);color:#eef7f5}
  #amb{position:absolute;inset:0;width:100%;height:100%;display:block}
  .amb-scrim{position:absolute;inset:0;pointer-events:none;
    background:radial-gradient(ellipse at center,transparent 30%,rgba(3,18,22,.55) 100%)}
  .amb-copy{position:relative;text-align:center;padding:2rem;max-width:44rem}
  .amb-eyebrow{font:600 .72rem ui-monospace,monospace;letter-spacing:.24em;
    text-transform:uppercase;color:#9fe8dd}
  .amb h1{font-size:clamp(2.6rem,7vw,5.2rem);line-height:1.02;margin:.6rem 0 1rem}
  .amb-bar{display:flex;flex-wrap:wrap;gap:.5rem;justify-content:center;margin-top:1.6rem}
  .amb-bar button{min-height:44px;padding:.55rem 1.1rem;border-radius:999px;cursor:pointer;
    background:rgba(3,18,22,.45);color:#eef7f5;border:1px solid rgba(159,232,221,.5);
    font:600 .8rem ui-monospace,monospace}
  .amb-bar button[aria-pressed="true"]{background:#9fe8dd;color:#06222b}
</style>
<script>
(function () {
  'use strict';
  var canvas = document.getElementById('amb');
  var gl = canvas.getContext('webgl', { antialias: false, depth: false, stencil: false });
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coarse = matchMedia('(pointer: coarse)').matches;
  if (!gl) return; /* CSS gradient fallback already painted */

  var VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var FRAG = [
    'precision highp float;',
    'uniform vec2 uRes; uniform float uTime; uniform float uMode; uniform vec2 uMouse; uniform float uDiscs;',
    'float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
    'vec2 hash2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}',
    'float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);',
    '  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}',
    'float fbm(vec2 p){float v=0.,a=.5;mat2 r=mat2(.8,.6,-.6,.8);',
    '  for(int i=0;i<5;i++){v+=a*noise(p);p=r*p*2.02;a*=.5;}return v;}',
    'float voroEdge(vec2 p,float t){vec2 ip=floor(p),fp=fract(p);float f1=8.,f2=8.;',
    '  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j));',
    '    vec2 o=hash2(ip+g);o=.5+.42*sin(t*.7+6.2831*o);',
    '    float d=length(g+o-fp);if(d<f1){f2=f1;f1=d;}else if(d<f2){f2=d;}}',
    '  return f2-f1;}',
    'vec3 caustics(vec2 uv,float t){',
    '  vec2 p=uv*vec2(uRes.x/uRes.y,1.);',
    '  p+=.35*vec2(fbm(p*1.4+t*.05),fbm(p*1.4+7.3-t*.04));',
    '  float e1=voroEdge(p*6.,t);',
    '  float e2=voroEdge(p*10.5+31.,t*1.15);',
    '  float line=pow(1.-min(e1,e2),9.);',
    '  vec3 base=mix(vec3(.012,.10,.13),vec3(.03,.29,.32),uv.y);',
    '  vec3 light=vec3(.62,.95,.90)*line*1.15;',
    '  return base+light*(0.55+0.45*uv.y);}',
    'vec3 aurora(vec2 uv,float t){',
    '  vec2 p=uv*vec2(uRes.x/uRes.y,1.)*2.2;',
    '  p+=(uv-uMouse)*exp(-length(uv-uMouse)*2.2)*.35;',
    '  float warp=fbm(p+vec2(t*.045,t*.02));',
    '  float curtain=fbm(p+2.6*warp+vec2(0.,-t*.03));',
    '  float band=smoothstep(.38,.72,curtain)*smoothstep(1.05,.45,uv.y);',
    '  vec3 col=mix(vec3(.008,.016,.045),vec3(.02,.10,.14),uv.y);',
    '  col+=vec3(.05,.85,.62)*band*.55;',
    '  col+=vec3(.45,.25,.95)*pow(band,2.6)*.8;',
    '  col+=vec3(.95,.45,.65)*pow(band,5.)*.35;',
    '  float stars=step(.9985,hash(floor(uv*vec2(320.,200.))))*smoothstep(.4,.9,uv.y);',
    '  return col+stars*.6;}',
    'vec3 flame(vec2 uv,float t){',
    '  vec2 p=vec2(uv.x*3.,uv.y*1.5);',
    '  float n=fbm(p+vec2(0.,-t*1.05)+1.8*fbm(p*1.6+vec2(0.,-t*.6)));',
    '  float shape=(1.-uv.y/.38)*.75+n*.55;',
    '  float body=smoothstep(.18,.75,shape)*smoothstep(.42,.05,uv.y);',
    '  vec3 ramp=mix(vec3(.25,.02,0.),vec3(.85,.25,.02),smoothstep(.1,.55,body));',
    '  ramp=mix(ramp,vec3(1.,.62,.12),smoothstep(.55,.85,body));',
    '  ramp=mix(ramp,vec3(1.,.92,.70),smoothstep(.85,1.,body));',
    '  vec3 col=mix(vec3(.03,.012,.008),vec3(.10,.03,.01),1.-uv.y);',
    '  float embers=step(.997,hash(floor(vec2(uv.x*160.,uv.y*90.-t*14.))))',
    '    *smoothstep(.5,.05,uv.y);',
    '  return col+ramp*body*1.2+vec3(1.,.6,.2)*embers;}',
    'vec3 godRays(vec2 uv,float t){',
    '  vec2 src=vec2(.5+(uMouse.x-.5)*.12,1.25);', /* source above frame; uMouse is low-passed in JS (0.045 lerp) */
    '  vec2 d=uv-src; d.x*=uRes.x/uRes.y;',
    '  float a=atan(d.x,-d.y); float r=length(d);',
    '  float N=22.;', /* ray count: 12 stage / 48 underwater-thin */
    '  float band=.55*(.5+.5*sin(a*N+t*.6))',
    '            +.30*(.5+.5*sin(a*N*.37-t*.4+1.7))',
    '            +.15*(.5+.5*sin(a*N*2.3+t*1.1+4.1));',
    '  float beams=pow(band,4.);', /* sharpening pow 3-6 carves dark gaps (synthesis exponent) */
    '  float cone=exp(-a*a/(2.*.8*.8));', /* Gaussian cone, spread 0.8 */
    '  float beam=beams*cone*exp(-r*.9)*1.0;', /* exp falloff, intensity 1.0 (cap 1.5) */
    '  float dust=step(.985,hash(floor(vec2(uv.x*220.,uv.y*140.+t*2.5))))*beam;',
    '  vec3 base=mix(vec3(.010,.012,.030),vec3(.05,.045,.06),uv.y);',
    '  vec3 warm=vec3(1.,.945,.757);', /* #fff1c1; stage #c7d2fe, teal #99f6e4 */
    '  return base+warm*(beam*1.15+exp(-r*3.)*.30+dust*2.);}', /* dust x beam: motes only inside light */
    'vec3 marble(vec2 uv,float t){',
    '  vec2 p=uv*vec2(uRes.x/uRes.y,1.)*3.;', /* base scale 2.5-4.0 */
    '  vec2 q=vec2(fbm(p),fbm(p+vec2(5.2,1.3)));',
    '  vec2 r=vec2(fbm(p+4.*q+vec2(1.7,9.2)+vec2(.050,.042)*t),',
    '              fbm(p+4.*q+vec2(8.3,2.8)+vec2(-.038,.050)*t));',
    '  float f=fbm(p+4.*r);', /* double domain warp, strength 4.0 */
    '  vec3 deep=vec3(.09,.045,.025),tanC=vec3(.55,.32,.16);', /* coffee-flow palette example */
    '  vec3 cream=vec3(.96,.87,.70),roast=vec3(.16,.07,.04);',
    '  vec3 col=mix(deep,tanC,clamp(f*f*2.2,0.,1.));',
    '  col=mix(col,cream,clamp(length(q)*.9,0.,1.)*smoothstep(.45,.85,f));', /* q-driven hue */
    '  col=mix(col,roast,clamp(r.x,0.,1.)*.35);', /* r-driven hue */
    '  col=mix(col,tanC,clamp(r.y,0.,1.)*.18);',
    '  return col;}',
    'vec3 bokeh(vec2 uv,float t){',
    '  vec3 col=mix(vec3(.010,.014,.030),vec3(.035,.030,.055),uv.y);', /* dark ground */
    '  float aspect=uRes.x/uRes.y;',
    '  for(int i=0;i<30;i++){',
    '    float fi=float(i); float on=step(fi,uDiscs-.5);', /* 14-30 desktop / 8-16 phone, set in JS; no break: WebGL1 loop rules */
    '    vec2 h=hash2(vec2(fi*1.37,fi*2.91));',
    '    float tier=mod(fi,3.);', /* 3 depth tiers only: 0 far, 2 near */
    '    float radius=mix(.035,.16,tier/2.)*(0.7+0.6*h.x);', /* near = larger */
    '    float alpha=mix(.20,.06,tier/2.);', /* size/alpha inverse: big = faint */
    '    vec2 c=h+vec2(sin(t*.07+fi*1.7),cos(t*.05+fi*2.3))*.03;', /* 12-30s-scale drift, no twinkle */
    '    c+=(uMouse-.5)*(.012+.02*tier);', /* parallax by tier, uMouse low-passed in JS */
    '    vec2 d=(uv-c)*vec2(aspect,1.08);', /* slight vertical elongation: droplet register [S] */
    '    float dist=length(d)/radius;',
    '    float disc=smoothstep(1.,.82,dist);', /* SDF circle, soft edge */
    '    float rim=smoothstep(.62,.93,dist)*smoothstep(1.,.93,dist);', /* edge brightening */
    '    vec3 tint=mix(vec3(.65,.80,1.),vec3(1.,.82,.58),step(.5,h.y));',
    '    col+=tint*(disc*.38+rim)*alpha*on;', /* rim brighter than centre: fog if uniform */
    '  }',
    '  return col;}', /* additive on dark ground; grain in main kills banding */
    'void main(){',
    '  vec2 uv=gl_FragCoord.xy/uRes;',
    '  vec3 col=uMode<.5?caustics(uv,uTime):(uMode<1.5?aurora(uv,uTime)',
    '    :(uMode<2.5?flame(uv,uTime):(uMode<3.5?godRays(uv,uTime)',
    '    :(uMode<4.5?marble(uv,uTime):bokeh(uv,uTime)))));',
    '  col+=(hash(gl_FragCoord.xy+fract(uTime)*371.)-.5)*.035;',
    '  gl_FragColor=vec4(col,1.);}'
  ].join('\n');

  function shader(type, src) {
    var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    return s;
  }
  var prog = gl.createProgram();
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog); gl.useProgram(prog);
  var buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  var uRes = gl.getUniformLocation(prog, 'uRes');
  var uTime = gl.getUniformLocation(prog, 'uTime');
  var uMode = gl.getUniformLocation(prog, 'uMode');
  var uMouse = gl.getUniformLocation(prog, 'uMouse');
  var uDiscs = gl.getUniformLocation(prog, 'uDiscs');
  var mode = 0, mouse = [0.5, 0.6], mouseT = [0.5, 0.6];

  function resize() {
    /* Marble is the heaviest family: render-scale lever is mandatory,
       0.5 on coarse pointers (other families keep the chassis 0.75). */
    var scale = (mode > 3.5 && coarse) ? 0.5 : 0.75;
    var dpr = Math.min(devicePixelRatio || 1, coarse ? 1.5 : 1.75) * scale;
    canvas.width = Math.max(2, canvas.clientWidth * dpr);
    canvas.height = Math.max(2, canvas.clientHeight * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
  }
  addEventListener('resize', resize); resize();

  if (!coarse) addEventListener('pointermove', function (e) {
    mouseT = [e.clientX / innerWidth, 1 - e.clientY / innerHeight];
  }, { passive: true });

  document.querySelectorAll('.amb-bar button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('.amb-bar button').forEach(function (b) {
        b.setAttribute('aria-pressed', String(b === btn));
      });
      mode = parseFloat(btn.dataset.mode);
      resize(); /* apply per-family render scale (marble lever) */
      if (reduced) draw(12); /* frozen frame per variant */
    });
  });

  var visible = true;
  new IntersectionObserver(function (es) { visible = es[0].isIntersecting; })
    .observe(canvas);

  function draw(t) {
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uTime, t);
    gl.uniform1f(uMode, mode);
    gl.uniform2f(uMouse, mouse[0], mouse[1]);
    gl.uniform1f(uDiscs, coarse ? 12 : 24); /* bokeh count: 8-16 phone / 14-30 desktop */
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  if (reduced) { draw(12); return; } /* one composed frame, no loop */

  var last = 0;
  (function frame(now) {
    requestAnimationFrame(frame);
    if (!visible || document.hidden) return;
    if (coarse && now - last < 33) return; /* 30fps mobile */
    last = now;
    mouse[0] += (mouseT[0] - mouse[0]) * 0.045;
    mouse[1] += (mouseT[1] - mouse[1]) * 0.045;
    draw(now / 1000);
  })(0);
})();
</script>
```

Variant notes: caustics single net reads as mosaic — always two nets
min-joined; light-on-wall beats underwater full-bleed. Aurora headline
sits in the dark lower zone; cursor warp fine-pointer only, low-passed.
Flame is bottom-anchored and height-capped; embers sparse, off under
reduced motion. Pointer rings on caustics (≤6 live) are garnish — off
on touch-scroll surfaces.

**God rays.** Raw `0.5+0.5*sin(a*N+t)` is soft curtain bands; the whole
trick is the sharpening — `pow(band, 3–6)` (synthesis exponent, the
reel's named move) carves the dark gaps that read as shafts. Exponent
is the register knob: 2 = hazy church, 4–6 = defined shafts, >8 =
laser stripes with aliasing shimmer (grain + capped DPR + lower render
scale tame it). Dust must be multiplied by beam brightness — motes
outside the light kill the volume illusion. Source sits above frame
(uv y ≈ 1.25) so beams fan downward; pointer sway of source x is
damped (the chassis low-passes `uMouse`), never 1:1. Composition rule
with a particle head (`scroll-driven-3d`): beams are the ambient
family rendered behind/around the head formation, source aligned
above the head like a halo crown, head drawn after so its silhouette
occludes; pointer/scroll sway shared and damped. One heavy-system
budget still applies — beams are cheap fill-rate, the head is the
spend. Award tier when the head must genuinely *cut* the beams:
volumetric scattering post-process (occluders + light rendered to a
target, 50–100-sample radial blur toward the screen-space light,
density/weight/decay/exposure, additive composite) — real occlusion
streaks, but 3 passes and tuning; half-res target on phone or fall
back to the analytic family. Do not build route B for a plain hero.

**Marble / domain warp.** Colour is not `f` through a ramp: expose the
intermediate `q` and `r` fields and mix palette stops by them, so
different fold regions take different hues (coffee example in code:
deep brown / tan / cream / roast; rebind to brand ramp generally).
Time enters as slow axis-asymmetric drift inside `r` so folds churn
in place instead of translating. Optional pointer term (synthesis):
local warp-strength boost / swirl around the cursor, low-passed,
fine-pointer only. Cost tier above aurora — the q, r and f stages are
each full fbm evaluations per fragment, so the levers are mandatory,
not optional: render scale (0.75 desktop / 0.5 phone, wired in the
recipe), octaves (5 desktop / 4 phone — drop the shared fbm loop when
shipping marble-only to phones), then warp levels (1 level on the low
tier = aurora cost, still reads as flow). Headline in a calm fold
zone + scrim, contrast checked at the brightest fold frame.

**Bokeh discs.** The craft is the rim: a uniform soft blob is fog, not
bokeh — rim/centre brightness 1.4–2×, size and alpha inversely related
(big = faint), 3 depth tiers only, slow 12–30s drift loops, no twinkle
strobe. Composition rule (foreground parallax): discs may sit above the
background and below the text — in the shader that is just draw order in
one canvas under the copy; as a DOM layer it goes between backdrop and
content, `pointer-events:none` — but never over text at >0.15 alpha [S],
and contrast is still checked at the brightest disc crossing. Droplet
register [S]: slight vertical elongation (1.08 in the recipe) plus a
specular dot offset top-left reads as water on glass vs plain bokeh.
Two build routes: (a) shader (recipe) — hash-placed discs, SDF circle
with smoothstep edge + rim term, depth-scaled radius/alpha, optional
highlight weighting, DPR cap 1.5, grain overlay to kill banding, pause
off-screen on the shared chassis; (b) DOM/CSS — 14–30 absolutely
positioned radial-gradient discs (8–16 phone), blur baked into gradient
stops, never `filter: blur()` on many large layers (the perf trap),
slow drift keyframes + pointer parallax by depth tier (near discs
larger, blurrier, move more; 6–24px depth factor):

```css
.disc{position:absolute;border-radius:50%;pointer-events:none;
  /* transparent centre -> rim ring -> soft falloff; no filter */
  background:radial-gradient(circle,
    rgba(170,205,255,.05) 0 58%, rgba(170,205,255,.16) 82%,
    rgba(170,205,255,.10) 93%, transparent 100%);
  mix-blend-mode:screen; /* additive/screen on dark ground */
  animation:discDrift 22s ease-in-out infinite alternate}
@keyframes discDrift{from{transform:translate3d(0,0,0)}
  to{transform:translate3d(18px,-26px,0)}} /* transform/opacity only */
@media (prefers-reduced-motion:reduce){.disc{animation:none}}
```

DOM route is preferred on phones (fewer, smaller discs, parallax off on
touch). No `backdrop-filter` in either route.

## Mobile / touch

DPR cap 1.5, resolutionScale 0.66–0.75, 30fps frame skip; caustics cell
scale <9 on older phones. God rays are cheap (one pass, fill-rate
only) — render scale 0.6–0.75, dust optional off. Marble phone tier is
mandatory, not a nicety: render scale 0.5, 4 octaves, 30fps cap.
Bokeh phone tier: 8–16 discs, smaller, parallax off (touch), DOM
gradient route preferred, DPR cap 1.5 on the shader route.
No cursor coupling on touch (god-ray source sway, marble pointer
swirl and bokeh parallax are fine-pointer only); tap rings only on pointerdown if they
cannot fight scroll. Pause on hidden tab; consider static after 30s
idle on mobile for thermals.

## Accessibility / reduced motion

Decorative: canvas `aria-hidden`, all content in DOM above, nothing
conveyed by the shader alone. Contrast verified against the brightest
animated frame plus scrim — not the average frame. Reduced motion:
one composed frozen frame at a chosen t, loop stopped, embers off;
god rays freeze as static shafts (no sway, no dust drift), marble
folds still read frozen, bokeh becomes static composed discs (no
drift/parallax). No WebGL: CSS gradient in the same palette.
Luminance change is slow (period ≥4s), far under flash thresholds.
God-ray contrast is checked at the brightest beam crossing the text —
scrim if the headline sits inside the cone.

## Performance

Cost is fragment ALU × pixels. Marble is now the heaviest family
(q + r + f stages of full fbm per fragment — a tier above aurora's
single warp); caustics next (2 nets × 9 cells, channel offsets if
added); aurora/flame fbm moderate; bokeh is a bounded disc loop
(≤30 iterations, cheap ALU, fill-rate on overlaps — cap count/DPR);
god rays cheapest (analytic sines,
fill-rate only — unless you take the volumetric route B, which is a
3-pass post-process and leaves ambient budget entirely). Budget
≤~120 ALU/pixel at DPR 1.5 for the moderate families; marble buys its
way in with render scale + octaves first. Drop octaves/cell scale
before DPR below 1.25. One ambient shader per page; never stack with
fluid-sim, liquid-metal or another heavy hero — the one sanctioned
pairing is god rays behind a `scroll-driven-3d` particle head, where
the beams are the cheap layer and the head is the single heavy spend.

## Do / Don't

- Do put the headline in the calm zone and scrim the rest.
- Do rebind ramp stops to brand tokens; keep grain on.
- Do freeze a *composed* frame for reduced motion, not t=0.
- Don't run it at full DPR/60fps on phones for a backdrop.
- Don't let flame exceed ~35% viewport height in ambient scope.
- Don't add pointer interaction that fights scroll.
- Do sharpen god-ray bands (pow 3–6); unsharpened sine is curtains.
- Don't run marble at full render scale / 5 octaves on phones.
- Don't colour marble from `f` alone — q/r drive the hue regions.
- Don't make bokeh discs uniform soft blobs — rim brighter than centre,
  big discs fainter, ≤0.15 alpha over text, no twinkle strobe.
- Don't `filter: blur()` a field of large DOM discs — gradient stops.

## Combination notes

Background layer — pairs with one hero effect only if that hero is
light (text reveal, magnetic button, micro layer); never with another
heavy WebGL subject. Router: cursor stirs it = `fluid-sim`; chrome
object = `liquid-metal`; border glow = `organic-shimmer`; pointer-lit
grid = `frosted-glass-glow`; light shafts from above = god-rays
family here (behind a `scroll-driven-3d` particle head if composed);
flowing marbled surface = marble family here; rim-bright disc field =
bokeh family here (foreground layer below text allowed); calm living
backdrop = this.

## What changed / spotted-source note

Spotted in AnimatedWebs free catalogue + SceneAI animated backgrounds
(pack #9); no prompts/code copied — shader above is original, family
parameters from opened Animorio/PRISMA references and snippet-level
canonical implementations. One skill, six variants: chassis, tokens
and fallbacks are shared, splitting would multiply them.

- Pack #11 verdict (Den Kravchu reel, effects 6 god rays + 9 domain
  warping): both are **variants of this skill, not new skills** — same
  chassis, same contract (one fullscreen fragment shader, DPR caps,
  grain, scrim, frozen frame, contrast at brightest frame). God rays
  added as the fourth family (sharpened-sine beams; exponent labelled
  synthesis, reel internals not claimed; Goodhandover parameters
  [opened], volumetric route [snippet]). Marble / domain-warp added
  as the fifth (double warp `fbm(p + 4r)`, q/r colouring, coffee
  palette; Quilez form [snippet], internals not claimed) — aurora
  already shipped single-level warp, so this is degree/register, not
  kind, with its cost tier above aurora stated. Honesty labels
  ([opened]/[snippet]/synthesis) preserved from research.
- Pack #12 verdict (Den Kravchu reel, bokeh droplet discs): **variant
  of this skill, not a new skill** — a sixth family (disc field) on the
  shared chassis (DPR caps, grain, scrim, frozen frame), plus the DOM
  radial-gradient route note and the foreground-parallax composition
  rule (discs above background, below text). Frosted-glass-glow is
  panel material and cursor-mist is spray particles, so neither absorbs
  it. Reel internals not claimed; disc parameters are synthesis [S],
  references [snippet] as labelled.
