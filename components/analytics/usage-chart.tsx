"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Tooltip,
  type TooltipContentProps,
  XAxis,
  YAxis,
} from "recharts";
import {
  ChartFrame,
  AXIS_TICK,
  GRID_STROKE,
  TooltipCard,
} from "@/components/analytics/chart-parts";
import { ChartLegend } from "@/components/analytics/chart-legend";
import { ChartTable } from "@/components/analytics/chart-table";
import { CHART_TYPE } from "@/components/analytics/chart-theme";
import { monthInitial, monthLong, viewSubject } from "@/lib/analytics/labels";
import type { AnalyticsView } from "@/lib/analytics/types";

type Row = { index: number; month: string; label: string } & Record<string, number | string>;

/**
 * TASK-048 — leave days by month, stacked by leave type (Recharts). Hover or tap a month for the
 * days per type AND who took them; the same numbers are in the table underneath.
 */
export function UsageChart({ view }: { view: AnalyticsView }) {
  const titleId = "usage-chart-title";
  const descId = "usage-chart-desc";
  const rows: Row[] = view.months.map((month, index) => ({
    index,
    month,
    label: monthInitial(month),
    ...Object.fromEntries(view.usage.map((u) => [u.type.name, u.days[index] ?? 0])),
  }));
  // Names only where more than one person could be behind a bar.
  const showWho = !view.person && view.scope !== "me";

  const tooltip = ({ active, payload }: TooltipContentProps) => {
    const row = active ? (payload?.[0]?.payload as Row | undefined) : undefined;
    if (!row) return null;
    const people = view.monthPeople[row.index] ?? [];
    return (
      <TooltipCard title={monthLong(row.month)}>
        {view.usage.every((u) => (u.days[row.index] ?? 0) === 0) ? (
          <p className="text-muted-foreground">No leave</p>
        ) : (
          <ul>
            {view.usage
              .filter((u) => (u.days[row.index] ?? 0) > 0)
              .map((u) => (
                <li key={u.type.id}>
                  {u.type.name}: {u.days[row.index]} {u.days[row.index] === 1 ? "day" : "days"}
                </li>
              ))}
          </ul>
        )}
        {showWho && people.length > 0 ? (
          <>
            <p className="mt-2 text-xs text-muted-foreground">Who</p>
            <ul>
              {people.map((p) => (
                <li key={p.name}>
                  {p.name}: {p.days}
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </TooltipCard>
    );
  };

  return (
    <figure className="flex flex-col gap-3">
      <figcaption id={titleId} className="text-base font-semibold">
        Leave days by month, {view.year}
        <span className="block text-sm font-normal wrap-anywhere text-muted-foreground">
          {viewSubject(view)}
        </span>
      </figcaption>
      <p className="text-xs text-muted-foreground">
        Approved leave minus cancellations, by the month the leave starts.
      </p>
      <p id={descId} className="text-sm wrap-anywhere">
        {view.usageSummary}
      </p>
      <ChartLegend types={view.types} />
      <ChartFrame labelledBy={titleId} describedBy={descId} height={260}>
        <BarChart
          data={rows}
          accessibilityLayer={false}
          margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
        >
          <CartesianGrid vertical={false} stroke={GRID_STROKE} />
          <XAxis dataKey="label" tickLine={false} axisLine={false} interval={0} tick={AXIS_TICK} />
          <YAxis
            width={32}
            allowDecimals={false}
            tickLine={false}
            axisLine={false}
            tick={AXIS_TICK}
          />
          <Tooltip content={tooltip} cursor={{ fill: "var(--muted)", opacity: 0.5 }} />
          {view.usage.map((u) => (
            <Bar
              key={u.type.id}
              dataKey={u.type.name}
              stackId="days"
              fill={CHART_TYPE[u.type.name].color}
              stroke="var(--card)"
              isAnimationActive={false}
            />
          ))}
        </BarChart>
      </ChartFrame>
      <ChartTable
        caption={`Leave days by month and type, ${view.year} — ${viewSubject(view)}`}
        months={view.months}
        columns={view.usage.map((u) => ({ name: u.type.name, values: u.days }))}
        total={{ label: "Total", values: view.usage.map((u) => u.total) }}
      />
    </figure>
  );
}
