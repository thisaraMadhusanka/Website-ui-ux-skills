---
name: raymarched-fractals
description: "Build an impossible-object hero by raymarching a mathematical solid in one fragment shader \u2014 Mandelbulb (power-8 distance estimator, orbit camera, breathing power) or gyroid lattice (triply-periodic sheet, tunnel flight or sphere-clipped) with orbit-trap colour, fresnel rim and fog instead of shadow marches. Render-scale and step tiers are mandatory (0.6 desktop, 0.45 phone, 64/48 steps); static composed frame under reduced motion. One heavy effect per page, hero-scoped, headline in DOM."
---

# Raymarched Fractals (Mandelbulb / Gyroid)

Each pixel casts a ray and sphere-traces a distance field — no mesh, no
model file, an object that could not be manufactured. Two families share
one marcher: **Mandelbulb**, White & Nylander's power-8 3D Mandelbrot,
an infinitely wrinkled cathedral you orbit; **gyroid**, the
triply-periodic minimal surface `sin x·cos y + sin y·cos z + sin z·cos x`,
an endless organic lattice you fly through. The craft detail AI usually
skips: **the budget ladder** — bounding-volume skip, step factor under
the distance estimate, pixel-footprint epsilon, 4-tap normals, fake
lighting, and render scale as the main lever. Fullscreen native-res
raymarching is the classic GPU melter; tiering is the skill.

## When to use

- Tech, AI, music, studio and research heroes wanting one impossible
  object as the brand image.
- Gyroid tunnel for journey/immersion sections; clipped gyroid sphere
  as a specimen object beside editorial copy.
- When a video loop would feel canned and a mesh would need an artist.

## When NOT to use

- Behind dense copy without a strong scrim — fine fractal detail crawls.
- As a second heavy WebGL hero beside fluid-sim / gpu-grass /
  reaction-diffusion. One heavy effect per page.
- Product accuracy work: the object is a formula, it will not match a SKU.
- Low-end-first audiences with no static fallback budget — ship the poster.

## Reference examples

