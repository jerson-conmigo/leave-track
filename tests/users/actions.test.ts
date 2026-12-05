import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  createUserAction,
  deactivateUserAction,
  decideIdentityChangeAction,
  overrideNameAction,
  reactivateUserAction,
  updateUserAction,
} from "@/app/(app)/users/actions";
import { USER_IDS } from "@/lib/data/mock/fixtures";
import { mockDb, resetMockDb } from "@/lib/data/mock/store";
import { logger } from "@/lib/logger";
import { memoryUserAdminStore } from "@/lib/users/memory-store";

/**
 * TASK-075 — the HR user-administration server actions: only an HR Admin gets anywhere; refusals
 * are readable and change nothing; success changes the data, records it and refreshes the pages.
 * In-memory store: database-level guards are covered by the store tests, not here.
 */
const session = vi.hoisted(() => ({ current: null as unknown }));
const revalidatePath = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth/session", () => ({ getSession: async () => session.current }));
vi.mock("next/cache", () => ({ revalidatePath }));

const { ana, jordan, ben, maya, carla, priya } = USER_IDS;
const HR = { userId: carla, role: "hr_admin" };
const REQUEST = "90000000-0000-4000-8000-000000000001";
const REFRESHED = [["/users"], ["/audit"], ["/approvals"], ["/profile"]];
const person = (id: string) => mockDb.users.find((u) => u.id === id)!;
const byEmail = (email: string) => mockDb.users.find((u) => u.email === email);
const name = { firstName: "Anna", lastName: "Reyes-Cruz", reason: "Married name" };
const newUser = {
  firstName: "Nia",
  lastName: "Santos",
  email: "nia.santos@leavetrack.test",
  role: "employee",
  managerId: ben,
};

/** A pending name request from `userId`, as the Profile page creates it. */
async function pendingRequest(userId: string) {
  mockDb.identityChangeRequests.push({
    id: REQUEST,
    userId,
    kind: "name",
    status: "pending",
    newEmail: null,
    newFirstName: "Anna",
    newLastName: "Reyes-Cruz",
    reason: "Married name",
    decidedBy: null,
    decidedAt: null,
    decisionReason: null,
    completedAt: null,
    createdAt: "2026-12-01T00:00:00.000Z",
  } as (typeof mockDb.identityChangeRequests)[number]);
}
const request = () => mockDb.identityChangeRequests.find((r) => r.id === REQUEST)!;
/** Everything these actions could change. */
const snapshot = () =>
  structuredClone({
    users: mockDb.users,
    requests: mockDb.identityChangeRequests,
    userEvents: mockDb.userAdminEvents,
    identityEvents: mockDb.identityChangeEvents,
  });

beforeEach(async () => {
  resetMockDb();
  revalidatePath.mockClear();
  vi.restoreAllMocks();
  session.current = HR;
  await pendingRequest(ana);
});

const actions = [
  ["create user", () => createUserAction(newUser)],
  ["update user", () => updateUserAction(ana, { managerId: maya })],
  ["deactivate user", () => deactivateUserAction(ana, {})],
  ["reactivate user", () => reactivateUserAction(jordan)],
  ["decide identity change", () => decideIdentityChangeAction(REQUEST, { decision: "approve" })],
  ["override name", () => overrideNameAction(ana, name)],
] as const;

