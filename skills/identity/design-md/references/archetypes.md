# DESIGN.md archetypes — curated reference (15)

Distilled from `research/design-md-research.md` (checked 2026-12-11). Every
file below was fetched in full; no snippet-only entries, no invented tokens.
None of the three sources is exactly canonical dialect — normalise keys to
the canonical schema (SKILL.md workflow step 4) before linting/exporting.
One archetype per project; lanes with a Tier A and Tier B entry are
alternatives, never blends.

## Tier A — originals, MIT, ship-safe after rename (freedesignmd.com)

Site-stated licence: "Free forever · MIT", commercial use, no account, no
attribution required. Raw files carry no licence field — keep a provenance
note (source URL + date + "MIT per freedesignmd.com") when vendoring. All
fonts are Google Fonts (`google_fonts_url` in every file). Every file has
light + dark roles and a declared `default_mode`; dialect is
`schema: "freedesignmd/v2"`.

### A1 Champagne Foundry — luxury/premium, dark default
- Source: https://freedesignmd.com/system/champagne-foundry.md · Licence: MIT per site
- Key tokens: dark bg `#0d0c0a`, text `#f1e9d6`, primary gold `#c9a24b`, `gold-foil` gradient extra; light bg `#f7f2e6`, primary `#6b4f12`. Cormorant Garamond display 104px/500, Jost body/labels (11px, 0.22em, uppercase), IBM Plex Mono. Radius 0–4px; section-y 120px. Motion 120/240/420/900ms — slowest in set.
- Fork: rename, shift gold hue + foil stops, drop jewellery-specific signature lines unless actually jewellery.

### A2 Null Grid — brutalist/raw, light default
- Source: https://freedesignmd.com/system/null-grid.md · Licence: MIT per site
- Key tokens: pure `#ffffff`/`#000000` (dark = exact inversion), status colours only (`#d40000`, `#ffd400`, `#006b2e`). Archivo 112px/800, Azeret Mono. Radius 0, gutter 0, section-y 0, 2px rules, hard offset shadows. Motion 0/80/120/200ms linear, reveal 0 — deliberately near-absent.
- Fork: rename; add one owned accent (red is reserved for faults) or it reads as generic Swiss template; keep zero-radius + visible grid.

### A3 Arcade Night — neon/tech, dark default
- Source: https://freedesignmd.com/system/arcade-night.md · Licence: MIT per site
- Key tokens: dark bg `#0a0618`, text `#f0eaff`, magenta `#ff3fd0`, cyan `#7af3ff`, scanlines extra at 4%. Silkscreen display, Chakra Petch body, Share Tech Mono. Radius 0–8px + 6px chamfers; glow shadows. Motion 60/120/200/400ms, `steps(6, end)`.
- Fork: rename; swap at least one of magenta/cyan; drop Silkscreen + scanlines for non-retro products; watch glow contrast.

### A4 Neo Memphis — playful consumer, light default
- Source: https://freedesignmd.com/system/neo-memphis.md · Licence: MIT per site
- Key tokens: cream `#fff6df`, ink `#1b1530`, primary `#d62839`, accent `#ffd23f`, confetti `#d62839 #ffb020 #1fa584 #2b59d9 #8a4fd6`. Fredoka display, Nunito body 17px. Radius 8–28px, 2.5px ink outlines, hard offset shadows. Motion 80/140/240/520ms, overshoot `cubic-bezier(0.34,1.56,0.64,1)`.
- Fork: rename; re-pick confetti around own primary; keep ink outline + hard shadow; tone shapes down for adult consumer use.

### A5 Soft Linen — warm organic, light default
- Source: https://freedesignmd.com/system/soft-linen.md · Licence: MIT per site
- Key tokens: bg `#f6f1e8`, text `#2e2a24`, sage primary `#566a4f`; dark bg `#1d1b18`, primary `#a5bb9b`. Fraunces display 84px/400, DM Sans body. Radius 4–20px, tonal layering, section-y 144px (airiest). Motion 120/220/400/700ms soft fades.
- Fork: rename; shift sage to own earth tone (clay/moss/ochre), retint oat background. Fraunces also headlines A6 — differentiate weight/optical cut.

