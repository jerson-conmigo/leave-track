# Supabase MFA: assurance levels and the app session (learned in TASK-046)

## Enforce aal2 where the session is READ, not where it is minted

Several paths mint `lt-session` (password sign-in, password set from an invite/reset link, the
re-issue after a password change). A check only at sign-in leaves the others open. `getSession()`
re-reads the provider state on every request (`currentProviderState`: ONE `getUser(accessToken)`
call, then that token's `aal` claim) and refuses when `lib/auth/mfa-policy.ts` says a code is
required and the level isn't `aal2`. Never store "MFA passed" in our own token.

## GoTrue refuses account changes at aal1 once a factor is verified

Probed on local Supabase (supabase-js 2.119.2): with a verified TOTP factor, an `aal1` session gets
`insufficient_aal` for `updateUser({ password })`, `updateUser({ email })`, `mfa.unenroll` and a
second `mfa.enroll`. Consequences:

- **Re-authentication downgrades a session.** `signInWithPassword` on the person's own cookies
  replaces their `aal2` session with an `aal1` one → signed out. Check a password on a throwaway
  in-memory client (`memoryCookies()` in the adapter), then act on the person's own session.
- **Recovery links give aal1.** A password reset for someone with an app needs a TOTP code first.

## Emailed codes

`signInWithOtp({ shouldCreateUser: false })` answers an unknown address with `otp_disabled` —
swallow it (no enumeration). The magic-link template must print `{{ .Token }}` or people get a
link. Expiry is `otp_expiry`, measured from `auth.users.recovery_sent_at` for existing users.

## Testing against a real stack

- TOTP codes: RFC 6238 from the set-up key with `node:crypto` (`e2e-supabase/totp.ts`).
- Append-only audit tables + `ON DELETE RESTRICT` mean test users can't be deleted plainly; the
  harness purges test identities' rows with `set local session_replication_role = replica`
  (local stack only, ids re-checked with `isTestEmail`).
