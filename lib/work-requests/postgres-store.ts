import type { WorkClassification } from "@/lib/calendar/classify";
import type { HolidayKind } from "@/lib/data/types";
import { type SqlClient, toIso, toNumber } from "@/lib/db/sql";
import {
  writeConflictException,
  writeWorkRequestDecided,
  writeWorkRequestSubmitted,
} from "@/lib/notifications/postgres";
import type { WorkRequestStore } from "@/lib/work-requests/store";
import type {
  PayrollRecord,
  WorkCompensation,
  WorkConflictException,
  WorkRequest,
  WorkRequestStatus,
} from "@/lib/work-requests/types";

export type WorkRequestRow = {
  id: string;
  user_id: string;
  work_date: string;
  classification: WorkClassification;
  holiday_id: string | null;
  holiday_name: string | null;
  hours: unknown;
  compensation: WorkCompensation;
  reason: string;
  status: WorkRequestStatus;
  decided_by: string | null;
  decided_at: unknown;
  decision_reason: string | null;
  cto_days: unknown;
  created_at: unknown;
};
export const WORK_REQUEST_COLUMNS = `w.id, w.user_id, w.work_date::text, w.classification, w.holiday_id,
  w.holiday_name, w.hours, w.compensation, w.reason, w.status, w.decided_by, w.decided_at,
  w.decision_reason, w.cto_days, w.created_at`;

export function toWorkRequest(r: WorkRequestRow): WorkRequest {
  return {
    id: r.id,
    userId: r.user_id,
    workDate: r.work_date,
    classification: r.classification,
    holidayId: r.holiday_id,
    holidayName: r.holiday_name,
    hours: toNumber(r.hours),
    compensation: r.compensation,
    reason: r.reason,
    status: r.status,
    decidedBy: r.decided_by,
    decidedAt: r.decided_at == null ? null : toIso(r.decided_at),
    decisionReason: r.decision_reason,
    ctoDays: r.cto_days == null ? null : toNumber(r.cto_days),
    createdAt: toIso(r.created_at),
  };
}

export type PayrollRow = {
  id: string;
  work_request_id: string;
  user_id: string;
  work_date: string;
  classification: WorkClassification;
  hours: unknown;
  status: PayrollRecord["status"];
  processed_by: string | null;
  processed_at: unknown;
  payroll_reference: string | null;
  created_at: unknown;
};
export const PAYROLL_COLUMNS = `p.id, p.work_request_id, p.user_id, p.work_date::text,
  p.classification, p.hours, p.status, p.processed_by, p.processed_at, p.payroll_reference,
  p.created_at`;

export function toPayrollRecord(r: PayrollRow): PayrollRecord {
  return {
    id: r.id,
    workRequestId: r.work_request_id,
    userId: r.user_id,
    workDate: r.work_date,
    classification: r.classification,
    hours: toNumber(r.hours),
    status: r.status,
    processedBy: r.processed_by,
    processedAt: r.processed_at == null ? null : toIso(r.processed_at),
    payrollReference: r.payroll_reference,
    createdAt: toIso(r.created_at),
  };
}

async function event(
  tx: SqlClient,
  id: string,
  action: string,
  actorId: string | null,
  details: Record<string, unknown>,
  reason: string | null = null,
) {
  await tx.query(
    `insert into work_request_events (work_request_id, action, actor_id, details, reason)
     values ($1, $2, $3, $4::jsonb, $5)`,
    [id, action, actorId, JSON.stringify(details), reason],
  );
}

