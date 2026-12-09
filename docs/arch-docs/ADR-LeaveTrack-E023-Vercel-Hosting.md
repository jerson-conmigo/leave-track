# ADR-LeaveTrack-E023 — Hosting on Vercel, migrations before deploy

**Status:** Implemented (TASK-087). Builds on TASK-019 (fail-closed configuration) and TASK-017/037 (cron jobs).

## Decision

- **One pipeline on `main`:** lint and types → `supabase db push --remote` →
  `vercel deploy --prod`, all in `.github/workflows/ci.yml`. Each later job needs the earlier ones. The unit tests, build, audit and e2e were taken off
  this path (they were slow and a failure blocked every deploy); they are out of the pipeline for now and run by hand
  (`npm test`, `npm run test:e2e`). Actions are on `checkout@v5` / `setup-node@v5` (Node 24).
- **Vercel's own git deploy is disabled** (`vercel.json` `git.deploymentEnabled: false`). Otherwise
  Vercel would deploy on every push, in parallel with, and possibly before, the migration. This
  also means no preview deployments (a preview would need a database of its own, TASK-019).
- **Expand, then contract.** Migrations run before the new code, so a migration must leave the
  previous release working. A change that removes something ships in two releases.
- **Never cancelled mid-flight.** Pull requests cancel their own stale runs; runs on `main` queue,
  so a newer push cannot stop a migration or deploy half way.
- **Secrets stay out of the repo:** runtime values live in Vercel (Production only), pipeline
  values in GitHub secrets. Both migration and deploy jobs skip, with a notice, when their secrets
  are missing, so the pipeline stays green on a fresh fork.
- **Crons** are Vercel Cron (`vercel.json`): accrual 02:00 UTC, notifications 04:00 UTC, once a day
  (the free plan's limit), production deployments only. The GitHub scheduled-jobs workflow and
  `netlify.toml` are removed.
- **Database access:** the app uses the transaction pooler (port 6543) with `DATABASE_POOL_MAX=1`,
  since each serverless instance opens its own pool. The direct connection is for migrations only.

## Consequences

- A failed migration stops the deploy; the live site keeps running the previous release.
- A failed deploy after a successful migration leaves the new schema with the old code, which is
  why migrations must be backward compatible.
- Supabase Auth's `site_url` must equal the production domain, or emailed links point elsewhere.
