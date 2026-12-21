---
name: radial-product-table
description: "Build a rotating table / radial picker \u2014 product items placed on a circle, the table counter-rotates while each item counter-rotates to stay upright, drag with snap-to-item, progressive image swap after decode \u2014 plus a build-your-own tray where adding drops the item onto the next free spot with a bounce, an xN badge counts duplicates, a live ticket total updates, and the summary carries into the booking/checkout form as a pre-order line; all driven by one small state store (subscribe/render, no framework required). Use for menus, build-a-box, gift sets, tasting selections and any pick-several-from-a-ring flow. Limits - 5-9 items on the ring, tray spots fixed and finite, prices always real DOM text, full keyboard/list fallback, no drag-only interaction."
---

# Radial Product Table (Rotating Picker + Build-Your-Own Tray)

A round table you turn with your hand. Items sit on a circle; dragging rotates the table, and each item counter-rotates by exactly the opposite angle so labels and products stay upright while their positions orbit — the table moves, the products never tip. Release and the ring snaps the nearest item to the front. Below or beside it, a build-your-own tray: tap "add" and the item drops onto the next free spot with a small bounce, duplicates stack into a ×n badge, a ticket total updates live, and the finished selection carries into the booking or checkout form as a readable pre-order summary.

Everything — ring angle, front item, tray contents, total — lives in one tiny state store. The DOM renders from state; gestures only write state. That discipline is what lets the same selection survive into a form, a summary card and a confirmation without three copies drifting apart. This skill is DOM/CSS/GSAP only; if the items are 3D, they register as slots with `fixed-webgl-dom-sync` and this skill still owns angle, tray and ticket.

## When to use

- Pick-from-a-set flows with 5–9 hero items: menu specials, build-a-box, gift sets, sample/tasting selections, bundle builders.
- The selection itself is the product — a tray, box or ticket the visitor assembles and then books, orders or checks out with.
- A tactile, table-like moment is wanted without WebGL cost: CSS transforms and one ticker are enough.
- Prices and quantities must stay legible and auditable at every step (ticket total, ×n badges, summary line) — this pattern keeps them as real text.

## When NOT to use

- Catalogues. More than ~9 ring items makes targets tiny and snap ambiguous; use a grid/list with filters, and let the tray pattern live on its own.
- Comparison shopping where specs must be side by side. A ring shows one item well and hides the rest by design.
- Single-choice configuration (colour, size, finish) — that is `photo-configurator` territory; a tray for one item is ceremony.
- When items have no good top-down or front-on cut-out image. The ring reads through silhouettes; busy rectangular photos on a circle look broken.
- Checkout-critical pages with no room for a fallback list. The ring is an enhancement over a list, never a replacement for one (see Accessibility).

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Ring items | **5–9** (7 is the sweet spot) | Below 5 use a row; above 9 use a grid. |
| Ring radius | **38–44%** of table width; table `min(92vw, 640px)` square | Front item must clear the ticket/panel below it. |
| Item size | **22–28%** of table width, front item scale **1.12**, back items **0.82** | Scale + opacity by depth (`cos` of angle) sells the table. |
| Counter-rotation | Item rotation = **−tableAngle**, exactly, every frame | Any lag or easing difference reads as wobble. Same write, same frame. |
| Drag | Pointer events, angle from `atan2` around centre; **1:1** tracking | No smoothing while held; the hand owns the table. |
| Release | Velocity flick decays **×0.92/frame**, then snap **0.55s** `power3.out` | Snap target = nearest item angle; never snap mid-flick. |
| Snap threshold | Flick velocity **< 0.08°/ms** begins snap | Above it, momentum carries to the next item naturally. |
| Click suppression | Drag distance **> 6px** suppresses the click that follows | Otherwise every spin ends by opening/adding an item. |
| Progressive images | Low-res (**320px**) first, swap to **960px** after `decode()` | Swap only the front ±1 items eagerly; the rest on approach. |
| Tray spots | **6–12** fixed spots in a shallow arc/grid, each a DOM slot | Finite spots = honest capacity; full tray disables add with a reason. |
| Drop-in | From add button / ring front to spot, **0.5s**, bounce ease `back.out(1.6)` + scale **1.15→1** | One clone flies; the ring item never leaves the ring. |
| Duplicate badge | **×n** badge on the spot, count in state, remove decrements | Duplicates share a spot; they never consume a second spot. |
| Ticket total | Recomputed from state on every change, formatted currency, **aria-live polite** | Never accumulate by += on click; derive from contents. |
| Summary carry | Plain-text lines (`2 × Item — $24.00`) written into form field + visible summary | The form submits what the visitor saw; no hidden re-derivation. |
| State store | One object + `subscribe(fn)`; renders are pure functions of state | Gestures write state; render reads state. Nothing else holds truth. |
| Reduced motion | No flick, no bounce, instant snap and placement | Selection still fully works (see Accessibility). |

