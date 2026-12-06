import { mockDb } from "@/lib/data/mock/store";
import type { ViewScope } from "@/lib/scope/types";

/**
 * Mirrors `allowed_all` in lib/scope/people.ts over the in-memory mock DB (shared by the Analytics
 * and Calendar memory stores). Empty when the actor isn't entitled to the scope or is inactive.
 */
export function scopePeople(actorId: string, scope: ViewScope): Set<string> {
  const actor = mockDb.users.find((u) => u.id === actorId);
  if (!actor || !actor.isActive) return new Set();
  if (scope === "me") return new Set([actor.id]);
  if (scope === "team") {
    if (actor.role !== "manager" && actor.role !== "hr_admin") return new Set();
    return new Set(mockDb.users.filter((u) => u.managerId === actor.id).map((u) => u.id));
  }
  return actor.role === "hr_admin" ? new Set(mockDb.users.map((u) => u.id)) : new Set();
}
