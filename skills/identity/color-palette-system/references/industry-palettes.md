# Industry palettes — starting points, contrast-verified

21 worked palettes (colour-system research 2026-12-11, global additions same day).
**Global-first**: the first block is industry palettes usable in any market (still run
the SKILL.md market/culture check — meaning is regional); the last block is regional
examples (Gulf, East Asia, Latin America, Sri Lanka) showing how local meaning shifts
the same industry logic. Roles: **P** primary
(main action/brand), **S** secondary (structure/support), **A** accent (10% focal —
darkened so it is text-safe; a more vivid step of the same hue may be used for large
graphics only), **N** neutral/text, **B** background.

Contrast ratios were computed with the WCAG relative-luminance formula, not copied:
**N/B** body text on background · **W/P** white text on primary button · **P/B** primary
as text/link on background · **A/B** accent as text on background. AA normal text needs
≥4.5:1. Every palette passes AA on all four pairs except Gaming P/B (noted, with fix).

These are *starting points to fork*, not finished brand identities: shift hue/shade to
differentiate from competitors, re-check contrast after any change, and build the full
50–950 scale + dark variants before shipping (see SKILL.md).

| Industry | P | S | A | N | B | N/B | W/P | P/B | A/B |
|---|---|---|---|---|---|---|---|---|---|
| Tech/SaaS | #1D4ED8 | #0F172A | #B45309 | #1E293B | #F8FAFC | 13.98 | 6.70 | 6.41 | 4.80 |
| Fintech | #0B3D5C | #0E7C66 | #92400E | #1F2937 | #FFFFFF | 14.68 | 11.44 | 11.44 | 7.09 |
| Health/Pharma | #0E7490 | #166534 | #C2410C | #164E63 | #F0FDFA | 8.74 | 5.36 | 5.14 | 4.97 |
| Food/Restaurant | #B91C1C | #7C2D12 | #A16207 | #292524 | #FFF7ED | 14.29 | 6.47 | 6.09 | 4.64 |
| Beauty/Skincare | #9D3B5F | #5B3A4A | #8A6D1F | #3F2D33 | #FDF6F3 | 12.02 | 6.51 | 6.10 | 4.58 |
| Fashion/Luxury | #111111 | #3A332A | #8A6D1F | #26221D | #FAF7F0 | 14.77 | 18.88 | 17.65 | 4.58 |
| Fitness/Sport | #111827 | #B91C1C | #4D7C0F | #1F2937 | #FFFFFF | 14.68 | 17.74 | 17.74 | 4.99 |
| Education | #1D4ED8 | #6D28D9 | #B45309 | #1E293B | #EFF6FF | 13.44 | 6.70 | 6.16 | 4.61 |
| Real Estate | #1E3A5F | #6B5320 | #9A3412 | #2F2A24 | #F7F3EA | 12.83 | 11.50 | 10.39 | 6.60 |
| Travel | #0369A1 | #0F766E | #C2410C | #164E63 | #F0F9FF | 8.55 | 5.93 | 5.57 | 4.86 |
| Eco/Organic | #166534 | #3F6212 | #B45309 | #2B2118 | #FAF7EE | 14.70 | 7.13 | 6.66 | 4.69 |
| Kids | #6D28D9 | #0369A1 | #BE123C | #312E81 | #FFF7ED | 10.76 | 7.10 | 6.69 | 5.92 |
| Gaming (dark) | #7C3AED | #0891B2 | #A3E635 | #E5E7EB | #0B0F1A | 15.46 | 5.70 | 3.36* | 12.69 |
| Law/Corporate | #1B2A4A | #5B4A2F | #8A6D1F | #222222 | #F8F7F4 | 14.85 | 14.22 | 13.27 | 4.57 |
| Global SaaS (dark) | #4F46E5 | #1E293B | #22D3EE | #E2E8F0 | #0B1120 | 15.27 | 6.29 | 2.99* | 10.42 |
| Gulf Luxury (MENA) | #0B3D2E | #111111 | #8A6D1F | #26221D | #FAF6EE | 14.66 | 12.20 | 11.32 | 4.54 |
| K-Beauty (East Asia) | #BE3A63 | #7A4A5E | #0F766E | #3A2A30 | #FFF7F5 | 12.79 | 5.28 | 5.00 | 5.18 |
| LatAm Food (vibrant) | #BE123C | #166534 | #B45309 | #2B2118 | #FFFBEB | 15.19 | 6.29 | 6.06 | 4.84 |
| SL Tea | #14532D | #7F1D2D | #92400E | #2A2118 | #FBF6EC | 14.67 | 9.11 | 8.46 | 6.58 |
| SL Tourism | #075985 | #0F766E | #B45309 | #173F35 | #FFF8E7 | 11.03 | 7.56 | 7.14 | 4.74 |
| SL Ayurveda | #3F6212 | #7C4A21 | #9A3412 | #33261A | #FAF3E3 | 13.26 | 7.08 | 6.40 | 6.61 |

