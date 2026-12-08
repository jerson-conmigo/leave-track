import "server-only";
import { getSessionSecret } from "@/lib/auth/session-secret";
import { getSql } from "@/lib/db/postgres";
import type { DecideDeps } from "@/lib/leave-requests/decide";
import type { CancelDeps } from "@/lib/leave-requests/cancel";
import {
  memoryCancelStore,
  memoryDecideStore,
  memorySubmitStore,
} from "@/lib/leave-requests/memory-store";
import { logNotifier } from "@/lib/leave-requests/notifier";
import {
  createPostgresCancelStore,
  createPostgresDecideStore,
  createPostgresSubmitStore,
} from "@/lib/leave-requests/postgres-store";
import type { SubmitDeps } from "@/lib/leave-requests/submit";
import { logger } from "@/lib/logger";
import { createActionLimiter, type ActionLimiter } from "@/lib/rate-limit/action-limits";
import { getRateLimitStore } from "@/lib/rate-limit";

export { decideLeaveRequest } from "@/lib/leave-requests/decide";
export { submitLeaveRequest } from "@/lib/leave-requests/submit";

let announced = false;

/** TASK-041: the shared store (Postgres when deployed), so limits hold across instances. */
function limiter(): ActionLimiter {
  return createActionLimiter(getRateLimitStore(), getSessionSecret());
}

/**
 * Wire the submit service: Postgres when DATABASE_URL is set, otherwise the
 * in-memory store (local dev). NOTE backlog B13: list reads are still mock until
 * TASK-012/013/015, so with DATABASE_URL set, new rows won't appear in lists yet.
 */
export function getSubmitDeps(): SubmitDeps {
  const sql = getSql();
  if (!announced) {
    logger.info({ store: sql ? "postgres" : "memory" }, "leave request store selected");
    announced = true;
  }
  return {
    store: sql ? createPostgresSubmitStore(sql) : memorySubmitStore,
    notifier: logNotifier,
    limiter: limiter(),
  };
}

/** Wire the decide service — same switch as submit and the repository. */
export function getDecideDeps(): DecideDeps {
  const sql = getSql();
  return {
    store: sql ? createPostgresDecideStore(sql) : memoryDecideStore,
    notifier: logNotifier,
    limiter: limiter(),
  };
}

/** TASK-028: Postgres whenever DATABASE_URL is set (always, when deployed); memory otherwise. */
export function getCancelDeps(): CancelDeps {
  const sql = getSql();
  return { store: sql ? createPostgresCancelStore(sql) : memoryCancelStore };
}
export { cancelLeaveRequest } from "@/lib/leave-requests/cancel";
