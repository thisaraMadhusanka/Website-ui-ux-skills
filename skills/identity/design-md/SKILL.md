---
name: design-md
description: "Route a project's visual identity through one DESIGN.md file \u2014 Google Labs' open format (alpha, Apache-2.0) of YAML design tokens plus Markdown prose \u2014 picked from 15 curated archetypes, forked, renamed, normalised to the canonical schema, linted with the official CLI, then paired with effect skills whose colours, type, radius, and timing rebind to its tokens. Use at the start of any website build, or when a page's effects look like unrelated demos, to set the identity layer before choosing effects. Hard limits \u2014 one system per project, never blend two archetypes, never ship a recognisable brand clone, never invent colours or brand motion the source file omitted."
---

# DESIGN.md Router — the Identity Layer

A `DESIGN.md` file describes a visual identity to coding agents: YAML tokens (the normative values) plus Markdown prose explaining why and how to apply them. It is Google Labs' open specification — version **`alpha`**, licence **Apache-2.0**, https://github.com/google-labs-code/design.md. Expect spec, schema, and CLI to change; alpha status is a working condition of this skill, not a footnote.

This skill is a **router, not an effect**. The 43 effect skills are the motion layer (mechanics: solvers, scrub, physics); this is the identity layer (values: palette, type, radius, density, motion character, voice). Effect recipes' hard-coded demo colours/fonts are placeholders to rebind to project tokens before shipping — unbound demos read as AI slop with good physics.

Per-archetype detail (source, licence, key tokens, fork steps) is in `references/archetypes.md` beside this file. Read it when picking.

## When to use

- At the start of any website build, before choosing effects: identity first, then let it ration and colour the effects.
- When effects look good alone but incoherent together — the usual cause is five demo palettes, not five bad effects.
- When an agent builds/extends a site across sessions: the file is persistent, structured identity memory.
- When forking a known design language (dark dev-tool, warm editorial, neon tech…) without copying a brand.

## When NOT to use

- To blend two archetypes "best of both". One DESIGN.md per project; a single-token borrow needs a written reason in Overview prose, and borrowing a signature colour is how clones happen.
- To ship a Tier B brand reference recognisably — name, logo-ish tokens, signature colour trio, proprietary font. No archive licence covers that (see Legal guardrails).
- As a substitute for effect skills' researched parameters. Tokens set character (420ms house timing, 0px radius); they don't override solver stability numbers or a scrub's researched band.
- When a maintained design system already exists in another format — convert deliberately (CLI exports Tailwind/DTCG) instead of keeping two sources of truth.

## Reference examples (researched 2026-12-11)

- **Official spec** — https://github.com/google-labs-code/design.md : README + full `docs/spec.md` + `examples/atmospheric-glass/DESIGN.md` opened in full; all schema/CLI facts below are from there. (Stitch origin unverified from primary pages; two other official examples are third-party-corroborated names, contents not opened.)
- **Tier A originals** — freedesignmd.com, site-stated MIT/commercial/no attribution, Google Fonts throughout; 8 curated from 31 systems, every file fetched.
- **Tier B brand references** — oh-my-design.kr (MIT project; unofficial reconstructions) ×5, webdesignhot.com ×2 (no licence — reference-only), OpenDesignMD Stripe cross-check. Every file fetched.
- **Dialect warning:** no source is exactly canonical (freedesignmd/v2, oh-my-design near-canonical, webdesignhot/0.2). Normalise keys (step 4) before linting/exporting.

## Design tokens — the canonical schema

Tokens live in YAML front matter **or** interleaved fenced ` ```yaml ` blocks in the relevant `##` section, or both; all blocks merge into one tree and each top-level key may be defined **at most once** — a duplicate is an error. An optional `#` h1 is not parsed as a section.

