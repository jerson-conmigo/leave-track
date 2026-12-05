"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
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
import { CHART_TYPE, MarkerShape, type Marker } from "@/components/analytics/chart-theme";
import { monthInitial, monthLong, viewSubject } from "@/lib/analytics/labels";
import type { AnalyticsView } from "@/lib/analytics/types";

type Row = { index: number; month: string; label: string } & Record<string, number | string | null>;

/** A line's point: a different shape per leave type (circle / square / triangle / diamond). */
function shapedDot(shape: Marker, color: string) {
  return function Dot({ cx, cy, value }: { cx?: number; cy?: number; value?: unknown }) {
    if (typeof cx !== "number" || typeof cy !== "number" || value === null || value === undefined) {
      return <g />;
    }
    return <MarkerShape shape={shape} x={cx} y={cy} color={color} />;
  };
}

/**
 * TASK-048 — balance at the end of each month, one line per leave type (Recharts), for everyone
 * the view covers (or the chosen person). Hover or tap a month for the exact balances.
 */
export function BalanceChart({ view }: { view: AnalyticsView }) {
  const titleId = "balance-chart-title";
  const descId = "balance-chart-desc";
  const rows: Row[] = view.months.map((month, index) => ({
    index,
    month,
    label: monthInitial(month),
    ...Object.fromEntries(view.balance.map((b) => [b.type.name, b.balance[index] ?? null])),
  }));

  const tooltip = ({ active, payload }: TooltipContentProps) => {
    const row = active ? (payload?.[0]?.payload as Row | undefined) : undefined;
    if (!row) return null;
    return (
      <TooltipCard title={monthLong(row.month)}>
        <ul>
          {view.balance.map((b) => {
            const v = b.balance[row.index];
            return (
              <li key={b.type.id}>
                {b.type.name}:{" "}
                {v === null || v === undefined ? "not yet" : `${v} ${v === 1 ? "day" : "days"}`}
              </li>
            );
          })}
        </ul>
      </TooltipCard>
    );
  };

  return (
    <figure className="flex flex-col gap-3">
      <figcaption id={titleId} className="text-base font-semibold">
        Balance at the end of each month, {view.year}
        <span className="block text-sm font-normal wrap-anywhere text-muted-foreground">
          {viewSubject(view)}
        </span>
      </figcaption>
      <p className="text-xs text-muted-foreground">
        {view.person
          ? "This person's balance."
          : view.scope === "me"
            ? "Your balance."
            : "Everyone in this view added together."}{" "}
        Months that haven&apos;t ended yet are left out.
      </p>
      <p id={descId} className="text-sm wrap-anywhere">
        {view.balanceSummary}
      </p>
      <ChartLegend types={view.types} />
      <ChartFrame labelledBy={titleId} describedBy={descId} height={260}>
        <LineChart
          data={rows}
          accessibilityLayer={false}
          margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
        >
          <CartesianGrid vertical={false} stroke={GRID_STROKE} />
          <XAxis dataKey="label" tickLine={false} axisLine={false} interval={0} tick={AXIS_TICK} />
          <YAxis
            width={36}
            allowDecimals={false}
            tickLine={false}
            axisLine={false}
            tick={AXIS_TICK}
          />
          <ReferenceLine y={0} stroke="var(--muted-foreground)" strokeOpacity={0.6} />
          <Tooltip content={tooltip} />
          {view.balance.map((b) => {
            const { color, marker } = CHART_TYPE[b.type.name];
            return (
              <Line
                key={b.type.id}
                dataKey={b.type.name}
                type="monotone"
                stroke={color}
                strokeWidth={2}
                connectNulls={false}
                dot={shapedDot(marker, color)}
                activeDot={shapedDot(marker, color)}
                isAnimationActive={false}
              />
            );
          })}
        </LineChart>
      </ChartFrame>
      <ChartTable
        caption={`Balance at the end of each month by type, ${view.year} — ${viewSubject(view)}`}
        months={view.months}
        columns={view.balance.map((b) => ({ name: b.type.name, values: b.balance }))}
      />
    </figure>
  );
}
