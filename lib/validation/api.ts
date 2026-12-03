import { z } from "zod";
import { REQUEST_STATUSES } from "@/lib/data/types";
import { isQueryableDate, MAX_API_LIMIT } from "@/lib/pagination/page";

/**
 * Query / path schemas of the API route handlers (TASK-057). Moved here unchanged from
 * app/api/leave-requests/route.ts and app/api/audit/[userId]/route.ts so the OpenAPI document
 * (lib/api/openapi.ts) is generated from the SAME schemas the routes validate with.
 */

/** GET /api/leave-requests query. */
export const ListQuerySchema = z.object({
  scope: z.enum(["mine", "team"], { error: "Unsupported scope." }),
  // Only meaningful for scope=team: the queue shows pending requests by default.
  status: z.enum(["pending", "all"], { error: "Unsupported status." }).default("pending"),
});

/** GET /api/audit/{userId} path. */
export const AuditParamsSchema = z.object({ userId: z.uuid({ error: "Invalid employee id." }) });

/** GET /api/audit/{userId} query. */
export const AuditQuerySchema = z
  .object({
    from: z.iso.date({ error: "`from` must be a date (YYYY-MM-DD)." }).optional(),
    to: z.iso.date({ error: "`to` must be a date (YYYY-MM-DD)." }).optional(),
  })
  .refine((q) => !q.from || !q.to || q.from <= q.to, {
    error: "`from` must be on or before `to`.",
  });

/**
 * TASK-050 — the opt-in filters and pagination of GET /api/leave-requests. Read only for
 * `scope=mine` and for the pending team queue; `scope=team&status=all` ignores them, as it always
 * has. Unlike the pages, the API is strict: an unusable value is a 400.
 */
const day = (name: string) =>
  z.iso
    .date({ error: `\`${name}\` must be a date (YYYY-MM-DD).` })
    .refine(isQueryableDate, { error: `\`${name}\` must be year 0001 or later.` })
    .optional();
export const ListPagingQuerySchema = z.object({
  requestStatus: z
    .enum(REQUEST_STATUSES, { error: "Unsupported requestStatus." })
    .optional()
    .describe("scope=mine: only requests with this status"),
  person: z
    .uuid({ error: "Invalid person id." })
    .optional()
    .describe("scope=team: narrow the queue to one person you may decide"),
  type: z.uuid({ error: "Invalid leave type id." }).optional().describe("Leave type id"),
  from: day("from").describe("Leave on or after this date"),
  to: day("to").describe("Leave on or before this date"),
  limit: z.coerce
    .number({ error: "`limit` must be a number." })
    .int({ error: "`limit` must be a whole number." })
    .min(1, { error: "`limit` must be between 1 and 100." })
    .max(MAX_API_LIMIT, { error: "`limit` must be between 1 and 100." })
    .optional()
    .describe("Page size; turns pagination on (default 50 when only `cursor` is sent)"),
  cursor: z
    .string()
    .optional()
    .describe("`nextCursor` of the previous page; only valid with the same filters"),
});