## Build recipe

Vanilla JS + GSAP for snap/drop tweens. Items, prices and tray capacity are data; the store is ~20 lines and replaces any framework for this pattern.

```html
<section class="table-picker" aria-label="Build your selection">
  <div class="table" id="table" role="listbox" aria-label="Items, drag to rotate">
    <!-- .ring-item buttons injected from data -->
    <div class="table-centre" aria-hidden="true"></div>
  </div>
  <div class="front-card">
    <h3 id="frontName">—</h3>
    <p id="frontPrice">—</p>
    <button id="addFront" type="button">Add to tray</button>
  </div>
  <div class="tray" id="tray" aria-label="Your tray"><!-- spots injected --></div>
  <aside class="ticket" aria-label="Ticket">
    <ul id="ticketLines"></ul>
    <p>Total <strong id="ticketTotal">$0.00</strong></p>
    <p id="ticketLive" class="sr-only" aria-live="polite"></p>
  </aside>
  <form id="bookingForm">
    <label>Pre-order summary
      <textarea name="preorder" id="preorderField" rows="4" readonly></textarea>
    </label>
    <button type="submit">Continue to booking</button>
  </form>
</section>
```

```css
.table-picker { display: grid; gap: 20px; justify-items: center; }
.table { position: relative; width: min(92vw, 640px); aspect-ratio: 1;
  touch-action: none; /* pointer drag owns the gesture */ cursor: grab; }
.table:active { cursor: grabbing; }
.ring-item { position: absolute; left: 50%; top: 50%; width: 25%;
  aspect-ratio: 1; translate: -50% -50%; border: 0; background: none;
  will-change: transform; }
.ring-item img { width: 100%; height: 100%; object-fit: contain;
  pointer-events: none; user-select: none; }
.tray { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; }
.tray-spot { position: relative; width: 64px; height: 64px; border-radius: 50%;
  border: 1.5px dashed currentColor; display: grid; place-items: center; }
.tray-spot.filled { border-style: solid; }
.tray-spot .badge { position: absolute; right: -4px; top: -4px;
  min-width: 22px; height: 22px; border-radius: 11px; padding: 0 5px;
  display: grid; place-items: center; font-size: 12px; }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden;
  clip-path: inset(50%); }
@media (max-width: 767px) {
  .ring-item { width: 30%; } .tray-spot { width: 52px; height: 52px; }
}
```

