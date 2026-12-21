---
name: avatar-group-hover
description: "Build an overlapping avatar row (facepile plus +N overflow chip) where hovering or focusing one avatar lifts it and its neighbours lift proportionally less by exponential index-distance falloff (lift -4px subtle or -8px expressive, falloff 0.45, active scale 1.05, 320ms), with name tooltip and z-raise. Use for team/social-proof identity summaries; never scale neighbours (that is 12-dock-magnification), never fake affordance on non-clickable faces."
---

# Avatar Group Hover — neighbour-lift falloff

The primary motion is one avatar lifting out of an overlapping row. The **secondary craft
detail is that its neighbours lift too**, by index-distance falloff: the neighbour rises about
half as far, the next barely at all. Lifting only the hovered face makes the row twitch — one
circle jumps out of a rigid stack. The falloff is what makes the row read as one soft object.

Component-level micro-interaction, routed by `micro-interactions`. Many groups per page are
fine; one craft detail per component.

## When to use

- Collaborators on a doc, attendees, assignees, "trusted by / joined by" social-proof rows —
  anywhere *who and how many* must fit in minimal width and stay inspectable.
- Interactive faces (links/buttons) or a summary group whose `+N` chip opens the member list.

## When NOT to use

- Member-management UI (use a list), exact identity of many people, a single person (plain
  avatar). Past ~5 visible faces it is texture, not people.
- Non-clickable faces with lift + pointer cursor — affordance dishonesty. Static summaries
  stay static, or only `+N` is interactive.
- Scaling neighbours with the active face: that is dock magnification, a different skill.
- Overlap beyond ~40% of diameter — faces disappear. Readable band is 25–35%.

## Reference examples

Charles Liu's demo internals are not linked and are never claimed; values are from public
equivalents.

- Alexi Taylor, Avatar Group Hover — **opened**. Closest public match: lift −4px, falloff
  0.45 exponential, active scale 1.05, 320ms, ease-in `cubic-bezier(0.22,1,0.36,1)`,
  overshoot release; adapted from transitions.dev `--p11-*` tokens.
  https://www.alexitaylor.dev/codebytes/transitions/avatar-group-hover
- Paragon UI Avatar Group — **opened**. Same mechanic productionised: `lift=4`,
  `falloff=0.45`, fine-pointer gate, reduced-motion skip, descending z, `+N` aria-label.
  Note: same constants as above — one parameter lineage, not independent confirmation.
  https://www.paragon-ui.com/docs/avatar-group
- Capture Motion animated avatar stack — **opened**. Fan-out school: 48px faces, symmetric
  spread to +4px gap, stagger 35ms open / 25ms close, hovered −8px scale 1.1, tooltip 150ms,
  tap-to-open on touch. https://capturemotion.dev/blog/animated-avatar-stack/
- liten Avatar Group — **opened**. Motion spring spread (stiffness 320, damping 26), hover
  y −4; no focus/touch/reduced-motion handling in published code — a gap, not a model.
  https://ui.liten.design/docs/avatar-group
- Material UI AvatarGroup — **opened**. Static contract: `max` (default 5), `total`,
  surplus rendering, spacing presets. No hover motion — the motion layer is the craft add.
  https://material-ui.netlify.app/material-ui/react-avatar/
- Aceternity animated tooltip (Svelte port) — **opened**. Spring tooltip card following the
  pointer; copy the tooltip physics, not its selector bug; no keyboard/touch handling.
  https://aceternity.sveltekit.io/components/animated-tooltip
- Keyframery parting model, Koala UI, SmoothUI, Nexus proximity model — **snippet-only**.
  Parting ±6px via sibling selectors; Nexus hoverScale 1.3 pointer-driven is the dock-like
  boundary case, not the canonical form.

## Design tokens

