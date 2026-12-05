import { describe, expect, it } from "vitest";
import { LEAVE_TYPE_IDS, USER_IDS } from "@/lib/data/mock/fixtures";
import type { LeavePolicyVersion } from "@/lib/data/types";
import { rateAt, ratesAt } from "@/lib/policies/rates";
import { closeAfterEachTest, createTestDb } from "../db/helpers";

/**
 * TASK-039 — the ONE rate resolver: lib/policies/rates.ts and public.policy_rates_at /
 * policy_rate_at must agree for every month of a version history (baseline, later versions,
 * a withdrawn one, a pair with nothing in effect yet).
 */
const { ana, sam } = USER_IDS;
const { Vacation, Sick } = LEAVE_TYPE_IDS;
const track = closeAfterEachTest(); // B30

type V = Pick<
  LeavePolicyVersion,
  "userId" | "leaveTypeId" | "accrualPerMonth" | "effectiveFrom" | "withdrawnAt"
>;
const HISTORY: V[] = [
  {
    userId: ana,
    leaveTypeId: Vacation,
    accrualPerMonth: 1.25,
    effectiveFrom: "2000-01-01",
    withdrawnAt: null,
  },
  {
    userId: ana,
    leaveTypeId: Vacation,
    accrualPerMonth: 2,
    effectiveFrom: "2027-01-01",
    withdrawnAt: null,
  },
  {
    userId: ana,
    leaveTypeId: Vacation,
    accrualPerMonth: 9,
    effectiveFrom: "2027-02-01",
    withdrawnAt: "2026-11-20T00:00:00Z",
  },
  {
    userId: ana,
    leaveTypeId: Vacation,
    accrualPerMonth: 0.5,
    effectiveFrom: "2027-03-01",
    withdrawnAt: null,
  },
  {
    userId: sam,
    leaveTypeId: Sick,
    accrualPerMonth: 1.1,
    effectiveFrom: "2027-02-01",
    withdrawnAt: null,
  },
];
const MONTHS = ["2026-12-01", "2027-01-01", "2027-02-01", "2027-03-01", "2027-06-01"];

describe("rateAt / ratesAt (TypeScript)", () => {
  it("the latest live version on or before the month; withdrawn ignored; null before the first", () => {
    expect(MONTHS.map((m) => rateAt(HISTORY, ana, Vacation, m))).toEqual([1.25, 2, 2, 0.5, 0.5]);
    expect(MONTHS.map((m) => rateAt(HISTORY, sam, Sick, m))).toEqual([null, null, 1.1, 1.1, 1.1]);
    // A version in a later month never changes an earlier one.
    expect(rateAt(HISTORY, ana, Vacation, "2026-12-01")).toBe(1.25);
  });
});

describe("TypeScript and SQL resolve every month identically", () => {
  it("policy_rates_at / policy_rate_at match ratesAt / rateAt", async () => {
    const { db } = await createTestDb();
    track(db);
    // The seed's baselines (2000-01-01) are already there; add the later versions. The withdrawn
    // one is inserted, then withdrawn (the only permitted update).
    for (const v of HISTORY.filter((h) => h.effectiveFrom !== "2000-01-01")) {
      const [row] = (
        await db.query<{ id: string }>(
          `insert into leave_policy_versions (user_id, leave_type_id, accrual_per_month, effective_from)
           values ($1, $2, $3, $4::date) returning id`,
          [v.userId, v.leaveTypeId, v.accrualPerMonth, v.effectiveFrom],
        )
      ).rows;
      if (v.withdrawnAt) {
        await db.query(
          `update leave_policy_versions set withdrawn_at = now(), withdrawn_by = $2 where id = $1`,
          [row!.id, ana],
        );
      }
    }
    const all = (
      await db.query<{
        user_id: string;
        leave_type_id: string;
        accrual_per_month: string;
        effective_from: string;
        withdrawn_at: string | null;
      }>(
        `select user_id, leave_type_id, accrual_per_month::text, effective_from::text, withdrawn_at::text
           from leave_policy_versions`,
      )
    ).rows.map((r) => ({
      userId: r.user_id,
      leaveTypeId: r.leave_type_id,
      accrualPerMonth: Number(r.accrual_per_month),
      effectiveFrom: r.effective_from,
      withdrawnAt: r.withdrawn_at,
    }));
    const key = (r: { userId: string; leaveTypeId: string }) => `${r.userId}:${r.leaveTypeId}`;
    for (const month of MONTHS) {
      const sql = (
        await db.query<{ user_id: string; leave_type_id: string; accrual_per_month: string }>(
          `select user_id, leave_type_id, accrual_per_month::text from public.policy_rates_at($1::date)`,
          [month],
        )
      ).rows
        .map((r) => ({
          userId: r.user_id,
          leaveTypeId: r.leave_type_id,
          accrualPerMonth: Number(r.accrual_per_month),
        }))
        .sort((a, b) => key(a).localeCompare(key(b)));
      const ts = ratesAt(all, month).sort((a, b) => key(a).localeCompare(key(b)));
      expect(sql, month).toEqual(ts);
      const one = await db.query<{ r: string | null }>(
        `select public.policy_rate_at($1, $2, $3::date)::text r`,
        [ana, Vacation, month],
      );
      expect(one.rows[0]!.r === null ? null : Number(one.rows[0]!.r), month).toBe(
        rateAt(all, ana, Vacation, month),
      );
    }
  });
});
