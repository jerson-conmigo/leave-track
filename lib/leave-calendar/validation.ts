import { z } from "zod";
import { DATE_RE, MONTH_RE } from "@/lib/leave-calendar/dates";
import type { CalendarLayout } from "@/lib/leave-calendar/types";
import { VIEW_SCOPES, type ViewScope } from "@/lib/scope/types";

/**
 * `?month=`, `?view=`, `?person=`, `?layout=` and `?day=` — anything unusable is dropped (never an
 * error, never a wider scope). A person id is only a FILTER: the store ignores one outside the
 * viewer's scope.
 */
const ParamsSchema = z.object({
  month: z
    .string()
    .regex(MONTH_RE)
    .refine((m) => Number(m.slice(0, 4)) >= 2000 && Number(m.slice(0, 4)) <= 2100)
    .optional()
    .catch(undefined),
  view: z.enum(VIEW_SCOPES).optional().catch(undefined),
  person: z.uuid().optional().catch(undefined),
  layout: z.enum(["grid", "list"]).optional().catch(undefined),
  day: z.string().regex(DATE_RE).optional().catch(undefined),
});

export function parseCalendarParams(raw: Record<string, unknown>): {
  month?: string;
  view?: ViewScope;
  person?: string;
  layout?: CalendarLayout;
  day?: string;
} {
  const first = (v: unknown) => (Array.isArray(v) ? v[0] : v);
  return ParamsSchema.parse({
    month: first(raw.month),
    view: first(raw.view),
    person: first(raw.person),
    layout: first(raw.layout),
    day: first(raw.day),
  });
}
