---
name: agentic-build
description: "Build an agentic build intro \u2014 a crew of coloured agent cursors builds the page live like a shared design file, framing boxes with live dimensions, typing headlines, pulling guides, then exits and leaves the finished page. Use as a first-impression intro for AI products, website builders, design tools, studios and portfolios. Shipped crew range is 3-14 cursors (the reel's ~20 is a showcase ceiling); hero/first-screen scope by default, once per session, always skippable, no build at all under reduced motion; never stack with live-design-file."
---

# Agentic Build

A crew of Figma-style coloured cursors builds your page in front of the visitor: crosshairs drag out boxes with live `W × H` badges, headlines are typed behind a caret, cards are duplicated into place, guides are pulled from rulers — then the crew rests or exits and the page is simply the page. Underneath, nothing is being designed: the finished page already exists in the DOM, hidden without layout change, and a **task scheduler** hands typed jobs to agents in dependency order. The arc — gather, build, get out of the way — is the effect.

> **Origin and licence:** the idea comes from Joel Califa's *Swarm* ("what if your website built itself", Oct 2026), generalised by Dhvanil Patel's *Swarm Rebuild* extension. Neither carries a licence and the README asks people not to reuse the code. This skill teaches a **from-scratch engine** — credit the idea, copy no code.

This skill is one effect only. For a full page, combine it with at most 3–4 other effects from the pack (one hero effect maximum) — and during the build, this owns the visitor's whole attention.

## When to use

- First-impression narrative for AI products, website builders, design tools, studios, portfolios: "watch the team/agents build this" demonstrates process in seconds.
- Hero / first-screen scope on a marketing homepage (the shippable commercial form), or whole-page scroll-build on a portfolio/showcase.
- Pages whose own design is already finished and strong — the build is theatre over real markup, and the reveal is only as good as what it reveals.

## When NOT to use

- Task pages — pricing detail, docs, checkout, forms. Hiding content behind a performance is a tax there.
- Alongside `live-design-file`: they are alternative answers to "make it feel like a shared design file" and must never stack (two cursor systems destroy attribution; the swarm would hide the chrome the other effect exists to show). Different routes if a site wants both.
- As a loop. No reference loops the build; it plays once (per session or per scroll pass), ends in rest/exit, and offers Replay on demand. A looping rebuild repeatedly hides content being read.
- With copy claiming real agents are designing live when they are not. The Swarm virality was powered by exactly that misreading. Demo/intro language, not fake live telemetry.
- Under reduced motion, for bots/crawlers, or without JS: the finished page, immediately, no cursors.

## Reference examples (researched 2026-12-11)

- **Swarm — Joel Califa** (the origin; unlicensed — credit the idea, copy nothing): https://califa.github.io/swarm-site · **Swarm Rebuild — Dhvanil Patel** (viral generalisation; blueprint → generator-per-job scheduler, Esc exits, Tour mode): https://chromewebstore.google.com/detail/swarm-rebuild/diaeaocnhdhbknkbfbnkjikfcgokainm
- **agent-swarm-build — Lenvio** (shippable library form, MIT, zero dependencies; Scan → Claim → Reveal, 14 agents, ~50s full session, once per session, CLS 0, 3s failsafe): https://agentic-build.lenvio.dev/
- **Cursor Animation — UX Pilot Labs** (productised form; crosshair drag-out, letter typing, five build modes incl. hero-only, page left byte-identical, reduced motion = Play-to-replay only): https://uxpilot.ai/labs/cursor-animation
- **Sharjeel Afzaal — how this site builds itself** (real shipped portfolio, honest failure notes; ~12 cursors, only 3 name-tagged, one canvas + ~900-line engine, generator-per-job scheduler, clip-path typing, 5× backlog speed-up, >4.5s bailout, 3.5s failsafe): https://www.sharjeelafzaal.com/blog/how-this-site-builds-itself
- **cursor-swarm.js** (dependency-free library; default just **3 cursors**, role-based agents, trigger 0.88, typeDuration cap 1.6s, adaptive speed to 4×): https://www.cssscript.com/page-building-cursor-swarm/

