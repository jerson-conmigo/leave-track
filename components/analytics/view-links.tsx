import Link from "next/link";
import type { AnalyticsView } from "@/lib/analytics/types";
import { cn } from "@/lib/utils";

const link =
  "inline-flex min-h-11 items-center rounded-md border px-3 text-sm md:min-h-9 focus-visible:outline-2 focus-visible:outline-offset-2";

/**
 * TASK-048 — choose a year. Plain links: works without JS, and `aria-current` marks the current
 * choice. (TASK-083: the view — My leave / My team / Organisation — is the page's tabs.) The
 * person is kept when you change the year; changing the view drops it.
 */
export function YearLinks({
  view,
}: {
  view: Pick<AnalyticsView, "scope" | "year" | "years" | "person">;
}) {
  if (view.years.length < 2) return null;
  const href = (y: number) =>
    `/analytics?view=${view.scope}&year=${y}${view.person ? `&person=${view.person.id}` : ""}`;
  return (
    <nav aria-label="Year" className="flex flex-wrap gap-2">
      {view.years.map((y) => (
        <Link
          key={y}
          href={href(y)}
          aria-current={y === view.year ? "page" : undefined}
          className={cn(
            link,
            y === view.year && "border-primary bg-primary text-primary-foreground",
          )}
        >
          {y}
        </Link>
      ))}
    </nav>
  );
}
