import { CHART_TYPE } from "@/components/analytics/chart-theme";
import type { AnalyticsLeaveType } from "@/lib/analytics/types";

/** Leave types as icon + colour + name (never colour alone). */
export function ChartLegend({ types }: { types: AnalyticsLeaveType[] }) {
  return (
    <ul aria-label="Leave types" className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
      {types.map((t) => {
        const { icon: Icon, color } = CHART_TYPE[t.name];
        return (
          <li key={t.id} className="flex items-center gap-1.5">
            <Icon className="size-4" style={{ color }} aria-hidden />
            {t.name}
          </li>
        );
      })}
    </ul>
  );
}
