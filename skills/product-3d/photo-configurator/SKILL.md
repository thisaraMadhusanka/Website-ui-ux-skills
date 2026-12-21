---
name: photo-configurator
description: "Configure a product from flat photos with no 3D model \u2014 a transparent product photo plus normal/depth map on a dense plane, vertices displaced along the camera ray so the rest pose is unchanged and parallax appears only when the camera moves; wrapped key light, strip light, rim light from the alpha edge and highlight rolloff in one shader; finishes repainted via a hue/saturation soft mask in photo colour space with shade=maxChannel^1.25, white highlights preserved, panel/trim masks for light-coloured subjects, finish amount gliding between colours; lighting looks stored as one lerped value-object; focus blend from line-up to configurator with DOM buttons projected onto items; portrait fit by iterative camera step-back. Use when only studio photos exist (vehicles, bottles, shoes, bags) and the client wants colour/finish configuration, studio lighting looks and a line-up-to-configurator journey. Limits - one hero angle per photo, no true orbit, repaint only within masked panels, flat photo fallback always shippable."
---

# Photo Configurator (No 3D Model)

A configurator without a model. The input is what every product team already has: a clean transparent-background studio photo, plus a normal map and a depth map derived from it (generated offline, or painted once and reused across colourways). The photo is textured onto a dense plane; in the vertex shader each vertex is pushed along the camera ray by its depth value, so from the rest camera the image is pixel-identical to the photograph, and only when the camera drifts, tilts or dollies does the surface gain parallax — panels slide over wheels, a shoulder of the bottle occludes its far edge. A fragment shader relights the surface (wrapped key, strip highlight, alpha-edge rim, soft highlight rolloff) and repaints masked panels into new finishes while preserving the photograph's own shading and white highlights.

It pairs with `fixed-webgl-dom-sync`: that skill moves the object through the page; this skill is what the object is made of. A line-up of variants becomes one focused configurator through a single focus blend, and lighting "looks" (studio, dusk, showroom) are one value-object lerped as a whole, never a pile of independent tweens.

## When to use

- Only photography exists — no CAD, no GLB, no budget to model — but the brief asks for colour/finish configuration and studio lighting.
- One hero angle sells the product (side profile, three-quarter, front) and small camera moves (±6–10°) are enough life; nobody needs a full orbit.
- A line-up of 3–6 variants must become a single configurator in place, with the chosen item centring and siblings leaving, no page change.
- Finish changes must look photographic: shading, reflections and highlights from the original shoot preserved, only the hue family replaced.

## When NOT to use

- True orbit, exploded views, openable doors/lids, interior views. A displaced plane has one silhouette; asking it to rotate past ~12° exposes the trick.
- Matte, flat or heavily patterned products where repaint masks cannot separate "panel" from "trim" — the mask *is* the feature; without it, ship swatches over still photos instead.
- Products photographed on busy backgrounds with no clean alpha. Edge quality drives the rim light and the silhouette; a fringed cut-out fails everywhere.
- When a real model already exists. Use it; this skill is the no-model route, not a cheaper substitute for geometry you already own.
- Colour-critical approval (paint matching, print proofing). Repaint is a photographic approximation in photo colour space, not a colourimetric proof.

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Inputs per product | Transparent photo **2048px** long edge (phone 1024), normal map, depth map, same dimensions | Depth: near = bright. Generate offline once; reuse across finishes. |
| Plane density | **220 × 140** segments desktop, **140 × 90** phone | Enough vertices for smooth displacement; more only costs vertex shading. |
| Displacement | Along **camera ray**, depth × **0.35** world units max | Rest pose unchanged by construction — displacement is invisible head-on. |
| Camera travel | Yaw **±8°**, pitch **±4°**, dolly **±6%** | Beyond this the single silhouette tears; clamp, don't hope. |
| Key light | Wrapped diffuse, wrap **0.45**, direction from look object | Wrap keeps shadow terminators soft like a big softbox. |
| Strip light | Specular band from normal·half-vector, power **60**, width via look | The long studio highlight down a panel; sells "photographed", not "rendered". |
| Rim light | From **alpha edge**: `1 - alpha` neighbourhood / fresnel approx, strength **0.35–0.8** by look | Separates dark product from dark background without a backdrop glow. |
| Highlight rolloff | Soft knee above **0.82** luminance (`x - (x-0.82)^2 * k`) | Prevents relit whites clipping to flat paper-white. |
| Repaint mask | Hue window **±28°**, saturation floor **0.18**, soft edges (smoothstep over **0.12**) | In photo (sRGB) colour space — matching what the eye sees in the still. |
| Shade preservation | `shade = pow(maxChannel, 1.25)` multiplies target finish colour | The photo's own light/shadow modelling carries the new colour. |
| White preservation | Pixels with saturation **< 0.08** and value **> 0.85** keep original colour, blended by mask | Specular highlights stay white in every finish. Non-negotiable. |
| Light subjects | Explicit **panel mask + trim mask** textures replace hue mask | White/silver products have no hue to key on; mask by region instead. |
| Finish glide | `finishAmount` 0→1 over **0.6s** `power2.inOut`; colour lerps, mask constant | Never crossfade two photos — glide the repaint amount in-shader. |
| Lighting look | One object: `{keyDir, keyColor, keyInt, fill, bounce, rim, room, floor, shadow, numeral}` | Lerped value-by-value over **0.9s**; a look change is one tween of one object. |
| Focus blend | `focus` 0→1 over **1.0s** `expo.inOut` | Drives camera pose, item centring, sibling exit, UI swap — one number. |
| Projected buttons | DOM buttons positioned by projecting item anchors, active while **focus < 0.5** | Real buttons (focusable, labelled) that track 3D items in the line-up. |
| Portrait fit | Step camera back **3%** per iteration, **≤40** iterations, until subject tops + labels fit free space | Iterative fit beats a formula when labels and safe areas vary. |
| Fallback | The original photo, finish shown as swatch + name | Configurator is enhancement; the product page works without it. |

