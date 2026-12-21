---
name: micro-interactions
description: "The craft layer for UI components \u2014 route any page, app screen or component set through the 29 high-craft micro-interaction skills (toast, checkbox-check, like-button, error-shake, skeleton-reveal, dropdown-morph, theme-switch-reveal, swipe-actions, empty-state-transition and siblings) plus component tilt mode in holographic-card. Use whenever building or polishing real UI \u2014 forms, feeds, dashboards, settings, product cards, navigation \u2014 not just hero sections. Thesis \u2014 primary motion + secondary craft detail + imperfect physics; AI ships layer 1 and skips layer 2 unless asked, and this skill is the ask. One craft detail per component, many per page, frequency scales duration, reduced-motion and accessibility floor always."
---

# Micro-Interactions (the craft layer router)

Every polished interface is built in three layers:

1. **Primary motion** — the thing moves, swaps, opens, fills. This is what AI gives you by default.
2. **Secondary craft detail** — the glare tracking the cursor, the digits popping one by one, the neighbours lifting, the shake getting smaller, the toast leaving faster than it arrived. This is what AI skips.
3. **Imperfect physics** — overshoot, blur, soft edges, gravity, asymmetry. The part that makes it feel made by a person instead of generated.

Charles Liu's "20 High Craft Transitions AI Won't Do Unless You Ask" reel is a catalogue of layer 2. This skill is the standing ask: **whenever you build UI, you do not ship layer 1 alone.** It routes each component on the page to its dedicated skill — 29 micro-interaction skills plus component tilt mode inside `01-holographic-card` — and holds the shared principles, tokens and floor rules so the details agree with each other instead of each inventing its own timing.

