# LeaveTrack

Self-service leave management: employees request time off and check balances, managers approve
their own team's requests, and HR gets an auditable, never-deleted decision record.

> Hosted on **Vercel** (the app) with **Supabase** (Postgres and Auth). Sign-in is **Supabase
> Auth** (email + password, invite only) in every deployed environment. Locally it defaults to
> a **mock** sign-in (pick any seeded user) with in-memory data, so no service is needed to try
> it — see `docs/dev-tasks/` for progress.

## Prerequisites

| Need                                  | For what                                                                           |
| ------------------------------------- | ---------------------------------------------------------------------------------- |
| Node 24 (`.nvmrc`) and npm 11         | Everything. The only requirement for the mock quick start below                    |
| Docker Desktop                        | Only the local Supabase stack (`npm run local:start`, `npm run test:e2e:supabase`) |
| Supabase CLI                          | Comes with `npm install` (pinned in `package.json`); nothing to install by hand    |
| Google Chrome, or Playwright Chromium | `npm run test:e2e`. Without Chrome, run `npm run test:e2e:install` once            |

Unit tests (`npm test`) need no Docker and no credentials. The hosted Supabase and Vercel
accounts are needed only to deploy (see _Deploying to Vercel_).

## Quick start

```bash
npm install
npm run dev
```

Open http://localhost:3000. No `.env` file or external service is needed.

### Trying each role

On the sign-in page, enter anything for email and password, then pick a person (mock sign-in —
local and test only; a deployed environment refuses it). Your session is a signed `lt-session`
cookie; without `SESSION_SECRET` a random key is used, so restarting the dev server signs you out.

| Person     | Role     | What you can see                                                          |
| ---------- | -------- | ------------------------------------------------------------------------- |
| Ana Reyes  | Employee | Dashboard, new request, my requests, balance                              |
| Ben Ortiz  | Manager  | Everything above + approvals for Ana, Jordan, Priya                       |
| Maya Chen  | Manager  | Approvals for Sam, Lena, Diego only (scoping demo)                        |
| Carla Diaz | HR Admin | Everything an employee sees + audit report + leave policies + resolutions |

The session lasts 8 hours; sign out from the account menu (top right).

### Local Supabase development (Docker, TASK-054)

Run the app against a real local Postgres and real Supabase Auth instead of mock data.
Everything runs on your machine in Docker; nothing touches the hosted project.

