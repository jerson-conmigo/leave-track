# ADR-LeaveTrack-E013 — Identity Changes, Profile Photos and Requester Pages

**Status:** Accepted (TASK-045, 2026-12-01) · **Stories:** US-20 · Builds on ADR-E004 (real
authentication), E005 (approval routing), E012 (user administration)

## Context

A person's name and sign-in email are their identity at work, so changing them needs HR's
approval and an audit trail. People also want a profile photo. And people whom nobody can
approve (has_approver false — typically the only HR Admin) were shown leave pages whose requests
are always refused (BR-10).

## Decision

- **One request workflow for email and name** — `identity_change_requests` (pending → approved →
  confirmed for email; pending → applied for name; or rejected / cancelled / expired), with the
  append-only `identity_change_events`. The database enforces forward-only transitions, one open
  request per person and kind, never deciding your own request, a reason for names and for
  rejections. HR decides on /users; an HR Admin's own request needs another HR Admin.
- **Names:** `users.first_name` / `last_name` (backfilled by splitting `name`: the last word is the
  last name). `users.name` stays the display name every reader uses — kept equal to
  first + last by the `users_display_name` trigger — so nothing else changed. HR can change
  someone else's name directly with a required reason (override), never their own.
- **Email:** after HR approves, the person sends the confirmation link from Profile through
  Supabase Auth's own email-change flow on **their own session** (no service-role key, ADR-E004).
  `/auth/confirm?type=email_change` verifies the token, then syncs `users.email` only for the
  identity Supabase confirmed (by `auth_user_id`) and only if it matches that person's APPROVED
  request — nothing from the query string is trusted. A sign-in with a confirmed-but-unsynced
  address reconciles the same way. An approval not confirmed within 7 days expires (checked when
  read). Hidden in demo sign-in.
- **New-address confirmation only** (decision 2026-12-01): `double_confirm_changes = false`. With
  it on, this Supabase Auth version (gotrue v2.198) completed the change on EITHER address's
  link, so the new address could go unconfirmed (AC1). The old address is told afterwards
  (`[auth.email.notification.email_changed]`).
- **Photos in Postgres** (`user_photos`, bytea, ≤ 512 KB, PNG / JPEG / WebP): the type is detected
  from the file's first bytes, never its name or MIME header; no SVG or GIF. Served by
  `GET /api/users/:id/photo` to signed-in people with the stored Content-Type, `nosniff`,
  `inline` and a private cache. Your own photo or, for HR, anyone's — no approval. Supabase
  Storage was not used: per-user storage rules need RLS (TASK-042).
- **Audit:** `user_admin_events` gains a `reason` and records name, email and photo changes (the
  actor and reason come from the transaction-local `leavetrack.actor_id` / `leavetrack.reason`).
  Every request, decision and HR change is an in-app notification.
- **Requester pages follow the approval rule:** when `has_approver` is false, New request, My
  requests, Balance and Weekend & holiday work are hidden from the nav, replaced by an
  explanation if opened directly, and left off the dashboard. HR's leave ↔ work conflict queue
  moved from Weekend & holiday work to Payroll so the only HR Admin still reaches it.

## Consequences

- Positive: identity changes are approved, confirmed and traceable; the email link can't be
  replayed into someone else's account; requesters only see what they can use.
- Negative / accepted: hosted projects need the `email_change` and `email_changed_notification`
  templates and double confirmation OFF set in their dashboard (production prerequisite); photos
  are not resized; the only HR Admin can't take leave in the app until someone can approve them.
