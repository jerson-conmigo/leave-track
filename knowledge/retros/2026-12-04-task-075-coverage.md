# Retro — TASK-075 CI coverage threshold (Done; signed off 2026-12-04)

Added behaviour tests for the holiday, policy and user server actions (Product Owner option B).
Thresholds, exclusions and production code unchanged. Each role check, and the users session check,
was removed in turn and the tests failed, then restored.

A refusal test must use an actor that ONLY the guard under test refuses: an employee changing their
own policy is also refused by the "your own policy" rule, which hid the role check.

## Follow-ups (server actions still without tests)

- `app/(app)/profile/actions.ts`
- `app/(app)/work-requests/actions.ts`
- `app/(public)/login/mfa/actions.ts`
- `app/(app)/resolutions/actions.ts`
- `app/(app)/settings/actions.ts`
- `app/(app)/notifications/actions.ts`
- `app/(app)/requests/actions.ts`
- partly covered: `app/(public)/login/actions.ts`, `app/(public)/auth/set-password/actions.ts`

These actions tests use the in-memory store; database-level guards are covered by the store tests.

## Independent review: sent back, then fixed

- A hardcoded holiday date would have failed CI from 2027-06-14: dates are now relative to today.
- Records were only counted: tests now assert WHO is recorded, and the identity notifications.
- Remove / withdraw refusals now target records that only the role check protects.
- Follow-up review: PASS. Minor gaps kept as follow-ups: a successful role change and the override
  notification type are not asserted at action level; the actor's NAME inside notifications is
  asserted nowhere; email-change approval and one deactivation case are not exercised.
- TASK-078 (unreliable name-override browser test): reviewed PASS, signed off 2026-12-04.
- Order-dependent unit tests: TASK-079.
