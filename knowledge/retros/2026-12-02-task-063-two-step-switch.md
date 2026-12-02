# Retro — TASK-063 HR switch for two-step verification (2026-12-02)

**Built:** HR's "Allow two-step verification" switch (Settings, `two_step_available` 0/1, off by
default, audited). While on, Employees and Managers can turn two-step verification on or off for
themselves on Profile; while off they can't set it up. It gates NEW set-ups only (checked in
`lib/mfa/service.ts`, never per request in `getSession`); people who already have an app keep the
code prompt and can turn it off. HR Admins always use it. Changed from "require for everyone"
(2026-12-02, at the Product Owner's request); the HR-side authenticator reset is TASK-064.

**Went well:** testing "turn off" on the real provider found, before anyone used it with two apps,
that removing the app a session verified with downgrades the session and blocks removing the other
(see `knowledge/patterns/supabase-mfa-assurance.md`). The fix — ask for a code, remove that app last
— is also a security improvement. A same-millisecond collision of notification idempotency keys was
found by a unit test (two removals in one tick) and fixed with a random key part.

**Process note:** the local Supabase already had the switch on (set by hand on the dev server), so
the real-Supabase tests now set their own starting state, and the suite's cleanup leaves the local
setting at its default (off).

## Backlog

- The switch is a policy gate in the app, not a security boundary: a user with their own session and
  the public anon key could add a factor at the provider directly. It is honoured (a code is then
  required) and removable; nothing is bypassed (ADR-E014).
- Turning off needs a code but there is no app-level throttle on those attempts (the provider's own
  MFA rate limits apply); the same holds for the set-up confirmation on Profile.
- A single "Remove" of the app a session verified with signs the person out at their next request
  (they keep the other app). Fine, but could say so in the dialog.
- HR cannot reset someone's lost authenticator from the app — only `npm run user:mfa-reset`
  (TASK-064).
- When HR turns the switch off, people who enrolled are not told; their Profile explains it the next
  time they open it.
