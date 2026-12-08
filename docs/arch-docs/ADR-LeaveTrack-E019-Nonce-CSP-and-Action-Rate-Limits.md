# ADR-LeaveTrack-E019 — Nonce-based CSP and Rate Limits for Submit and Decisions

**Status:** Implemented (TASK-041, backlog B10 and B17). Extends the sign-in throttling of TASK-025 (D16).

## Decision: nonce-based Content-Security-Policy

- `proxy.ts` creates a fresh nonce per request and sets the policy on **every** response (pages,
  redirects, API errors) and on the **request**, so Next puts the nonce on its own bootstrap
  scripts while rendering. `lib/security/csp.ts` builds the policy (pure, unit-tested).
- `script-src 'self' 'nonce-…'`; development adds `'unsafe-eval'` (React's debugging) and
  websockets. No `'unsafe-inline'` for scripts.
- **No `'strict-dynamic'`.** It makes browsers ignore `'self'`, which would block the script files
  we serve ourselves (the `/api-docs` Swagger UI). `'self'` plus the nonce is enough.
- **`style-src` keeps `'unsafe-inline'`.** React, Radix and the charts write inline `style`
  attributes, which a nonce cannot cover. Only scripts are in scope; a later task can tighten styles.
- The static CSP header was **removed** from `next.config.ts`: two CSP headers are both enforced,
  so the old one would have kept allowing inline scripts.
- Cost: nonces need dynamic rendering. The root layout already reads cookies, so nothing that was
  static becomes dynamic. Partial prerendering must stay off.

## Decision: limits on submit and decisions

- One call to `submitLeaveRequest` / `decideLeaveRequest` is one hit, whatever its outcome, counted
  per signed-in person: **10 submissions and 60 decisions per 10 minutes**
  (`lib/rate-limit/action-limits.ts`). Over the limit: `429 RATE_LIMITED` in the error envelope
  (API routes) or the same code in the action result (forms).
- The limiter is called at the top of the service, so the API routes and the server actions share
  it. It is injected through `deps.limiter` (`getSubmitDeps` / `getDecideDeps` wire it); tests
  that omit it are unlimited.
- Counters use the existing `rate_limits` table and store port: Postgres when `DATABASE_URL` is set
  (limits hold across instances, D16), in-process memory otherwise. Keys are HMACs, never the raw
  user id. A store failure **fails closed** with a generic 500.
- The E2E reset hook also clears the memory limiter, so limits never leak between tests.
