# Architecture Document — LeaveTrack v1.0

Traces to: `docs/prd/PRD-LeaveTrack-v1.0.md`

## Stack

- **Frontend/Backend:** Next.js 16 (App Router), TypeScript.
- **Database:** Postgres via Supabase.
- **Auth (Day 0):** mock cookie session — see `ADR-LeaveTrack-E001`. Real provider wired in Day 1.
- **Deployment target:** Vercel (app), Supabase (managed Postgres).

Rationale: the team already runs Next.js + Supabase on other projects (fits nexus's Day 0 mock-auth-mock-data pattern directly); no NFR here demands anything heavier.

## Data Model

```
users            (id, name, email, role[employee|manager|hr_admin], manager_id nullable FK -> users.id)
                 + first_name, last_name (TASK-045; name = first + last, kept by trigger)
identity_change_requests / identity_change_events, user_photos   (TASK-045, ADR-E013)
leave_types      (id, name, tracks_balance boolean)          -- seeded: Vacation, Sick, Unpaid
leave_policies   (id, user_id FK, leave_type_id FK, accrual_per_month numeric)
leave_balances   (id, user_id FK, leave_type_id FK, balance numeric, updated_at)
leave_requests   (id, user_id FK, leave_type_id FK, start_date, end_date, reason,
                  status[pending|approved|rejected], decided_by FK -> users.id nullable,
                  decided_at nullable, is_deleted boolean default false, created_at)
audit_log        (id, leave_request_id FK, actor_id FK, action, occurred_at)
```

- `leave_requests.is_deleted` — **soft delete only**, per BR-04 (3-year retention). No hard-delete path exists anywhere in the codebase.
- `users.manager_id` is the sole source of truth for the scoped-visibility rule (US-04). A manager's queue query always filters `WHERE manager_id = :current_user_id`.

## API Design (selected)

| Method | Route                            | Auth          | Notes                                                          |
| ------ | -------------------------------- | ------------- | -------------------------------------------------------------- |
| POST   | /api/leave-requests              | Employee      | US-01. Validates date range server-side (AC2).                 |
| GET    | /api/leave-requests?scope=mine   | Employee      | US-02 balance context.                                         |
| GET    | /api/leave-requests?scope=team   | Manager       | US-04 — server-side filter on `manager_id`, never client-side. |
| POST   | /api/leave-requests/:id/decision | Manager       | US-03. 403 if requester is not a direct report (AC3).          |
| GET    | /api/audit/:userId               | HR Admin      | US-05. Reads soft-deleted-excluded, never hard-deleted, rows.  |
| POST   | /api/jobs/accrual                | System (cron) | US-07. Idempotent — see ADR-LeaveTrack-E002.                   |

Error format: `{ success: false, error: { code, message } }` on every non-2xx response, per AGENTS.md convention.

## Security

- Every manager-scoped endpoint enforces the `manager_id` filter in the query itself, not in application logic that could be bypassed — this is the direct implementation of PRD NFR "enforced server-side, never client-side only."
- Session cookie is httpOnly, 8h expiry (Day 0 mock auth pattern; unchanged shape when real auth replaces it in Day 1).

## Deployment Topology

- Single Next.js app on Vercel, single Supabase Postgres instance (pooled connection, not direct).
- Monthly accrual job (US-07) runs as a scheduled Vercel Cron hitting `/api/jobs/accrual`.

## Open Questions

- Should `leave_policies` support mid-year policy changes (e.g., a promotion changing accrual rate)? Flagged for Sprint 2 — not required for Q3 launch (BRD scope).

---

## Revision v1.1 — EPIC 2 (2026-11-26)

Traces to PRD Revision v1.1 (US-09 – US-24). The v1.0 sections above describe the EPIC 1
system as built and are kept as history. Status of the tables/APIs below: **planned** — each
lands with its task in `docs/dev-tasks/epic-2-hardening-and-resolution-tasks.csv`.

### Stack changes

- **Auth:** Supabase Auth replaces the Day 0 mock session (`ADR-LeaveTrack-E004`). Sessions are
  signed; the mock adapter remains for dev/test only and is refused in production.
- **No new frameworks.** Server components + server actions remain the data pattern; forms stay
  on react-hook-form + zod; charts use Recharts (D17, TASK-048); themes are cookie-driven `.dark` tokens.

### Data model additions (planned)

```
users                   + auth_user_id uuid unique (TASK-024, done), is_active boolean (TASK-043, done)
leave_requests          status + 'cancelled' (TASK-028)
audit_action            + 'cancelled' (TASK-028)
balance_ledger          (id, user_id, leave_type_id, delta, balance_after, source, source_key unique,
                         actor_id nullable, occurred_at)          -- built in TASK-029, ADR-E006
balance_resolutions     (id, user_id, leave_type_id, status, deficit_at_proposal,
                         unpaid_days_proposed, recovery_days_proposed, recovery_start_period,
                         recovery_months, unpaid_days_applied, recovery_days_applied,
                         respond_by, response_reason, supersedes_id, proposal_number,
                         proposed_by, proposed_at, closed_at)                    -- TASK-031
balance_recoveries      (id, resolution_id, period, amount, applied_at, unique(resolution_id, period))
balance_resolution_events (id, resolution_id, action, actor_id nullable, balance_before,
                         balance_after, details jsonb, reason, occurred_at)       -- append-only
app_settings            (key, value jsonb, updated_by, updated_at)               -- audited
notifications           (id, recipient_id, type, payload jsonb, read_at, created_at)   -- TASK-030
notification_outbox     (id, idempotency_key unique, channel, payload, status, attempts,
                         next_attempt_at, sent_at)                               -- ADR-E007
leave_policy_versions   (id, user_id, leave_type_id, accrual_per_month, effective_from, created_by,
                         created_at, withdrawn_at, withdrawn_by)  -- TASK-039: renamed from
                         leave_policies; append-only; the only source of rates (policy_rates_at)
rate_limits             (key, bucket, count)    -- built in TASK-025 (sign-in); TASK-041 extends
pending_email_changes   (id, user_id, new_email, status, decided_by, decided_at) -- TASK-045
```

Invariants carried forward: tracked-type triggers (TASK-018) also guard `balance_ledger`,
`balance_resolutions` and `balance_recoveries`; event/ledger tables reject UPDATE/DELETE;
one open resolution per (user, leave type) via a unique partial index; self-approval rejected
by a CHECK constraint, `leave_requests_no_self_decision` (TASK-026, built).

### API additions (planned)

| Method   | Route                                    | Auth          | Notes                                              |
| -------- | ---------------------------------------- | ------------- | -------------------------------------------------- |
| GET/POST | /api/resolutions                         | HR Admin      | US-09. Queue by status; propose.                   |
| POST     | /api/resolutions/:id/withdraw · finalize | HR Admin      | US-09/US-10 (R-06).                                |
| GET      | /api/me/resolutions                      | Employee      | US-10.                                             |
| POST     | /api/resolutions/:id/response            | Employee      | US-10. accept, or decline + reason.                |
| GET/POST | /api/jobs/resolution-expiry              | System (cron) | US-11. Bearer `CRON_SECRET`, idempotent.           |
| GET/POST | /api/jobs/notifications                  | System (cron) | US-17. Outbox dispatcher + nudges.                 |
| POST     | /api/leave-requests/:id/cancel           | Employee      | US-16.                                             |
| GET      | /api/leave-requests                      | Any           | US-23. Opt-in filters and keyset pages (E017).     |
| GET      | /api/notifications                       | Any           | US-17. Own notifications only.                     |
| GET      | /api/exports/:report                     | HR Admin      | US-23. Streamed CSV, formula-escaped, audited.     |
| \*       | /api/admin/users · policies · settings   | HR Admin      | US-18, US-19. Every change audited.                |

All routes keep the error envelope, `withErrorHandler`, zod validation and `toAppError`
mappings for every new named constraint. Server actions mirror the routes.

### Security changes

- Signed, httpOnly, `SameSite=Lax`, `Secure` sessions; idle timeout (default 30 min) plus 8 h
  absolute; new session on every sign-in (TASK-023 – TASK-025; built).
- MFA (TOTP) mandatory for HR Admins (TASK-046); optional for others when HR allows it (TASK-063).
- `safeRedirectPath` compares parsed origins and rejects control characters (TASK-020).
- Production fails closed without `DATABASE_URL`, auth secrets or `CRON_SECRET` (TASK-019).
- Nonce-based CSP; rate limits stored in Postgres for sign-in, submit and decisions (TASK-041; built — ADR-LeaveTrack-E019).
- RLS policies plus a CI smoke run on real Supabase (TASK-042).

### Deployment changes

- Additional Vercel Cron jobs: resolution expiry (daily) and notifications/nudges. Responses
  after the deadline are refused at read time, so a daily job can be up to a day late without
  changing outcomes. An hourly schedule needs the Vercel Pro plan.

### EPIC 2 decisions (adopted 2026-11-26)

| #   | Decision                                                                                     |
| --- | -------------------------------------------------------------------------------------------- |
| D1  | Supabase Auth is the identity provider (ADR-E004).                                           |
| D2  | An HR Admin's own leave is approved by another HR Admin; with no other HR Admin, submission is refused. |
| D3  | The leave year is the calendar year.                                                         |
| D4  | Monthly recovery deduction may not exceed the current accrual rate.                         |
| D5  | Unpaid conversion is recorded in days only (no dated Unpaid records).                        |
| D6  | After a decline HR may re-propose once; after a second decline HR makes a binding final decision with a reason. |
| D7  | Resolution expiry runs daily; the deadline is also enforced on every read/response.         |
| D8  | Response deadline configurable 1–14 days (default 3), fixed on each proposal.               |
| D9  | **Decided (TASK-038):** business days — Mon–Fri minus HR-maintained Philippine national and company holidays (one region); stored per request at submission; pre-D9 requests keep calendar counts; 90-day maximum stays calendar. ADR-LeaveTrack-E008. |
| D10 | Maximum request length 90 days; past start dates only for Sick, at most 30 days back (built: TASK-027). TASK-040: the maximum is an HR setting (1–365, default 90), checked for new requests only (ADR-LeaveTrack-E011). |
| D11 | Employees may cancel approved leave before its start date; the manager is notified.         |
| D12 | In-app notifications first; email through a provider REST API (Resend), no SDK.             |
| D13 | "Admin" means HR Admin; no new role.                                                        |
| D14 | MFA mandatory for HR Admins; optional for others once HR allows it (Settings, TASK-063); emailed one-time code optional. |
| D15 | Keep the in-memory store for now; replacing it with PGlite in dev/e2e needs its own ADR.     |
| D16 | Rate limits are stored in a Postgres table (no new service).                                |
| D17 | Charts use Recharts (pinned exact version, client components on /analytics only; changed from inline SVG on 2026-12-02 for tooltips and per-person views). Every chart keeps a text alternative and a table of its numbers. |
| D18 | A negative balance never blocks new requests (warn, don't block).                           |
| D19 | **Time (TASK-049):** timestamps are stored in UTC and displayed in Philippine Time (`Asia/Manila`, "PHT") through the shared `formatDateTime`; date-only values are calendar dates and never converted; business-rule clocks (past-start, cancel-before-start, accrual, audit filters, nudges, Analytics cutoffs) are Philippine dates too (TASK-065: `public.pht_date` in SQL, `lib/time.ts` in TypeScript). ADR-LeaveTrack-E016. |
| D20 | **Lists (TASK-050):** structured URL filters and keyset pagination (`timestamp desc, id asc`, microsecond cursors, never OFFSET); scope stays in SQL; API pagination is opt-in. Not a snapshot. ADR-LeaveTrack-E017. |

### Considered and not adopted

- **TanStack React Query + Devtools:** reads happen in server components and writes through
  server actions; a client cache would duplicate server state. Revisit only if analytics or
  search needs live client-side refetching.
- **Application Docker image:** no benefit on Vercel. Local Supabase (`supabase start`) already
  uses Docker; TASK-053 documents it.
- **React Hook Form + Zod:** already in place since EPIC 1; new forms reuse it.

### Open Questions (updated)

- D9 — decided (business days, ADR-LeaveTrack-E008). TASK-038 Phase B built Holiday / Rest Day
  Work Requests (CTO and cash, ADR-LeaveTrack-E009); its defaults D-1…D-9 await HR/payroll
  confirmation.
- Leave ↔ work-request conflicts (PRD R-12) — decided and built in TASK-060
  (ADR-LeaveTrack-E010): matched on charged (business) days, enforced by triggers under a
  per-employee advisory lock, HR exceptions in the append-only `work_conflict_exceptions`; the
  weekend / holiday-inside-leave case is warned about, not blocked.
- The v1.0 question on mid-year policy changes is answered by `leave_policy_versions` (TASK-039,
  built): effective-dated, append-only, and resolved per month by accrual and every reader.
