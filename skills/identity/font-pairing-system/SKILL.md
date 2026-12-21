---
name: font-pairing-system
description: "Choose and pair fonts WORLDWIDE \u2014 any language, script and market, any medium (web, social posts/thumbnails, branding, graphics, print) \u2014 from brand + business + medium + language/script + market, returning safe / differentiated / bold options with display, body and mono faces, exact weights and sizes. Built on classification, contrast-plus-kinship pairing theory, modular type scales, UI typography rules and per-script pairing (Latin, Arabic, Devanagari, Tamil, Bengali, Sinhala, CJK, Cyrillic, Greek, Thai, Hebrew and beyond). Hard limits \u2014 max 2 families plus a mono accent with a distinct job, body text 16px floor on web, display/script faces never for body copy, never two near-identical neutrals, never letterspace Arabic or other connected/complex scripts (incl. Sinhala), never faux-italic Arabic/CJK."
---

# Font Pairing System — Type for Every Medium

Fonts are the voice before a word is read. This skill is a **system/router skill, not an effect**: given a brand, its business and the medium, it returns a font pairing (display + body + optional mono), the weights to load, and the sizes/leading/tracking to set — for websites, social posts, thumbnails, logos, posters and documents alike.

**Scope is explicitly worldwide.** It works for any language, script and market — Latin, Arabic (RTL), Devanagari, Tamil, Bengali, Sinhala, Chinese/Japanese/Korean, Cyrillic, Greek, Thai, Hebrew, and any other script via the same method (§Fonts by script/region). Sinhala is one region among many, kept in full below because it was researched first; it is not the boundary of the skill. The workflow therefore always asks **language/script + market/region + reading direction** alongside brand, business and medium — a pairing that is perfect for English in London can be unusable for Arabic in Dubai, Hindi in Mumbai or Japanese in Tokyo, and the script rules (joining, line-height, emphasis, line-breaking) change with the script, not just the glyphs.

