/** The open tab from the URL: only an id the page offers, else the first (TASK-083, ADR-E021). */
export function parseTab<T extends string>(
  value: unknown,
  tabs: readonly { id: T }[],
  fallback: T = tabs[0]!.id,
): T {
  const raw = Array.isArray(value) ? value[0] : value;
  return tabs.find((t) => t.id === raw)?.id ?? fallback;
}
