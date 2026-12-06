import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  policyHistoryAction,
  schedulePolicyAction,
  withdrawPolicyAction,
} from "@/app/(app)/policies/actions";
import { currentPeriod } from "@/lib/accrual/periods";
import { LEAVE_TYPE_IDS, USER_IDS } from "@/lib/data/mock/fixtures";
import { mockDb, resetMockDb } from "@/lib/data/mock/store";
import { logger } from "@/lib/logger";
import { memoryPolicyStore } from "@/lib/policies/memory-store";
import { addMonths } from "@/lib/policies/validation";

/**
 * TASK-075 — the leave-policy server actions. policyHistoryAction's own role check is the only
 * guard before the repository read, so it is tested for every other role.
 */
const session = vi.hoisted(() => ({ current: null as unknown }));
const revalidatePath = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth/session", () => ({ getSession: async () => session.current }));
vi.mock("next/cache", () => ({ revalidatePath }));

const { ana, ben, carla, priya } = USER_IDS;
const { Vacation } = LEAVE_TYPE_IDS;
const HR = { userId: carla, role: "hr_admin" };
const NEXT = addMonths(currentPeriod(new Date()), 2);
const input = { userId: ana, leaveTypeId: Vacation, accrualPerMonth: 2.5, effectiveFrom: NEXT };
const scheduled = () =>
  mockDb.leavePolicyVersions.find(
    (v) => v.userId === ana && v.leaveTypeId === Vacation && v.effectiveFrom === NEXT,
  );

beforeEach(() => {
  resetMockDb();
  revalidatePath.mockClear();
  vi.restoreAllMocks();
  session.current = HR;
});

// Not the person whose policy is changed: "your own policy" would also refuse them.
const others = [
  ["employee", priya],
  ["manager", ben],
] as const;
// Ana's own future rate: not accrued and not the actor's, so only the role check protects it.
const FUTURE = addMonths(NEXT, 1);
const future = () =>
  mockDb.leavePolicyVersions.find((v) => v.userId === ana && v.effectiveFrom === FUTURE)!;
const actions = [
  ["schedule", () => schedulePolicyAction(input)],
  ["withdraw", () => withdrawPolicyAction(future().id)],
  ["history", () => policyHistoryAction(ana, Vacation)],
] as const;

describe.each(actions)("%s — refused", (_name, run) => {
  beforeEach(async () => {
    expect(await schedulePolicyAction({ ...input, effectiveFrom: FUTURE })).toMatchObject({
      success: true,
    });
    revalidatePath.mockClear();
  });

  it("without a session: told it expired, nothing changes", async () => {
    session.current = null;
    const before = structuredClone(mockDb.leavePolicyVersions);
    expect(await run()).toMatchObject({ success: false, error: { code: "UNAUTHENTICATED" } });
    expect(mockDb.leavePolicyVersions).toEqual(before);
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it.each(others)("for a %s: FORBIDDEN, no data, nothing changes", async (role, userId) => {
    session.current = { userId, role };
    const before = structuredClone(mockDb.leavePolicyVersions);
    const result = await run();
    expect(result).toMatchObject({ success: false, error: { code: "FORBIDDEN" } });
    expect(result).not.toHaveProperty("versions");
    expect(mockDb.leavePolicyVersions).toEqual(before);
    expect(revalidatePath).not.toHaveBeenCalled();
  });
});

describe("HR Admin", () => {
  it("schedules a rate, sees it in the history, then withdraws it", async () => {
    expect(await schedulePolicyAction(input)).toMatchObject({ success: true });
    expect(scheduled()).toMatchObject({ accrualPerMonth: 2.5, createdBy: carla });
    expect(revalidatePath.mock.calls).toEqual([["/policies"]]);

    const history = await policyHistoryAction(ana, Vacation);
    expect(history).toMatchObject({ success: true });
    const mine = history.success ? history.versions.find((v) => v.effectiveFrom === NEXT) : null;
    expect(mine).toMatchObject({ accrualPerMonth: 2.5 });

    revalidatePath.mockClear();
    expect(await withdrawPolicyAction(mine!.id)).toEqual({ success: true });
    expect(mockDb.leavePolicyVersions.find((v) => v.id === mine!.id)).toMatchObject({
      withdrawnBy: carla,
    });
    expect(revalidatePath.mock.calls).toEqual([["/policies"]]);
    expect(await withdrawPolicyAction(mine!.id)).toMatchObject({ error: { code: "CONFLICT" } });
  });

  it("gets a readable refusal for a past month, bad input and their own policy", async () => {
    const past = addMonths(currentPeriod(new Date()), -1);
    expect(await schedulePolicyAction({ ...input, effectiveFrom: past })).toMatchObject({
      error: { code: "VALIDATION_ERROR" },
    });
    expect(await schedulePolicyAction({})).toMatchObject({ error: { code: "VALIDATION_ERROR" } });
    expect(await schedulePolicyAction({ ...input, userId: carla })).toMatchObject({
      error: { code: "FORBIDDEN" },
    });
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it("an unexpected failure says nothing internal, and is logged", async () => {
    const log = vi.spyOn(logger, "error").mockImplementation(() => {});
    vi.spyOn(memoryPolicyStore, "ownerOf").mockRejectedValue(new Error("secret internals"));
    const result = await withdrawPolicyAction(mockDb.leavePolicyVersions[0]!.id);
    expect(result).toMatchObject({ success: false, error: { code: "INTERNAL_ERROR" } });
    expect(JSON.stringify(result)).not.toContain("secret");
    expect(log).toHaveBeenCalledOnce();
  });
});