/** TASK-038 Phase B — WorkRequestStore over Postgres (see the port for the rules). */
export function createPostgresWorkRequestStore(sql: SqlClient): WorkRequestStore {
  return {
    async getHolidayOn(date) {
      const [h] = await sql.query<{ id: string; name: string; kind: HolidayKind }>(
        `select id, name, kind from holidays where holiday_date = $1::date and removed_at is null`,
        [date],
      );
      return h ?? null;
    },

    async getCtoHoursPerDay() {
      const [row] = await sql.query<{ v: unknown }>(
        `select value v from app_settings where key = 'cto_hours_per_day'`,
      );
      return row ? toNumber(row.v) : null;
    },

    async findChargingLeave(userId, date) {
      const [row] = await sql.query<{
        type_name: string;
        start_date: string;
        end_date: string;
        status: "pending" | "approved";
      }>(
        `select t.name type_name, lr.start_date::text, lr.end_date::text, lr.status::text status
           from leave_requests lr
           join leave_types t on t.id = lr.leave_type_id
          where lr.user_id = $1 and lr.status in ('pending', 'approved') and not lr.is_deleted
            and public.leave_charges_date(lr, $2::date)
            and not exists (
              select 1 from work_conflict_exceptions e
               where e.user_id = $1 and e.work_date = $2::date and e.disposition = 'keep_both')
          order by lr.start_date limit 1`,
        [userId, date],
      );
      return row
        ? {
            leaveType: row.type_name,
            startDate: row.start_date,
            endDate: row.end_date,
            status: row.status,
          }
        : null;
    },

    insertWithAudit(input) {
      return sql.transaction(async (tx) => {
        // Only while the employee has someone to decide it (TASK-026 AC3, as leave requests).
        const [row] = await tx.query<WorkRequestRow>(
          `insert into work_requests as w
             (user_id, work_date, classification, holiday_id, holiday_name, hours, compensation,
              reason)
           select $1, $2::date, $3, $4, $5, $6, $7, $8 where public.has_approver($1)
           returning ${WORK_REQUEST_COLUMNS}`,
          [
            input.userId,
            input.workDate,
            input.classification,
            input.holidayId,
            input.holidayName,
            input.hours,
            input.compensation,
            input.reason,
          ],
        );
        if (!row) return null;
        await event(tx, row.id, "submitted", input.userId, {
          classification: input.classification,
          hours: input.hours,
          compensation: input.compensation,
        });
        await writeWorkRequestSubmitted(tx, row.id);
        return toWorkRequest(row);
      });
    },

    decideWithAudit({ id, actorId, decision, reason, ctoHoursPerDay }) {
      const status = decision === "approve" ? "approved" : "rejected";
      return sql.transaction(async (tx) => {
        // Status-guarded and scoped by the approval rule in ONE statement: a repeat or concurrent
        // decision, a non-report or the employee themself matches no row.
        const [row] = await tx.query<WorkRequestRow>(
          `update work_requests w
              set status = $3, decided_by = $2, decided_at = now(), decision_reason = $4,
                  cto_days = case when $3 = 'approved' and w.compensation = 'cto'
                                  then round(w.hours / $5::numeric, 2) end
            where w.id = $1 and w.status = 'pending' and public.can_decide($2, w.user_id)
           returning ${WORK_REQUEST_COLUMNS}`,
          [id, actorId, status, reason, ctoHoursPerDay],
        );
        if (!row) {
          const [found] = await tx.query<{ user_id: string; status: string; eligible: boolean }>(
            `select user_id, status, public.can_decide($2, user_id) eligible
               from work_requests where id = $1`,
            [id, actorId],
          );
          if (!found) return { ok: false, reason: "not_found" } as const;
          if (found.user_id === actorId) return { ok: false, reason: "own_request" } as const;
          if (!found.eligible) return { ok: false, reason: "not_report" } as const;
          return { ok: false, reason: "already_decided" } as const;
        }
        const request = toWorkRequest(row);
        let payroll: PayrollRecord | null = null;
        if (request.status === "approved" && request.compensation === "cto") {
          // The CTO credit: balance + ledger row in ONE statement (TASK-029 rule), on the
          // non-accruing tracked type; source_key compensation:<id> is unique → exactly once.
          await tx.query(
            `with upserted as (
               insert into leave_balances (user_id, leave_type_id, balance, updated_at)
               select $1, t.id, $2::numeric, now()
                 from leave_types t where t.tracks_balance and not t.accrues
                order by t.id limit 1
               on conflict (user_id, leave_type_id)
               do update set balance = leave_balances.balance + excluded.balance, updated_at = now()
               returning user_id, leave_type_id, balance
             )
             insert into balance_ledger
               (user_id, leave_type_id, delta, balance_after, source, source_key, actor_id)
             select user_id, leave_type_id, $2::numeric, balance, 'compensation',
                    'compensation:' || $3::text, $4::uuid
               from upserted`,
            [request.userId, request.ctoDays, request.id, actorId],
          );
        } else if (request.status === "approved") {
          const [p] = await tx.query<PayrollRow>(
            `insert into payroll_compensation_records as p
               (work_request_id, user_id, work_date, classification, hours)
             values ($1, $2, $3::date, $4, $5)
             returning ${PAYROLL_COLUMNS}`,
            [request.id, request.userId, request.workDate, request.classification, request.hours],
          );
          payroll = toPayrollRecord(p!);
        }
        await event(
          tx,
          request.id,
          request.status,
          actorId,
          { compensation: request.compensation, hours: request.hours, ctoDays: request.ctoDays },
          reason,
        );
        await writeWorkRequestDecided(tx, request.id);
        return { ok: true, request, payroll } as const;
      });
    },

    cancelWithAudit({ id, actorId }) {
      return sql.transaction(async (tx) => {
        const [row] = await tx.query<WorkRequestRow>(
          `update work_requests w set status = 'cancelled'
            where w.id = $1 and w.user_id = $2 and w.status = 'pending'
           returning ${WORK_REQUEST_COLUMNS}`,
          [id, actorId],
        );
        if (!row) {
          const [found] = await tx.query<{ user_id: string }>(
            `select user_id from work_requests where id = $1`,
            [id],
          );
          if (!found) return { ok: false, reason: "not_found" } as const;
          if (found.user_id !== actorId) return { ok: false, reason: "not_yours" } as const;
          return { ok: false, reason: "not_pending" } as const;
        }
        await event(tx, row.id, "cancelled", actorId, {});
        return { ok: true, request: toWorkRequest(row) } as const;
      });
    },

    processPayrollWithAudit({ recordId, actorId, payrollReference }) {
      return sql.transaction(async (tx) => {
        const [current] = await tx.query<{ user_id: string; status: string }>(
          `select user_id, status from payroll_compensation_records where id = $1 for update`,
          [recordId],
        );
        if (!current) return { ok: false, reason: "not_found" } as const;
        if (current.user_id === actorId) return { ok: false, reason: "own_record" } as const;
        if (current.status !== "approved") {
          return { ok: false, reason: "already_processed" } as const;
        }
        const [row] = await tx.query<PayrollRow>(
          `update payroll_compensation_records p
              set status = 'processed', processed_by = $2, processed_at = now(),
                  payroll_reference = $3
            where p.id = $1
           returning ${PAYROLL_COLUMNS}`,
          [recordId, actorId, payrollReference],
        );
        const record = toPayrollRecord(row!);
        await event(tx, record.workRequestId, "payroll_processed", actorId, {
          payrollReference,
        });
        return { ok: true, record } as const;
      });
    },

    recordConflictException(input) {
      return sql.transaction(async (tx) => {
        const [row] = await tx.query<ExceptionRow>(
          `insert into work_conflict_exceptions
             (user_id, work_date, disposition, origin, reason, leave_request_id, work_request_id,
              created_by)
           values ($1, $2::date, $3, $4, $5, $6, $7, $8)
           returning ${EXCEPTION_COLUMNS}`,
          [
            input.userId,
            input.workDate,
            input.disposition,
            input.origin,
            input.reason,
            input.leaveRequestId,
            input.workRequestId,
            input.createdBy,
          ],
        );
        if (input.workRequestId) {
          await event(
            tx,
            input.workRequestId,
            "conflict_exception",
            input.createdBy,
            { disposition: input.disposition, leaveRequestId: input.leaveRequestId },
            input.reason,
          );
        }
        await writeConflictException(tx, row!.id);
        return toException(row!);
      });
    },

    async listOpenConflicts() {
      const rows = await sql.query<{
        user_id: string;
        employee_name: string;
        work_date: string;
        work_request_id: string;
        work_status: WorkRequestStatus;
        leave_request_id: string;
        leave_type: string;
        start_date: string;
        end_date: string;
        leave_status: "pending" | "approved";
      }>(
        `select w.user_id, u.name employee_name, w.work_date::text, w.id work_request_id,
                w.status work_status, lr.id leave_request_id, t.name leave_type,
                lr.start_date::text, lr.end_date::text, lr.status::text leave_status
           from work_requests w
           join leave_requests lr
             on lr.user_id = w.user_id and lr.status in ('pending', 'approved')
            and not lr.is_deleted and public.leave_charges_date(lr, w.work_date)
           join leave_types t on t.id = lr.leave_type_id
           join users u on u.id = w.user_id
          where w.status in ('pending', 'approved')
            and not exists (
              select 1 from work_conflict_exceptions e
               where e.user_id = w.user_id and e.work_date = w.work_date)
          order by w.work_date, u.name`,
      );
      return rows.map((r) => ({
        userId: r.user_id,
        employeeName: r.employee_name,
        workDate: r.work_date,
        workRequestId: r.work_request_id,
        workStatus: r.work_status,
        leaveRequestId: r.leave_request_id,
        leaveType: r.leave_type,
        leaveStartDate: r.start_date,
        leaveEndDate: r.end_date,
        leaveStatus: r.leave_status,
      }));
    },
  };
}

type ExceptionRow = {
  id: string;
  user_id: string;
  work_date: string;
  disposition: WorkConflictException["disposition"];
  origin: WorkConflictException["origin"];
  reason: string;
  leave_request_id: string | null;
  work_request_id: string | null;
  created_by: string;
  created_at: unknown;
};
const EXCEPTION_COLUMNS = `id, user_id, work_date::text, disposition, origin, reason,
  leave_request_id, work_request_id, created_by, created_at`;
function toException(r: ExceptionRow): WorkConflictException {
  return {
    id: r.id,
    userId: r.user_id,
    workDate: r.work_date,
    disposition: r.disposition,
    origin: r.origin,
    reason: r.reason,
    leaveRequestId: r.leave_request_id,
    workRequestId: r.work_request_id,
    createdBy: r.created_by,
    createdAt: toIso(r.created_at),
  };
}