Honesty note: the SmartDuke reel's "Crew Colour / Mira" demo is not linked, so its internals and exact cursor count are unverified; every parameter below comes from the opened equivalents above.

## Design tokens

| Token | Value | Notes |
|---|---|---|
| Crew size | **3** library default · **~12** shipped portfolio · **14** landing-page norm · **~20** reel claim = showcase ceiling | ~40 exists only as deliberate chaos on an event site. Legibility comes from structure (below), not from the count. |
| Name tags | Rationed: **3 tagged of ~12**; 11px white semibold pill, radius 3–8px, padding 2×6px, offset ~10px down-right | Twenty simultaneous name pills is confetti; 3–6 tagged leads over an anonymous swarm reads as a team. Short names/roles, 3–9 chars. |
| Cursor arrow | **~14–18px** web scale, flat fill, thin outline, soft shadow | 46×56px is launch-film scale — don't ship it. |
| Palette | **6–14 saturated brights**, one per agent, cycled by role family; e.g. `#E94C8B #13A89E #F39C12 #8E6CF0 #2EAD5B #2D7FF9` | Colour is identity: arrow, tag, selection box, guides and caret share it. Check tag contrast on yellow/orange. Ground stays quiet. |
| Build types | `frame` crosshair drag + live `W × H` + skeleton + scan wipe · `type` letter-at-a-time (headings) · `words` (body) · `line` pen · `guide` ruler pull + snap · `duplicate` Option-drag from master · `media` scan wipe · `pop` click-in small controls | Annotate elements; children wait for parents, duplicates wait for their master. |
| Scheduler | Job queue in document/top-down order; free cursor claims **nearest** (or role-matched) eligible job; each job a small scripted sequence (fly → switch tool → act → reveal) advanced per frame | This is the mechanic. Ambient waypoint drift is a different effect (`live-design-file`). |
| Trigger | First screen builds on load; scroll variant: element eligible at **0.88 viewport fraction** | Visitor paces the show; faster scrolling summons speed, never a backlog. |
| Typing | Headings letter-at-a-time, body word-by-word, **≤1.6s per block**, clip-path per measured line, DOM text untouched | Never split text into per-letter DOM. |
| Speed adaptation | Backlog scaling **up to 4–5×**; waiting **>4.5s → appears instantly**; scrolled-past → instant | The build can never fall behind the reader. |
| Duration | Hero/first-screen: a few seconds · full-page tour **~50s at 1×** | The long form only with skip + once-per-session. |
| Entry | Gather/orbit the logo then fan out, or fly-in **600–1200ms, 40ms stagger**, curved paths `cubic-bezier(.25,.8,.25,1)` | A gathering beat introduces the crew before work starts. |
| Placement feel | Spring overshoot (stiffness ~260, damping ~20), selection flash fade ~300ms, highlight sweep ~500ms linear, press scale ~0.86 over 0.08s | Work motions are linear/mechanical (a tool, not a character); travel is fast curved flight with ease-out arrival. No trails — they smear attribution. |
| Hiding method | `visibility`/opacity/clip-path only, layout pre-complete, **CLS 0**; head-script cloak before first paint | Boxes stay exactly where they are. |
| Failsafe | Force-reveal **3–3.5s** if the engine fails; no-JS/bots = finished page | A build that can leave a blank page is broken by definition. |
| Exit | Fade out together / rest where finished / flock-to-pointer ring / dim idle; overlay and inline styles fully removed | Page left byte-identical. Flocking physics read as noise in production — one exact ring, or exit. |
| Controls | Skip pill (real touch target) + Esc; HUD progress/task; Replay on demand; **once per session**; never loops | Esc alone is undiscoverable and absent on touch. |

## Build recipe