\* Gaming: primary #7C3AED as small text on #0B0F1A is 3.36:1 — fails AA. Use the lighter
step #A78BFA for text (7.03:1); cyan text #22D3EE = 10.59:1. Keep #7C3AED for large
graphics/buttons with white text (5.70:1, passes).
\* Global SaaS (dark): primary #4F46E5 as small text on #0B1120 is 2.99:1 — fails AA.
Use the lighter step #818CF8 for text/links (6.31:1); keep #4F46E5 for buttons with
white text (6.29:1, passes) and large graphics.

## Why each works (one line)

- **Tech/SaaS** — competent blue + slate structure; amber complement reserved for CTA pop.
- **Fintech** — deep navy trust + teal-green growth; bronze accent reads premium, not playful.
- **Health/Pharma** — clinical teal-blue + healing green; warm orange only for action.
- **Food/Restaurant** — appetite-convention red/brown/gold on warm cream; never blue-led.
- **Beauty/Skincare** — deep rose + plum + muted gold; pale blush surfaces, dark text.
- **Fashion/Luxury** — black/ivory + one material (gold); restraint IS the luxury signal.
- **Fitness/Sport** — near-black power + red intensity; volt-green accent darkened for text.
- **Education** — trust blue + creative violet; amber for highlights/achievements.
- **Real Estate** — navy stability + brass/terracotta warmth = home + investment.
- **Travel** — ocean/sky analogous blues + sunset-orange complement CTA.
- **Eco/Organic** — leaf greens + earth-brown text + harvest amber; cream, not white.
- **Kids** — triadic energy in darkened steps so text still passes; cream base.
- **Gaming (dark)** — violet/cyan/volt on near-black; text uses lighter steps (see \*).
- **Law/Corporate** — navy authority + bronze heritage; zero playfulness.
- **Global SaaS (dark)** — indigo primary + cyan accent on blue-black; the worldwide
  developer-tool register. Text uses the lighter indigo step (see \*).
- **Gulf Luxury (MENA)** — deep green (reverence/trust) + black + gold on warm ivory;
  white+gold premium register, green used deliberately, never as decoration.
- **K-Beauty (East Asia)** — rose primary on warm blush-white (not stark white, which
  carries mourning associations in gift contexts), teal freshness accent.
- **LatAm Food (vibrant)** — bougainvillea rose-red + leaf green + marigold amber on
  warm cream; chromatic-preferring market, saturation is the appetite signal. Avoid
  purple-led promo variants in Brazil (mourning).
- **SL Tea** — estate green + maroon heritage + amber; premium export register.
- **SL Tourism** — ocean blue/teal + golden-sand warmth; sunny but text-safe.
- **SL Ayurveda** — herbal green + bark brown + clay; earthy, calm, credible.

## Pattern notes

- Trust industries (fintech, law, health, SaaS) cluster blue/navy/teal. Differentiate
  *inside* the convention (teal vs navy, bronze vs orange accent) before breaking it.
- Appetite/warm industries (food, ayurveda, tea) cluster warm. Blue-led food palettes
  fight convention and food photography (food looks grey under blue grading).
- Luxury = fewer colours + more neutral + one material accent. Discount = saturated +
  yellow/red + many badges. Saturation itself signals price tier.
- Kids/gaming may break restraint deliberately — text contrast still applies.
- Regional rows are examples of local meaning applied, not templates for a continent:
  Gulf ≠ all MENA, K-beauty ≠ all East Asia, LatAm vibrant ≠ every LatAm country,
  SL rows ≠ all South Asia. Re-run the market check per country.
- Global brand pattern: one core palette everywhere, localised accent/campaign
  colours per market (Lunar New Year red+gold in China, Ramadan white+gold in the
  Gulf, Avurudu saturation in Sri Lanka) — never a full rebrand per country.
- Sri Lankan local brands: heritage maroon/gold and estate green read premium/local.
  Avoid flag-copying (the flag palette carries ethnic/religious meaning) and avoid
  generic "tropical" neon for premium positioning.