| Group | Rules that bite |
|---|---|
| `version` / `name` / `description` / `omitted` | `name` is the only metadata key not marked optional; version string is `"alpha"`. `omitted:` (strings or `{section, reason}`) silences missing-section warnings. |
| `colors` | Optional `light`/`dark` sub-maps (no theme key). At least `primary` required; recommended `primary, secondary, tertiary, neutral, surface, on-surface, error`. Hex recommended; any CSS colour allowed, converted to sRGB for contrast checks. |
| `typography` | Levels (most systems 9–15: `headline-display`, `headline-lg/md`, `body-lg/md/sm`, `label-lg/md/sm`). Exactly 7 fields: `fontFamily, fontSize, fontWeight, lineHeight, letterSpacing, fontFeature, fontVariation` — no `fontStyle`/`textTransform`. |
| `rounded` | Recommended `none, sm, md, lg, xl, full` (e.g. `full: 9999px`). |
| `spacing` | Dimensions or unitless numbers (`columns: 12`); keys like `base`, `xs`–`xl`, `gutter`, `margin`. |
| `motion` | Purpose-named, **no nested-group form**. Exactly 3 fields: `duration, delay, timingFunction`. Recommended `state-change` (spec example 100ms ease-out), `surface-enter` (250ms `cubic-bezier(0.2, 0, 0, 1)`), `surface-exit` (150ms `cubic-bezier(0.3, 0, 1, 1)`). |
| `components` | Variants are **sibling keys** (`button-primary-hover`), never nested states. Closed list of 8 properties: `backgroundColor, textColor, typography, rounded, padding, size, height, width`; unknown (e.g. `borderColor`) = accept with warning. "Actively evolving" per spec. |

- **Types:** Dimension = number + `px`/`em`/`rem` only (no `%`/`vw`/`clamp()`); Duration = **`ms` only**.
- **References:** quoted curly-brace dot path — `"{colors.tertiary}"` — to a primitive, not a group (composites like `{typography.label-md}` allowed in `components`). No `$ref`/`var(--...)`. Prose external refs: code span `` `@<path>[#<fragment>]` ``; escaping the DESIGN.md directory is an error.
- **No token groups** for elevation/shadow, border, breakpoints, zIndex — elevation is prose-only. Flat/grouped name collisions are a linter error.
- **Prose sections, exact order (10):** Overview → Colors → Typography → Layout → Elevation & Depth → Shapes → Motion & Micro-interaction → Voice & Content Strategy → Components → Do's and Don'ts (aliases in research file). All omittable via `omitted:`; order is warning-severity; duplicate heading = error. Motion prose must cover what moves / what does not, rhythm, easing intent, restraint.

## Archetype picker — 15 curated systems

Tier A = originals, MIT, ship-safe after rename. Tier B = brand references, **fork-and-rename only**. Lanes with one of each are alternatives. Detail: `references/archetypes.md`.

| # | Lane | System | Default | Primary | Base motion |
|---|---|---|---|---|---|
| A1 | Luxury/premium | Champagne Foundry | dark | gold `#c9a24b` | 420ms |
| A2 | Brutalist/raw | Null Grid | light | `#000000` | 120ms |
| A3 | Neon/tech | Arcade Night | dark | magenta `#ff3fd0` | 200ms |
| A4 | Playful consumer | Neo Memphis | light | `#d62839` | 240ms |
| A5 | Warm organic | Soft Linen | light | sage `#566a4f` | 400ms |
| A6 | Editorial serif | Warm Editorial | light | oxblood `#8a2a1c` | 220ms |
| A7 | Minimal light | Minimalistic | light | ink `#1d1d1f` | 320ms |
| A8 | Dark product | Linear Orbit | dark | indigo `#5e6ad2` | 180ms |
| B1 | Minimal light SaaS | Notion (ref) | light | `#0075de` | none in file |
| B2 | Dark dev-tool | Linear (ref) | dark | indigo `#5e6ad2` | none in file |
| B3 | Fintech/trust | Stripe (ref) | light | indigo `#533afd` | none in file |
| B4 | Editorial | WIRED (ref) | light | link blue `#057dbc` | 150ms |
| B5 | Fashion/luxury quiet | Aesop (ref) | light | none saturated | 240ms |
| B6 | Playful marketplace | Airbnb (ref) | light | Rausch `#ff385c` | none in file |
| B7 | Warm | Claude (ref) | light | terracotta `#c96442` | none in file |

Pick by lane + mode + motion character (Tier A base motion 120–420ms = house-timing spread). A7 (Apple-like) and A8 (echoes Linear) need accent/name shifts despite MIT — highest rename priority. Only the two webdesignhot Tier B files carry motion tokens; oh-my-design files omit motion deliberately — effect layer supplies timing, recorded as the fork's choice.

## Build recipe — pick → fork → rename → normalise → lint → apply → pair

