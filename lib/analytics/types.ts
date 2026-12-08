import type { LeaveTypeName } from "@/lib/data/types";
import { VIEW_SCOPES, type ViewScope } from "@/lib/scope/types";

/**
 * TASK-048 (US-21) — leave analytics from the balance ledger.
 *  - `me`: your own leave. `team`: your direct reports (managers). `org`: everyone (HR Admins).
 * The scope is decided INSIDE the SQL from the acting user's own row (never from a caller-supplied
 * id), so a page bug can't widen it.
 */
export const ANALYTICS_SCOPES = VIEW_SCOPES;
export type AnalyticsScope = ViewScope;

export type AnalyticsLeaveType = { id: string; name: LeaveTypeName };
/** Someone in the viewer's scope — named, so a manager or HR knows whose leave they're looking at. */
export type AnalyticsMember = { id: string; name: string };

/** What a store returns: sparse, exact to two decimals, nothing shaped for display. */
export type AnalyticsRaw = {
  /** People the figures cover: the scope, or just the chosen person (0 = not entitled). */
  people: number;
  /** EVERYONE in the viewer's scope (for the person picker), by name — whatever person is chosen. */
  members: AnalyticsMember[];
  /** Leave types with any ledger activity in scope (any year). */
  types: AnalyticsLeaveType[];
  /** First and last calendar year with activity in scope (null = none). */
  firstYear: number | null;
  lastYear: number | null;
  /** Days of leave taken: approvals net of cancellations, per person, by the month the LEAVE starts (a date, no zone). */
  usage: { userId: string; typeId: string; month: string; days: number }[];
  /** Balance at the END of each month = the sum of every ledger delta up to then (everyone covered). */
  balance: { typeId: string; month: string; balance: number }[];
};

/** What the page draws. */
export type AnalyticsView = {
  scope: AnalyticsScope;
  availableScopes: AnalyticsScope[];
  year: number;
  years: number[];
  /** People the figures cover. */
  people: number;
  /** Everyone in the viewer's scope — the person picker's options. */
  members: AnalyticsMember[];
  /** The one person the figures are narrowed to (null = everyone in the view). */
  person: AnalyticsMember | null;
  /** `YYYY-MM` for the 12 months of `year`. */
  months: string[];
  types: AnalyticsLeaveType[];
  usage: { type: AnalyticsLeaveType; days: number[]; total: number }[];
  /** null = a month that hasn't ended yet. */
  balance: { type: AnalyticsLeaveType; balance: (number | null)[] }[];
  monthTotals: number[];
  /** Who took leave in each month (most days first) — for tooltips; names, never ids. */
  monthPeople: { name: string; days: number }[][];
  /** Each person's days for the year by leave type, most days first (only people with leave). */
  byPerson: {
    userId: string;
    name: string;
    /** Days per leave type, in `types` order. */
    days: number[];
    total: number;
  }[];
  totalDays: number;
  /** No ledger activity at all in scope. */
  empty: boolean;
  usageSummary: string;
  balanceSummary: string;
  /** Plain-language summary of the by-person chart. */
  personSummary: string;
};
