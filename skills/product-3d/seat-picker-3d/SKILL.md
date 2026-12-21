---
name: seat-picker-3d
description: "Build a best-seats finder plus 3D venue camera for cinemas, theatres and stadiums \u2014 scan rows \u00d7 contiguous windows, skip sold seats, aisle-crossing windows and couple-splitting gaps, score = centre distance \u00d7 1.2 + sweet-spot row distance; camera clamped inside walls/ceiling and above seats, straight-line moves only (curved paths clip geometry), presets for overview / balcony / bird's-eye / from-seat, view-from-seat preview, screen video faded when off-axis; flow aerial \u2192 stand \u2192 block \u2192 seat \u2192 view. A complete 2D seat map fallback is mandatory for accessibility and booking completion \u2014 the 3D view never gates purchase."
---

# Seat Picker 3D (Best Seats + Venue Camera)

Choosing seats from a flat grid of dots asks the visitor to imagine the room. This skill removes the imagining:
a finder scans the house and proposes the genuinely best contiguous seats for the party size, and a 3D camera
flies the visitor from an aerial of the venue down to the actual view from those seats — screen, sightlines and
all — before they pay. The flow is a funnel with five stops: **aerial → stand → block → seat → view**, each stop
one decision smaller than the last.

Two systems, kept separate. The **finder** is pure data: rows, seats, aisles, sold state, a scoring rule anyone
can audit. The **camera** is pure staging: clamped inside the room, moving in straight lines between authored
presets. Either works without the other, and both sit on top of a complete **2D seat map that is mandatory** —
it is the accessible, bookable truth; the 3D view is the persuasion layer above it.

## When to use

- Cinemas, theatres, arenas and stadiums selling reserved seats where view quality varies enough to matter
  (raked rows, balconies, side blocks, obstructed corners) — especially at premium pricing, where "show me the
  view" justifies the tier.
- Parties of 2–8 who want to sit together — the contiguous-window scan is built for exactly that question.
- Venues with a simple, honest geometry you can model: raked floor, balcony tiers, one screen or stage focus.

## When NOT to use

- General admission, tiny rooms where every seat is equivalent, or standing venues. A camera tour of a 60-seat
  room is theatre about theatre.
- When seat inventory data is unreliable. A finder recommending sold seats destroys trust faster than no finder
  at all.
- As a replacement for the 2D map, ever. If the budget forces a choice, ship the excellent 2D map and skip the
  3D.

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Finder scan | Every row × every contiguous window of party size `n` (2–8) | Exhaustive, not heuristic. A 1,000-seat house is a few thousand windows — trivial. |
| Hard skips | Any sold/blocked seat in window; window crossing an aisle; window leaving a **single orphan seat** beside it (couple-splitting) | Orphan rule: a lone unsold seat stranded between the window and a sold seat/aisle/end is nearly unsellable. Skip, unless no window survives — then relax orphans first, never sold/aisle. |
| Score | `score = centreDistance × 1.2 + sweetSpotRowDistance`, lower wins | Centre distance in seats from row centre; row distance in rows from the sweet-spot row. |
| Centre weight | **1.2** | Being off-centre hurts slightly more than being a row off. Tune per venue; document the change. |
| Sweet-spot row | Authored per venue, typically **55–65%** of row depth from the screen | Where screen fills view without neck strain. Never default to the front row. |
| Suggestions shown | Top **3** windows, labelled best / closer / further (or by tier) | One answer feels like a trap; three feels like advice. |
| Camera clamp | Inside walls and ceiling with **0.5m** margin; **≥1.1m** above the seat row beneath | Clamp every frame, including during moves. The camera never leaves the room or dips into heads. |
| Camera moves | **Straight-line** interpolation of position and look-target, 1.2–1.8s, ease-in-out | Curved/orbit paths clip balconies, pillars and seat backs. Straight lines between checked presets are predictable and safe. |
| Presets | Overview, balcony, bird's-eye, from-seat | Authored coordinates per venue, each verified inside the clamp box. |
| From-seat eye height | **1.15m** above the seat base, at the seat's position | Seated eye height. Standing height oversells every view. |
| Screen video fade | Fade screen content out when view angle to screen normal exceeds **~55°**, fully faded by **70°** | Off-axis, a bright screen texture looks wrong and implies a view the seat doesn't have. Fade to a dim house state instead. |
| Flow stops | Aerial → stand → block → seat → view | Each stop: one camera preset + one decision. Back always available; skipping to the 2D map always available. |
| 2D fallback | Full seat map, same inventory, same selection state, keyboard-operable | Mandatory. Synced both ways with the 3D selection. |

