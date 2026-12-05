import type { SqlClient } from "@/lib/db/sql";
import { toNumber } from "@/lib/db/sql";
import type { CalendarHoliday } from "@/lib/calendar/day-kind";
import { monthEnd, monthStart, MONTH_RE } from "@/lib/leave-calendar/dates";
import type { CalendarStore } from "@/lib/leave-calendar/store";
import {
  CALENDAR_ENTRY_LIMIT,
  type CalendarEntry,
  type CalendarRaw,
} from "@/lib/leave-calendar/types";
import { ALLOWED_PEOPLE } from "@/lib/scope/people";

/**
 * CalendarStore over Postgres (TASK-049).
 *  - WHO: the shared `allowed` set (lib/scope) — scope in SQL, from the actor's own row.
 *  - WHAT: an explicit column list. Never `reason`, `decision_reason`, `decided_*`, balances, the
 *    ledger, emails or managers (tests/leave-calendar/privacy.test.ts fails on any of them).
 *  - WHICH REQUESTS: the month overlap is written as a `daterange` overlap so it can use the
 *    existing partial GiST index `leave_requests_no_overlap` (pending/approved, not deleted). On
 *    60k requests that beat the plain `start_date <= … and end_date >= …` form (which seq-scans)
 *    and matched a purpose-built btree index, so no new index ships (ADR-LeaveTrack-E016).
 *  - WHICH DATES: the existing `public.leave_charges_date(lr, d)` — the authoritative charged-day
 *    rule, reconstructed with the holiday state at submission. `days` stays the stored count.
 */
export function createPostgresCalendarStore(sql: SqlClient): CalendarStore {
  return {
    async get({ actorId, scope, month, personId = null, limit = CALENDAR_ENTRY_LIMIT }) {
      if (!MONTH_RE.test(month)) throw new RangeError(`Not a YYYY-MM month: ${month}`);
      const who = [actorId, scope, personId] as const;
      const from = monthStart(month);
      const to = monthEnd(month);

      const members = await sql.query<{ id: string; name: string }>(
        `with ${ALLOWED_PEOPLE}
         select u.id, u.name
           from users u join allowed_all a on a.id = u.id
          order by lower(u.name), u.id`,
        who,
      );
      if (members.length === 0) {
        return { people: 0, members: [], entries: [], truncated: false, holidays: [] };
      }
      const [people] = await sql.query<{ n: number }>(
        `with ${ALLOWED_PEOPLE} select count(*)::int as n from allowed`,
        who,
      );

      const rows = await sql.query<{
        request_id: string;
        user_id: string;
        user_name: string;
        leave_type: CalendarEntry["leaveType"];
        status: CalendarEntry["status"];
        start_date: string;
        end_date: string;
        days: string;
        charged_dates: string[] | null;
      }>(
        `with ${ALLOWED_PEOPLE}
         select r.id as request_id, u.id as user_id, u.name as user_name,
                t.name::text as leave_type, r.status::text as status,
                r.start_date::text as start_date, r.end_date::text as end_date, r.days::text as days,
                (select coalesce(array_agg(to_char(g.d::date, 'YYYY-MM-DD') order by g.d), '{}')
                   from generate_series(greatest(r.start_date, $4::date),
                                        least(r.end_date, $5::date), interval '1 day') g(d)
                  where public.leave_charges_date(r, g.d::date)) as charged_dates
           from leave_requests r
           join allowed a on a.id = r.user_id
           join users u on u.id = r.user_id
           join leave_types t on t.id = r.leave_type_id
          where not r.is_deleted
            and r.status in ('pending', 'approved')
            and daterange(r.start_date, r.end_date, '[]') && daterange($4::date, $5::date, '[]')
          order by r.start_date, lower(u.name), r.id
          limit $6::int`,
        [...who, from, to, limit + 1],
      );

      const holidays = await sql.query<{
        date: string;
        name: string;
        kind: CalendarHoliday["kind"];
      }>(
        `select holiday_date::text as date, name, kind
           from holidays
          where removed_at is null and holiday_date between $1::date and $2::date
          order by holiday_date`,
        [from, to],
      );

      return {
        people: people?.n ?? 0,
        members: members.map((m) => ({ id: m.id, name: m.name })),
        entries: rows.slice(0, limit).map((r) => ({
          requestId: r.request_id,
          userId: r.user_id,
          userName: r.user_name,
          leaveType: r.leave_type,
          status: r.status,
          startDate: r.start_date,
          endDate: r.end_date,
          days: toNumber(r.days),
          chargedDates: r.charged_dates ?? [],
        })),
        truncated: rows.length > limit,
        holidays,
      } satisfies CalendarRaw;
    },
  };
}