### A6 Warm Editorial — editorial serif, light default
- Source: https://freedesignmd.com/system/warm-editorial.md · Licence: MIT per site
- Key tokens: paper `#f6f0e4`, ink `#231c14`, oxblood `#8a2a1c`; dark primary `#e07a5f`. Fraunces 84px/500, Source Serif 4 body 18px/1.65, DM Mono datelines. Radius 2–6px, "always rule, never box", 66ch measure. Motion 80/140/220/420ms restrained — heavy WebGL fights this identity.
- Fork: rename to publication's name; change ink hue (forest/navy/aubergine); keep serif body + rule structure.

### A7 Minimalistic — minimal light, light default
- Source: https://freedesignmd.com/system/minimalistic.md · Licence: MIT per site
- Key tokens: white `#ffffff`, ink `#1d1d1f`, muted `#f5f5f7`, blue accent `#1e6ef4`/`#0b57d0`, Liquid Glass extras. Inter display 72px/500 (never bold), body 17px. Radius 10–28px concentric, capsules, section-y 144px. Motion 120/200/320/600ms; glass blur(24px) saturate(180%) on controls only.
- Fork: **highest rename priority** — openly Apple-like, and the file summarises a fuller external system. Rename, replace system-blue with owned accent, reconsider Inter-only type; keep glass-on-controls as technique, not brand.

### A8 Linear Orbit — dark product, dark default
- Source: https://freedesignmd.com/system/linear-orbit.md · Licence: MIT per site
- Key tokens: dark bg `#08090a`, text `#f7f8f8`, indigo `#5e6ad2`, hairlines `rgba(255,255,255,0.08)`. Inter Tight display 64px/600, Inter body 14px, Fira Code mono. Radius 4–14px, dense product density (240px sidebar, 40px rows). Motion 80/120/180/320ms snappy.
- Fork: rename and shift indigo — name + `#5e6ad2` on near-black is a direct nod to Linear; hairlines + small tight type are generic dark-SaaS language.

Second-wave candidates from the 31-system catalogue: Acid Chrome (louder
neon), Liquid Metal (chrome), Maison Folio (fashion luxury), Wanderstay
Rentals (warm commerce), Magazine Bold (loud editorial), Dark Terminal /
Obsidian Glass (dark alternates), Aurora Glass (soft glass).

## Tier B — brand references, fork-and-rename only (never ship as-is)

oh-my-design is MIT as a project, but raw files carry no licence line and
the site states files are unofficial reconstructions and "the designs belong
to their companies" — MIT covers the archive/tooling, not the brand identity
inside a file. Webdesignhot files state no licence/disclaimer — reference
only, do not redistribute file text. Motion tokens exist only in the two
webdesignhot files; oh-my-design files deliberately omit motion — never
invent brand motion.

### B1 Notion — minimal light SaaS
- Source: https://oh-my-design.kr/notion/design.md · Licence: MIT archive; identity belongs to Notion
- Key tokens: primary `#0075de`, canvas `#ffffff`, ink `#000000`, muted `#615d59`, whisper borders. NotionInter (96px/600 hero; fork substitute Inter, near-lossless). Radius 8px controls / 12px cards; compact 4–24 spacing, flat, no shadow. No motion tokens.
- Fork: rename, strip name/logo/block iconography, shift action blue, Inter for NotionInter; keep white canvas + flat whisper borders. Alternative to A7.

### B2 Linear — dark dev-tool
- Source: https://oh-my-design.kr/linear.app/design.md · Licence: MIT archive; identity belongs to Linear
- Key tokens: canvas `#08090a`, text `#f7f8f8`, muted `#8a8f98`, identity indigo `#5e6ad2` (not CTA fill — primary action is steel `#e5e5e6` pill). Inter Variable + Berkeley Mono (proprietary; substitute Fira Code). Radius 6/8px, pill public actions; dense luminance-step hierarchy. No motion tokens.
- Fork: rename, strip name/logo, move indigo to own accent, Fira Code swap; keep neutral dark ladder + pill CTA. Same lane as A8 — B2 is the measured original A8 echoes.

