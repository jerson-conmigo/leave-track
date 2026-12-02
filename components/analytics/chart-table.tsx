import { monthShort } from "@/lib/analytics/labels";

/**
 * TASK-048 (AC2) — the data behind a chart, always visible: months down, one column per leave
 * type. Four short columns fit a 320px screen without scrolling.
 */
export function ChartTable({
  caption,
  months,
  columns,
  total,
}: {
  caption: string;
  months: string[];
  /** One entry per leave type: its name and a value per month (null = not yet). */
  columns: { name: string; values: (number | null)[] }[];
  /** Optional last row (usage: the year's total per type). */
  total?: { label: string; values: number[] };
}) {
  const cell = (v: number | null) => (v === null ? "—" : v);
  return (
    <table className="w-full table-fixed text-sm">
      <caption className="pb-2 text-left text-xs text-muted-foreground">{caption}</caption>
      <thead>
        <tr className="border-b text-left">
          <th scope="col" className="w-14 py-1.5 pr-2 font-medium">
            Month
          </th>
          {columns.map((c) => (
            <th
              key={c.name}
              scope="col"
              className="px-1 py-1.5 text-right font-medium wrap-anywhere hyphens-auto"
            >
              {c.name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {months.map((m, i) => (
          <tr key={m} className="border-b last:border-0">
            <th scope="row" className="py-1.5 pr-2 text-left font-normal">
              {monthShort(m)}
            </th>
            {columns.map((c) => (
              <td key={c.name} className="px-1 py-1.5 text-right wrap-anywhere tabular-nums">
                {cell(c.values[i] ?? null)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
      {total ? (
        <tfoot>
          <tr className="border-t font-medium">
            <th scope="row" className="py-1.5 pr-2 text-left">
              {total.label}
            </th>
            {total.values.map((v, i) => (
              <td
                key={columns[i]?.name ?? i}
                className="px-1 py-1.5 text-right wrap-anywhere tabular-nums"
              >
                {v}
              </td>
            ))}
          </tr>
        </tfoot>
      ) : null}
    </table>
  );
}
