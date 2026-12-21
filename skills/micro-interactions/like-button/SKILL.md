---
name: like-button
description: "Build a like/reaction button whose craft detail is a sequenced celebration \u2014 heart dips (fill flips hidden inside the dip), a ring expands and hollows, 8 particles scatter at alternating distances, heart pops with overshoot to 1.25 \u2014 all in \u2264600ms, burst only on unliked\u2192liked, never on render or unlike. Use for likes, favourites, bookmarks and upvotes in feeds, cards and comments. Real button with aria-pressed and a fixed label; reduced motion gets an instant fill swap with nothing spawned."
---

# Like Button (reaction burst)

The primary motion is a heart turning red. The craft detail — the layer AI skips unless asked — is the **sequenced scatter**: the heart first *contracts* so the outline→filled swap happens hidden inside motion, a ring blooms and thins away, tiny particles eject at **alternating long/short distances** (a uniform ring reads mechanical), and the heart returns last, overshooting before it settles. Four layers, two different easings, one asymmetric rule: **celebration only on the way in**. Unliking is a quiet deflate — no particles, no ring, ever.

This is a micro-interaction, not a hero effect: it belongs to the micro layer (see `micro-interactions` router), can repeat dozens of times per page, and costs nothing at rest. One craft detail per component — if the heart bursts, the count does not also need confetti.

## When to use

- Likes, favourites, bookmarks, upvotes, saves — any small "yes" that deserves a little celebration: posts, comments, product cards, listings.
- Icon-only or icon+count pills where the toggle state must read instantly (fill first, show second).
- Touch-first surfaces: the burst is press-triggered, so it works identically with mouse, touch and keyboard.

## When NOT to use

- Consequential or destructive toggles (delete, block, unsubscribe) — celebration is the wrong verb; use a plain state swap (`icon-swap`).
- Dense admin/data tables where a burst per row is noise; a quiet fill change is enough.
- As the page's celebration moment — that's `confetti-burst` (publish/checkout scale). A like burst past ~800ms or past ~14 particles *becomes* confetti and feels laggy.
- If state must be announced beyond the toggle itself — the pressed-state change is the announcement; do not add a live-region shout per tap.

## Reference examples (researched 2026-12-12)

Source item: Charles Liu's "20 High Craft Transitions" reel, item 18 (heart button, particles scatter). His implementation is not linked and is not claimed here; parameters come from the public equivalents below.

- **MotionKit — Burst Button** (production-grade modern version: 8 sparks alternating 20/26px, icon pop `[0.6, 1.25, 1]` 450ms, ring 550ms, `aria-pressed`, reduced-motion): https://www.motionkitui.com/components/burst-button
- **Vitrine — Like / Heart Burst** (minimal DOM version: 6 spans, 24px travel, spring pop, unlike/reduced-motion guidance): https://vitrine-three-pearl.vercel.app/design/like-heart-burst
- **CodePen — Twitter Like Button, classic SVG recreation** (the canonical anatomy: 14 particles in 7 pairs, disc→ring colour phases `#DD4688 → #D46ABF → #CC8EF5`, heart lands ~550ms; checkbox-hack trigger — do not copy the semantics): https://codepen.io/How_to_Code/embed/preview/rNOMbWJ?default-tabs=css%2Cresult&
- **Codrops — Particle Effects for Buttons** (the canvas route, for when a burst genuinely needs hundreds of particles — overkill for a like): https://tympanus.net/codrops/2018/04/25/particle-effects-for-buttons/
- Supporting (snippet-level): aimran particle-like (8 particles, "more starts to look like confetti") https://library.aimran.es/blocks/particle-like · APG toggle-button pattern (fixed label rule) https://www.w3.org/WAI/ARIA/apg/patterns/button/

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Trigger | Burst **only** on unliked→liked press | Never on initial render of already-liked items, never on unlike. Bind to the press event, not to `liked === true` alone. |
| Heart dip | scale **0.6** at t=0, fill flips during the dip | Classic Twitter dips to 0.2; 0.6 is the modern band. The dip hides the outline→filled cut. |
| Heart overshoot | **1.25** at ~45% of the pop | 1.2 = Twitter, 1.3–1.35 = playful. Past 1.35 reads cartoonish at small sizes. |
| Heart pop | **450ms**, ease-out / spring (stiffness ~400, damping ~20) | Heart lands ~550ms after press. |
| Unlike motion | scale `[1, 0.85, 1]`, 450ms, **no ring, no particles** | Asymmetry is the doctrine: removal is not celebrated. |
| Ring | scale 0.3→2.1, opacity 0.9→0, **550ms**, `cubic-bezier(0.22,1,0.36,1)` | Hollows/thins as it expands; faithful mode adds the pink→purple colour phases. End diameter ≈0.95× icon. |
| Particles | **8** dots, **4px**, alternating **20 / 26px** travel, angle offset **π/8** | 6 = calm, 14 = faithful Twitter, 20 = confetti (avoid). Offset so no particle fires on a cardinal axis. |
| Particle timing | **600ms**, 50ms delay, hard ease-out (ejected = fastest at birth) | Never ease-in. Different curve from the heart — contrasting easings sell two materials. |
| Particle colour | Single brand colour (calm) **or** Twitter set `#9CD8C3 #CC8EF5 #91D2FA #F48EA7` | Pick one system; multi-hue + brand heart clashes. |
| Liked fill | Brand colour (Twitter `#E2264D`; modern refs `#e11d48`, `#d25563`) | Verify contrast on light and dark surfaces. |
| Count (optional) | Rolls ~300ms, up on like / down on unlike, `tabular-nums` + reserved width | Count roll is its own micro detail (`number-pop-in`); keep it quiet if the burst is present. |
| Total visible | **≤600ms** modern · ~800ms faithful Twitter | Past ~800ms the user has moved on and it reads as lag. |
| Target | **≥44×44px** button, 20–24px glyph | Pad the button, not the icon. |