```js
// RADIAL PRODUCT TABLE — counter-rotating ring, drag+snap, tray, ticket,
// one state store. GSAP only for snap/drop tweens; render is pure state.
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ITEMS = [
  { id: 'a', name: 'Item A', price: 12.00, imgLo: 'a-320.webp', imgHi: 'a-960.webp' },
  { id: 'b', name: 'Item B', price: 9.50,  imgLo: 'b-320.webp', imgHi: 'b-960.webp' },
  { id: 'c', name: 'Item C', price: 14.00, imgLo: 'c-320.webp', imgHi: 'c-960.webp' },
  { id: 'd', name: 'Item D', price: 8.00,  imgLo: 'd-320.webp', imgHi: 'd-960.webp' },
  { id: 'e', name: 'Item E', price: 11.25, imgLo: 'e-320.webp', imgHi: 'e-960.webp' },
  { id: 'f', name: 'Item F', price: 10.00, imgLo: 'f-320.webp', imgHi: 'f-960.webp' },
  { id: 'g', name: 'Item G', price: 13.75, imgLo: 'g-320.webp', imgHi: 'g-960.webp' }
];
const TRAY_SPOTS = 8;
const money = (n) => '$' + n.toFixed(2);

// --- State store: one object, subscribe/render, gestures write only here --
const store = {
  state: { angle: 0, front: 0, tray: [] }, // tray: [{id, qty}] in spot order
  subs: new Set(),
  set(patch) { Object.assign(this.state, patch); this.subs.forEach((f) => f(this.state)); },
  subscribe(fn) { this.subs.add(fn); fn(this.state); }
};
const byId = (id) => ITEMS.find((i) => i.id === id);
const totalOf = (tray) => tray.reduce((s, t) => s + byId(t.id).price * t.qty, 0);

// --- Build ring + tray DOM -------------------------------------------------
const table = document.getElementById('table');
const trayEl = document.getElementById('tray');
const step = 360 / ITEMS.length;
const ringEls = ITEMS.map((item, i) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'ring-item';
  btn.setAttribute('role', 'option');
  btn.setAttribute('aria-label', item.name + ', ' + money(item.price));
  const img = document.createElement('img');
  img.src = item.imgLo; img.alt = ''; img.draggable = false;
  btn.appendChild(img);
  btn.addEventListener('click', () => {
    if (drag.suppressClick) return;
    if (store.state.front === i) addToTray(item.id);
    else snapTo(i); // tapping a side item rotates it to the front
  });
  table.appendChild(btn);
  return { btn, img, item, hiLoaded: false };
});
const spotEls = Array.from({ length: TRAY_SPOTS }, () => {
  const d = document.createElement('div');
  d.className = 'tray-spot';
  trayEl.appendChild(d);
  return d;
});

// Progressive swap: front ±1 get the hi-res image after decode, once.
function upgradeImages(front) {
  [-1, 0, 1].forEach((off) => {
    const r = ringEls[(front + off + ITEMS.length) % ITEMS.length];
    if (r.hiLoaded) return;
    r.hiLoaded = true;
    const hi = new Image();
    hi.src = r.item.imgHi;
    hi.decode().then(() => { r.img.src = r.item.imgHi; }).catch(() => {});
  });
}

// --- Render: pure function of state ----------------------------------------
function render(state) {
  const R = table.clientWidth * 0.41;
  ringEls.forEach((r, i) => {
    const a = (state.angle + i * step) * Math.PI / 180;
    const x = Math.sin(a) * R;
    const y = Math.cos(a) * R * 0.42;          // ellipse: table perspective
    const depth = (Math.cos(a) + 1) / 2;       // 1 = front, 0 = back
    const s = 0.82 + depth * 0.30;             // 0.82 back -> 1.12 front
    // Position orbits; counter-rotation keeps the item upright. The item's
    // own rotate is exactly -angle, written in the same frame as position.
    r.btn.style.transform =
      `translate(${x}px, ${y}px) rotate(${-state.angle}deg) scale(${s})`;
    r.btn.style.zIndex = String(Math.round(depth * 10));
    r.btn.style.opacity = String(0.55 + depth * 0.45);
    r.btn.setAttribute('aria-selected', String(i === state.front));
  });
  const front = ITEMS[state.front];
  document.getElementById('frontName').textContent = front.name;
  document.getElementById('frontPrice').textContent = money(front.price);
  upgradeImages(state.front);

  spotEls.forEach((spot, i) => {
    const entry = state.tray[i];
    spot.classList.toggle('filled', !!entry);
    spot.innerHTML = entry
      ? `<img src="${byId(entry.id).imgLo}" alt="${byId(entry.id).name}" width="44" height="44">`
        + (entry.qty > 1 ? `<span class="badge">×${entry.qty}</span>` : '')
      : '';
  });
  const lines = state.tray.map((t) =>
    `${t.qty} × ${byId(t.id).name} — ${money(byId(t.id).price * t.qty)}`);
  document.getElementById('ticketLines').innerHTML =
    lines.map((l) => `<li>${l}</li>`).join('') || '<li>Tray is empty</li>';
  const total = money(totalOf(state.tray));
  document.getElementById('ticketTotal').textContent = total;
  document.getElementById('ticketLive').textContent =
    state.tray.length ? `Tray total ${total}` : 'Tray is empty';
  // Summary carries into booking/checkout exactly as the visitor saw it.
  document.getElementById('preorderField').value =
    lines.length ? lines.join('\n') + `\nTotal — ${total}` : '';
  document.getElementById('addFront').disabled =
    state.tray.length >= TRAY_SPOTS &&
    !state.tray.some((t) => t.id === front.id);
}
store.subscribe(render);
addEventListener('resize', () => render(store.state));

// --- Drag + flick + snap -----------------------------------------------------
const drag = { on: false, lastA: 0, vel: 0, dist: 0, suppressClick: false };
function pointerAngle(e) {
  const r = table.getBoundingClientRect();
  return Math.atan2(e.clientY - (r.top + r.height / 2),
                    e.clientX - (r.left + r.width / 2)) * 180 / Math.PI;
}
function nearestFront(angle) {
  const i = Math.round(-angle / step);
  return ((i % ITEMS.length) + ITEMS.length) % ITEMS.length;
}
function snapTo(i) {
  // Shortest-path target angle for item i at the front.
  const cur = store.state.angle;
  let target = -i * step;
  target += Math.round((cur - target) / 360) * 360;
  const proxy = { angle: cur };
  gsap.to(proxy, { angle: target, duration: reduced ? 0 : 0.55,
    ease: 'power3.out',
    onUpdate: () => store.set({ angle: proxy.angle, front: i }) });
}
table.addEventListener('pointerdown', (e) => {
  drag.on = true; drag.dist = 0; drag.vel = 0;
  drag.lastA = pointerAngle(e); drag.lastT = performance.now();
  table.setPointerCapture(e.pointerId);
});
table.addEventListener('pointermove', (e) => {
  if (!drag.on) return;
  const a = pointerAngle(e);
  let d = a - drag.lastA;
  if (d > 180) d -= 360; if (d < -180) d += 360;
  const now = performance.now();
  drag.vel = d / Math.max(now - drag.lastT, 1); // deg per ms
  drag.lastA = a; drag.lastT = now; drag.dist += Math.abs(d);
  const angle = store.state.angle + d;
  store.set({ angle, front: nearestFront(angle) });
});
table.addEventListener('pointerup', () => {
  drag.on = false;
  drag.suppressClick = drag.dist > 2; // ~6px at ring radius; tune per size
  setTimeout(() => { drag.suppressClick = false; }, 50);
  if (reduced || Math.abs(drag.vel) < 0.08) {
    snapTo(nearestFront(store.state.angle));
    return;
  }
  // Flick: decay velocity per frame, then snap when slow enough.
  const proxy = { angle: store.state.angle, vel: drag.vel * 16 };
  const tick = () => {
    proxy.angle += proxy.vel; proxy.vel *= 0.92;
    store.set({ angle: proxy.angle, front: nearestFront(proxy.angle) });
    if (Math.abs(proxy.vel) > 0.6) requestAnimationFrame(tick);
    else snapTo(nearestFront(proxy.angle));
  };
  requestAnimationFrame(tick);
});

// --- Tray: add drops onto next free spot, duplicates badge ------------------
function addToTray(id) {
  const tray = store.state.tray.map((t) => ({ ...t }));
  const existing = tray.find((t) => t.id === id);
  if (existing) existing.qty += 1;
  else if (tray.length < TRAY_SPOTS) tray.push({ id, qty: 1 });
  else return; // full: add button already disabled with reason in render
  store.set({ tray });
  // Bounce the spot the item landed on (clone-flight is project polish;
  // the spot bounce + badge is the required feedback).
  const spot = spotEls[tray.findIndex((t) => t.id === id)];
  if (!reduced && spot) {
    gsap.fromTo(spot, { scale: 1.15 }, { scale: 1, duration: 0.5,
      ease: 'back.out(1.6)' });
  }
}
function removeFromTray(id) {
  const tray = store.state.tray.map((t) => ({ ...t }));
  const entry = tray.find((t) => t.id === id);
  if (!entry) return;
  entry.qty -= 1;
  store.set({ tray: tray.filter((t) => t.qty > 0) });
}
document.getElementById('addFront').addEventListener('click', () =>
  addToTray(ITEMS[store.state.front].id));
spotEls.forEach((spot, i) => {
  spot.addEventListener('click', () => {
    const entry = store.state.tray[i];
    if (entry) removeFromTray(entry.id);
  });
});

// Keyboard: arrows rotate the ring one item; Enter adds the front item.
table.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') snapTo((store.state.front + 1) % ITEMS.length);
  if (e.key === 'ArrowLeft') {
    snapTo((store.state.front - 1 + ITEMS.length) % ITEMS.length);
  }
});
```

