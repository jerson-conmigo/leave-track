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
  AXIS_TICK,
  ChartFrame,
  GRID_STROKE,
  TooltipCard,
} from "@/components/analytics/chart-parts";
import { ChartLegend } from "@/components/analytics/chart-legend";
import { CHART_TYPE } from "@/components/analytics/chart-theme";
import { MAX_PEOPLE_IN_CHART } from "@/lib/analytics/limits";
import { viewSubject } from "@/lib/analytics/labels";
import type { AnalyticsView } from "@/lib/analytics/types";

type Row = { userId: string; name: string; short: string; total: number } & Record<
  string,
  number | string
>;
const ROW_HEIGHT = 34;
const short = (name: string) => (name.length > 14 ? `${name.slice(0, 13)}…` : name);

/**
 * TASK-048 — each person's leave days for the year, split by leave type (Recharts): WHOSE leave,
 * at a glance. Names are on the bars (shortened) and in full in the tooltip and the table.
 */
export function PersonChart({ view }: { view: AnalyticsView }) {
  const titleId = "person-chart-title";
  const descId = "person-chart-desc";
  const shown = view.byPerson.slice(0, MAX_PEOPLE_IN_CHART);
  const rows: Row[] = shown.map((p) => ({
    userId: p.userId,
    name: p.name,
    short: short(p.name),
    total: p.total,
    ...Object.fromEntries(view.types.map((t, i) => [t.name, p.days[i] ?? 0])),
  }));

  const tooltip = ({ active, payload }: TooltipContentProps) => {
    const row = active ? (payload?.[0]?.payload as Row | undefined) : undefined;
    if (!row) return null;
    return (
      <TooltipCard title={row.name}>
        <ul>
          {view.types
            .filter((t) => Number(row[t.name]) > 0)
            .map((t) => (
              <li key={t.id}>
                {t.name}: {row[t.name]} {row[t.name] === 1 ? "day" : "days"}
              </li>
            ))}
        </ul>
        <p className="mt-1 font-medium">Total: {row.total}</p>
      </TooltipCard>
    );
  };

  return (
    <figure className="flex flex-col gap-3">
      <figcaption id={titleId} className="text-base font-semibold">
        Leave days by person, {view.year}
        <span className="block text-sm font-normal wrap-anywhere text-muted-foreground">
          {viewSubject(view)}
        </span>
      </figcaption>
      <p className="text-xs text-muted-foreground">
        Most leave first.
        {view.byPerson.length > MAX_PEOPLE_IN_CHART
          ? ` The chart shows the ${MAX_PEOPLE_IN_CHART} people with the most; the table lists everyone.`
          : ""}
      </p>
      <p id={descId} className="text-sm wrap-anywhere">
        {view.personSummary}
      </p>
      <ChartLegend types={view.types} />
      <ChartFrame
        labelledBy={titleId}
        describedBy={descId}
        height={Math.max(120, rows.length * ROW_HEIGHT + 36)}
      >
        <BarChart
          data={rows}
          layout="vertical"
          accessibilityLayer={false}
          margin={{ top: 4, right: 12, left: 0, bottom: 0 }}
        >
          <CartesianGrid horizontal={false} stroke={GRID_STROKE} />
          <XAxis
            type="number"
            allowDecimals={false}
            tickLine={false}
            axisLine={false}
            tick={AXIS_TICK}
          />
          <YAxis
            type="category"
            dataKey="short"
            width={96}
            tickLine={false}
            axisLine={false}
            interval={0}
            tick={AXIS_TICK}
          />
          <Tooltip content={tooltip} cursor={{ fill: "var(--muted)", opacity: 0.5 }} />
          {view.types.map((t) => (
            <Bar
              key={t.id}
              dataKey={t.name}
              stackId="person"
              fill={CHART_TYPE[t.name].color}
              stroke="var(--card)"
              isAnimationActive={false}
            />
          ))}
        </BarChart>
      </ChartFrame>
      <table className="w-full table-fixed text-sm">
        <caption className="pb-2 text-left text-xs text-muted-foreground">
          {`Leave days by person and type, ${view.year}`}
        </caption>
        <thead>
          <tr className="border-b text-left">
            <th scope="col" className="w-[34%] py-1.5 pr-2 font-medium">
              Person
            </th>
            {view.types.map((t) => (
              <th
                key={t.id}
                scope="col"
                className="px-1 py-1.5 text-right font-medium wrap-anywhere hyphens-auto"
              >
                {t.name}
              </th>
            ))}
            <th scope="col" className="px-1 py-1.5 text-right font-medium">
              Total
            </th>
          </tr>
        </thead>
        <tbody>
          {view.byPerson.map((p) => (
            <tr key={p.userId} className="border-b last:border-0">
              <th scope="row" className="py-1.5 pr-2 text-left font-normal wrap-anywhere">
                {p.name}
              </th>
              {p.days.map((d, i) => (
                <td
                  key={view.types[i]!.id}
                  className="px-1 py-1.5 text-right wrap-anywhere tabular-nums"
                >
                  {d}
                </td>
              ))}
              <td className="px-1 py-1.5 text-right font-medium tabular-nums">{p.total}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