| Token | Default | Range / notes |
|---|---|---|
| Diameter | 40px | 32 dense · 48 hero · 56 featured |
| Visible faces `max` | 5 + `+N` | 4 compact · 3 mobile · never `+0`, avoid `+1` (show the person) |
| Rest overlap | −0.30 × diameter (−12px @40) | 25–35% band; `margin-inline-start` for RTL |
| Ring | 2px surface colour | 2.5–3px at ≥48px; never fixed white on dark grounds |
| Peak lift | −4px subtle / −8px expressive | −3…−10px; beyond ~10px covers the tooltip |
| Falloff | 0.45 exponential by index | 0.35 tight … 0.55 soft |
| Neighbour lift (derived) | −1.8px / −0.81px at distance 1/2 (4px peak) | −3.6 / −1.62 at 8px peak; beyond distance 2 is sub-pixel garnish |
| Active scale | 1.05 | 1.1 fan-out hero; neighbours never scale |
| Parting (optional) | ±6px | Or full fan to +4px gap; pick one secondary, or half-strength lift + parting |
| Duration | 320ms | 140–180ms dense product chrome; fan stagger 35ms open / 25ms close |
| Easing in | `cubic-bezier(0.22,1,0.36,1)` | Spring 320/26 spread, 400/30 lift |
| Easing out | `cubic-bezier(0.34,1.56,0.64,1)` moderate overshoot | `cubic-bezier(0.34,3.85,0.64,1)` is the playful ceiling, dips below baseline |
| Tooltip | Name (+role/status), 8px above, 150ms ease-out, 0 delay | First-open ≤150ms + 300ms skip window; focus opens instantly; text never bounces |
| Z-index | Rest `count − i`, `+N` 0, active above all, tooltip top | Set instantly, never transitioned — lift must happen above the overlapping neighbour |

