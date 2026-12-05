import { beforeEach, describe, expect, it } from "vitest";
import { USER_IDS } from "@/lib/data/mock/fixtures";
import { mockRepository } from "@/lib/data/mock/repository";
import { memoryIdentityChangeStore } from "@/lib/identity-changes/memory-store";
import { createPostgresIdentityChangeStore } from "@/lib/identity-changes/postgres-store";
import { listIdentityEventsTable } from "@/lib/identity-changes/service";
import type { IdentityChangeStore } from "@/lib/identity-changes/store";
import { memorySettingsStore } from "@/lib/settings/memory-store";
import { createPostgresSettingsStore } from "@/lib/settings/postgres-store";
import { listSettingChanges } from "@/lib/settings/service";
import type { SettingsStore } from "@/lib/settings/store";
import { resetMockDb } from "@/lib/data/mock/store";
import { createPostgresRepository } from "@/lib/data/postgres-repository";
import type { LeaveRepository } from "@/lib/data/repositories";
import { TABLE_SORTS, type TableList, type TableRequest } from "@/lib/pagination/offset";
import { memoryUserAdminStore } from "@/lib/users/memory-store";
import { createPostgresUserAdminStore } from "@/lib/users/postgres-store";
import { listUserEvents, listUsersForScreen } from "@/lib/users/service";
import type { UserAdminStore } from "@/lib/users/store";
import { closeAfterEachTest, createTestDb } from "../db/helpers";

/** TASK-073 — Users, user changes, holidays and policies on BOTH stores. */
const track = closeAfterEachTest();

type Backend = {
  repo: LeaveRepository;
  users: UserAdminStore;
  settings: SettingsStore;
  identity: IdentityChangeStore;
};

const request = <L extends TableList>(
  list: L,
  over: Partial<TableRequest<(typeof TABLE_SORTS)[L][number]>> = {},
): TableRequest<(typeof TABLE_SORTS)[L][number]> => ({
  page: 1,
  size: 100,
  sort: TABLE_SORTS[list][0],
  dir: "asc",
  anchor: null,
  ...over,
});

const keyOf = (r: object) => {
  const row = r as { id?: string; userId?: string; leaveTypeId?: string };
  return row.id ?? `${row.userId}:${row.leaveTypeId}`;
};

