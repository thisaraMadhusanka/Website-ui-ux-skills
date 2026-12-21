---
name: metaball-lava
description: "Build a metaball lava hero \u2014 a few large SDF blobs with polynomial smooth-min blending neck, merge and split like lava in a fullscreen fragment shader, with pointer repulsion and an optional rim glow. Use for ONE ambient hero or section backdrop. Hard limits \u2014 3\u20138 blobs, no volume conservation or obstacles (it is not a fluid solver), never reading text over moving lava without a scrim, and reduced motion gets one static composed frame with no loop."
---

# Metaball Lava

Blobs of "lava" drift, touch, grow a neck and merge, then pull apart again.
The craft detail is the **smooth-min field**: distance fields blended with a
polynomial smin produce the liquid neck that plain overlapping circles never
do. Edge, glow and gradient all come free from the same distance value.

One effect only. Combine with at most 3–4 others per page, one hero effect max.

## When to use

- Ambient hero or section backdrop for warm, organic, playful brands.
- A living background behind a short headline + CTA (with scrim).
- Loading/empty-state ambience where slow convection sets the mood.

## When NOT to use

- Anything needing real fluid behaviour — splashes, obstacles, volume
  conservation. That is `fluid-sim` (a solver); this is a distance field.
- Small DOM goo UI (speed-dial blobs) — that is `gooey-plus-reveal`.
- Reading content directly over the lava without a scrim or solid panel.
- More than one lava field per page.

## Reference examples

Honesty labels: opened = read in full; snippet = search extract only.
SmartDuke's internals are never claimed.

- Juris Savostijanovs SDF metaballs (opened): fullscreen fragment quad,
  `d = length(p − c) − r` per blob, polynomial smin, CPU forces (wander,
  centre pull, pointer repel with quadratic falloff, edge springs),
  viscosity 0.99 glide / 0.80 syrup, rim glow from `abs(d)` —
  https://juris-savos.me/blog/sdf-metaballs
- Animation handbook fluid/metaball (snippet): 5 blobs, melting k
  0.03/0.08/0.15 of stage height, radius 9/14/20% of stage height, no
  volume conservation —
  https://github.com/matinmonshizadeh/animation-handbook/blob/HEAD/animations/06-3d-advanced/fluid-simulation/README.md
- Lumitree metaballs (snippet): marching-squares contour route, 120×120
  sample grid vs per-pixel — https://lumitree.art/blog/metaballs
- GoodHandover raymarched metaballs (snippet): 3D chrome variant, 7 spheres,
  ≤ 64 steps, DPR cap 1.5 — https://goodhandover.co.uk/web-effects/raymarched-liquid-metaballs/

## Design tokens

| Token | Value |
|---|---|
| Blobs | 3–8 hero (5 canonical), fixed uniform array |
| Radius | 9–20% of stage height, varied per blob |
| smin k | 0.03 subtle neck – 0.15 thick lava neck (stage-height units) |
| Motion | sine convection, 2–6s period per blob; or CPU wander, viscosity 0.9–0.99 |
| Pointer | repel (or attract) with quadratic falloff |
| Edge | `smoothstep` AA band ~0.01; rim glow `exp(−abs(d))` optional |
| Render scale | 0.66–1×, DPR cap 1.5 |
| Palette | warm gradient by height/field; deep ground, lava supplies colour |

Route table: **2D SDF shader (default)** — crisp AA edge, glow free from `d`.
Marching-squares canvas — vector outline, CPU grid, use when an SVG path is
needed. SVG goo filter on DOM circles — cheap but blurry-edged; that is
`gooey-plus-reveal` territory, not this skill. Raymarched 3D chrome variant —
same smin idea in 3D, heavier; note `05-liquid-metal` neighbours it.

## Build recipe

Raw WebGL fullscreen quad. CPU updates 5 blob centres (sine convection +
pointer repulsion); the fragment shader folds them together with polynomial
smin and shades by field depth and height.

