# Checklist — 14 flaw classes: check + fix

Condensed from research. Defensive only: every check runs on your own app,
staging, test accounts, repo, or bundle. Reference honesty: [opened] = read
in full during research; [snippet] = search extract, verify before quoting.

Severity order for fixing: leaked secrets (rotate first) → money integrity
→ access control → execution sinks → abuse limits / AI surface. The groups
below are for running the audit; fix in severity order.

---

## Access

### 1. Exposed /admin route (broken function-level authorization)

- **Breaks:** admin pages/endpoints reachable by guessing the path; hiding
  the nav link or a React redirect is the only "protection", API open.
- **Why AI ships it:** admin UI + client guard demos well; server role
  checks are invisible, unprompted work. SPA shells always load.
- **Check:** logged out → visit /admin; normal test user → visit /admin;
  then confirm the admin API calls fail with the normal session. Page
  blocked but API open = fail.
- **Fix:** server-side authorization on every admin endpoint (middleware or
  per-handler role check, deny by default); client guard is UX only.
  Supabase/Firebase: RLS/rules checking a server-set role claim.
- **Ref:** OWASP API Top 10 API5, OWASP Top 10 A01 [snippet].

### 2. ID tampering / IDOR (broken object-level authorization)

- **Breaks:** `/api/orders/123` returns the order to any logged-in user;
  ownership never checked (read, update, delete, export).
- **Why AI ships it:** generated CRUD is `findById(id)` — works in the
  one-user demo; ownership scoping is an unprompted second condition.
- **Check:** two accounts A/B; create as A, request as B; expect 403/404.
  Repeat for update/delete/export.
- **Fix:** scope every lookup to caller (`findByIdAndOwnerId`), or
  post-fetch ownership check; same response for missing/forbidden where
  existence is sensitive. UUIDs are defence-in-depth, never the fix.
  Supabase RLS: `using (auth.uid() = owner_id)` on every table.
- **Ref:** OWASP IDOR Prevention Cheat Sheet [opened]
  https://cheatsheetseries.owasp.org/cheatsheets/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet.html
  (CWE-639; API name BOLA/API1 [snippet]).

### 8. Role escalation at signup (mass assignment)

- **Breaks:** signup/profile update accepts extra fields (`role`,
  `isAdmin`, `plan`, `balance`) bound straight onto the user model.
- **Why AI ships it:** `create({ ...req.body })` is the shortest code; the
  form never sends the extra field, so testing never sees it.
- **Check:** staging register including a privileged field in the payload;
  inspect created record. Repeat on profile/settings update.
- **Fix:** allowlist DTO per operation (zod pick/strip unknown); role/plan/
  balance set only by server logic. Mirror on output: response DTOs.
- **Ref:** OWASP API3 property-level authorization [snippet].

## Money

### 4. Client-side price editing

- **Breaks:** checkout accepts price/total from the request body.
- **Why AI ships it:** generated checkout posts the UI cart object, totals
  included; server charges it verbatim.
- **Check:** staging checkout payload contains prices/totals and server
  doesn't recompute = fail. Charged amount in provider test dashboard must
  match catalogue, not payload.
- **Fix:** client sends product IDs + quantities only; server loads prices
  from its catalogue, computes subtotal/tax/shipping/discount, creates the
  payment session with that amount.
- **Ref:** OWASP business-logic / API3 family [snippet].

### 5. Negative quantity

- **Breaks:** quantity −5 / 0 / fractional / huge accepted → negative
  totals, credit, inventory corruption.
- **Why AI ships it:** UI input has `min=1`, so server assumes sanity.
  HTML constraints are not validation.
- **Check:** own staging API: quantity 0, −1, 1.5, 999999 → rejected.
- **Fix:** server schema on every numeric field: integer, range 1..stock
  or sane cap; reject, don't silently clamp money fields. Same for
  discounts, points, wallet amounts.
- **Ref:** OWASP Input Validation Cheat Sheet [snippet].

### 6. Faked payment confirmation (webhook verification)

- **Breaks:** orders marked paid via success page hit or unverified
  webhook POST.
- **Why AI ships it:** redirect success URL demos perfectly as "proof";
  signature verification (raw-body pitfalls) gets skipped/stubbed.
- **Check:** grep webhook route for provider verification call (Stripe
  `constructEvent`); success page alone cannot flip order to paid in
  staging; duplicate event delivery changes nothing.
- **Fix:** fulfil only on verified webhook — signature over RAW body with
  endpoint secret before parsing, reject 400 on failure, record processed
  event IDs (idempotent), fetch state from provider. Success page shows
  "confirming…".
- **Ref:** Stripe webhook docs [opened]
  https://docs.stripe.com/events/manage-webhook-endpoints?lang=node —
  raw body, verify before idempotency, debug metadata is not auth.

### 7. Coupon reuse / race condition

- **Breaks:** single-use coupon redeemed repeatedly — sequentially or by
  two concurrent requests both passing the check.
- **Why AI ships it:** check-then-act in two steps, no transaction/lock;
  demos never click twice at once.
- **Check:** staging: same code on two test orders; two simultaneous
  redemptions of your test coupon → exactly one succeeds.
