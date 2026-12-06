import {
  Banknote,
  BriefcaseBusiness,
  CalendarDays,
  CalendarPlus,
  CalendarRange,
  ChartColumn,
  ClipboardCheck,
  LayoutDashboard,
  ListChecks,
  type LucideIcon,
  Scale,
  Settings,
  ScrollText,
  SlidersHorizontal,
  UsersRound,
  Wallet,
} from "lucide-react";
import { canAccess } from "@/lib/auth/roles";
import type { Role } from "@/lib/data/types";

export type NavItem = { href: string; label: string; icon: LucideIcon; group: "me" | "manage" };

export const NAV_ITEMS: readonly NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, group: "me" },
  { href: "/requests/new", label: "New request", icon: CalendarPlus, group: "me" },
  { href: "/requests", label: "My requests", icon: ListChecks, group: "me" },
  { href: "/balance", label: "Balance", icon: Wallet, group: "me" },
  { href: "/work-requests", label: "Weekend & holiday work", icon: BriefcaseBusiness, group: "me" }, // TASK-038 B
  { href: "/calendar", label: "Calendar", icon: CalendarRange, group: "me" }, // TASK-049
  { href: "/analytics", label: "Analytics", icon: ChartColumn, group: "me" }, // TASK-048
  { href: "/approvals", label: "Approvals", icon: ClipboardCheck, group: "manage" },
  { href: "/audit", label: "Audit report", icon: ScrollText, group: "manage" },
  { href: "/policies", label: "Leave policies", icon: SlidersHorizontal, group: "manage" },
  { href: "/holidays", label: "Holidays", icon: CalendarDays, group: "manage" }, // TASK-038
  { href: "/payroll", label: "Payroll", icon: Banknote, group: "manage" }, // TASK-038 Phase B
  { href: "/resolutions", label: "Resolutions", icon: Scale, group: "manage" },
  { href: "/users", label: "Users", icon: UsersRound, group: "manage" }, // TASK-043
  { href: "/settings", label: "Settings", icon: Settings, group: "manage" }, // TASK-040
];

/**
 * TASK-045 (Phase D) — pages for your OWN leave. Hidden (and refused by their page guard) when
 * nobody can approve your requests (has_approver false, e.g. the only HR Admin).
 */
export const REQUESTER_HREFS: readonly string[] = [
  "/requests/new",
  "/requests",
  "/balance",
  "/work-requests",
];

/**
 * Nav visibility derives from the same ROUTE_ACCESS matrix the proxy enforces, plus (TASK-045)
 * whether anyone can approve this person's requests.
 */
export function navItemsFor(role: Role, opts: { canRequest?: boolean } = {}): NavItem[] {
  const canRequest = opts.canRequest ?? true;
  return NAV_ITEMS.filter(
    (item) => canAccess(item.href, role) && (canRequest || !REQUESTER_HREFS.includes(item.href)),
  );
}

/** Most specific match wins, so /requests/new doesn't also light up /requests. */
export function activeHref(pathname: string, items: readonly NavItem[]): string | undefined {
  return items
    .filter((i) => pathname === i.href || pathname.startsWith(`${i.href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;
}