From-scratch engine, DOM cursors (fine to ~12 agents; use one fixed canvas for the crew layer at 14–20+). Annotate buildable elements with `data-build="frame|type|words|media|pop"`, optionally `data-build-name` on the few tagged leads. A head script cloaks them before first paint — only if the session hasn't seen the build and motion is allowed — and arms the failsafe. The scheduler claims nearest eligible jobs; parents build before children.

```html
<script>/* in <head>, before CSS paints content */
  if (!sessionStorage.getItem('agentic-build-done') &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.classList.add('ab-cloak');
    setTimeout(() => document.documentElement.classList.remove('ab-cloak'), 3500); /* failsafe */
  }
</script>
<section class="hero">
  <p data-build="type">Studio for</p>
  <h1 data-build="type">Brands that ship</h1>
  <div class="card" data-build="frame"><p data-build="words">We design, build and launch…</p></div>
  <img data-build="media" src="https://picsum.photos/seed/crew/900/600" alt="">
  <a data-build="pop" href="#work">See the work</a>
</section>
```

```css
.ab-cloak [data-build] { visibility: hidden; } /* layout complete, zero CLS */
.ab-layer { position: fixed; inset: 0; pointer-events: none; z-index: 9999; }
.ab-cursor { position: absolute; left: 0; top: 0; will-change: transform; }
.ab-cursor svg { display: block; filter: drop-shadow(0 2px 4px rgba(0,0,0,.25)); }
.ab-tag { position: absolute; left: 12px; top: 14px; padding: 2px 6px; border-radius: 6px;
  font: 600 11px/1.3 "Inter", sans-serif; color: #fff; white-space: nowrap; }
.ab-box { position: absolute; border: 1.5px solid; box-sizing: border-box; }
.ab-badge { position: absolute; right: -1px; bottom: -20px; padding: 1px 5px; color: #fff;
  font: 11px/1.4 ui-monospace, monospace; white-space: nowrap; }
.ab-caret { position: absolute; width: 2px; }
.ab-skip { position: fixed; right: 16px; bottom: 16px; z-index: 10000; min-height: 44px;
  padding: 10px 16px; border-radius: 999px; border: 0; background: #141210; color: #fff;
  font: 600 13px "Inter", sans-serif; cursor: pointer; }
.ab-hud { position: fixed; left: 16px; bottom: 16px; z-index: 10000; padding: 8px 12px;
  border-radius: 999px; background: rgba(20,18,16,.85); color: #fff;
  font: 12px ui-monospace, monospace; pointer-events: none; }
```

