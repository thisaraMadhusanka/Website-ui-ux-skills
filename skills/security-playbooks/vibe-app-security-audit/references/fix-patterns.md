# Fix patterns — copy-ready server-side shapes

Patterns, not drop-in code: adapt names/ORM/framework, keep the security
property named in each heading. JS snippets are syntax-checked; imports and
app objects (`db`, `stripe`, schemas) are yours to wire.

## 1. Scoped query (IDOR + admin)

Ownership is part of the lookup, not a check you remember afterwards.
Same 404 for missing and forbidden where existence is sensitive.

```js
// Every per-user object fetch goes through a scoped helper.
async function getOwnedOrder(db, orderId, userId) {
  const order = await db.orders.findFirst({
    where: { id: orderId, ownerId: userId },
  });
  if (!order) {
    const err = new Error("Not found");
    err.status = 404;
    throw err;
  }
  return order;
}

// Admin endpoints: role check server-side on EVERY handler/middleware.
function requireAdmin(session) {
  if (!session || session.user.role !== "admin") {
    const err = new Error("Forbidden");
    err.status = 403;
    throw err;
  }
}
```

Rule: grep for `findById(` / `findUnique({ where: { id` on user-owned
models; each hit needs an owner condition or a written reason.

## 2. DTO allowlist (mass assignment + numeric ranges)

Schema lists exactly what the client may send; unknown keys stripped.
Money/quantity fields get type + range. Response DTOs list fields out.

```js
import { z } from "zod";

const signupInput = z.object({
  name: z.string().min(1).max(80),
  email: z.string().email(),
  password: z.string().min(10).max(200),
}).strip(); // role/isAdmin/plan in payload are dropped, never bound

const cartItem = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().min(1).max(99), // negative/fractional rejected
}).strip(); // no price field exists to edit

function publicUser(user) {
  return { id: user.id, name: user.name, avatarUrl: user.avatarUrl };
}
```

Server computes money from its own catalogue:

```js
async function priceCart(db, items) {
  let totalCents = 0;
  for (const item of items) {
    const product = await db.products.findUnique({
      where: { id: item.productId },
    });
    if (!product || item.quantity > product.stock) {
      throw new Error("Invalid cart");
    }
    totalCents += product.priceCents * item.quantity;
  }
  return totalCents; // tax/shipping/discount also computed here, server-side
}
```

## 3. Webhook verify (faked payment confirmation)

Verify signature over the RAW body before parsing; reject on failure;
idempotent on event ID; fulfil only here, never on the success page.
(Stripe shape shown; same contract for other providers.)

```js
async function handleStripeWebhook(req, stripe, db, endpointSecret) {
  const rawBody = await req.text(); // raw bytes — do NOT JSON-parse first
  const signature = req.headers.get("stripe-signature");
  let event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, endpointSecret);
  } catch {
    return new Response("Invalid signature", { status: 400 });
  }

  // Idempotency: duplicate deliveries change nothing.
  const seen = await db.processedEvents.findUnique({ where: { id: event.id } });
  if (seen) return new Response("ok", { status: 200 });
  await db.processedEvents.create({ data: { id: event.id } });

  if (event.type === "checkout.session.completed") {
    const orderId = event.data.object.metadata.orderId;
    await db.orders.update({
      where: { id: orderId },
      data: { status: "paid" },
    });
  }
  return new Response("ok", { status: 200 });
}
```

Success page copy: "Payment received — confirming…" until the webhook lands.

## 4. Atomic coupon claim (reuse / race)

One conditional update; affected-row count decides. No check-then-act.

```js
async function claimCoupon(db, code, userId) {
  // UPDATE coupons SET used_by = $userId
  // WHERE code = $code AND used_by IS NULL
  const result = await db.coupons.updateMany({
    where: { code, usedBy: null },
    data: { usedBy: userId },
  });
  if (result.count !== 1) {
    throw new Error("Coupon invalid or already used");
  }
}
```

Per-user coupons: unique constraint on `(couponId, userId)` in a
redemptions table + insert inside the checkout transaction. Stock and
balances get the same conditional-update treatment
(`WHERE stock >= quantity`, check count).

## 5. OTP attempt limiter (brute force)

Hashed storage, short expiry, attempt cap, one active code, rate limits on
request + verify. Numbers are common-practice synthesis.

