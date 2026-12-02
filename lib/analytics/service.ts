import type { Session } from "@/lib/auth/session";
import type { AnalyticsStore } from "@/lib/analytics/store";
import { type AnalyticsScope, type AnalyticsView } from "@/lib/analytics/types";
import { parseAnalyticsParams } from "@/lib/analytics/validation";
import { LEAVE_TYPE_NAMES, type Role } from "@/lib/data/types";

/** The views a role may open, the first being its default. */
export const SCOPES_FOR_ROLE: Record<Role, readonly AnalyticsScope[]> = {
  employee: ["me"],
  manager: ["team", "me"],
  hr_admin: ["org", "me"],
};

export { SCOPE_LABEL } from "@/lib/analytics/labels";

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const round2 = (n: number) => Math.round(n * 100) / 100;
const days = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;
const monthKeys = (year: number) =>
  Array.from({ length: 12 }, (_, i) => `${year}-${String(i + 1).padStart(2, "0")}`);

export type AnalyticsDeps = { store: AnalyticsStore; now?: Date };

/**
 * TASK-048 (US-21) — what to draw for this person. The scope comes from their ROLE (and an
 * optional `?view=` they may use); a view their role can't open falls back to its default, and
 * the store re-checks it in SQL. `?person=` only NARROWS to one person inside that scope (the
 * store ignores anyone outside it). Every number is the store's — filled to 12 months, never
 * recomputed from anything but the ledger. Names come from the viewer's own scope, so a manager
 * or HR Admin always knows whose leave a figure is.
 */