Spotted in prompt-library free previews (AnimatedWebs set, pack #9);
mechanism rebuilt from canonical sources, no prompts/code copied.
All references snippet-level (search extracts), checked 2026-12-14.

- MasterAllArts — The Mandelbulb, DE formula + bounding sphere [snippet]
- MySimulator — 3D Fractals: Mandelbulb, Menger, SDF raymarching [snippet]
- Artificial Noodles — 64 steps × 8 iterations, power breathing [snippet]
- Environmental Wizard — 48 over-relaxed steps, pixel-footprint stop [snippet]
- Gyroid tunnel shader, 120 steps, step ×0.7, tube carve (glslop) [snippet]
- Gyroid SDF notes, √3 gradient bound, under-relax 0.7 [snippet]

## Design tokens

| Token | Mandelbulb | Gyroid |
|---|---|---|
| Steps | 64 default · 96–128 high · 40–48 phone | 70–120 tunnel · 52–80 clipped |
| Iterations | 8 (7 low, 10–15 deep zoom) | n/a (trig field) |
| Power / scale | n=8, breathe 7.2–7.8 | s=1–2.5 tunnel, 2.5–4 clipped; thickness 0.03–0.1 |
| Step factor | 0.85–0.95×DE | 0.7–0.85×field (loose gradient bound) |
| Epsilon | 0.0015 or pixel-footprint eps·t | 0.0015 |
| Bounding skip | sphere r≈1.25 | fog out 20–40 units |
| Render scale | 0.6–0.75 desktop · 0.4–0.5 phone | same |
| Camera | orbit r≈2.5–3, slow auto-rotate, drag inertia | dolly 0.2–0.5 u/s + bank |
| Lighting | fresnel + orbit-trap palette + glow; no shadow march | same + distance fog |

## Build recipe

Editorial hero: fixed shader canvas, serif headline + mono labels in DOM
over a scrim, family toggle (bulb/gyroid), drag to orbit the bulb.
Raw WebGL2 fullscreen triangle; uniforms carry tier values so the same
shader serves phone and desktop.

```html
<section class="hero">
  <canvas id="gl" aria-hidden="true"></canvas>
  <div class="scrim"></div>
  <div class="hero-copy">
    <p class="micro">Distance-estimated solid · one fragment shader</p>
    <h1>An object<br>that cannot<br>be made.</h1>
    <p class="lede">No mesh, no model file — a formula, sphere-traced
      per pixel. Drag to orbit; switch the field to fly the lattice.</p>
    <div class="controls" role="group" aria-label="Fractal family">
      <button id="btnBulb" aria-pressed="true">Mandelbulb</button>
      <button id="btnGyroid" aria-pressed="false">Gyroid</button>
    </div>
  </div>
</section>
<style>
  .hero{position:relative;min-height:100svh;background:#07090d;color:#f2ede4;overflow:hidden;
    font-family:Georgia,'Times New Roman',serif}
  #gl{position:absolute;inset:0;width:100%;height:100%;touch-action:pan-y;cursor:grab}
  .scrim{position:absolute;inset:0;background:linear-gradient(90deg,rgba(7,9,13,.82),rgba(7,9,13,.15) 60%,transparent)}
  .hero-copy{position:relative;z-index:1;padding:14svh 6vw;max-width:56rem;pointer-events:none}
  .micro{font:600 .72rem/1.4 ui-monospace,monospace;letter-spacing:.22em;text-transform:uppercase;color:#e0a458}
  h1{font-size:clamp(3rem,9vw,7.5rem);line-height:.98;font-weight:400;margin:.2em 0}
  .lede{font-size:1.15rem;color:#c9c2b4;max-width:32rem}
  .controls{display:flex;gap:.6rem;margin-top:2rem;pointer-events:auto}
  button{font:600 .8rem ui-monospace,monospace;letter-spacing:.08em;padding:.8rem 1.2rem;border-radius:999px;
    border:1px solid #4a4234;background:rgba(7,9,13,.5);color:#f2ede4;cursor:pointer}
  button[aria-pressed="true"]{background:#e0a458;color:#07090d;border-color:#e0a458}
</style>
<script>
const canvas = document.getElementById('gl');
const gl = canvas.getContext('webgl2', { antialias:false, alpha:false });
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone = Math.min(innerWidth, innerHeight) < 700;
let family = 0; // 0 bulb, 1 gyroid
let yaw = 0.6, pitch = 0.35, vYaw = 0.0006, dragging = false, lx = 0, ly = 0;

const VS = `#version 300 es
layout(location=0) in vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`;
const FS = `#version 300 es
precision highp float;
out vec4 frag;
uniform vec2 uRes; uniform float uTime; uniform int uFamily;
uniform vec2 uOrbit; uniform int uSteps; uniform int uIters;

float trap; // orbit trap, set by DE
float bulbDE(vec3 p, float power){
  vec3 z = p; float dr = 1.0, r = 0.0; trap = 1e9;
  for (int i=0;i<16;i++){
    if (i >= uIters) break;
    r = length(z);
    if (r > 2.0) break;
    trap = min(trap, r);
    float theta = acos(clamp(z.z/r,-1.,1.)) * power;
    float phi = atan(z.y, z.x) * power;
    dr = pow(r, power-1.0) * power * dr + 1.0;
    float zr = pow(r, power);
    z = zr * vec3(sin(theta)*cos(phi), sin(theta)*sin(phi), cos(theta)) + p;
  }
  return 0.5 * log(r) * r / dr;
}
float gyroidDE(vec3 p){
  float s = 1.6;
  vec3 q = p * s;
  float g = dot(sin(q), cos(q.zxy));
  float sheet = abs(g) / (s * 1.732) - 0.045;
  float tube = 0.55 - length(p.xy);          // carve camera path
  return max(sheet, tube);
}
float scene(vec3 p){
  if (uFamily == 0){
    float power = 7.5 + 0.3 * sin(uTime * 0.25); // breathing 7.2–7.8
    return bulbDE(p, power);
  }
  return gyroidDE(p);
}
vec3 normal(vec3 p){
  float e = 0.0012;
  vec2 k = vec2(1.,-1.);
  return normalize(k.xyy*scene(p+k.xyy*e) + k.yyx*scene(p+k.yyx*e) +
                   k.yxy*scene(p+k.yxy*e) + k.xxx*scene(p+k.xxx*e));
}
vec3 palette(float t){
  return 0.5 + 0.5*cos(6.2831*(t*vec3(1.0,0.85,0.6) + vec3(0.05,0.18,0.32)));
}
void main(){
  vec2 uv = (2.0*gl_FragCoord.xy - uRes) / uRes.y;
  vec3 ro, rd;
  if (uFamily == 0){
    float cy = cos(uOrbit.x), sy = sin(uOrbit.x), cp = cos(uOrbit.y), sp = sin(uOrbit.y);
    ro = 2.9 * vec3(cy*cp, sp, sy*cp);
    vec3 fw = normalize(-ro), rt = normalize(cross(fw, vec3(0,1,0))), up = cross(rt, fw);
    rd = normalize(uv.x*rt + uv.y*up + 1.6*fw);
  } else {
    ro = vec3(0.0, 0.0, uTime * 0.35);
    float bank = 0.15 * sin(uTime * 0.2);
    vec2 ruv = mat2(cos(bank),-sin(bank),sin(bank),cos(bank)) * uv;
    rd = normalize(vec3(ruv, 1.4));
  }
  vec3 col = vec3(0.027,0.035,0.051);
  float t = 0.0, glow = 0.0; bool hit = false;
  float stepF = uFamily == 0 ? 0.9 : 0.75;
  for (int i=0;i<160;i++){
    if (i >= uSteps) break;
    vec3 p = ro + rd * t;
    float d = scene(p);
    glow += 0.012 / (1.0 + 90.0*abs(d));
    if (d < 0.0015 * max(1.0, t*0.6)){ hit = true; break; }
    t += d * stepF;
    if (t > 40.0) break;
  }
  if (hit){
    vec3 p = ro + rd * t;
    vec3 n = normal(p);
    vec3 lig = normalize(vec3(0.6, 0.8, 0.4));
    float dif = clamp(dot(n, lig), 0.0, 1.0);
    float fre = pow(1.0 - clamp(dot(n, -rd), 0.0, 1.0), 3.0);
    float ct = uFamily == 0 ? clamp(trap*0.9, 0.0, 1.0)
                            : fract(p.z*0.08 + p.y*0.15);
    vec3 base = palette(ct);
    col = base * (0.18 + 0.85*dif) + fre * vec3(0.9,0.65,0.4) * 0.55;
    float fog = smoothstep(6.0, 34.0, t);
    col = mix(col, vec3(0.027,0.035,0.051), uFamily == 0 ? fog*0.4 : fog);
  }
  col += glow * vec3(0.55,0.38,0.22);
  col = pow(col, vec3(0.85));
  frag = vec4(col, 1.0);
}`;
function shader(type, src){
  const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
  return s;
}
const prog = gl.createProgram();
gl.attachShader(prog, shader(gl.VERTEX_SHADER, VS));
gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FS));
gl.linkProgram(prog); gl.useProgram(prog);
const buf = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, buf);
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
const U = n => gl.getUniformLocation(prog, n);
const scale = phone ? 0.45 : 0.65;
function resize(){
  canvas.width = Math.max(2, canvas.clientWidth * scale);
  canvas.height = Math.max(2, canvas.clientHeight * scale);
  gl.viewport(0, 0, canvas.width, canvas.height);
}
addEventListener('resize', resize); resize();
canvas.addEventListener('pointerdown', e=>{ dragging = true; lx = e.clientX; ly = e.clientY; });
addEventListener('pointerup', ()=> dragging = false);
addEventListener('pointermove', e=>{
  if (!dragging || family !== 0) return;
  yaw += (e.clientX-lx)*0.005; pitch = Math.max(-1.2, Math.min(1.2, pitch + (e.clientY-ly)*0.005));
  vYaw = (e.clientX-lx)*0.00012; lx = e.clientX; ly = e.clientY;
});
const t0 = performance.now(); let raf = 0;
function frame(){
  const time = RM ? 8.0 : (performance.now()-t0)/1000;
  if (!dragging && family === 0 && !RM){ yaw += vYaw; vYaw += (0.0006-vYaw)*0.02; }
  gl.uniform2f(U('uRes'), canvas.width, canvas.height);
  gl.uniform1f(U('uTime'), time);
  gl.uniform1i(U('uFamily'), family);
  gl.uniform2f(U('uOrbit'), yaw, pitch);
  gl.uniform1i(U('uSteps'), phone ? 48 : 72);
  gl.uniform1i(U('uIters'), phone ? 7 : 8);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  if (!RM) raf = requestAnimationFrame(frame);
}
function setFamily(f, btn){
  family = f;
  document.querySelectorAll('.controls button').forEach(b=>b.setAttribute('aria-pressed','false'));
  btn.setAttribute('aria-pressed','true');
  if (RM) frame();
}
document.getElementById('btnBulb').onclick = e=>setFamily(0, e.currentTarget);
document.getElementById('btnGyroid').onclick = e=>setFamily(1, e.currentTarget);
new IntersectionObserver(([e])=>{
  if (e.isIntersecting && !RM && !raf) raf = requestAnimationFrame(frame);
  if (!e.isIntersecting){ cancelAnimationFrame(raf); raf = 0; }
}).observe(canvas);
frame();
</script>
```

Adaptive tier: measure sustained frame time; above 24 ms drop render
scale one rung (0.75→0.6→0.5→0.4), then steps (96→64→48). Never raise
tiers mid-session — oscillation reads as flicker.

## Mobile / touch

- Render scale 0.4–0.5, steps 40–56, iterations 6–7, no shadow march.
- Drag orbits the bulb with inertia (`touch-action: pan-y` keeps page
  scroll); gyroid auto-dollies, touch steers slightly. Never hijack scroll.
- Pause off-screen and on hidden tab; thermal drop via adaptive tier.

## Accessibility / reduced motion

- Decorative canvas `aria-hidden`; headline/CTA in DOM over scrim.
- `prefers-reduced-motion`: one static composed frame, no orbit, no
  power breathing, no tunnel flight — camera travel is vestibular.
- Keep fine-detail contrast moderate behind text; coarse epsilon +
  thin gyroid sheets = crawling silhouettes.

## Performance

- Desktop high: scale 0.75–1.0, 96–128 steps, 8–10 iters, optional bloom.
- Laptop: scale 0.6, 64 steps, 8 iters, no bloom. Phone: 0.4–0.5,
  40–56 steps, 6–7 iters, poster fallback without WebGL2.
- 4-tap tetrahedron normals (every tap is a full DE evaluation);
  bounding-sphere skip before marching the bulb; fog caps gyroid cost.
- Hero-scoped, paused off-screen. One heavy effect per page.

## Do / Don't

- Do step under the estimate (0.85–0.95 bulb, 0.7–0.85 gyroid) —
  full steps tunnel through thin features and sparkle.
- Do colour from orbit traps / cosine palette; fake light with
  fresnel + glow instead of a shadow march.
- Do breathe power slowly (7.2–7.8) — re-growth is the living detail.
- Don't render native resolution fullscreen "for crispness"; organic
  fractals upscale invisibly at 0.6.
- Don't animate camera and power and palette all fast at once.
- Don't put body copy over the object without a scrim.

## Combination notes

Counts as the page's one heavy WebGL hero; pair with quiet DOM motion
(text-reveal, micro-interactions) only. Router: *2D blobs merge =
metaball-lava · points form objects = scroll-driven-3d · impossible 3D
solid from a formula = raymarched-fractals · solver fluid = fluid-sim.*
Audio-reactive can drive power breathing / dolly speed as its one visual.

## What changed / spotted-source note

Spotted in AnimatedWebs free previews (pack #9, 2026-12-14). No prompts
or code copied; DE/field parameters from canonical references above,
all snippet-level. Palette, editorial layout and toggle are synthesis
defaults — rebrand per project.
