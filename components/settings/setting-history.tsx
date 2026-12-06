"use client";

import { History } from "lucide-react";
import { EmptyState } from "@/components/leave/empty-state";
import { SortableTable, type Column } from "@/components/table/sortable-table";
import type { TableNav } from "@/components/table/table-nav";
import { formatDateTime } from "@/lib/format";
import { formatSettingValue } from "@/lib/settings/format";
import { SETTING_DEFINITIONS, type SettingChange, type SettingKey } from "@/lib/settings/types";

const labelOf = (key: string) => SETTING_DEFINITIONS[key as SettingKey]?.label ?? key;

/** TASK-040 (AC2) — the settings history: who changed what, from → to, when (newest first). */
export function SettingHistory({
  changes,
  title = "Recent changes",
  className = "mt-10",
  nav,
  before,
  after,
}: {
  changes: SettingChange[];
  /** "Recent changes" on /settings; "Settings changes" on /audit (TASK-040, D4). */
  title?: string;
  className?: string;
  nav: TableNav;
  /** Notices and sorting above the list, paging below it. */
  before?: React.ReactNode;
  after?: React.ReactNode;
}) {
  const headingId = title.toLowerCase().replace(/\W+/g, "-");
  const columns: Column<SettingChange>[] = [
    { id: "when", header: "When", cell: (c) => formatDateTime(c.changedAt) },
    { id: "setting", header: "Setting", className: "font-medium", cell: (c) => labelOf(c.key) },
    {
      id: "change",
      header: "Change",
      cell: (c) =>
        `${formatSettingValue(c.key, c.oldValue)} → ${formatSettingValue(c.key, c.newValue)}`,
    },
    { id: "by", header: "By", cell: (c) => c.changedByName ?? "System" },
  ];

  return (
    <section aria-labelledby={headingId} className={`flex flex-col gap-3 ${className}`}>
      <h2 id={headingId} className="text-lg font-semibold">
        {title}
      </h2>
      {before}
      {changes.length === 0 ? (
        <EmptyState
          icon={History}
          title="No changes yet"
          description="Every change to a setting is recorded here, with who made it."
        />
      ) : (
        <>
          <ul aria-label="Recent setting changes" className="flex flex-col gap-2 md:hidden">
            {changes.map((c) => (
              <li key={c.id} className="rounded-lg border bg-card p-3 text-sm shadow-xs">
                <p className="font-medium">{labelOf(c.key)}</p>
                <p>
                  {formatSettingValue(c.key, c.oldValue)} → {formatSettingValue(c.key, c.newValue)}
                </p>
                <p className="text-xs text-muted-foreground">
                  {c.changedByName ?? "System"} · {formatDateTime(c.changedAt)}
                </p>
              </li>
            ))}
          </ul>
          <div className="hidden rounded-lg border bg-card shadow-xs md:block">
            <SortableTable
              label="Recent setting changes"
              columns={columns}
              rows={changes}
              nav={nav}
            />
          </div>
        </>
      )}
      {after}
    </section>
  );
}