```js
(() => {
  const root = document.documentElement;
  if (!root.classList.contains('ab-cloak')) return; /* seen it / reduced motion / no cloak */
  const COLORS = ['#E94C8B','#13A89E','#F39C12','#8E6CF0','#2EAD5B','#2D7FF9'];
  const NAMES = ['implement', 'review', 'verify']; /* rationed tags: 3 leads */
  const CREW = Math.min(12, Math.max(3, innerWidth < 640 ? 5 : 10));
  const els = [...document.querySelectorAll('[data-build]')];
  if (!els.length) { root.classList.remove('ab-cloak'); return; }

  const layer = document.createElement('div');
  layer.className = 'ab-layer'; layer.setAttribute('aria-hidden', 'true');
  document.body.append(layer);
  const hud = document.createElement('div'); hud.className = 'ab-hud';
  const skip = document.createElement('button');
  skip.className = 'ab-skip'; skip.textContent = 'Skip build ⏭';
  document.body.append(hud, skip);

  const jobs = els.map((el) => ({ el, type: el.dataset.build || 'frame',
    state: 'waiting', since: 0,
    parent: els.find((p) => p !== el && p.contains(el)) || null }));
  const jobOf = new Map(jobs.map((j) => [j.el, j]));
  let done = 0;

  const agents = Array.from({ length: CREW }, (_, i) => {
    const color = COLORS[i % COLORS.length];
    const node = document.createElement('div'); node.className = 'ab-cursor';
    node.innerHTML = `<svg width="16" height="16" viewBox="0 0 16 16">
      <path d="M2 1 L14 8 L8.5 9.5 L11 15 L8.5 16 L6 10 L2 13 Z" fill="${color}"
        stroke="#fff" stroke-width="1.2"/></svg>` +
      (NAMES[i] ? `<span class="ab-tag" style="background:${color}">${NAMES[i]}</span>` : '');
    layer.append(node);
    return { node, color, x: innerWidth / 2, y: -30, job: null, phase: 'idle', t: 0,
             from: null, to: null, box: null, caret: null };
  });

  const rect = (el) => el.getBoundingClientRect();
  const eligible = (j) => {
    if (j.parent && jobOf.get(j.parent).state !== 'done') return false;
    const r = rect(j.el);
    return r.top < innerHeight * 0.88 && r.bottom > 0;
  };
  function reveal(j) {
    j.el.style.visibility = 'visible'; j.el.style.clipPath = '';
    if (j.state !== 'done') { j.state = 'done'; done++; }
  }
  function finishAll() { /* skip / Esc / failsafe path */
    jobs.forEach(reveal); cleanup();
  }
  function cleanup() {
    sessionStorage.setItem('agentic-build-done', '1');
    root.classList.remove('ab-cloak');
    layer.remove(); hud.remove(); skip.remove();
    removeEventListener('keydown', onKey);
  }
  const onKey = (e) => { if (e.key === 'Escape') finishAll(); };
  addEventListener('keydown', onKey);
  skip.addEventListener('click', finishAll);
  /* keyboard focus must never land on invisible content */
  document.addEventListener('focusin', (e) => {
    jobs.forEach((j) => { if (j.el === e.target || j.el.contains(e.target)) reveal(j); });
  });

  function claim(a) { /* nearest eligible job wins */
    let best = null, bd = 1e12;
    for (const j of jobs) {
      if (j.state !== 'waiting' || !eligible(j)) continue;
      const r = rect(j.el);
      const d = Math.hypot(r.left + r.width / 2 - a.x, r.top + r.height / 2 - a.y);
      if (d < bd) { bd = d; best = j; }
    }
    if (!best) return;
    best.state = 'working'; a.job = best; a.phase = 'fly'; a.t = 0;
    const r = rect(best.el);
    a.from = { x: a.x, y: a.y };
    a.to = best.type === 'pop'
      ? { x: r.left + r.width / 2, y: r.top + r.height / 2 }
      : { x: r.left, y: r.top };
    a.flyMs = Math.max(280, Math.min(900, bd * 0.9));
  }
  function startWork(a) {
    const j = a.job, r = rect(j.el);
    a.phase = 'work'; a.t = 0;
    if (j.type === 'frame' || j.type === 'media') {
      a.box = document.createElement('div'); a.box.className = 'ab-box';
      a.box.style.borderColor = a.color;
      a.box.innerHTML = `<span class="ab-badge" style="background:${a.color}"></span>`;
      layer.append(a.box);
      a.workMs = 650;
    } else if (j.type === 'type' || j.type === 'words') {
      j.el.style.visibility = 'visible';
      a.caret = document.createElement('div'); a.caret.className = 'ab-caret';
      a.caret.style.background = a.color; a.caret.style.height = r.height + 'px';
      layer.append(a.caret);
      const chars = j.el.textContent.length;
      a.workMs = Math.min(1600, Math.max(350, chars * (j.type === 'type' ? 45 : 90)));
    } else a.workMs = 220; /* pop */
  }
  function workTick(a, k) { /* k = 0..1 through the job */
    const j = a.job, r = rect(j.el);
    if (a.box) { /* crosshair drag: box grows corner to corner, badge live */
      const w = r.width * k, h = r.height * k;
      Object.assign(a.box.style, { left: r.left + 'px', top: r.top + 'px',
        width: w + 'px', height: h + 'px' });
      a.box.firstChild.textContent = `${Math.round(w)} × ${Math.round(h)}`;
      a.x = r.left + w; a.y = r.top + h;
    } else if (a.caret) { /* typing: clip-path reveal, DOM text untouched */
      j.el.style.clipPath = `inset(0 ${(1 - k) * 100}% 0 0)`;
      a.x = r.left + r.width * k; a.y = r.top + r.height / 2;
      Object.assign(a.caret.style, { left: a.x + 'px', top: r.top + 'px',
        opacity: Math.floor(performance.now() / 400) % 2 ? 1 : 0.25 });
    } else { /* pop: press blink, then reveal */
      a.node.style.scale = k < 0.5 ? '0.86' : '1';
    }
  }
  function endWork(a) {
    if (a.box) a.box.remove(); if (a.caret) a.caret.remove();
    a.node.style.scale = '1';
    reveal(a.job); a.job = null; a.phase = 'idle';
  }

  let last = performance.now(), started = last;
  function frame(now) {
    const dt = Math.min(50, now - last); last = now;
    const pending = jobs.filter((j) => j.state !== 'done').length;
    const speed = Math.min(5, 1 + pending / 6); /* backlog adaptation, cap 5x */
    for (const j of jobs) { /* bailouts: never make the reader wait */
      if (j.state === 'waiting' && eligible(j)) {
        if (!j.since) j.since = now;
        if (now - j.since > 4500) reveal(j);
      }
      if (j.state === 'waiting' && rect(j.el).bottom < 0) reveal(j); /* scrolled past */
    }
    for (const a of agents) {
      if (a.phase === 'idle') claim(a);
      else if (a.phase === 'fly') {
        a.t += dt * speed;
        const k = Math.min(1, a.t / a.flyMs), e = 1 - Math.pow(1 - k, 3);
        a.x = a.from.x + (a.to.x - a.from.x) * e;
        a.y = a.from.y + (a.to.y - a.from.y) * e - Math.sin(k * Math.PI) * 12; /* arc */
        if (k >= 1) startWork(a);
      } else if (a.phase === 'work') {
        a.t += dt * speed;
        const k = Math.min(1, a.t / a.workMs);
        workTick(a, k);
        if (k >= 1) endWork(a);
      }
      a.node.style.transform = `translate3d(${a.x}px, ${a.y}px, 0)`;
      a.node.style.opacity = a.phase === 'idle' && done === jobs.length ? 0 : 1;
    }
    hud.textContent = `crew building · ${Math.round(done / jobs.length * 100)}%`;
    if (done === jobs.length) { /* crew exits, page is yours */
      setTimeout(cleanup, 600);
      return;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
```

