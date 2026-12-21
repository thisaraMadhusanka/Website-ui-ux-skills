---
name: text-roll
description: "Build a text roll on hover \u2014 each letter of a link rolls up and a second copy rolls in from below, staggered letter by letter from the side the pointer entered. Use for nav links, menu items, CTA buttons and oversized footer links on short labels only (1\u20132 words). It must also roll on keyboard focus, touch never delays navigation for it, and reduced motion replaces the roll with a plain colour fade."
---

# Text Roll on Hover

Hover a link and its letters don't just change colour — they roll: each character slides up and out while its twin rolls in from below, letter after letter, like a row of tiny split-flap drums. The second face can be the same word in an accent colour or a heavier weight, or a different word entirely. It is the smallest effect in this pack and the one visitors will touch most often, which is exactly why its details — stagger direction, focus behaviour, screen-reader handling — matter more than its size suggests.

This skill is one effect only. For a full page, combine it with at most 3–4 other effects from the pack (one hero effect maximum); this one is a supporting detail for links, never a page's main event.

## When to use

- Primary nav links and menu items — the classic home for this effect.
- CTA buttons with short labels, where the roll rewards the approach to the action.
- Oversized footer links (email, socials, "Start a project") and inline "view case study" links.
- Any short label (1–2 words) where a colour change alone feels too plain for the site's craft level.

## When NOT to use

- Body text, paragraphs, long labels, or anything that wraps to two lines — the roll is per-letter theatre for short words only.
- Script/connected typefaces or tight display serifs — splitting kills ligatures and kerning pairs, and connected letters visibly break apart.
- As the *only* hover signal on a critical control if you skip the focus and reduced-motion fallbacks — keyboard and reduced-motion users still need a state change (colour fade, below).
- Dozens of links re-split carelessly: split the links that matter, and re-run splitting after client-side router text changes or the effect silently dies.
- Alt labels that change meaning for assistive tech — the alternate word is visual-only; screen readers must hear the real label once.

## Reference examples (researched 2026-12-10)

