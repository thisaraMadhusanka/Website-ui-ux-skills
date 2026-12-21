---
name: vibe-app-security-audit
description: "Audit and fix a vibe-coded / AI-generated web app against the 14 flaw classes AI builders commonly ship (exposed admin routes, IDOR, frontend API keys, client-side prices, negative quantities, faked payment confirmation, coupon reuse, role escalation at signup, OTP brute force, AI prompt injection, stored XSS, malicious uploads, secrets in Git, SQL injection). Defensive audit of your OWN app only \u2014 safe self-checks (two-account tests, bundle/git greps, staging) plus server-side fix patterns. Hard limits \u2014 never test third-party apps, never use exploit payloads, leaked secrets are rotated first before any cleanup."
---

# Vibe-App Security Audit

AI builders optimise for the happy path and put trust in the client (the
browser), because that is where the generated code is visible. Almost every
flaw in this skill is one root cause:

> **The server trusts something the client sent** — a price, a role, an ID,
> a "paid" flag, a quantity — **or a secret/privilege lives where the client
> can read it.**

11 of the 14 flaws are that sentence. The fix is almost always the same move:
re-derive the truth on the server from the session + database, allowlist
inputs, deny by default. This skill is the pre-launch gate you run after an
AI build, before real users and real money touch it.

Source: flaw list from Ryan Naghibzadeh's "14 flaws in vibe-coded apps" reel
(flaw names only; internals not claimed). Checks and fixes are standard
defensive practice with OWASP references in `references/checklist.md`.
Reference honesty there: [opened] = read in full during research,
[snippet] = search extract, verify before quoting numbers.

## When to use

- Before launching any AI-generated / vibe-coded app (the default gate).
- After adding payments, auth/OTP, file uploads, an admin panel, or an AI
  chat assistant to an existing app.
- When inheriting an AI-built codebase you didn't write.
- Periodically after big AI-generated feature drops.

## When NOT to use

- Testing any app you don't own or don't have written permission to test.
  That is not an audit, whatever the intention.
- As a substitute for a professional penetration test on a high-value
  target (health/finance data, large user base). This catches the common
  AI-builder flaws; it is not a full pentest.
- For infrastructure hardening, compliance certification, or incident
  response after a confirmed breach — different jobs, different specialists.

## Hard limits (non-negotiable)

1. **Own app only.** Every check runs on your app, your staging, your test
   accounts, your repo, your bundle.
2. **No exploit payloads.** Checks are two-account tests, code greps, bundle
   greps, and staging submissions with your own test data. You are proving a
   control exists, not attacking.
3. **Rotate first.** A secret that shipped in a bundle or a git commit is
   leaked. Rotate/revoke it before removing it, rewriting history, or
   anything else — cleanup does not un-leak.
4. **Fix server-side.** A client-side guard, hidden link, disabled button,
   or HTML `min=` attribute is UX, never the fix.
5. **Never paste secrets** into websites, decoders, chats, or tickets while
   investigating. Decode JWTs locally; redact in reports.

## The 7 spine principles

Every checklist item is one of these. Teach the spine, not just the list —
the next AI-generated feature will invent a 15th flaw that is still one of
these seven.

1. **Server re-derives truth.** Price, role, ownership, paid status,
   discount — computed from session + DB, never accepted from the client.
   (IDOR, price editing, faked payment, role escalation)
2. **Allowlist inputs, DTO outputs.** Explicit schema per endpoint: strip
   unknown fields coming in, list fields going out. (negative quantity,
   mass assignment, excessive data exposure)
3. **Deny by default, check every request.** Route hiding and client guards
   are UX. Authorization runs server-side on every endpoint and object.
   (exposed /admin, IDOR)
4. **Secrets server-only + rotate on exposure.** The JS bundle and git
   history are public. Publishable/anon keys are the exception and are safe
   only with row-level security on every table. (frontend keys, secrets in
   Git)
5. **Atomicity for scarce things.** Coupons, stock, balances: conditional
   update or unique constraint, never check-then-act. (coupon reuse)
