---
name: 3d-product-site-playbook
description: "The router and workflow for 3D product/brand sites \u2014 one continuous scroll story with a travelling product, built section-by-section against reference frames. Identity first (design-md + colour + font), data file first, one clock for smooth scroll + ScrollTrigger + renderer, sleeping sections, preloader deadlines, adaptive DPR and device tiers. Routes each page need to its skill \u2014 fixed-webgl-dom-sync, photo-configurator, radial-product-table, scroll-menu-book, gallery-corridor-walk, cursor-mist-reveal, velocity-jelly-ribbon, exploded-view-scroll, seat-picker-3d, plus existing image-sequence, cover-flow/carousel, endless-panels, flythrough, orbit, particle and micro-interaction skills. Use for any product launch, configurator, collection or brand-story page where motion is the argument \u2014 not as a pile of effects."
---

# 3D Product Site Playbook (the scroll-story router)

A good 3D product site is not a page with effects added. It is **one continuous scroll story with a travelling product**: the visitor scrolls, the product moves, turns, opens, changes colour and hands off from section to section, and the copy arrives in the space the product just vacated. Everything else — the arc of variants, the configurator tray, the corridor of rooms, the footer call to action — is a chapter in that one journey.

That framing decides almost every argument on the build:

- **Identity first.** Palette, type and voice are settled before any 3D, so the scene is lit and graded to a brand instead of inventing one.
- **One clock.** Smooth scroll, scroll triggers and the renderer share a single ticker, so DOM and WebGL can never drift a frame apart.
- **Performance tiering.** The full experience, a reduced experience and a static-but-beautiful fallback are designed together, not patched in after a phone melts.
- **Section-by-section against reference frames.** You build to a described flow, check motion in a browser after each stage, and fix feel with concrete feedback — not by adding another effect.

This is a router, not a recipe book. The full build recipe for each chapter lives in its own skill; load only the chapters the page actually has. The hero-effect skills are the *spectacle* layer (3–5 per page, one hero), `micro-interactions` is the *craft* layer underneath everything, and this playbook is the *structure* layer that decides how a whole product page is sequenced, clocked and budgeted.

## When to use

- A product, collection or brand launch page where one hero object should carry the story from hero to footer.
- A configurator, variant picker, seat/room chooser or exploded/technical view that must feel like part of the story, not a widget bolted on.
- Rebuilding a reference site's *flow* (its section order, pacing and hand-offs) with your own brand, product and assets.
- A page that "has all the effects but feels like a demo reel" — the missing layer is usually sequencing, hand-offs and one shared clock.
- Reviewing a 3D page before delivery: run the budgets, mobile rules and checklist below.

## When NOT to use

- A catalogue, shop grid, dashboard or content site where people scan and compare. Spectacle there is friction; route to `micro-interactions` and a quiet hero instead.
- When there is no hero object and no story — a travelling product with nothing to say is just a screensaver with copy on it.
- As a licence to pin everything. Two pinned sections maximum (see Budgets); a page that never lets the scroll move feels trapped, however pretty.
- To rescue weak product photography, unclear pricing or a missing call to action. Fix the offer first; motion amplifies what is there, including confusion.

## The workflow

### 1. Reference-frame extraction

Start from evidence, not adjectives. Take the reference — a screen recording, a live site, a reel — and extract still frames at every section boundary and every hand-off moment. Then describe the page flow section by section in plain words: what is on screen, what the product is doing, where the copy sits, what triggers the next chapter, and how long the visitor dwells before it moves.

Replicate the **flow**, never the branding. Section order, pacing, camera behaviour and hand-off mechanics are fair to learn from; logos, copy, product shapes, colourways and distinctive artwork are not yours to copy. If a frame only works because of the original brand's asset, that chapter needs a different idea, not a traced one. The output of this step is a shot list you can build against: section, product state, copy position, trigger, exit.

### 2. Identity before any 3D

