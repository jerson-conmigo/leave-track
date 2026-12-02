"use client";

import { type ReactNode, useEffect, useRef, useSyncExternalStore } from "react";
import { ResponsiveContainer } from "recharts";

/** Axis text and grid use the app's tokens, so both themes work (no hard-coded colours). */
export const AXIS_TICK = { fontSize: 12, fill: "var(--muted-foreground)" } as const;
export const GRID_STROKE = "var(--border)";

/**
 * TASK-048 — the frame every Recharts chart sits in. The chart is ONE described image for
 * assistive technology (role="img", title + summary); its numbers are in the table beside it, so
 * the tooltip is a convenience, not the only way to read a value. `initialDimension` makes the
 * server render a size NARROWER than any card before the container is measured (so nothing
 * overflows at 320px for a moment), and `overflow-hidden` guards the frame; the height is fixed and
 * the width is 100%.
 */
export function ChartFrame({
  labelledBy,
  describedBy,
  height,
  children,
}: {
  labelledBy: string;
  describedBy: string;
  height: number;
  children: ReactNode;
}) {
  const frame = useRef<HTMLDivElement>(null);
  // Drawn after mount only: the server sends the title, summary and tables (the real content) and
  // an empty frame of the final height, so the SVG never exists before its nodes are taken out of
  // the tab order below.
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  // The picture is not a keyboard target: its numbers are in the table. Chrome makes SVG groups
  // that have event listeners tabbable (no tabindex attribute needed), and Recharts' groups have
  // no visible focus — so every SVG node in the chart gets tabindex="-1" (out of the tab order,
  // mouse and touch tooltips unaffected), as soon as it exists.
  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const mark = () =>
      el.querySelectorAll("svg, svg *").forEach((node) => {
        if (!node.hasAttribute("tabindex")) node.setAttribute("tabindex", "-1");
      });
    mark();
    const observer = new MutationObserver(mark);
    observer.observe(el, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={frame}
      role="img"
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      className="w-full max-w-xl overflow-hidden text-foreground"
      style={{ height }}
    >
      {mounted ? (
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 200, height }}>
          {children as React.ReactElement}
        </ResponsiveContainer>
      ) : null}
    </div>
  );
}

/** The tooltip card (theme tokens; readable in light and dark). */
export function TooltipCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="max-w-64 rounded-md border bg-popover px-3 py-2 text-sm text-popover-foreground shadow-md">
      <p className="mb-1 font-medium wrap-anywhere">{title}</p>
      {children}
    </div>
  );
}