describe.each([
  [
    "memory",
    async (): Promise<Backend> => {
      resetMockDb();
      return {
        repo: mockRepository,
        users: memoryUserAdminStore,
        settings: memorySettingsStore,
        identity: memoryIdentityChangeStore,
      };
    },
  ],
  [
    "postgres",
    async (): Promise<Backend> => {
      const t = await createTestDb();
      track(t.db);
      return {
        repo: createPostgresRepository(t.sql),
        users: createPostgresUserAdminStore(t.sql),
        settings: createPostgresSettingsStore(t.sql),
        identity: createPostgresIdentityChangeStore(t.sql),
      };
    },
  ],
])("%s", (_name, make) => {
  let b: Backend;
  beforeEach(async () => {
    b = await make();
  });

  it("every sort, both ways, returns every row exactly once across pages", async () => {
    const lists = [
      ["users", (r: TableRequest<never>) => b.users.listUsersTable({}, r)],
      ["userEvents", (r: TableRequest<never>) => b.users.listEventsTable(r)],
      ["holidays", (r: TableRequest<never>) => b.repo.listHolidaysTable(r)],
      ["policies", (r: TableRequest<never>) => b.repo.listPoliciesTable(r)],
      ["resolutionQueue", (r: TableRequest<never>) => b.repo.listResolutionQueueTable(r)],
      ["resolutions", (r: TableRequest<never>) => b.repo.listResolutionsTable("history", r)],
      ["payroll", (r: TableRequest<never>) => b.repo.listPayrollRecordsTable(r)],
      ["work", (r: TableRequest<never>) => b.repo.listAllWorkRequestsTable(r)],
      ["notifications", (r: TableRequest<never>) => b.repo.listNotificationsTable(USER_IDS.ben, r)],
    ] as const;
    for (const [list, fetch] of lists) {
      for (const sort of TABLE_SORTS[list]) {
        for (const dir of ["asc", "desc"] as const) {
          const ask = (page: number, size: number) =>
            fetch({ page, size, sort, dir, anchor: null } as TableRequest<never>);
          const all = await ask(1, 100);
          const ids: string[] = [];
          for (let page = 1; page <= Math.ceil(all.total / 5); page++) {
            ids.push(...(await ask(page, 5)).items.map(keyOf));
          }
          expect(ids, `${list} ${sort} ${dir}`).toEqual(all.items.map(keyOf));
          expect(new Set(ids).size).toBe(all.total);
        }
      }
    }
  });

  it("searches users by part of a name, ignoring case; % and _ are ordinary characters", async () => {
    const found = await b.users.listUsersTable({ q: "REY" }, request("users"));
    expect(found.items.map((u) => u.name)).toEqual(["Ana Reyes"]);
    expect(found.total).toBe(1);
    for (const q of ["%", "_", "\\"]) {
      expect((await b.users.listUsersTable({ q }, request("users"))).total, q).toBe(0);
    }
  });

  it("holidays and policies hold the same rows as the unpaged lists", async () => {
    const ids = (rows: { id: string }[]) => rows.map((r) => r.id).sort();
    const holidays = await b.repo.listHolidaysTable(request("holidays"));
    expect(ids(holidays.items)).toEqual(ids(await b.repo.listHolidays()));
    const policies = await b.repo.listPoliciesTable(request("policies"));
    expect(ids(policies.items)).toEqual(ids(await b.repo.listPolicies()));
  });

  it("settings and identity histories: every sort runs; setting changes page in order", async () => {
    // The migrations may already have recorded a change of their own.
    const before = (await b.settings.listChangesTable(request("settingChanges"))).total;
    for (const [i, key] of (["max_request_days", "resolution_response_days"] as const).entries()) {
      await b.settings.set({ key, value: 7 + i, actorId: USER_IDS.carla });
    }
    for (const sort of TABLE_SORTS.settingChanges) {
      const page = await b.settings.listChangesTable(request("settingChanges", { sort }));
      expect(page.total, sort).toBe(before + 2);
    }
    // By the label shown: "Days to respond…" before "Longest leave request".
    const byLabel = await b.settings.listChangesTable(
      request("settingChanges", { sort: "setting" }),
    );
    const added = ["resolution_response_days", "max_request_days"];
    expect(byLabel.items.map((c) => c.key).filter((k) => added.includes(k))).toEqual(added);
    for (const sort of TABLE_SORTS.identityEvents) {
      const page = await b.identity.listEventsTable(request("identityEvents", { sort }));
      expect(page.items, sort).toEqual([]);
    }
  });

  it("resolution lists hold the same rows as the unpaged lists", async () => {
    const queue = await b.repo.listResolutionQueueTable(request("resolutionQueue"));
    expect(queue.items.map(keyOf).sort()).toEqual(
      (await b.repo.listResolutionQueue()).map(keyOf).sort(),
    );
    expect(queue.newer).toBe(0);
    for (const group of ["awaiting", "declined", "history"] as const) {
      const page = await b.repo.listResolutionsTable(group, request("resolutions"));
      expect(page.total, group).toBe((await b.repo.listResolutions(group)).length);
    }
  });

  it("own lists hold only the person's rows", async () => {
    const mine = await b.repo.listMyWorkRequestsTable(USER_IDS.ana, request("work"));
    expect(mine.items.every((w) => w.userId === USER_IDS.ana)).toBe(true);
    expect(mine.total).toBe((await b.repo.listMyWorkRequests(USER_IDS.ana)).length);
    const inbox = await b.repo.listNotificationsTable(USER_IDS.ben, request("notifications"));
    expect(inbox.items.every((n) => n.recipientId === USER_IDS.ben)).toBe(true);
    expect(inbox.total).toBe((await b.repo.listNotifications(USER_IDS.ben)).length);
  });

  it("the work approval page holds only pending rows the approver may decide", async () => {
    for (const approver of [USER_IDS.ben, USER_IDS.maya, USER_IDS.ana]) {
      const page = await b.repo.listTeamWorkRequestsTable(approver, request("work"));
      const unpaged = await b.repo.listTeamWorkRequests(approver, { status: "pending" });
      expect(page.items.map(keyOf).sort()).toEqual(unpaged.map(keyOf).sort());
      expect(page.total).toBe(unpaged.length);
    }
  });

  it("only HR Admins get the histories", async () => {
    const session = { userId: USER_IDS.ana, role: "employee" as const };
    const provider = {} as never;
    for (const call of [
      () => listSettingChanges(session, request("settingChanges"), { store: b.settings }),
      () => listUserEvents(session, request("userEvents"), { store: b.users }),
      () =>
        listIdentityEventsTable(session, request("identityEvents"), {
          store: b.identity,
          provider,
        }),
    ]) {
      await expect(call()).rejects.toMatchObject({ code: "FORBIDDEN" });
    }
  });

  it("only HR Admins get the users screen data", async () => {
    for (const role of ["employee", "manager"] as const) {
      await expect(
        listUsersForScreen({ role }, {}, request("users"), request("userEvents"), {
          store: b.users,
        }),
      ).rejects.toMatchObject({ code: "FORBIDDEN" });
    }
  });
});
