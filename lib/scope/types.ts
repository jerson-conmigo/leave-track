import type { Role } from "@/lib/data/types";

/**
 * Whose leave a person may look at (TASK-048 Analytics, TASK-049 Calendar) — ONE definition:
 *  - `me`: your own leave. `team`: your direct reports (managers and HR Admins). `org`: everyone
 *    (HR Admins). The scope is decided INSIDE the SQL (lib/scope/people.ts) from the acting user's
 *    own row — never from a caller-supplied id — so a page bug can't widen it.
 */
export const VIEW_SCOPES = ["me", "team", "org"] as const;
export type ViewScope = (typeof VIEW_SCOPES)[number];

/** The views a role may open, the first being its default. */
export const SCOPES_FOR_ROLE: Record<Role, readonly ViewScope[]> = {
  employee: ["me"],
  manager: ["team", "me"],
  hr_admin: ["org", "me"],
};

export const SCOPE_LABEL: Record<ViewScope, string> = {
  me: "My leave",
  team: "My team",
  org: "Organisation",
};