## Build recipe

Three.js module + GSAP classic scripts, same loading contract as `fixed-webgl-dom-sync` (one canvas, one ticker — this recipe shows the material and configurator logic that plugs into it).

```html
<section class="configurator" aria-label="Product configurator">
  <div class="stage" id="stage"><!-- canvas from fixed-webgl-dom-sync --></div>
  <div class="lineup-ui" id="lineupUI"><!-- projected buttons injected --></div>
  <form class="panel" id="configPanel" hidden>
    <fieldset><legend>Finish</legend>
      <button type="button" data-finish="crimson">Crimson</button>
      <button type="button" data-finish="cobalt">Cobalt</button>
      <button type="button" data-finish="original">Original</button>
    </fieldset>
    <fieldset><legend>Lighting</legend>
      <button type="button" data-look="studio">Studio</button>
      <button type="button" data-look="dusk">Dusk</button>
    </fieldset>
    <button type="button" id="backToLineup">All variants</button>
  </form>
</section>
```

```css
.configurator { position: relative; min-height: 100svh; }
.stage { position: absolute; inset: 0; }
.lineup-ui { position: absolute; inset: 0; pointer-events: none; }
.lineup-ui button { position: absolute; transform: translate(-50%, -50%);
  pointer-events: auto; min-width: 44px; min-height: 44px; }
.panel { position: absolute; right: 24px; bottom: 24px; z-index: 3; }
@media (max-width: 767px) {
  .panel { left: 16px; right: 16px; bottom: 16px; } /* thumb zone */
}
```

