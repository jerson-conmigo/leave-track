# ADR-LeaveTrack-E014 — Two-Step Verification (TOTP) and Emailed Sign-in Codes

**Status:** Accepted (TASK-046, 2026-12-01) · **Stories:** US-14 · **BR-09** · Builds on ADR-E004
(real authentication), E012 (user administration)

## Context

US-14 asks for authenticator-app (TOTP) codes — mandatory for HR Admins, optional for everyone
else — and an optional sign-in with an emailed one-time code. Supabase Auth (ADR-E004) has both
built in: TOTP factors raise a session's *authenticator assurance level* from `aal1` (one factor:
password, emailed code, link) to `aal2`. Several paths mint the app session (`lt-session`): the
password sign-in, the password set from an invite / reset link, and the session re-issued after a
password change (TASK-044) — so a check at sign-in alone would leave gaps.

Verified on local Supabase before building (GoTrue, `@supabase/supabase-js` 2.119.2): once a user
has a verified factor, an `aal1` session is refused `updateUser` (password or email),
`mfa.unenroll` and a further `mfa.enroll` (`insufficient_aal`); `signInWithOtp` with
`shouldCreateUser: false` answers an unknown address with `otp_disabled`.

## Decision

- **Enforced in `getSession` on every request**, not only at sign-in. The adapter's
  `currentProviderState` makes the SAME single Auth-server check as before (`getUser` on the
  session's access token) and reads that token's `aal` claim plus the identity's verified
  factors. `lib/auth/mfa-policy.ts`: a code is required for the `hr_admin` role (read from the
  users ROW, so a promotion applies on the next request) or anyone with a verified factor; it is
  satisfied only at `aal2`. Nothing about MFA is stored in, or trusted from, `lt-session`.
- **Two-step sign-in:** after a first factor (password or emailed code), anyone who needs a code
  is redirected to `/login/mfa` **without** an app session. That step re-derives who is signing
  in from the live `aal1` provider session (by `auth_user_id`), verifies the code (any of their
  authenticator apps), counts wrong codes in the sign-in throttle, and only then calls
  `completeSignIn`. An HR Admin without an app sets one up there first (QR code from Supabase
  shown as an `<img>` data URI — CSP `img-src data:` — plus the key for manual entry).
- **Password set from a link:** a reset for someone with an authenticator app asks for a code
  from it before the password changes (the provider would refuse at `aal1`; a stolen reset link
  alone can't take the account over). An invited HR Admin goes to `/login/mfa` to set up.
- **Password change (TASK-044) keeps the session's level:** the current password is checked on a
  throwaway in-memory provider session (revoked at once); the new password is set on the
  person's own (`aal2`) session. Otherwise re-authenticating would downgrade it to `aal1` and
  sign an HR Admin out.
- **Profile:** add authenticator apps (optional for Employees and Managers), remove one (needs
  `aal2`; an HR Admin can't remove their last). Hidden in demo sign-in.
- **Emailed codes:** `signInWithOtp({ shouldCreateUser: false })` (no self-registration), the
  same answer for every address, every send and wrong code counted in the sign-in throttle; the
  code is verified with `verifyOtp({ type: "email" })` and the user found by `auth_user_id` only.
  The result is `aal1`, so HR Admins and anyone with an app still enter a TOTP code. The email
  template (`supabase/templates/magic_link.html`) shows the code, never a link; codes expire after
  10 minutes (`otp_expiry = 600`) and work once (provider-enforced).
- **Recovery:** Supabase's recovery codes exist in this SDK but are experimental and "not yet
  publicly available to projects", so recovery is (1) a second authenticator app and (2) an
  operator reset, `npm run user:mfa-reset -- <email>` — deleting another person's factors needs
  the service-role key, which stays out of the app (ADR-E004/E012), exactly like the invite. The
  reset also signs out every app session (`users.sessions_valid_after`).
- **Audit and alerts:** `mfa_enrolled`, `mfa_removed`, `mfa_reset` in the append-only
  `user_admin_events`, and an in-app `security.mfa_changed` notification in the same transaction.
- **Demo sign-in (mock adapter)** has no provider session, so no MFA and no emailed codes; the
  check is skipped only on that path (`NO_PROVIDER_SESSION`), which lib/env.ts refuses when
  deployed. The real flows are covered by `e2e-supabase/mfa.spec.ts` (TOTP computed from the
  set-up key with `node:crypto`, codes read from Mailpit).

## Amendment — HR's master switch (TASK-063, 2026-12-02)

Employees and Managers can add an authenticator app only while HR has turned on **Allow two-step
verification** (Settings → `two_step_available`, 0/1, off by default, audited like every HR
setting). It gates **new set-ups only**, checked in `lib/mfa/service.ts` when a set-up starts and
again when it finishes — never in `getSession`, so there is still no per-request settings read.
Anyone who already has an app keeps being asked for a code after HR turns the switch off: the
provider refuses password and email changes at `aal1` once a factor is verified, so ignoring the
factor would lock them out of password reset. Everyone can turn theirs off (Profile → "Turn off
two-step verification" removes every app; audited per app). Turning it off asks for a code from
one of the apps: it proves the person is there, and it tells the server which app THIS session
verified with — removing that one downgrades the session (probed on GoTrue), after which the
provider refuses to remove any other, so it is removed last. HR Admins are never affected by the
switch. An HR-side reset of a lost authenticator, without the operator CLI, is TASK-064 (ADR-E020).

The switch is a policy gate in the app, not a security boundary: a determined user holding their
own session and the public anon key could add a factor straight at the provider. That factor is
simply honoured (a code is then required, and they can remove it) — it never bypasses anything.

## Consequences

- Positive: AC1 holds whichever path created the session; no new dependency or table; one
  Auth-server round trip per request, as before.
- Negative: first-use risk — someone holding an HR Admin's password before the real owner signs in
  could set up the authenticator. Mitigated by the audit row and the in-app alert on every
  enrolment, and by the operator reset. Hosted projects must enable TOTP (Authentication →
  Multi-Factor) and the magic-link template like `supabase/config.toml`.
- Known limitation: confirming an email-change link (TASK-045) gives a new `aal1` provider
  session, so someone with an authenticator app signs in again afterwards.

## Addendum — email content (TASK-085)

The Supabase Auth emails (invite, recovery, sign-in code, email change, old-address notice) share
one LeaveTrack look: inline CSS only, no external resources, the plain link repeated under the
button. Placeholders and links are unchanged; the sign-in code email still carries only the code
(valid 10 minutes, `otp_expiry = 600`). A "password was changed" notice
(`[auth.email.notification.password_changed]`) is now on. `tests/auth/email-templates.test.ts` pins
the placeholders, links and the no-external-resources rule. `config.toml` configures the local
stack only: on the hosted project the same subjects and HTML are set in the dashboard
(Authentication → Emails).