Run `design-md` with `color-palette-system` and `font-pairing-system` and lock the tokens — background, ink, accent, type scale, radius, motion character — before opening a 3D tool. Scene lighting, environment tint, fog colour, shadow softness and grade all derive from those tokens. A product lit in a neutral studio void and dropped onto a coloured page always looks pasted; a product lit *by* the page's palette looks placed. Decide here whether the identity is quiet/editorial or loud/street — it sets camera speed, overshoot and how much the product is allowed to show off.

### 3. Data file first

Put all copy and product data in one place before building sections: product name, variants, colours, prices, specs, section headlines, body copy, image paths, alt text. Sections read from the data file; no headline is hard-coded inside a scene component. This is what makes variant switching, a second colourway, a price change or a translation a data edit instead of a rebuild — and it forces the story to be written before it is animated, which is when weak chapters are cheapest to cut.

### 4. Build order, checking motion after each stage

Build in story order, and **check motion in the browser after each stage — stills hide jank.** A screenshot cannot show a dropped frame, a hand-off that pops, or scroll that fights the camera. Only a live scroll can.

1. **Setup / one clock** — page shell, smooth scroll, ticker, renderer, resize and tier detection (Architecture rules below). Nothing visual yet; this stage is done when an empty scene scrolls at a steady frame rate.
2. **Hero** — product entrance, headline, first cue to scroll. The hero must read in one still frame *and* move without stutter.
3. **Product travel / hand-off** — the product leaves the hero and arrives in the next section (fixed canvas synced to DOM, or a scroll-driven transform). This is the spine; if the hand-off pops, nothing downstream matters.
4. **Scroll story** — feature chapters: copy and product state change together, one idea per chapter.
5. **Collection / arc** — variants or range shown as an arc, ring or reel the visitor can browse.
6. **Configurator / tray** — colour, material, size or seat choices applied to the live product, with price/state updating in place.
7. **Gallery / corridor** — rooms, angles or lifestyle frames walked through at scroll pace.
8. **Footer CTA** — product settles, price/offer restated, one clear action. The story ends by asking.

Do not start a stage until the previous one scrolls cleanly on a mid-range phone profile. Jank compounds; a stutter accepted in the hero becomes the page's character.

### 5. Concrete rejection feedback loop

"Make it better" builds nothing. Feedback on these pages must name the **feel** and the **layering**, concretely:

- **"Slow / static" is a complaint, not a mood.** Translate it: which section dwells too long, which entrance arrives late, where the product sits idle while copy has already landed. Then shorten dwell, start the entrance earlier, or give the product a reason to move — in that order.
- **Describe feel in physical terms** — heavier, snappier, floatier, more reluctant — and attach a number where you can (duration, distance, delay). Feel words without numbers get re-litigated every round.
- **State layering rules explicitly** — product in front of headline or behind it, copy above the canvas or under the tray, mist over the product but never over text. Most "it looks wrong" notes are z-order notes in disguise.
- **Reject with a frame.** Point at the extracted reference frame or a captured frame of the build and say what differs. One annotated frame settles what three paragraphs of adjectives cannot.
- Change one variable per round. If camera, timing and colour all move at once, nobody learns which one fixed it.

### 6. QA — measure, don't screenshot

- **Frame timing measurement, not screenshots.** Record frame times through a full scroll (browser performance panel or an in-page FPS/frame-time readout) and look at the worst frames, not the average. A page at "60fps average" with a 90ms hitch at every hand-off feels broken.
- **Real phone test.** At least one physical mid-range Android and, if the audience has them, one older iPhone. Emulators do not throttle like pockets do.
- **Many screen sizes.** Sweep viewport widths and heights (the 21-screen-size style check: small phones, large phones, tablets both ways, laptop, wide desktop, short landscape) and confirm the product never crops its own headline, the tray never covers the CTA, and pinned sections release correctly at every height.
- **Reduced-motion pass.** With `prefers-reduced-motion: reduce`, the story still reads start to finish — see the accessibility floor.
- **Slow-network pass.** Throttle to a poor connection: the preloader deadline (below) must still reveal a usable page, and late assets must not reflow the story.

