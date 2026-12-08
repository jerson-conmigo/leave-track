import { vi } from "vitest";
import type { HolidayHistory } from "@/lib/calendar/charged-dates";
import { LEAVE_TYPE_IDS, USER_IDS } from "@/lib/data/mock/fixtures";
import { mockDb } from "@/lib/data/mock/store";
import type { SqlClient } from "@/lib/db/sql";
import { memoryCalendarStore } from "@/lib/leave-calendar/memory-store";
import { createPostgresCalendarStore } from "@/lib/leave-calendar/postgres-store";
import type { CalendarStore } from "@/lib/leave-calendar/store";
import { cancelLeaveRequest } from "@/lib/leave-requests/cancel";
import { decideLeaveRequest } from "@/lib/leave-requests/decide";
import {
  memoryCancelStore,
  memoryDecideStore,
  memorySubmitStore,
} from "@/lib/leave-requests/memory-store";
import type { Notifier } from "@/lib/leave-requests/notifier";
import {
  createPostgresCancelStore,
  createPostgresDecideStore,
  createPostgresSubmitStore,
} from "@/lib/leave-requests/postgres-store";
import type { CancelStore, DecideStore, SubmitStore } from "@/lib/leave-requests/store";
import { submitLeaveRequest } from "@/lib/leave-requests/submit";
import { addDays, mondayIndex, monthEnd } from "@/lib/leave-calendar/dates";

/**
 * TASK-049 test support: one scenario toolkit over BOTH stores (real Postgres via PGlite, and the
 * in-memory mock). Leave is created through the real submit → decide → cancel paths, so the ledger,
 * the stored `days`, `day_count_rule` and `created_at` (what the charged-date rule reads) are real.
 */
export const { carla, ben, maya, ana, jordan, priya, sam, lena, diego } = USER_IDS;
export const { Vacation, Sick } = LEAVE_TYPE_IDS;
export const ROLE = {
  [carla]: "hr_admin",
  [ben]: "manager",
  [maya]: "manager",
  [ana]: "employee",
  [jordan]: "employee",
  [priya]: "employee",
  [sam]: "employee",
  [lena]: "employee",
  [diego]: "employee",
} as const;
export const SECRET_REASON = "SECRET-REASON-do-not-show";
export const SECRET_DECISION = "SECRET-DECISION-do-not-show";

const notifier: Notifier = {
  leaveRequestSubmitted: vi.fn().mockResolvedValue(undefined),
  leaveRequestDecided: vi.fn().mockResolvedValue(undefined),
};

export type Backend = {
  calendar: CalendarStore;
  submit: SubmitStore;
  decide: DecideStore;
  cancel: CancelStore;
  addHoliday(date: string, name?: string): Promise<void>;
  softDelete(requestId: string): Promise<void>;
  /** A pre-TASK-038 request: calendar day-count rule, every date in the range counted. */
  legacy(input: { userId: string; typeId: string; start: string; end: string }): Promise<string>;
  history(): Promise<HolidayHistory[]>;
  /** When the request was created (what the charged-date rule compares holidays against). */
  createdAt(requestId: string): Promise<string>;
  setActive(userId: string, active: boolean): Promise<void>;
};

const pause = () => new Promise((r) => setTimeout(r, 15)); // later holidays get a strictly later created_at

export function postgresBackend(sql: SqlClient): Backend {
  return {
    calendar: createPostgresCalendarStore(sql),
    submit: createPostgresSubmitStore(sql),
    decide: createPostgresDecideStore(sql),
    cancel: createPostgresCancelStore(sql),
    async addHoliday(date, name = "Late holiday") {
      await pause();
      await sql.query(
        `insert into holidays (holiday_date, name, kind) values ($1::date, $2, 'company')`,
        [date, name],
      );
    },
    async softDelete(id) {
      await sql.query(`update leave_requests set is_deleted = true where id = $1`, [id]);
    },
    async legacy({ userId, typeId, start, end }) {
      const days = Math.round((Date.parse(end) - Date.parse(start)) / 86_400_000) + 1;
      const [row] = await sql.query<{ id: string }>(
        `insert into leave_requests (user_id, leave_type_id, start_date, end_date, reason, days, day_count_rule)
         values ($1, $2, $3::date, $4::date, 'legacy', $5, 'calendar') returning id`,
        [userId, typeId, start, end, days],
      );
      return row!.id;
    },
    async createdAt(id) {
      const [row] = await sql.query<{ created_at: unknown }>(
        `select created_at from leave_requests where id = $1`,
        [id],
      );
      return new Date(row!.created_at as string | Date).toISOString();
    },
    async history() {
      const rows = await sql.query<{ date: string; created_at: unknown; removed_at: unknown }>(
        `select holiday_date::text as date, created_at, removed_at from holidays`,
      );
      return rows.map((r) => ({
        date: r.date,
        createdAt: new Date(r.created_at as string | Date).toISOString(),
        removedAt: r.removed_at ? new Date(r.removed_at as string | Date).toISOString() : null,
      }));
    },
    async setActive(userId, active) {
      await sql.query(`update users set is_active = $2 where id = $1`, [userId, active]);
    },
  };
}