**Once:** install and start [Docker Desktop](https://www.docker.com/products/docker-desktop/)
(the Supabase CLI comes with `npm install`, pinned to 3.3.0).

```bash
npm run local:start     # start local Postgres, Auth, email (Mailpit) and the API
npm run env:local       # write the local settings into .env.local (secrets generated, never shown)
npm run db:seed:auth    # first time: create sign-ins for the seeded people
npm run dev             # http://localhost:3000
```

Sign in as any seeded person (e.g. `carla.diaz@leavetrack.test` — HR Admin, or
`ana.reyes@leavetrack.test` — Employee) with the local development password
**`leavetrack-local-dev`**, and let your browser remember it. Sign-in goes through the real
Supabase Auth; your role comes from the `users` table. Emails (invites, password resets)
appear in Mailpit at http://localhost:54324.

**Optional — account menu (TASK-056):** add `DEV_LOGIN_ACCOUNTS=true` to `.env.local` and restart
`npm run dev`. The sign-in page then shows _Fill in a local account_: picking someone fills in
their email and the local password; you still press **Sign in**, which goes through Supabase.
It only appears with a local stack (`localhost` / `127.0.0.1` URLs) and is refused in any
deployed environment.

| Command                           | What it does                                                         |
| --------------------------------- | -------------------------------------------------------------------- |
| `npm run local:start`             | Start the local stack (skips services the app doesn't use)           |
| `npm run local:status`            | URLs and the pgAdmin connection settings (keys hidden)               |
| `npm run local:stop`              | Stop the stack — **your data is kept**                               |
| `npm run env:local`               | Fill `.env.local` from the running stack (keeps your other settings) |
| `npm run db:seed:auth`            | Create/link local sign-ins for seeded people (safe to re-run)        |
| `npm run db:seed:holidays`        | Add the 2026–2027 Philippine holidays (insert-only; safe to re-run)  |
| `npm run db:migrate:local`        | Apply new migrations, **keeping data**                               |
| `npm run db:check:local`          | Row counts of the app tables                                         |
| `npm run db:reset:local -- --yes` | **Destructive:** rebuild the database, re-seed, recreate sign-ins    |

**pgAdmin:** _Register → Server_, then on the _Connection_ tab: Host `127.0.0.1`, Port
`54322`, Maintenance database `postgres`, Username `postgres`, Password `postgres` (the
local default), and on the _Parameters_ tab SSL mode `disable`. Check it works: run
`select count(*) from public.users;` — it should match `npm run db:check:local` (9 users
after the seed). App tables are in the `public` schema; treat `auth.*` as read-only.
Changes made in pgAdmin skip the app's rules (the database triggers, e.g. "never delete",
still apply).

**Protection against the hosted project:** the local scripts only work with the local stack
(they read `supabase status` and refuse non-local URLs); in development the app refuses a
non-local `DATABASE_URL`, `DIRECT_URL` or `NEXT_PUBLIC_SUPABASE_URL` unless
`ALLOW_REMOTE_DATABASE=true`; `env:local` won't overwrite hosted values in `.env.local`
(`-- --replace-remote` backs the file up first); `npm run user:invite` refuses a non-local
target unless you add `--remote`; migrations reach the hosted project only via CI or
`npm run db:push:hosted -- --hosted`.

**Back to mock data:** set `AUTH_PROVIDER=mock` and clear `DATABASE_URL` in `.env.local`.

**Troubleshooting:** _"local Supabase stack is not running"_ → start Docker Desktop, then
`npm run local:start`. _Port 3000 in use_ → stop the other `npm run dev`. _Changed
`.env.local` but nothing changed_ → restart `npm run dev` (`NEXT_PUBLIC_*` values are read at
start-up). _Sign-in fails after `db:reset:local`_ → it recreates sign-ins; run
`npm run db:seed:auth` if you reset another way.

How sign-in fits together: the Supabase session proves who you are; the app then finds your
`users` row by `users.auth_user_id` (set by an invite, or locally by `db:seed:auth` — never
matched at sign-in) and issues its signed `lt-session` cookie. Every request re-checks both,
and signing out revokes the Supabase session. To invite someone locally:
`npm run user:invite -- <email>` (reads `.env.local`), then open the email in Mailpit.

## Architecture overview

One Next.js 16 app (App Router, TypeScript) serves both the UI and the API. It runs on Vercel
and talks to one Supabase project. Full detail: `docs/arch-docs/ARCH-LeaveTrack-v1.0.md` and the
ADRs below.

```
Browser ──► Vercel (Next.js 16, Node 24)                 Supabase
            proxy.ts  route guard: session + role   ─►   Auth      email + password, invite only,
            app/      pages + server actions             │         two-step verification
            app/api/  JSON API (/api/openapi.json)  ─►   Postgres  pooled, port 6543
            lib/      services + repositories            └─ migrations (supabase/migrations)
Vercel Cron ─► /api/jobs/accrual, /api/jobs/notifications  (Bearer CRON_SECRET)
```

**Frontend.** Server-rendered pages under `app/(app)` (signed in) and `app/(public)` (sign-in,
password set and reset). Components are shadcn/ui primitives in `components/ui` plus feature
components by domain. `proxy.ts` redirects signed-out requests and gates pages by role
(Employee, Manager, HR Admin).

**Backend.** Server actions and `app/api` routes call domain services in `lib/` (accrual,
leave-requests, notifications, work-requests, users, settings, and so on). They reach data only
through the repository port: Postgres through `postgres.js` when `DATABASE_URL` is set, an
in-memory mock otherwise (local and test only; a deployed environment refuses to start without
a database). Sign-in goes through the auth port (`lib/auth/provider.ts`): the Supabase adapter
in every deployed environment, a mock for local use. The app issues its own signed `lt-session`
cookie after Supabase proves who you are, and re-checks both on every request.

**Hosting and data.** The app is Vercel's build, deployed by CI after the database migrations
(see _Deploying to Vercel_). Rules are enforced in Postgres as well as in code: triggers block
deletes of requests and audit rows, and row-level security is on for the tables (deny by
default, no policies), so the public API keys cannot read them; the app reads and writes through
its server-side database connection.

### Docker decision

npm stays the package manager, and there is **no application Docker image**: Vercel builds and
runs the app, so a container would add nothing (`ARCH-LeaveTrack-v1.0.md`, ADR-E023). Docker is
used for one thing only: the local Supabase stack (`supabase start`), which gives each developer
a private Postgres and Auth.

### Architecture decisions (ADRs)

All are in `docs/arch-docs/`. **Sign-off** is the architect-of-record's approval; a status of
_Proposed_ means it has not been given. No sign-off is assumed where an ADR does not record one.

| ADR  | Decision                                            | Status                                           | Architect sign-off                         |
| ---- | --------------------------------------------------- | ------------------------------------------------ | ------------------------------------------ |
| E001 | Auth and session strategy (Day 0 mock)              | Accepted; session format superseded by E004      | Not recorded                               |
| E002 | Accrual idempotency                                 | Proposed                                         | **Pending**                                |
| E003 | Data access                                         | Proposed                                         | **Pending**                                |
| E004 | Real authentication (Supabase Auth, signed session) | Proposed                                         | **Pending**                                |
| E005 | Approval routing                                    | Proposed                                         | **Pending**                                |
| E006 | Balance ledger and resolutions                      | Proposed                                         | **Pending**                                |
| E007 | Notification outbox                                 | Proposed                                         | **Pending**                                |
| E008 | Business days and holidays                          | Accepted                                         | Not recorded                               |
| E009 | Work requests                                       | Accepted for implementation; defaults pending HR | Not recorded                               |
| E010 | Leave and work conflicts                            | Accepted                                         | Not recorded                               |
| E011 | HR settings                                         | Accepted                                         | Not recorded                               |
| E012 | User administration                                 | Accepted                                         | Not recorded                               |
| E013 | Identity changes and photos                         | Accepted                                         | Not recorded                               |
| E014 | Two-step verification and email codes               | Accepted                                         | Not recorded                               |
| E015 | Analytics                                           | Accepted                                         | Not recorded                               |
| E016 | Leave calendar                                      | Accepted; amended by E021                        | Not recorded                               |
| E017 | Filtering and keyset pagination                     | Accepted                                         | Signed off 2026-12-04 (independent review) |
| E018 | Numbered table pages                                | Accepted for implementation                      | Signed off 2026-12-05 by the Product Owner |
| E019 | Nonce CSP and action rate limits                    | Implemented                                      | Not recorded                               |
| E020 | HR authenticator reset                              | Implemented                                      | Not recorded                               |
| E021 | FullCalendar and tabbed pages                       | Accepted for implementation                      | Not recorded                               |
| E022 | Auto-unpaid                                         | Accepted                                         | Not recorded                               |
| E023 | Vercel hosting, migrations before deploy            | Implemented                                      | Not recorded                               |

## Scripts

| Command                                      | What it does                                                           |
| -------------------------------------------- | ---------------------------------------------------------------------- |
| `npm run dev`                                | Start the dev server                                                   |
| `npm run build`                              | Production build (the CI/merge gate)                                   |
| `npm start`                                  | Serve the production build                                             |
| `npm run lint`                               | ESLint (includes `no-console`)                                         |
| `npm run format`                             | Prettier write (`format:check` to verify)                              |
| `npm run typecheck`                          | Generate route types and run `tsc --noEmit`                            |
| `npm test`                                   | vitest unit tests                                                      |
| `npm run test:coverage`                      | Unit tests + V8 coverage and thresholds (CI)                           |
| `npm run test:e2e`                           | Playwright mobile e2e (builds + runs the app)                          |
| `npm run test:e2e:install`                   | Download Playwright Chromium (CI / no Chrome)                          |
| `npm run test:e2e:supabase`                  | Real sign-in e2e against local Supabase (Docker)                       |
| `npm run user:invite -- <email>`             | Invite a user (local stack; `--remote` for hosted)                     |
| `npm run user:mfa-reset -- <email>`          | Reset a lost authenticator, break-glass (local; `--remote` for hosted) |
| `npm run db:push:hosted -- --hosted`         | Push migrations to the **hosted** project (CI does this on main)       |
| `npm run db:reset`                           | Same as `db:reset:local` (destructive, needs `-- --yes`)               |
| `npm run local:*`, `env:local`, `db:*:local` | Local Supabase workflow — see above                                    |
| `npm run task:status -- TASK-010 Done`       | Set a dev task's status in `docs/dev-tasks/*.csv`                      |

## Environment

Copy `.env.example` to `.env.local`. Every variable is documented there and optional for
local development, tests, CI and local e2e. Environments are selected with `APP_ENV`
(`development` / `staging` / `production`).

**Deploying (TASK-019):** a deployed environment — `APP_ENV=production|staging` or Vercel's
`VERCEL_ENV=production|preview` — must set `DATABASE_URL`, `CRON_SECRET`, `SESSION_SECRET`,
`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `AUTH_PROVIDER=supabase`, and
must not set `E2E_RESET_TOKEN`. Otherwise `next build` fails, or `next start` exits with code 1 before
serving any request, naming the missing variables (never their values). Preview deployments
need a database too; there is no silent in-memory fallback once deployed.

**Local development (TASK-054):** `AUTH_PROVIDER=supabase` needs `DATABASE_URL`, and a
non-deployed run refuses non-local database/Supabase URLs unless `ALLOW_REMOTE_DATABASE=true`.
`npm run env:local` writes the local values for you.

Values are validated by `lib/env.ts` at build, at server start and on first import. Never commit
real values.

### App runtime (set in Vercel → Environment Variables, Production only)

| Variable                        | Required                                   | What it is                                                                                             |
| ------------------------------- | ------------------------------------------ | ------------------------------------------------------------------------------------------------------ |
| `APP_ENV`                       | Set to `production` when deployed          | `development` (default), `staging` or `production`. Marks the environment as deployed                  |
| `VERCEL_ENV`                    | Set by Vercel; don't set it                | `production`, `preview` or `development`. Also marks a deployment                                      |
| `NEXT_PUBLIC_APP_URL`           | Optional (default `http://localhost:3000`) | Public URL of the app, e.g. `https://<project>.vercel.app`. Fixed at build time                        |
| `LOG_LEVEL`                     | Optional (default `info`)                  | `fatal`, `error`, `warn`, `info`, `debug`, `trace` or `silent`                                         |
| `AUTH_PROVIDER`                 | `supabase` when deployed                   | `supabase` (Supabase Auth) or `mock` (local and test only; refused when deployed)                      |
| `DATABASE_URL`                  | **Yes** when deployed                      | Pooled Postgres URL, port **6543**, `?sslmode=require`. Unset means the in-memory mock                 |
| `DATABASE_POOL_MAX`             | Optional (default 5)                       | Connections per server instance, 1 to 20. Use `1` on Vercel                                            |
| `NEXT_PUBLIC_SUPABASE_URL`      | **Yes** when deployed                      | Supabase project URL. Fixed at build time                                                              |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | **Yes** when deployed                      | Supabase public (anon) key. Fixed at build time                                                        |
| `SESSION_SECRET`                | **Yes** when deployed                      | At least 32 characters; signs the `lt-session` cookie. `openssl rand -hex 32`                          |
| `CRON_SECRET`                   | **Yes** when deployed                      | Bearer token the scheduled jobs require. `openssl rand -hex 32`                                        |
| `SESSION_IDLE_TIMEOUT_MINUTES`  | Optional (default 30, allowed 5 to 480)    | Default idle sign-out; HR's Settings value wins for new sign-ins                                       |
| `SUPABASE_SERVICE_ROLE_KEY`     | Optional                                   | Server-only, bypasses RLS. Used only for HR's authenticator reset; without it that says "isn't set up" |
| `VERCEL_GIT_COMMIT_SHA`         | Set by Vercel; don't set it                | Shown (first 7 characters) as the version by `/api/health`                                             |

### Local, operator and test only

| Variable                | What it is                                                                                                                                                                                                          |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DIRECT_URL`            | Direct Postgres URL (port 5432). **Not used by the running app.** Read by `user:invite` and `user:mfa-reset`, which fall back to `DATABASE_URL`; `env:local` fills it in. CI migrates with the Supabase CLI instead |
| `ALLOW_REMOTE_DATABASE` | `true` lets development use a non-local database or Supabase URL. Leave unset                                                                                                                                       |
| `DEV_LOGIN_ACCOUNTS`    | `true` shows "Fill in a local account" on the sign-in page, local stack only; refused when deployed                                                                                                                 |
| `E2E_RESET_TOKEN`       | Enables the test-only `POST /api/test/reset`. Set only by `playwright.config.ts`. **Never in a deployed environment**                                                                                               |

`npm run env:local` fills `AUTH_PROVIDER`, `NEXT_PUBLIC_SUPABASE_*`, `SUPABASE_SERVICE_ROLE_KEY`,
`DATABASE_URL`, `DIRECT_URL`, `SESSION_SECRET` and `CRON_SECRET` from the running local stack.

### CI secrets (GitHub → Settings → Secrets → Actions, environment `production`)

These are used by `.github/workflows/ci.yml`, not by the app. A job that lacks its secrets skips
itself with a notice.

| Secret                                                                  | Used for                                      |
| ----------------------------------------------------------------------- | --------------------------------------------- |
| `SUPABASE_ACCESS_TOKEN`, `SUPABASE_DB_PASSWORD`, `SUPABASE_PROJECT_REF` | `supabase db push` (migrations before deploy) |
| `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`                    | `vercel deploy --prod`                        |

### Migrations runbook

1. Add a file to `supabase/migrations/` (timestamped, never edit one that has shipped).
2. Try it locally: `npm run db:migrate:local` keeps your data; `npm run db:reset:local -- --yes`
   rebuilds from scratch. `npm test` also applies every migration to in-process Postgres.
3. Push to `main`. CI runs lint and typecheck, then `supabase db push`, then the deploy. See
   _Deploying to Vercel_ for the one-time setup.
4. Migrations run before the new code, so each must keep the previous release working: add
   first, remove in a later release (ADR-E023). Manual push, if CI is unavailable:
   `npm run db:push:hosted -- --hosted`.

## Database

- Schema: `supabase/migrations/20261124000000_init.sql` (6 arch-doc tables + `accrual_runs`).
- Seed: `supabase/seed.sql` — idempotent; IDs match `lib/data/mock/fixtures.ts`.
- Local DB (needs Docker): `npm run local:start` — see _Local Supabase development_ above.
- `npm test` includes schema tests (`tests/db/`) that apply the migration + seed to an
  in-process Postgres 17 (PGlite) — no Docker or credentials needed.
- Hard deletes on `leave_requests` / `audit_log` are blocked by triggers (3-year retention).
- The app connects with the **pooled** `DATABASE_URL` (port 6543). `DIRECT_URL` is for local and operator scripts only; CI migrates with the Supabase CLI.

### Where data goes

One switch (`getSql()` in `lib/db/postgres.ts`) picks the store for reads **and** writes.

| `DATABASE_URL` | Every read and write (requests, balances, queue, decisions, audit, policies, stats) |
| -------------- | ----------------------------------------------------------------------------------- |
| unset          | In-memory mock DB (per process, local dev only)                                     |
| set            | Postgres via postgres.js (`lib/db/`) — migration completed in TASK-015              |

Design: ADR-LeaveTrack-E003.

### Accrual job (TASK-017)

- **What:** adds the accrual rate **in effect for that month** (TASK-039) to each employee's
  tracked balance, once per UTC month. Unpaid (untracked) and zero-rate policies are skipped; a missing balance row is
  created. Design and trade-offs: ADR-LeaveTrack-E002.
- **When:** Vercel Cron calls `GET /api/jobs/accrual` **daily at 02:00 UTC** (`vercel.json`).
  The first successful run of a month accrues it; later runs that month are no-ops. Vercel
  never retries and may skip or duplicate runs — the job is idempotent and **catches up**
  every missed month (oldest first) on the next run. A gap over 12 months is refused (409)
  for manual review. Cron runs only on production deployments.
- **Manual run:**
  `curl -X POST -H "Authorization: Bearer $CRON_SECRET" https://<host>/api/jobs/accrual`
  → `{ accrued: [{ period, usersAccrued, daysAccrued, recoveriesApplied, daysRecovered }], upToDate, catchUp }`.
- **Audit:** each accrued month is a row in `accrual_runs` with `trigger` (`cron` for GET,
  `manual` for POST), `users_accrued`, exact `days_accrued` and a `rates` snapshot.
- **Recovery deductions (TASK-035):** in the same transaction, after each month's credit, every
  accepted negative-balance recovery due by that month is deducted at its agreed amount (a
  `recovery` ledger row plus a `recovery_applied` resolution event), exactly once per period,
  including catch-up. A failure rolls back the month's accrual and its deductions together.
- **Policy changes and catch-up (TASK-039):** each month — including every month of a catch-up
  — uses the rate in effect for that month, and `rates` records it. A rate can't be scheduled
  into a month that has already been accrued, so an accrued month never changes.
- **Security:** `CRON_SECRET` is required; the Bearer check (constant-time) runs before any
  database access and fails closed if the secret is unset.

### Leave policies (TASK-039)

- HR Admins only: **Leave policies** lists each employee's rate per tracked leave type — the rate
  in effect this month and the next scheduled change.
- **Change rate** schedules a new rate from a month you pick: the current month while it hasn't
  been accrued yet, otherwise next month or later (up to 24 months ahead). Months already
  accrued never change. **Add policy** gives an existing employee their first policy for a type
  (HR adds people on **Users**). You can't change your own policy.
- If the new rate is below an agreed negative-balance recovery deduction still to come, you're
  warned; the agreed deduction still applies, so the balance goes down that month.
- **History** shows every rate with who set it and when (the original rates appear as
  "Original rate"). A scheduled rate entered by mistake can be **withdrawn** until its month is
  accrued; it stays in the history.
- Under the hood (ADR-LeaveTrack-E002): `leave_policy_versions` is the only source of rates and
  is append-only; `public.policy_rates_at` / `lib/policies/rates.ts` resolve the rate for a
  month. `POST /api/policies` and `POST /api/policies/versions/{id}/withdraw`.

### Light and dark theme (TASK-047)

Choose **Light**, **Dark** or **System** in the account menu. The choice is remembered in the
browser (`lt-theme` cookie) and applied by the server, so pages never flash the wrong theme;
**System** follows your device. A coloured edge on the header and a ring on your avatar show
your role (Employee, Manager, HR Admin), always next to the role's name. Buttons, the active menu
item, links and focus rings take your role's colour too; status colours never change.

### Withdraw and cancel (TASK-028)

- On **My requests**, a pending request has **Withdraw**, and approved leave that hasn't started
  yet has **Cancel leave** (both ask you to confirm). Only you can cancel your own requests.
- Cancelling approved leave puts exactly its days back on that leave type's balance; Unpaid
  has no balance to restore. Leave that has started (today, UTC, or earlier) can't be cancelled.
- The request shows as **Cancelled**, leaves your approver's queue, and your approver gets a
  notification. A cancelled request can't be reopened.

### Negative-balance resolutions (TASK-032)

- HR Admins only: **Resolutions** lists tracked balances below zero with no open proposal
  (_Needs proposal_), plus _Awaiting employee_, _Declined – review_ and _History_.
- **Propose** splits the deficit into days counted as unpaid leave and days taken from future monthly leave
  (accruals from next month, at most the monthly accrual rate). The two must add up to the
  deficit, which is re-checked when you send. The employee is notified and has the configured
  number of days (default 3) to respond. You can't propose for your own balance.
- The employee answers on **Balance** before the deadline: **Accept** applies what is still below
  zero (converted days and recovered days are credited now; the recovery is deducted monthly), or
  **Decline** with a reason. After the deadline the proposal is read-only.
- A decline goes to _Declined – review_: HR can **Re-propose** once; after a second decline HR
  records a binding **Final decision** with a reason.
- If nobody answers by the deadline, a daily job (`/api/jobs/resolution-expiry`, 03:00 UTC,
  same `CRON_SECRET` as accrual) converts what is still below zero to Unpaid, closes the
  proposal and tells the employee and HR. The monthly accrual applies the recovery deductions
  (TASK-035).
- What the employee sees (TASK-036): a **Below zero** note on the balance card, a dashboard
  banner (the open proposal with its deadline and days left, or the deficit), the proposal's
  countdown on **Balance**, the **Recovery schedule** (each month Applied or Upcoming, plus what
  is still to be deducted) and a note on the request whose approval took the balance below zero.

### Notifications (TASK-030)

- When you submit a request, whoever can approve it gets a notification (your manager, or every
  other HR Admin for an HR Admin's request). When it's decided, you get one.
- The bell in the header shows how many are unread; **Notifications** lists them, newest first,
  with "Mark as read" and "Mark all as read". You only ever see your own.
- Each notification is saved in the same transaction as the request or decision, with an
  outbox entry for email. **There is no email yet** (no provider chosen — TASK-058); outbox
  entries wait as `pending`.
- **Reminders (TASK-037)**, in-app only, from a daily job (`/api/jobs/notifications`, 04:00 UTC,
  same `CRON_SECRET` as the other jobs): a request pending more than 3 days reminds whoever can
  approve it now (once a day); an employee with less than 24 hours left to answer a resolution
  proposal is reminded once; if the month's accrual hasn't run by the 2nd, every HR Admin is
  alerted (once per month). Re-running the job the same day changes nothing.
  Manual run: `curl -X POST -H "Authorization: Bearer $CRON_SECRET" https://<host>/api/jobs/notifications`.

### Balance history (TASK-029)

Every change to a leave balance — an approval or a monthly accrual — writes one row to an
append-only ledger (`balance_ledger`) in the same database statement: how much changed, the
balance after it, why, and a unique key so the same change can never be recorded twice.
Balances that existed before the ledger start with one "opening" row, so each person's ledger
always adds up to their balance. Ledger rows can't be edited or deleted.

### Request rules (TASK-027)

- You can't request days that overlap one of your own pending or approved requests (any leave
  type). Rejected and withdrawn requests don't count.
- A request can be at most **90 calendar days**.
- Requests can't start in the past — except **Sick** leave, up to 30 days back. "Today" is the
  UTC date; the date pickers hint the allowed window.
- The database enforces all three (so two simultaneous submissions can't both get through); the
  app shows a clear message. The seed loads historical rows through a seed-only setting.

### Working days and holidays (TASK-038)

- Leave is counted in **working days**: Monday to Friday, minus holidays. The form shows the
  count as you pick dates; a range with no working day (only a weekend or holidays) is refused.
- The count is saved with the request when you submit, and everything afterwards — your balance,
  the approval, a cancellation, notifications, the audit report — uses that saved number.
  Requests made before this change keep their original (calendar-day) counts.
- **Holidays** (HR Admins only): add each year's Philippine national holidays from the official
  proclamation (regular or special non-working) and any company holidays. A holiday can be
  removed only before its date; it stays listed. Changes apply to requests submitted afterwards.
  The seeded holidays are **samples** for development only.
- API: `GET /api/holidays` (signed in), `POST /api/holidays` and
  `POST /api/holidays/{id}/remove` (HR). Design: ADR-LeaveTrack-E008.

### Holiday / rest day work (TASK-038 Phase B)

- **Weekend & holiday work** (everyone): if you worked on a weekend, rest day or holiday, ask for **paid time
  off (CTO)** or **cash compensation**. Pick the date and the day type is filled in from the
  holiday calendar (you can't choose it); an ordinary working day is refused. One request per
  date; you can withdraw it while it's pending. Dates up to 60 days back, never in the future.
- Your approver decides on **Approvals** (a reason is required to reject); nobody decides their own.
  A decided or withdrawn request can never change again — the database refuses it.
- **CTO:** approved hours ÷ `cto_hours_per_day` (an HR setting) are added once to a separate
  **CTO** balance, used through a normal leave request; CTO can't go below zero, never accrues and
  isn't part of negative-balance resolutions. TASK-059 makes "never below zero" hold everywhere:
  the request form says so, a submission is re-checked under a lock, an approval that would
  overdraw is refused (409, the request stays pending — no HR override), and the database refuses
  a negative CTO balance and any CTO credit that doesn't match an approved CTO work request.
  Before deploying `20261217000000_cto_integrity.sql`, run `supabase/checks/cto_integrity.sql`. **No value ships with the app:** until an HR Admin
  confirms one (recorded with who set it), CTO approvals are refused. Local dev data uses a
  sample of 8. HR sets it on the **Settings** page (TASK-040).
- **Cash:** an approved request becomes a record on **Payroll** (HR Admins), marked **payroll done** with
  an optional payroll reference. **LeaveTrack never calculates pay** — payroll applies the
  treatment for the day type under the employee's terms.
- API: `GET/POST /api/work-requests`, `POST /api/work-requests/{id}/decision`,
  `POST /api/work-requests/{id}/cancel`, `POST /api/payroll-records/{id}/processed`.
  Design: ADR-LeaveTrack-E009.

### Leave and work-request conflicts (TASK-060)

- A day your leave **charges** (a counted leave day) can't also be claimed as weekend & holiday
  work, and new leave can't charge a day you've claimed — while either request is pending or
  approved. Withdrawn, cancelled or rejected requests free the date.
- **Known limitation:** weekends and holidays inside a leave aren't charged, so working one of them
  isn't blocked; the approver sees a "Leave overlap" warning on the request instead.
- **HR Admins** (Weekend & holiday work page): a queue of existing conflicts to record a disposition for
  (keep both, or follow up outside LeaveTrack), and **Record an exception** to let both stand —
  always with a reason, kept permanently; the employee and their manager are notified. Nothing
  changes the requests themselves.
- The leave form has a calendar next to the date fields: grey days (weekends and holidays) can be
  part of your range but aren't counted. TASK-061: each holiday is named with its type (on the day
  itself for screen readers, and in a "Holidays in your range" list), and the form shows the
  balance this request would leave ("Available after this request", flagged when below zero; none
  for Unpaid). `GET /api/holidays` returns HR's full list only to HR Admins — everyone else gets
  live holidays as `{ id, date, name, kind }`.
- API (HR): `GET /api/work-requests/conflicts`, `POST /api/work-requests/conflict-exceptions`.
  Before deploying `20261218000000_leave_work_conflicts.sql`, run
  `supabase/checks/leave_work_conflicts.sql` (read-only) to see any existing conflicts.
  Design: ADR-LeaveTrack-E010.

### Approvals (TASK-026)

- **Employees** are approved by their manager; **managers** by the HR Admin they report to; an
  **HR Admin without a manager** by any other HR Admin. Nobody approves their own request.
- HR Admins see **Approvals** in the menu with the requests waiting for them.
- A pending request shows who it's waiting for ("Awaiting Ben Ortiz", or "Awaiting HR").
- If nobody can approve a person's leave (for example the only HR Admin, or someone with no
  manager), submitting is refused with a clear message and nothing is created.
- Moving someone to a new manager moves their pending requests to that manager straight away.

### HR audit (TASK-015)

- `/audit` — all-employees event log, newest first, then **Resolution events** (TASK-036): every
  proposal, response, expiry, final decision and recovery deduction with its actor (or
  _System_ for the jobs), amounts, balance change and reason. Both filter by employee, leave type
  and date (UTC days); the event log also filters by Action. Each list is paged on its own with
  "Older" and "Newest" links, 10 records a page by default (5, 10, 20 or 100), so older records are
  reached by paging (TASK-050, `docs/arch-docs/ADR-LeaveTrack-E017-Filtering-and-Keyset-Pagination.md`).
- `GET /api/audit/:userId` (HR admin only) — one employee's full history: every non-deleted
  request with status, decision-maker, decision time, reason and its events. No default date
  cap (3+ year retention, BR-04); optional `from` / `to` (UTC dates, inclusive) on the request's
  creation date. Soft-deleted requests are excluded from both views but never removed from the
  database — hard deletes are blocked by triggers.

### Leave types are independent (TASK-018 / US-08)

A request only ever changes its own leave type's balance; untracked types (Unpaid) are
never balance-checked and can't hold balances or policies — enforced by triggers in
`20261129000000_untracked_types_guard.sql`.

**Before deploying that migration** to an existing database, run the read-only check:

```bash
psql "$DIRECT_URL" -f supabase/checks/untracked_type_rows.sql
```

If it returns rows, fix them with HR first — the migration refuses to run on bad data and
changes nothing. Constraint violations surface to clients as 400/409 envelopes
(`lib/db/errors.ts`), never as 500s.

### API documentation (TASK-057)

With the app running locally (`npm run dev`), open <http://localhost:3000/api-docs> for Swagger
UI, or fetch the raw OpenAPI 3.1 document from `/api/openapi.json` (for Postman or other tools).
Both are **development only**: they return 404 in every deployed environment.

- Documented: `GET /api/health`, `GET`/`POST /api/leave-requests`,
  `POST /api/leave-requests/{id}/decision`, `GET /api/audit/{userId}` and
  `GET`/`POST /api/jobs/accrual`. The test-only reset hook and server actions (sign-in,
  forms) are not APIs and aren't listed.
- Authentication per operation: the `lt-session` cookie from signing in on the site (Swagger
  UI's "Try it out" sends your own cookie), a Bearer `CRON_SECRET` for the accrual job, or
  none for the health check.
- The document is generated from the zod schemas (`lib/api/openapi.ts`, `lib/api/schemas.ts`)
  and checked against the OpenAPI 3.1 schema and the real handlers by `tests/api/`.

### Your profile (TASK-044)

- **Profile** (user menu, everyone): your name, email, role, manager and photo.
- **Photo** (TASK-045): upload, replace or remove your own — PNG, JPEG or WebP up to 512 KB. HR
  can do the same for anyone (the person is told).
- **Name change** (TASK-045): ask with a reason; HR approves or rejects it on Users.
- **Email change** (TASK-045, real sign-in only): ask for the new address; once HR approves, press
  **Send confirmation link** and open the link from your new inbox within 7 days. Your sign-in
  email changes then, and your old address is told.
- **Change password**: enter the current one, then the new one twice (12–72 characters, different
  from the current one). Wrong attempts count toward the sign-in limit. On success you stay signed
  in here and are signed out everywhere else straight away. Not available with demo sign-in.

### Users (TASK-043)

- **Name and email change requests** (TASK-045): approve, or reject with a reason (never your own
  — another HR Admin decides it). **Change name** changes someone else's name directly, with a
  required reason; **Photo** uploads or removes anyone's photo. All of it shows on /audit.
- **Nobody can approve you?** (TASK-045) People without an approver — usually the only HR Admin —
  don't see New request, My requests, Balance or Weekend & holiday work. HR's leave ↔ work
  conflict queue is on **Payroll**.

- **Users** (HR Admins): add people (name, email, role, manager), change a role or manager, and
  deactivate people who leave — nobody is ever deleted. Changes take effect on the person's next
  action (a role change or deactivation signs them out).
- New people show **Invite pending** until invited: run `npm run user:invite -- <email>` (the
  Supabase service-role key stays out of the app — ADR-E004).
- Deactivating someone who manages people asks who their reports move to; those reports'
  pending requests then wait for the new manager. A deactivated person can't sign in or approve
  anything; their own pending requests stay with their approver. They can be reactivated.
- Refused: your own role change or deactivation, removing the last active HR Admin, a loop of
  managers, an inactive manager, an employee as manager. The database enforces these too.
- Every change is recorded — who, what, when — even one made in SQL; it shows on the page and
  under **User changes** in the audit report.
- API: `GET/POST /api/users`, `PATCH /api/users/{id}`, `POST /api/users/{id}/deactivate`,
  `POST /api/users/{id}/reactivate`. Design: ADR-LeaveTrack-E012.

### HR settings (TASK-040)

- **Settings** (HR Admins): days to respond to a proposal (1–14, default 3), sign out after
  inactivity (5–480 minutes, default from `SESSION_IDLE_TIMEOUT_MINUTES`), longest leave request
  (1–365 calendar days, default 90) and hours of work per CTO day (1–24, no default — CTO
  approvals are refused until HR sets it).
- Every change applies to new things only: open proposals keep their deadline, signed-in people
  keep their inactivity limit, and existing requests stay valid. Out-of-range values are refused
  (in the form, the server and the database).
- Every change is recorded by the database — who, from, to, when — even one made in SQL; the
  history shows on the page and under **Settings changes** in the audit report.
- API: `GET /api/settings`, `PUT /api/settings/{key}`. Design: ADR-LeaveTrack-E011.

### Sessions and sign-in protection (TASK-025)

- You're signed out after **30 minutes without activity** and always **8 hours after signing
  in**, however active you are. The server enforces both on every request. HR can change the
  inactivity limit (5–480 minutes) on the **Settings** page; it applies to new sign-ins (each
  session keeps the limit it started with). `SESSION_IDLE_TIMEOUT_MINUTES` is only the default
  until HR sets one.
- A minute before the idle limit, a warning shows a countdown. Pressing a key, clicking or
  scrolling the page, **Stay signed in** or Esc keeps you signed in; **Log out** signs out every
  open tab. Near the 8-hour limit the warning can't extend the session.
- Every sign-in starts a new session. Signed in and opening `/login?next=…` takes you to that
  page (same-site paths only).
- After **5 failed sign-ins for one email** (or 20 from one IP) within 15 minutes, sign-in is
  refused for that email or IP until the window passes, even with the right password. The
  counters are kept in the `rate_limits` table (migration `20261201000000_rate_limits.sql`).

### Known limitations

- **Notifications are log-only** (backlog B6): `leave_request.submitted` / `leave_request.decided`
  events are logged; a delivery failure is logged and never undoes a submission or decision.

## Testing

**CI does not run these.** The pipeline on `main` runs only lint and typecheck, then migrates and
deploys (ADR-E023). The unit tests, coverage, build, audit and both e2e suites are run by hand
before a risky push. Also run `npm run lint`, `npm run typecheck` and `npm run format:check`.

- **Unit / integration** — `npm test` (vitest, `tests/`): domain services and repositories run
  against in-process Postgres (PGlite); no Docker needed.
- **Coverage** — `npm run test:coverage`: V8 coverage of the code unit tests are meant to cover
  (`lib/`, `app/api/`, server actions, `proxy.ts`, `instrumentation.ts`); UI is covered by e2e
  and excluded. It fails below the thresholds in `vitest.config.mts` (baseline 2026-11-26:
  statements 86.28%, branches 80.24%, functions 91.77%, lines 87.2%).
- **Mobile e2e** — `npm run test:e2e` (Playwright, `e2e/`): builds the app, starts it in memory
  mode on port 3100 and tests the submit form and balance page at 375×667, 320×568 and
  667×375 landscape (US-06), plus an overflow / tap-target / focus sweep of every page and
  role, keyboard navigation, reduced motion and axe (WCAG 2.1 A/AA) scans.
  - Locally it drives your installed **Google Chrome** (`channel: "chrome"`) — no download.
    Without Chrome, run `npm run test:e2e:install` once.
  - **Isolation:** every test starts from the seed. An auto fixture calls
    `POST /api/test/reset`, a test-only hook that is a **404 unless `E2E_RESET_TOKEN` is set**
    (only `playwright.config.ts` sets it, with a random token per run) and never acts when
    `DATABASE_URL` is set. **Never set `E2E_RESET_TOKEN` in a deployed environment.**
- **Real sign-in e2e** — `npm run test:e2e:supabase` (`e2e-supabase/`, TASK-024): with local
  Supabase running, invites users, reads the email from Mailpit, sets a password, signs in,
  checks the database role, refuses an unlinked provider user, and after sign-out checks that
  Supabase rejects the old token and replayed cookies fail. It creates and deletes only identities under
  `@e2e-auth.leavetrack.test` (your local users and dev logins are untouched) and needs port
  3000 free (the email links use `site_url`); it stops with a clear message if 3000 is busy.

## Project layout

```
app/            routes — (public)/login, (app)/… authenticated pages, api/health
components/     ui/ (shadcn primitives) + feature components by domain
lib/            domain services (accrual, leave-requests, notifications, users, ...), auth,
                api envelope, data repository + mocks, db, validation, env, logger
proxy.ts        route guard (Next.js 16 proxy): auth redirect + role gating
supabase/       config, migrations, seed
scripts/        local stack, hosted migration and seeding, invite and MFA-reset tools
tests/          vitest
e2e/            Playwright mobile e2e (mock mode); e2e-supabase/ for the real sign-in e2e
docs/           arch-docs (architecture + ADRs), dev-tasks (task CSVs)
knowledge/      coding standards, design system, prompt templates, patterns
```

## Where things stand

- **Auth:** done in TASK-023/024 — the auth port (`lib/auth/provider.ts`) has a Supabase
  adapter and a dev/test mock; `proxy.ts` and `getSession()` depend only on the port.
- **Data:** done in TASK-015 — see "Where data goes" above.
- **Cron and deploys:** see "Deploying to Vercel (TASK-087)" below.

See `AGENTS.md` for the rules every change must follow.

## Seeding the hosted demo (TASK-086)

Both commands are **insert-only**, run in **one transaction**, take `--dry-run`, and — for the hosted
project — need `--hosted`, ask for the database password (hidden; or `SUPABASE_DB_PASSWORD`) and ask
you to type the project ref to confirm (`--yes` skips that).

```bash
npm run db:seed:holidays -- --hosted --dry-run   # what would be added
npm run db:seed:holidays -- --hosted             # 2026–2027 Philippine holidays
npm run db:seed:demo -- --hosted --dry-run       # runs every write, then rolls back
npm run db:seed:demo -- --hosted                 # demo data for the three accounts
```

- Holidays come from `supabase/holidays/ph-2026-2027.json` (a convenience — check the official
  proclamation). Lunar-calendar holidays (Eid) are flagged `verify` and skipped unless
  `--include-unverified`; HR adds them on `/holidays` once proclaimed. Without `--hosted` the holiday
  seeder fills the local stack.
- `db:seed:demo` fills `employee1`, `manager1` and `hradmin1` (`jerson.conmigo+…@stratpoint.com`;
  override with `--employee= --manager= --hr=`) with leave dated relative to today. It **refuses** if
  they already have leave, work, balance or ledger data, so it can only fill empty accounts and
  can't run twice.

## Deploying to Vercel (TASK-087)

Every push to `main` runs one pipeline (`.github/workflows/ci.yml`):
**lint + typecheck → `supabase db push` → `vercel deploy --prod`**. The slow suite (unit tests,
coverage, build, audit, e2e) is out of the pipeline for now; run `npm test` yourself before a risky push. Vercel's own git deploy is off
(`vercel.json`), so the app never goes live before the database it needs. A push to `main` is never
cancelled half way. Both later steps skip themselves (with a notice) until their secrets exist.

Migrations run **before** the new code, so each one must keep the _previous_ release working
(add first, remove in a later release).

**One-time setup**

1. **Vercel project:** import the GitHub repository. Production branch `main`; Node.js 24.x
   (Settings → General). Cron jobs and the Node version come from the repo.
2. **Vercel → Settings → Environment Variables (Production only):**

   | Variable                                                     | Value                                                                               |
   | ------------------------------------------------------------ | ----------------------------------------------------------------------------------- |
   | `APP_ENV`                                                    | `production`                                                                        |
   | `AUTH_PROVIDER`                                              | `supabase`                                                                          |
   | `NEXT_PUBLIC_APP_URL`                                        | the production domain, e.g. `https://<project>.vercel.app`                          |
   | `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Project Settings → API                                                   |
   | `DATABASE_URL`                                               | pooled, port **6543**, `?sslmode=require` (Supabase → Connect → Transaction pooler) |
   | `DATABASE_POOL_MAX`                                          | `1`                                                                                 |
   | `SESSION_SECRET`, `CRON_SECRET`                              | each `openssl rand -hex 32`                                                         |
   | `SUPABASE_SERVICE_ROLE_KEY`                                  | optional — only for HR's authenticator reset                                        |

   Never set `E2E_RESET_TOKEN`, `DEV_LOGIN_ACCOUNTS` or `ALLOW_REMOTE_DATABASE`. `NEXT_PUBLIC_*`
   values are fixed at build time: change one, then redeploy.

3. **GitHub → Settings → Secrets → Actions** (environment `production`):
   `SUPABASE_ACCESS_TOKEN`, `SUPABASE_DB_PASSWORD`, `SUPABASE_PROJECT_REF` (migrations) and
   `VERCEL_TOKEN` (vercel.com/account/tokens), `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` (Vercel →
   project Settings → General).
4. **Supabase Auth URLs:** invite and reset emails link to the Supabase `site_url`. Set it, and the
   redirect `<domain>/auth/set-password`, to the production domain (Authentication → URL
   Configuration). `supabase/config.toml` keeps localhost for the local stack.

**Cron:** Vercel calls `GET /api/jobs/accrual` (02:00 UTC) and `/api/jobs/notifications` (04:00 UTC)
with `Authorization: Bearer $CRON_SECRET`, on the production deployment only. Manual run:
`curl -X POST -H "Authorization: Bearer $CRON_SECRET" https://<host>/api/jobs/accrual`.