## Build recipe

Finder first (data), camera second (staging), 2D map always (truth). The 3D renderer is interchangeable — the
recipe keeps it behind a tiny interface (`setCamera`, `highlightSeats`) so Three.js, a canvas renderer or a pre-
rendered panorama can fill it.

```html
<section class="seat-picker">
  <div class="venue-3d" id="venue3d" aria-hidden="true"><!-- WebGL canvas mounts here --></div>

  <div class="picker-panel">
    <ol class="flow-steps">
      <li data-step="aerial">Venue</li><li data-step="stand">Stand</li><li data-step="block">Block</li>
      <li data-step="seat">Seats</li><li data-step="view">Your view</li>
    </ol>
    <label>Party size <input id="partySize" type="number" min="1" max="8" value="2"></label>
    <div id="suggestions" role="group" aria-label="Best available seats"></div>
    <div class="presets" role="group" aria-label="Camera views">
      <button data-preset="overview">Overview</button><button data-preset="balcony">Balcony</button>
      <button data-preset="birdsEye">Bird's-eye</button><button data-preset="fromSeat">View from seat</button>
    </div>
    <button id="toggle2d" aria-expanded="false">Choose on 2D seat map</button>
  </div>

  <div class="seat-map-2d" id="seatMap2d" hidden>
    <p class="screen-label">SCREEN</p>
    <div id="seatGrid"></div>
  </div>
</section>
```

```css
.seat-picker { position: relative; }
.venue-3d { aspect-ratio: 16/9; background: #0b0b10; border-radius: 16px; overflow: hidden; }
.venue-3d canvas { width: 100%; height: 100%; display: block; }
.picker-panel { display: grid; gap: 14px; padding: 18px 0; }
.flow-steps { display: flex; gap: 8px; list-style: none; padding: 0; margin: 0; }
.flow-steps li { padding: 6px 12px; border-radius: 999px; background: #1a1a22; color: #cfcfe0; }
.flow-steps li[aria-current="step"] { background: #f4f1ea; color: #141414; }
.seat-map-2d { padding: 18px; overflow-x: auto; }
.screen-label { text-align: center; letter-spacing: 0.4em; opacity: 0.7; }
#seatGrid { display: grid; gap: 6px; justify-content: center; }
.seat-row { display: flex; gap: 6px; align-items: center; }
.seat-btn { width: 30px; height: 30px; border-radius: 8px 8px 3px 3px; border: 0; background: #2a2a38; color: #eee; cursor: pointer; }
.seat-btn[aria-pressed="true"] { background: #ffb703; color: #141414; }
.seat-btn:disabled { opacity: 0.25; cursor: not-allowed; }
.aisle-gap { width: 26px; }
```