## Architecture rules

These are shared by every skill in the pack. Individual skills may narrow them; they should not contradict them.

- **One clock.** A single ticker drives smooth scroll, ScrollTrigger updates and the renderer, in that order, every frame. Disable lag smoothing (`lagSmoothing(0)` in GSAP terms) so a hitch is shown honestly instead of being smeared into drift between DOM and canvas. Two clocks — one for scroll, one for render — is the root cause of most "the product lags behind the text" bugs.
- **Sleeping sections.** Sections outside the viewport do no work: an `IntersectionObserver` pauses their render loops, particle systems and idle animations, and wakes them before they enter. A page with eight chapters should cost like the one chapter on screen.
- **Entrance cue gates.** A section's entrance waits for its cue — in view, assets ready, previous hand-off complete — and fires once. Entrances that replay on scroll-up while the product is mid-travel read as glitches, not delight.
- **Preloader with hard deadlines.** The preloader reveals the page by a deadline whether or not every asset arrived; late assets fade in when ready. Behind the preloader, pre-compile shaders and warm textures so the first scroll is not paying compilation costs. A preloader that waits for perfection is a blank page with a logo.
- **Adaptive DPR ladder.** Start at a sensible device-pixel-ratio cap for the tier; step down only if measurement shows it actually helps frame times on that device, and step back up if headroom returns. Blindly halving resolution makes text-adjacent product renders look cheap for no gain on fill-rate-healthy devices.
- **Stutter-free scene build.** Build scenes in pieces, yielding to the main thread between pieces so scroll never freezes during construction. Compile materials asynchronously where the renderer supports it, pre-draw hidden views once (offscreen or behind the preloader) so their first real frame is not their first compile, and dispose geometries, materials and textures when a section is left for good — memory growth across a long story is a slow-motion crash on phones.
- **Device tiers.** Decide the tier up front from capability signals (GPU class, memory, DPR, touch, reduced-motion, save-data) and design three honest versions: full (travelling 3D product), reduced (lighter scene or image-sequence film, fewer particles, capped DPR), and static (composed stills, same copy, same CTA). Tiering is a design decision made in step 2, not an error state discovered in QA.

## Chapter anatomy and hand-offs

Every chapter in the shot list answers five questions before it is built. A chapter that cannot answer them is not ready, however good its reference frame looks:

1. **Product state** — pose, angle, colourway, open/closed/exploded, and what changes during the chapter versus what is already true on entry.
2. **Copy job** — the one claim this chapter makes. Two claims means two chapters or a cut; a chapter arguing everything persuades nothing.
3. **Trigger and dwell** — what starts the chapter (scroll position, cue gate, user choice) and how long the visitor is held before release. Dwell is a budget spent from the visitor's patience; long dwells must be earned by visible progress.
4. **Layering** — product versus headline versus tray versus atmosphere, stated explicitly (see the feedback loop). Decide it here, not in review.
5. **Exit / hand-off** — how the product leaves: travels to the next anchor, settles into a tray, dissolves to a photo state, or parks while copy takes over. The exit is designed with the entrance, because the next chapter inherits exactly the frame this one ends on.

Hand-off types recur across the pack; name the one you are using so its failure mode is known in advance:

- **Travel** — the product moves across the viewport to its next anchor while copy swaps around it. Fails by popping at the anchor swap; fix with matched pose/scale on both sides of the boundary.
- **Settle** — motion decays into a resting pose that the next chapter (configurator, orbit notes) works around. Fails by never quite stopping; give it a definite rest state and a cue that fires on arrival.
- **State swap** — colour, material or variant changes in place, by blend, wipe or photo-layer swap. Fails by flashing the old state; preload the incoming state before the cue.
- **Camera move** — product stays, viewpoint dollies/orbits to the next framing. Fails by motion sickness or lost orientation; keep moves short, eased and interruptible by scroll.
- **Reveal / conceal** — mist, panels, corridor frames or a page turn uncover the next chapter. Fails by hiding copy or the CTA; atmosphere never covers text (layering rule).

