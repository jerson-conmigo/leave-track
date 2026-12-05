import { beforeEach, describe, expect, it, vi } from "vitest";
import { addHolidayAction, removeHolidayAction } from "@/app/(app)/holidays/actions";
import { USER_IDS } from "@/lib/data/mock/fixtures";
import { mockDb, resetMockDb } from "@/lib/data/mock/store";
import { memoryHolidayStore } from "@/lib/holidays/memory-store";
import { logger } from "@/lib/logger";
import { daysFromToday } from "../support/dates";

/**
 * TASK-075 — the holiday server actions: who may use them, what they say when they refuse, what
 * they never leak, and which pages they refresh. (No DATABASE_URL → the in-memory store.)
 */
const session = vi.hoisted(() => ({ current: null as unknown }));
const revalidatePath = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth/session", () => ({ getSession: async () => session.current }));
vi.mock("next/cache", () => ({ revalidatePath }));

const HR = { userId: USER_IDS.carla, role: "hr_admin" };
// Always in the future: a holiday can't be removed on or after its own day.
const DAY = daysFromToday(200);
const live = () => mockDb.holidays.filter((h) => h.removedAt === null);
const named = (name: string) => live().find((h) => h.name === name);

beforeEach(() => {
  resetMockDb();
  revalidatePath.mockClear();
  vi.restoreAllMocks();
  session.current = HR;
});

const add = () => addHolidayAction({ date: DAY, name: "Founders' Day", kind: "company" });
/** A live FUTURE holiday, so only the permission check protects it from removal. */
async function futureHoliday() {
  await memoryHolidayStore.add({
    date: daysFromToday(220),
    name: "Removable",
    kind: "company",
    actorId: USER_IDS.carla,
  });
}
const actions = [
  ["add", add],
  ["remove", () => removeHolidayAction(named("Removable")!.id)],
] as const;

describe.each(actions)("%s holiday — refused", (_name, run) => {
  beforeEach(futureHoliday);

  it("without a session: told it expired, nothing changes", async () => {
    session.current = null;
    const before = structuredClone(mockDb.holidays);
    expect(await run()).toMatchObject({ success: false, error: { code: "UNAUTHENTICATED" } });
    expect(mockDb.holidays).toEqual(before);
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it.each([
    ["employee", USER_IDS.ana],
    ["manager", USER_IDS.ben],
  ])("for a %s: FORBIDDEN, nothing changes, nothing refreshed", async (role, userId) => {
    session.current = { userId, role };
    const before = structuredClone(mockDb.holidays);
    expect(await run()).toMatchObject({ success: false, error: { code: "FORBIDDEN" } });
    expect(mockDb.holidays).toEqual(before);
    expect(revalidatePath).not.toHaveBeenCalled();
  });
});

describe("HR Admin", () => {
  it("adds a holiday and refreshes the calendar and the request form", async () => {
    expect(await add()).toEqual({ success: true });
    expect(named("Founders' Day")).toMatchObject({
      date: DAY,
      kind: "company",
      createdBy: USER_IDS.carla,
    });
    expect(revalidatePath.mock.calls).toEqual([["/holidays"], ["/requests/new"]]);
  });

  it("removes one: it is no longer live, and the same pages are refreshed", async () => {
    await add();
    revalidatePath.mockClear();
    const { id } = named("Founders' Day")!;
    expect(await removeHolidayAction(id)).toEqual({ success: true });
    expect(mockDb.holidays.find((h) => h.id === id)).toMatchObject({ removedBy: USER_IDS.carla });
    expect(named("Founders' Day")).toBeUndefined();
    expect(revalidatePath.mock.calls).toEqual([["/holidays"], ["/requests/new"]]);
  });

  it("gets a readable refusal for bad input and for removing what isn't there", async () => {
    expect(await addHolidayAction({ date: "soon", name: "x", kind: "company" })).toEqual({
      success: false,
      error: { code: "VALIDATION_ERROR", message: "Enter a valid date." },
    });
    expect(await removeHolidayAction("80000000-0000-4000-8000-0000000000ff")).toMatchObject({
      error: { code: "NOT_FOUND" },
    });
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it("an unexpected failure says nothing internal, and is logged", async () => {
    const log = vi.spyOn(logger, "error").mockImplementation(() => {});
    vi.spyOn(memoryHolidayStore, "add").mockRejectedValue(new Error("password=hunter2 at db"));
    const result = await add();
    expect(result).toEqual({
      success: false,
      error: { code: "INTERNAL_ERROR", message: "Something went wrong. Please try again." },
    });
    expect(JSON.stringify(result)).not.toContain("hunter2");
    expect(log).toHaveBeenCalledOnce();
    expect(revalidatePath).not.toHaveBeenCalled();
  });
});
