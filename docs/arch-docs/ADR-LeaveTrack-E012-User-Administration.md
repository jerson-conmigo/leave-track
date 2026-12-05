# ADR-LeaveTrack-E012 — User Administration

**Status:** Accepted (TASK-043, 2026-12-01) · **Stories:** US-19 · Builds on ADR-E004 (real
authentication), E005 (approval routing)

## Context

HR Admins need to add people, change roles and managers, and handle leavers — without deleting
anyone (every foreign key is `ON DELETE RESTRICT`, and history must stay). Approvals follow
`manager_id` at decision time (ADR-E005), so a leaver's approvals have to go somewhere.

## Decision

- **`users.is_active`, no hard delete.** A deactivated person can't sign in (every sign-in path
  refuses it) and their existing session is refused on the next request. `can_decide` requires an
  ACTIVE decider, so they approve nothing; `has_approver` follows. Their own pending requests stay
  decidable by their approver (D4). Reactivation is allowed (D5).
- **Leavers' reports move (D3).** Deactivating someone with active reports requires HR to choose
  who takes them over (pre-selected: the leaver's own manager); the move and the deactivation are
  one transaction. Because routing is dynamic, the reports' pending requests follow
  automatically. If the person taking over was one of the reports, they take the leaver's own
  manager instead (never themselves).
- **Guards in the database (AC2)** — trigger `users_admin_guard`: the last active HR Admin stays
  (`users_last_hr_admin`), no manager loops (`users_manager_cycle`, recursive), managers are
  active (`users_manager_active`), and nobody is deactivated while still managing active people
  (`users_manager_has_reports`). Advisory locks stop two concurrent changes from both passing.
  The service also refuses self-demotion / self-deactivation (it knows the actor) and an employee
  as a manager, and checks the last HR Admin first for a clear message.
- **Audit by the database (AC4)** — trigger `users_admin_audit` writes `user_admin_events`
  (append-only, ordered by `seq`) for every created / role / manager / active change. The actor
  is the transaction-local setting `leavetrack.actor_id`, which the service sets; raw SQL is
  recorded with the system as actor. Shown on /users and as "User changes" on /audit.
- **Role changes and deactivation take effect on the next request (AC1, D2)**: the session check
  rejects a role that no longer matches or an inactive user, so the person signs in again.
- **Invites stay in the CLI (D1)**: the page creates the user row ("Invite pending") and shows
  `npm run user:invite -- <email>`. The Supabase service-role key stays out of the app server,
  as ADR-E004 requires.

## Consequences

- Positive: no orphaned approvals, no lost history, and the hierarchy can't be corrupted even by
  direct SQL.
- Negative / accepted: inviting needs an operator step; a role change signs the person out once.