## Global tokens

Shared bands so chapters from different skills feel like one story. Individual skills may narrow these; they should not contradict them. Identity (step 2) picks where in each band this brand sits — quiet brands take the slow, small ends; loud brands the fast, large ends.

| Token | Band | Notes |
|---|---|---|
| Chapter dwell | **~0.8–1.6 viewport-heights** of scroll per story chapter | Shorter reads rushed; longer needs visible progress or it reads as "slow/static" |
| Hand-off duration | **600–1100ms** travel/settle, scrubbed to scroll where pinned | Scrubbed hand-offs must still read correctly at fast flick speed |
| Entrance stagger | Copy lines trail product arrival by **80–160ms** | Product lands first, words confirm; never both fighting at once |
| Camera move | **≤35°** orbit or **≤1.5×** dolly per chapter | Bigger moves belong to a dedicated flythrough chapter |
| Idle motion | Slow drift/breathing only, **pauses when section sleeps** | Idle motion is life, not a loop competing with copy |
| DPR cap | **1.5–2** full tier, **1–1.25** reduced, by measurement | Ladder steps down only when frame times measurably improve |
| Preloader deadline | Reveal by **~2.5–4s** on a poor connection, assets or not | Late assets fade in; the story never waits for perfection |
| Pin length | **≤2 pinned sections**, each **≤2 viewport-heights** | Beyond this the scroll feels confiscated (Budgets) |

## Page need → skill routing table

Audit the shot list from step 1, route each chapter to its skill. Load only what the page uses.

| Page need / chapter | Skill | What it carries |
|---|---|---|
| Product travels across sections on a fixed canvas, synced to DOM copy | `fixed-webgl-dom-sync` | One fixed WebGL layer, DOM sections scrolling over/around it, product state keyed to scroll |
| Colour/material configurator from product photography (no full 3D model) | `photo-configurator` | Layered photo states swapped/blended in place, tray UI, price/state sync |
| Variants arranged around a table/turntable the visitor rotates | `radial-product-table` | Radial layout, drag/scroll rotation, centre product swap |
| Menu, catalogue or story told as a book whose pages turn on scroll | `scroll-menu-book` | Page-turn chapters, spread layouts, contents-to-item flow |
| Gallery of rooms/angles walked through like a corridor | `gallery-corridor-walk` | Forward dolly through framed views, dwell per frame, exit to CTA |
| Cursor (or touch) wipes mist/fog to reveal the product | `cursor-mist-reveal` | Pointer-driven reveal mask, re-fogging, text kept clear of the effect |
| Ribbon/band that bends and jellies with scroll velocity | `velocity-jelly-ribbon` | Velocity-reactive deformation, settle back to rest, reduced-motion park |
| Product separates into parts as you scroll (technical story) | `exploded-view-scroll` | Exploded assembly keyed to scroll, labels anchored to parts |
| Choosing a seat/spot in a 3D venue or vehicle | `seat-picker-3d` | Selectable seats in scene, availability states, summary sync |
| Scroll-scrubbed film of the product (turntable, assembly, flyover) | `08-image-sequence-scroll` | Frame sequence scrubbed by scroll; the reduced-tier hero workhorse |
| Collection arc, ring or reel-wheel of variants | `11-cover-flow` + `3d-carousel-cylinder` | Arc/ring/reel-wheel browsing — diagonal rise and momentum ring are **variants** of these, not new skills |
| Expanding strips / leaning-door panels that open to reveal chapters | `endless-panels` | Panel kin: strips expand, doors lean/open, one active panel |
| Flying through words/scenes as a journey chapter | `3d-page-flythrough` | Word tunnel / journey dolly between story beats |
| Notes, specs or claims orbiting the product | `orbit-statement` | Orbiting annotations around a settled centre statement |
| Particle field as atmosphere or product dust/energy | `scroll-driven-3d` | Scroll-keyed particles; atmosphere, never the whole argument |
| Primary CTA that leans toward the cursor | `07-magnetic-button` | Magnetic pull on the one action that matters |
| Buttons, trays, toggles, toasts, form states under the spectacle | `micro-interactions` | The craft layer under everything; separate budget |
| Palette, type and identity tokens before any scene work | `design-md` + `color-palette-system` + `font-pairing-system` | Identity first; scene lighting and grade derive from these |

