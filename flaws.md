# Resoenance — Security & Logic Flaw Audit

Audited: `app/`, `lib/`, `prisma/`, `utils/`, `next.config.mjs`, `.env`, `public/robots.txt`
Date: 2026-09-08

---

## CRITICAL

### C-1 — Real secrets committed in `.env` (possibly in git history)

File: `.env`

The `.env` file is in `.gitignore`, but if it was committed even once before the ignore was added, all secrets are permanently in the git object store.

**Exposed:**
- `DATABASE_URL` — full Neon PostgreSQL connection string with password
- `NEXTAUTH_SECRET` — JWT signing key for ALL session tokens
- `ADMIN_PASSWORD` — plaintext admin password: `WaqqasKaPasswordResoenance`
- `UPLOADTHING_TOKEN` / `UPLOADTHING_SECRET` — live UploadThing API keys

**Impact:** Anyone with repo access can hit the DB directly, forge any session, log in as admin, and abuse the upload bucket.

**Fix:**
1. Rotate every secret immediately (new DB password, new NEXTAUTH_SECRET, new UploadThing keys)
2. Check: `git log --all --full-history -- .env`
3. If found: `git filter-repo --path .env --invert-paths` then force-push

Conclusion: Solved, the env file was not pushed and on the hosting, the environment variables are stored safely.

---

### C-2 — QR login token returned raw in API response + 7-day expiry

File: `app/api/admin/judges/[id]/qr/route.ts` line 37

```ts
return NextResponse.json({ url: loginUrl, token })  // token exposed in JSON!
```

The raw JWT is returned in the response body. Anyone who intercepts it (browser DevTools, proxy, logs) gets a 7-day valid bearer token with no revocation mechanism. For a one-day event, 7 days is excessive.

**Fix:**
```ts
// Only return the URL, never the raw token
return NextResponse.json({ url: loginUrl })
// Reduce expiry
{ expiresIn: '12h' }
```

---

### C-3 — `NEXTAUTH_URL` is set to `localhost` in the env file

File: `.env` line 3

```
NEXTAUTH_URL="http://localhost:3000"
```

If this value gets copied into production env vars, NextAuth issues callbacks and redirects to localhost, breaking session handling in production.

**Fix:** Set `NEXTAUTH_URL=https://www.soe-fest.in` in Vercel environment variables.

Conclusion: Solved, the env file was not pushed and on the hosting, the environment variables are stored safely.

---

## HIGH

### H-1 — No rate limiting on login or registration

Files: `app/api/auth/[...nextauth]/`, `app/register/actions.ts`

No rate limiting anywhere. An attacker can brute-force the login form with unlimited attempts, or flood `/register` with fake teams.

**Fix:** Add `@upstash/ratelimit` in a `middleware.ts`. Limit: 5 login attempts / IP / minute, 10 registrations / IP / hour.

Conclusion: TODO

---

### H-2 — Score values not validated against criterion `maxScore`

File: `app/judge/[eventId]/actions.ts` lines 27–46

```ts
await db.score.upsert({ update: { value: score.value } ... })
```

The submitted `value` is written directly to the DB. There is no check that `0 <= value <= criterion.maxScore`. A manipulated request can submit `value: 9999` to inflate any team's score.

**Fix:**
```ts
const criteria = await db.scoreCriterion.findMany({ where: { eventId: data.eventId } })
const criterionMap = new Map(criteria.map(c => [c.id, c]))
for (const score of data.scores) {
  const crit = criterionMap.get(score.criterionId)
  if (!crit || score.value < 0 || score.value > crit.maxScore) throw new Error('Score out of range')
}
```

Conclusion: TODO

---

### H-3 — Team ownership not verified in `submitScore`

File: `app/judge/[eventId]/actions.ts` line 19–24

The action checks the judge is assigned to `data.eventId`, but never checks that `data.teamId` belongs to that event. A judge can cross-score teams in other events.

**Fix:**
```ts
const team = await db.team.findUnique({ where: { id: data.teamId } })
if (!team || team.eventId !== data.eventId) throw new Error('Team not in this event')
```

Conclusion: TODO

---

---

