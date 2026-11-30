/**
 * TASK-037: the CRON_SECRET the e2e server starts with, so specs can call the scheduled jobs
 * with a real Bearer token. Test-only — never a deployed value (deployments set their own).
 */
export const E2E_CRON_SECRET = process.env.CRON_SECRET || "e2e-only-cron-secret-not-for-deployment";