1. **Pick one archetype** by lane, mode, motion character. Tier A to ship near as-is; Tier B only as structural reference.
2. **Fork** as project `DESIGN.md`; record provenance (URL, date, licence, dialect) — Tier A files carry no licence field. Scope-bounded sources need an explicit choice (Stripe Docs vs marketing, never merged).
3. **Rename + de-brand** per fork note: new `name`, strip logos/logo-ish tokens, shift signature colour, substitute fonts, drop foreign signature moves.
4. **Normalise dialect → canonical** before linting/exporting:
   - *freedesignmd/v2:* `radius`→`rounded`; `type` roles→`typography` (add `fontFamily`); light/dark roles→`colors.light.*`/`colors.dark.*` with `primary`; `shadow`/`layout`/`extras`→Elevation/Layout prose; motion→`motion` tokens in `ms`.
   - *oh-my-design:* fold `fonts:` into `typography.*.fontFamily`; add `px` units to spacing; relocate extra component keys (variants become sibling keys); extra prose into canonical sections or keep (unknown sections preserved, not an error).
   - *webdesignhot/0.2:* `radius`→`rounded`; `bg/brand/text`→`surface/primary/on-surface` (its `aliases:` helps); nested `scale:`→flat `typography` with `fontFamily` + `px`; strip metadata keys or accept `unknown-key` warnings.
   - *Everywhere:* `px/em/rem` and `ms` only, `{path.to.token}` references to primitives, one definition per top-level key, canonical section order, omissions in `omitted:`.
5. **Lint** (below), record CLI version + result. Fix errors; fix `contrast-ratio`/`missing-primary`/`missing-typography` warnings; `orphaned-tokens` is expected pre-pairing — re-lint after, orphans should shrink.
6. **Apply tokens:** bind chrome/components first, verify contrast pairs, write the fork's Motion + Do's and Don'ts prose.
7. **Pair 3–5 effects** via the mapping table: one hero, one heavy max, pointer-chasers never share a viewport, max 2 pins, plus identity rules below.

### Official CLI (exact commands, README on `main`)

npm package **`@google/design.md`**. Bins `design.md` / alias **`designmd`** (use alias on Windows and in package.json scripts: `npx -p @google/design.md designmd lint DESIGN.md`). Path or `-` (stdin); JSON output default. Exactly four subcommands — no `init`/`import`/`generate`/`validate`. API: `import { lint } from '@google/design.md/linter'`.

```bash
npx @google/design.md lint DESIGN.md
# --format json only; {findings, summary}; exit 1 on errors. broken-ref (error);
# missing-primary, contrast-ratio (WCAG AA 4.5:1), orphaned-tokens, missing-typography,
# section-order, unknown-key, token-like-ignored (warnings); 3 info rules.
npx @google/design.md diff DESIGN.md DESIGN-v2.md   # token diff + regression; exit 1 on regression
npx @google/design.md export --format css-tailwind DESIGN.md
# --format: json-tailwind | css-tailwind (Tailwind v4 @theme vars) | tailwind | dtcg. Exit 0 always.
npx @google/design.md spec [--rules] [--rules-only] [--format markdown|json]
```