Notes on the recipe:

- **Ellipse, not circle:** `y × 0.42` flattens the orbit into a table seen at an angle; depth scale/opacity/z-index all derive from the same `cos`, so front/back ordering can never disagree with position. A true circle (`y × 1`) suits a wall-clock/ferris layout — keep the same depth maths.
- **Counter-rotation honesty:** because items are positioned by transform rather than a rotating parent, "counter-rotate" is the `rotate(-angle)` term. If you do rotate a parent ring, children must get exactly `-angle` in the same frame — never a tweened approximation.
- **Clone flight:** for the full drop, clone the front image, FLIP it from ring-front rect to spot rect over 0.5s, then reveal the spot. The state write happens immediately (ticket updates at tap, not at landing); the flight is decoration over already-true state.
- **Store shape is the contract:** `{angle, front, tray}` plus derived total and summary. Booking, checkout, persistence (`localStorage`) and analytics all read this one object — add fields, never parallel copies.

## Mobile / touch replacement

- Pointer events unify mouse/touch; `touch-action:none` on the table only, so page scroll still works everywhere else. Never trap vertical scroll on a full-screen table — cap table height and leave scrollable margins.
- Items grow to 30% width, tray spots shrink to 52px but stay ≥44px tap targets with gaps. Add/remove are taps, never long-press or drag-to-tray (drag is already the ring's gesture; overloading it loses items).
- Flick physics identical; snap duration may shorten to 0.45s on small screens where travel distance is shorter. Hi-res swap still front ±1 only — mobile data is not spent on back-of-ring images.
- The ticket collapses to a sticky bottom bar (total + continue) with lines expandable; the summary field and totals remain identical.

## Accessibility

- `prefers-reduced-motion` mandatory: no flick momentum, snap and drop are instant (duration 0), no bounce. Rotation by drag still tracks the hand 1:1 (user-controlled), and arrow-key rotation jumps item to item.
- The ring is a `listbox` of real buttons with names and prices; arrow keys rotate, Enter/Space on the front item adds, side items rotate to front. A visually-hidden list fallback (or the ticket itself) gives screen-reader users the same catalogue and selection without the spatial metaphor.
- Tray total is announced politely on change (`aria-live`); add/remove buttons state their effect ("Add Item A, $12.00", "Remove one Item A"). Spots are buttons when filled, inert when empty — never focusable voids.
- Prices, quantities and total are text at all times; the ×n badge is text, not an image. Focus order: ring → add → tray → ticket → form, matching visual order; focus is never moved by rotation or snap.

## Performance

- Render writes transforms/opacity/z-index only — compositor work, no layout. One render per state change; drag writes at pointermove rate, which the browser already throttles to frame rate.
- Images: 320px ring set up front (7 × ~20KB), 960px only for front ±1 after decode. Preloading every hi-res image is the classic way this pattern gets slow; progressive swap exists to prevent it.
- `will-change: transform` on ring items only (≤9 elements). Tray, ticket and form render on tray changes, not on angle changes — split `render` if profiling shows ticket DOM churn during drag.
- No canvas, no WebGL, no per-frame allocation in the drag path beyond the state patch. This pattern should hold 60fps on a low-end phone.

## Do / Don't

- ✅ Do keep angle, front and tray in one store; derive total and summary.
- ✅ Do counter-rotate by exactly −angle in the same frame as positioning.
- ✅ Do snap to the nearest item, suppress click after drag, upgrade images progressively front-first.
- ✅ Do drop onto the next free spot with a bounce; badge duplicates ×n.
- ✅ Do carry the summary into the form as readable text the visitor saw.
- ❌ Don't let items tip, lag or ease separately from the table.
- ❌ Don't accumulate the total with +=; recompute from tray contents.
- ❌ Don't consume a second spot for a duplicate, or hide capacity limits.
- ❌ Don't make drag the only way to browse, add or remove.
- ❌ Don't preload hi-res images for the whole ring.

## Combination notes

- **Router:** `3d-product-site-playbook` places this picker in a full product journey (line-up → configure → build → book) and sequences the siblings.
- **3D items:** register ring items as slots with `fixed-webgl-dom-sync` when they are models/photo-planes; `photo-configurator` supplies the configured finish that the tray then collects — merge finish state into the store.
- **Identity:** `design-md` tokens for table size, spot count and ticket styling; `color-palette-system` for table/tray/ticket surfaces that keep prices legible; `font-pairing-system` for ticket numerals (tabular figures, so totals don't jitter as digits change).
- **Micro layer:** `micro-interactions` for add-button press, badge pop and ticket line entry — small DOM feedback over the same store.
- **Kin:** `scroll-menu-book` (browse-then-build companion), `seat-picker-3d` (same store-and-summary contract, spatial seats), `gallery-corridor-walk`, `exploded-view-scroll`, `cursor-mist-reveal`, `velocity-jelly-ribbon` as surrounding page effects. Clashes with cover-flow/3d-carousel family on the same screen — two rings is one too many.

## Source note

Mechanisms inspired by the public showcase/playbook repositories of @genz.webdeveloper (source private; screenshots and design notes only). This skill is an original implementation written from the extracted mechanisms — no prompt or pseudocode text is reproduced, and all product language is generic.
