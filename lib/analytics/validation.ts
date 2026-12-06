import { z } from "zod";
import { ANALYTICS_SCOPES, type AnalyticsScope } from "@/lib/analytics/types";

/**
 * `?view=`, `?year=` and `?person=` — anything unusable is dropped (never an error, never a wider
 * scope). A person id is only a FILTER: the store ignores one outside the viewer's scope.
 */
const ParamsSchema = z.object({
  view: z.enum(ANALYTICS_SCOPES).optional().catch(undefined),
  year: z.coerce.number().int().min(2000).max(2100).optional().catch(undefined),
  person: z.uuid().optional().catch(undefined),
});

export function parseAnalyticsParams(raw: { view?: unknown; year?: unknown; person?: unknown }): {
  view?: AnalyticsScope;
  year?: number;
  person?: string;
} {
  const first = (v: unknown) => (Array.isArray(v) ? v[0] : v);
  return ParamsSchema.parse({
    view: first(raw.view),
    year: first(raw.year),
    person: first(raw.person),
  });
}
