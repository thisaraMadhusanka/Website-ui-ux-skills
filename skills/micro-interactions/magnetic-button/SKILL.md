---
name: magnetic-button
description: "Build a magnetic button \u2014 a primary CTA that leans toward the cursor when it comes close, with a parallax label, then springs back on leave. Use when a landing page needs ONE hero or primary call-to-action to feel physical and premium (agency, portfolio, product hero, booking/contact CTA). Desktop fine-pointer only; never on touch, never on more than 2 buttons per page, never when reduced motion is preferred."
---

# Magnetic Button

A button that is attracted to the cursor: as the pointer approaches, the button leans toward it at a fraction of the distance, its label leans a little further for depth, and when the pointer leaves it springs back to rest. The movement is the whole effect — the button's colour does not change hue while it moves.

This skill is one effect only. For a full page, combine it with at most 3–4 other effects from the pack (one hero effect maximum), and give this button the page's single most important action.

## When to use

- The page's one primary action: hero CTA, "Book a call", "Watch the film", "Get a quote", a nav booking button.
- Calm, premium pages (agency, portfolio, studio, high-end product) where one tactile detail carries the interaction design.
- Circular "play / watch" buttons and wide pill CTAs — both shapes are proven in production.

## When NOT to use

- More than 1–2 buttons per page. Every reference agrees: a page where everything is magnetic is tiring, and several buttons leaning at once reads as a fault, not a feature.
- Dense nav rows, toolbars, form submit rows, or anywhere neighbours sit within the catch zone — the button travels and will overlap them.
- Touch-first pages as the *only* interaction: there is no hover on touch, so the button must already be perfect without the effect.
- Users who prefer reduced motion: attach nothing, move nothing (see Accessibility).
- Product/SaaS UI where an elastic wobble is off-brand — use the gentle return variant below, or skip the effect.

## Reference examples (researched 2026-12-10)

- **Codrops — Magnetic Buttons** (the canonical reusable version, explicitly inspired by Cuberto): article https://tympanus.net/codrops/2020/08/05/magnetic-buttons/ · live demo https://tympanus.net/Development/MagneticButtons/index.html · source https://github.com/codrops/MagneticButtons/
- **Cuberto — Cursor & Magnetic component** (the origin agency; the magnet is paired with a sticky custom cursor and built on GSAP): https://cuberto.com/blog/cursor-magnetic-js-component/
- **GSAP UI-08 magnetic button** (the numbers reference — its defaults match the tokens below): https://gsap.brxprod.com/effects/ui-08/ · official demo https://demos.gsap.com/demo/magnetic-button-overwrite-modes/
- Supporting: Alexander Smith's production write-up (cached rest-rect, tween bookkeeping) https://www.alexandersmith.dev/lab/magnet · Animorio component (big round button, rotating text ring) https://www.animorio.com/en/animations/magnetic-button/

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Strength (shell) | **0.35 × pointer offset** | Researched band 0.25–0.4. 0.35 is the GSAP UI-08 default. Wide pills may use y ≈ x + 0.1; circles keep axes equal. |
| Strength (label) | **+0.15 × offset, additional** | The label is a *child* of the shell, so its transform adds on top: total label travel = 0.50 × offset. That extra drift is the depth. Never make the label a sibling at 0.15× — it would lag behind and read backwards. |
| Catch zone — circle | **80px from centre** (radius = button radius + ~80px reach is the agency pattern; 80px is the GSAP default radius) | Radial check with `Math.hypot(dx, dy)`. |
| Catch zone — pill | **Wrapper rect expanded 60–90px beyond the edges** | 80px from centre barely clears a ≥140px pill's ends. Implement the zone as a static wrapper with padding (recipe below). |
| Max travel clamp | **30px** per axis | Unclamped ceiling at 0.35 × 80 ≈ 28px. Product UI: tighten to 10–20px so the click target stays predictable. |
| Follow smoothing | **rAF lerp, factor ≈ 0.2/frame** (or GSAP `quickTo`, 0.3–0.4s, `power3.out` at 0.3s / `power2.out` at 0.4s) | This is the recipe's most important piece. Under ~0.15s the button looks rigid; past ~0.5s it feels loose. |
| Return (default) | **0.6s, `elastic.out(1, 0.4)`** | Matches GSAP UI-08 exactly. Amplitude 1, period band 0.3–0.4. |
| Return (big playful circle) | up to **1.2s, `elastic.out(1, 0.3)`** | Animorio's hero button. |
| Return (product / gentle) | **0.5s, `power2.out`** | No wobble; the let-go should be gentler than the follow. |
| Press state | scale **0.92** in 0.15s while pressed | Optional; remove entirely under reduced motion. |
| Button size | Pill: **≥140px wide** (pack guideline — gives label + arrow room); circle: **~120–160px diameter** | Clearance around the button matters more than the exact size: reserve the catch zone + travel in the layout. |
| Label | 1–3 words, one medium-weight sans (e.g. Manrope / Inter, 500–600, 16–18px) | A moving button cannot carry a sentence. Thin weights and display serifs blur under motion. |
| Colour | One fill colour + one label colour, high contrast **in both states and half-filled** | Colour change, if any, is a separate layer: a fill circle growing from the pointer's entry point (~0.6s), or a glow positioned under the pointer. Never animate hue on the moving shell. |
| Clearance | At least the catch zone (~70px) of empty space on all sides | Budget the *wrapper*, not the button, in the grid. |