```js
import { createHash, randomInt, timingSafeEqual } from "node:crypto";

const OTP_TTL_MS = 10 * 60 * 1000;
const OTP_MAX_ATTEMPTS = 5;

function hashCode(code, userId) {
  return createHash("sha256").update(userId + ":" + code).digest();
}

async function issueOtp(db, userId) {
  const code = String(randomInt(0, 1000000)).padStart(6, "0");
  await db.otps.upsert({
    where: { userId },
    update: {
      codeHash: hashCode(code, userId),
      expiresAt: new Date(Date.now() + OTP_TTL_MS),
      attempts: 0,
    },
    create: {
      userId,
      codeHash: hashCode(code, userId),
      expiresAt: new Date(Date.now() + OTP_TTL_MS),
      attempts: 0,
    },
  });
  return code; // send via email/SMS; never log it, never return it in API
}

async function verifyOtp(db, userId, submitted) {
  const row = await db.otps.findUnique({ where: { userId } });
  if (!row || row.expiresAt < new Date() || row.attempts >= OTP_MAX_ATTEMPTS) {
    return false;
  }
  await db.otps.update({
    where: { userId },
    data: { attempts: { increment: 1 } },
  });
  const ok = timingSafeEqual(hashCode(submitted, userId), row.codeHash);
  if (ok) await db.otps.delete({ where: { userId } }); // single use
  return ok;
}
```

Plus per-account + per-IP rate limiting on both endpoints (framework/host
limiter), and a cooldown between code requests.

## 6. Upload pipeline (malicious files)

Allowlist by content, cap size, random name, private storage, safe serving.

```js
const ALLOWED = new Map([
  ["image/png", "png"],
  ["image/jpeg", "jpg"],
  ["image/webp", "webp"],
]);
const MAX_BYTES = 5 * 1024 * 1024;

async function acceptUpload(storage, userId, file, sniffType, randomId) {
  if (file.size > MAX_BYTES) throw new Error("File too large");
  const detected = await sniffType(file); // magic bytes, NOT file.type/name
  const ext = ALLOWED.get(detected);
  if (!ext) throw new Error("File type not allowed");
  const key = "uploads/" + userId + "/" + randomId() + "." + ext;
  await storage.put(key, file, { contentType: detected, private: true });
  return key; // serve via signed URL / download handler with ownership check
}
```

Serve with the detected Content-Type and `Content-Disposition: attachment`
for non-image types (or a separate domain); re-encode images to strip
metadata/polyglots; SVG is active content — reject or sanitize, never serve
raw user SVG inline on your domain.

## 7. RLS policy templates (Supabase/Postgres)

Enable RLS on every table; default deny; owner policies; admin via
server-set claim. (SQL — adapt table/column names.)

```sql
alter table public.orders enable row level security;

-- Owner can read/write only their rows
create policy "owner read" on public.orders
  for select using (auth.uid() = owner_id);
create policy "owner insert" on public.orders
  for insert with check (auth.uid() = owner_id);
create policy "owner update" on public.orders
  for update using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

-- Admin read via claim set ONLY by trusted server code
create policy "admin read" on public.orders
  for select using (
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );
```

No policy = no access (that's the point). `service_role` bypasses all of
this — server-only. Firebase equivalent: rules with
`request.auth.uid == resource.data.ownerId`, custom claims for admin,
emulator two-user tests.

## 8. Secret sweep (frontend keys + Git)

Run on your own build and repo. Any hit on a secret pattern = rotate first.

```bash
# Built bundle (adjust dist path): secret-shaped strings must not appear
grep -rE 'sk-[A-Za-z0-9]|sb_secret_|service_role|BEGIN (RSA|EC|OPENSSH) PRIVATE KEY' \
  .next/static dist build 2>/dev/null

# Public-prefix env vars: publishable values only
grep -rE 'NEXT_PUBLIC_|VITE_|EXPO_PUBLIC_|REACT_APP_' .env* 2>/dev/null

# Git history: env files and key patterns, including deleted files
git log --all --full-history --oneline -- '.env*'
git log --all -p -S 'service_role' --oneline | head

# Code smells: unscoped lookups, body spreading, raw query interpolation
grep -rn 'findById(\|\.\.\.req\.body\|dangerouslySetInnerHTML\|innerHTML' src/
grep -rnE '\$\{[^}]+\}' src/ --include='*.ts' | grep -iE 'select|insert|update|delete|where'
```

`.gitignore` before first commit: `.env*` with `!.env.example` exception;
`.env.example` carries placeholders only. Enable host secret scanning /
push protection; pre-commit scanner (gitleaks class) if tolerated.

## 9. AI assistant scoping (prompt injection)

No code pattern fixes the model; the architecture contains it:

- Tools take the asking user's ID from the session and run the same scoped
  queries as pattern 1 — the assistant can only reach that user's data.
- System prompt contains no secrets, no other tenants' data, no internal
  URLs worth leaking.
- Retrieved/user content is passed as labelled data, never merged into
  instructions; output is encoded/parameterized at every sink (HTML,
  SQL, shell, URL).
- Consequential actions (send, delete, pay, invite) require human
  confirmation outside the model.
- Log tool calls; alert on cross-user access attempts.
