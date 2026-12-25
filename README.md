# webdesign-ui-ux-skill

[![npm](https://img.shields.io/npm/v/webdesign-ui-ux-skill)](https://www.npmjs.com/package/webdesign-ui-ux-skill) ![license](https://img.shields.io/badge/license-MIT-blue) ![skills](https://img.shields.io/badge/skills-143-brightgreen)

**143 web design, UI and UX skills for AI coding agents** — Claude Code, Cursor and Codex. Every skill is a standalone `SKILL.md` with researched design tokens, a complete working recipe, mobile/touch replacement, accessibility (`prefers-reduced-motion`) behaviour and performance budgets. Install once, then type `/` in your agent and pick a skill.

## Install

```bash
# Install all 143 skills into your project (.claude/skills)
npx webdesign-ui-ux-skill

# Other agents
npx webdesign-ui-ux-skill --target cursor   # .cursor/skills
npx webdesign-ui-ux-skill --target codex    # .agents/skills
npx webdesign-ui-ux-skill --target all

# Just one category or one skill
npx webdesign-ui-ux-skill --category identity
npx webdesign-ui-ux-skill --skill color-palette-system

# Global (all your projects)
npx webdesign-ui-ux-skill --global

# Or install globally with npm
npm install -g webdesign-ui-ux-skill && webdesign-ui-ux-skill

# Or clone
git clone https://github.com/thisaraMadhusanka/Website-ui-ux-skills.git
cd webdesign-ui-ux-skill && node cli.js --list
```

## Usage

After installing, type `/` in Claude Code — every skill appears by name:

```
/color-palette-system     → Safe / Differentiated / Bold palettes with WCAG ratios
/font-pairing-system      → worldwide font pairs, fluid type scales, per-script coverage
/design-md                → one design identity (DESIGN.md tokens) for the whole project
/curl-noise               → GPU particle hero
/micro-interactions       → router that picks the right micro-interaction per component
/vibe-app-security-audit  → audit your own vibe-coded app before shipping
```

Each skill works **separately** — install all, one category, or a single skill.

## Start with identity

- **🎨 Colour Palette System** (`/color-palette-system`) — brand + business + market in, three palette directions out (Safe / Differentiated / Bold) with hex roles, computed WCAG contrast, 60-30-10 distribution, 50–950 scales, colour-vision-deficiency checks, dark mode, and region-by-region colour meaning. Works worldwide, not one country.
- **🔤 Font Pairing System** (`/font-pairing-system`) — pairing theory, 24 ready Google Fonts pairs, fluid `clamp()` type scales, and per-script coverage (Latin, Sinhala, Tamil, Devanagari, Arabic RTL, CJK, Cyrillic, Thai and more) with subsetting rules.
- **🧭 Design MD** (`/design-md`) — the identity layer: one `DESIGN.md` token system per project that the colour, font and effect skills all feed into. Never blend two identities.

## Combination rules

- 3–5 hero effects per page, **one** hero effect, **one** heavy WebGL system.
- Max 2 pinned sections; two pointer-chasers never share a viewport.
- Micro-interactions have a separate budget: many per page is fine, one craft detail per component.
- Identity first (design-md + colour + font), effects second.

## Recommended stack

A popular modern stack these recipes pair well with: Next.js, React, Tailwind CSS, Three.js, React Three Fiber, Drei, Postprocessing, React Spring, Lenis, GSAP, Zustand, Zod, MapLibre and three-mesh-bvh. Recipes themselves are framework-agnostic HTML/CSS/JS unless a skill says otherwise.

## All 143 skills

### 🎨 Identity — Colour, Font & Design System (3)

| Skill | What it does |
|---|---|
| `/design-md` | Route a project's visual identity through one DESIGN.md file — Google Labs' open format (alpha, Apache-2.0) of YAML design tokens plus Markdown… |
| `/color-palette-system` | Choose, build, and apply a colour palette for any surface — website, social post/thumbnail, branding, packaging, graphics — for any country or… |
| `/font-pairing-system` | Choose and pair fonts WORLDWIDE — any language, script and market, any medium (web, social posts/thumbnails, branding, graphics, print) — from… |

### 🛡️ Security & Playbooks (4)

| Skill | What it does |
|---|---|
| `/vibe-app-security-audit` | Audit and fix a vibe-coded / AI-generated web app against the 14 flaw classes AI builders commonly ship (exposed admin routes, IDOR, frontend API… |
| `/3d-product-site-playbook` | The router and workflow for 3D product/brand sites — one continuous scroll story with a travelling product, built section-by-section against… |
| `/agentic-build` | Build an agentic build intro — a crew of coloured agent cursors builds the page live like a shared design file, framing boxes with live… |
| `/live-free-data-web-app` | Live free-data web app playbook — probe free no-key sources, label live vs snapshot, verify the live site. |

### ✨ Hero & WebGL Effects (41)

| Skill | What it does |
|---|---|
| `/liquid-metal` | Build liquid metal — a chrome/mercury surface or blob that flows and merges like molten metal, rendered as a WebGL shader (raymarched SDF… |
| `/crt-effect` | Build a CRT effect — scanlines, phosphor glow, a slow rolling band and a safe, slow flicker layered over a framed retro screen (terminal, game or… |
| `/ambient-shader-background` | Build a calm living shader backdrop behind hero content — caustics light nets, aurora curtains, a low flame bed, god-ray beams from a source above… |
| `/audio-reactive` | Drive a hero visual live from sound — WebAudio AnalyserNode taps a file, microphone or synth, log-frequency bands (bass/mid/treble) with… |
| `/blueprint-line-draw` | Build a technical drawing that drafts itself on scroll — construction guides first, then pen outlines, thin detail, dimension lines and mono… |
| `/canvas-textures-3d` | Build a Three.js gallery whose surfaces are programs, not image files — each plane carries a seeded procedural CanvasTexture poster (type,… |
| `/cloth-flag` | Build a cloth flag or banner — a verlet particle mesh with distance constraints, a pinned edge, layered wind and gravity, textured with brand… |
| `/curl-noise` | Build a curl-noise particle-ribbon hero — tens of thousands of GPU particles advected through a divergence-free curl-noise field (velocity =… |
| `/cursor-lens-refraction` | Build a cursor lens refraction hero — a large thin white-outlined circle follows the pointer over a hero photograph and optically bends the same… |
| `/cursor-mist-reveal` | Build a hold-to-spray mist intro/footer — GPU/canvas particles emitted at a nozzle or cursor with noise advection, growing and fading, a fill-ring… |
| `/data-viz-motion` | Build a data-viz motion hero or section — Sankey flow bands that trace on hover and morph between datasets, a force graph that settles under… |
| `/displacement-hover` | Build a displacement hover — an SVG feTurbulence/feDisplacementMap filter warps a photo's surface while its title/card is hovered or focused,… |
| `/fixed-webgl-dom-sync` | Build a product site on one fixed WebGL canvas that never unmounts — every 3D product item is registered against a DOM placeholder and follows its… |
| `/fluid-sim` | Build a fluid simulation hero — a real-time GPU fluid solver (stable fluids) runs over the hero media and the cursor stirs it, injecting velocity… |
| `/frosted-glass-glow` | Build a frosted glass glow grid — frosted-glass tiles (translucent fill + backdrop blur) over a dark or colourful ground, lit by one lamp that… |
| `/gpu-grass` | Build an interactive GPU grass hero — tens to hundreds of thousands of instanced tapered blades bent in the vertex shader by a downwind noise… |
| `/grain-dissolve-reveal` | Build a grain dissolve reveal — a portrait atomises into fine film grain, holds, then reforms from its own dust by reversing the same threshold… |
| `/halftone-shader` | Build a halftone shader hero — a photo or video redrawn live as a grid of variable-size dots by one WebGL fragment shader, with the pointer… |
| `/hand-behind-glass` | Build a hand behind the glass — a hand on the other side of the page's surface that travels with scroll and presses against the pane: defocused by… |
| `/hero-hover-crack-reveal` | Build a hero hover crack reveal — a full-bleed hero of two pixel-aligned images where hovering splits the top image open along a jagged seam (or… |
| `/holo-shader` | Put an iridescent hologram shader material on a 3D model — custom Three.js ShaderMaterial with no UV dependence, Fresnel rim pow(1-N·V, 2.5-3.5)… |
| `/hourglass-particles` | Build an hourglass hero — thousands of grains pour through a neck, pile with a real angle of repose, ignite ember-bright in the stream and cool in… |
| `/liquid-ink-reveal` | Build a liquid ink reveal hero — a giant black word on warm paper; the cursor spills ink across it, a colourful picture drifts like smoke inside… |
| `/mask-reveal` | Build a mask reveal — image cards that unmask on scroll (clip-path opening from one edge) while the photo inside settles from scale 1.3 to 1 in… |
| `/metaball-lava` | Build a metaball lava hero — a few large SDF blobs with polynomial smooth-min blending neck, merge and split like lava in a fullscreen fragment… |
| `/motion-blur-trail` | Build a motion blur trail hero — a WebGL feedback shader smears video/image along the cursor path by sampling a ping-pong history buffer at uv… |
| `/moving-sky-404` | Build a moving-sky 404 page — the error page as a living landscape painting: a full-viewport illustrated sky, CSS clouds drifting on three depth… |
| `/orbit-debris` | Build an orbit-debris hero — solid instanced rocks circle a central subject (statue, product, monument) with real front/back depth occlusion, and… |
| `/orbit-statement` | Build an orbit statement — a pinned, scroll-scrubbed section where a centred statement sits inside a thin circle that draws itself, 3–5 mono… |
| `/particle-wave` | Build a particle-wave hero — a flat sea/field of ~21k desktop / ~7.7k phone points on a plane, displaced entirely in the vertex shader by 2-octave… |
| `/pixelate-on-move` | Build pixelate-on-move — an image that sits as coarse colour blocks and sharpens as the pointer moves over or hovers it, re-pixelating on leave.… |
| `/prism-bolt` | Build a prism-bolt hero — a black-glass extruded emblem (lightning bolt, logo, letterform) floating over flowing WebGL waves, refracting that live… |
| `/raymarched-fractals` | Build an impossible-object hero by raymarching a mathematical solid in one fragment shader — Mandelbulb (power-8 distance estimator, orbit camera,… |
| `/reaction-diffusion` | Build a Gray-Scott reaction-diffusion living site background — two virtual chemicals in ping-pong GPU textures grow glossy coral, mitosis spots,… |
| `/ripple-distortion` | Build a ripple distortion hero — drops on an image spawn expanding rings that push the pixels radially outward, then decay back to stillness,… |
| `/skeletal-animation` | Build a rigged-character hero — a skinned glTF/GLB robot or mascot idling/hovering in a Three.js stage that blends into a wave on hover, tap or… |
| `/solar-swell` | Build a solar-swell hero — a living amber particle planet whose surface swells and ripples in the vertex shader (uniform sphere sampling,… |
| `/voxel-assembly` | Build a voxel assembly hero — hundreds to two thousand solid cubes fly in from a spherical scatter and click into a logo, word or object in one… |
| `/wind-seed-scatter` | Build a dandelion-clock hero where a click or brush gust releases attached seeds in a wind-direction stagger and they drift off as parachutes —… |
| `/spotlight-mask-reveal` | Build a spotlight / torch two-layer mask reveal — two perfectly registered layers (dim to vivid, sketch to final, grey to colour, portrait to gold… |
| `/velocity-jelly-ribbon` | Add a scroll-velocity physicality layer to product and showcase pages — a horizontal card reel whose cards wobble and tilt by lag ((target − x) ×… |

### 🌀 Scroll Experiences (17)

| Skill | What it does |
|---|---|
| `/stacking-cards` | Build stacking cards — a deck of large cards that stick as you scroll, each new card sliding over the last while the covered card scales down and… |
| `/scrolltelling` | Build scrolltelling (scrollytelling) — a sticky full-viewport graphic stage beside a scrolling text column, where each text step swaps the graphic… |
| `/image-sequence-scroll` | Build an image sequence on scroll — a pinned canvas that scrubs through a numbered frame sequence (flipbook) as the user scrolls, for product… |
| `/pinning` | Build a pinned scroll section with GSAP ScrollTrigger — a 100vh stage stays fixed while scroll progress drives a scrubbed timeline of steps inside… |
| `/horizontal-scroll` | Build a horizontal scroll section — a pinned viewport where vertical scrolling drives a track of panels sideways, with a progress bar or count as… |
| `/3d-page-flythrough` | Build a 3D page flythrough — one continuous scroll-driven camera move through a modelled scene to a composed destination (sky → cabin → seat),… |
| `/clock-scroll` | Build a clock-scroll product day-arc — a pinned clock dial where the product itself is the hand, orbiting the rim upright as scroll advances, hour… |
| `/endless-panels` | Build endless panels — a WebGL fly-through space where a fixed pool of image panels recycles modulo a loop length inside fog, so scrolling,… |
| `/exploded-view-scroll` | Build a scroll-driven exploded view — a product comes apart into labelled parts as the visitor scrolls, holds while each part is read, then… |
| `/gallery-corridor-walk` | Build a scroll-driven walk through a 3D corridor or gallery — scrolling walks the visitor along a centre-line path (heading function integrated in… |
| `/layered-image-reveal` | Build a layered image reveal — a pinned, scroll-scrubbed hero where scrolling opens up inside one image: duplicate subject-masked layers scale up… |
| `/light-stream-scroll` | Build a light-stream scroll identity system — one luminous SVG path threads the whole document, a glowing head rides it as you scroll, the trail… |
| `/parallax-layers` | Build a parallax-layers section — background, mid and foreground cards in one editorial section each travelling Y at a different rate on one… |
| `/scroll-driven-3d` | Build a scroll-driven 3D particle system — one fixed WebGL canvas behind the whole page whose tens of thousands of particles re-form per section… |
| `/scroll-globe` | Build a scroll-globe section — a real-geography Earth in Three.js with a custom day/night terminator shader (day map blended to warm city lights… |
| `/scroll-menu-book` | Build a scroll-driven 3D book whose leaves turn as the user scrolls — restaurant menu, product catalogue, lookbook, event programme, portfolio or… |
| `/scroll-tilt-in` | Build a scroll tilt-in — a dashboard/product panel that starts tilted back in CSS 3D (perspective 1200px on the wrapper, rotateX 42deg hinged on… |

### 🔤 Text & Typography (11)

| Skill | What it does |
|---|---|
| `/text-roll` | Build a text roll on hover — each letter of a link rolls up and a second copy rolls in from below, staggered letter by letter from the side the… |
| `/split-flap` | Build a split-flap (Solari) display — rows of mechanical character cells that flip through their drum to spell a message, for clocks, countdowns,… |
| `/scroll-text-reveal` | Build a scroll text reveal — one short manifesto paragraph whose words ink in one by one (opacity, optional blur and rise) as scroll drives the… |
| `/inline-images` | Build a manifesto headline where small photos sit inline between words like words themselves — media chips sized in em (0.82em tall, pill or… |
| `/letter-parallax` | Build a letter-parallax section — one giant outlined word (4–9 letters) behind a subject image in a depth sandwich (background → word → subject →… |
| `/organic-shimmer` | Build organic shimmer (border beam) — light with a bright head, fading tail and halo spill laps one card's border autonomously via a… |
| `/shimmer-text` | Build shimmer text — a soft-edged highlight sweeping through a short status label ("Searching the web", "Generating…") via background-clip:text,… |
| `/svg-line-draw` | Build an SVG line-draw illustration animation — monoline artwork strokes sketch themselves in with drawing-order choreography (outline before… |
| `/text-pressure` | Build a text pressure headline — per-letter spans of a variable font (Roboto Flex wdth/wght/slnt) swell wider, heavier and slanted near the… |
| `/text-reveal` | Build a trailing-line text reveal — a 2–4 line greeting or headline where each line rises from behind a clipped mask (yPercent 110→0, expo.out)… |
| `/text-scramble` | Build a text scramble (decode) effect — headline letters churn through random glyphs, then lock in one by one behind a front sweeping left to… |

### 🃏 Cards & Galleries (11)

| Skill | What it does |
|---|---|
| `/holographic-card` | Build a holographic card — a physical-feeling card that tilts in 3D toward the cursor while a rainbow foil layer shifts under it and a glare… |
| `/image-trail` | Build an image trail — small images spawn along the cursor's path inside a hero, pop in, linger briefly and fade away, each new image stacked on… |
| `/cover-flow` | Build a Cover Flow — a 3D carousel where the centre item faces the viewer flat and pops forward while neighbours angle away, overlap and recede,… |
| `/hover-image-reveal` | Build a hover image reveal list — an editorial text-only index (projects, services, posts) where hovering a row makes one floating image preview… |
| `/3d-carousel-cylinder` | Build a 3D carousel cylinder — portfolio cards stand on a closed ring at a derived radius and a pinned, scroll-scrubbed section rotates the whole… |
| `/avatar-group-hover` | Build an overlapping avatar row (facepile plus +N overflow chip) where hovering or focusing one avatar lifts it and its neighbours lift… |
| `/card-stack-hover` | Build a small pile of 3-7 image cards that fans out on hover or focus with a small spring overshoot (about 10 percent past target, 0.4s… |
| `/helix-gallery` | Build a helix gallery — DOM photo cards wound around a vertical axis as a 3D spiral (about 40 degrees of rotation and one vertical rise step per… |
| `/scattered-gallery` | Build a scattered-photo gallery section — 8–14 independent photos hand-placed at authored slots (varied x/y, width, −6°…6° rotation, z-order)… |
| `/spotlight-hover` | Build a spotlight-hover scene — an editorial interior (or product-anatomy) photograph carrying 3–6 semantic tags on real pieces; hovering,… |
| `/stack-shuffle` | Build a stack shuffle — a pinned deck of 4–7 cards where each scroll segment sends the top card out on a sideways arc, swaps its z-index to the… |

### 👆 Micro-interactions (39)

| Skill | What it does |
|---|---|
| `/magnetic-button` | Build a magnetic button — a primary CTA that leans toward the cursor when it comes close, with a parallax label, then springs back on leave. Use… |
| `/dock-magnification` | Build a macOS-style magnifying dock — a glass row of icon buttons where each icon grows and lifts as a smooth cosine/squared function of pointer… |
| `/flip-animation` | Build FLIP layout animation with the GSAP Flip plugin — when a grid is filtered, sorted or toggled, surviving tiles glide from their old positions… |
| `/checkbox-check` | Build a checkbox whose craft detail is that the tick draws itself stroke-by-stroke like a hand — stroked SVG path with pathLength=1, dashoffset… |
| `/confetti-burst` | Build a confetti burst anchored to the button that earned it (Publish, purchase, completion), where pieces launch in an upward cone, fall back… |
| `/dot-matrix-icons` | Build dot-matrix icons — feature-card icons constructed from a 16x16 dot grid over a faint matrix bed (off-dots at 8-14% opacity), blooming in by… |
| `/draggable-stickers` | Build draggable stickers — a bounded board (classically a footer) scattered with die-cut stickers the visitor can grab, throw with inertia, and… |
| `/dropdown-morph` | Build a dropdown/popover that grows out of its trigger — origin-anchored scale 0.95→1 (never scale 0) with transform-origin at the trigger corner,… |
| `/elastic-overscroll` | Build elastic overscroll for a custom drag surface or app panel — content pulled past its end against growing rubber-band resistance (Apple c… |
| `/empty-state-transition` | Build the list-to-empty handover so deleting or completing the last item never snaps to an empty message — the item exits in 180–240ms ease-in,… |
| `/error-shake` | Build a form error shake whose amplitude decays (−8/+7/−5/+3/−1px over 400ms) so it reads as a human head-shake, not a robotic alarm, always… |
| `/gooey-plus-reveal` | Build a gooey plus reveal — a plus/FAB button expands into 3–6 speed-dial actions that ooze out of the trigger through a liquid neck (SVG goo… |
| `/hold-to-confirm` | Build a hold-to-confirm destructive button whose craft detail is that the fill progress is itself the cancel affordance — press and hold fills in… |
| `/icon-swap` | Build an icon state swap (play/pause, copy/copied, sun/moon, eye/eye-off) where the outgoing glyph shrinks, fades and blurs out while the incoming… |
| `/input-clear-dissolve` | Build a search-input clear button where the cleared words dissolve one by one, each with its own soft shadow that spreads as it evaporates (mirror… |
| `/learn-more-hover` | Build a "Learn more →" pill link whose craft detail is that the arrow opens — the shaft grows ~8px while the head travels the same distance so the… |
| `/like-button` | Build a like/reaction button whose craft detail is a sequenced celebration — heart dips (fill flips hidden inside the dip), a ring expands and… |
| `/micro-interactions` | The craft layer for UI components — route any page, app screen or component set through the 29 high-craft micro-interaction skills (toast,… |
| `/multi-selection-stack` | Build multi-selection where each selected file or photo flies from its grid cell into a small rotated stack with a count badge above a bulk-action… |
| `/number-pop-in` | Build a number pop-in or odometer digit reel — an inline UI value (balance, price, stat, cart total) changes digit by digit, each changed digit… |
| `/particle-feedback` | Build a tiny particle burst (10–16 dots and strips, under 1s) from a button on repeatable success — add-to-cart, claim, task complete, copy, save… |
| `/password-requirements-checklist` | Build a new-password field with a live requirements checklist — 2–5 rules visible upfront in neutral pending state, each ticking live in 180–240ms… |
| `/progress-stepper` | Build a multi-step progress stepper whose connector fills between completed steps — current dot morphs number to check in about 200ms, the 2px… |
| `/selection-toolbar` | Build a floating toolbar anchored to a live text selection whose craft detail is tracking the selection rect and appearing only once the selection… |
| `/skeleton-reveal` | Build a skeleton loader whose grey bones match the real layout 1:1 and hand over via a blurred cross-fade (skeleton blur 0→4px out in 200ms,… |
| `/success-check` | Build a success confirmation where a green check badge pops in overshooting (peak scale about 1.1, 420ms) while heavy blur resolves (about 15… |
| `/swipe-actions` | Build swipe actions on list rows — horizontal drag slides the row 1:1 to uncover actions behind it, release under 40px springs closed, past 40px… |
| `/text-state-swaps` | Build a text state swap — a status line or button label ("Processing…" → "Transaction completed", Save → Saved) replaces its phrase word by word,… |
| `/theme-switch-reveal` | Build a theme toggle whose new theme ripples out as a clean circle from the toggle's exact centre using the View Transitions API — clip-path… |
| `/toast` | Build toast notifications ("Changes saved") whose craft detail is asymmetric timing — enter slow and decelerating (350–400ms, readable arrival),… |
| `/bending-photo-zoom` | Build a bending photo zoom — tap a gallery thumbnail and the same image travels to a lightbox/detail view (shared-element FLIP geometry, object… |
| `/blurred-page-slide` | Build blurred page slides for app navigation — the next view slides in from the side matching navigation direction (forward from the right, back… |
| `/rim-glow-button` | Build a rim-glow button — a 1.5-3px conic-gradient border whose angle is animated via a registered @property custom property (3s linear infinite… |
| `/magnetic-slider` | Build a magnetic slider — a settings slider whose thumb is pulled to meaningful values instead of landing anywhere. Two models with a router - (A)… |
| `/fast-exit-modal` | Build modals, drawers, popovers and tooltips with asymmetric enter/exit timing — enter brings new information so it is longer and decelerates… |
| `/traveling-tooltip` | Build one shared tooltip for a toolbar or icon group that stays alive and glides + resizes between triggers instead of closing and reopening —… |
| `/drag-reorder` | Build a gap-opening drag-to-reorder list — the held row follows the pointer exactly with a 1.03 lift, neighbours slide one slot (transform only,… |
| `/gravity-dissolve` | Build a delete/dismiss dissolve where a photo or card breaks into its own sampled pixels and falls away with accelerating gravity (900–1600ms,… |
| `/avatar-system` | Build a complete avatar identity system — photo with initials fallback on a hash-stable colour (same person, same colour everywhere), circle for… |

### ⏳ Preloaders & Transitions (7)

| Skill | What it does |
|---|---|
| `/reveal-footer` | Build a reveal footer (curtain footer) — the page's main content slides up at the end of scroll to uncover a footer parked behind it, designed as… |
| `/curved-wipe` | Build a curved wipe transition — a full-screen sheet with a bulging curved edge that covers the page, swaps the content at full cover, then leaves… |
| `/ascii-preloader` | Build an ASCII-art preloader that prints a brand mark top-down like a line printer — source rasterised to a character grid (luminance ramp, 0.5… |
| `/brushstroke-transition` | Build a brushstroke transition — a pinned full-screen stage where each destination painting is brushed over the previous one as you scroll,… |
| `/card-preloader` | Build a card-pile intro preloader — a fixed curtain over the real hero already in the DOM, 5–8 photo cards dropping one by one from above the… |
| `/colour-flood-transition` | Build a colour flood transition — paint floods radially out of a causal origin (bucket, clicked swatch/card, tap point) with a noise-displaced… |
| `/pixel-wipe` | Build a pixel wipe page/scene transition — an opaque grid of square cells covers the frame in a ragged wave (directional delay front plus 25–45%… |

### 🧊 Product & 3D (10)

| Skill | What it does |
|---|---|
| `/3d-product-flip` | Build a 3D product flip — hover, focus, or tap rotates a product exactly 180° around its vertical axis to show its back label, ingredients, or… |
| `/bloom-glow` | Build a dark hero where one emissive orb/core bleeds real light into the surrounding darkness — halo spilling over nearby edges and type — using a… |
| `/card-at-sea` | Build a card-at-sea hero — a debit/product card surfaces through a Gerstner-wave ocean, half-submerged, bobbing and rolling on the same wave… |
| `/chrome-env-metal` | >- |
| `/object-click-momentum` | Build an object click momentum toy — one hero object on a visible tether you grab, throw, and watch get yanked home with elastic recoil and… |
| `/photo-configurator` | Configure a product from flat photos with no 3D model — a transparent product photo plus normal/depth map on a dense plane, vertices displaced… |
| `/product-pour` | Build a product pour / liquid-fill hero — liquid pours from above into a traced product silhouette (bottle, can, glass, jar) and fills it with a… |
| `/radial-product-table` | Build a rotating table / radial picker — product items placed on a circle, the table counter-rotates while each item counter-rotates to stay… |
| `/seat-picker-3d` | Build a best-seats finder plus 3D venue camera for cinemas, theatres and stadiums — scan rows × contiguous windows, skip sold seats,… |
| `/voronoi-shatter` | Break a headline or image plate into Voronoi glass shards that fly from an impact point and heal seam-free — ring-distributed seeds with Lloyd… |

## Repository layout

```
skills/<category>/<skill-name>/SKILL.md   one standalone skill per folder
manifest.json                             machine-readable index of every skill
cli.js                                    zero-dependency installer
```

## License

MIT © Madhusanka. Use them in personal and commercial projects.
