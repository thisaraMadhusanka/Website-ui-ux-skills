---
name: avatar-system
description: Build a complete avatar identity system — photo with initials fallback on a hash-stable colour (same person, same colour everywhere), circle for people and rounded square for teams/workspaces, fixed sizes 24/32/40/64px with initials at 40% of diameter (single initial at 24px), overlapping stacks at ~30% with 2px surface ring and +N overflow after 4, status dot one-quarter diameter bottom-right with ring. Initials meet WCAG 4.5:1 contrast on their background; presence is never colour alone. The hover-lift motion layer on a stack is avatar-group-hover.
---

# Avatar System — everyone recognisable, everywhere

The primary job is showing who someone is. The **secondary craft detail is stability**:
the same person gets the same initials on the same colour in every list, comment, and
assignee row, derived by hashing their name/id — no database field, no random draw per
render. Grey silhouettes make every user identical; a hashed identity makes each one
recognisable at a glance, before you read the name.

Identity system skill, routed by `micro-interactions` for its interactive parts and by
`design-md` / `color-palette-system` for palette choices. Combine with at most 3–4
other effects; avatars themselves are texture, not a hero effect.

## When to use

- Any product with people: comments, assignees, collaborators, members, chat, mentions.
- Teams/workspaces alongside people, where shape must separate the two at a glance.
- Presence (online/away/busy/offline) in collaboration surfaces.

## When NOT to use

- Decorative stock faces or fake social proof — avatars must be real people/entities.
- Colour as the only identity or status signal (colour-blind users, greyscale print).
- Random or per-render colours, hand-picked colours that drift between screens.
- Arbitrary sizes per screen (22/29/37/41px) — rhythm dies; the fixed scale is the point.

## Reference examples

Design Motion's reel rules are the brief; internals of their paid plugin are not
claimed. Canonical systems below, opened vs snippet labelled honestly.

- Stellae avatar pattern guide — **snippet-only** (search result). Size scale with 24px
  = 10px single letter, deterministic colour from name hash, circle people / rounded
  square workspaces, status bottom-right. https://www.stellae.design/components/avatar
- Lepidus design system avatar — **snippet-only**. Name hashes onto chart-series tokens,
  24/32/40/56 sizes, presence dot with 2px surface ring + aria-label, group −8px
  overlap with +N chip. https://lepide-design-system.vercel.app/components/avatar/
- Material Design 3 / MUI Avatar — **snippet-only**. Circle, 40px default, initials
  children, AvatarGroup `max` + surplus rendering.
- Chakra UI Avatar — **snippet-only**. `name` auto-generates initials and deterministic
  background from a hash; AvatarBadge for status.
- Radix Avatar — **snippet-only**. Root/Image/Fallback primitive: photo with graceful
  initials fallback is the canonical structure.
- Atlassian avatar colour generation — **snippet-only** (cited by secondary sources):
  hash-to-palette so colour is stable across products.

## Design tokens

| Token | Value |
|---|---|
| Sizes | 24 / 32 / 40 / 64px fixed scale, one size per context |
| Initials | first + last name initials; **single initial at 24px**; ~40% of diameter font size |
| Colour | hash(name or stable id) → fixed palette index; same person, same colour, everywhere |
| Palette | 6–8 hues, each pre-checked: initials text ≥ 4.5:1 on the background (WCAG AA) |
| Shape | circle = person; rounded square (radius ~25% of size) = team/workspace |
| Stack overlap | ~30% of diameter, 2px ring in surface colour per avatar |
| Overflow | show 4, then `+N` chip in the same size/shape language |
| Status dot | ¼ of avatar diameter, bottom-right, 2px surface ring |
| Fallback chain | photo → initials on hashed colour → generic icon (never grey silhouette) |

Contrast rule in practice: pick palette backgrounds dark/saturated enough for white
initials at 4.5:1, or light tints with dark initials — compute the ratio per palette
entry once, ship only passing pairs. A bright yellow with white initials fails; the
same yellow with near-black initials passes. Hash chooses the pair, never a raw hue.

## Build recipe

One component, three inputs: `name`, optional `src`, `kind` (person/team), optional
`status`. Initials render underneath; the photo covers them when it loads, so a broken
image simply reveals the initials — no error state to design.

