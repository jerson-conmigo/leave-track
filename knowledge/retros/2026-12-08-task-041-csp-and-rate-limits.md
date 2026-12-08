# TASK-041 — nonce-based CSP and submit / decision rate limits

## Patterns worth keeping

- **A new limit breaks any test that seeds data through the limited path.** `filtering-pagination`
  created 25 requests as one person and hit the 10 per 10 minutes limit. The reset hook now has
  `?scope=limits` (limiter only), and seeding helpers call it every few requests.
- **A new test that creates a PGlite database must be registered** in
  `tests/db/pglite-lifecycle.test.ts` (PER_TEST / PER_FILE / SINGLE_IN_TEST), or that guard fails.
- **CSP:** set it in `proxy.ts` on the request AND the response; never also in `next.config.ts`
  (two CSP headers are both enforced). `'strict-dynamic'` would break same-origin script files.

## Backlog

- `style-src` still allows `'unsafe-inline'` (React/Radix inline style attributes). Tightening
  needs a decision on style nonces or moving inline styles to classes.
- The CSP is verified on the production build only (E2E), not under `next dev`.
- The full Playwright run (~20 min, 507 tests) shows occasional timing failures under load
  (`two-step-setting` 320, `soft-navigation` landscape, `loading-states /resolutions`); each
  passed when re-run alone.
- `Retry-After` is not sent with 429 responses.
