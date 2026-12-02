import type { AnalyticsStore } from "@/lib/analytics/store";
import type { AnalyticsRaw, AnalyticsScope } from "@/lib/analytics/types";
import { mockDb } from "@/lib/data/mock/store";

/** Integer hundredths: sums of two-decimal days never drift (the database sums numeric exactly). */
const cents = (n: number) => Math.round(n * 100);
const fromCents = (c: number) => c / 100;
const year = (iso: string) => new Date(iso).getUTCFullYear();
const monthKey = (date: string) => date.slice(0, 7);

/** Mirrors `allowed_all` in postgres-store.ts. */
function scopePeople(actorId: string, scope: AnalyticsScope): Set<string> {
  const actor = mockDb.users.find((u) => u.id === actorId);
  if (!actor || !actor.isActive) return new Set();
  if (scope === "me") return new Set([actor.id]);
  if (scope === "team") {
    if (actor.role !== "manager" && actor.role !== "hr_admin") return new Set();
    return new Set(mockDb.users.filter((u) => u.managerId === actor.id).map((u) => u.id));
  }
  return actor.role === "hr_admin" ? new Set(mockDb.users.map((u) => u.id)) : new Set();
}

/** AnalyticsStore over the in-memory mock DB (TASK-048) — same rules, same exactness. */
export const memoryAnalyticsStore: AnalyticsStore = {
  async get({ actorId, scope, year: wanted, personId = null }): Promise<AnalyticsRaw> {
    const everyone = scopePeople(actorId, scope);
    if (everyone.size === 0) {
      return {
        people: 0,
        members: [],
        types: [],
        firstYear: null,
        lastYear: null,
        usage: [],
        balance: [],
      };
    }
    // `allowed`: narrowed to the chosen person only when they are in scope (else ignored).
    const allowed = personId && everyone.has(personId) ? new Set([personId]) : everyone;
    const members = mockDb.users
      .filter((u) => everyone.has(u.id))
      .map((u) => ({ id: u.id, name: u.name }))
      .sort(
        (a, b) =>
          a.name.toLowerCase().localeCompare(b.name.toLowerCase()) || a.id.localeCompare(b.id),
      );
    const rows = mockDb.balanceLedger.filter((l) => allowed.has(l.userId));
    const startOf = (requestId: string | null) =>
      requestId ? mockDb.leaveRequests.find((r) => r.id === requestId)?.startDate : undefined;

    const types = mockDb.leaveTypes
      .filter((t) => rows.some((l) => l.leaveTypeId === t.id))
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((t) => ({ id: t.id, name: t.name }));

    const yearsSeen = rows.flatMap((l) => {
      const start = startOf(l.leaveRequestId);
      return [year(l.occurredAt), ...(start ? [Number(start.slice(0, 4))] : [])];
    });

    const usage = new Map<string, number>();
    for (const l of rows) {
      if (l.source !== "approval" && l.source !== "cancellation") continue;
      const start = startOf(l.leaveRequestId);
      if (!start || Number(start.slice(0, 4)) !== wanted) continue;
      const key = `${l.userId}|${l.leaveTypeId}|${monthKey(start)}`;
      usage.set(key, (usage.get(key) ?? 0) - cents(l.delta));
    }

    const balance: AnalyticsRaw["balance"] = [];
    for (let m = 1; m <= 12; m++) {
      const cutoff = Date.UTC(wanted, m, 1); // the first instant of the NEXT month
      const sums = new Map<string, number>();
      for (const l of rows) {
        if (Date.parse(l.occurredAt) < cutoff) {
          sums.set(l.leaveTypeId, (sums.get(l.leaveTypeId) ?? 0) + cents(l.delta));
        }
      }
      for (const [typeId, c] of sums) {
        balance.push({
          typeId,
          month: `${wanted}-${String(m).padStart(2, "0")}`,
          balance: fromCents(c),
        });
      }
    }

    return {
      people: allowed.size,
      members,
      types,
      firstYear: yearsSeen.length ? Math.min(...yearsSeen) : null,
      lastYear: yearsSeen.length ? Math.max(...yearsSeen) : null,
      usage: [...usage].map(([key, c]) => {
        const [userId, typeId, month] = key.split("|") as [string, string, string];
        return { userId, typeId, month, days: fromCents(c) };
      }),
      balance,
    };
  },
};
