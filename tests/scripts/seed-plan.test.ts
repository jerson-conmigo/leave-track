import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { businessDays } from "@/lib/calendar/business-days";
import { planDemo } from "../../scripts/lib/demo-plan.mjs";
import { hostedUrl, parseSeedArgs } from "../../scripts/lib/seed-target.mjs";
import { checkPeople } from "../../scripts/seed-demo.mjs";
import { holidaysFromFile, planHolidays } from "../../scripts/seed-holidays.mjs";

/** TASK-086 — the holiday file and the demo plan are pure, so they are pinned without a database. */
const FILE = JSON.parse(
  readFileSync(
    path.resolve(import.meta.dirname, "../../supabase/holidays/ph-2026-2027.json"),
    "utf8",
  ),
) as { holidays: { date: string; name: string; kind: string; verify?: boolean }[] };

const dow = (d: string) => new Date(`${d}T00:00:00Z`).getUTCDay();
const date = (y: number, m: number, d: number) =>
  new Date(Date.UTC(y, m - 1, d)).toISOString().slice(0, 10);

describe("TASK-086 — Philippine holidays file", () => {
  const rows = holidaysFromFile(FILE, { includeUnverified: true }) as {
    date: string;
    name: string;
    kind: string;
    verify: boolean;
  }[];

  it("is valid, unique and only 2026–2027", () => {
    expect(new Set(rows.map((r) => r.date)).size).toBe(rows.length);
    for (const r of rows) {
      expect(r.date).toMatch(/^202[67]-/);
      expect(["regular", "special_non_working"]).toContain(r.kind);
    }
    expect(rows.filter((r) => r.date.startsWith("2026")).length).toBeGreaterThanOrEqual(15);
    expect(rows.filter((r) => r.date.startsWith("2027")).length).toBeGreaterThanOrEqual(15);
  });

  it("fixed-date holidays are on their dates, and the movable ones follow their rules", () => {
    const has = (d: string, name: string) =>
      expect(rows.find((r) => r.date === d)?.name).toBe(name);
    for (const y of [2026, 2027]) {
      has(date(y, 1, 1), "New Year's Day");
      has(date(y, 4, 9), "Araw ng Kagitingan");
      has(date(y, 5, 1), "Labor Day");
      has(date(y, 6, 12), "Independence Day");
      has(date(y, 8, 21), "Ninoy Aquino Day");
      has(date(y, 11, 1), "All Saints' Day");
      has(date(y, 11, 30), "Bonifacio Day");
      has(date(y, 12, 25), "Christmas Day");
      has(date(y, 12, 30), "Rizal Day");
      // National Heroes Day: the last Monday of August.
      const heroes = rows.find(
        (r) => r.name === "National Heroes Day" && r.date.startsWith(String(y)),
      )!;
      expect(dow(heroes.date)).toBe(1);
      expect(heroes.date > date(y, 8, 24)).toBe(true);
    }
    // Holy week: Easter 2026-04-05 and 2027-03-28 → Thursday, Friday, Saturday before.
    for (const [thursday] of [[date(2026, 4, 2)], [date(2027, 3, 25)]] as const) {
      expect(dow(thursday)).toBe(4);
      has(thursday, "Maundy Thursday");
      has(
        date(
          Number(thursday.slice(0, 4)),
          Number(thursday.slice(5, 7)),
          Number(thursday.slice(8)) + 1,
        ),
        "Good Friday",
      );
      has(
        date(
          Number(thursday.slice(0, 4)),
          Number(thursday.slice(5, 7)),
          Number(thursday.slice(8)) + 2,
        ),
        "Black Saturday",
      );
    }
  });

  it("lunar-calendar holidays are flagged and skipped unless asked for", () => {
    expect(rows.filter((r) => r.verify).map((r) => r.name)).toEqual([
      "Eidl Fitr",
      "Eidl Adha",
      "Eidl Fitr",
      "Eidl Adha",
    ]);
    const safe = holidaysFromFile(FILE) as { name: string }[];
    expect(safe.some((r) => r.name.startsWith("Eidl"))).toBe(false);
  });

  it("planHolidays only adds the missing dates (a second run adds nothing)", () => {
    const first = planHolidays(rows, ["2026-12-25"]);
    expect(first.existing.map((r: { date: string }) => r.date)).toEqual(["2026-12-25"]);
    expect(first.toAdd.length).toBe(rows.length - 1);
    expect(
      planHolidays(
        rows,
        rows.map((r) => r.date),
      ).toAdd,
    ).toEqual([]);
  });

  it("refuses an invalid or duplicated entry", () => {
    expect(() =>
      holidaysFromFile({ holidays: [{ date: "2026-1-1", name: "x", kind: "regular" }] }),
    ).toThrow();
    const d = { date: "2026-01-01", name: "A", kind: "regular" };
    expect(() => holidaysFromFile({ holidays: [d, d] })).toThrow(/duplicate/);
  });
});