**Alpha drift:** spec on `main` is ahead of the published CLI (reported 0.4.0, 2026-07-27, 8 sections/5 groups — **unverified**, npm 403; README's `diff` example omits `motion`). **Pin/record CLI version with lint results**; never delete spec-current content for an old CLI. CSS vars exist only in the Tailwind v4 export (standalone `css-vars` claim unverified).

### Worked mini example — fork, normalised, consumed

A5 Soft Linen forked/renamed (archetype values; name + house timing are the fork's recorded choices):

```markdown
---
version: "alpha"
name: "Kumbuk Studio"
colors:
  surface: "#f6f1e8"
  on-surface: "#2e2a24"
  primary: "#566a4f"
  dark:
    surface: "#1d1b18"
    primary: "#a5bb9b"
typography:
  headline-display: { fontFamily: "Fraunces", fontSize: 84px, fontWeight: 400 }
  body-md: { fontFamily: "DM Sans" }
rounded: { md: 12px, lg: 20px }
spacing: { margin: 24px }
motion:
  state-change: { duration: 220ms }
  surface-enter: { duration: 400ms }
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.surface}"
    rounded: "{rounded.md}"
omitted:
  - { section: "Voice & Content Strategy", reason: "Voice rules live in the project brief." }
---

## Overview
Warm organic identity forked from Soft Linen (freedesignmd.com, MIT per site,
fetched 2026-12-11), renamed; sage shifted to the studio's own earth tone
before shipping. Quiet system: light effects only unless justified here.

## Colors
Oat surface, warm ink, one sage accent. No second hue — effects get sage
at documented opacities, never a rainbow.

## Motion & Micro-interaction
Soft fades at the house timing above. Body text and captions do not move.
Reduced motion: fades instant, no scrubbed heroes.
```

Effects read the same values the linter checked:

```css
:root { --color-surface:#f6f1e8; --color-on-surface:#2e2a24; --color-primary:#566a4f; --radius-lg:20px; }
.hero { background: var(--color-surface); color: var(--color-on-surface); }
.hero h1 { font-family: "Fraunces", serif; }         /* typography.headline-display */
.stacking-card { border-radius: var(--radius-lg); }  /* radius character transfers */
```

```js
const house = { stateChange: 220, surfaceEnter: 400 }; // motion.* durations, ms
const revealSeconds = house.surfaceEnter / 1000;       // hero entrance ≈ surface-enter
```

## Token-to-effects mapping

**DESIGN.md owns identity values; effect skills own mechanics.** Canonical names below; dialect files map through step 4 first.

| Effect need | Token | Rule |
|---|---|---|
| Hero/page background | `colors.surface` (light/dark sub-maps) | Canvas effects (fluid, particles, tunnels, grain) composite over this, not demo black/white. Dark group decides dark-only effect eligibility. |
| Ink/headline colour | `colors.on-surface` | Liquid-ink wordmark, scramble, split-flap, captions; inverted states swap surface/on-surface. |
| Accent: dye, glow, particles, trail, flood | `colors.primary`, then `tertiary` | One brand colour at low strength is already the fluid-sim rule; two-hue = primary + tertiary, never rainbow. Flood colour must become the destination surface. |
| Cards/tiles | `colors.surface` variants, `components.*.backgroundColor` | Frosted-glass tiles, stacking cards, product-flip faces, sticker boards; keep `textColor` pairs together for contrast lint. |
| Display type | `typography.headline-display`/`headline-lg` | Scramble, text roll, scroll text reveal, split-flap, layered-reveal headlines. Monospace needs use the system's mono/label face if named, else flag — never a silent demo font. |
| Body/label type | `typography.body-md`, `label-md` | Captions, agentic-build name tags, live-design-file labels; Voice prose governs copy. |
| Radius | `rounded.md`/`lg`, `rounded.full` pills | Holographic card, product flip, stacking cards, cover flow, magnetic button. 0px systems get square effects — rounded there is a tell. |
| Density | `spacing.gutter`/`margin`, Layout rhythm | Pin runways/caption zones scale with density: dense (Linear, Null Grid) tighter; airy (Soft Linen 144px) more scroll room. |
| Motion character | `motion.state-change`; `surface-enter`/`exit` | Micro-interactions bend to `state-change`, hero entrances to `surface-enter`. Character too: Null Grid linear → flourishes justify themselves; Neo Memphis overshoot licenses elastic; Arcade `steps()` stepped reveals; Champagne 420/900ms slow heroes. |
| Elevation/shadow | Elevation prose (no token group) | Flat systems (Notion, Airbnb) forbid shadow-heavy effects; hard-offset systems (Null Grid, Neo Memphis) require offset-not-blur. |
| Voice | Voice prose + Do's and Don'ts | Effect copy follows voice; Do's/Don'ts can veto an effect outright. |

Hard rules: **no invented colours** (token or documented derivation only; one accent in, one accent out); **motion absence is information** (Tier B without motion tokens → effect defaults, recorded in the fork); **contrast pairs travel together**, including mid-effect states (ink-inverted glyphs, flood-covered text).

## Mobile / responsive identity

- No breakpoint token group — responsive behaviour is Layout prose + effects' own mobile replacements. State density/type changes in Layout prose; dialect `default_mode` becomes an Overview statement after normalisation.
- Dark-only effects need a dark system/section on mobile too. Radius, shadow character, house timing don't change at small widths — composition does.

## Accessibility

- Keep component bg/text pairs together so `contrast-ratio` (WCAG AA 4.5:1) checks real pairings, including effect-created states (inverted glyphs, flood-covered text, captions over imagery).
- Motion prose states restraint + `prefers-reduced-motion` behaviour; effect skills' own gates apply unchanged — identity never licenses weakening them. Quiet identities ration effects; heavy heroes need justification.
- Proprietary font named but not loaded = silent fallback + metric shift. Substitute explicitly.

## Performance

- One file + a lint run; no runtime cost. Its job is rationing (one hero, one heavy effect, identity vetoes). Lint/export at build time, pin CLI version, re-lint on upgrade; shrinking `orphaned-tokens` after pairing proves consumption.
- Tier A fonts are Google Fonts; load only families/weights the fork names.

## Legal guardrails

Practical guidance, not legal advice.

- **Tier B clones:** archive may be MIT, but name/logo/signature colours/trade dress/custom fonts belong to the company. Mandatory: rename; strip logo-ish tokens (Bélo, starburst, masthead, mesh-as-logo); shift signature colour (Rausch `#ff385c`, indigo `#5e6ad2`, terracotta+parchment, ivory+charcoal+sand, blurple/mesh); keep only structural language.
- **Tier A originals:** MIT per site — still rename, keep provenance, shift A7/A8 accents.
- **Fonts:** never ship NotionInter, Berkeley Mono, Söhne, WiredDisplay/BreveText/Apercu/WiredMono, Suisse Int'l, Airbnb Cereal, Anthropic Sans/Serif (no grant found). Use named/fork substitutes (Fira Code, Inter, Manrope, Source Serif 4/Newsreader, Playfair/Lora/JetBrains sets); check licences; never label a fallback with a brand font's name.
- **Redistribution/honesty:** no attribution required, provenance notes still mandatory (internal). Don't republish webdesignhot text or mirror galleries. Brand files are unofficial reconstructions — never present forked tokens as official or claim omitted patterns (Notion workspace UI, Stripe marketing from Docs file, invented motion).

## Failure modes

- **Dialect file straight into linter** → `unknown-key` warnings, `radius` ignored, typography falls back. Fix: step 4, always.
- **Alpha drift** → motion/Voice warned/ignored by older CLI, `diff` may miss motion. Fix: pin CLI version, re-lint on upgrade.
- **Recognisable clone / silent font substitution / invented brand motion** → legal risk, metric drift, false attribution. Fix: Tier B gate, explicit substitutes, effect defaults recorded as fork's own.
- **Two systems blended** → incoherent identity, broken contrast. Fix: one archetype.
- **Illegal units** (`%`, `vw`, `clamp()`, `s`) → parse/lint problems. Fix: px/rem/ms in normalisation.
- **`orphaned-tokens` as error** → deleting tokens effects will consume. Fix: re-lint after pairing.

## Do / Don't

- ✅ Pick identity before effects; let quiet systems ration heavy effects.
- ✅ Rename every fork and shift signature colours; normalise before linting; pin CLI version; record provenance.
- ✅ Rebind every effect's demo palette/type/radius/timing to tokens before shipping.
- ❌ Blend archetypes or borrow a signature colour "just for the hero".
- ❌ Ship a recognisable clone, proprietary font, or fallback labelled as a brand font.
- ❌ Invent colours, motion scales, or patterns the source omitted.
- ❌ Delete spec-current content (motion, Voice) to silence an older CLI.

## Combination notes

- Pairs with **every** effect skill, replaces none: 3–5 per page (one hero, one heavy, pointer-chasers never share a viewport, max 2 pins), bound via the mapping table.
- Identity rations the menu: quiet systems (A5, A6, B4, B5, B7) → light effects (mask reveal, restrained scramble, product flip, brushstroke); loud (A2, A3, A4) license heavy heroes (fluid sim, scroll-driven-3d, endless panels, liquid ink). Heavy-on-quiet needs written justification.
- Radius/shadow/motion character transfer unchanged; Voice governs copy; Do's/Don'ts can veto. On conflict: mechanics win on numbers, identity wins on whether the effect runs.

## What changed from the gallery pitch

Researched corrections (evidence: `research/design-md-research.md`, 2026-12-11): Google Labs' open alpha format, not a gallery invention; galleries are reconstructions in three dialects, none canonical — normalisation is mandatory. Tokens aren't front-matter-only. Spec on `main` is ahead of the published CLI (version unverified — npm 403), so pin versions. Gallery counts measure extraction automation, not curation — hence 15 fetched archetypes. Archive MIT doesn't license brand identity inside a file. Confirmed: one file carries a whole identity; `lint`/`diff`/`export`/`spec` are the CLI's whole surface.
