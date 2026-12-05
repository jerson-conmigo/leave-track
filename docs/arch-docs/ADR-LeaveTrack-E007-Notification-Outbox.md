# ADR-LeaveTrack-E007 — Notifications: transactional outbox plus in-app inbox

**Status:** Proposed (EPIC 2 plan, 2026-11-26) — needs architect sign-off.
**Tasks:** TASK-030, TASK-037 · **Stories:** US-17 (used by US-09 – US-11, US-15, US-16) · **BR-11**

## Context

Notifications are log-only today (backlog B6). EPIC 2 adds events that people must act on —
resolution proposals with a 3-day deadline, declines, automatic conversions, reminders.
Sending email inside a request or transaction risks either losing the notification (commit
then crash) or notifying about something that rolled back.

## Decision

- **In-app first:** a `notifications` table (recipient, type, payload, read_at) with a bell and
  a `/notifications` page. Recipients only ever read their own rows.
- **Transactional outbox:** the same transaction that changes business state inserts the
  in-app notification and a `notification_outbox` row with a unique `idempotency_key`
  (e.g. `resolution.proposed:<id>`).
- **Dispatcher job** (`/api/jobs/notifications`, Vercel Cron, constant-time Bearer
  `CRON_SECRET`): claims due rows with `FOR UPDATE SKIP LOCKED`, sends email through the
  provider's REST API with the idempotency key (D12: Resend, no SDK), and retries with
  exponential backoff. Delivery is at least once; duplicates are suppressed by the key.
- **Nudges** run in the same job: stale pending approvals (older than 3 days) and resolution
  reminders (24 h before the deadline), at most once per day per item.
- The notifier port stays; `leaveRequestSubmitted` / `leaveRequestDecided` move from logging
  to the outbox. A delivery failure never undoes a business action.

## Consequences

- Positive: no lost or phantom notifications; works with no email provider configured (in-app only).
- Negative: one more job and table; email templates to maintain; provider API key per environment.

## Implementation note (TASK-030)

Built: `notifications` and `notification_outbox` (unique `idempotency_key`, status `pending`
until the TASK-037 dispatcher) are written by the leave-request stores inside their own
transaction — submit notifies everyone `public.can_decide` allows (the manager, or each other HR
Admin), a decision notifies the requester. The memory store gets the same all-or-nothing
behaviour from `atomically`. The bell and `/notifications` read only the recipient's rows; marking
read is a service with a server action and `POST /api/notifications/read`. The `Notifier` port
remains as the post-commit log channel rather than becoming a transaction-bound writer (same
effect, less churn). This ADR's status is unchanged (Proposed) pending architect-of-record sign-off.

## Implementation note (TASK-037) — in-app nudges; email split out to TASK-058

The nudge half of this ADR is built, **in-app only**: `/api/jobs/notifications` (daily 04:00 UTC,
after accrual and expiry; Bearer `CRON_SECRET` first, fail closed) reminds the CURRENT approvers
(`public.can_decide` at run time) of requests pending more than 3 days, once per UTC day; reminds
the employee once when a proposal's deadline is at most 24 hours away (with a system
`reminder_sent` resolution event); and alerts every HR Admin, once per UTC month, when the month's
accrual is missing from the 2nd (backlog B23). Deduplication is in the database: a nullable unique
`notifications.dedupe_key` (`request.reminder:<request>:<approver>:<day>`,
`resolution.reminder:<resolution>`, `accrual.missed:<YYYY-MM>:<hr>`); each category is one
statement inserting `ON CONFLICT (dedupe_key) DO NOTHING` and writing the outbox row (key =
dedupe key) and event only for inserted rows, all in one transaction per run. Every rule reads
current state, so a missed run is caught up by the next. Existing notifications keep a NULL key.

**Email delivery is not built.** No provider is chosen (D12), so the dispatcher, the Resend REST
adapter, retries with backoff, provider idempotency and real delivery verification moved to
**TASK-058 (Blocked on D12)**. Until then every outbox row — including nudges — stays `pending`;
TASK-058 must decide how to treat that backlog at go-live (B40).
