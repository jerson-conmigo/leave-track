import { mockDb } from "@/lib/data/mock/store";
import { canDecide } from "@/lib/leave-requests/approver";
import {
  cancelledKey,
  decidedKey,
  submittedKey,
  type Notification,
  type OutboxEntry,
} from "@/lib/notifications/types";

/**
 * Notification writers over the in-memory mock DB — the same rows as lib/notifications/postgres.ts
 * (parity-tested). Called from inside the memory stores' synchronous sections, so they land with
 * the business change or not at all. Duplicate idempotency keys are refused like the database
 * does (23505 + notification_outbox_idempotency_key_key).
 */
function append(notification: Notification, key: string): void {
  if (mockDb.notificationOutbox.some((o) => o.idempotencyKey === key)) {
    throw Object.assign(new Error("notification_outbox_idempotency_key_key violated"), {
      code: "23505",
      constraint: "notification_outbox_idempotency_key_key",
    });
  }
  const outbox: OutboxEntry = {
    id: crypto.randomUUID(),
    notificationId: notification.id,
    recipientId: notification.recipientId,
    channel: "email",
    idempotencyKey: key,
    payload: notification.payload,
    status: "pending",
    attempts: 0,
    nextAttemptAt: notification.createdAt,
    sentAt: null,
    createdAt: notification.createdAt,
  };
  mockDb.notifications.push(notification);
  mockDb.notificationOutbox.push(outbox);
}

/** Every user who may decide it (approver.ts canDecide = SQL can_decide). */
export function writeRequestSubmittedMemory(requestId: string, now: string): number {
  const r = mockDb.leaveRequests.find((x) => x.id === requestId)!;
  const requester = mockDb.users.find((u) => u.id === r.userId)!;
  const type = mockDb.leaveTypes.find((t) => t.id === r.leaveTypeId)!;
  const recipients = mockDb.users.filter((a) => canDecide(mockDb.users, a.id, r.userId));
  for (const a of recipients) {
    append(
      {
        id: crypto.randomUUID(),
        recipientId: a.id,
        type: "request.submitted",
        payload: {
          requestId: r.id,
          requesterId: requester.id,
          requesterName: requester.name,
          leaveType: type.name,
          startDate: r.startDate,
          endDate: r.endDate,
          days: r.days,
        },
        readAt: null,
        createdAt: now,
      },
      submittedKey(r.id, a.id),
    );
  }
  return recipients.length;
}

/** The requester. */
export function writeRequestDecidedMemory(requestId: string, now: string): number {
  const r = mockDb.leaveRequests.find((x) => x.id === requestId)!;
  if (r.status !== "approved" && r.status !== "rejected") return 0;
  const type = mockDb.leaveTypes.find((t) => t.id === r.leaveTypeId)!;
  const decider = mockDb.users.find((u) => u.id === r.decidedBy)!;
  append(
    {
      id: crypto.randomUUID(),
      recipientId: r.userId,
      type: "request.decided",
      payload: {
        requestId: r.id,
        decision: r.status,
        leaveType: type.name,
        startDate: r.startDate,
        endDate: r.endDate,
        days: r.days,
        decidedByName: decider.name,
        reason: r.decisionReason,
      },
      readAt: null,
      createdAt: now,
    },
    decidedKey(r.id),
  );
  return 1;
}

/** TASK-028 — every user who may decide the requester's leave (approver.ts = SQL can_decide). */
export function writeRequestCancelledMemory(
  requestId: string,
  wasApproved: boolean,
  now: string,
): number {
  const r = mockDb.leaveRequests.find((x) => x.id === requestId)!;
  const requester = mockDb.users.find((u) => u.id === r.userId)!;
  const type = mockDb.leaveTypes.find((t) => t.id === r.leaveTypeId)!;
  const recipients = mockDb.users.filter((a) => canDecide(mockDb.users, a.id, r.userId));
  for (const a of recipients) {
    append(
      {
        id: crypto.randomUUID(),
        recipientId: a.id,
        type: "request.cancelled",
        payload: {
          requestId: r.id,
          requesterId: requester.id,
          requesterName: requester.name,
          leaveType: type.name,
          startDate: r.startDate,
          endDate: r.endDate,
          days: r.days,
          wasApproved,
        },
        readAt: null,
        createdAt: now,
      },
      cancelledKey(r.id, a.id),
    );
  }
  return recipients.length;
}

/** TASK-032 — "HR proposed a resolution" → the employee (mirrors the SQL writer). */
export function writeResolutionProposedMemory(resolutionId: string, now: string): number {
  const r = mockDb.balanceResolutions.find((x) => x.id === resolutionId)!;
  const type = mockDb.leaveTypes.find((t) => t.id === r.leaveTypeId)!;
  append(
    {
      id: crypto.randomUUID(),
      recipientId: r.userId,
      type: "resolution.proposed",
      payload: {
        resolutionId: r.id,
        leaveType: type.name,
        deficit: r.deficitAtProposal,
        unpaidDays: r.unpaidDaysProposed,
        recoveryDays: r.recoveryDaysProposed,
        monthlyDeduction:
          r.recoveryDaysProposed > 0 && r.recoveryMonths
            ? Math.round((r.recoveryDaysProposed / r.recoveryMonths) * 100) / 100
            : null,
        recoveryStartPeriod: r.recoveryStartPeriod,
        recoveryMonths: r.recoveryMonths,
        respondBy: r.respondBy,
      },
      readAt: null,
      createdAt: now,
    },
    `resolution.proposed:${r.id}`,
  );
  return 1;
}

