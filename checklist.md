# Resoenance — Registration + Judge Voting Platform Checklist

Site: Resoenance, School of Engineering, St Aloysius University.
Current state: Next.js landing page with mailto-based "registration" — needs a real form + backend + judge voting system.

## Events (from page.tsx)

| Code | Event | Category | Time | Team Size |
|------|-------|----------|------|-----------|
| EVT-01 | Ideathon | Technical | 10:00–13:00 | 2–4 |
| EVT-02 | RC Car | Gaming | 11:00–15:00 | 2–4 |
| EVT-03 | Treasure Hunt | Adventure | 12:00–16:00 | 2–4 |
| EVT-04 | Scientific Exhibition | Science | 10:00–17:00 | 2–4 |
| EVT-05 | Bridge Design — SDG | Engineering | 13:00–17:00 | 2–4 |
| EVT-06 | Business Battle | Entrepreneurship | 15:00–18:00 | 2–4 |

No fees, no file uploads needed anywhere in the flow.

---

## 0. Project Setup
- [ ] Add Prisma + PostgreSQL (Neon Database - Free Tier -we're using)
- [ ] Add NextAuth.js (Auth.js) for judge/admin login only — public registration form needs NO login
- [ ] Add Tailwind components lib (shadcn/ui) for admin/judge dashboards (keep landing page's custom CSS untouched)
- [ ] Add Resend + React Email for confirmation emails (optional, replaces mailto flow)
- [ ] Env vars: `DATABASE_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`

## 1. Database Schema (Prisma)
- [ ] `Event` — code, name, category, time, description, teamSizeMin, teamSizeMax
- [ ] `Team` — id, eventId, teamName, createdByJudgeId (nullable — see note below), createdAt
- [ ] `Participant` — id, teamId, name, email, phone, collegeId
- [ ] `User` — id, email, passwordHash (or magic link), role: `ADMIN` | `JUDGE`
- [ ] `JudgeAssignment` — judgeId, eventId (a judge can be assigned to one or more events)
- [ ] `ScoreCriterion` — eventId, label, maxScore (e.g. "Innovation", "Execution", "Presentation")
- [ ] `Score` — judgeId, teamId, criterionId, value, UNIQUE constraint on (judgeId, teamId, criterionId) to block duplicate votes
- [ ] Seed script: insert the 6 events above with default criteria (e.g. Innovation/Execution/Presentation, 0–10 each) — you'll tweak per event later

## 2. Public Registration Form
- [ ] Build `/register` page — React Hook Form + Zod
- [ ] Fields: event selection (dropdown from `Event` table), team name, 2–4 participant rows (name, email, phone, college ID)
- [ ] Validate team size against event's min/max before submit
- [ ] On submit → create `Team` + `Participant` rows directly (no payment, no approval step needed)
- [ ] Show confirmation screen with a Team Code (e.g. `EVT-01-042`) — this is what judges will search on voting day
- [ ] Replace the `mailto:` links in `page.tsx` (lines ~145 and ~155) with `<Link href="/register">` or `/register?event=EVT-01`

## 3. Admin Panel (you / organizers)
- [ ] `/admin` route, protected, role = `ADMIN`
- [ ] Create judge accounts (email + temp password, or magic link) and assign each judge to one or more events
- [ ] View all registered teams per event
- [ ] Edit/delete teams if needed (typos, no-shows)
- [ ] Live results dashboard — aggregated scores per event, sortable, exportable to CSV

## 4. Judge Login & Dashboard
- [ ] `/judge/login` — NextAuth credentials or magic-link provider
- [ ] On login, judge only sees the event(s) they're assigned to (`JudgeAssignment`)
- [ ] `/judge/[eventCode]` — dashboard listing all teams currently registered for that event

## 5. Judge Dashboard: Search → Add → Score (single unified flow)
This is one screen, not two separate features:
- [ ] Search bar at top of judge dashboard — searches team name, participant name, or team code within that judge's assigned event
- [ ] **Found** → clicking a result takes the judge straight into the scoring form for that team
- [ ] **Not found** → show "No match — add new team" button right in the empty search results, opens the add-team form (same fields as public registration: team name + 2–4 participants)
- [ ] On save, the new team appears instantly in the list/search — judge can immediately score them, no page reload or approval step
- [ ] Mark judge-added teams with `createdByJudgeId` set (vs. `null` for self-registered) — useful later for tracking walk-ins vs pre-registrations
- [ ] Prevent duplicate team names within the same event (simple uniqueness check, not global)

## 5a. Spreadsheet Export (participant list, etc.)
Keep Postgres as the real database — don't use a spreadsheet as the source of truth, it won't hold up with multiple judges adding people concurrently. Pick one:
- [ ] **Simple (recommended):** "Export to CSV" button in admin panel — pulls all teams/participants (and optionally scores) into a downloadable CSV anytime, using the `xlsx` or `papaparse` library. No external API setup, nothing to break on event day.
- [ ] **Live sync (optional, more setup):** Use the Google Sheets API (`google-spreadsheet` npm package + a service account) to append a row to a shared Google Sheet every time a team/participant is created — public registration or judge add. Fire this as a non-blocking background call so it never slows down registration/scoring. Gives organizers a live-updating shared view.
- [ ] Either way, include: team code, team name, event, participant names, emails, phone, whether judge-added or self-registered, timestamp

## 6. Voting / Scoring Flow
- [ ] For each team in their assigned event, judge sees the event's `ScoreCriterion` list with input fields (sliders or number inputs, 0–10 or whatever max is set)
- [ ] Submit scores → upsert into `Score` table (allow judges to edit their own scores before a "lock" time, then freeze)
- [ ] Prevent a judge from scoring a team twice for the same criterion (DB unique constraint handles this at the data layer, add UI feedback too)
- [ ] If an event has multiple judges, show each judge only their own scores (not other judges' scores) to avoid bias — total is combined only in the admin panel
- [ ] Admin "lock voting" toggle per event once judging window closes

## 7. Results / Leaderboard
- [ ] Compute total score per team = sum (or average, if multiple judges) across criteria and judges
- [ ] Admin view: full leaderboard per event, exportable
- [ ] (Optional) Public-facing "Top 3 announced" page after admin locks + publishes results — keep this OFF by default until organizers are ready

## 8. Nice-to-haves (skip if short on time)
- [ ] Real-time leaderboard refresh (Supabase Realtime / polling every 10s) — only useful if there's a big screen showing live rankings
- [ ] QR code per team (linking to their team code) for quick judge lookup instead of manual search
- [ ] Rate-limit the public registration endpoint to avoid spam submissions

## 9. Deployment
- [ ] Push DB schema to Neon/Supabase, run `prisma migrate deploy`
- [ ] Deploy to Vercel, connect env vars
- [ ] Test full flow end-to-end: register a team → judge logs in → judge adds a walk-in team → judge scores both → admin sees combined leaderboard
- [ ] Create judge accounts for the actual event day and send them login info in advance

---

### Suggested build order
1. Schema + seed events → 2. Public registration form → 3. Judge auth + dashboard → 4. Judge "add team" flow → 5. Scoring UI → 6. Admin panel + leaderboard → 7. Wire up `/register` links on landing page → 8. Deploy + test.