## Build recipe

Structure: a **static wrapper** owns the catch zone and the listeners; the button inside it moves; the label inside the button moves a little more. Never listen on the moving button itself — it slides out from under the pointer, fires leave, snaps back, fires enter, and shakes.

```html
<span class="mag-wrap">
  <a class="mag-btn" href="#book">
    <span class="mag-fill" aria-hidden="true"></span>
    <span class="mag-label">Book a call
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </span>
  </a>
</span>
```

```css
.mag-wrap { display: inline-block; padding: 70px; margin: -70px; } /* catch zone; layout size unchanged */
.mag-btn {
  position: relative; display: inline-flex; align-items: center; justify-content: center;
  min-width: 140px; padding: 16px 28px; border-radius: 999px; overflow: hidden;
  background: #111; color: #f4f2ed; text-decoration: none; will-change: transform;
  font: 500 16px/1 "Inter", sans-serif; letter-spacing: .02em;
}
.mag-label { display: inline-flex; align-items: center; gap: 8px; will-change: transform; }
.mag-fill { /* optional fill-from-entry layer, grown by JS from entry point; keep simple: */
  position: absolute; inset: 0; border-radius: inherit; background: #d4ff3f;
  transform: scale(0); transform-origin: center; transition: transform .6s ease; pointer-events: none;
}
.mag-wrap:hover .mag-fill, .mag-btn:focus-visible .mag-fill { transform: scale(1.6); }
.mag-btn:focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }
```

```js
// Gates first: fine pointer only, and a hard reduced-motion off-switch.
const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

document.querySelectorAll('.mag-wrap').forEach((wrap) => {
  if (!fine.matches || reduced.matches) return; // button stays a normal, perfect button
  const btn = wrap.querySelector('.mag-btn');
  const label = wrap.querySelector('.mag-label');
  const STRENGTH = 0.35, LABEL_EXTRA = 0.15, MAX = 30;
  const labelRatio = LABEL_EXTRA / STRENGTH; // label transform = shell x/y * this
  const s = { x: 0, y: 0, tx: 0, ty: 0, raf: 0, engaged: false };
  let cx = 0, cy = 0; // REST centre of the button (never measure the moving button per move)

  const render = () => {
    btn.style.transform = `translate3d(${s.x}px, ${s.y}px, 0)`;
    label.style.transform = `translate3d(${s.x * labelRatio}px, ${s.y * labelRatio}px, 0)`;
  };
  const loop = () => { // rAF lerp follow; idle-stops when settled
    s.x += (s.tx - s.x) * 0.2;
    s.y += (s.ty - s.y) * 0.2;
    render();
    if (s.engaged || Math.abs(s.tx - s.x) > 0.1 || Math.abs(s.ty - s.y) > 0.1) {
      s.raf = requestAnimationFrame(loop);
    } else { s.x = s.tx; s.y = s.ty; render(); s.raf = 0; }
  };
  const startLoop = () => { if (!s.raf) s.raf = requestAnimationFrame(loop); };
  const clamp = (v) => Math.max(-MAX, Math.min(MAX, v));

  wrap.addEventListener('pointerenter', (e) => {
    if (e.pointerType !== 'mouse') return;
    if (window.gsap) gsap.killTweensOf(s); // re-engaging kills the return tween
    const r = btn.getBoundingClientRect(); // rect includes current lean — subtract it
    cx = r.left + r.width / 2 - s.x;
    cy = r.top + r.height / 2 - s.y;
    s.engaged = true;
    startLoop();
  });

  wrap.addEventListener('pointermove', (e) => {
    if (!s.engaged || e.pointerType !== 'mouse') return;
    s.tx = clamp((e.clientX - cx) * STRENGTH);
    s.ty = clamp((e.clientY - cy) * STRENGTH);
  });

  wrap.addEventListener('pointerleave', () => {
    s.engaged = false;
    s.tx = 0; s.ty = 0;
    cancelAnimationFrame(s.raf); s.raf = 0;
    if (window.gsap) { // elastic return (default token)
      gsap.to(s, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.4)', onUpdate: render });
    } else { // gentle fallback return, no library needed
      const t0 = performance.now();
      const back = () => {
        const k = Math.min(1, (performance.now() - t0) / 500), e2 = 1 - Math.pow(1 - k, 3);
        // store start values once via closure data attributes
        const sx = parseFloat(btn.dataset.sx || 0), sy = parseFloat(btn.dataset.sy || 0);
        s.x = sx * (1 - e2); s.y = sy * (1 - e2); render();
        if (k < 1 && !s.engaged) requestAnimationFrame(back);
      };
      btn.dataset.sx = s.x; btn.dataset.sy = s.y;
      requestAnimationFrame(back);
    }
  });
});
```