/** TASK-033 — mirrors writeResolutionResponse (accepted/declined → other HR Admins; finalized → the employee). */
export function writeResolutionResponseMemory(
  resolutionId: string,
  type:
    "resolution.accepted" | "resolution.declined" | "resolution.finalized" | "resolution.expired",
  now: string,
): number {
  const r = mockDb.balanceResolutions.find((x) => x.id === resolutionId)!;
  const employee = mockDb.users.find((u) => u.id === r.userId)!;
  const leaveType = mockDb.leaveTypes.find((t) => t.id === r.leaveTypeId)!.name;
  const hr = mockDb.users.filter((u) => u.role === "hr_admin" && u.id !== r.userId);
  const recipients =
    type === "resolution.finalized"
      ? [employee]
      : type === "resolution.expired"
        ? [...hr, employee].sort((a, b) => a.id.localeCompare(b.id))
        : hr;
  for (const rcpt of recipients) {
    const base = { id: crypto.randomUUID(), recipientId: rcpt.id, readAt: null, createdAt: now };
    const key = `${type}:${r.id}:${rcpt.id}`;
    if (type === "resolution.accepted") {
      append(
        {
          ...base,
          type,
          payload: {
            resolutionId: r.id,
            employeeName: employee.name,
            leaveType,
            unpaidApplied: r.unpaidDaysApplied ?? 0,
            recoveryApplied: r.recoveryDaysApplied ?? 0,
          },
        },
        key,
      );
    } else if (type === "resolution.expired") {
      append(
        {
          ...base,
          type,
          payload: {
            resolutionId: r.id,
            employeeId: r.userId,
            employeeName: employee.name,
            leaveType,
            unpaidApplied: r.unpaidDaysApplied ?? 0,
          },
        },
        key,
      );
    } else if (type === "resolution.declined") {
      append(
        {
          ...base,
          type,
          payload: {
            resolutionId: r.id,
            employeeName: employee.name,
            leaveType,
            reason: r.responseReason ?? "",
            proposalNumber: r.proposalNumber,
          },
        },
        key,
      );
    } else {
      append(
        {
          ...base,
          type,
          payload: {
            resolutionId: r.id,
            leaveType,
            unpaidApplied: r.unpaidDaysApplied ?? 0,
            recoveryApplied: r.recoveryDaysApplied ?? 0,
            reason: r.finalReason ?? "",
          },
        },
        key,
      );
    }
  }
  return recipients.length;
}

/** TASK-038 Phase B — mirrors writeWorkRequestSubmitted (canDecide = SQL can_decide). */
export function writeWorkRequestSubmittedMemory(id: string, now: string): number {
  const w = mockDb.workRequests.find((x) => x.id === id)!;
  const requester = mockDb.users.find((u) => u.id === w.userId)!;
  const recipients = mockDb.users.filter((a) => canDecide(mockDb.users, a.id, w.userId));
  for (const a of recipients) {
    append(
      {
        id: crypto.randomUUID(),
        recipientId: a.id,
        type: "work_request.submitted",
        payload: {
          workRequestId: w.id,
          requesterId: requester.id,
          requesterName: requester.name,
          workDate: w.workDate,
          classification: w.classification,
          hours: w.hours,
          compensation: w.compensation,
        },
        readAt: null,
        createdAt: now,
      },
      `work_request.submitted:${w.id}:${a.id}`,
    );
  }
  return recipients.length;
}

/** TASK-038 Phase B — mirrors writeWorkRequestDecided. */
export function writeWorkRequestDecidedMemory(id: string, now: string): number {
  const w = mockDb.workRequests.find((x) => x.id === id)!;
  if (w.status !== "approved" && w.status !== "rejected") return 0;
  append(
    {
      id: crypto.randomUUID(),
      recipientId: w.userId,
      type: "work_request.decided",
      payload: {
        workRequestId: w.id,
        workDate: w.workDate,
        decision: w.status,
        compensation: w.compensation,
        ctoDays: w.ctoDays,
        decidedByName: mockDb.users.find((u) => u.id === w.decidedBy)!.name,
        reason: w.decisionReason,
      },
      readAt: null,
      createdAt: now,
    },
    `work_request.decided:${w.id}`,
  );
  return 1;
}

/** TASK-060 — mirrors writeConflictException. */
export function writeConflictExceptionMemory(id: string, now: string): number {
  const e = mockDb.workConflictExceptions.find((x) => x.id === id)!;
  const employee = mockDb.users.find((u) => u.id === e.userId)!;
  const recordedBy = mockDb.users.find((u) => u.id === e.createdBy)!;
  const recipients = [employee.id];
  if (employee.managerId && employee.managerId !== e.createdBy) recipients.push(employee.managerId);
  for (const recipientId of recipients) {
    append(
      {
        id: crypto.randomUUID(),
        recipientId,
        type: "work_request.conflict_exception",
        payload: {
          exceptionId: e.id,
          employeeId: employee.id,
          employeeName: employee.name,
          workDate: e.workDate,
          disposition: e.disposition,
          reason: e.reason,
          recordedByName: recordedBy.name,
        },
        readAt: null,
        createdAt: now,
      },
      `work_request.conflict_exception:${e.id}:${recipientId}`,
    );
  }
  return recipients.length;
}

/** TASK-045 — mirrors writeNotificationTo. */
export function writeNotificationToMemory(
  recipientIds: readonly string[],
  type:
    | "identity_change.requested"
    | "identity_change.decided"
    | "identity_change.applied"
    | "security.mfa_changed",
  payload: Record<string, unknown>,
  keyBase: string,
  now: string,
): number {
  for (const recipientId of recipientIds) {
    append(
      {
        id: crypto.randomUUID(),
        recipientId,
        type,
        payload,
        readAt: null,
        createdAt: now,
      } as Notification,
      `${keyBase}:${recipientId}`,
    );
  }
  return recipientIds.length;
}
