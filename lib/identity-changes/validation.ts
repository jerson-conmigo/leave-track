import { z } from "zod";

const reason = z
  .string({ error: "Give a reason." })
  .trim()
  .min(3, { error: "Give a reason (at least 3 characters)." })
  .max(500, { error: "Keep the reason under 500 characters." });
const firstName = z
  .string({ error: "Enter the first name." })
  .trim()
  .min(1, { error: "Enter the first name." })
  .max(100, { error: "Keep the first name under 100 characters." });
const lastName = z.string().trim().max(100, { error: "Keep the last name under 100 characters." });

/** TASK-045 — what a person may ask for (shared by the Profile dialogs and the server). */
export const RequestIdentityChangeSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("email"),
    newEmail: z
      .email({ error: "Enter a valid email address." })
      .transform((e) => e.trim().toLowerCase()),
  }),
  z.object({ kind: z.literal("name"), firstName, lastName, reason }),
]);

export const DecideIdentityChangeSchema = z.discriminatedUnion("decision", [
  z.object({ decision: z.literal("approve") }),
  z.object({ decision: z.literal("reject"), reason }),
]);

/** HR changes someone's name directly — a reason is required (AC4). */
export const OverrideNameSchema = z.object({ firstName, lastName, reason });