Notes on the recipe:

- **GSAP variant:** if GSAP is already on the page, the follow can be `gsap.quickTo(btn, "x", { duration: 0.35, ease: "power3.out" })` (and the same for `y` and the label). Never call `gsap.to()` inside `pointermove` — it allocates competing tweens at pointer-event rate and the button trembles. If you use quickTo, kill its tweens before starting the return tween, and kill the return tween on re-engage.
- **Wrapper zone vs radial zone:** the padded wrapper *is* the pill's catch zone (rect expanded by its padding). For a circular button you may instead check `Math.hypot(dx, dy) < 80` from the rest centre on a document listener — but still cache the rest centre on enter, and still listen on a static element.
- **Hysteresis (optional):** a slightly larger release zone than capture zone prevents boundary flicker; the wrapper pattern gets most of this for free because leave only fires at the wrapper's edge.
- **Scroll:** the rest centre is measured on enter, so a page that scrolled since the last hover never uses a stale rect. Do not measure on every move — that was a shipped production bug (measuring the *moving* button feeds back its own lean and weakens the pull, 0.3 behaving like 0.23).
- **Entrance choreography:** if several magnetic pills enter together, stagger them 0.08s, `power3.out`, from `y: 18` — stagger belongs to the entrance, never to the pull itself.

## Mobile / touch replacement

- The effect **does not run** on touch: gate setup on `(hover: hover) and (pointer: fine)`. Do NOT gate on `navigator.maxTouchPoints > 0` — touchscreen laptops would wrongly lose the effect.
- Touch fallback is a **press state, not a drag state**: on tap, the fill lights at the touch point for ~0.5s (and optionally the button scales to 0.92). The button must be fully usable, correctly sized and tappable with zero magnetic behaviour.
- Never hijack scroll to let a finger drag a CTA around.
- On small screens adapt the *composition* (stack the pills, size the circle to the layout) — the magnet itself has no mobile version.

## Accessibility

- `prefers-reduced-motion: reduce` = **attach no listeners and move nothing.** Do not ship a "gentler magnet" — a button that continuously changes position is exactly the motion the preference exists to remove. What may remain: the colour fill, a hover opacity change, the normal focus ring. No press scale.
- Check the preference at setup *and* on re-engage for long-lived components.
- Keyboard parity: `:focus-visible` must trigger the non-motion hover layer (fill from centre, glow at 50%/50%) so keyboard users get the same affordance without the movement. Keep the focus ring on the un-moved geometry, and keep the element a real `<a href>` or `<button>`.
- Keep total travel clamped (30px, less in product UI): a moving target is harder for users with tremor or limited motor control to hit, even though it grows toward a steady pointer.

## Performance

- Transform-only (`translate3d` on x/y), one composited layer per magnetic element; `will-change: transform` only on the 1–2 magnetic elements.
- One rAF loop per button, and it **idle-stops** when the button settles — no permanently running loop for a hover effect.
- No per-move layout reads: the rest rect is cached on enter and dropped on leave.
- Library cost: zero if you use the recipe as written (GSAP only powers the elastic return, and only if already loaded). The effect itself is ~60 lines.

## Do / Don't

- ✅ Do give it the page's single most important action, with ~70px of breathing room.
- ✅ Do keep labels to 1–3 words, medium weight.
- ✅ Do test the half-filled state for label contrast, not just rest and full hover.
- ✅ Do pair it with a sticky custom cursor if the page has one — they were designed together (Cuberto). It still works without one.
- ❌ Don't make secondary buttons, icon buttons, or every nav link magnetic.
- ❌ Don't put two magnetic buttons next to each other — they fight over the pointer.
- ❌ Don't listen on the moving button, measure the moving button, or spawn a tween per mousemove.
- ❌ Don't animate the button's hue, or hide the real action behind the effect — with JS off, reduced motion on, or touch input, it must still be a perfect button.

## Combination notes

- Pairs well with: Text Roll on Hover (nav links near it stay quiet), Scroll Text Reveal and Stacking Cards below the hero (scroll effects don't compete with a pointer effect), a fill-style hero with Liquid Metal kept *behind* content.
- Clashes with: Image Trail and Hover Image Reveal in the same viewport (three pointer-chasers competing), Dock Magnification (two magnets, one pointer), any second magnetic element nearby.
- Page budget: this counts as a supporting effect, not the hero effect — the hero's one big effect (image sequence, liquid metal, scrolltelling) still owns the first viewport's attention.

## What changed from the original pack recipe

Researched corrections baked into this skill (full evidence in the pack's research file `07-magnetic-button.md`): follow smoothing added (the original had none — the single biggest gap); label 0.15× redefined as *additional* nested travel; the 80px zone redefined — from centre for circles, beyond-the-edges wrapper for pills; return changed from 0.8s to the cited 0.6s `elastic.out(1, 0.4)` default with documented variants; max-travel clamp added; the `(hover: hover) and (pointer: fine)` gate and the hard reduced-motion off-switch added. Confirmed as-is: strength 0.35, the elastic ease itself, and the 1–2 CTAs per page rule.