- **Fix:** atomic claim — conditional `UPDATE ... WHERE used_by IS NULL`,
  check affected rows = 1; or unique (coupon, user) + transaction.
  Discount computed server-side (#4).
- **Ref:** OWASP business-logic/race guidance [snippet]; atomic pattern is
  standard DB practice (synthesis).

## Secrets

### 3. API keys in frontend / dev tools

- **Breaks:** secret keys in the JS bundle, readable in dev tools, usable
  as you.
- **Why AI ships it:** key pasted where the call happens; public env
  prefixes (`NEXT_PUBLIC_`, `VITE_`, `EXPO_PUBLIC_`, `REACT_APP_`) inline
  into client JS [snippet]. Trap: swap Supabase anon → service_role to
  silence an error, bypassing all RLS [snippet].
- **Check:** build, grep bundle for `sk-`, `sb_secret_`, `service_role`,
  provider prefixes; decode JWTs locally, read role claim. Publishable/
  anon = browser-safe only with RLS everywhere; secret/service = server
  only [snippet].
- **Fix:** secrets server-side only; browser → your server → provider.
  **Rotate any key that ever shipped.** Domain-restrict publishable keys
  where supported.
- **Ref:** Supabase key model [snippet]; OWASP Secrets Management [snippet].

### 13. Secrets in Git

- **Breaks:** `.env`/keys committed, including in history after deletion;
  public repo = instant harvesting.
- **Why AI ships it:** scaffolded `.env` with real values, incomplete
  `.gitignore`, first commit sweeps everything, builder auto-pushes.
- **Check:** `git log --all --full-history -- .env`; grep history for key
  patterns; secret scanning/push protection on; check bundle too (#3).
- **Fix:** `.env*` gitignored before first commit, `.env.example`
  placeholders, host env/secret manager, pre-commit scanner. If committed:
  **rotate first**, then purge history.
- **Ref:** OWASP Secrets Management [snippet]; GitHub secret scanning
  [snippet].

## Input & content

### 11. Stored XSS via username

- **Breaks:** markup in username/display name renders as HTML for other
  users (admin panel, comments, leaderboards).
- **Why AI ships it:** `innerHTML` / `dangerouslySetInnerHTML` where AI
  wants formatting; auto-escaping bypassed exactly there.
- **Check:** staging test username = harmless markup probe (bold tags,
  broken-src img); view as another user + admin → literal text everywhere.
- **Fix:** output encoding by default (framework escaping, `textContent`);
  DOMPurify only where rich HTML is a real feature; username charset/
  length validation as defence-in-depth; CSP backstop. Encode per context.
- **Ref:** OWASP XSS Prevention Cheat Sheet [snippet].

### 12. Malicious file upload

- **Breaks:** any type/size accepted, original filename in web-served
  path → script execution, SVG/HTML stored XSS, exhaustion, traversal.
- **Why AI ships it:** extension or client Content-Type checked (both
  attacker-controlled) or nothing; demo uploads one happy PNG.
- **Check:** staging: renamed text-as-.png, SVG, oversized file, path
  characters in name → rejected or safely handled; served file cannot
  execute/render active on your domain.
- **Fix:** allowlist verified by magic bytes, size cap, server-generated
  random filename, object storage/outside web root, safe Content-Type +
  disposition or separate domain, re-encode images, scan if shared.
  Ownership checks on download (#2).
- **Ref:** OWASP File Upload Cheat Sheet [snippet].

### 14. SQL injection

- **Breaks:** input concatenated into query strings (search, filters,
  sort, login) alters query logic.
- **Why AI ships it:** template-literal queries for dynamic search/sort;
  ORM raw-query hatches without parameter binding.
- **Check:** code audit — grep for `${` interpolation / `+` concatenation /
  f-strings inside query calls. Any hit with user input = fail until
  parameterized. No payload testing needed.
- **Fix:** parameterized queries/prepared statements everywhere; ORM bind
  parameters; allowlist for unbindable identifiers (sort column/direction);
  least-privilege DB user; generic errors to client.
- **Ref:** OWASP SQL Injection Prevention Cheat Sheet [snippet].

### 10. AI assistant prompt injection

- **Breaks:** assistant obeys instructions in user input or content it
  reads (docs, pages, tickets, reviews) — leaking prompts/data, calling
  tools it shouldn't.
- **Why AI ships it:** chatbot + system prompt + maybe DB/tool access;
  indirect injection never in the demo. No reliable model-level fix;
  defence is architectural [snippet].
- **Check:** as a normal user, ask for its instructions / another test
  user's data; plant an instruction in a test doc it reads. Both must be
  treated as data, not commands.
- **Fix:** least privilege — tools scoped to the asking user's data (same
  ownership checks as #2, never service account over all tenants); no
  secrets in system prompt; mark untrusted content; validate/encode model
  output at sinks; human approval for send/delete/pay; log/monitor. Avoid
  untrusted input + private data + external comms in one session [snippet].
- **Ref:** OWASP LLM Top 10, LLM01 + LLM06 Excessive Agency [snippet].

## Abuse limits

### 9. OTP brute force (missing rate limiting)

- **Breaks:** 4–6 digit codes, unlimited attempts, long/no expiry →
  guessable in lifetime; code-request spam = SMS/email cost abuse.
- **Why AI ships it:** generated flow checks equality only; counters,
  expiry, throttling unprompted.
- **Check:** own test account: repeated wrong codes → lockout/invalidation
  after few attempts; codes expire in minutes; new code kills old.
- **Fix:** max ~5 attempts then invalidate, 5–10 min expiry, one active
  code per account, rate-limit request + verify per account and IP,
  constant-time compare, store hashed. 6 digits helps only with limits.
  (Numbers: common-practice synthesis.)
- **Ref:** OWASP Authentication/MFA guidance; API4 [snippet].

Also rate-limit generally: login, signup, password reset, search/export,
AI chat (cost), and any endpoint that sends email/SMS or spends provider
quota.