Router disambiguations that matter: *product moves between sections = `fixed-webgl-dom-sync`; product stays and camera flies = `3d-page-flythrough`. Variants in an arc you browse = cover-flow/carousel; variants around a table you rotate = `radial-product-table`. Colour choice on photos = `photo-configurator`; colour choice on a live model = configurator chapter inside `fixed-webgl-dom-sync`. Rooms you walk past = `gallery-corridor-walk`; panels that open in place = `endless-panels`. Parts separating = `exploded-view-scroll`; whole product rotating = image-sequence or radial table. Atmosphere = `scroll-driven-3d`; reveal-by-pointer = `cursor-mist-reveal`.*

## Budgets

- **One heavy WebGL system per page.** One renderer, one travelling product, one particle system at most. A second heavy system means the first one was not carrying the story.
- **Maximum 2 pinned sections.** Pinning is emphasis; pin everything and nothing is emphasised, and the scroll feels confiscated.
- **One travelling product.** The hero object is the through-line. Supporting objects may appear in their chapter and leave; they do not start rival journeys.
- **Effect count.** 3–5 spectacle moments per page including the hero, one of them heavy. Chapters are not effects: a quiet copy chapter between two loud ones is pacing, not a gap to fill.
- **Weight budgets.** Set them before building and write them in the data file's neighbourhood: initial load (HTML/CSS/JS + first scene) lean enough to reveal by the preloader deadline on a poor connection; total page weight capped with textures compressed and models decimated to what the tier can draw; every chapter's assets lazy-loaded before its cue, never all up front. If a chapter cannot fit its budget, it becomes an image sequence or a still — by decision, not by accident.
- **Frame budget.** The worst frame during a hand-off matters more than the average. If a chapter cannot hold the tier's frame rate on the test phone, it is redesigned, not shipped with hope.

## Mobile rules

- **Design the phone story first.** Portrait, thumb scroll, product above copy or copy over a calm area of the scene — never text fighting the product for the same pixels.
- **No hover dependence.** Cursor effects (`cursor-mist-reveal`, magnetic CTA, tilt) get touch equivalents or graceful absence; the first tap acts, it never merely previews.
- **Touch targets ≥44×44px**, configurator trays reachable by thumb, and no pinned section that traps a swipe.
- **Respect the tier.** Mid-range phones get the reduced version by default; save-data and low-memory signals drop straight to static stills with the same story.
- **Watch heat and battery.** Sleeping sections and DPR caps are mobile features, not optimisations. A page that warms the phone in one scroll will not be scrolled twice.
- **Test on a real device** at real brightness outdoors if the audience is outdoors; subtle fog and low-contrast copy die in sunlight.

## Accessibility floor

Non-negotiable for every skill in the pack; a chapter that can't meet the floor doesn't ship.

