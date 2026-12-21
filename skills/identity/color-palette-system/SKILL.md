---
name: color-palette-system
description: "Choose, build, and apply a colour palette for any surface \u2014 website, social post/thumbnail, branding, packaging, graphics \u2014 for any country or market worldwide. Use when a brand + business needs colours, when a design's colours clash or read as generic, or before feeding palette tokens into design-md. Always establish the target market first: colour meaning is regional (white = purity in the West, mourning in much of Asia; red = luck in China, danger/debt in the West). Hard limits \u2014 max ~3 colours plus neutrals, WCAG AA contrast (4.5:1 normal text, 3:1 large/UI) is mandatory and overrules taste, never encode meaning by colour alone, and present 2\u20133 options (safe / differentiated / bold), never one palette as the only answer."
---

# Colour Palette System

A decision system for colour: psychology as starting hypotheses, harmony geometry for
hue choice, proportion and value for whether it actually looks good, and contrast rules
as the hard floor. It serves every surface the same way — the palette is chosen once as
roles (primary / secondary / accent / neutral / background), then applied at different
proportions to web, posts, branding, and print.

This skill is a **system, not an effect**. It feeds the identity layer: its output
becomes the `colors` tokens in a `design-md` file, and it pairs with
`font-pairing-system` (type carries hierarchy, colour carries mood and action).
Per-industry worked palettes with computed contrast ratios are in
`references/industry-palettes.md` beside this file — read it when picking a starting
point.

**Scope is worldwide.** The same workflow serves a brand in any country — Colombo,
Dubai, Seoul, São Paulo, Berlin, Lagos. What changes by market is not the method
(psychology hypotheses → harmony → proportion → contrast floor) but the *meaning*
layer: hue associations, religious/cultural taboos, competitor conventions, and
viewing conditions are regional. Sri Lanka appears below as one region among many,
with the same depth given to East Asia, the Middle East, Latin America, Africa,
Southeast Asia, and the West. Never assume the user's market — ask, or state the
assumption in the answer.

## When to use

- "Brand X, business Y — what colours?" (the core workflow below).
- A design whose colours clash, vibrate, look discount when they should look premium,
  or fail readability on a phone in sunlight.
- Starting any web/post/branding job, before layout: palette roles first, then design.
- Extending one brand colour into a full usable system (scale, dark mode, states).

## When NOT to use

- To justify a palette with pop-psychology stats ("red increases appetite 23%"). Those
  claims are weak/contested — see Honesty notes. Fit + consistency beat "correct hue".
- To recolour an established brand on taste alone. Colour ownership is built by
  repetition; change needs a positioning reason.
- As a substitute for contrast checking. A beautiful palette that fails AA is unfinished.
- Copying a competitor's exact palette (invisible) or breaking category convention
  without a reason (untrusted). Differentiate by shade/accent/proportion first.

## Reference examples (researched 2026-12-11)

- **NN/g colour guidance** — limit palette to ~3 colours + neutrals; 60-30-10
  proportion heuristic; little research proves a universal emotional effect of a hue,
  interpretation varies by culture.
- **Labrecque & Milne (2012, J. Academy of Marketing Science)** — hue maps to brand
  personality (red→excitement, blue→competence, white→sincerity,
  black/purple/pink→sophistication, brown→ruggedness), and **saturation + value matter
  as much as hue**: high saturation raises excitement, low saturation reads
  sincerity/sophistication, lighter reads more sincere. Fit/consistency predicts
  preference better than any single hue.
- **Cyr, Head & Larios (Int. J. Human-Computer Studies)** — colour appeal significantly
  drove website trust/satisfaction cross-culturally, preferences varying by culture.
- **Elliot & Maier (Annual Review of Psychology, 2014)** — the field is
  nascent/context-dependent; effects vary with saturation, brightness, category, culture.