```js
// SEAT PICKER 3D — finder (data) + clamped straight-line camera (staging).
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Venue model. Rows front-to-back; seats left-to-right as seen facing the
// screen. `aislesAfter` lists seat indices after which an aisle breaks the
// row. `sold` holds "row:seat" keys. Coordinates in metres for the camera.
const VENUE = {
  sweetSpotRow: 8, // ~60% of 14 rows from the screen
  bounds: { minX: -14, maxX: 14, minY: 0, maxY: 9, minZ: -4, maxZ: 26 },
  rows: Array.from({ length: 14 }, (_, r) => ({
    seats: 22, aislesAfter: [5, 15], y: 0.4 + r * 0.42, z: 6 + r * 1.05
  })), // three blocks per row; rake rises and recedes per row
  sold: new Set(['8:10', '8:11', '7:9', '9:12', '5:4', '10:15'])
};
const seatKey = (r, s) => r + ':' + s;
const isSold = (r, s) => VENUE.sold.has(seatKey(r, s));

// --- Best-seats finder --------------------------------------------------------
// Scan rows × contiguous windows; skip sold, aisle-crossing and
// couple-splitting (orphan-leaving) windows; score centre×1.2 + row distance.
function findBestSeats(partySize, { relaxOrphans = false } = {}) {
  const results = [];
  VENUE.rows.forEach((row, r) => {
    const centre = (row.seats - 1) / 2;
    for (let start = 0; start + partySize <= row.seats; start++) {
      const end = start + partySize - 1;
      let ok = true;
      for (let s = start; s <= end && ok; s++) {
        if (isSold(r, s)) ok = false;                       // sold in window
        if (s < end && row.aislesAfter.includes(s)) ok = false; // crosses aisle
      }
      if (!ok) continue;
      if (!relaxOrphans) {
        // Couple-splitting check: strand a single seat vs sold/aisle/end?
        const leftFree = start - 1 >= 0 && !isSold(r, start - 1) && !row.aislesAfter.includes(start - 1);
        const leftBeyondBlocked = start - 2 < 0 || isSold(r, start - 2) || row.aislesAfter.includes(start - 2);
        const rightFree = end + 1 < row.seats && !isSold(r, end + 1) && !row.aislesAfter.includes(end);
        const rightBeyondBlocked = end + 2 >= row.seats || isSold(r, end + 2) || row.aislesAfter.includes(end + 1);
        if ((leftFree && leftBeyondBlocked) || (rightFree && rightBeyondBlocked)) continue;
      }
      const windowCentre = start + (partySize - 1) / 2;
      const score = Math.abs(windowCentre - centre) * 1.2 + Math.abs(r - VENUE.sweetSpotRow);
      results.push({ row: r, start, seats: partySize, score });
    }
  });
  results.sort((a, b) => a.score - b.score);
  if (!results.length && !relaxOrphans) return findBestSeats(partySize, { relaxOrphans: true });
  return results.slice(0, 3);
}

// --- Camera: clamped, straight-line moves between presets ---------------------
const PRESETS = {
  aerial:   { pos: [0, 16, 34],  look: [0, 0, 12] },  // outside/above: entry shot only
  overview: { pos: [0, 7.5, 24], look: [0, 1.5, 4] },
  balcony:  { pos: [-9, 6.8, 20], look: [0, 2, 2] },
  birdsEye: { pos: [0, 8.6, 15], look: [0, 0, 14.9] }
};
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
function clampCamera(pos) {
  const b = VENUE.bounds, m = 0.5;               // 0.5m inside walls/ceiling
  const x = clamp(pos[0], b.minX + m, b.maxX - m);
  const z = clamp(pos[2], b.minZ + m, b.maxZ - m);
  // Above seats: find the row beneath z, keep ≥1.1m over its seat height.
  const rowBeneath = VENUE.rows.reduce((best, row) => (row.z <= z ? row : best), VENUE.rows[0]);
  const minY = rowBeneath.y + 1.1;
  const y = clamp(pos[1], minY, b.maxY - m);
  return [x, y, z];
}
// Renderer interface: implement with Three.js / canvas / panorama.
const renderer = { setCamera(pos, look) {}, highlightSeats(sel) {}, setScreenBrightness(v) {} };
let cam = { pos: [...PRESETS.overview.pos], look: [...PRESETS.overview.look] };
let camAnim = null;
function flyTo(preset) {
  const from = { pos: [...cam.pos], look: [...cam.look] };
  const to = { pos: clampCamera(preset.pos), look: [...preset.look] };
  if (reduced) { cam = to; renderer.setCamera(cam.pos, cam.look); return; }
  const t0 = performance.now(), dur = 1500;
  cancelAnimationFrame(camAnim);
  const step = (now) => {
    const t = clamp((now - t0) / dur, 0, 1);
    const e = t * t * (3 - 2 * t);                 // ease-in-out, straight line
    cam = {
      pos: clampCamera(from.pos.map((v, i) => v + (to.pos[i] - v) * e)),
      look: from.look.map((v, i) => v + (to.look[i] - v) * e)
    };
    renderer.setCamera(cam.pos, cam.look);
    updateScreenFade();
    if (t < 1) camAnim = requestAnimationFrame(step);
  };
  camAnim = requestAnimationFrame(step);
}
// Fade screen video when the camera is off-axis to the screen (normal +z).
function updateScreenFade() {
  const dx = cam.look[0] - cam.pos[0], dz = cam.look[2] - cam.pos[2];
  const angle = Math.abs(Math.atan2(dx, -dz)) * 180 / Math.PI;
  const fade = clamp((angle - 55) / 15, 0, 1);     // gone by ~70°
  renderer.setScreenBrightness(1 - fade * 0.85);
}
// View-from-seat: seated eye height at the chosen seat, looking at screen.
function viewFromSeat(sel) {
  const row = VENUE.rows[sel.row];
  const seatX = (sel.start + (sel.seats - 1) / 2 - (row.seats - 1) / 2) * 0.55;
  flyTo({ pos: [seatX, row.y + 1.15, row.z], look: [0, 2.6, 0] });
}

// --- Flow: aerial → stand → block → seat → view --------------------------------
const FLOW = ['aerial', 'stand', 'block', 'seat', 'view'];
let flowStep = 0, selection = null;
function goToStep(step) {
  flowStep = FLOW.indexOf(step);
  document.querySelectorAll('.flow-steps li').forEach((li) =>
    li.toggleAttribute('aria-current', li.dataset.step === step));
  if (step === 'aerial') flyTo(PRESETS.aerial);
  if (step === 'stand' || step === 'block') flyTo(PRESETS.overview);
  if (step === 'seat') flyTo(PRESETS.birdsEye);
  if (step === 'view' && selection) viewFromSeat(selection);
}
function selectSeats(sel) {
  selection = sel;
  renderer.highlightSeats(sel);
  syncSeatMap();                                   // 2D map mirrors selection
}

// --- Mandatory 2D seat map: same inventory, same selection, keyboard-first ----
const grid = document.getElementById('seatGrid');
function buildSeatMap() {
  VENUE.rows.forEach((row, r) => {
    const rowEl = document.createElement('div'); rowEl.className = 'seat-row';
    const label = document.createElement('span'); label.textContent = String.fromCharCode(65 + r);
    rowEl.append(label);
    for (let s = 0; s < row.seats; s++) {
      const btn = document.createElement('button'); btn.className = 'seat-btn';
      btn.textContent = s + 1; btn.disabled = isSold(r, s);
      btn.dataset.row = r; btn.dataset.seat = s; btn.setAttribute('aria-pressed', 'false');
      btn.setAttribute('aria-label', `Row ${label.textContent} seat ${s + 1}${btn.disabled ? ', sold' : ''}`);
      btn.addEventListener('click', () => {
        const n = Number(document.getElementById('partySize').value) || 1;
        selectSeats({ row: r, start: s, seats: n });
      });
      rowEl.append(btn);
      if (row.aislesAfter.includes(s)) {
        const gap = document.createElement('span');
        gap.className = 'aisle-gap'; gap.setAttribute('aria-hidden', 'true'); rowEl.append(gap);
      }
    }
    grid.append(rowEl);
  });
}
function syncSeatMap() {
  grid.querySelectorAll('.seat-btn').forEach((btn) => {
    const r = Number(btn.dataset.row), s = Number(btn.dataset.seat);
    const on = !!selection && r === selection.row && s >= selection.start && s < selection.start + selection.seats;
    btn.setAttribute('aria-pressed', String(on));
  });
}
buildSeatMap();
document.getElementById('toggle2d').addEventListener('click', (e) => {
  const map = document.getElementById('seatMap2d');
  map.hidden = !map.hidden;
  e.currentTarget.setAttribute('aria-expanded', String(!map.hidden));
});

// Suggestions wire-up: top 3 windows, one tap to select + preview the view.
function renderSuggestions() {
  const n = clamp(Number(document.getElementById('partySize').value) || 2, 1, 8);
  const box = document.getElementById('suggestions');
  box.replaceChildren(...findBestSeats(n).map((sel, i) => {
    const btn = document.createElement('button');
    const rowName = String.fromCharCode(65 + sel.row);
    btn.textContent = `${i === 0 ? 'Best seats' : 'Also good'}: row ${rowName}, seats ${sel.start + 1}–${sel.start + sel.seats}`;
    btn.addEventListener('click', () => { selectSeats(sel); goToStep('view'); });
    return btn;
  }));
}
document.getElementById('partySize').addEventListener('change', renderSuggestions);
document.querySelectorAll('[data-preset]').forEach((btn) =>
  btn.addEventListener('click', () => {
    if (btn.dataset.preset === 'fromSeat' && selection) viewFromSeat(selection);
    else if (PRESETS[btn.dataset.preset]) flyTo(PRESETS[btn.dataset.preset]);
  }));
renderSuggestions();
goToStep('aerial');
```

