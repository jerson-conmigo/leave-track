import { mockDb } from "@/lib/data/mock/store";
import { countDays } from "@/lib/format";
import { canDecide } from "@/lib/leave-requests/approver";
import {
  ACCRUAL_DUE_BY_DAY,
  APPROVAL_NUDGE_AFTER_DAYS,
  nudgeClock,
  type NudgeStore,
  RESOLUTION_NUDGE_WITHIN_HOURS,
} from "@/lib/notifications/nudges";
import {
  accrualMissedKey,
  type Notification,
  type OutboxEntry,
  requestReminderKey,
  resolutionReminderKey,
} from "@/lib/notifications/types";

const DAY_MS = 86_400_000;
/** Same text as the SQL to_char(... 'YYYY-MM-DD"T"HH24:MI:SS"Z"') — whole seconds. */
const isoSeconds = (iso: string) => new Date(iso).toISOString().replace(/\.\d{3}Z$/, "Z");

/**
 * TASK-037 — NudgeStore over the in-memory mock DB, mirroring nudges-postgres.ts (parity-tested).
 * Every write is computed first and applied in ONE synchronous step, so a run is all-or-nothing;
 * a key already in mockDb.notificationDedupeKeys is skipped, like ON CONFLICT DO NOTHING.
 */
export const memoryNudgeStore: NudgeStore = {
  async runNudges({ now, day, period }) {
    const at = now.toISOString();
    const taken = new Set(mockDb.notificationDedupeKeys);
    const pending: { notification: Notification; key: string; resolutionId?: string }[] = [];
    const add = (notification: Notification, key: string, resolutionId?: string) => {
      if (taken.has(key)) return;
      taken.add(key);
      pending.push({ notification, key, resolutionId });
    };

    // 1. Requests pending more than 3 days → whoever may decide them NOW (canDecide).
    const cutoff = now.getTime() - APPROVAL_NUDGE_AFTER_DAYS * DAY_MS;
    for (const r of mockDb.leaveRequests) {
      if (r.status !== "pending" || r.isDeleted || Date.parse(r.createdAt) >= cutoff) continue;
      const requester = mockDb.users.find((u) => u.id === r.userId)!;
      const type = mockDb.leaveTypes.find((t) => t.id === r.leaveTypeId)!;
      for (const a of mockDb.users.filter((u) => canDecide(mockDb.users, u.id, r.userId))) {
        add(
          {
            id: crypto.randomUUID(),
            recipientId: a.id,
            type: "request.reminder",
            payload: {
              requestId: r.id,
              requesterId: requester.id,
              requesterName: requester.name,
              leaveType: type.name,
              startDate: r.startDate,
              endDate: r.endDate,
              days: countDays(r.startDate, r.endDate),
              pendingDays: Math.floor((now.getTime() - Date.parse(r.createdAt)) / DAY_MS),
            },
            readAt: null,
            createdAt: at,
          },
          requestReminderKey(r.id, a.id, day),
        );
      }
    }
    const approvalReminders = pending.length;

    // 2. Proposals whose deadline is at most 24 hours away → the employee, once per resolution.
    const horizon = now.getTime() + RESOLUTION_NUDGE_WITHIN_HOURS * 3_600_000;
    for (const r of mockDb.balanceResolutions) {
      const deadline = Date.parse(r.respondBy);
      if (r.status !== "proposed" || deadline <= now.getTime() || deadline > horizon) continue;
      add(
        {
          id: crypto.randomUUID(),
          recipientId: r.userId,
          type: "resolution.reminder",
          payload: {
            resolutionId: r.id,
            leaveType: mockDb.leaveTypes.find((t) => t.id === r.leaveTypeId)!.name,
            deficit: r.deficitAtProposal,
            respondBy: isoSeconds(r.respondBy),
          },
          readAt: null,
          createdAt: at,
        },
        resolutionReminderKey(r.id),
        r.id,
      );
    }
    const resolutionReminders = pending.length - approvalReminders;

    // 3. From the 2nd (UTC), a month with no accrual run → every HR Admin, once per month.
    if (
      nudgeClock(now).dayOfMonth >= ACCRUAL_DUE_BY_DAY &&
      !mockDb.accrualRuns.some((r) => r.period === period)
    ) {
      const lastPeriod = mockDb.accrualRuns.reduce<string | null>(
        (max, r) => (max === null || r.period > max ? r.period : max),
        null,
      );
      for (const h of mockDb.users.filter((u) => u.role === "hr_admin")) {
        add(
          {
            id: crypto.randomUUID(),
            recipientId: h.id,
            type: "accrual.missed",
            payload: { period, lastPeriod },
            readAt: null,
            createdAt: at,
          },
          accrualMissedKey(period, h.id),
        );
      }
    }
    const accrualAlerts = pending.length - approvalReminders - resolutionReminders;

    // Apply everything at once (no await between here and the return).
    for (const { notification, key, resolutionId } of pending) {
      const outbox: OutboxEntry = {
        id: crypto.randomUUID(),
        notificationId: notification.id,
        recipientId: notification.recipientId,
        channel: "email",
        idempotencyKey: key,
        payload: notification.payload,
        status: "pending",
        attempts: 0,
        nextAttemptAt: at,
        sentAt: null,
        createdAt: at,
      };
      mockDb.notifications.push(notification);
      mockDb.notificationOutbox.push(outbox);
      mockDb.notificationDedupeKeys.push(key);
      if (resolutionId) {
        mockDb.balanceResolutionEvents.push({
          id: crypto.randomUUID(),
          resolutionId,
          action: "reminder_sent",
          actorId: null,
          balanceBefore: null,
          balanceAfter: null,
          details: {
            notificationId: notification.id,
            respondBy: (notification.payload as { respondBy: string }).respondBy,
          },
          occurredAt: at,
        });
      }
    }
    return { approvalReminders, resolutionReminders, accrualAlerts };
  },
};