## Build recipe

DOM spans + Web Animations API: 8 dots for 600ms, then removed. No canvas, no library. State flips instantly on every tap; animation never gates input, and a rapid like→unlike→like restarts the burst from the new press.

```html
<button class="like-btn" type="button" aria-pressed="false" aria-label="Like, 128">
  <span class="like-stage" aria-hidden="true">
    <svg class="like-heart" viewBox="0 0 24 24" width="24" height="24" focusable="false">
      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
            fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
    </svg>
  </span>
  <span class="like-count" aria-hidden="true">128</span>
</button>
```

```css
.like-btn {
  position: relative; display: inline-flex; align-items: center; gap: 6px;
  min-width: 44px; min-height: 44px; padding: 10px;
  background: none; border: 0; border-radius: 999px; cursor: pointer;
  color: #6b7280; font: inherit; touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}
.like-btn:hover { color: #e11d48; background: rgba(225, 29, 72, .08); }
.like-btn:focus-visible { outline: 2px solid #e11d48; outline-offset: 2px; }
.like-stage { position: relative; width: 24px; height: 24px; display: grid; place-items: center; }
.like-heart { display: block; overflow: visible; }
.like-btn[aria-pressed="true"] { color: #e11d48; }
.like-btn[aria-pressed="true"] .like-heart path { fill: currentColor; }
.like-count { font-variant-numeric: tabular-nums; min-width: 2ch; text-align: left; }
.like-ring, .like-dot {
  position: absolute; left: 50%; top: 50%; pointer-events: none; border-radius: 50%;
}
.like-ring { width: 24px; height: 24px; margin: -12px; border: 2px solid #e11d48; }
.like-dot { width: 4px; height: 4px; margin: -2px; background: #e11d48; }
@media (prefers-reduced-motion: reduce) {
  .like-btn { transition: none; }
}
```

```js
document.querySelectorAll('.like-btn').forEach((btn) => {
  const stage = btn.querySelector('.like-stage');
  const heart = btn.querySelector('.like-heart');
  const countEl = btn.querySelector('.like-count');
  let count = parseInt(countEl.textContent, 10) || 0;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  btn.addEventListener('click', () => {
    const liked = btn.getAttribute('aria-pressed') !== 'true';
    btn.setAttribute('aria-pressed', String(liked));   // state first, instantly
    count += liked ? 1 : -1;
    countEl.textContent = count;
    btn.setAttribute('aria-label', `Like, ${count}`);  // label verb never changes
    if (reduced.matches) return;                       // instant swap, spawn nothing

    if (!liked) { // unlike: quiet deflate, no ring, no particles — ever
      heart.animate(
        [{ transform: 'scale(1)' }, { transform: 'scale(.85)' }, { transform: 'scale(1)' }],
        { duration: 450, easing: 'ease-out' });
      return;
    }

    // 1) heart dips (fill already flipped, hidden inside the dip), pops to 1.25, settles
    heart.animate(
      [{ transform: 'scale(.6)' }, { transform: 'scale(1.25)', offset: .45 }, { transform: 'scale(1)' }],
      { duration: 450, easing: 'ease-out' });

    // 2) ring expands, hollows and fades
    const ring = document.createElement('span');
    ring.className = 'like-ring';
    stage.appendChild(ring);
    ring.animate(
      [{ transform: 'scale(.3)', opacity: .9 }, { transform: 'scale(2.1)', opacity: 0 }],
      { duration: 550, easing: 'cubic-bezier(0.22,1,0.36,1)' }
    ).onfinish = () => ring.remove();

    // 3) 8 particles, alternating 20/26px, offset π/8 so none fires on an axis
    for (let i = 0; i < 8; i++) {
      const dot = document.createElement('span');
      dot.className = 'like-dot';
      stage.appendChild(dot);
      const angle = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const dist = i % 2 ? 26 : 20;
      const x = Math.cos(angle) * dist, y = Math.sin(angle) * dist;
      dot.animate(
        [{ transform: 'translate(0,0) scale(1)', opacity: 1 },
         { transform: `translate(${x}px,${y}px) scale(0)`, opacity: 0 }],
        { duration: 600, delay: 50, easing: 'cubic-bezier(0.22,1,0.36,1)' }
      ).onfinish = () => dot.remove();
    }
  });
});
```