Notes on the recipe:

- **Why straight lines only:** a curved or orbiting path between two safe presets passes through unchecked space
  — balcony fronts, pillars, seat backs. A straight segment between two verified points, clamped every frame,
  can still cross a balcony edge on some geometries; verify each preset *pair* the flow actually flies, and
  raise the path's midpoint (two straight segments via a high waypoint) where it would clip.
- **Aerial is the one outside shot** — it establishes the venue before entering. It is exempt from the interior
  clamp as an entry framing; every interior preset and the from-seat view are clamped. If the venue model has no
  exterior, start at overview and drop the aerial stop.
- **Scoring honesty:** show why a suggestion won in plain words ("centre of row J, our sweet-spot row") when
  space allows. A finder visitors can't interrogate reads as upselling.
- **Inventory is live data.** Re-run the finder and rebuild sold state on every selection attempt and before
  payment; a window sold mid-flow must fail gracefully back to fresh suggestions, never to a dead end.
- Price tiers, accessibility seats and companion seats are data flags on seats, filtered before scoring — never
  post-hoc patches on the result.

## Mobile / touch replacement

- The 3D canvas shrinks; the decisions don't. On phones the flow becomes a vertical stack: venue view, party
  size, suggestions, view-from-seat, with the 2D map one tap away and fully usable at 30px seat targets
  (horizontal scroll with row labels pinned, never pinch-to-book).
