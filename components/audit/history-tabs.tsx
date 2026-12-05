import Link from "next/link";
import { listHref } from "@/components/filters/list-pager";
import { cn } from "@/lib/utils";

export const HISTORY_TABS = [
  { id: "settings", label: "Settings changes" },
  { id: "users", label: "User changes" },
  { id: "identity", label: "Identity changes" },
] as const;
export type HistoryTab = (typeof HISTORY_TABS)[number]["id"];

export function parseHistoryTab(value: unknown): HistoryTab {
  return HISTORY_TABS.some((t) => t.id === value) ? (value as HistoryTab) : "settings";
}

/**
 * TASK-073 — one change history at a time on /audit. Each tab is a link; `params` is the rest of
 * the page's view, WITHOUT this section's page and sorting, so a new tab starts at page 1.
 */
export function HistoryTabs({
  current,
  params,
  hash,
}: {
  current: HistoryTab;
  params: Record<string, string | undefined>;
  hash: string;
}) {
  return (
    <nav aria-label="Change history">
      <ul className="flex flex-wrap gap-2">
        {HISTORY_TABS.map((t) => {
          const active = t.id === current;
          return (
            <li key={t.id}>
              <Link
                href={listHref(
                  "/audit",
                  { ...params, history: t.id === "settings" ? undefined : t.id },
                  hash,
                )}
                scroll={false}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-11 items-center rounded-md border px-3 text-sm font-medium transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "bg-card text-foreground hover:bg-accent hover:text-accent-foreground",
                )}
              >
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
