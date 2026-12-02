# Recharts in this app (learned in TASK-048)

Pinned: `recharts` 3.11.0 + `react-is` 19.3.1 (must match React). Charts are client components and
live only on `/analytics`; everything that matters (title, summary, tables, names) is rendered by
the server, so the chart is an enhancement, never the only way to read a number.

- **One described image.** `components/analytics/chart-parts.tsx` `ChartFrame`: `role="img"` +
  `aria-labelledby` (title) + `aria-describedby` (summary with names), `accessibilityLayer={false}`.
- **Draw after mount.** `ResponsiveContainer` has no size on the server; render it only after mount
  (`useSyncExternalStore(() => () => {}, () => true, () => false)`) inside a fixed-height frame, so
  there is no wide first paint (it overflowed a 320px card) and nothing tabbable exists before step 3.
- **Take the SVG out of the tab order.** Chrome makes SVG groups that have event listeners
  tabbable even with no `tabindex` attribute; Recharts' `<g>` layers have no visible focus, so the
  responsive sweep failed intermittently on "tab stop N has no visible focus change". Fix: set
  `tabindex="-1"` on every `svg, svg *` node (MutationObserver) — mouse and touch tooltips keep
  working. `inert` does NOT work: it is HTML-only (ignored on `<svg>`), and on the HTML wrapper it
  also kills the hover tooltips.
- **Colours** are CSS variables (`fill="var(--leave-vacation)"`, `stroke="var(--card)"`) so light and
  dark themes follow the tokens; types also differ by icon and marker shape (WCAG 1.4.1).
- **Tests:** SSR (`renderToStaticMarkup`) shows only the frame, title, summary and tables — assert the
  accessible content there; assert the SVG, tooltips (`.recharts-tooltip-wrapper`, hover a
  `.recharts-bar-rectangle`) and 320px layout in Playwright (`e2e/analytics.mobile.spec.ts`, which
  runs at 375, 320 and landscape).