```js
// PHOTO CONFIGURATOR — displaced photo plane, relight + repaint shader,
// focus blend, lerped lighting looks. Plugs into fixed-webgl-dom-sync.
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const LOOKS = {
  studio: { keyDir: [-0.5, 0.8, 0.6], keyColor: [1, 0.98, 0.94], keyInt: 1.15,
            fill: 0.35, bounce: 0.18, rim: 0.45, room: [0.92, 0.93, 0.95],
            floor: 0.85, shadow: 0.35, numeral: 1.0 },
  dusk:   { keyDir: [0.8, 0.25, 0.4], keyColor: [1, 0.62, 0.38], keyInt: 1.3,
            fill: 0.12, bounce: 0.08, rim: 0.8, room: [0.16, 0.15, 0.22],
            floor: 0.3, shadow: 0.6, numeral: 0.55 }
};
const FINISHES = {
  original: null, // null = skip mask entirely, show the photo as shot
  crimson: [0.62, 0.05, 0.09],
  cobalt:  [0.05, 0.16, 0.62]
};

function makePhotoMaterial(THREE, tex) {
  return new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      uPhoto: { value: tex.photo }, uNormal: { value: tex.normal },
      uDepth: { value: tex.depth }, uMask: { value: tex.mask || null },
      uUseMaskTex: { value: tex.mask ? 1 : 0 },
      uCamPos: { value: new THREE.Vector3() },
      uDepthScale: { value: 0.35 },
      uFinish: { value: new THREE.Color(1, 1, 1) },
      uFinishAmt: { value: 0 },
      uHueCentre: { value: 0.58 },      // source finish hue, 0..1
      // Flattened lighting-look uniforms, written by applyLook() per frame:
      uKeyDir: { value: LOOKS.studio.keyDir },
      uKeyColor: { value: LOOKS.studio.keyColor },
      uRoom: { value: LOOKS.studio.room },
      uKeyInt: { value: LOOKS.studio.keyInt },
      uFill: { value: LOOKS.studio.fill },
      uBounce: { value: LOOKS.studio.bounce },
      uRim: { value: LOOKS.studio.rim }
    },
    vertexShader: `
      uniform sampler2D uDepth;
      uniform vec3 uCamPos;
      uniform float uDepthScale;
      varying vec2 vUv;
      varying vec3 vWorld;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        float d = texture2D(uDepth, uv).r;         // near = bright
        vec3 ray = normalize(wp.xyz - uCamPos);    // camera ray
        wp.xyz += ray * (d - 0.5) * uDepthScale;   // rest pose unchanged
        vWorld = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: `
      precision highp float;
      uniform sampler2D uPhoto, uNormal, uMask;
      uniform float uUseMaskTex, uFinishAmt, uHueCentre;
      uniform vec3 uFinish, uCamPos;
      varying vec2 vUv;
      varying vec3 vWorld;
      // Lighting look, flattened by JS each frame into these uniforms:
      uniform vec3 uKeyDir, uKeyColor, uRoom;
      uniform float uKeyInt, uFill, uBounce, uRim;
      vec3 rgb2hsv(vec3 c) {
        vec4 K = vec4(0.0, -1.0/3.0, 2.0/3.0, -1.0);
        vec4 p = mix(vec4(c.bg, K.wz), vec4(c.gb, K.xy), step(c.b, c.g));
        vec4 q = mix(vec4(p.xyw, c.r), vec4(c.r, p.yzx), step(p.x, c.r));
        float d = q.x - min(q.w, q.y);
        return vec3(abs(q.z + (q.w - q.y) / (6.0*d + 1e-5)),
                    d / (q.x + 1e-5), q.x);
      }
      void main() {
        vec4 photo = texture2D(uPhoto, vUv);
        if (photo.a < 0.01) discard;
        vec3 n = normalize(texture2D(uNormal, vUv).rgb * 2.0 - 1.0);
        vec3 viewDir = normalize(uCamPos - vWorld);
        vec3 keyDir = normalize(uKeyDir);

        // --- Repaint: soft hue/sat mask, or panel mask for light subjects
        vec3 hsv = rgb2hsv(photo.rgb);
        float hueDist = abs(hsv.x - uHueCentre);
        hueDist = min(hueDist, 1.0 - hueDist);
        float mask = (1.0 - smoothstep(0.05, 0.17, hueDist))
                   * smoothstep(0.10, 0.30, hsv.y);       // saturation floor
        if (uUseMaskTex > 0.5) mask = texture2D(uMask, vUv).r;
        float shade = pow(max(max(photo.r, photo.g), photo.b), 1.25);
        vec3 repainted = uFinish * shade;
        float whiteKeep = (1.0 - smoothstep(0.04, 0.10, hsv.y))
                        * smoothstep(0.80, 0.92, hsv.z);  // keep highlights
        vec3 base = mix(photo.rgb, repainted,
                        mask * uFinishAmt * (1.0 - whiteKeep));

        // --- Relight: wrapped key + fill/bounce + strip + alpha-edge rim
        float wrap = 0.45;
        float diff = clamp((dot(n, keyDir) + wrap) / (1.0 + wrap), 0.0, 1.0);
        vec3 halfV = normalize(keyDir + viewDir);
        float strip = pow(max(dot(n, halfV), 0.0), 60.0);
        float edge = 1.0 - photo.a;                        // alpha-edge rim
        float fres = pow(1.0 - max(dot(n, viewDir), 0.0), 3.0);
        vec3 col = base * (uRoom * uFill + uKeyColor * diff * uKeyInt
                         + uBounce * max(n.y, 0.0));
        col += uKeyColor * strip * 0.55;
        col += uKeyColor * max(edge, fres) * uRim * 0.6;

        // --- Highlight rolloff: soft knee, never clip to paper-white
        float lum = max(max(col.r, col.g), col.b);
        if (lum > 0.82) col *= (0.82 + (lum - 0.82) * 0.45) / lum;
        gl_FragColor = vec4(col, photo.a);
      }`
  });
}