export function memoryBackend(): Backend {
  return {
    calendar: memoryCalendarStore,
    submit: memorySubmitStore,
    decide: memoryDecideStore,
    cancel: memoryCancelStore,
    async addHoliday(date, name = "Late holiday") {
      await pause();
      mockDb.holidays.push({
        id: crypto.randomUUID(),
        date,
        name,
        kind: "company",
        createdBy: null,
        createdAt: new Date().toISOString(),
        removedAt: null,
        removedBy: null,
      });
    },
    async softDelete(id) {
      const r = mockDb.leaveRequests.find((x) => x.id === id);
      if (r) r.isDeleted = true;
    },
    async legacy({ userId, typeId, start, end }) {
      const id = crypto.randomUUID();
      mockDb.leaveRequests.push({
        id,
        userId,
        leaveTypeId: typeId,
        startDate: start,
        endDate: end,
        reason: "legacy",
        status: "pending",
        decidedBy: null,
        decidedAt: null,
        decisionReason: null,
        isDeleted: false,
        createdAt: new Date().toISOString(),
        days: Math.round((Date.parse(end) - Date.parse(start)) / 86_400_000) + 1,
        dayCountRule: "calendar",
        unpaidDays: 0,
      });
      return id;
    },
    async createdAt(id) {
      return mockDb.leaveRequests.find((x) => x.id === id)!.createdAt;
    },
    async history() {
      return mockDb.holidays.map((h) => ({
        date: h.date,
        createdAt: h.createdAt,
        removedAt: h.removedAt,
      }));
    },
    async setActive(userId, active) {
      const u = mockDb.users.find((x) => x.id === userId);
      if (u) u.isActive = active;
    },
  };
}

export type Made = {
  id: string;
  userId: string;
  startDate: string;
  endDate: string;
  days: number;
  status: "pending" | "approved" | "rejected" | "cancelled";
};

/** Submit as `userId` through the real path, then optionally decide / withdraw / cancel it. */
export async function makeLeave(
  b: Backend,
  userId: string,
  typeId: string,
  start: string,
  end: string,
  then:
    | { approveBy: string }
    | { rejectBy: string }
    | { approveBy: string; thenCancel: true }
    | { withdraw: true }
    | null = null,
): Promise<Made> {
  const { request } = await submitLeaveRequest(
    { userId },
    { leaveTypeId: typeId, startDate: start, endDate: end, reason: SECRET_REASON },
    { store: b.submit, notifier },
  );
  let status: Made["status"] = "pending";
  if (then && "approveBy" in then) {
    await decideLeaveRequest(
      { userId: then.approveBy, role: ROLE[then.approveBy as keyof typeof ROLE] },
      request.id,
      { decision: "approve" },
      { store: b.decide, notifier },
    );
    status = "approved";
    if ("thenCancel" in then) {
      await cancelLeaveRequest({ userId }, request.id, { store: b.cancel });
      status = "cancelled";
    }
  } else if (then && "rejectBy" in then) {
    await decideLeaveRequest(
      { userId: then.rejectBy, role: ROLE[then.rejectBy as keyof typeof ROLE] },
      request.id,
      { decision: "reject", reason: SECRET_DECISION },
      { store: b.decide, notifier },
    );
    status = "rejected";
  } else if (then && "withdraw" in then) {
    await cancelLeaveRequest({ userId }, request.id, { store: b.cancel });
    status = "cancelled";
  }
  return {
    id: request.id,
    userId,
    startDate: request.startDate,
    endDate: request.endDate,
    days: request.days,
    status,
  };
}

// ── dates inside a month (YYYY-MM-DD strings; no time zones) ──────────────────────────────────
/** The first Monday of the month. */
export function firstMonday(month: string): string {
  const first = `${month}-01`;
  return addDays(first, (7 - mondayIndex(first)) % 7);
}
/** The last Friday of the month. */
export function lastFriday(month: string): string {
  const last = monthEnd(month);
  return addDays(last, -((mondayIndex(last) + 2) % 7));
}
export { addDays };