6. **Limits everywhere.** Attempts, rate, size, quantity, expiry — every
   number and every endpoint gets a bound. (OTP, uploads, quantities)
7. **Untrusted content stays data.** User text, uploads, retrieved docs,
   model output: encode/parameterize at the sink, never execute as code or
   obey as instructions. (prompt injection, XSS, uploads, SQL injection)

## Workflow

### Step 0 — Inventory the surfaces (10 minutes, saves hours)

List what the app actually has; audit only what exists, but write down the
absences too so "we don't have uploads" is a decision, not an oversight:

- Auth: signup/login, OTP or magic links, password reset, sessions
- Roles: admin/staff surfaces, role/plan/balance fields on the user model
- Money: catalogue, cart, checkout, coupons, webhooks, refunds
- Data: per-user objects (orders, files, messages), exports, sharing links
- Uploads: avatars, attachments, imports — where stored, how served
- AI: assistant/chat, what data and tools it can reach
- Secrets: env vars, keys in code, `.env` files, repo visibility

### Step 1 — Set up safe test fixtures

- Two normal test accounts (A and B) + one admin test account, on staging
  where possible. The two-account test is the core verification method:
  create an object as A, request it as B, expect denial.
- Payment provider in test mode; a test coupon; a test upload set.
- A local checkout of the repo and a production build of the frontend
  bundle for grepping.

### Step 2 — Run the checklist, grouped

Full check + fix per flaw in `references/checklist.md`. Order matters —
severity first (next section), then group by group:

- **Access** — exposed /admin route · ID tampering (IDOR) · role escalation
  at signup (mass assignment)
- **Money** — client-side price editing · negative quantity · faked payment
  confirmation · coupon reuse / race
- **Secrets** — API keys in frontend · secrets in Git
- **Input & content** — stored XSS · malicious file upload · SQL injection ·
  AI prompt injection
- **Abuse limits** — OTP brute force (+ rate limiting generally)

For each item record: pass / fail / not-present, evidence (what you ran on
your own app), and the fix applied. "Not present" needs the inventory from
Step 0 to back it up.

### Step 3 — Fix server-side, smallest correct change

Copy-ready patterns in `references/fix-patterns.md`: scoped query, DTO
allowlist, webhook signature verify, atomic coupon claim, OTP attempt
limiter, upload pipeline, RLS policy templates, secret-sweep greps.
Fix the class, not the instance: if one endpoint binds `...req.body`,
grep for every endpoint that does.

### Step 4 — Re-test the same way you found it

- Re-run the exact two-account / staging / grep check that failed; it must
  now pass. A fix without a re-test is a hope.
- Rebuild and re-grep the bundle after any key/env change; confirm the old
  secret is rotated, not just removed.
- Regression spot-check the happy path: real signup, real test checkout,
  real upload still work.

### Step 5 — Leave the gate standing

- `.env*` gitignored, `.env.example` placeholders only, secret scanning /
  push protection on, pre-commit scanner if the team will tolerate it.
- Add the two-account checks for new per-user objects to your release
  routine; re-run this audit when a new surface (payments/uploads/AI)
  lands.

## Severity ordering

Fix in this order; don't polish low items while a high one is open:

1. **Leaked secrets — rotate now.** Frontend secret keys, secrets in git.
   Exposure is already public; every hour counts. (checklist #3, #13)
2. **Money integrity.** Faked payment confirmation, price editing, coupon
   reuse, negative quantity. Direct financial loss. (#6, #4, #7, #5)
3. **Access control.** IDOR, exposed admin, role escalation. Other users'
   data and full takeover paths. (#2, #1, #8)
4. **Code/data execution sinks.** SQL injection, stored XSS, malicious
   upload. (#14, #11, #12)
5. **Abuse limits & AI surface.** OTP brute force, prompt injection scope.
   (#9, #10)

Within a tier, fix the one reachable by the least-privileged user first
(unauthenticated > normal user > admin-only).

## Stack notes (vibe-stack defaults)

### Next.js (and similar full-stack JS)

- `NEXT_PUBLIC_` / `VITE_` / `EXPO_PUBLIC_` / `REACT_APP_` prefixed env vars
  are inlined into the client bundle — publishable keys only, ever.
- Server Actions and route handlers are public endpoints: authorize inside
  every one, even if the UI only shows the button to admins.
- Webhook routes need the RAW body for signature verification
  (`await req.text()` before parsing); framework body parsers break it.
- Grep the built output (`.next/static`) for key patterns, not just source.

### Supabase

- Anon/publishable key in the browser is by design — safe ONLY with RLS
  enabled and correct policies on **every** table. One table without RLS
  is public.
- `service_role` / `sb_secret_` keys bypass RLS entirely: server-only,
  never in the bundle. The classic AI trap is swapping anon → service_role
  to make an error disappear.
- Policy shape: `using (auth.uid() = owner_id)` for owner data; role checks
  read a server-set claim, never a client-editable profile field.
- Storage buckets: private by default, signed URLs, ownership checks on
  download paths too.

### Firebase

- Firestore/Storage security rules are the server-side authorization;
  client SDK access with permissive rules (`allow read, write: if true`)
  is an open database. Test rules with two users in the emulator.
- Custom claims (admin) are set only from trusted server code (Admin SDK);
  never let the client write its own role field in a user document that
  rules then trust.
- API key in web config identifies the project, it does not authorize —
  rules do. Restrict the key by domain anyway.

## Appendix — also check (brief)

Adjacent topics deliberately kept short so this skill stays vibe-app
specific. One line each; use OWASP cheat sheets for depth:

- **CSRF** — cookie-auth state-changing endpoints need SameSite cookies
  and/or CSRF tokens; token-in-header APIs are largely exempt by design.
- **CORS** — never reflect arbitrary origins with credentials; allowlist
  your own domains.
- **Security headers** — CSP (XSS backstop), HSTS, X-Content-Type-Options,
  frame-ancestors; set at the host/framework level.
- **Dependencies** — lockfile committed, `npm audit`/Dependabot on, update
  cadence; AI scaffolds often pin old vulnerable versions.
- **Sessions** — httpOnly + Secure + SameSite cookies, rotate session ID on
  login/privilege change, sensible expiry.
- **Error messages** — generic to client, detail in server logs only; no
  stack traces, SQL errors, or "user exists" enumeration hints.
- **Backups & logs** — backups exist and restore works; logs never contain
  secrets, tokens, or full payment data.

## Do / Don't

**Do**

- Run it before launch and after every new surface (payments, uploads, AI).
- Test as the least-privileged user, then as the second account.
- Fix the class: grep for siblings of every flaw you find.
- Rotate first, clean up second, re-test third.
- Record pass/fail/not-present with evidence; keep the report with the repo.

**Don't**

- Don't test apps you don't own, and don't use payloads — self-checks only.
- Don't accept "the UI doesn't show it" as authorization.
- Don't ship a fix that only hides the flaw client-side.
- Don't paste secrets into decoders, chats, or tickets while investigating.
- Don't treat UUIDs, unlinked routes, or obscured names as access control.

## Combination notes

- Pairs with build/design skills as the **pre-launch gate**: build the site
  with the effect/micro-interaction layers, then run this audit before
  deploy. Router-style invocation: "security layer එක දාන්න" / "run the
  security audit".
- If the app has an AI assistant, the prompt-injection item (#10) reuses
  the same ownership scoping as IDOR (#2) — audit them together.
- Payments present → Money group is mandatory, webhook verification first.

## What changed from the reel claim

- The reel lists 14 flaw names as things "a hacker would try"; this skill
  keeps only the flaw classes and turns each into a defensive self-check +
  server-side fix for your own app. No attack walkthroughs.
- Root-cause framing (11 of 14 = server trusts the client / secret where
  the client can read it) and the 7 spine principles are synthesis from
  the checklist, labelled as such.
- OTP numbers (max ~5 attempts, 5–10 min expiry) are common-practice
  synthesis, not quoted from a single standard.
- CSRF/CORS/headers/deps appendix added beyond the reel's 14, kept brief
  on purpose.
