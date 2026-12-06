import Link from "next/link";
import { SCOPE_LABEL } from "@/lib/analytics/labels";
import type { AnalyticsScope } from "@/lib/analytics/types";
import { cn } from "@/lib/utils";

const link =
  "inline-flex min-h-11 items-center rounded-md border px-3 text-sm md:min-h-9 focus-visible:outline-2 focus-visible:outline-offset-2";

/**
 * TASK-048 — choose a view (My leave / My team / Organisation) and a year. Plain links: the page
 * is server-rendered, works without JS, and `aria-current` marks the current choice.
 */
export function ViewLinks({
  scope,
  scopes,
  year,
  years,
  personId,
}: {
  scope: AnalyticsScope;
  scopes: AnalyticsScope[];
  year: number;
  years: number[];
  /** Kept when you change the year; dropped when you change the view (they're in one view only). */
  personId?: string | null;
}) {
  const href = (s: AnalyticsScope, y: number, keepPerson = false) =>
    `/analytics?view=${s}&year=${y}${keepPerson && personId ? `&person=${personId}` : ""}`;
  const current = "border-primary bg-primary text-primary-foreground";
  return (
    <div className="flex flex-col gap-3">
      {scopes.length > 1 ? (
        <nav aria-label="View" className="flex flex-wrap gap-2">
          {scopes.map((s) => (
            <Link
              key={s}
              href={href(s, year)}
              aria-current={s === scope ? "page" : undefined}
              className={cn(link, s === scope && current)}
            >
              {SCOPE_LABEL[s]}
            </Link>
          ))}
        </nav>
      ) : null}
      {years.length > 1 ? (
        <nav aria-label="Year" className="flex flex-wrap gap-2">
          {years.map((y) => (
            <Link
              key={y}
              href={href(scope, y, true)}
              aria-current={y === year ? "page" : undefined}
              className={cn(link, y === year && current)}
            >
              {y}
            </Link>
          ))}
        </nav>
      ) : null}
    </div>
  );
}