- **Material Design 3 colour system** — seed colour → HCT tonal palettes → role mapping
  (light primary = tone 40, dark primary = tone 80); always pair a colour with its
  `on-` colour. Dark surface #121212/#1C1B1F, elevation by lightness.
- **WCAG 2.x (SC 1.4.1 / 1.4.3 / 1.4.6 / 1.4.11)** — the contrast thresholds and
  never-colour-alone rule in Accessibility below.
- **Madden, Hewett & Roth (2000, J. International Marketing)** — eight-country colour
  study (Austria, Brazil, Canada, Colombia, Hong Kong, China, Taiwan, US): blue was
  the most liked colour nearly everywhere, but countries clustered into greyscale-
  preferring (Hong Kong/China/Taiwan), chromatic/vivid-preferring (Brazil/Colombia),
  and intermediate (Austria/Canada/US) camps. No colour means the same thing
  everywhere; pretest meaning per market before standardising one palette globally.
- **Regional meaning guides** (LocaleMailer colour-by-culture guide, MediaLocalize
  localisation guide, ColorArchive cultural guide — search-snippet level, cross-checked
  against each other) — source of the region table below. Vendor percentage claims
  ("colour drives X% of purchases") from such pages are **not** repeated as fact.
- User's pointer: Threads **@colorsystembymariya** (Color Systems by Mariya) — profile
  verified, posts were **not readable** without a connected account. Nothing here is
  copied or attributed to her; this is built from the theory above.

## Colour psychology — starting hypotheses, not laws

Saturation and lightness flip meanings: saturated = energetic/cheap-or-bold;
desaturated = calm/premium; dark = serious/luxury; pale = gentle/clinical. Match the
hue to category convention (what the audience already learned), then control
saturation/value deliberately.

