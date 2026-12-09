/**
 * TASK-086 — the demo data for the hosted project, as a PURE plan (no database, no clock: `today`
 * is passed in). `npm run db:seed:demo` runs this and writes the rows in one transaction.
 *
 * Everything is dated relative to `today`, so the demo always looks current: past leave (some of
 * it partly unpaid because it ran past the balance), approved leave coming up, pending requests
 * waiting on an approver, a rejection with its reason, an approved-then-cancelled request, and
 * two weekend / holiday work requests. Balances and the ledger are derived together from the same
 * timeline (accrual → submission → approval / cancellation), so they always reconcile and never go
 * below zero — the same rules the app applies (TASK-029, TASK-038, TASK-084).
 *
 * Not seeded on purpose: an approved CTO work request (needs HR's CTO conversion setting, which a
 * real environment must confirm first) and HR's own leave (an HR Admin has no approver).
 */
import { randomUUID } from "node:crypto";

const DAY = 86_400_000;
const iso = (t) => new Date(t).toISOString().slice(0, 10);
const toT = (s) => Date.parse(`${s.slice(0, 10)}T00:00:00Z`);
export const addDays = (s, n) => iso(toT(s) + n * DAY);
const isWeekend = (s) => [0, 6].includes(new Date(toT(s)).getUTCDay());
const isWorkday = (s, off) => !isWeekend(s) && !off.has(s);
const hundredths = (n) => Math.round(n * 100);
const dec = (h) => (h / 100).toFixed(2).replace(/\.?0+$/, "") || "0";

/** First workday on or after `s`. */
export function nextWorkday(s, off) {
  let d = s;
  while (!isWorkday(d, off)) d = addDays(d, 1);
  return d;
}
/** The date of the `n`-th business day counting `start` (a workday) as the first. */
export function nthWorkday(start, n, off) {
  let d = start;
  let seen = isWorkday(d, off) ? 1 : 0;
  while (seen < n) {
    d = addDays(d, 1);
    if (isWorkday(d, off)) seen++;
  }
  return d;
}
export function businessDays(start, end, off) {
  let n = 0;
  for (let t = toT(start); t <= toT(end); t += DAY) if (isWorkday(iso(t), off)) n++;
  return n;
}
function monthStart(today, back) {
  const d = new Date(toT(today));
  return iso(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - back, 1));
}
const at = (date, hhmm) => `${date}T${hhmm}:00Z`;
const clampPast = (date, today) => (toT(date) > toT(today) ? today : date);

/** Who asks for what — offsets are days from today, `lead` is how long before the start. */
const SPECS = [
  // Employee (approver: the manager)
  {
    who: "employee",
    type: "Sick",
    start: -100,
    days: 2,
    lead: 1,
    status: "approved",
    reason: "Flu and fever",
  },
  {
    who: "employee",
    type: "Vacation",
    start: -75,
    days: 5,
    lead: 10,
    status: "approved",
    reason: "Family trip to Cebu",
  },
  {
    who: "employee",
    type: "Unpaid",
    start: -55,
    days: 1,
    lead: 7,
    status: "approved",
    reason: "Passport renewal appointment",
  },
  {
    who: "employee",
    type: "Vacation",
    start: -20,
    days: 3,
    lead: 14,
    status: "rejected",
    reason: "Long weekend in Baguio",
    decisionReason: "Overlaps with the quarter-end release freeze — please choose another week.",
  },
  {
    who: "employee",
    type: "Vacation",
    start: 14,
    days: 2,
    status: "cancelled",
    submitted: -12,
    decided: -11,
    cancelled: -8,
    reason: "Beach weekend",
  },
  {
    who: "employee",
    type: "Vacation",
    start: 21,
    days: 2,
    status: "approved",
    submitted: -5,
    decided: -3,
    reason: "Long weekend with family",
  },
  {
    who: "employee",
    type: "Vacation",
    start: 45,
    days: 4,
    status: "pending",
    submitted: -2,
    reason: "Island hopping in Palawan",
  },
  // Manager (approver: HR)
  {
    who: "manager",
    type: "Vacation",
    start: -60,
    days: 3,
    lead: 14,
    status: "approved",
    reason: "Family reunion",
  },
  {
    who: "manager",
    type: "Sick",
    start: -20,
    days: 1,
    lead: 1,
    status: "approved",
    reason: "Medical check-up",
  },
  {
    who: "manager",
    type: "Vacation",
    start: 30,
    days: 2,
    status: "pending",
    submitted: -1,
    reason: "Visa appointment and a rest day",
  },
];
/** How far back each person's policy (and accruals) start, in months. */
const HISTORY_MONTHS = { employee: 5, manager: 8, hr: 10 };
const RATE = { Vacation: 1.25, Sick: 1.0 };

