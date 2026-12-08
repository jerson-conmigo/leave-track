# ADR-LeaveTrack-E020 — HR resets a lost authenticator from the app

**Status:** Implemented (TASK-064, US-14). Builds on ADR-E014 (two-step verification) and changes
the "service-role key stays out of the app" rule of ADR-E004/E012/E014 in one narrow place.

## Problem

Someone who lost every authenticator app can't sign in, and Supabase has no backup codes. Until now
only the operator CLI (`npm run user:mfa-reset`) could remove another person's factors, because that
needs the provider's admin API and its service-role key.

## Decision

An HR Admin resets a colleague from the Users page ("Reset two-step"), or `POST
/api/users/{id}/mfa-reset`.

- **The key:** `lib/mfa/admin-factors.ts` is the only place the app reads
  `SUPABASE_SERVICE_ROLE_KEY`. It is `server-only`, exports exactly `listFactors` and
  `deleteFactor` (never the client), builds the client per call, and is imported only by
  `lib/mfa/index.ts`. `tests/security-conventions.test.ts` pins the readers, the exports and the
  importer; `tests/auth/session-boundary.test.ts` lists it as an allowed client creator.
- **Guards** (`resetAuthenticator`, lib/mfa/service.ts): only an HR Admin; never yourself (another
  HR Admin does it); the person must exist and be linked to a sign-in; not on the demo sign-in.
- **Effect:** delete every factor first (a provider failure stops before anything is recorded), then
  in ONE transaction: `users.sessions_valid_after = now()` (signed out everywhere),
  `user_admin_events` `mfa_reset` with the HR Admin as actor, and a `security.mfa_changed`
  notification (the same `MfaAuditStore.record`, so enrol/remove/reset audit one way).
- **Without the key** (optional in `lib/env.ts`, not in `REQUIRED_WHEN_DEPLOYED`): the action refuses
  with "isn't set up on this server"; the CLI still works.

## Alternatives not taken

- A separate route or Edge Function holding the key: a new deploy surface for the same server-side
  trust.
- A queued request run by an HR-only job (GitHub Action running the CLI): real isolation, but it
  needs a queue table, a migration and an asynchronous experience. Reconsider if the key must leave
  the app server.

## Consequences

- The app server's environment now holds a key that bypasses RLS. Its blast radius is limited by
  code (two functions, one importer, one HR-gated caller), not by the platform.
- The operator CLI stays as the break-glass path: the only HR Admin who lost their authenticator
  can't reset themselves.
- The Users page shows the control for every linked person; it doesn't ask the provider who has an
  app (that would call the admin API on each page load).
- Known gap: the provider session of the reset person isn't revoked at the provider; the app-level
  sign-out (`sessions_valid_after`) is what ends their access, as with the CLI. They must pass the
  sign-in step again, and (after the reset) have no factor to be asked for.