export async function loadAnalytics(
  session: Pick<Session, "userId" | "role">,
  rawParams: { view?: unknown; year?: unknown; person?: unknown },
  deps: AnalyticsDeps,
): Promise<AnalyticsView> {
  const now = deps.now ?? new Date();
  const currentYear = now.getUTCFullYear();
  const currentMonth = `${currentYear}-${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
  const params = parseAnalyticsParams(rawParams);
  const available = [...SCOPES_FOR_ROLE[session.role]];
  const scope = params.view && available.includes(params.view) ? params.view : available[0]!;
  const year = params.year ?? currentYear;

  const raw = await deps.store.get({
    actorId: session.userId,
    scope,
    year,
    personId: params.person ?? null,
  });

  const nameOf = new Map(raw.members.map((m) => [m.id, m.name]));
  // The chosen person counts only if they are in this scope (the store ignored them otherwise).
  const person =
    params.person && nameOf.has(params.person)
      ? { id: params.person, name: nameOf.get(params.person)! }
      : null;

  const months = monthKeys(year);
  const types = [...raw.types].sort(
    (a, b) => LEAVE_TYPE_NAMES.indexOf(a.name) - LEAVE_TYPE_NAMES.indexOf(b.name),
  );
  const sum = (rows: { days: number }[]) => round2(rows.reduce((a, r) => a + r.days, 0));

  const usage = types.map((type) => {
    const perMonth = months.map((m) =>
      sum(raw.usage.filter((u) => u.typeId === type.id && u.month === m)),
    );
    return { type, days: perMonth, total: round2(perMonth.reduce((a, b) => a + b, 0)) };
  });
  const balance = types.map((type) => ({
    type,
    balance: months.map((m) =>
      m > currentMonth // a month that hasn't ended yet
        ? null
        : round2(raw.balance.find((b) => b.typeId === type.id && b.month === m)?.balance ?? 0),
    ),
  }));
  const monthTotals = months.map((_, i) => round2(usage.reduce((s, u) => s + u.days[i]!, 0)));
  const totalDays = round2(monthTotals.reduce((a, b) => a + b, 0));

  // Who took leave in each month (all types together), most days first.
  const monthPeople = months.map((m) => {
    const perPerson = new Map<string, number>();
    for (const u of raw.usage) {
      if (u.month === m) perPerson.set(u.userId, (perPerson.get(u.userId) ?? 0) + u.days);
    }
    return [...perPerson]
      .map(([id, d]) => ({ name: nameOf.get(id) ?? "Someone", days: round2(d) }))
      .filter((p) => p.days > 0)
      .sort((a, b) => b.days - a.days || a.name.localeCompare(b.name));
  });

  // Each person's year by leave type, most days first.
  const byPerson = [...new Set(raw.usage.map((u) => u.userId))]
    .map((userId) => {
      const perType = types.map((t) =>
        sum(raw.usage.filter((u) => u.userId === userId && u.typeId === t.id)),
      );
      return {
        userId,
        name: nameOf.get(userId) ?? "Someone",
        days: perType,
        total: round2(perType.reduce((a, b) => a + b, 0)),
      };
    })
    .filter((p) => p.total > 0)
    .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));

  const firstYear = raw.firstYear ?? currentYear;
  const lastYear = Math.max(raw.lastYear ?? currentYear, currentYear);
  const years = Array.from({ length: lastYear - firstYear + 1 }, (_, i) => firstYear + i);
  if (!years.includes(year)) years.push(year);
  years.sort((a, b) => a - b);

  const who = person?.name ?? null;
  return {
    scope,
    availableScopes: available,
    year,
    years,
    people: raw.people,
    members: raw.members,
    person,
    months,
    types,
    usage,
    balance,
    monthTotals,
    monthPeople,
    byPerson,
    totalDays,
    empty: raw.types.length === 0,
    usageSummary: usageSummary(usage, monthTotals, monthPeople, totalDays, year, who),
    balanceSummary: balanceSummary(balance, months, currentMonth, year, who),
    personSummary: personSummary(byPerson, year),
  };
}

function usageSummary(
  usage: AnalyticsView["usage"],
  monthTotals: number[],
  monthPeople: AnalyticsView["monthPeople"],
  totalDays: number,
  year: number,
  who: string | null,
): string {
  const subject = who ?? "Leave";
  if (totalDays === 0) {
    return who
      ? `${who} has no leave days recorded for ${year}.`
      : `No leave days are recorded for ${year}.`;
  }
  const peak = monthTotals.indexOf(Math.max(...monthTotals));
  const byType = usage
    .filter((u) => u.total > 0)
    .map((u) => `${u.type.name} ${days(u.total)}`)
    .join(", ");
  const names = who
    ? ""
    : monthPeople[peak]!.length > 1
      ? ` (${monthPeople[peak]!.map((p) => `${p.name} ${p.days}`).join(", ")})`
      : monthPeople[peak]!.length === 1
        ? ` (${monthPeople[peak]![0]!.name})`
        : "";
  return `${subject === "Leave" ? "" : `${subject}: `}${days(totalDays)} of leave in ${year}: ${byType}. The busiest month is ${MONTH_NAMES[peak]} with ${days(monthTotals[peak]!)}${names}.`;
}

function balanceSummary(
  balance: AnalyticsView["balance"],
  months: string[],
  currentMonth: string,
  year: number,
  who: string | null,
): string {
  if (balance.length === 0) return `No balances are recorded for ${year}.`;
  const last = months.filter((m) => m <= currentMonth).length - 1;
  if (last < 0) return `No month of ${year} has ended yet.`;
  const parts = balance.map((b) => `${b.type.name} ${days(b.balance[last] ?? 0)}`);
  return `${who ? `${who}: balance` : "Balance"} at the end of ${MONTH_NAMES[last]} ${year}: ${parts.join(", ")}.`;
}

function personSummary(byPerson: AnalyticsView["byPerson"], year: number): string {
  if (byPerson.length === 0) return `Nobody has leave days recorded for ${year}.`;
  const top = byPerson
    .slice(0, 3)
    .map((p) => `${p.name} ${days(p.total)}`)
    .join(", ");
  return `Most leave in ${year}: ${top}.${byPerson.length > 3 ? ` ${byPerson.length} people in all.` : ""}`;
}