| Hue | Associations | Reach for it | Avoid / caution |
|---|---|---|---|
| Red | Excitement, urgency, sale, appetite (convention), speed | CTA/sale accents, food, sport, errors | Large calm/trust surfaces; red+green coding (CVD). South Asia: luck, bridal, celebration; West: danger/debt |
| Orange | Friendly energy, affordability, warmth | Friendly CTA, food, youth, value brands | Luxury primary (reads discount); large fields fatigue. Saffron = sacred in Hindu/Buddhist contexts — respect it |
| Yellow | Optimism, attention, caution, sunshine | Highlights, sale badges, kids; black-on-yellow = max legibility | Text on white (#FACC15 on white = 1.53:1); large saturated fields strain |
| Green | Nature, health, growth, go/success, freshness | Eco, health, organic, success states | Red-green status pairs; murky yellow-green in food/health |
| Blue | Competence, trust, calm, tech, cleanliness | Tech/SaaS, fintech, health, corporate | Food primary (few blue foods); cold navy overload with no warm accent |
| Purple | Creativity, luxury, spirituality; saturated = gaming, deep plum = luxury | Beauty, creative tools, gaming, premium differentiation | Conservative finance/law primary; purple text on black |
| Pink | Softness, care, play; hot pink = bold/pop | Beauty, wellness, kids, accent pop on dark | Assuming female audience = pink; pale pink text on white |
| Brown | Earthy, rugged, heritage, coffee/leather comfort | Coffee, bakery, outdoor, ayurveda, craft | Tech/clinical primary; brown+green/red coding collapses in CVD |
| Black | Sophistication, luxury, power, minimalism | Luxury, fashion, editorial, premium tech, text (near-black) | Pure #000 fields with white text (halation); kids/fun primary |
| White | Purity, cleanliness, space, sincerity | Backgrounds, health, minimal/premium | Sterile coldness for warm brands — use warm off-white. Mourning/devotion in Sri Lanka/India/China/Japan — respectful, not "empty" |
| Grey | Neutrality, professionalism, maturity; dullness in excess | Neutrals, text hierarchy, corporate | Low-contrast grey body text (#9CA3AF on white = 2.54:1 — the #1 palette failure) |
| Teal | Calm + fresh, modern health, tropical clarity | Health/wellness, travel, fintech differentiation | Teal+green status coding; murky teal on navy |
| Gold | Luxury, achievement, heritage, celebration | Premium accents/tiers, festive, tea/export | Gold text on white unless darkened (bronze #8A6D1F = 4.58:1 on #FAF7F0); flat yellow pretending to be gold |

## Colour meaning by region — check the target market

Associations below are well-established generalisations, not laws: meaning is
contextual (red = luck at Lunar New Year, urgency in a Chinese hospital), varies
within every region by country, religion, generation, and urban/rural audience, and
weakens as global brands normalise palettes. Use the table to avoid tone-deaf choices
and to borrow local meaning deliberately — never to stereotype a whole continent as
one rule. When in doubt for a specific market, say so and recommend a local check.

| Region | Strong positive / sacred | Use with care | Notes |
|---|---|---|---|
| Western (US/EU/AU/NZ) | Blue trust, white purity/clean, black luxury, green nature/money (US) | Red danger/debt/errors; yellow caution; purple premium but funereal in Italian theatre tradition | Default assumptions of most templates — do not export them unexamined |
| East Asia (China/Japan/Korea/Taiwan) | Red luck/prosperity/celebration (hongbao, weddings), gold wealth/premium, yellow imperial/sacred (China) | White mourning/death — avoid white-dominant gift/celebration design; black heavy/funereal in some contexts; green hat = infidelity idiom (China) | Greyscale-preferring cluster (Madden 2000): black/white score well; red CTA reads auspicious, not aggressive |
| South Asia (India/Sri Lanka/Nepal/Bangladesh/Pakistan) | Red bridal/luck/celebration, gold auspicious/wealth, saffron sacred (Hindu/Buddhist), green Islam/prosperity/nature | White mourning/widowhood (traditional Hindu) yet also Buddhist purity/devotion — context decides; saffron is never "just orange" | Sri Lanka: flag palette (maroon+gold, orange, green) carries ethnic/religious meaning — borrowing signals national identity, never random decoration. Vesak/Poson = white + soft gold; Avurudu = festive saturation + gold. India is religiously diverse — green/saffron read differently by audience |
| Middle East / MENA (Gulf, Levant, North Africa) | Green Islam/reverence/trust, white purity/peace (not mourning), gold premium/celebration, black modern/luxury | Yellow mourning in parts of Egypt; red danger/caution (also courage); careless use of sacred green reads tone-deaf | White+gold is a safe premium register (Ramadan campaigns); Arabic is RTL — layout direction flips with the palette decision |
| Latin America (Brazil/Mexico/Colombia/Argentina…) | Bold warm saturation, red passion/energy, vibrant multi-hue festivity | Purple mourning/death (Brazil, parts of Mexico) — avoid for celebration/promo there; yellow death association in Mexican Día de los Muertos context | Chromatic-preferring cluster (Madden 2000): vivid colour scores higher than in East Asia/West; muted palettes can read dull |
| Africa (varied — 54 countries, no single rule) | Earth tones, vibrant textile colour (e.g. West African prints), green fertility/nature/Islam in Muslim-majority regions | Red mourning/danger/blood in parts of southern Africa (e.g. South Africa); white mourning in some contexts; flag colours carry specific national meaning per country | Treat per-country, not per-continent. Check the specific market's flag/religion/language before borrowing symbolic colour |
| Southeast Asia (Thailand/Vietnam/Indonesia/Philippines/Malaysia) | Gold prosperity/sacred (Buddhist contexts), red luck (Chinese diaspora), bright tropical saturation | Purple mourning (Thailand); white mourning in Buddhist funeral contexts; green taboo associations in parts of Indonesia/Philippines (snippet-level reports — verify locally) | Religious mix (Buddhist/Muslim/Christian/Hindu) means the same hue splits by audience within one country |

Cross-region rules that survive everywhere: blue is the lowest-ambiguity trust colour
globally; safety colours (red stop, amber caution, green go) override local symbolism
in safety contexts; flag/religious palettes are borrowed deliberately or not at all;
and a global brand keeps one core palette while localising the *accent* and campaign
colours per market rather than rebranding per country.

## Design tokens — harmony, proportion, roles, scale

**Harmony picker** (geometry picks hues; value/saturation/proportion decide if it works):

| Scheme | Geometry | Feel | Use when |
|---|---|---|---|
| Complementary | 180° (blue–orange) | Max contrast, energetic | One dominant + complement as 10% accent/CTA; thumbnails. Never 50/50 saturated |
| Analogous | Neighbours ±30° | Calm, cohesive | Backgrounds, gradients, health/eco. Force value steps for text |
| Triadic | 120° apart | Playful, vibrant | Kids, creative, festivals. One leads, desaturate two |
| Split-complementary | Base + complement's neighbours | Contrast without harshness | Safe professional default with pop |
| Tetradic / square | Two complementary pairs / 90° | Rich, diverse | Multi-category systems. Chaos if equal — strict proportion |
| Monochromatic | One hue, value/sat steps | Unified, premium | Luxury, editorial. Add texture/type contrast |
| Neutral + accent | Greys/earth + 1 hue | Quiet, confident | Corporate, luxury, portfolios. Accent reserved, not sprinkled |

- **60-30-10**: ~60% dominant (usually neutral/background), 30% secondary (structure,
  cards, nav), 10% accent reserved for the main action/focal point. 70-20-10 for
  quieter brands. Accent everywhere = accent nowhere.
- **Temperature**: warm (red–yellow) advances/energises; cool (green–violet)
  recedes/calms. Warm accent on cool field = instant focal point.
- **Saturation control**: one hero saturation level; supporting hues 20–40% less
  saturated. Everything fully saturated = discount/toy feel (unless kids/gaming).
- **Value control**: squint/grayscale test — dark/mid/light hierarchy must survive with
  hue removed. One shared lightness = collapsed hierarchy.
- **Roles, named by job not hue**: `primary` (main action/brand), `secondary`
  (structure/support), `accent` (10% focal), `neutral`/`surface`/`background`, an
  `on-` colour for each (text on that colour), and semantic `error` red / `success`
  green / `warning` amber / `info` blue. Semantic hues stay conventional even if
  off-brand, always paired with icon + word. Watch clashes: brand red + error red +
  sale red = confusion.
- **Scale (50–950) per main hue**: fix hue, step lightness 97→17 (OKLCH preferred —
  HSL lightness is not perceptual), saturation high mid-scale, slightly lower at
  extremes. Worked blue H221, contrast on white: 50 #F0F5FE (1.09) · 100 #DDE7FD
  (1.24) · 200 #BBD0FB (1.55) · 300 #8BAEF9 (2.21) · 400 #608EF0 (3.17, large/UI only)
  · 500 #2463EB (5.17, AA text) · 600 #1450D2 (6.76) · 700 #1043B1 (8.54) · 800
  #0E3995 (10.30) · 900 #0B2E79 (12.49) · 950 #071E4F (16.06). Rule of thumb: 50–200
  backgrounds/containers, 300–400 borders/disabled/large graphics, 500–700 actions/
  text, 800–950 headings/dark surfaces. Tint the neutral ramp 2–5% toward brand hue —
  warm grey vs cool grey is a brand decision.

## Build recipe — "brand + business → palette" workflow

1. **Brief**: business, audience, **target country/market** (ask if unstated — never
   assume; a palette for Seoul, Dubai, and São Paulo starts from different meanings),
   competitors' colours *in that market* (fit in or stand apart — decide explicitly),
   surfaces (web/app/post/print/packaging), light/dark/both.
2. **Market/culture check**: look up the target region in the table above — religious/
   cultural colour taboos (sacred green/saffron, mourning white/purple), celebration
   colours to borrow or avoid, flag-palette sensitivity, and category conventions
   locally (the competitor set that taught the audience what "bank" or "sale" looks
   like there). Note script direction (Arabic/Hebrew RTL flips layout, not palette,
   but accent placement and reading order follow it) and local viewing conditions
   (sunlight + mid-range Android in much of South/Southeast Asia and Africa → stronger
   contrast than desktop minimum). Multi-market brand: one core palette, localised
   accent/campaign colours per market.
3. **Mood words**: pick 3 (calm, premium, energetic…). Map to temperature + saturation +
   value first — calm = cool/desaturated/light, premium = dark/desaturated/sparse,
   energetic = warm/saturated/contrasting. This predicts feel better than hue alone.
4. **Base hue**: category convention + differentiation + founder/product colour
   (ingredient, place, material), filtered through step 2's taboos.
   Start from `references/industry-palettes.md` if the industry is listed.
5. **Harmony**: split-complementary or neutral+accent as safe defaults; complementary
   for pop; analogous for calm; triadic for playful.
6. **Scale + roles**: 50–950 ramp per main hue, tinted neutrals, role tokens with
   `on-` pairs, semantic colours.
7. **Contrast check**: every text pair, both themes, CVD simulation, grayscale test.
   Fix failures by moving lightness steps, not hue. Verify with the checker below —
   never eyeball a ratio.
8. **Test in context**: real post at phone size, real web hero, logo at 16px favicon
   and 1-colour version, print proof if print matters.
9. **Lock + document**: hex/RGB/HSL (+ CMYK/Pantone approx for print), 60-30-10 usage,
   do/don't pairings, dark variants, and per-market accent variants if multi-market.
   Consistency over time builds colour ownership.

**Answer format when asked for a brand's colours** — always 2–3 options:
**Safe** (category-fit), **Differentiated** (inside the convention, ownable shade/
accent), **Bold** (deliberate break, with its risk named). Each option: hex for
P/S/A/N/B roles, one-line why, contrast-verified text pairs (body, button, link),
60-30-10 usage split, and what to avoid. Never one palette as the only answer.

```js
// WCAG contrast checker — verify every text pair before shipping.
function luminance(hex) {
  const c = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16) / 255)
    .map(v => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(fg, bg) {
  const [hi, lo] = [luminance(fg), luminance(bg)].sort((a, b) => b - a);
  return (hi + 0.05) / (lo + 0.05);
}
function verdict(fg, bg) {
  const r = contrast(fg, bg);
  return `${fg} on ${bg} = ${r.toFixed(2)}:1 ` +
    (r >= 7 ? '(AAA)' : r >= 4.5 ? '(AA normal)' : r >= 3 ? '(AA large/UI only)' : '(FAIL)');
}
// e.g. verdict('#1E293B', '#F8FAFC') → 13.98:1 (AAA)
```

## Social posts & thumbnails

- Stopping power = luminance contrast first, hue second: subject ~30% brighter/darker
  than background; squint test at 320×180 (thumbnail) / phone-feed size (post).
- 2–3 bold colours max; complementary pair for pop (blue/orange, yellow/black,
  purple/yellow, red/white); high-saturation accent on low-saturation base.
- **Colour blocking builds recognition**: same background/accent block across posts =
  recognisable in the feed before the logo is read. Own one combination, repeat it.
- Text: 3–4 words max on thumbnails, heavy weight, ≥4.5:1 target, stroke/shadow only
  as backup; never bottom-right on YouTube (duration stamp); respect Reels safe zones.
- Must pop on both white (light mode) and dark grey (dark mode) platform UI.
- Separate face/product from backdrop (rim light, outline, complementary backdrop);
  same-temperature touching colours (red on orange) turn to mud at small size.
- Slightly beyond-real saturation survives feed compression; pale/dusty palettes die
  in feed unless deliberately premium-minimal (then win with scale/space instead).

## Seasonal temperature-shift tokens

A seasonal campaign keeps the brand hue and shifts **temperature**, not identity:
the season supplies the problem, the product stays the warm/saturated relief.
Starting tokens (tune per brand, re-check every text pair after shifting —
desaturating a background can quietly drop a passing pair below AA):

| Season / moment | Background / field | Shadows & neutrals | Product / accent |
|---|---|---|---|
| Cold / winter | Desaturate 20–40%, drop value slightly | Cool toward blue-grey | Keep warm and fully saturated — it must read as the relief |
| Summer / heat | Raise saturation, lighten value | Warm highlights, clean whites | Saturated, high value contrast against the field |
| Monsoon / rain | Desaturate toward slate/teal-grey | Cool, deep shadows | One warm accent (amber, marigold) as the dry/warm note |
| Festival (Avurudu, Eid, Vesak, New Year, Christmas) | Raise saturation; borrow the festival's celebration colours deliberately (see region table) | Warm neutrals, gold where culturally auspicious | Gold/festive accent at 10%, never spread everywhere |

Rules:

- **One season lock:** one season + one weather element + one benefit per piece.
  Palette shift serves that lock; a second weather cue in colour (frost blue
  *and* autumn amber) muddles it.
- **Series consistency:** across a 3–5 frame seasonal series, hold saturation/
  value roughly constant and rotate hue only — the set must read as siblings in
  the grid. Lock the field proportion (field ≈60%) before generating variants.
- **Market/hemisphere check first** (same rule as the region table): snow/winter
  imagery for a Sri Lankan audience needs care — there is no local winter; use
  monsoon/rainy season, Avurudu, Vesak, Christmas (celebrated, but tropical) or
  "year-end" instead, unless the target market is diaspora/export. Confirm the
  target market before choosing the seasonal shift.
- **Name the shift as tokens**, not one-off hex edits: e.g. `--season-field`,
  `--season-shadow`, `--season-accent` derived from the core palette roles, so
  the campaign can revert cleanly when the season ends.
- Seasonal copy claims ("repairs cracked skin in 3 days") need substantiation
  like any benefit claim — the palette shift does not license the claim.

## Mobile / viewing conditions

- Design for the market's real viewing conditions: sunlight + mid-range Android across
  much of South/Southeast Asia, Africa, and Latin America means stronger contrast than
  the desktop minimum, no pale-on-pale, test at arm's length outdoors if the audience
  is mobile. OLED-heavy markets reward true-dark themes; print-heavy markets need the
  CMYK check earlier.
- Small size kills subtle hue differences — differentiate by lightness too, and check
  the palette at favicon/thumbnail size, not just full-screen.
- Photos/gradients behind text: check the worst-case (lightest) area, not the average.
  Solid panel > dark scrim gradient (40–70% black at text zone) > blur > shadow/stroke
  (last resort, thumbnails only). Gradient text backgrounds must pass at both ends.

## Accessibility — the hard floor

- **WCAG AA**: normal text **4.5:1**, large text (≥24px, or ≥18.66px bold) **3:1**,
  UI components/meaningful graphics/focus **3:1**. **AAA**: 7:1 normal, 4.5:1 large —
  aim AAA for body text in health/finance/government/older audiences. No rounding up
  (4.499 fails). Brand colours are not exempt (only logos): darken/lighten the brand
  shade for text, keep the vivid step for large graphics. Body grey on white must be
  ≤#767676 (4.54:1); placeholder/disabled ≥3:1 anyway, never essential info there.
- **Colour-vision deficiency**: ~8% of men, ~0.5% of women; red-green is >98% of
  cases. **Never colour alone** (WCAG 1.4.1): status = colour + icon + word, required
  = asterisk + label, body links = colour + underline, chart series = colour + label/
  pattern. Collapsing pairs: red↔green, red↔brown, green↔brown/orange, blue↔purple.
  Blue↔orange stays distinct across common CVD — safest pair for data/status.
  Simulate deuteranopia; the grayscale test catches most failures.
- **Dark mode is not inversion**: base dark grey (#121212–#1C1B1F range), tinted 2–5%
  toward brand hue (pure black only as a deliberate OLED/brand statement); elevation =
  lighter surface, not shadow; text off-white (~87% emphasis, 60% secondary), not pure
  white; desaturate accents 20–30% and/or lighten their tone (saturated colour on
  black vibrates); dustier error red. Re-check every pair in dark mode separately.

## Performance / production

- **Print**: convert to CMYK early — saturated blue/green/orange and neon shift/dull;
  rich black for large print blacks (e.g. C60 M40 Y40 K100, printer-dependent);
  spot/Pantone for brand-critical colour; screen hex ≠ print colour, always proof.
  Flat yellow is not gold — foil/gradient or a darkened bronze.
- **Tokens, not scattered hex**: define role tokens once (CSS variables / DESIGN.md
  `colors`), reference everywhere. A palette that lives in 40 hard-coded hex values
  will drift within one project.
- **One source of truth**: if a `design-md` file exists, this skill's output updates
  its `colors` group (primary/secondary/tertiary/neutral/surface/on-surface/error,
  light + dark sub-maps) and re-lints — never keep two palettes.

## Do / Don't

- ✅ Do decide fit-in vs stand-apart explicitly, then differentiate by shade/accent/
  proportion before breaking category convention.
- ✅ Do reserve the accent for one job (the main action) and repeat the same colour
  blocking until the brand owns it.
- ✅ Do verify every text pair with the checker, in light and dark, plus CVD/grayscale.
- ✅ Do use near-black (#111–#1F2937, tinted) and purposeful off-white (#F8FAFC cool /
  #FAF7F0 warm) instead of pure #000/#FFF everywhere.
- ❌ Don't ship a rainbow: every hue = no hierarchy, no ownership. ~3 colours + neutrals.
- ❌ Don't run saturated complements at equal area/lightness (vibration) — 60-30-10,
  desaturate one, shift 15° off exact opposite, separate by value.
- ❌ Don't put yellow/gold/light-green text on white, or white text on yellow/orange.
- ❌ Don't encode status, links, or chart series by colour alone.
- ❌ Don't design only on a desktop monitor: sunlight, phone, small size, dark mode,
  print — test the real surfaces.
- ❌ Don't multi-hue gradient soup behind text; one hue family, subtle, passes both ends.

## Combination notes

- **design-md** (identity layer): this skill chooses the palette; design-md stores it
  as tokens and rations the effect skills. Workflow: palette here → `colors` tokens
  there → lint → effects rebind to tokens instead of demo palettes.
- **font-pairing-system**: pick palette and type pair from the same mood words —
  premium = desaturated/dark palette + high-contrast serif; energetic = saturated
  complementary + heavy grotesque. Colour dimming is a hierarchy lever type can use.
- **Effect skills**: hero effects (fluid-sim dye, liquid-ink-reveal ink, halftone dots,
  frosted-glass-glow) take primary/accent tokens; never let an effect introduce a
  fourth hue. Thumbnail/post work pairs with the social rules above.
- Clash: a second accent introduced by a template, stock illustration, or chart
  library. Recolour assets to the palette or drop them.

## Honesty notes — what changed from the gallery pitch

Colour-combination pages (including the Threads account that prompted this skill,
whose posts could not be read and from which nothing is copied) usually present hue
psychology as law and palettes as universal. The research says otherwise: effects are
context/culture/saturation-dependent, **fit and consistency predict preference better
than any "correct" hue**, and vendor stats ("red boosts appetite/conversion by X%",
"88% of shoppers…") are not stated as fact anywhere in this skill. Appetite red/yellow
and urgency red are strong *learned conventions* — they work because audiences learned
them. What is non-negotiable is the measurable floor: contrast ratios, CVD safety, and
proportion. Every ratio quoted here was computed with the WCAG formula, not copied.