// Lighting looks: ONE object, lerped value-by-value. No per-light tweens.
function lerpLook(from, to, t, out) {
  for (const k in to) {
    const a = from[k], b = to[k];
    out[k] = Array.isArray(b)
      ? b.map((v, i) => a[i] + (v - a[i]) * t)
      : a + (b - a) * t;
  }
  return out;
}
function applyLook(mat, look) {
  const u = mat.uniforms;
  u.uKeyDir.value = look.keyDir; u.uKeyColor.value = look.keyColor;
  u.uRoom.value = look.room; u.uKeyInt.value = look.keyInt;
  u.uFill.value = look.fill; u.uBounce.value = look.bounce;
  u.uRim.value = look.rim;
  // floor / shadow / numeral drive DOM/CSS vars + floor mesh in project code
  document.documentElement.style.setProperty('--room-floor', look.floor);
}

// Focus blend: line-up (0) -> configurator (1). One number drives camera,
// item centring, sibling exit and which UI is live.
function setFocus(state, items, camera, target) {
  const from = state.focus;
  gsap.to(state, {
    focus: target, duration: reduced ? 0 : 1.0, ease: 'expo.inOut',
    onUpdate: () => {
      const f = state.focus, e = f * f * (3 - 2 * f);
      camera.position.lerpVectors(state.camLineup, state.camFocus, e);
      camera.lookAt(state.lookTarget);
      items.forEach((it) => {
        const chosen = it.id === state.chosenId;
        it.group.position.x = it.lineupX * (chosen ? 1 - e : 1 + e * 1.6);
        it.group.position.y = chosen ? 0 : -e * 1.8;      // siblings drop
        it.group.visible = chosen || f < 0.98;
      });
      document.getElementById('configPanel').hidden = f < 0.5;
      document.getElementById('lineupUI').style.visibility =
        f < 0.5 ? 'visible' : 'hidden';
    }
  });
  return from;
}

// Projected DOM buttons: real buttons tracking line-up items while focus<0.5.
function projectButtons(items, camera, uiRoot, onPick) {
  items.forEach((it) => {
    if (!it.button) {
      it.button = document.createElement('button');
      it.button.type = 'button';
      it.button.textContent = it.label;
      it.button.setAttribute('aria-label', 'Configure ' + it.label);
      it.button.addEventListener('click', () => onPick(it.id));
      uiRoot.appendChild(it.button);
    }
    const v = it.anchor.clone().project(camera); // THREE.Vector3 in project
    it.button.style.left = ((v.x * 0.5 + 0.5) * innerWidth) + 'px';
    it.button.style.top = ((-v.y * 0.5 + 0.5) * innerHeight) + 'px';
  });
}

// Portrait fit: step back 3% at a time (max 40) until subject tops and
// their labels project inside the free rect. project() is supplied by the
// caller (THREE projection); free = {top, bottom, left, right} in NDC.
function fitPortrait(camera, points, project, free) {
  for (let i = 0; i < 40; i++) {
    const fits = points.every((p) => {
      const v = project(p, camera);
      return v.y < free.top && v.y > free.bottom &&
             v.x > free.left && v.x < free.right;
    });
    if (fits) break;
    camera.position.multiplyScalar(1.03); // 3% step-back, re-project
    camera.updateMatrixWorld();
  }
  return camera.position.length();
}