Notes on the recipe:

- **Hero-only is the default scope:** annotate the first viewport; below-fold elements become eligible as they scroll in (0.88 trigger), so the same engine covers scroll-build without a mode switch. Whole-page autoplay tour (~50s) needs the auto-scroll camera — only with skip + once-per-session, and never on touch.
- **Typing multi-line text:** the recipe's single `inset()` clip suits headings; for paragraphs use `words` and measure real line rects (Range `getClientRects`), revealing line by line with a staircase clip-path polygon, each line's window stopped slightly short so descenders from the next line don't leak (a documented production bug).
- **More build types** slot into `startWork`/`workTick` the same way: `line` (pen between two anchors), `guide` (ruler pull, text snaps), `duplicate` (clone ghost dragged from the master sibling, then reveal), `media` scan wipe (skeleton + scan line instead of a plain frame).
- **Roles:** at 14+ agents, tag jobs by kind and let layout/type/media agents prefer their own queue — role-colour consistency lets the eye predict each cursor.
- **Replay** is a button that clears the session flag and re-runs; never an automatic loop. Sound defaults **off**.

## Mobile / touch replacement

References are desktop-first; these reductions are recommendations, labelled as such:

- Cut the crew hard: **4–6 cursors**, name tags on at most 2–3 or off (a 375px viewport cannot host 20 arrows + pills over a headline). Hero-only scope.
- **No auto-scroll camera on touch** — it fights the thumb. Scroll-driven variant only, with the same backlog bailouts (fast flick = instant completion).
- Skip pill is a real ≥44px touch target, persistent during the build; dimension badges may be dropped (desktop-tool grammar).
- Typing word-by-word with shorter caps; recompute job coordinates — or complete instantly — on resize/orientation change and mobile-chrome viewport shifts.

