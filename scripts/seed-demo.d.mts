import type { DemoPlan } from "./lib/demo-plan.mjs";
export function checkPeople(
  found: { id: string; name: string; email: string; role: string; manager_id: string | null }[],
  emails: { employee: string; manager: string; hr: string },
): Record<"employee" | "manager" | "hr", { id: string; name: string; managerId: string | null }>;
export function writePlan(
  plan: DemoPlan,
  io: {
    query(text: string): Promise<unknown[]>;
    insert(table: string, rows: Record<string, unknown>[], cols: string[]): Promise<unknown>;
  },
): Promise<void>;
export function ioFor(tx: unknown): {
  query(text: string): Promise<unknown[]>;
  insert(table: string, rows: Record<string, unknown>[], cols: string[]): Promise<unknown>;
};