// Finish + look wiring (glide, never crossfade; original skips the mask).
function wirePanel(materials, state) {
  document.querySelectorAll('[data-finish]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const rgb = FINISHES[btn.dataset.finish];
      materials.forEach((mat) => {
        if (rgb) mat.uniforms.uFinish.value.setRGB(rgb[0], rgb[1], rgb[2]);
        gsap.to(mat.uniforms.uFinishAmt, {
          value: rgb ? 1 : 0, duration: reduced ? 0 : 0.6,
          ease: 'power2.inOut'
        });
      });
    });
  });
  document.querySelectorAll('[data-look]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const from = JSON.parse(JSON.stringify(state.look));
      const to = LOOKS[btn.dataset.look];
      const proxy = { t: 0 };
      gsap.to(proxy, { t: 1, duration: reduced ? 0 : 0.9, ease: 'power2.inOut',
        onUpdate: () => {
          lerpLook(from, to, proxy.t, state.look);
          materials.forEach((m) => applyLook(m, state.look));
        } });
    });
  });
}
```

Notes on the recipe:

- **Uniform flattening:** the shader reads flattened `uKeyDir/uKeyInt/…` uniforms written by `applyLook` from the single look object — one source object, many uniforms. Generate them from the look keys if you add fields.
- **Depth direction:** displacement is `(depth − 0.5)` along the ray, so mid-depth pixels do not move at all and the silhouette (alpha edge, depth extremes) moves least where tearing would show. If edges swim, compress depth toward 0.5 near alpha boundaries when generating the map.
- **Original finish skips the mask:** `uFinishAmt → 0` returns the exact photograph. Never repaint "original" through the mask — it will not match the stills elsewhere on the page.
- **Light subjects:** white/silver/pastel products get a painted panel mask (panels = 1, trim/glass/tyres = 0, feathered 2–4px) and a trim mask if trim also recolours. Hue keying on near-white is noise; do not tune around it.

## Mobile / touch replacement

- Phone tier: 1024px photo/maps, 140×90 plane, DPR ≤1.5 (inherited from `fixed-webgl-dom-sync`). Depth/normal maps compress well; the photo is the payload — serve WebP/AVIF with alpha where supported.
- Line-up becomes a swipeable row; projected buttons remain real 44px-minimum tap targets. Camera drift follows device tilt only if permission is granted — default is slow idle drift ±3°, never required for function.
- Portrait fit runs on every resize/orientation change (≤40 projections is trivial); the panel docks to the bottom thumb zone and the free rect for fitting excludes it.
- Finish/look controls are buttons, not hover swatches. Every state reachable by hover on desktop is one tap on phone.

## Accessibility

- `prefers-reduced-motion` mandatory: focus blend and finish/look glides become instant state changes (duration 0), camera drift stops, displacement still applies (it is positional, not animated) but the camera does not move on its own. Configuration itself is never removed — only its animation.
- The canvas is decorative (`aria-hidden`); variant, finish and lighting are real buttons with visible labels, and the current selection is announced via `aria-pressed` / a polite live region ("Finish: Crimson, Lighting: Dusk").
- Projected line-up buttons are in DOM tab order matching visual order, with focus outlines that survive projection (outline on the button, not the 3D item). When focus ≥ 0.5 they are hidden *and* removed from tab order.
- Colour is never the only signal: finish buttons carry names, and the summary (price, chosen finish) is text. Contrast of panel text is checked against every lighting look's room colour, including dusk.

## Performance

- One draw call per item, one shader program shared across items (uniforms differ). Pre-compile it behind the preloader per `fixed-webgl-dom-sync`; texture uploads (photo, normal, depth, mask) spread one per frame.
- Fragment cost is the budget: normal fetch, HSV conversion, a few `pow`s. At DPR ≤1.5 on phone this is fine; do not add bloom, SSAO or a second pass to "improve" it — the strip/rim/rolloff terms already fake the studio.
- Siblings at focus = 1 are `visible=false`, not merely off-screen; the configurator renders one plane, not six.
- Generate maps offline. Runtime depth estimation is a multi-megabyte model download to save a one-time asset step — never ship it to visitors.

## Do / Don't

- ✅ Do displace along the camera ray so the rest pose is the photograph.
- ✅ Do preserve shading (`maxChannel^1.25`) and white highlights in repaint.
- ✅ Do store each lighting look as one object and lerp it whole.
- ✅ Do drive line-up→configurator with one focus number; project real DOM buttons onto items while focus < 0.5.
- ✅ Do fit portrait by iterating the camera back until tops + labels fit.
- ❌ Don't rotate the plane like a model or promise orbit — ±8° yaw is the honest envelope.
- ❌ Don't crossfade finish photos; glide the repaint amount in-shader.
- ❌ Don't hue-key white/silver products; paint panel/trim masks.
- ❌ Don't tween lights independently; looks drift apart and never match the approved stills.
- ❌ Don't let the configurator be the only place finish/price exist.

## Combination notes

- **Spine:** `fixed-webgl-dom-sync` (canvas, clock, hand-off, warm-up) and the `3d-product-site-playbook` router that decides this is the right build.
- **Picking in:** `radial-product-table` can feed the line-up; its tray summary and this configurator's finish/look state merge into one order object before checkout.
- **Identity:** `design-md` holds look definitions and finish palette as tokens; `color-palette-system` derives finish families and room colours that survive relighting; `font-pairing-system` sets panel/numeral type (the look's `numeral` value dims big background numerals per look).
- **Micro layer:** `micro-interactions` for swatch press states, panel entry and button projection easing — DOM side only.
- **Kin:** `exploded-view-scroll` (same photo-plane trick, parts separated), `gallery-corridor-walk` (photo planes as exhibits), `seat-picker-3d` (focus-blend pattern reused), `scroll-menu-book`, `cursor-mist-reveal`, `velocity-jelly-ribbon` as page companions. Clashes with a second heavy WebGL system; this *is* the heavy system.

## Source note

Mechanisms inspired by the public showcase/playbook repositories of @genz.webdeveloper (source private; screenshots and design notes only). This skill is an original implementation written from the extracted mechanisms — no prompt or pseudocode text is reproduced, and all product language is generic.