describe.each(actions)("%s — refused", (label, run) => {
  // Reactivation needs someone deactivated, or it would be refused for that reason instead.
  beforeEach(async () => {
    if (label === "reactivate user") {
      expect(await deactivateUserAction(jordan, {})).toEqual({ success: true });
      revalidatePath.mockClear();
    }
  });

  it("without a session: told it expired, nothing changes", async () => {
    session.current = null;
    const before = snapshot();
    expect(await run()).toMatchObject({ success: false, error: { code: "UNAUTHENTICATED" } });
    expect(snapshot()).toEqual(before);
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it.each([
    ["employee", priya],
    ["manager", ben],
  ])("for a %s: FORBIDDEN, nothing changes, nothing refreshed", async (role, userId) => {
    session.current = { userId, role };
    const before = snapshot();
    expect(await run()).toMatchObject({ success: false, error: { code: "FORBIDDEN" } });
    expect(snapshot()).toEqual(before);
    expect(revalidatePath).not.toHaveBeenCalled();
  });
});

describe("HR Admin — success changes, records who did it, and refreshes", () => {
  const succeeds = async (run: () => Promise<unknown>) => {
    revalidatePath.mockClear();
    expect(await run()).toEqual({ success: true });
    expect(revalidatePath.mock.calls).toEqual(REFRESHED);
  };
  /** The records an action adds, per history: [action, whose, by whom]. */
  async function recorded(run: () => Promise<unknown>) {
    const users = mockDb.userAdminEvents.length;
    const identity = mockDb.identityChangeEvents.length;
    const notes = mockDb.notifications.length;
    await succeeds(run);
    return {
      user: mockDb.userAdminEvents.slice(users).map((e) => [e.action, e.userId, e.actorId]),
      identity: mockDb.identityChangeEvents.slice(identity).map((e) => [e.action, e.actorId]),
      notified: mockDb.notifications.slice(notes).map((n) => [n.type, n.recipientId]),
    };
  }

  it("creates and updates a user, recorded under the HR Admin", async () => {
    const created = await recorded(() => createUserAction(newUser));
    const made = byEmail(newUser.email)!;
    expect(made).toMatchObject({ role: "employee", managerId: ben });
    expect(created.user).toEqual([["created", made.id, carla]]);

    const updated = await recorded(() => updateUserAction(ana, { managerId: maya }));
    expect(person(ana).managerId).toBe(maya);
    expect(updated.user).toEqual([["manager_changed", ana, carla]]);
  });

  it("deactivates a manager, moving their reports, and reactivates — each recorded", async () => {
    const off = await recorded(() => deactivateUserAction(ben, { reassignTo: maya }));
    expect(person(ben).isActive).toBe(false);
    expect(person(ana).managerId).toBe(maya);
    expect(off.user).toContainEqual(["deactivated", ben, carla]);
    expect(off.user).toContainEqual(["manager_changed", ana, carla]);
    expect(off.user.every(([, , actor]) => actor === carla)).toBe(true);

    const on = await recorded(() => reactivateUserAction(ben));
    expect(person(ben).isActive).toBe(true);
    expect(on.user).toEqual([["reactivated", ben, carla]]);
  });

  it("approving a name change: applied, both histories record HR, and Ana is told", async () => {
    const done = await recorded(() => decideIdentityChangeAction(REQUEST, { decision: "approve" }));
    expect(person(ana).name).toBe("Anna Reyes-Cruz");
    expect(request()).toMatchObject({ status: "applied", decidedBy: carla });
    expect(done.identity).toEqual([["applied", carla]]);
    expect(done.user).toEqual([["name_changed", ana, carla]]);
    expect(done.notified).toEqual([["identity_change.decided", ana]]);
  });

  it("rejecting one: unchanged name, the rejection records HR, and Ana is told", async () => {
    const done = await recorded(() =>
      decideIdentityChangeAction(REQUEST, {
        decision: "reject",
        reason: "Send the certificate first",
      }),
    );
    expect(person(ana).name).toBe("Ana Reyes");
    expect(request()).toMatchObject({ status: "rejected", decidedBy: carla });
    expect(done.identity).toEqual([["rejected", carla]]);
    expect(done.user).toEqual([]);
    expect(done.notified).toEqual([["identity_change.decided", ana]]);
  });

  it("overriding a name: changed, recorded under HR, and Ana is told", async () => {
    const done = await recorded(() => overrideNameAction(ana, name));
    expect(person(ana).name).toBe("Anna Reyes-Cruz");
    expect(done.user).toContainEqual(["name_changed", ana, carla]);
    expect(done.user.every(([, , actor]) => actor === carla)).toBe(true);
    expect(done.notified.map(([, who]) => who)).toEqual([ana]);
  });
});

describe("HR Admin — refusals that change nothing", () => {
  const refused = async (run: () => Promise<unknown>, code: string) => {
    const before = snapshot();
    revalidatePath.mockClear();
    expect(await run()).toMatchObject({ success: false, error: { code } });
    expect(snapshot()).toEqual(before);
    expect(revalidatePath).not.toHaveBeenCalled();
  };

  it("invalid new user; changing your own role; demoting someone who still manages", async () => {
    await refused(() => createUserAction({ ...newUser, email: "nope" }), "VALIDATION_ERROR");
    await refused(() => updateUserAction(carla, { role: "employee" }), "FORBIDDEN");
    await refused(() => updateUserAction(ben, { role: "employee" }), "CONFLICT");
  });

  it("deactivating yourself, twice, or a manager with no new manager for their reports", async () => {
    await refused(() => deactivateUserAction(carla, {}), "FORBIDDEN");
    await refused(() => deactivateUserAction(ben, {}), "VALIDATION_ERROR");
    await deactivateUserAction(jordan, {});
    await refused(() => deactivateUserAction(jordan, {}), "CONFLICT");
    await refused(() => reactivateUserAction(ana), "CONFLICT"); // already active
  });

  it("deciding your own request; rejecting without a reason", async () => {
    await refused(
      () => decideIdentityChangeAction(REQUEST, { decision: "reject" }),
      "VALIDATION_ERROR",
    );
    request().userId = carla;
    await refused(() => decideIdentityChangeAction(REQUEST, { decision: "approve" }), "FORBIDDEN");
  });

  it("overriding your own name, an unknown user's, or without a reason", async () => {
    await refused(() => overrideNameAction(carla, name), "FORBIDDEN");
    await refused(
      () => overrideNameAction("00000000-0000-4000-8000-0000000000ff", name),
      "NOT_FOUND",
    );
    await refused(() => overrideNameAction(ana, { ...name, reason: "" }), "VALIDATION_ERROR");
  });

  it("an unexpected failure says nothing internal, and is logged", async () => {
    const log = vi.spyOn(logger, "error").mockImplementation(() => {});
    vi.spyOn(memoryUserAdminStore, "create").mockRejectedValue(new Error("secret internals"));
    const result = await createUserAction(newUser);
    expect(result).toEqual({
      success: false,
      error: { code: "INTERNAL_ERROR", message: "Something went wrong. Please try again." },
    });
    expect(JSON.stringify(result)).not.toContain("secret");
    expect(log).toHaveBeenCalledOnce();
  });
});