### B3 Stripe — fintech/trust
- Sources: https://oh-my-design.kr/stripe/design.md + cross-check https://opendesignmd.com/designs/stripe/ · Licence: MIT archive / unstated; identity belongs to Stripe
- Scope caveat: oh-my-design file is Docs-only (canvas `#ffffff`, ink `#414552`/`#1a2c44`, link `#5469d4`, accent `#533afd`, system font stack, radius 4/6/8px, no mesh/Söhne — explicitly refuses wordmark blurple `#635bff`). OpenDesignMD marketing system: indigo `#533afd`, ink navy `#0d253d`, gradient mesh with ruby/magenta stops, Söhne 300 display (proprietary; substitute Inter 300 + `ss01`), pill buttons, cards 12px, tabular numerals. No motion tokens.
- Fork: pick Docs or marketing, never merge silently. Rename, strip wordmark, shift accent hue, redesign mesh palette, replace Söhne; keep navy-on-white trust structure + tabular figures.

### B4 WIRED — editorial
- Source: https://www.webdesignhot.com/design.md/wired/ · Licence: none stated — reference only
- Key tokens: `#ffffff`/`#000000`, text `#1a1a1a`, single link blue `#057dbc` (hover only), zero shadows, radius 0. Four proprietary faces (WiredDisplay, BreveText, Apercu, WiredMono); substitutes Playfair/Libre Caslon, Lora/Source Serif 4, Inter/Work Sans/Manrope, JetBrains/IBM Plex/Space Mono. Dense newsstand grid, hairline rules. Motion 120/150/200ms `cubic-bezier(0.4,0,0.2,1)`, colour-swap hover only.
- Fork: rename, strip masthead/logo/section names, substitute all faces, shift/drop link blue; keep 0px corners + mono kickers. Colder/harder sibling of A6.

### B5 Aesop — fashion/luxury, quiet
- Source: https://www.webdesignhot.com/design.md/aesop/ · Licence: none stated — reference only
- Key tokens: ivory `#fffef2`, sand `#f7ecdd`, charcoal `#333333`, no saturated accent. Suisse Int'l (commercial) at small scale (h1 36px/400, body 12–14px); substitute Inter/Helvetica Neue. Radius 0, very spacious, tonal depth only. Motion 150/240/320ms standard easing.
- Fork: rename, strip name/wordmark/apothecary cues, retune the ivory+charcoal+sand trio to own paper tone, replace Suisse Int'l; keep small type + whitespace-as-material. Quiet counterpart to A1.

### B6 Airbnb — playful consumer/marketplace
- Source: https://oh-my-design.kr/airbnb/design.md · Licence: MIT archive; identity belongs to Airbnb
- Key tokens: Rausch `#ff385c` identity accent, canvas `#ffffff`, ink `#222222`, divider `#dddddd`. Airbnb Cereal VF (not redistributable; substitute Manrope/Inter). Radius 8/12/20/32px, pill search — friendliest geometry. Photo-led, flat neutral chrome. No motion system (one pressed `scale(0.95)` observed).
- Fork: rename, strip name/Bélo, **move Rausch** (most recognisable token), replace Cereal; keep pill search + rounded cards + photo-first. Commercial sibling of A4.

### B7 Claude — warm
- Source: https://oh-my-design.kr/claude/design.md · Licence: MIT archive; identity belongs to Anthropic
- Key tokens: parchment `#f5f4ed`, ink `#141413`, terracotta `#c96442`, warm sand `#e8e6dc`. Anthropic Serif + Anthropic Sans (no licence grant found; substitutes Source Serif 4/Newsreader + Inter). Radius 6/8/12px, cards 24/32px; white cards on parchment, 20px body. No motion tokens.
- Fork: rename, strip names/starburst, shift terracotta + parchment (the trio reads as Claude instantly), replace both faces; keep warm-neutral canvas + serif/sans cadence. AI-product sibling of A5.