### H-5 — `deleteTeam` calls `db.team.delete()` even if team is null

File: `app/admin/actions.ts` lines 166–178

```ts
const team = await db.team.findUnique(...)
await db.team.delete(...)   // runs even when team === null → unhandled Prisma error
if (team) { logAdminAction(...) }  // audit log also skipped
```

**Fix:** Guard early:
```ts
if (!team) return { error: 'Team not found' }
```

---

## MEDIUM

### M-1 — Team code generation has a race condition

Files: `app/register/actions.ts` line 49, `app/admin/actions.ts` line 226

```ts
const count = await db.team.count({ where: { eventId: event.id } })
const teamCode = `${eventCode}-${(count + 1).toString().padStart(3, '0')}`
```

Two simultaneous registrations both read the same `count` and generate the same `teamCode`. One will fail with a Prisma unique constraint error, returning a confusing error to the user. Under event-day load this is realistic.

**Fix:** Catch the unique constraint error (P2002) and retry with a fresh count, or use a DB-level sequence.

---

### M-2 — Logout is a `<Link>` navigation, not `signOut()`

Files: `app/admin/layout.tsx` line 23, `app/judge/page.tsx` line 32

```tsx
<Link href="/">Logout ↗</Link>
```

This navigates to `/` but the NextAuth JWT cookie remains active. Navigating back to `/admin` or `/judge` re-authenticates silently.

**Fix:**
```tsx
'use client'
import { signOut } from 'next-auth/react'
<button onClick={() => signOut({ callbackUrl: '/' })}>Logout ↗</button>
```

---

### M-3 — TypeScript build errors are silenced

File: `next.config.mjs` line 4

```js
typescript: { ignoreBuildErrors: true }
```

Broken TypeScript deploys silently. The `(user as any).role` casts in `lib/auth.ts` already show the risk — a type bug would not be caught at build time.

**Fix:** Remove `ignoreBuildErrors`, fix underlying errors, and extend NextAuth types properly in `types/next-auth.d.ts`.

---

### M-4 — Server Action body size limit is 10 MB (10x the default)

File: `next.config.mjs` line 8

```js
serverActions: { bodySizeLimit: '10mb' }
```

Combined with no rate limiting (H-1), this enables larger amplified DoS payloads against any public server action including `submitRegistration`.

**Fix:** Revert to the default 1 MB. Handle large file transfers via UploadThing only.

---

### M-5 — Admin participant/team inputs have no Zod validation

File: `app/admin/actions.ts` lines 194–243

`addParticipant` and `adminCreateTeam` accept raw string inputs with no sanitization or length limits. Unlike the public registration form (which uses Zod), admin inputs are unchecked.

**Fix:** Reuse the same `participantSchema` from `app/register/actions.ts`.

---

## LOW / INFO

### L-1 — QR tokens and NextAuth sessions share the same signing secret

Files: `lib/auth.ts` line 19, `app/api/admin/judges/[id]/qr/route.ts` line 30

Both use `NEXTAUTH_SECRET`. A single secret compromise breaks both mechanisms simultaneously. Add a separate `QR_SECRET` env var.

---

### L-2 — `console.log` leaks uploaded file URLs in production logs

File: `app/api/uploadthing/core.ts` line 10

```ts
console.log("Upload complete:", file.url)
```

Vercel logs are accessible to anyone with project access. Remove this or replace with a non-sensitive log.

---

### L-3 — QR URL fallback domain is wrong

File: `app/api/admin/judges/[id]/qr/route.ts` line 34

```ts
const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://soefest.com'
```

The real domain is `https://www.soe-fest.in`. Without `NEXT_PUBLIC_APP_URL` set, QR codes point to a domain that may not be registered, generating broken login links.

**Fix:** Change fallback to `'https://www.soe-fest.in'` and add `NEXT_PUBLIC_APP_URL=https://www.soe-fest.in` to Vercel env.

---

### L-4 — robots.txt disallows `/admin/` and `/judge/` (good, but note this)

File: `public/robots.txt`

Correct practice — keeps these out of search indices. Note that this is advisory only; actual security depends on authentication (which exists), not robots.txt.

---