import { CalendarDays, Clock4, Thermometer, TreePalm, type LucideIcon } from "lucide-react";
import type { LeaveTypeName } from "@/lib/data/types";

/**
 * TASK-048 — how a leave type is drawn. Colours are the app's existing leave-type tokens (light
 * and dark values live in globals.css); every type also has its own marker SHAPE and icon, so the
 * charts never rely on colour alone (WCAG 1.4.1).
 */
export type Marker = "circle" | "square" | "triangle" | "diamond";

export const CHART_TYPE: Record<
  LeaveTypeName,
  { color: string; marker: Marker; icon: LucideIcon }
> = {
  Vacation: { color: "var(--leave-vacation)", marker: "circle", icon: TreePalm },
  Sick: { color: "var(--leave-sick)", marker: "square", icon: Thermometer },
  Unpaid: { color: "var(--leave-unpaid)", marker: "triangle", icon: CalendarDays },
  CTO: { color: "var(--leave-cto)", marker: "diamond", icon: Clock4 },
};

/** A marker drawn at (x, y): a different shape per leave type, not only a different colour. */
export function MarkerShape({
  shape,
  x,
  y,
  color,
}: {
  shape: Marker;
  x: number;
  y: number;
  color: string;
}) {
  const r = 3.5;
  if (shape === "square") {
    return <rect x={x - r} y={y - r} width={r * 2} height={r * 2} fill={color} />;
  }
  if (shape === "triangle") {
    return (
      <polygon
        points={`${x},${y - r - 1} ${x + r + 1},${y + r} ${x - r - 1},${y + r}`}
        fill={color}
      />
    );
  }
  if (shape === "diamond") {
    return (
      <polygon
        points={`${x},${y - r - 1} ${x + r + 1},${y} ${x},${y + r + 1} ${x - r - 1},${y}`}
        fill={color}
      />
    );
  }
  return <circle cx={x} cy={y} r={r} fill={color} />;
}