- **GSAP Vault — Text Roll Hover** (SplitText, production-grade; the numbers reference — 0.34s per letter, 0.024s stagger compressed so a whole word lands within ~0.7s, stagger originating from the pointer's entry side): https://gsapvault.com/effects/text-roll-hover
- **GSAP Prompt Library — DNAV-06 (nav) and BTN-07 (button) Text Roll** (nav: 0.5s, `power3.inOut`, 0.025s stagger, second face at weight 600 in accent; button: 0.5s, `power3.out`, both char arrays tweened together with `overwrite: true`): https://gsap.brxprod.com/effects/dnav-06/ · https://gsap.brxprod.com/effects/btn-07/
- **CSS-only implementations — WebDevPuneet Flip Link & CodeFronts Letter Push** (no duplicated markup: `::after { content: attr(data-c) }` renders the second letter; stagger via `transition-delay: calc(var(--i) * 22ms)` / 28ms, 0.4s `cubic-bezier(.3,1,.3,1)`): https://webdevpuneet.com/ui-snippets/flip-link/ · https://codefronts.com/motion/css-link-effects/letter-push/

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Duration per letter | **0.34–0.4s** for the flat 2D roll; **0.5s** for nav/button/3D-cube variants | The flat roll at 0.34s is GSAP Vault's default; slower contexts read better at 0.5s. |
| Ease | **`power3.out`** (consensus); `power3.inOut` for nav variant; CSS equivalent **`cubic-bezier(.3, 1, .3, 1)`** | The original recipe's `power2.out` is slightly soft — `power3.out` is the researched snap. |
| Stagger | **20–28ms per letter** (25ms is dead centre) | Two refinements are mandatory: direction follows the pointer's entry/exit side, and stagger **compresses on long labels so the whole word lands within ~0.7s**. |
| Mechanics | Each char `display: inline-block`; two copies stacked; hover/focus shifts the stack **`translateY(-100%)`** | Transforms do nothing on inline boxes — inline-block is load-bearing. Clip at the *stack* level, not per-letter (see below). |
| Clipping | One overflow-hidden window per link at line-height, clone stacked inside | Per-letter 1em clips can crop descenders and accents; the stack-level clip with slight overshoot room is the production form. |
| Spaces | `white-space: pre` + explicit space width | Split spaces collapse without this — multi-word links fall apart. |
| Second face | One accent colour (defaults seen: indigo `#4f46e5`, green `#00784a`), **or** weight 600, **or** an italic serif swap on editorial sites | Same-label roll (colour/weight only) is safer than an alt-text roll. Rest-state colour is untouched — contrast at rest never changes. |
| Alt label (HOME → GO) | Supported — element **sized to the longer label** so layout never shifts | The alt word is visual-only; assistive tech hears the real label. |
| Typefaces | Grotesques / geometric sans with modest kerning (Inter, Mona Sans, Helvetica-style); **ligatures and kerning disabled on split** | Nothing may shift when the split happens. Avoid script faces and ligature-heavy serifs. |
| Sizes | 14px nav labels up to oversized footer headings | Line-height must be exactly controlled or slivers of the second row show. |
| Flair (optional) | Neighbour links ripple (nearest tips ~14°, fading with distance); click plays one full spin (~0.35s) then navigates | GSAP Vault behaviours. Garnish, not the recipe. |

## Build recipe

Structure: JS splits each label into per-character stacks — one overflow-hidden window per link, each character a two-copy column (original on top, twin below). The original text is preserved once in a visually-hidden span for screen readers; every split character is `aria-hidden`. CSS does the roll (transform + per-char `transition-delay`), and a few lines of JS set the stagger *direction* from the pointer's entry side and compress it so long words land within ~0.7s. Hover **and** `:focus-visible` both trigger the roll. No library is required; GSAP SplitText is the alternative splitter if it is already on the page.

```html
<nav class="roll-nav">
  <a class="roll-link" href="#work">Work</a>
  <a class="roll-link" href="#studio">Studio</a>
  <a class="roll-link" href="#contact">Contact</a>
  <a class="roll-link" href="#home" data-alt="Go">Home</a>
</nav>
```

```css
.roll-nav { display: flex; gap: 32px; }
.roll-link {
  position: relative; display: inline-block; overflow: hidden; /* the clip window */
  line-height: 1.15; padding-block: 0.08em;                     /* overshoot room for descenders */
  font: 500 16px/1.15 "Inter", sans-serif; color: #111; text-decoration: none;
  white-space: pre; font-kerning: none; font-variant-ligatures: none;
}
.roll-link .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden;
  clip-path: inset(50%); white-space: nowrap; }
.roll-char { display: inline-block; overflow: hidden; vertical-align: top; height: 1.15em; }
.roll-stack { display: flex; flex-direction: column;
  transition: transform 0.38s cubic-bezier(.3, 1, .3, 1); transition-delay: var(--d, 0ms); }
.roll-face { display: block; }
.roll-face.alt { color: #4f46e5; font-weight: 600; } /* second face: accent + weight */
.roll-link:hover .roll-stack,
.roll-link:focus-visible .roll-stack { transform: translateY(-50%); } /* stack is 2 faces tall */
.roll-link:focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }
@media (prefers-reduced-motion: reduce) {
  .roll-stack { transition: none; }
  .roll-link:hover .roll-stack, .roll-link:focus-visible .roll-stack { transform: none; }
  .roll-link { transition: color .2s ease; }
  .roll-link:hover, .roll-link:focus-visible { color: #4f46e5; } /* fade replaces the roll */
}
```

One structural note before the JS: each `.roll-char` window is exactly one face tall (`height: 1.15em`, matching the line-height), so the two-face stack is 200% of the visible height and rolls by **-50% of itself**. The JS below builds that structure and owns the stagger maths.

```js
// Split every .roll-link into per-char two-face stacks; set stagger from entry side.
document.querySelectorAll('.roll-link').forEach((link) => {
  const label = link.textContent.trim();
  const alt = link.dataset.alt || label;
  const width = Math.max(label.length, alt.length);
  link.setAttribute('aria-label', label);
  link.textContent = '';
  const sr = document.createElement('span');
  sr.className = 'sr-only'; sr.textContent = label;
  link.appendChild(sr);

  const chars = [];
  for (let i = 0; i < width; i++) {
    const win = document.createElement('span');
    win.className = 'roll-char'; win.setAttribute('aria-hidden', 'true');
    const stack = document.createElement('span');
    stack.className = 'roll-stack';
    const a = document.createElement('span');
    a.className = 'roll-face'; a.textContent = label[i] || ' ';
    const b = document.createElement('span');
    b.className = 'roll-face alt'; b.textContent = alt[i] || ' ';
    stack.append(a, b); win.appendChild(stack); link.appendChild(win);
    chars.push(stack);
  }

  // Stagger: 25ms/letter, compressed so duration (0.38s) + total stagger ≤ ~0.7s.
  const setDelays = (fromLeft) => {
    const n = chars.length;
    const step = n > 1 ? Math.min(25, 320 / (n - 1)) : 0;
    chars.forEach((stack, i) => {
      const order = fromLeft ? i : n - 1 - i;
      stack.style.setProperty('--d', (order * step).toFixed(0) + 'ms');
    });
  };
  setDelays(true);
  link.addEventListener('pointerenter', (e) => { // direction follows entry side
    const r = link.getBoundingClientRect();
    setDelays(e.clientX - r.left < r.width / 2);
  });
  link.addEventListener('pointerleave', (e) => { // and reverses from the exit side
    const r = link.getBoundingClientRect();
    setDelays(e.clientX - r.left >= r.width / 2);
  });
  link.addEventListener('focus', () => setDelays(true));
});
```

Notes on the recipe:

- **Why the stack rolls -50%, not -100% of the char:** the moving element is the two-face column, so its own height is the unit. (In GSAP/SplitText versions the tween is written against the column too — same geometry, different syntax.)
- **Rapid enter/leave:** CSS transitions pick up mid-roll and decelerate into place on their own; if you rebuild with GSAP, tween both char arrays together with `overwrite: true` and re-run the ease on exit rather than reversing a timeline, so the roll-out never jumps.
- **Fire on real movement:** nav variants (DNAV-06) fire on actual pointer movement, not a synthetic enter caused by a layout shift — a link that rolls because the page moved under a still cursor looks haunted.
- **No-JS state:** without the splitter the links are plain links with plain text. That is the correct floor — the roll is pure enhancement.

## Mobile / touch replacement

- Touch has no hover: either the link simply works (default), or a tap plays **one roll and then navigates** (GSAP Vault pattern, ~0.35s press spin).
- Never let the roll delay navigation beyond that press spin, and never intercept modified or middle clicks — Cmd-click must open a tab, not watch letters roll.
- Ignore touch pointer events for the hover roll itself (`pointerType === "touch"` in GSAP versions; the CSS `:hover` roll on tap is brief and harmless, but do not build behaviour that *requires* it).

## Accessibility

- Screen readers hear the label **once**: the visually-hidden original copy carries it, all split characters and the second face are `aria-hidden`, and the link keeps an explicit `aria-label`. The alt label (HOME → GO) is visual-only.
- **Focus must roll too** — `:focus-visible` triggers the same roll as hover in every production version. A roll that only answers a mouse is an inaccessible decoration on a keyboard user's primary navigation.
- `prefers-reduced-motion: reduce` = **replace, don't remove**: the roll is swapped for a short colour fade to the accent, so the hover/focus state change still has a signal. This effect is the pack's model "tone it down" case.
- Rest-state contrast is untouched by the effect (lit faces return to the exact flat colour) — verify the *accent* second face also meets contrast on your background, since it is the state users will actually read mid-hover.

## Performance

- Negligible: transform-only per-letter transitions on a handful of links, split once at init.
- The two real costs are process costs: splitting *every* link on the page (don't — pick the nav, the CTAs, the footer), and forgetting to re-split after a client-side router swaps text (ship a rebuild/revert step if your stack needs one).
- No per-frame work, no rAF loop, no library weight in the CSS version.

## Do / Don't

- ✅ Do roll on `:focus-visible` as well as hover — focus is not optional.
- ✅ Do follow the pointer: stagger in from the entry side, out from the exit side.
- ✅ Do compress the stagger on long labels so the whole word lands within ~0.7s.
- ✅ Do keep the real label for screen readers and hide every split char from them.
- ❌ Don't animate the whole word at once — the per-letter stagger *is* the effect.
- ❌ Don't use `power2.out` softness when `power3.out` snap is the consensus (CSS: `cubic-bezier(.3, 1, .3, 1)`).
- ❌ Don't split script faces, ligature-heavy serifs, body text, or long labels.
- ❌ Don't let a tap, a middle click, or a reduced-motion user wait on — or lose — the roll's feedback.

## Combination notes

- Pairs well with: Magnetic Button (the CTA next to rolling nav links), Hover Image Reveal (rolling project-list rows that also summon a preview), Reveal Footer (oversized rolling footer links are a classic pairing), Split-Flap Display (two letter-mechanical effects with the same spirit, in different sections).
- Clashes with: Scroll Text Reveal on the same words (a label can't roll and scrub-reveal at once), Dock Magnification on adjacent icon rows (two hover theatres competing for the same pointer), Curved Wipe on every link click (roll + full-page wipe per navigation is far too much).
- Page budget: pure supporting effect — it never takes the hero slot and never counts toward the page's one big effect.

## What changed from the original pack recipe

Researched corrections baked into this skill (full evidence in the pack's research file `03-text-roll.md`): the core mechanic (two copies, `translateY` roll) and the **25ms stagger confirmed dead centre** of the researched 20–28ms band, and **0.35s confirmed** for the flat roll (GSAP Vault ships 0.34s) with **0.5s** documented for nav/button variants. Ease **upgraded** from `power2.out` to **`power3.out`** (CSS `cubic-bezier(.3, 1, .3, 1)`). Per-letter 1em clipping **refined** to a stack-level clip (per-letter clips crop descenders/accents) with explicit space-width handling. Added that the original missed: stagger direction following entry/exit side, stagger compression to a ~0.7s whole-word cap, the **focus-visible roll**, aria-hidden split chars + sr-only real label, ligatures/kerning switched off, touch handling that never delays navigation, and the reduced-motion **colour-fade replacement** instead of no feedback at all.