It sits beside two siblings: **design-md** (the identity layer — its `typography` tokens are where this skill's choices get recorded) and **color-palette-system** (the colour layer). Type and colour are chosen together: hierarchy can come from size, weight *or* colour dimming, so the two skills share one budget of emphasis.

The 24 concrete Google Fonts pairings and the Sinhala duos live in `references/font-pairs.md` beside this file. Read it when picking.

**Honesty note:** the pointer for this skill was Threads @uxui.heroes (profile verified 2026-12-11; posts not readable without a connected account). Nothing here is copied or claimed from that account — every rule below is from established typography theory and the researched references, with snippet-only sources labelled.

## When to use

- "Brand X, business Y, medium Z — which fonts?" (the main workflow below).
- Starting any site/post/brand: type before layout, because measure, leading and hierarchy all derive from the body face.
- Fixing type that looks "off": near-identical pair, wrong x-height match, display face doing body work, hierarchy with no lever left.
- Any language/script/market, single- or multi-script — §Fonts by script/region has the per-script families and the rules that break otherwise; §Sinhala is the worked example in full.

## When NOT to use

- To justify a third decorative family. Max **2 families + mono accent**; exhaust weights/widths/italics of family one first (NN/g).
- Display/script faces for body copy, paragraphs or UI — decorative faces are large-size only (NN/g, opened).
- Two near-identical neutrals (Inter headline + Roboto body) — reads as a mistake, not a pairing.
- A face without the needed script, italics or tabular figures — the browser will fake bold/italic, badly.
- Below the floors: web body under 16px, essential text under 12px, weight under 400 below 20px.

## Reference examples (researched 2026-12-11)

- **NN/g — The Dos and Don'ts of Pairing Typefaces** (opened in full): classifications, decorative + neutral, weight contrast, fixed roles, the 1Il test, language support. https://www.nngroup.com/articles/pairing-typefaces/
- **Sinhala font pairings guide** (opened; Google Fonts sinhala subset list checked 29 Nov 2026): the verified eight Sinhala families and eight Sinhala+Latin duos. https://madegooddesigns.com/sinhala-font-pairings/
- **Google Fonts Knowledge** — pairing, superfamily, font matrix, classifications (snippet-only; numbers reported, re-verify before quoting as fact). https://fonts.google.com/knowledge/choosing_type/pairing_typefaces
- **Butterick, Practical Typography** (snippet-only): body 15–25px web, line spacing 120–145%, measure 45–90 chars. https://practicaltypography.com/typography-in-ten-minutes.html
- Pair-table fonts cross-checked against a Google Fonts catalogue listing; Playfair Display, IBM Plex Sans/Mono, Rajdhani, Libre Franklin, Public Sans confirmed via official specimen results. Exact weights per family: re-check the specimen page before loading.
- **Worldwide script families (added 2026-12-11, snippet-only verification):** named families in §Fonts by script/region were confirmed in search-result snippets from Google-Fonts-catalogue-derived listings and script guides — Arabic https://freefont.io/best-free-arabic-fonts-for-websites/ · Devanagari/Bengali https://zellahq.com/blog/how-to-use-custom-fonts-in-video-captions-and-titles/ · Tamil/Bengali https://typescope.app/blog/best-fonts-for-indian-languages · CJK/Noto variants https://notofonts.github.io/noto-docs/website/use/ · Cyrillic/Greek/Hebrew subsets https://freebies.fluxes.com/blog/best-free-fonts-for-multilingual-websites/ · Thai looped/loopless https://madegooddesigns.com/thai-font-pairings/ · Hebrew https://www.lilachbullock.com/where-to-get-free-hebrew-fonts/ · Arabic RTL rules https://tidewave.net/blog/right-to-left-typography-designing-for-arabic-and-hebrew-text · CJK rules https://sajjad.me/blog/cjk-typography — re-check the specimen page/subset list before loading, as with the Latin pairs.

## Classification quick table

Classification is a vocabulary, not law. Character in one line each; full table with avoid-column in the research file.

| Class | Examples | Character → best use |
|---|---|---|
| Serif — old style | EB Garamond, Cormorant Garamond | Low contrast, warm → books, editorial, luxury, heritage |
| Serif — transitional | Libre Baskerville, Merriweather, Lora | Sturdy, vertical stress → news, corporate editorial, screen body |
| Serif — Didone/modern | Playfair Display, DM Serif Display, Bodoni Moda | Extreme thick–thin, glamorous → fashion/beauty headlines, large only |
| Serif — slab | Roboto Slab, Zilla Slab, Arvo | Block serifs, even colour → weighted headlines, posters, education |
| Sans — grotesque | Archivo, Libre Franklin, Roboto | Neutral-assertive workhorse → corporate, editorial sans, posters |
| Sans — neo-grotesque | Inter, Inter Tight, Public Sans | Large x-height, neutral → UI, SaaS, dashboards, screen body |
| Sans — geometric | Poppins, Montserrat, Jost | Circle-based, friendly → logos, headlines, consumer brands; never long body |
| Sans — humanist | Source Sans 3, Nunito Sans, Barlow, Lato | Open apertures, warm → body text, healthcare, education |
| Display | Anton, Bebas Neue, Archivo Black, Orbitron, Fredoka | Large-size only → posters, thumbnails, hero hooks, logos |
| Mono | JetBrains Mono, IBM Plex Mono, Space Mono | Fixed width, technical → code, data, eyebrows/labels, counters, chips |
| Script | Great Vibes, Caveat, Dancing Script | Personal, flourished → wedding/beauty accents, one-word emphasis; never UI/body/caps |

Register shorthand: serif = trust/heritage, neo-grotesque = neutral/product, geometric = modern/friendly, humanist = warm/readable, Didone = luxury, slab = sturdy, mono = precise, script = celebratory. Anatomy that decides pairing: **x-height, stroke contrast, stress axis, aperture, width**. In finance/health/government/data, run the **1Il test** (1 vs I vs l) before committing (NN/g).

## Pairing theory — the rules

**Core principle: contrast + kinship at the same time.** Contrast on one axis, harmony on the others. Too similar reads as an accident; different on every axis reads as chaos. The failure mode is the middle.

- **Contrast vs concordance.** Contrast = different classification/role (serif headline + sans body). Concordance = same family/superfamily/era split by weight/size. Both work.
- **Font matrix** (Google Fonts Knowledge, snippet): skeleton (dynamic/humanist, rational/transitional, geometric) × flesh (contrast, serifs). Pair same skeleton, or differ in both; avoid same flesh + different skeleton — two linear sans on different models clash underneath.
- **X-height matching.** Partners need similar x-height or they look set at different sizes at the same px. Mismatch → size the smaller-x-height face up optically, judged with real text. Large-x-height faces survive small sizes; small-x-height display faces (Didone, geometric) need size.
- **Shared skeleton/era.** Same period or construction sits together (grotesque + transitional serif; geometric sans + Didone, both rational). Same designer/foundry is a reliable shortcut.
- **Serif + sans** is the default safe pair, either direction: serif headline + sans body (editorial) or sans headline + serif body (modern magazine/product).
- **Sans + sans** only via clear weight/width/skeleton contrast: heavy condensed display (Anton/Oswald) + neutral text sans, or geometric headline + humanist body.
- **Display + text:** display gets headlines only, paired with a neutral serif/sans; intense flourishes → pair with sans; if pairing with serif, the serifs must not compete (NN/g).
- **Superfamily rule:** companions drawn together (Source Serif 4 + Source Sans 3; IBM Plex Serif/Sans/Mono; Merriweather + Merriweather Sans; DM Serif Display + DM Sans; Alegreya + Alegreya Sans) — proportions pre-matched, lowest risk. Start here when unsure.
- **Roles are fixed:** headline face, body face, label/mono face — same job on every page/post. Haphazard swapping is what makes pairings look wrong.
- **Pick body first:** body is most of the surface and the whole reading experience; headline is decoration.

**Never pair:** two display/script faces; script+script; two near-identical neutrals; Didone at body size or against a competing high-contrast serif; geometric sans for long reading; a face lacking needed script/italics/tabular figures; more than 2 families + mono (load time + coherence cost). Never two families for body copy — inconsistent, hurts trust (NN/g).

## The workflow — brand + business + medium → font pair

Input: brand name/character, what the business does, medium (web / social post / thumbnail / logo / poster / document), **language(s)/script(s), market/region, reading direction (LTR/RTL)**, any existing brand font. If language/market is not given, ask — never silently assume English/Latin. Output: **three options — safe, differentiated, bold** — each with display/body/mono, weights, and starting sizes. One recommendation marked.

0. **Script first.** Identify every script the work must set (including embedded Latin brand names, numbers, prices). Pick families that genuinely cover those scripts (§Fonts by script/region) — a Latin display face with no Arabic/CJK/Devanagari glyphs is not a pairing, it is a fallback accident. Prefer one multi-script family/superfamily (Noto, IBM Plex, Inter where covered) when scripts must sit in the same line.
1. **Lane from business + character.** Map to a lane in `references/font-pairs.md` (luxury editorial, tech SaaS, fintech trust, beauty, restaurant, gaming…). Lane sets classification: trust → transitional serif or Plex; luxury → Didone/old style; friendly consumer → geometric + humanist; data → neo-grotesque + mono.
2. **Body face first** for the medium: web/UI → large-x-height sans or sturdy serif at 16–18px; editorial → serif 18–21px; social → support sans 600; print → serif. Check script support, italics, tabular figures, 1Il if data-facing.
3. **Display face** for contrast + kinship against the body (rules above), or concordance via superfamily/weight. Bold option = display classification step further (Didone, condensed black, script accent); safe option = superfamily or serif+sans default.
4. **Mono only with a job:** code, data, prices, counters, eyebrow labels, spec chips. No job, no third family.
5. **Weights:** list exact weights to load (display single-weight faces marked 400 — hierarchy from size/colour). Fewer weights = faster, more coherent.
6. **Sizes:** apply the scale below; give H1/H2/body/label starting values for the medium, fluid `clamp()` for web display steps.
7. **Licence check** before client/commercial delivery (§Licensing). Record the choice into design-md `typography` tokens if a DESIGN.md exists.

Worked shape of an answer — *"skincare brand, Instagram + website"*: **Safe:** Cormorant Garamond 500/600 + Montserrat 300/400/500 (pair #11), H1 clamp 40–64px, body 16px/1.6, labels Montserrat 500 caps +0.1em. **Differentiated:** Fraunces 500/600 italic + Nunito Sans 400/600 (#6 warm organic). **Bold:** Playfair Display 500/700 italic + Montserrat (#8 fashion register). Recommend safe for shelf-recognition, bold only if fashion positioning is explicit.

## Type scale, hierarchy, setting

- **Modular scale** (snippet-verified ratios): **1.25** major third — default marketing/product; **1.333** perfect fourth — editorial; **1.5** perfect fifth — hero drama only; dense UI 1.125–1.2. 16px × 1.25: 12.8 / 16 / 20 / 25 / 31.25 / 39 / 49 / 61. ×1.333: 12 / 16 / 21.3 / 28.4 / 37.9 / 50.5 / 67.3.
- **Fluid type:** `clamp(min, rem + vw, max)` so zoom still works; interpolate ~360→1280–1440px; display steps fluid, body near-fixed (16→18px max).

```css
:root{
  --font-display:"Cormorant Garamond",serif;
  --font-body:"Montserrat",sans-serif;
  --font-mono:"IBM Plex Mono",monospace;
}
h1{font-family:var(--font-display);font-weight:500;line-height:1.05;letter-spacing:-.02em;
   font-size:clamp(2.5rem,1.8rem + 3vw,4rem)}
body{font-family:var(--font-body);font-size:16px;line-height:1.6}
.prose{max-width:65ch}
.eyebrow{font-family:var(--font-mono);font-size:12px;letter-spacing:.1em;text-transform:uppercase}
.price,.stat{font-variant-numeric:tabular-nums}
```

- **Line-height:** display 1.0–1.1; headings 1.1–1.25; body 1.5–1.7 web (Butterick floor 1.2–1.45 tight editorial, snippet; WCAG text-spacing assumes 1.5 survives). Smaller text and longer measure both need more leading.
- **Letter-spacing:** display ≥32px −0.02…−0.04em; headings −0.02…0; body 0; small text +0.01em; caps/mono labels +0.05–0.12em, single line only. Never letterspace Sinhala or script.
- **Measure:** 45–75 characters (Butterick outer bound 45–90, snippet), enforced with `max-width` in ch. Full-width paragraphs are the #1 amateur tell.
- **Hierarchy levers, in order:** size → weight → colour dimming (full ink vs 60–70% ink; inactive words pale) → case/tracking → spacing. Two levers per level jump, not all five. Colour dimming must still pass contrast — coordinate with color-palette-system.

## UI / UX rules

- **Floors:** body 16px web (product 16–18, editorial 18–21); nothing essential under 12px; captions/labels 12–14px with tracking; inputs ≥16px or iOS Safari auto-zooms (snippet).
- **Targets:** WCAG 2.2 AA floor 24×24 CSS px; working floor 44pt iOS / 48dp Android (snippet). Padding makes the hit area, not type size; ≥8px between targets.
- **Buttons/labels:** sentence case buttons; ALL-CAPS only short mono eyebrows/tags. Labels 500–600, body 400, headings 600–700 — or light display at huge size, hierarchy by scale.
- **Numbers:** `tabular-nums` for prices/tables/timers/counters/stats; check family support, mono is fallback; non-breaking space between number and unit.
- **Forms:** labels above fields 14–16px/500–600; helper/error ≥12–14px, never colour alone; placeholder is not a label.
- **Contrast:** WCAG AA 4.5:1 normal, 3:1 large (≥24px, or ≥18.66px bold). Thin weights need more than the ratio suggests — no weight <400 under 20px, especially on photos/gradients.
- **Dark mode:** light-on-dark bloats — drop one weight step, +0.01em tracking, off-white on near-black (not pure/pure), slightly more leading.
- **Loading:** only used weights (each static weight ≈15–40KB woff2, snippet); `font-display: swap`; unicode-range subsets automatic via css2; variable font when ≥3 weights; preload the one critical weight; metric-matched fallback stack.

## Social post / thumbnail type

- **One hook, 3–5 words**, readable at thumbnail size in ~1 second. Needing an explanation line means the hook is wrong.
- **Face:** heavy condensed/black (Anton, Archivo Black, Bebas Neue, Oswald 700), uppercase, leading 0.95–1.05, slight negative tracking — maximum letter height per width.
- **Hierarchy:** hook 60–75% of text area → one support line (sans 600) → tiny brand/handle. Never three competing sizes.
- **Legibility over imagery:** solid block, heavy outline, or hard shadow — pick one system. White + black outline, or black on yellow/white block. Test at 10% zoom, arm's length, grayscale.
- **Safe zones:** clear of platform UI; centre-weighted survives crops. Script/novelty faces only brand-matched niches, 1–3 words, never information.
- Sinhala social: Gemunu Libre ExtraBold or Yaldevi Bold hooks, Noto Sans Sinhala Bold support; extra leading; no tracking.

## Editorial announcement recipe — masthead / headline / columns

For the newspaper front-page announcement (arte-designer2 skeleton
`P2-jornal.html`): the type system is the costume, so the three roles must be
unmistakably different classifications. This is a named exception to the
2-families rule in spirit only — masthead is a logo-like display role, headline
and columns are the pair, mono dateline/CTA is the label accent with a job.

| Role | Latin (Google Fonts) | Setting (1080×1350 post) |
|---|---|---|
| Masthead (fictional paper name) | Blackletter: UnifrakturMaguntia, Pirata One — or high-contrast serif: Playfair Display, Bodoni Moda | Centred, ~84–110px, one line; dateline/edition under a double rule in mono caps |
| Kicker | Mono (Space Mono, IBM Plex Mono) or small-caps sans | ~20px, uppercase, +0.12–0.18em, accent colour |
| Headline | Condensed grotesque/slab: Oswald 600, Archivo (condensed widths), Roboto Slab | ~64–88px, tight leading 1.0–1.05, ≤8 words, sentence case news voice or full caps tabloid voice — pick one |
| Subhead | Text serif italic: Newsreader, Source Serif 4, Lora | ~28–32px italic, one or two lines |
| Columns + captions | Small text serif: Newsreader, Source Serif 4, Noto Serif | Columns ~20px/1.45 justified (texture, but real copy checked at 200%); captions ~20px |
| CTA strip | Mono bold caps | ~24–28px, letterspaced, must survive feed-size shrink |

Rules: never a real newspaper's masthead, name or trade dress — invent the
paper. Headline claims true or obviously playful. One accent colour for
kicker/CTA only; the newsprint discipline (off-white, ink, hairline rules) is
the joke — break it once. Masthead + headline stay in the top 40% so grid-crop
previews still read.

**Sinhala edition** (same three roles, script-native faces — §Sinhala rules
apply throughout: no letter-spacing, generous leading, check letter-by-letter):

| Role | Sinhala face | Notes |
|---|---|---|
| Masthead | Abhaya Libre (letterpress, Didone-like Latin companion) for a classic paper; Gemunu Libre ExtraBold or Stick No Bills for a poster/street edition | Display sizes only; Abhaya Libre is the closest Sinhala analogue to the high-contrast masthead register |
| Headline | Gemunu Libre Bold/ExtraBold, or Yaldevi Bold for a narrower tabloid voice | Extra leading (display 1.25–1.4); Sinhala bold reads heavier — step one weight down against Latin in mixed lines |
| Subhead / columns | Noto Serif Sinhala | Column leading 1.6–1.8 (vowel signs above/below baseline); justified micro-text needs the extra leading or clusters collide |
| Kicker / dateline / CTA | Noto Sans Sinhala Bold | **No letterspacing** — the Latin mono-caps tracking trick breaks Sinhala clusters; use weight + accent colour for the label register instead |

**Render-verified 2026-12-15** (P2 newspaper skeleton, fictional masthead
"අලුත් අහස", arte-designer2 auto-check 0 errors, feed-mini legible): the
Latin sizes overflow the skeleton zones in Sinhala — step down to masthead
Abhaya Libre 800 at **80px/1.1**, headline Gemunu Libre 800 at **56px/1.28**
(two lines), subhead Noto Serif Sinhala 27px/1.55 one short line, columns
**17px/1.62** with short copy, kicker/CTA Noto Sans Sinhala 21–27px, no
letter-spacing anywhere. Test file:
`~/workspace/proactivity/sinhala-masthead-test/P2-sinhala.html` (+ PNG/mini).

## Fonts by script/region (worldwide)

The pairing rules above are script-neutral; the **families and the setting rules are not**. For every script: (a) use a face drawn for that script, never a Latin face with missing glyphs; (b) match any Latin companion by **apparent x-height/body size and stem weight at the same px**, judged with real mixed text, not by weight number; (c) prefer **one multi-script family or superfamily** (Noto, IBM Plex, Inter where it covers the script) when scripts share lines — proportions, weights and figures were designed to sit together; (d) set `lang` (and `dir` for RTL) correctly so shaping, line-breaking and regional glyph forms are right. Families below are Google Fonts, snippet-verified 2026-12-11 (see References); re-check subsets/weights on the specimen page before loading.

| Script / region | Start here (Google Fonts) | Pairing + setting rules |
|---|---|---|
| **Latin** (incl. Latin Extended: Vietnamese, Turkish, Polish…) | The 24 pairs in references; Inter, IBM Plex Sans, Noto Sans for breadth | Check Latin Extended/diacritics for the actual language — Vietnamese stacked marks need full support + extra leading; Turkish dotted İ is the classic test glyph |
| **Arabic** (Arabic, Persian, Urdu — RTL) | Noto Naskh Arabic (book/news body), Noto Sans Arabic / IBM Plex Sans Arabic (UI), Noto Kufi Arabic / Cairo (headings, Kufi-based), Tajawal / Almarai (clean modern UI) | **Never letter-spacing** — Arabic letters join; tracking severs words. No uppercase, no faux italic (emphasis = weight/colour). Body ~1–2px larger than Latin equivalent, line-height 1.7–2.0 for diacritics. Persian/Urdu add letters (Urdu prefers Nastaliq) — verify coverage per language, not just "Arabic". Cairo/Tajawal/Plex Arabic carry matched Latin |
| **Devanagari** (Hindi, Marathi, Nepali) | Noto Sans Devanagari (UI/body), Noto Serif Devanagari / Tiro Devanagari Hindi (editorial), Hind / Mukta / Poppins (Latin+Devanagari in one family) | Headline (shirorekha) + conjuncts + matras above/below → generous leading (≈1.6–1.8 body), test conjunct words in the real font; never letterspace. Hind/Mukta/Poppins solve Latin matching by design |
| **Tamil** | Noto Sans Tamil (universal), Noto Serif Tamil (long-form), Catamaran (Tamil+Latin display/body), Hind Madurai (UI) | Tall vowel signs → extra leading; match Latin by letter body. Catamaran headlines + Noto Sans Tamil body is the proven duo shape |
| **Bengali** (Bangla, Assamese) | Noto Sans Bengali, Noto Serif Bengali, Hind Siliguri (UI/body, Latin included) | Conjuncts + matras → extra leading, no letterspacing; Hind Siliguri for screen UI, Noto Serif Bengali for editorial |
| **Sinhala** (Sri Lanka) | Eight verified families — full section below | See §Sinhala typography (Yaldevi, never Yaleway; no letterspacing; leading 1.6–1.8) |
| **CJK — Chinese** (Simplified SC / Traditional TC·HK) | Noto Sans SC / TC, Noto Serif SC / TC (Song/Ming register) | Region variant matters: same Han codepoint, different glyph form per locale — set `lang="zh-Hans"`/`zh-Hant"` and load the matching variant. No italic (faux oblique = broken): emphasis = weight, colour, or `text-emphasis` dots. Body ≥16px, line-height ≈1.7, full-width punctuation, `line-break: strict`. Latin companion first in stack (CJK Latin glyphs are plain) |
| **CJK — Japanese** | Noto Sans JP (Gothic), Noto Serif JP (Mincho); IBM Plex Sans JP companion | As Chinese, plus kana mixing and ruby/furigana leading (≈2.0 when present); emphasis dots (bouten) or bold, never italic; `line-break: strict` (kinsoku) |
| **CJK — Korean** | Noto Sans KR, Noto Serif KR (Myeongjo); IBM Plex Sans KR companion | Hangul + spaces between words: `word-break: keep-all` so words don't split; Latin punctuation; no italic, weight/colour emphasis; line-height ≈1.6–1.7 |
| **Cyrillic** (Russian, Ukrainian, Bulgarian, Serbian…) | Inter, Manrope, PT Sans / PT Serif (Cyrillic-first design), Noto Sans/Serif | Verify Cyrillic + Cyrillic Extended subsets (Ukrainian/Bulgarian letterforms differ); PT families treat Cyrillic and Latin as equals. Italic forms differ from Latin italic — check real italics exist |
| **Greek** | Inter, Manrope, Noto Sans/Serif, IBM Plex Sans (Greek in Plex Sans) — note PT Sans/Serif have **no Greek** | Check Greek + Greek Extended (polytonic for classical text); tonos/dialytika test words; don't assume a Cyrillic-capable face covers Greek |
| **Thai** | Noto Sans Thai (loopless, modern) / Noto Sans Thai Looped (traditional), Sarabun (looped, official/documents), Kanit / Prompt (loopless display/UI) | **Looped vs loopless is the first decision**: looped = traditional/official/warm, long text; loopless = modern/branding/UI, headlines. Stacked vowel/tone marks above and below → extra line-height; most Thai families include matched Latin. Kanit/Prompt headlines + Sarabun body is the standard duo shape |
| **Hebrew** (RTL) | Heebo, Assistant (modern UI/body, Latin included), Noto Sans Hebrew, Frank Ruhl Libre (serif/editorial), Rubik (Latin+Hebrew+Arabic+Cyrillic) | RTL layout, but letters don't join (unlike Arabic) and there's no case; check nikud (vowel points) coverage if the text uses them; final-form letters must shape correctly |

Scripts not listed (Armenian, Georgian, Ethiopic, Khmer, Lao, Myanmar, Malayalam, Telugu, Kannada, Gujarati, Gurmukhi…): same method — start from **Noto Sans/Serif <Script>** or the IBM Plex companion if one exists, verify the subset on Google Fonts, apply that script's joining/leading/emphasis rules, and say plainly when a family is unverified rather than guessing.

### Global rules (every market)

- **RTL mirroring (Arabic, Hebrew, Persian, Urdu):** set `dir="rtl"` + `lang` on the document, build with CSS logical properties (`margin-inline-start`, `padding-inline`, `text-align: start`) so one stylesheet serves both directions. Mirror reading order, nav, progress and directional icons (arrows, chevrons); do **not** mirror clocks, media controls, phone numbers, numeric dates/times, code, or logos. Isolate embedded opposite-direction runs (brand names, numbers, URLs) with `<bdi>`/`unicode-bidi: isolate` so punctuation lands correctly.
- **Subsetting/performance:** load only the scripts, subsets and weights the page uses (Google Fonts css2 `unicode-range` slices do this automatically per script; CJK families are megabytes unsliced — rely on the sliced serving or subset, never ship a full CJK file). Separate font CSS per language version when a product ships many locales. `font-display: swap` + metric-matched fallbacks per script.
- **Fallback stacks per script:** name the script face explicitly — e.g. `font-family:"Inter","Noto Sans Arabic","Noto Sans JP",system-ui,sans-serif` with `:lang()` overrides so each language gets its designed face first; generic `sans-serif` alone means the browser picks an arbitrary system face per script and weights/rhythm change line to line.
- **Numbers, dates, currency localisation:** digit system is a market choice (Western 0–9 vs Arabic-Indic ٠١٢٣ vs Devanagari/Bengali digits — pick one per locale and hold it); date order, decimal/thousands separators, currency symbol position and plural rules follow the locale, not the designer's. Tabular figures where the script family supports them; never mirror numeric strings in RTL.
- **Expansion/contraction:** translated text changes length (German/Finnish expand, CJK contracts per character but needs larger size) — test buttons, nav and cards with the longest real language, and let type scale/leading be per-language tokens, not one global value.

## Sinhala typography

Verified (opened guide, subset list checked 29 Nov 2026): exactly **eight** Google Fonts families carry the sinhala subset — **Abhaya Libre, Gemunu Libre, Google Sans, Maname, Noto Sans Sinhala, Noto Serif Sinhala, Stick No Bills, Yaldevi** — mostly Colombo foundry Mooniak; all include Latin. (Hind Colombo appears in a second listing — snippet, unverified; the eight are the safe list.) **Yaleway has NO Sinhala support** — not in the subset list; the Sinhala face with the similar name is **Yaldevi**. Never set Sinhala in Yaleway.

| Family | Character → use |
|---|---|
| Noto Sans Sinhala | Neutral, complete → apps, forms, banking, UI body, captions |
| Noto Serif Sinhala | Modulated companion → reports, school books, long news |
| Abhaya Libre | Letterpress serif, 5 weights, Didone-like Latin → magazines, invitations, culture |
| Gemunu Libre | Square-edged geometric, 7 weights → signage, brand names, campaign/social headlines |
| Yaldevi | Narrow neo-grotesque, short ascenders → tickers, card titles, pull quotes |
| Maname | Quirky modulated, one weight → poetry/essays; needs a heading partner |
| Stick No Bills | Stencil, weight axis 200–800 → posters, festival/street signage |
| Google Sans | Product UI sans → interface text in Google ecosystem |

Eight duos (detail in references): Noto Sans Sinhala + Noto Sans; Noto Serif Sinhala + Noto Serif; Abhaya Libre + Libre Bodoni; Abhaya Libre + Noto Sans Sinhala Bold labels; Gemunu Libre + Source Serif 4; Yaldevi + Barlow Condensed; Stick No Bills + Stardos Stencil; Maname + Gemunu Libre SemiBold heads.

Mixed-script rules:
- Vowel signs reach past Latin ascenders and below baseline → **match by letter body, not px number** (mixed line, nudge optically) and **raise leading** (body 1.6–1.8 start, display 1.25–1.4).
- **No letter-spacing on Sinhala** (breaks clusters/conjuncts), no `line-break: anywhere`; `lang="si"`, Sinhala family first in stack.
- Conjunct safety: al-lakuna + ZWJ order changes cluster form; test real words (ව්‍යාපාරය) in the actual font + browser; Blink/WebKit can split clusters at line ends.
- Match apparent stem thickness, not weight number — Sinhala bold reads heavier; step one weight to compensate in mixed headlines.
- Western digits for modern work; Lith Illakkam only heritage/astrology. Legacy FM fonts are non-Unicode — never web/social; use the Libre Unicode versions.

## Licensing

- Google Fonts: mostly **SIL OFL 1.1**, some Apache 2.0/Ubuntu (snippet). OFL allows commercial use, client work, logos, embedding, print, merch, modification/subsetting, no fee/attribution in design. Don't sell font files alone; keep licence text with redistributed files; modified versions can't use a Reserved Font Name.
- Canva/social: font inside an export is licensed use under OFL; Canva's proprietary fonts and template resale follow Canva's terms. Google Fonts direct = cleanest provenance.
- Commercial fonts: desktop / web pageviews / app embedding / logo-trademark / template resale are separate rights; "free download" often means personal-use only. Check trademark + redistribution before logo/client delivery; otherwise substitute the Google equivalent — the pair table is all-Google by design.
- Keep a per-project licence note: family, source, licence, date checked.

## Mistakes (the tells)

- Two near-identical neutrals; three+ families; display face in paragraphs; geometric body text.
- Hierarchy by size alone with every level bold; or five levers at once.
- Full-width measure; body under 16px; grey text failing 4.5:1; light weight on a photo.
- Letterspaced body or Sinhala; multi-line ALL-CAPS; fake bold/italic from missing weights.
- Loading 9 weights of 3 families; no fallback metrics → layout shift.
- Yaleway for Sinhala; legacy FM font in a web/social file; unlicensed foundry font in a logo.
- Worldwide tells: letterspaced Arabic (severed joins); faux-italic Arabic/CJK; Latin-only face "pairing" a script it can't set; wrong CJK region variant (SC glyphs for a Taiwan audience); PT Sans assumed to cover Greek; full unsliced CJK font file; `left/right` CSS that breaks in RTL; mirrored phone numbers/dates; one global leading/size forced on every language.

## Do / Don't

- ✅ Body face first, display second, mono only with a job; roles fixed across every page/post.
- ✅ Contrast on one axis, kinship on the rest; superfamily when unsure.
- ✅ Give safe/differentiated/bold options with weights + sizes, one marked recommendation.
- ✅ Record the choice in design-md `typography` tokens; check contrast with color-palette-system.
- ❌ Pair display+display, script+script, neutral+neutral.
- ❌ Set body under 16px web, essential text under 12px, or weight <400 under 20px.
- ❌ Letterspace Sinhala, break its clusters, or set it in a non-Sinhala face.
- ✅ Ask language/script + market + direction on every job; pick script-native families, prefer multi-script superfamilies (Noto/IBM Plex/Inter) for mixed lines.
- ❌ Letterspace Arabic/connected scripts, faux-italic Arabic/CJK, or assume English/Latin when the market wasn't stated.
- ❌ Ship a commercial font in client/logo work without the licence for that use.

## Combination notes

- **design-md:** this skill picks the faces; design-md records them as `typography` levels (`headline-display`, `body-md`, `label-md` — exactly 7 fields each, no `fontStyle`/`textTransform`). If an archetype names a proprietary font, substitute from the pair table and record it — never label a fallback with a brand font's name. Archetype motion/radius character should match type character (brutalist system + Didone = incoherent).
- **color-palette-system:** hierarchy budget is shared — size, weight and colour dimming are interchangeable levers; dimmed text still needs 4.5:1. Thumbnail hook colour/block systems are decided with the palette, not after.
- **Effect skills:** scramble/text-roll/split-flap need the display or mono face named here (scramble is monospace-functional); liquid-ink wordmark uses headline-display; captions/labels use body/label faces. Never a silent demo font.

## What changed from the pointer

The Threads pointer (@uxui.heroes) could not be read without a connected account, so nothing is copied from it; the skill is built from NN/g (opened), the Sinhala pairings guide (opened, subset list dated), and Google Fonts Knowledge / Butterick / WCAG figures labelled snippet-only where not opened. Corrections baked in: **Yaleway ≠ Sinhala** (Yaldevi is the face); exactly eight verified Sinhala families; display faces single-weight (hierarchy from size/colour); body-first and max-2-families are hard limits, not preferences. Pair-table weights are requests to load — re-check specimen pages, as exact weight availability was not verified per family.

**Worldwide update (2026-12-11, user correction):** scope made explicitly worldwide — any language/script/market, workflow asks language/script + market + direction, §Fonts by script/region added (Arabic, Devanagari, Tamil, Bengali, CJK, Cyrillic, Greek, Thai, Hebrew; Sinhala kept in full as one region), plus global RTL/subsetting/fallback/localisation rules. Named script families are snippet-verified from catalogue-derived listings and script guides (URLs in References), not specimen-opened — re-check subsets before loading.
