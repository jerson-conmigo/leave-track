# TASK-064 — HR resets a lost authenticator (2026-12-08)

## What shipped

`lib/mfa/admin-factors.ts` (server-only; two functions; the app's only reader of the service-role
key), `resetAuthenticator` in `lib/mfa/service.ts`, `mfa_reset` now bumps `sessions_valid_after` in
the same transaction as the audit row and notification, a Users-page dialog, `POST
/api/users/{id}/mfa-reset`. ADR-E020. The operator CLI stays as the break-glass path.

## Constraints worth remembering

- Three tests pin where a key/client may live: `tests/security-conventions.test.ts` (readers,
  exports, single importer), `tests/auth/session-boundary.test.ts` (allowed Supabase client
  creators) and `tests/db/pglite-lifecycle.test.ts` (every DB-creating test file is classified).
  A new module or test file touching these needs the matching list updated.
- `ActionResult` carries no data, so the dialog says "reset" without a count of apps removed.

## Backlog

- The real-provider e2e (`e2e-supabase/mfa.spec.ts`, "TASK-064") is written and type-checked but was
  NOT run: port 3000 was held by another process. Run `npm run test:e2e:supabase` once it is free.
- `SUPABASE_SERVICE_ROLE_KEY` is not set on the Netlify site `leave-track-jaq2`; until the hosted
  project's key is set there the reset answers "isn't set up on this server" (CLI still works).
- The reset person's provider sessions are not revoked at the provider, only in the app
  (`sessions_valid_after`), as with the CLI.
- The control shows for every linked person (it does not ask the provider who has an app).
- No rate limit on the reset action (optional in the plan).