Notes on the recipe:

- **Feedback order:** fill colour first (state readable within ~100ms), pop second, particles last/longest. The show runs 600ms; the answer must not.
- **Icon presets:** swap the heart path for star/bookmark/thumb and the fill colour for brand — the sequence, counts and contract are identical. That is why this is one skill, not four.
- **Faithful Twitter mode:** 14 particles in two-distance pairs, ring colour phases `#DD4688 → #D46ABF → #CC8EF5` hollowing to a thinning stroke, heart dip to 0.2, total ~800ms. Reads instantly as a Twitter clone — choose it only on purpose.
- **Canvas route** only if the burst is a hero moment or count exceeds ~30; then cap DPR at 2, cap particles, and stop the rAF loop when empty.
- Optional haptic tick `navigator.vibrate?.(10)` on like (Android Chrome in practice) — a bonus, never the sole feedback. No sound by default.

## Mobile / touch replacement

- Same press-triggered burst; no hover tint (sticky hover), `:active` press scale 0.92–0.95 if wanted.
- Target ≥44×44px even though the glyph is 20–24px; `touch-action: manipulation` kills double-tap zoom delay.
- Double-tap-to-like on media is a second, **like-only** shortcut — it must never unlike, and the button remains the accessible control.
- At 16px icons shrink to 6 particles / ~16px travel or the burst swamps neighbours; burst layer is `pointer-events: none` with visible overflow so it never blocks adjacent buttons.

## Accessibility

- Real `<button type="button">`; **`aria-pressed`** carries state and the **label stays fixed** ("Like", or "Like, 128") in both states. A label that flips to "Unlike" *plus* `aria-pressed` announces the contradiction "Unlike, toggle button, pressed" (APG). Choose fixed label + `aria-pressed`, or changing label with no `aria-pressed` — never both.
- Icon, ring and particles `aria-hidden="true"`; count is either inside the label (visible count `aria-hidden`) or plain text beside the button — never announced twice, never a live region per tap.
- Keyboard: Tab + Enter/Space come free with the native button; visible `:focus-visible` ring, not removed for aesthetics.
- State not by colour alone: filled vs outline heart is a shape change. Outline stroke ≥1.5px, glyph contrast ≥3:1, count text ≥4.5:1.
- **`prefers-reduced-motion: reduce`: no particles, no ring, no pop** — fill + count change instantly, and in JS skip spawning entirely (don't spawn-then-hide). The state change stays fully legible without motion.

## Performance

- Animate `transform` and `opacity` only — compositor work, no layout/paint. Never animate particle width/height/top/left.
- DOM cost is 9 nodes for ≤600ms, then removed on `onfinish`. Cap concurrent bursts by replacing, not stacking unboundedly, on spam-click.
- No layout shift: burst layer is absolutely positioned over the button; count uses `tabular-nums` with reserved width so 99→100 doesn't shove neighbours.
- In a fast-scrolling feed the burst must be bound to the press, so scrolling already-liked items into view never replays it.

## Do / Don't

- ✅ Do sequence it: dip → ring → particles → overshoot settle, heart and particles on different easings.
- ✅ Do alternate particle distances (20/26px) and offset the ring by π/8 — uniformity is the mechanical tell.
- ✅ Do flip state instantly and let the animation trail behind it; never gate the next tap.
- ✅ Do keep unlike quiet and render silent — celebration is asymmetric.
- ❌ Don't burst on unlike, on page load, or on scroll-in.
- ❌ Don't exceed ~14 particles or ~800ms — that's confetti wearing a like's clothes.
- ❌ Don't copy the classic checkbox-hack SVG semantics (hidden checkbox + label gives no pressed state and poor focus).
- ❌ Don't flip the label to "Unlike" while also setting `aria-pressed`.

## Combination notes

- Micro layer (see `micro-interactions` router): repeats freely per page; one craft detail per component. Pairs with `number-pop-in` for the count (keep the roll quiet), `toast` for "Saved to favourites" only if the save is consequential — a toast per like is spam.
- Sibling scale: `confetti-burst` is the same celebration verb at publish/checkout scale (gravity, settling). Never run both for one action.
- Hero effects budget is separate: a like button never consumes one of the page's 3–5 effect slots, and never sits inside a magnetic/tilt hero object where two pointer spectacles compete.
- Frequency scales duration: in a dense feed where users like rapidly, shorten toward 450ms total; a single product-page favourite can afford the full 600ms.

## What changed from the reel claim

The reel shows the scatter; research added the contract around it. The burst is only the third of four sequenced layers (dip hides the fill flip, ring hollows, particles alternate distance, heart overshoots last) — particles alone read as a generic explosion. Counts converged across modern references at **8 particles / ≤600ms**, not Twitter's original 14 / 800ms sprite, which is kept as a named faithful mode. Two rules the demo can't show: **never burst on unlike or on render**, and the APG fixed-label + `aria-pressed` semantics. Charles Liu's own parameters are not known and are not claimed; every number above is from the cited equivalents.
