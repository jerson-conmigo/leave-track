import { AppError } from "@/lib/api/errors";
import type { Session } from "@/lib/auth/session";
import { logger } from "@/lib/logger";
import type { WorkRequestDeps } from "@/lib/work-requests/service";
import type { OpenConflict, WorkConflictException } from "@/lib/work-requests/types";
import { RecordConflictExceptionSchema } from "@/lib/work-requests/validation";

/**
 * TASK-060 (PRD R-12) — HR's handling of leave ↔ work-request conflicts, managed from the HR
 * section of /work-requests. Records are append-only and NEVER change or cancel a request:
 *  - exception (new conflict): keep_both — the employee may then submit despite the conflict;
 *  - disposition (existing conflict, both records named): keep_both or follow_up (resolved
 *    outside the app). A reason is always required; the employee and their manager are notified.
 */
export async function recordConflictException(
  session: Pick<Session, "userId" | "role">,
  rawInput: unknown,
  { store }: WorkRequestDeps,
): Promise<{ exception: WorkConflictException }> {
  if (session.role !== "hr_admin") {
    throw new AppError("FORBIDDEN", "Only HR Admins can record leave / work-request exceptions.");
  }
  const parsed = RecordConflictExceptionSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppError("VALIDATION_ERROR", parsed.error.issues[0]?.message ?? "Invalid exception.");
  }
  const input = parsed.data;
  if (input.userId === session.userId) {
    throw new AppError("FORBIDDEN", "You can't record an exception for your own leave or work.");
  }
  const existing = Boolean(input.leaveRequestId && input.workRequestId);
  if (!existing && input.disposition !== "keep_both") {
    throw new AppError(
      "VALIDATION_ERROR",
      "A new conflict can only be resolved by keeping both records.",
    );
  }
  const exception = await store.recordConflictException({
    userId: input.userId,
    workDate: input.workDate,
    disposition: input.disposition,
    origin: existing ? "existing_conflict" : "new_conflict",
    reason: input.reason,
    leaveRequestId: input.leaveRequestId ?? null,
    workRequestId: input.workRequestId ?? null,
    createdBy: session.userId,
  });
  logger.info(
    {
      event: "work_request.conflict_exception",
      id: exception.id,
      userId: exception.userId,
      disposition: exception.disposition,
      origin: exception.origin,
    },
    "leave / work-request conflict exception recorded",
  );
  return { exception };
}

/** HR's review queue: existing conflicts with no exception or disposition yet. */
export async function listOpenConflicts(
  session: Pick<Session, "role">,
  { store }: WorkRequestDeps,
): Promise<OpenConflict[]> {
  if (session.role !== "hr_admin") {
    throw new AppError("FORBIDDEN", "Only HR Admins can review leave / work-request conflicts.");
  }
  return store.listOpenConflicts();
}
