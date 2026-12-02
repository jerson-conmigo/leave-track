import type { AnalyticsScope, AnalyticsView } from "@/lib/analytics/types";

/**
 * TASK-048 — wording shared by the page and the (client) chart components. No dependencies, so a
 * client bundle can import it without pulling in the service.
 */
export const SCOPE_LABEL: Record<AnalyticsScope, string> = {
  me: "My leave",
  team: "My team",
  org: "Organisation",
};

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
const SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** `2026-03` → `March 2026`, `Mar`, `M`. */
export const monthLong = (key: string) =>
  `${MONTH_NAMES[Number(key.slice(5, 7)) - 1] ?? key} ${key.slice(0, 4)}`;
export const monthShort = (key: string) => SHORT[Number(key.slice(5, 7)) - 1] ?? key;
export const monthInitial = (key: string) => monthShort(key).slice(0, 1);

/** WHOSE figures these are, in words: a named person, "Your leave", or the group and its size. */
export function viewSubject(
  view: Pick<AnalyticsView, "scope" | "person" | "people">,
  /** Optional extra clause, e.g. the scope's size. */
): string {
  if (view.person) return view.person.name;
  if (view.scope === "me") return "Your leave";
  return `${SCOPE_LABEL[view.scope]} · ${view.people} ${view.people === 1 ? "person" : "people"}`;
}