This is a router, not a recipe book. The full build recipe for each detail lives in its own skill; load the ones the page actually needs. The hero-effect skills (packs #1–#3, Nova) are the *spectacle* layer — 3–5 per page, one hero. The micro layer is the *craft* layer — many per page, one detail per component, separate budget. A page can be quiet at hero level and still feel expensive at component level; most real products should be exactly that.

## When to use

- Building or polishing any real UI: forms, feeds, dashboards, settings, checkout, product grids, navigation, empty/loading/error states.
- A design "feels AI-generated" but the layout and colours are fine — the missing layer is almost always this one.
- Reviewing a page before delivery: run the component audit + checklist below.
- Choosing which micro skills to load for a build (the routing table is the menu; the page's components decide).

## When NOT to use

- As a licence to animate everything. A component with no state change, no feedback need and no affordance problem gets no detail. Restraint is part of the craft.
- To rescue a broken layout, unclear hierarchy or missing states — fix structure first; craft detail on confusion is decoration on a bug.
- Inside dense data surfaces at full strength (admin tables, log viewers): keep feedback instant and quiet there; frequency rules below.
- As a substitute for the hero layer on a marketing page that needs a moment — route that to the effect skills, then apply this layer underneath.

## Shared craft principles

These nine principles recur across all 29 skills. When a component has no dedicated skill, apply the principle directly; when it does, the skill's numbers already encode it.

1. **Asymmetric enter/exit.** Arrival is slower and softer; departure is faster and more decisive. Toast: 350–400ms in, 180–220ms out. Checkbox: draw 260–300ms, erase 160–200ms. Dropdown: enter 150–200ms, exit 100–150ms. Easing direction flips too — enter decelerates (ease-out), exit accelerates (ease-in). Anything that bounces in must not bounce out.
2. **Stagger with direction.** Groups don't move as one block; they cascade in reading/causal order. Digits pop units-first, words slide in phrase order, the second greeting line trails the first by 60–120ms, menu items fade ~100ms after the surface morphs. Stagger bands: 30–80ms per item at component scale.
3. **Blur as mask.** A few px of blur hides an imperfect swap and reads as softness, not error: icon swap (scale 0.25 + blur 4px), success check (heavy blur resolving as it pops), skeleton crossfade (skeleton blurs out while content blurs in), text state swaps (per-word slide + blur 3px). Blur finishes *before* the motion settles, never rides the overshoot curve, and is removed after — it is paint-expensive.
4. **Overshoot, small (~10%).** Springs and back-easings peak about a tenth past the target, then settle: card stack fans overshoot then relax, heart pops to 1.25, success badge peaks ~1.08–1.12. Overshoot past ~35% reads cartoonish; zero overshoot everywhere reads robotic. Collapse/return usually has *less* overshoot than arrival.
5. **Decreasing repetition.** Repeated motion decays like a human gesture, not a metronome: error shake is three shakes of decreasing amplitude (−7/+6/−5/+3px), not three equal ones. Same doctrine as asymmetry — energy leaves the system.
6. **Origin-anchored growth.** Things grow from where they were summoned, not from screen centre: dropdown morphs out of its button (transform-origin at the trigger corner, flip-aware), gooey actions stretch out of the plus, confetti originates at the publish button. Never `scale(0)` — start ~0.95 with opacity, or morph real geometry.
7. **Neighbours react.** The hovered/changed element is not the only thing that moves: avatar neighbours lift with exponential falloff (peak −4px, neighbour −1.8px), dock icons magnify by distance, the like count rolls with the heart. Reaction spreading one step outward sells a physical system.
8. **Settle and gravity.** Celebrations land: confetti falls onto the button and settles (custom collision — the canvas-confetti library cannot do this), particles eject fast and decelerate hard, the heart lands after the burst starts. Ejected things are fastest at birth; nothing eases *in* from an explosion.
9. **Soft edges.** Hard lines are the generated look: shimmer sweeps feather ~40% of the text width per side, glare is a radial falloff capped at 0.25–0.4 over UI, shadows grow and fade as words dissolve, the organic edge-glow is a comet with a tail, not a rotating stripe. If an edge can be feathered, feather it.

Cross-cutting: **state first, show second** — the user must know it worked within ~100ms even if the show runs 600ms; animation never gates input and always interrupts cleanly from its current position (transitions/springs, `overwrite: true`, never keyframes that snap).

## Component → skill routing table

Audit the page's components, route each to its skill. Load only what the page uses.

| Component / moment on the page | Skill | Craft detail (layer 2) |
|---|---|---|
| Credit/product/pricing card in a grid | `01-holographic-card` — **component tilt mode** | Glare tracks cursor under a 6–10° tilt, no foil, one active card |
| Price, balance, stat, counter changing | `number-pop-in` | Digits pop staggered, changed digits only, units first |
| Status/label text replaced by app state | `text-state-swaps` | Per-word slide-out/slide-in + blur, aria-live announcement |
| Publish / checkout / milestone success | `confetti-burst` | Confetti lands on the button and settles with gravity |
| Floating action button / speed dial | `gooey-plus-reveal` | Liquid goo stretch as actions emerge from the plus |
| Play/pause, mute, theme, any icon toggle | `icon-swap` | Scale down + blur out, new icon scales up from blur, symmetric |
| Async action completed (saved, paid, sent) | `success-check` | Circle pops with heavy blur resolving + bounce, tick draws inside |
| Facepile / avatar group with `+N` | `avatar-group-hover` | Neighbours lift too, exponential falloff, identity tooltip |
| Small pile of image cards (gallery peek) | `card-stack-hover` | Fan out with spring overshoot, asymmetric collapse |
| Form validation failure | `error-shake` | Three shakes, decreasing amplitude, message beside the field |
| Clearing a search/filter input | `input-clear-dissolve` | Each word dissolves with its own soft shadow (ghost overlay) |
| Known-shape content loading | `skeleton-reveal` | Blurred cross-fade to real content, no flash, no layout shift (shape-morph variant for unknown sizes) |
| Greeting / two-line headline entrance | `text-reveal` | Second line trails the first, line-mask rise, once only |
| Indeterminate AI/search status text | `shimmer-text` | Soft-edged gradient sweep; now *means* "AI is working" |
| One featured card needing attention | `organic-shimmer` | Edge glow laps the border like light, 4–14s per lap |
| Menu/popover anchored to a trigger | `dropdown-morph` | Grows from the button's position, items cascade after |
| Transient confirmation ("Changes saved") | `toast` | Leaves faster than it arrives; pause on hover/focus |
| Like / favourite / bookmark / upvote | `like-button` | Particles scatter, ring hollows, heart overshoots; unlike quiet |
| "Learn more →" pill/text links | `learn-more-hover` | Arrow shaft grows, head travels with it — opens, not nudges |
| Checkbox in a form/filter/list | `checkbox-check` | Tick draws itself stroke-by-stroke after the fill lands |
| Light/dark theme toggle | `theme-switch-reveal` | New theme ripples as a circle from the toggle centre (View Transitions clip-path, 420–560ms); instant under reduced motion |
| Multi-step flow (checkout, onboarding, wizard) | `progress-stepper` | Connector fills between completed steps; back steps tappable, ahead steps not, `aria-current="step"` |
| New-password / rule-bound input | `password-requirements-checklist` | Rules visible upfront, tick live as satisfied, neutral grey until a submit attempt — never shake while typing |
| List/carousel/sheet scroll boundary | `elastic-overscroll` | Resistance grows past the end and springs back on release; custom drag surfaces and app panels only, native scroll left alone |
| List rows with contextual actions | `swipe-actions` | Drag reveals actions, snaps open, full swipe commits with undo; every action also a focusable button |
| Destructive action needing a guard | `hold-to-confirm` | Sustained press fills the button to commit, early release cancels; mandatory non-hold alternative |
| Formatting/actions on selected text | `selection-toolbar` | Toolbar anchored to the live text range, follows the selection, dismisses when it collapses |
| Repeatable small success (add-to-cart, claim, complete, copy) | `particle-feedback` | Small 10–16 particle burst from the control, gone in under a second |
| Multi-select files/photos with bulk actions | `multi-selection-stack` | Selected items FLIP-gather into a small rotated stack with count badge; deselect flies home |
| List becomes empty (or stops being empty) | `empty-state-transition` | Last item exits, container height morphs to the empty state, CTA rises in; focus rescued to the empty heading |

Router disambiguations that matter: *board spells messages = `09-split-flap`; number value changes = `number-pop-in`. Hover label rolls = `03-text-roll`; status phrase replaced = `text-state-swaps`. Cursor lights a frosted grid = `frosted-glass-glow`; light laps one card = `organic-shimmer`. Known layout loading = `skeleton-reveal`; measurable = progress bar; indeterminate verb-ing = `shimmer-text`. Persistent form state = `checkbox-check`; system announces completion = `success-check`. Proximity pull = `07-magnetic-button`; in-place arrow morph = `learn-more-hover`. Scroll builds the deck = `04-stacking-cards`; hover fans a small pile = `card-stack-hover`. Paint floods the page and stays = `colour-flood-transition`; theme ripples from its toggle = `theme-switch-reveal`. Single measurable task = progress bar; sequence of stages = `progress-stepper`; indeterminate = `shimmer-text`. Failed validation on submit = `error-shake`; rules being satisfied live while typing = `password-requirements-checklist`. Pull triggers a refresh = pull-to-refresh (a data action, not this layer); boundary merely feels elastic and triggers nothing = `elastic-overscroll`. Dismiss a notification = toast swipe; act on a list row = `swipe-actions`. Celebration ladder — toggle on = `like-button`, repeatable small success = `particle-feedback`, real achievement = `confetti-burst`; never promote a routine click to confetti. Peek at a decorative pile = `card-stack-hover`; select many and act on them = `multi-selection-stack`. Anchored to a button = `dropdown-morph`; anchored to selected text = `selection-toolbar`; static formatting bar = plain toolbar, no skill. Reflex-proof destructive = `hold-to-confirm` (plus toast Undo); genuinely irreversible = typed confirmation; everyday action = plain button. Items move among survivors = `15-flip-animation`; loading arrives = `skeleton-reveal`; list becomes empty or stops being empty = `empty-state-transition`.*

## How to apply to a page

1. **Audit components, not sections.** List every interactive/stateful element: buttons, toggles, inputs, menus, toasts, loading regions, counters, cards, links. Each row of the routing table that matches is a candidate.
2. **One craft detail per component.** A checkbox draws *or* pops *or* bursts — never all three. A like button bursts; its count roll stays quiet. Stacked details cancel each other and read as noise.
3. **Many per page is fine.** This layer has no 3–5 cap. Twenty learn-more links, fifty checkboxes, a feed of like buttons — all in budget, because each detail is small, brief and triggered by the user's own action.
4. **Frequency scales duration.** The more often a user triggers it, the shorter and quieter it gets: routine save success ~400ms, one-time payment 600–800ms; dense-feed like ~450ms, single product favourite 600ms; tab/nav icon swaps don't animate at all. Daily-driver motion must never make the user wait.
5. **Never animate everything.** Static text, static layout, non-interactive decoration stay still. If every element moves, nothing is emphasised and the page feels anxious. The details work because the surface around them is calm.
6. **Sequence feedback honestly.** Fill/colour/state first (≤100ms), craft detail second, celebration last. Loading states get show-delay + minimum-display gates so they never flash; errors appear inline after completion, not while typing.
7. **Check the neighbours.** One pointer-chaser per viewport region (tilt grid, avatar row, dock — not all three adjacent); one autonomous attention claim per viewport (organic shimmer *or* shimmer text, not both competing).

## Global tokens

Shared bands so details from different skills feel like one system. Individual skills may narrow these; they should not contradict them.

| Token | Band | Notes |
|---|---|---|
| Micro duration | **150–350ms** state swaps · **350–600ms** celebrations/entrances | Past 600ms at component scale feels like lag; past 800ms is a hero effect wearing a component's clothes. |
| Exit duration | **0.5–0.8× enter** | With easing direction flipped (in: ease-out, out: ease-in). |
| Stagger | **30–80ms** per item; line trail 60–120ms | Direction follows reading/causal order. |
| Easing set | Enter `cubic-bezier(0.22,1,0.36,1)` / `power3.out` · Exit ease-in · Pop `cubic-bezier(.34,1.56,.64,1)` / `back.out(1.4–1.7)` · Spring stiffness ~300, damping 18–30 | One set per product. Heart/particles deliberately use *different* curves; everything else shares. |
| Overshoot | Peak **~1.08–1.25×** target | ~10% past, then settle. Return has less or none. |
| Blur mask | **3–6px** swaps · up to ~15% of diameter for success pop | Resolves before motion settles; removed after. Cap 6px on small glyphs. |
| Press feedback | scale **0.92–0.96**, ~80–160ms | Touch's substitute for hover. |
| Hover lift | **−4 to −8px**, neighbours at ~0.45× falloff | Transform only; no layout shift, ever. |
| Touch target | **≥44×44px** (48dp Material) | Pad the control, not the glyph. |
| Focus ring | 2px solid, offset 2–4px, ≥3:1 | `:focus-visible` gets the same state as `:hover`, always. |

## Reduced-motion + accessibility floor

Non-negotiable for every skill in this layer; a detail that can't meet the floor doesn't ship.

- **`prefers-reduced-motion: reduce` removes the motion, never the information.** State changes become instant swaps (fill, text, count), entrances appear in final state, autonomous loops (shimmer, edge glow, idle drift) stop or park static, elastic/overshoot/shake/particles are deleted first. In JS, skip spawning entirely — don't spawn-then-hide.
- **Semantics before animation.** Real buttons/inputs with native behaviour; `aria-pressed` with a fixed label for toggles; `aria-live`/`role="status"` for state swaps, toasts and success (pre-mounted live regions); `aria-invalid` + `aria-describedby` for errors; `aria-busy` for skeleton regions. Decorative layers (particles, glare, arrows, ticks) are `aria-hidden`.
- **Focus parity.** Whatever hover does, `:focus-visible` does too. Focus is never stolen by toasts/success; menus return focus to their trigger on close; Esc dismisses overlays.
- **Never colour/motion alone.** Filled vs outline, tick presence, text message beside the field, count beside the heart — every animated state has a static redundant cue, legible in a screenshot.
- **Contrast in motion.** Check text contrast mid-animation (under glare peak, half-filled pill, blurred crossfade midpoint), not just at rest. Glyphs ≥3:1, text ≥4.5:1.
- **Forced-colors mode** survives: ticks, borders and focus rings map to `CanvasText`/`Highlight` where the skill specifies.
- **No flashes.** Nothing strobes; shimmer is a slow sweep, success blur resolves once. Keep well clear of photosensitivity thresholds.

## Combination with hero effect skills

- **Separate budgets.** Hero layer: 3–5 effects per page, one hero, one heavy (WebGL/scroll) effect, max 2 pinned sections — unchanged. Micro layer: many per page, one detail per component. Neither budget spends the other.
- **Identity first.** `design-md` (or colour/font skills) sets tokens — colour, type, radius, motion character; this layer spends them at component scale. A quiet editorial identity gets the calm ends of every band (longer laps, smaller overshoot, single-colour particles); a playful identity gets the expressive ends.
- **Don't stack spectacles.** A tilting hero card doesn't also need organic shimmer; a magnetic CTA may grow its arrow only if label parallax is dropped; image-trail/particle heroes don't run over interactive component grids.
- **Entrances hand over to craft.** Hero reveals (`mask-reveal`, `text-reveal`, scroll effects) bring content in once; micro details handle everything the user does *after* arrival. Re-triggering entrances on scroll-up while components also animate is double motion — entrances fire once.
- **Performance is shared.** Blur masks, goo filters, backdrop frost and blend-mode glare are all paint; budget them across layers. Transform/opacity is the default currency; anything else must justify itself per skill.

## Do / Don't

- ✅ Do audit components and route each to its skill before building; load only the skills the page uses.
- ✅ Do apply the nine principles where no dedicated skill exists — asymmetry, stagger, soft edges travel well.
- ✅ Do scale duration down as trigger frequency goes up; daily-driver motion is the quietest.
- ✅ Do keep state readable within ~100ms and let the show trail behind it.
- ✅ Do run the checklist below before delivering any UI.
- ❌ Don't ship layer 1 alone and call it finished — that is the exact failure this skill exists to prevent.
- ❌ Don't stack two craft details on one component, or animate static content for company.
- ❌ Don't bounce exits, ease-in explosions, shake with equal amplitude, or grow menus from screen centre.
- ❌ Don't let a detail shift layout, block the next tap, steal focus, or replay on render/scroll-in.
- ❌ Don't use shimmer text decoratively — it now reads as "AI is working"; misuse teaches users to ignore real status.

## Pre-delivery checklist

Run before delivering any UI built with this layer:

- [ ] Every interactive component audited against the routing table; each has **at most one** craft detail, or a deliberate reason for none.
- [ ] Enter/exit asymmetry present: exits faster, easing flipped, no bouncing out.
- [ ] Groups stagger with direction (30–80ms); nothing that should cascade moves as one block.
- [ ] State readable ≤100ms after every action; animation never gates the next input; rapid re-trigger interrupts cleanly.
- [ ] No layout shift from any detail (reserved slots, tabular numbers, skeleton geometry = content geometry).
- [ ] Hover states have `:focus-visible` parity; focus ring visible; Esc/return-focus correct on overlays.
- [ ] Toggle semantics correct (`aria-pressed` + fixed label; native checkbox; live regions pre-mounted, not shouting).
- [ ] Reduced-motion pass: every detail collapses to an instant, fully legible state; nothing half-drawn, nothing spawned-then-hidden.
- [ ] Touch pass: ≥44px targets, no hover dependence, first tap acts (never previews), press feedback present.
- [ ] Contrast checked mid-animation and in forced-colors where specified.
- [ ] Frequency check: the most-repeated action on the page is also the shortest/quietest detail.
- [ ] Neighbour check: one pointer-chaser and one autonomous attention claim per viewport region.
- [ ] Hero budget untouched: 3–5 effects, one hero — micro details didn't smuggle in a second spectacle.

## Source note

Built from Charles Liu's "20 High Craft Transitions AI Won't Do Unless You Ask" reel (item list and thesis) via per-item research against public equivalents — Codrops, GSAP/component libraries, design-system docs (Material, Radix, Chrome guidance). His implementations are not linked and are not claimed anywhere in this pack; every parameter in the 29 skills comes from the cited references or is labelled synthesis. Research verdicts: 19 new micro skills + 1 variant (3D tilt → component mode in `01-holographic-card`), 0 duplicates against the 45-effect library. Pack #7 added 10 more skills by the same method from Shiv's (@shiv.remastered) "11 More Microinteractions" Part 2 — his internals are likewise never claimed; its skeleton item was a duplicate of `skeleton-reveal` and landed as that skill's shape-morph variant instead of a new row.