describe("TASK-086 — demo plan", () => {
  const holidayRows = (
    holidaysFromFile(FILE) as { date: string; name: string; kind: string }[]
  ).map((h, i) => ({
    id: `h${i}`,
    ...h,
  }));
  const holidays = new Set(holidayRows.map((h) => h.date));
  const people = {
    employee: { id: "e", name: "Emp" },
    manager: { id: "m", name: "Man" },
    hr: { id: "h", name: "HR" },
  };
  const types = { Vacation: "tv", Sick: "ts", Unpaid: "tu" };
  let n = 0;
  const plan = (today: string) =>
    planDemo({ today, holidays, holidayRows, types, people, uuid: () => `id-${n++}` });

  const TODAYS = ["2026-12-09", "2026-08-15", "2027-02-20", "2027-06-30", "2026-12-24"];

  it.each(TODAYS)(
    "%s: dates avoid weekends and holidays, days match the app's rule, no overlaps",
    (today) => {
      const p = plan(today);
      for (const r of p.leaveRows) {
        for (const d of [r.start_date, r.end_date]) {
          expect([0, 6]).not.toContain(dow(d));
          expect(holidays.has(d)).toBe(false);
        }
        expect(r.days).toBe(businessDays(r.start_date, r.end_date, holidays));
        expect(r.unpaid_days).toBeLessThanOrEqual(r.days);
        expect(r.created_at.slice(0, 10) <= today).toBe(true);
        if (r.decided_at) expect(r.decided_at.slice(0, 10) <= today).toBe(true);
        if (r.status === "rejected") expect(r.decision_reason).toMatch(/\S/);
        if (r.decided_by) expect(r.decided_by).not.toBe(r.user_id);
      }
      const live = p.leaveRows.filter((r) => ["pending", "approved"].includes(r.status));
      for (const a of live) {
        for (const b of live) {
          if (a !== b && a.user_id === b.user_id) {
            expect(a.end_date < b.start_date || b.end_date < a.start_date).toBe(true);
          }
        }
      }
    },
  );

  it.each(TODAYS)(
    "%s: every status is shown, and the ledger reconciles with the balances",
    (today) => {
      const p = plan(today);
      expect(p.summary.byStatus).toEqual({ pending: 2, approved: 6, rejected: 1, cancelled: 1 });
      expect(p.summary.withUnpaidDays).toBeGreaterThanOrEqual(1);
      const sums = new Map<string, number>();
      const last = new Map<string, string>();
      for (const e of p.ledger) {
        const k = `${e.user_id}|${e.leave_type_id}`;
        sums.set(k, Math.round(((sums.get(k) ?? 0) + Number(e.delta)) * 100) / 100);
        expect(Number(e.balance_after)).toBeGreaterThanOrEqual(0);
        expect(Number(e.balance_after)).toBe(sums.get(k));
        expect(Number(e.delta)).not.toBe(0);
        last.set(k, e.balance_after);
      }
      for (const b of p.balances) {
        expect(Number(b.balance)).toBe(sums.get(`${b.user_id}|${b.leave_type_id}`));
        expect(Number(b.balance)).toBeGreaterThanOrEqual(0);
      }
      expect(new Set(p.ledger.map((e) => e.source_key)).size).toBe(p.ledger.length);
      expect(new Set(p.notifications.map((x) => x.dedupe_key)).size).toBe(p.notifications.length);
    },
  );

  it("an approval deducts only the paid days, and a cancellation gives them back", () => {
    const p = plan("2026-12-09");
    const cancelled = p.leaveRows.find((r) => r.status === "cancelled")!;
    const rows = p.ledger.filter((e) => e.leave_request_id === cancelled.id);
    expect(rows.map((e) => e.source)).toEqual(["approval", "cancellation"]);
    expect(Number(rows[0]!.delta)).toBe(-Number(rows[1]!.delta));
    const split = p.leaveRows.find((r) => r.status === "approved" && r.unpaid_days > 0)!;
    const approval = p.ledger.find((e) => e.leave_request_id === split.id)!;
    expect(Number(approval.delta)).toBe(-(split.days - split.unpaid_days));
  });

  it("Unpaid leave never touches a balance; HR has balances but no requests", () => {
    const p = plan("2026-12-09");
    expect(p.ledger.some((e) => e.leave_type_id === "tu")).toBe(false);
    expect(p.leaveRows.some((r) => r.user_id === "h")).toBe(false);
    expect(p.balances.some((b) => b.user_id === "h")).toBe(true);
  });

  it("work requests: one pending on a recent holiday, one rejected rest day, none over leave", () => {
    const p = plan("2026-12-09");
    const byStatus = Object.fromEntries(p.workRequests.map((w) => [w.status, w])) as Record<
      string,
      (typeof p.workRequests)[number]
    >;
    expect(Object.keys(byStatus).sort()).toEqual(["pending", "rejected"]);
    expect(byStatus.pending!.classification).toBe("special_non_working_holiday");
    expect(byStatus.pending!.holiday_id).toBeTruthy();
    expect(byStatus.rejected!.classification).toBe("rest_day");
    expect(byStatus.rejected!.holiday_id).toBeNull();
    expect(byStatus.rejected!.decision_reason).toMatch(/\S/);
    for (const w of p.workRequests) {
      const clash = p.leaveRows.some(
        (r) =>
          r.user_id === w.user_id &&
          ["pending", "approved"].includes(r.status) &&
          r.start_date <= w.work_date &&
          w.work_date <= r.end_date,
      );
      expect(clash).toBe(false);
    }
  });
});