## Accessibility

- `prefers-reduced-motion: reduce` = **no build, no cursors, page simply there** (the head-script gate). Optional Play-to-replay only — opt-in, never autoplay.
- Overlay is `aria-hidden` and `pointer-events: none` (except Skip); content is in the DOM from first byte, so screen readers and SEO see the finished page. Hiding is visual only (`visibility`/clip-path), never `display: none` removal of meaning.
- **Keyboard focus reveals instantly:** tabbing into invisible content is the worst failure mode — the `focusin` handler reveals the focused element and its ancestors immediately.
- Skip is a visible button *and* Esc; progress is shown in the HUD. The visitor's own cursor is never hidden or replaced.
- Honest copy: the build is theatre over finished markup — never present it as real agents designing live unless they are.

## Performance

- DOM cursors are trivial to ~12 agents (transform-only). The real cost is attached layers — selection boxes, guides, carets, clip-path reveals. At **14–20+ agents use one fixed canvas** for the crew layer (~900-line engine is a realistic from-scratch budget); content reveals stay DOM so text remains real and selectable.
- **The hidden cost is LCP, not FPS:** revealing hero content late delays Largest Contentful Paint even at CLS 0. Mitigations: once-per-session, exclude the LCP element from annotation (hero image unbuilt), hero-only scope, skip always available, bots get the finished page.
- Failsafes are part of the effect: 3–3.5s force-reveal if the engine fails, no-JS = finished page, >4.5s per-element bailout, scrolled-past = instant.
- Pause on `visibilitychange`; on completion remove the overlay, HUD, skip and every inline style — the page is left exactly as it was.

## Do / Don't

- ✅ Do ration name tags (3 leads), keep role colours consistent, and let the scheduler serialise attention.
- ✅ Do ship skip + Esc + HUD + once-per-session as one contract, not options.
- ✅ Do annotate sparingly — headings, cards, media, CTAs. Every element built is time the visitor waits.
- ✅ Do credit Joel Califa's Swarm as the idea's origin.
- ❌ Don't copy Swarm/Swarm Rebuild code — it is unlicensed; build the engine from scratch.
- ❌ Don't ship 20 cursors because the reel showed 20 — shipped range is 3–14; 20 is the showcase ceiling.
- ❌ Don't loop the build, autoplay audio, or claim real agents are working when it's theatre.
- ❌ Don't stack with `live-design-file`, and don't hide content without the failsafe timer armed.

## Combination notes

- **Never with `live-design-file`** on the same page — alternative answers to the same idea; different routes if a site wants both (swarm-built homepage hero, design-file work page).
- During the build this is the page's only moving thing; afterwards the page can carry its normal 3–4 supporting effects (they simply arrive already built or animate on scroll as usual).
- Pairs well with: a quiet scroll effect below the fold, text scramble on the headline the crew just typed (after exit, on scroll), magnetic CTA once revealed.
- Page budget: counts as the hero effect for the first viewport even though it exits — first impressions are the budget.

## What changed from the original reel claim

The reel sells "20 cursors build the page live, like a shared design file". Research corrections baked into this skill (full evidence in `research/03-agentic-build.md`): the demo itself is unlinked and unverified, but the effect has a documented lineage (Joel Califa's Swarm, Oct 2026) and every real implementation converges on a **task scheduler with dependencies**, not ambient cursors; **shipped crew range is 3–14** (3 library default, ~12 portfolio, 14 landing-page norm) — 20 is the showcase ceiling, readable only through tag rationing, roles, adaptive speed and backlog bailouts; the build **never loops** and ships with skip/once-per-session/failsafe as non-negotiables; and the origin code is **unlicensed**, so the recipe is a from-scratch engine that credits the idea and copies nothing. Mobile reductions are flagged as recommendations — references are desktop-first.