Falloff formula: `shift(i) = lift × 0.45^|i − active|`. Influence 1 / 0.45 / 0.20 / 0.09.
Linear falloff moves neighbours too much with a hard cutoff; cosine heaves the whole row.
The driver is discrete: active index changes on enter/focus, every item transitions to its
target. No per-frame recomputation, no dependence on pointer position inside the avatar.
`transform: translateY(...) scale(...)` in that order so scaling never amplifies the lift;
origin centre (avatars lift off the row, unlike the dock's bottom-centre baseline).

## Build recipe

Complete working example: interactive list model, neighbour lift + tooltip, focus parity.

```html
<ul class="facepile" id="facepile" aria-label="Collaborators">
  <li><button type="button" aria-label="Ada Lovelace"><img src="https://picsum.photos/seed/ada/80/80" alt=""><span class="tip">Ada · Owner</span></button></li>
  <li><button type="button" aria-label="Ben Carter"><img src="https://picsum.photos/seed/ben/80/80" alt=""><span class="tip">Ben · Editor</span></button></li>
  <li><button type="button" aria-label="Chen Wei"><img src="https://picsum.photos/seed/chen/80/80" alt=""><span class="tip">Chen · Editor</span></button></li>
  <li><button type="button" aria-label="Dana Ruiz"><img src="https://picsum.photos/seed/dana/80/80" alt=""><span class="tip">Dana · Viewer</span></button></li>
  <li><button type="button" class="more" aria-label="3 more members">+3<span class="tip">3 more members</span></button></li>
</ul>
<style>
.facepile{display:flex;list-style:none;margin:0;padding:24px 0 0}
.facepile li{position:relative}
.facepile li+li{margin-inline-start:-12px}
.facepile button{position:relative;width:40px;height:40px;padding:0;border:2px solid #fff;border-radius:50%;
  background:#e8e8f0;color:#333;font:600 13px system-ui;cursor:pointer;
  transition:transform 320ms cubic-bezier(.22,1,.36,1)}
.facepile img{width:100%;height:100%;border-radius:50%;display:block;object-fit:cover}
.facepile button:focus-visible{outline:3px solid #4da3ff;outline-offset:2px}
.facepile .tip{position:absolute;bottom:calc(100% + 8px);left:50%;transform:translate(-50%,4px);
  background:#111;color:#fff;font:500 12px system-ui;padding:4px 8px;border-radius:6px;white-space:nowrap;
  opacity:0;pointer-events:none;transition:opacity 150ms ease-out,transform 150ms ease-out;z-index:50}
.facepile button:hover .tip,.facepile button:focus-visible .tip{opacity:1;transform:translate(-50%,0)}
@media (prefers-reduced-motion:reduce){
  .facepile button,.facepile .tip{transition:none}
}
</style>
<script>
const items = [...document.querySelectorAll('#facepile li')];
const LIFT = -4, FALLOFF = 0.45;
const fine = matchMedia('(hover:hover) and (pointer:fine)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
function setActive(active) {
  items.forEach((li, i) => {
    const btn = li.firstElementChild;
    btn.style.transitionTimingFunction = active === null
      ? 'cubic-bezier(.34,1.56,.64,1)' : 'cubic-bezier(.22,1,.36,1)';
    if (active === null || reduced.matches) { btn.style.transform = ''; li.style.zIndex = items.length - i; return; }
    const shift = LIFT * Math.pow(FALLOFF, Math.abs(i - active));
    btn.style.transform = 'translateY(' + shift + 'px)' + (i === active ? ' scale(1.05)' : '');
    li.style.zIndex = i === active ? items.length + 1 : items.length - i;
  });
}
items.forEach((li, i) => {
  li.addEventListener('pointerenter', () => { if (fine.matches) setActive(i); });
  li.addEventListener('focusin', () => setActive(i));
});
document.getElementById('facepile').addEventListener('pointerleave', () => setActive(null));
document.getElementById('facepile').addEventListener('focusout', e => {
  if (!e.currentTarget.contains(e.relatedTarget)) setActive(null);
});
setActive(null);
</script>
```

Variants: parting (neighbours step ±6px horizontally, pure-CSS sibling selectors possible)
or full group fan-out on group hover (symmetric spread, stagger 35/25ms). Pick one secondary
at full strength; half-strength lift + parting is the richest read. Lift + full fan fights —
the fan already moves every neighbour.

## Mobile / touch

- No hover, so neighbour-lift simply does not happen; gate listeners on
  `(hover:hover) and (pointer:fine)`. Rest stack renders clean — the honest baseline.
- Tap schools: straight to action; tap toggles fan, tap outside closes; or first tap spreads
  and never activates a half-hidden face, second tap activates (safest under overlap).
- Hit areas are the real problem: visible pitch = diameter − overlap (40 − 12 = 28px).
  Use ≥40px faces on touch, lower `max` to 3, tap-to-spread, or make `+N` / the whole group
  the single target opening the member list. Interactive targets want ≥44px, minimum 24px.

## Accessibility

- Two valid models: (a) summary — group labelled as one phrase ("Ada, Ben, Chen and 3 more
  collaborators"), faces decorative, only `+N` interactive; (b) interactive — list of real
  buttons/links, each accessible name is the person's full name (initials alone mean
  nothing), group `role="group"` + label. Failure mode: eight unlabelled images in a row.
- Keyboard parity is part of the effect: focus sets the same active index — same lift,
  z-raise (so the focus ring is not clipped under the neighbour), tooltip opened instantly.
  Every avatar tabbable when each is a real action; one tab stop + arrows/Home/End/Escape
  for toolbar-like composites. Escape dismisses tooltip/popover, returns focus.
- Tooltip is supplementary; the accessible name already carries the name. Wire
  `aria-describedby` only if the tooltip adds role/status. Hover is never the only route.
- `+N` accessible name states the overflow ("3 more members"); if it opens a list it is a
  button with `aria-expanded`. Presence dots need text equivalents, not colour alone.
- `prefers-reduced-motion: reduce`: no lift, falloff or spring. Remove transforms entirely,
  or keep the state change instant (spread still happens, transition removed) when spread is
  what makes faces legible. Tooltip appears instantly. Information parity either way.

## Performance

- Cheap by construction: no `pointermove`, no per-frame math — one enter/focus re-targets
  ≤6 transforms. Structural advantage over dock magnification.
- Transform/opacity only. Margin-animated spread forces layout and pushes surrounding
  content; transform parting/fan composites. Never transition z-index.
- Write style directly in a loop; don't re-render per hover. Set timing function before the
  transform write for direction-aware easing.
- `will-change` on every item is wasteful across dozens of groups (table rows); add on group
  hover/focus-within or omit. Serve avatar-sized images, fixed diameter, initials fallback
  with no layout shift.

## Do / Don't

- Do order by relevance: owner/host first, on top of the stack, never hidden; overflow
  absorbs the tail. `total` decouples `+N` from loaded data.
- Do keep layout width unchanged (transform-only) so table/card neighbours never reflow.
- Don't lift non-clickable faces like buttons.
- Don't scale neighbours, don't transition z-index, don't bounce tooltip text.
- Don't render `+0` or `+1`; show the person instead.

## Combination notes

- Routed by `micro-interactions`: many per page OK, one craft detail per component.
- Router rule vs `12-dock-magnification`: *continuous pointer-distance scale on a nav shelf
  = dock; discrete index-distance lift on an overlapping facepile = avatar-group-hover.*
  Shared falloff DNA, opposite mechanics — dock recomputes a scale hill per frame (peak 1.6,
  cosine over 120px, bottom-centre origin, glass shelf, icons only); avatar sets an active
  index on enter/focus (lift −4…−8px, exponential 0.45, centre origin, descending z-stack,
  `+N` overflow, names are the payload). Folding avatars into the dock skill would contradict
  its own rules and bury the facepile pattern inside navigation chrome.

## What changed from the reel claim

The reel shows neighbours lifting too; internals are not linked, so no values are attributed
to Charles. Research found the exact mechanic published with full tokens — but the three
matching sources share identical constants (one transitions.dev lineage), so they are cited
as one parameter set, not three confirmations. The published release curve
`cubic-bezier(0.34,3.85,0.64,1)` is treated as a playful ceiling; the moderate overshoot is
the product default.