```html
<canvas id="lava" aria-hidden="true"></canvas>

<style>
  #lava { position: absolute; inset: 0; width: 100%; height: 100%;
    display: block; }
</style>

<script>
  const canvas = document.getElementById("lava");
  const gl = canvas.getContext("webgl", { antialias: false });
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const BLOBS = 5, K = 0.10; // smin blend, stage-height units

  const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`;
  const FRAG = `
    precision highp float;
    uniform vec2 uRes; uniform vec3 uBlobs[${BLOBS}]; uniform float uK;
    float smin(float a, float b, float k){
      float h = clamp(0.5 + 0.5*(b-a)/k, 0.0, 1.0);
      return mix(b, a, h) - k*h*(1.0-h);
    }
    void main(){
      vec2 uv = (gl_FragCoord.xy - 0.5*uRes) / uRes.y;
      float d = 1e3;
      for (int i = 0; i < ${BLOBS}; i++)
        d = smin(d, length(uv - uBlobs[i].xy) - uBlobs[i].z, uK);
      vec3 ground = vec3(0.05, 0.02, 0.08);
      vec3 deep   = vec3(0.55, 0.08, 0.02);
      vec3 hot    = vec3(1.00, 0.45, 0.10);
      float body = smoothstep(0.01, -0.01, d);
      float heat = clamp(-d * 6.0 + uv.y * 0.35 + 0.45, 0.0, 1.0);
      vec3 lava = mix(deep, hot, heat);
      float rim = exp(-abs(d) * 28.0) * 0.35;
      vec3 col = mix(ground, lava, body) + rim * hot;
      gl_FragColor = vec4(col, 1.0);
    }`;

  function shader(type, src) {
    const s = gl.createShader(type); gl.shaderSource(s, src);
    gl.compileShader(s); return s;
  }
  const prog = gl.createProgram();
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog); gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER,
    new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const uRes = gl.getUniformLocation(prog, "uRes");
  const uK = gl.getUniformLocation(prog, "uK");
  const uBlobs = gl.getUniformLocation(prog, "uBlobs");

  // Blob state in stage-height units, origin centre.
  const blobs = Array.from({ length: BLOBS }, (_, i) => ({
    bx: -0.55 + i * 0.28, by: (i % 2 ? 0.16 : -0.14),
    r: 0.10 + (i % 3) * 0.035, ph: i * 1.7, sp: 0.25 + i * 0.06,
    x: 0, y: 0, vx: 0, vy: 0
  }));
  const pointer = { x: 9, y: 9 };
  addEventListener("pointermove", e => {
    const r = canvas.getBoundingClientRect();
    pointer.x = (e.clientX - r.left - r.width / 2) / r.height;
    pointer.y = -(e.clientY - r.top - r.height / 2) / r.height;
  }, { passive: true });

  function resize() {
    const scale = Math.min(devicePixelRatio || 1, 1.5) * 0.85;
    canvas.width = canvas.clientWidth * scale;
    canvas.height = canvas.clientHeight * scale;
    gl.viewport(0, 0, canvas.width, canvas.height);
  }

  function draw(t) {
    const data = new Float32Array(BLOBS * 3);
    blobs.forEach((b, i) => {
      const tx = b.bx + Math.sin(t * b.sp + b.ph) * 0.16;
      const ty = b.by + Math.sin(t * b.sp * 1.35 + b.ph * 2.0) * 0.20;
      // Pointer repulsion, quadratic falloff, viscosity glide.
      const dx = b.x - pointer.x, dy = b.y - pointer.y;
      const d2 = dx * dx + dy * dy, f = 0.012 / (d2 + 0.04);
      b.vx = (b.vx + (tx - b.x) * 0.012 + dx * f) * 0.94;
      b.vy = (b.vy + (ty - b.y) * 0.012 + dy * f) * 0.94;
      b.x += b.vx; b.y += b.vy;
      data.set([b.x, b.y, b.r], i * 3);
    });
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uK, K);
    gl.uniform3fv(uBlobs, data);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  let running = false, raf = 0;
  function frame(now) { draw(now / 1000);
    if (running) raf = requestAnimationFrame(frame); }
  function start() { if (!running && !reduced) {
    running = true; raf = requestAnimationFrame(frame); } }
  function stop() { running = false; cancelAnimationFrame(raf); }

  resize();
  blobs.forEach(b => { b.x = b.bx; b.y = b.by; });
  if (reduced) draw(2.5); else start(); // one composed static frame
  new IntersectionObserver(([e]) => e.isIntersecting ? start() : stop())
    .observe(canvas);
  document.addEventListener("visibilitychange", () =>
    document.hidden ? stop() : start());
  let rt; addEventListener("resize", () => { clearTimeout(rt);
    rt = setTimeout(() => { resize(); if (reduced) draw(2.5); }, 150); });
</script>
```

Tuning: raise `K` toward 0.15 for thick syrupy necks, drop to 0.03 for
near-touching separate blobs. Viscosity 0.94 in the recipe is the glide
middle; 0.80 is syrup, 0.99 is ice-rink.

## Mobile / touch replacement

Touch drag pushes the field via the same pointer repulsion; never block
scroll (passive listener, canvas behind content). On phones drop to 3–4
blobs and render scale 0.66. The backdrop must never be the only thing
separating text from the ground — keep the scrim.

## Accessibility

- Canvas `aria-hidden`, decorative only.
- `prefers-reduced-motion`: one static composed frame, no loop, no pointer
  response.
- Text over lava needs a scrim/solid panel and contrast checked against the
  hottest blob colour, not the ground.

## Performance

- Cost = pixels × blobs; 5 blobs at 0.85 render scale is cheap, but cap DPR
  at 1.5 and pause offscreen/on blur (recipe does both).
- Counts as the heavy/ambient hero; no second WebGL hero on the page.

## Do / Don't

- Do vary radius and period per blob; identical blobs read as a screensaver.
- Do keep motion slow — convection, not bouncing balls.
- Don't promise fluid behaviour; don't add obstacles or splashes.
- Don't run it behind forms, pricing or long reading copy.

## Combination notes

Ambient hero layer; pair with strong type and one CTA. Router: solver bends
media = `fluid-sim`; DOM goo UI = `gooey-plus-reveal`; SDF blob field = this
skill; raymarched chrome = liquid-metal family.

## What changed from the reel's description

The reel (SmartDuke, pack #8) shows metaball lava inside a "300 components /
Fable 5.2" pitch — marketing, never fact here; SmartDuke's internals are not
claimed. Parameters are from the opened SDF reference and snippet-labelled
equivalents; palette and convection tuning in the recipe are synthesis.