```html
<div class="row" id="row"></div>
<style>
  .row{display:flex;align-items:center;gap:16px;font-family:system-ui}
  .av{position:relative;flex:none;display:grid;place-items:center;color:#fff;
    font-weight:600;user-select:none}
  .av.person{border-radius:50%}
  .av.team{border-radius:25%}
  .av img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:inherit}
  .av .dot{position:absolute;right:0;bottom:0;width:25%;height:25%;border-radius:50%;
    box-shadow:0 0 0 2px var(--surface,#fff)}
  .stack{display:flex}
  .stack .av{box-shadow:0 0 0 2px var(--surface,#fff)}
  .stack .av + .av{margin-left:calc(var(--size) * -0.3)}
  .more{background:#e8e8ec;color:#333}
</style>
<script>
  // palette pairs pre-checked for >= 4.5:1 white-initial contrast
  const PALETTE = ['#0f766e','#1d4ed8','#6d28d9','#be185d','#b45309','#15803d','#0e7490','#a21caf'];
  function hash(s){ let h = 2166136261;                       // FNV-1a, stable everywhere
    for (const c of new TextEncoder().encode(s)){ h ^= c; h = Math.imul(h, 16777619); }
    return h >>> 0; }
  function initials(name, size){
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return '?';
    const first = [...parts[0]][0].toUpperCase();
    if (size <= 24 || parts.length === 1) return first;
    return first + [...parts[parts.length - 1]][0].toUpperCase();
  }
  function avatar({ name, src, kind = 'person', size = 40, status }){
    const el = document.createElement('span');
    el.className = 'av ' + kind;
    el.style.cssText = `width:${size}px;height:${size}px;font-size:${Math.round(size * .4)}px;` +
      `background:${PALETTE[hash(name) % PALETTE.length]}`;
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', status ? `${name}, ${status}` : name);
    el.textContent = initials(name, size);
    if (src){ const img = new Image(); img.alt = ''; img.src = src;
      img.onload = ()=>el.appendChild(img); }   // initials stay underneath on failure
    if (status){ const d = document.createElement('span'); d.className = 'dot';
      d.style.background = {online:'#16a34a',away:'#d97706',busy:'#dc2626',offline:'#9ca3af'}[status];
      el.appendChild(d); }
    return el;
  }
  function stack(people, size = 32){
    const wrap = document.createElement('span'); wrap.className = 'stack';
    wrap.style.setProperty('--size', size + 'px');
    people.slice(0, 4).forEach(p=>wrap.appendChild(avatar({ ...p, size })));
    if (people.length > 4){ const m = document.createElement('span');
      m.className = 'av person more';
      m.style.cssText = `width:${size}px;height:${size}px;font-size:${Math.round(size * .36)}px`;
      m.textContent = '+' + (people.length - 4);
      m.setAttribute('aria-label', `${people.length - 4} more people`);
      wrap.appendChild(m); }
    return wrap;
  }
  const row = document.getElementById('row');
  row.append(
    avatar({ name:'Noa Brandt', size:64, status:'online' }),
    avatar({ name:'Elm Studio', kind:'team', size:40 }),
    avatar({ name:'Ines Vale', size:24 }),
    stack([{name:'Noa Brandt'},{name:'Ines Vale'},{name:'Jon Okafor'},
           {name:'Tara Moss'},{name:'Rui Qiu'},{name:'Elm Studio',kind:'team'}])
  );
</script>
```

Hash the stable id when names can change or collide; hash the name when ids differ
across services but identity must match. Either way: one input, one colour, forever —
changing the hash or palette recolours everyone, so version it like an API.

## Mobile / touch

Sizes are already touch-aware: 24px is for dense rows where the row is the tap target,
never a standalone button. If an avatar itself is tappable (profile link), pad the hit
area to ≥ 44px around a 32/40px visual. Stacks collapse to 4 + `+N` — never shrink
avatars to fit more faces.

## Accessibility

- Accessible name is the person's name (plus status when shown); initials and photo are
  decoration under that name — `alt=""` on the img, name on the container (recipe).
- Presence is never colour alone: status is in the accessible name, and where it
  matters, visible text or shape (filled = online, ring = offline) backs the dot.
- Initials contrast ≥ 4.5:1 against their hashed background, checked per palette pair.
- `+N` chip announces "N more people"; if it opens a member list it is a real button.
- No motion in the base system; hover lift is `avatar-group-hover` and honours
  `prefers-reduced-motion` there.

## Performance

Pure DOM/CSS, zero layout cost. Photos: request sized images (2× the avatar size), lazy
below the fold. Hashing is O(name length) once per render. Hundreds of avatars per page
are fine; virtualise the list, not the avatar.

## Do / Don't

- Do keep one size per context: 24 tables/inline, 32 lists/comments, 40 headers/nav,
  64 profile.
- Do let shape carry meaning: circle person, rounded square team — never mix randomly.
- Don't use grey silhouettes when a name exists; initials are always available.
- Don't randomise, hand-assign, or re-hash colours between screens or releases.
- Don't show 6+ faces in a stack hoping overlap saves you — 4 + `+N` is the rule.
- Don't put a status dot on a 24px avatar in a dense table; presence noise.

## Combination notes

This is the identity layer; `avatar-group-hover` is the motion layer on its stack
(neighbour-lift falloff + name tooltip — reuse `traveling-tooltip` for that label).
Palette hues should come from `color-palette-system` tokens so avatars sit inside the
brand instead of beside it. Distinct from `12-dock-magnification` (scaling row) and
from profile-photo upload/crop flows (different problem).

## What changed from the reel claim

Reel gave five rules. Kept all five; added from canonical systems: FNV-1a stable hash
(and id-vs-name choice), pre-checked 4.5:1 palette pairs instead of raw hues, photo →
initials fallback chain with initials underneath, accessible name + status announcement,
presence never colour-alone, tap-target padding, and palette versioning warning.