- **`prefers-reduced-motion: reduce` removes the motion, never the story.** The travelling product becomes composed stills per chapter, pinned scrubbing becomes normal scroll, velocity/mist/orbit effects park or vanish, and every fact the motion carried (variant names, prices, specs) is present as text.
- **The canvas is decoration; the DOM is the document.** Headlines, copy, prices, variant names and the CTA live in real HTML in reading order. Canvas layers are `aria-hidden`; nothing essential exists only inside WebGL.
- **Keyboard path.** Configurator, seat picker, arc browsing and CTA are fully operable by keyboard with visible focus, in the same order the story presents them. Scroll-jacking must never strand keyboard or switch users mid-page.
- **Never motion/colour alone.** Selected variant, available seat and chosen colour each have a text or shape cue, legible in a screenshot.
- **Contrast over scenes.** Copy over imagery gets a scrim, panel or calm zone verified against the brightest frame, not the average one; text ≥4.5:1, large text ≥3:1.
- **No flashes, no forced velocity.** Nothing strobes; scroll speed is the visitor's. Auto-playing camera moves pause when the section sleeps and never resume off-screen.
- **Alt text and labels** come from the data file (step 3), written when the copy is written — not retrofitted the night before launch.

## Do / Don't

- ✅ Do extract reference frames and write the shot list before building; replicate flow, never branding.
- ✅ Do lock identity and the data file before the first scene, and build in story order checking motion live after each stage.
- ✅ Do give rejection feedback as feel + numbers + explicit layering rules, anchored to a frame.
- ✅ Do measure frame times, test on a real phone, sweep screen sizes, and run the reduced-motion pass.
- ✅ Do design full / reduced / static tiers together and let capability signals choose.
- ❌ Don't stack effects until the product disappears — one heavy system, max 2 pins, one travelling product.
- ❌ Don't run two clocks, leave off-screen sections rendering, or let a preloader wait forever.
- ❌ Don't judge motion from screenshots, or ship a chapter that only ever ran on a desktop GPU.
- ❌ Don't hard-code copy inside scenes, copy a reference brand's assets, or let canvas hold the only copy of a price.
- ❌ Don't accept "slow/static" as a note without translating it into dwell, timing and layering changes.

## Pre-delivery checklist

Run before delivering any page built with this playbook:

- [ ] Shot list exists (section, product state, copy position, trigger, exit) and the build matches it; flow learned, branding not copied.
- [ ] Identity tokens locked before 3D; scene lighting/grade visibly derive from the palette.
- [ ] All copy/product data in one data file; changing a price or colourway is a data edit.
- [ ] One clock: smooth scroll + ScrollTrigger + renderer on a single ticker, lag smoothing off, no DOM/canvas drift at hand-offs.
- [ ] Sleeping sections verified — off-screen loops paused; entrance cues fire once.
- [ ] Preloader reveals by its hard deadline on a throttled connection; shaders pre-compiled behind it; late assets don't reflow the story.
- [ ] Adaptive DPR ladder measured, not assumed; scene build yields, hidden views pre-drawn, disposed on leave.
- [ ] Budgets held: one heavy WebGL system, ≤2 pinned sections, one travelling product, 3–5 spectacle moments, weight caps met.
- [ ] Frame times measured through a full scroll; worst hand-off frame acceptable on the tier's test phone.
- [ ] Real phone tested; screen-size sweep done (small/large phone, tablet, laptop, wide, short landscape); no cropped headlines or trapped pins.
- [ ] Mobile: no hover dependence, ≥44px targets, first tap acts, reduced/static tiers trigger correctly.
- [ ] Reduced-motion pass: full story readable as stills + text, nothing essential lost, nothing spawned-then-hidden.
- [ ] DOM carries the document (headings, prices, CTA in reading order); canvas `aria-hidden`; keyboard path complete with visible focus.
- [ ] Contrast verified against the brightest scene frame; selection states legible without colour/motion alone.
- [ ] Craft layer applied underneath (`micro-interactions`): trays, toggles and CTA states polished, within their separate budget.

## Source note

Inspired by the 3D product-site showcase playbooks shared by @genz.webdeveloper / alagappan567 (reference flows, build order and feedback style), whose source material is private and is not reproduced here. This router and every skill it routes to are original writing: mechanisms are described in general terms and reimplemented from first principles, with no copied prompt text, no copied branding and no brand defaults. Where a chapter pattern also exists in public practice (scroll-scrubbed sequences, cover-flow arcs, exploded views), the pack's parameters are its own synthesis.