describe("TASK-086 — seeder safety", () => {
  it("only knows its own flags", () => {
    expect(parseSeedArgs(["--hosted", "--dry-run"])).toMatchObject({
      hosted: true,
      dryRun: true,
      yes: false,
    });
    expect(parseSeedArgs([]).hosted).toBe(false);
    expect(() => parseSeedArgs(["--hostd"])).toThrow(/unknown option/);
  });

  it("the hosted URL is only ever a Supabase host, with the project user", () => {
    const url = new URL(
      hostedUrl({
        ref: "abc",
        password: "p@ss/word",
        poolerUrl:
          "postgresql://postgres.abc@aws-1-ap-northeast-1.pooler.supabase.com:5432/postgres",
      }),
    );
    expect(url.username).toBe("postgres.abc");
    expect(decodeURIComponent(url.password)).toBe("p@ss/word");
    expect(() =>
      hostedUrl({
        ref: "abc",
        password: "x",
        poolerUrl: "postgresql://u@evil.example.com:5432/db",
      }),
    ).toThrow(/not a Supabase host/);
    expect(() => hostedUrl({ ref: "abc", password: "", poolerUrl: "" })).toThrow(/password/);
  });

  it("checkPeople needs all three accounts, the right roles and the right manager", () => {
    const emails = { employee: "e@x.com", manager: "m@x.com", hr: "h@x.com" };
    const ok = [
      { id: "1", name: "E", email: "E@x.com", role: "employee", manager_id: "2" },
      { id: "2", name: "M", email: "m@x.com", role: "manager", manager_id: "3" },
      { id: "3", name: "H", email: "h@x.com", role: "hr_admin", manager_id: null },
    ];
    expect(checkPeople(ok, emails).employee.id).toBe("1");
    expect(() => checkPeople(ok.slice(0, 2), emails)).toThrow(/no user/);
    expect(() => checkPeople([{ ...ok[0]!, role: "manager" }, ok[1]!, ok[2]!], emails)).toThrow(
      /expected employee/,
    );
    expect(() => checkPeople([{ ...ok[0]!, manager_id: "9" }, ok[1]!, ok[2]!], emails)).toThrow(
      /manager/,
    );
  });
});