- No hover anywhere: presets and suggestions are buttons; camera moves are tap-triggered flights, not drag-
  orbit. If free look is offered, it is drag-to-look from a fixed preset position, still clamped — never free
  flight on touch.
- Reduce model fidelity before reducing function: fewer seat meshes (instancing), no screen video (a still,
  faded off-axis the same way), capped DPR. The finder and 2D map are unaffected by GPU budget.
- View-from-seat is the money shot on mobile — make it reachable in two taps from landing (party size → best
  seats → view).

## Accessibility

- **The 2D seat map is mandatory, complete and synced.** Every seat bookable in 3D is bookable in 2D with
  keyboard alone: real buttons, row/seat labels, sold state announced, `aria-pressed` selection, visible focus.
  Booking completion never requires the canvas.
- The 3D canvas is `aria-hidden`; its information (which seats, what view) is duplicated in text: suggestion
  labels name row and seats, and the view step gets a text summary ("Row J, centre — screen fills your view,
  slight downward angle").
- **`prefers-reduced-motion: reduce` is mandatory:** camera flights become instant cuts between presets (as
  coded), no aerial swoop, no ambient camera drift. The flow and finder are unchanged.
- Colour is never the only seat state: sold seats are disabled and labelled, selected seats carry `aria-pressed`
  and a text summary, tiers are named in text, not just hue.
- Flow steps are a list with `aria-current="step"`; back and skip-to-map controls are always present and
  reachable in tab order.

## Performance

- The finder is O(rows × seats × party size) — microseconds. Run it on party-size change and inventory refresh,
  never per frame.
- Seat meshes: one instanced mesh for the house, one highlight material swap for selection. Thousands of
  individual seat objects will sink mid-range phones.
- Screen video: one small muted loop or a still; decode cost must not compete with the camera flight. Fade is a
  brightness uniform, not a second texture.
- Pause rendering when the picker is off screen or the tab hidden; the scene is static between flights, so
  render on demand (flight frames + selection changes) rather than a permanent rAF loop.
- Lazy-load the 3D engine after the 2D map and suggestions are usable. First paint is a working booking page; 3D
  arrives as enhancement.

## Do / Don't

- ✅ Do scan exhaustively and skip sold, aisle-crossing and couple-splitting windows before scoring.
- ✅ Do score transparently — centre distance × 1.2 + sweet-spot row distance — and offer the top 3, not a single
  decree.
- ✅ Do clamp the camera inside the room and above seats every frame, and fly straight lines between verified
  presets.
- ✅ Do fade the screen when off-axis, and preview from seated eye height (1.15m), not standing.
- ❌ Don't fly curved/orbit paths through the house; they clip geometry the presets were checked to avoid.
- ❌ Don't strand orphan single seats to satisfy a party — relax the rule only when no window survives, and say
  so.
- ❌ Don't gate booking, pricing or seat choice behind the 3D view; the 2D map is the truth and always present.
- ❌ Don't oversell views: no wide-angle from-seat shots, no raised eye height, no bright screen from a side
  seat.

## Combination notes

- **3d-product-site-playbook** (router): this is the booking chapter pattern — pick it when the "product" is a
  place and the decision is where to sit. Marketing chapters above it can use the playbook's other skills; the
  picker itself stays calm.
- **velocity-jelly-ribbon**: marquee lean is welcome in the hero above the picker, never on seat maps, prices or
  the flow steps.
- **exploded-view-scroll**: both are heavy pinned/camera chapters; a venue page gets one. Seat picking wins when
  tickets are the goal.
- Pairs well with a simple showtime/date selector above and an order summary below — both plain DOM, both
  outside the canvas.
- For walkable spaces (restaurant tables, expo booths), the same finder logic applies with tables/booths as
  units and distance-to-focus as the score; the clamp and straight-line camera rules carry over unchanged.

## Source note

Mechanisms inspired by the public showcase repositories of alagappan567 (@genz.webdeveloper) — best-seats
scanning, clamped venue cameras and aerial-to-seat booking flows observed as behaviours. The source repositories
are private; no code or text was copied. This skill is an original implementation written from the observed
mechanisms, with no brand defaults.