/**
 * @param {object} input
 * @param {string} input.today                 YYYY-MM-DD (the run date)
 * @param {Iterable<string>} input.holidays    live holiday dates (YYYY-MM-DD)
 * @param {{id:string,date:string,name:string,kind:string}[]} [input.holidayRows] live holidays
 * @param {Record<'Vacation'|'Sick'|'Unpaid', string>} input.types  leave type ids
 * @param {Record<'employee'|'manager'|'hr', {id:string,name:string}>} input.people
 * @param {() => string} [input.uuid]
 */
export function planDemo({ today, holidays, holidayRows = [], types, people, uuid = randomUUID }) {
  const off = new Set(holidays);
  const approverOf = { employee: people.manager, manager: people.hr };
  const nameOfType = Object.fromEntries(Object.entries(types).map(([n, id]) => [id, n]));

  // --- 1. the requests, dated ---------------------------------------------------------------
  const requests = SPECS.map((s) => {
    const start = nextWorkday(addDays(today, s.start), off);
    const end = nthWorkday(start, s.days, off);
    const submittedDate =
      s.submitted != null ? addDays(today, s.submitted) : addDays(start, -s.lead);
    const decidedDate =
      s.status === "pending"
        ? null
        : s.decided != null
          ? addDays(today, s.decided)
          : clampPast(addDays(submittedDate, 1), today);
    const user = people[s.who];
    return {
      spec: s,
      id: uuid(),
      user,
      approver: approverOf[s.who],
      typeId: types[s.type],
      start,
      end,
      days: businessDays(start, end, off),
      submittedAt: at(submittedDate, "01:30"),
      decidedAt: decidedDate ? at(decidedDate, "03:15") : null,
      cancelledAt: s.cancelled != null ? at(addDays(today, s.cancelled), "05:40") : null,
      unpaid: 0,
      paid: 0,
    };
  }).sort((a, b) => a.submittedAt.localeCompare(b.submittedAt));

  // --- 2. balances and the ledger, from one timeline ------------------------------------------
  /** Ledger entries per (user, type), kept until they're ordered and given balance_after. */
  const entries = [];
  const keyOf = (userId, typeId) => `${userId}|${typeId}`;
  const history = {};
  for (const [who, person] of Object.entries(people)) {
    history[who] = monthStart(today, HISTORY_MONTHS[who]);
    for (const typeName of Object.keys(RATE)) {
      for (let m = HISTORY_MONTHS[who]; m >= 1; m--) {
        const period = monthStart(today, m);
        entries.push({
          user: person,
          typeId: types[typeName],
          at: at(period, "02:00"),
          delta: hundredths(RATE[typeName]),
          source: "accrual",
          sourceKey: `accrual:${period}:${person.id}:${types[typeName]}`,
        });
      }
    }
  }
  const balanceAt = (userId, typeId, when) =>
    entries
      .filter((e) => e.user.id === userId && e.typeId === typeId && e.at <= when)
      .reduce((n, e) => n + e.delta, 0);
  /** Paid days of this user's other requests of the type that were still waiting at `when`. */
  const reservedAt = (r, when) =>
    requests
      .filter(
        (o) =>
          o !== r &&
          o.user.id === r.user.id &&
          o.typeId === r.typeId &&
          o.paid > 0 &&
          o.submittedAt <= when &&
          (o.decidedAt === null || o.decidedAt > when) &&
          o.spec.status !== "rejected",
      )
      .reduce((n, o) => n + hundredths(o.paid), 0);

  // Pass 1 — submission, in order: how much of each request the balance covers (the rest is
  // unpaid). Nothing left of an accruing type means the app asks for Unpaid instead — so does this.
  for (const r of requests) {
    r.typeName = r.spec.type;
    if (r.typeName !== "Unpaid") {
      const available =
        balanceAt(r.user.id, r.typeId, r.submittedAt) - reservedAt(r, r.submittedAt);
      if (available <= 0) {
        r.typeName = "Unpaid";
        r.typeId = types.Unpaid;
        continue;
      }
      const paid = Math.min(hundredths(r.days), available);
      r.paid = paid / 100;
      r.unpaid = (hundredths(r.days) - paid) / 100;
    }
  }
  // Pass 2 — decisions, in the order they happened: an approval takes only what the balance still
  // holds at that moment; a cancellation gives it back.
  const decided = requests
    .filter((r) => r.spec.status === "approved" || r.spec.status === "cancelled")
    .sort((a, b) => a.decidedAt.localeCompare(b.decidedAt));
  for (const r of decided) {
    if (r.typeName === "Unpaid" || r.paid === 0) continue;
    const paid = Math.min(hundredths(r.paid), balanceAt(r.user.id, r.typeId, r.decidedAt));
    r.paid = paid / 100;
    r.unpaid = (hundredths(r.days) - paid) / 100;
    if (paid === 0) continue;
    entries.push({
      user: r.user,
      typeId: r.typeId,
      at: r.decidedAt,
      delta: -paid,
      source: "approval",
      sourceKey: `approval:${r.id}`,
      requestId: r.id,
      actor: r.approver,
    });
    if (r.spec.status === "cancelled") {
      entries.push({
        user: r.user,
        typeId: r.typeId,
        at: r.cancelledAt,
        delta: paid,
        source: "cancellation",
        sourceKey: `cancellation:${r.id}`,
        requestId: r.id,
        actor: r.user,
      });
    }
  }
  entries.sort((a, b) => a.at.localeCompare(b.at) || a.sourceKey.localeCompare(b.sourceKey));
  const running = new Map();
  const ledger = entries.map((e) => {
    const k = keyOf(e.user.id, e.typeId);
    const after = (running.get(k) ?? 0) + e.delta;
    if (after < 0) throw new Error("demo plan: a balance would go below zero");
    running.set(k, after);
    return {
      user_id: e.user.id,
      leave_type_id: e.typeId,
      delta: dec(e.delta),
      balance_after: dec(after),
      source: e.source,
      source_key: e.sourceKey,
      leave_request_id: e.requestId ?? null,
      actor_id: e.actor?.id ?? null,
      occurred_at: e.at,
    };
  });
  const lastAt = new Map();
  for (const e of entries) lastAt.set(keyOf(e.user.id, e.typeId), e.at);
  const balances = [...running].map(([k, v]) => {
    const [user_id, leave_type_id] = k.split("|");
    return { user_id, leave_type_id, balance: dec(v), updated_at: lastAt.get(k) };
  });
  const policies = Object.entries(people).flatMap(([who, person]) =>
    Object.keys(RATE).map((typeName) => ({
      user_id: person.id,
      leave_type_id: types[typeName],
      accrual_per_month: RATE[typeName].toFixed(2),
      effective_from: history[who],
      created_by: people.hr.id,
      created_at: at(history[who], "02:00"),
    })),
  );

  // --- 3. audit rows and notifications ----------------------------------------------------------
  const audit = [];
  const notifications = [];
  const readIfOld = (created) =>
    toT(created) < toT(today) - 3 * DAY ? addDaysIso(created, 1) : null;
  const addDaysIso = (stamp, n) =>
    new Date(Date.parse(stamp) + n * DAY).toISOString().replace(".000", "");
  const base = (r) => ({
    requestId: r.id,
    leaveType: nameOfType[r.typeId],
    startDate: r.start,
    endDate: r.end,
    days: r.days,
  });
  for (const r of requests) {
    audit.push({
      leave_request_id: r.id,
      actor_id: r.user.id,
      action: "submitted",
      occurred_at: r.submittedAt,
    });
    notifications.push({
      recipient_id: r.approver.id,
      type: "request.submitted",
      payload: {
        ...base(r),
        requesterId: r.user.id,
        requesterName: r.user.name,
        ...(r.unpaid > 0 ? { unpaidDays: r.unpaid } : {}),
      },
      read_at: r.spec.status === "pending" ? null : readIfOld(r.submittedAt),
      created_at: r.submittedAt,
      dedupe_key: `request.submitted:${r.id}:${r.approver.id}`,
    });
    if (r.decidedAt) {
      const decision = r.spec.status === "rejected" ? "rejected" : "approved";
      audit.push({
        leave_request_id: r.id,
        actor_id: r.approver.id,
        action: decision,
        occurred_at: r.decidedAt,
      });
      notifications.push({
        recipient_id: r.user.id,
        type: "request.decided",
        payload: {
          ...base(r),
          decision,
          decidedByName: r.approver.name,
          reason: r.spec.decisionReason ?? null,
        },
        read_at: readIfOld(r.decidedAt),
        created_at: r.decidedAt,
        dedupe_key: `request.decided:${r.id}`,
      });
    }
    if (r.cancelledAt) {
      audit.push({
        leave_request_id: r.id,
        actor_id: r.user.id,
        action: "cancelled",
        occurred_at: r.cancelledAt,
      });
      notifications.push({
        recipient_id: r.approver.id,
        type: "request.cancelled",
        payload: {
          ...base(r),
          requesterId: r.user.id,
          requesterName: r.user.name,
          wasApproved: true,
        },
        read_at: readIfOld(r.cancelledAt),
        created_at: r.cancelledAt,
        dedupe_key: `request.cancelled:${r.id}:${r.approver.id}`,
      });
    }
  }

  // --- 4. work requests (employee; the manager decides) ---------------------------------------
  const leaveOf = (userId) =>
    requests.filter((r) => r.user.id === userId && ["pending", "approved"].includes(r.spec.status));
  const covered = (userId, date) => leaveOf(userId).some((r) => r.start <= date && date <= r.end);
  const workRequests = [];
  const e = people.employee;
  const holiday = holidayRows
    .filter(
      (h) =>
        h.date < today &&
        h.date >= addDays(today, -60) &&
        h.kind !== "company" &&
        !covered(e.id, h.date),
    )
    .sort((a, b) => b.date.localeCompare(a.date))[0];
  const pushWork = (w) => {
    const id = uuid();
    workRequests.push({ id, user_id: e.id, ...w });
    return id;
  };
  if (holiday) {
    const submitted = at(clampPast(addDays(holiday.date, 1), today), "06:20");
    const id = pushWork({
      work_date: holiday.date,
      classification:
        holiday.kind === "regular" ? "regular_holiday" : "special_non_working_holiday",
      holiday_id: holiday.id,
      holiday_name: holiday.name,
      hours: "8",
      compensation: "cto",
      reason: "Production support during the holiday release",
      status: "pending",
      decided_by: null,
      decided_at: null,
      decision_reason: null,
      cto_days: null,
      created_at: submitted,
    });
    notifications.push({
      recipient_id: people.manager.id,
      type: "work_request.submitted",
      payload: {
        workRequestId: id,
        requesterId: e.id,
        requesterName: e.name,
        workDate: holiday.date,
        classification:
          holiday.kind === "regular" ? "regular_holiday" : "special_non_working_holiday",
        hours: 8,
        compensation: "cto",
      },
      read_at: null,
      created_at: submitted,
      dedupe_key: `work_request.submitted:${id}:${people.manager.id}`,
    });
  }
  let saturday = addDays(today, -14);
  while (
    new Date(toT(saturday)).getUTCDay() !== 6 ||
    covered(e.id, saturday) ||
    off.has(saturday)
  ) {
    saturday = addDays(saturday, -1);
  }
  {
    const submitted = at(addDays(saturday, 2), "02:10");
    const decided = at(clampPast(addDays(saturday, 3), today), "04:05");
    const reason = "Not pre-approved — please agree weekend work with your manager beforehand.";
    const id = pushWork({
      work_date: saturday,
      classification: "rest_day",
      holiday_id: null,
      holiday_name: null,
      hours: "4",
      compensation: "cash",
      reason: "Weekend data migration",
      status: "rejected",
      decided_by: people.manager.id,
      decided_at: decided,
      decision_reason: reason,
      cto_days: null,
      created_at: submitted,
    });
    notifications.push(
      {
        recipient_id: people.manager.id,
        type: "work_request.submitted",
        payload: {
          workRequestId: id,
          requesterId: e.id,
          requesterName: e.name,
          workDate: saturday,
          classification: "rest_day",
          hours: 4,
          compensation: "cash",
        },
        read_at: readIfOld(submitted),
        created_at: submitted,
        dedupe_key: `work_request.submitted:${id}:${people.manager.id}`,
      },
      {
        recipient_id: e.id,
        type: "work_request.decided",
        payload: {
          workRequestId: id,
          workDate: saturday,
          decision: "rejected",
          compensation: "cash",
          ctoDays: null,
          decidedByName: people.manager.name,
          reason,
        },
        read_at: readIfOld(decided),
        created_at: decided,
        dedupe_key: `work_request.decided:${id}`,
      },
    );
  }

  // --- 5. the rows, in insert order -------------------------------------------------------------
  const leaveRows = requests.map((r) => {
    const s = r.spec;
    return {
      id: r.id,
      user_id: r.user.id,
      leave_type_id: r.typeId,
      start_date: r.start,
      end_date: r.end,
      reason: s.reason,
      status: s.status,
      decided_by: r.decidedAt ? r.approver.id : null,
      decided_at: r.decidedAt,
      decision_reason: s.decisionReason ?? null,
      created_at: r.submittedAt,
      cancelled_at: r.cancelledAt,
      cancelled_by: r.cancelledAt ? r.user.id : null,
      days: r.days,
      day_count_rule: "business",
      unpaid_days: r.unpaid,
    };
  });
  return {
    policies,
    leaveRows,
    balances,
    ledger,
    audit,
    workRequests,
    notifications,
    summary: {
      requests: leaveRows.length,
      byStatus: Object.fromEntries(
        ["pending", "approved", "rejected", "cancelled"].map((st) => [
          st,
          leaveRows.filter((x) => x.status === st).length,
        ]),
      ),
      withUnpaidDays: leaveRows.filter((x) => x.unpaid_days > 0).length,
      workRequests: workRequests.length,
      ledgerRows: ledger.length,
      notifications: notifications.length,
    },
  };
}
