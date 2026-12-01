import { z } from "zod";
import { ROLES } from "@/lib/data/types";

/** TASK-043 — shared by the dialogs and the server (which re-validates). */
export const CreateUserSchema = z.object({
  // TASK-045: first and last name (users.name is derived from them).
  firstName: z
    .string({ error: "Enter the first name." })
    .trim()
    .min(1, { error: "Enter the first name." })
    .max(100, { error: "Keep the first name under 100 characters." }),
  lastName: z
    .string()
    .trim()
    .max(100, { error: "Keep the last name under 100 characters." })
    .default(""),
  email: z.email({ error: "Enter a valid email address." }).transform((e) => e.trim()),
  role: z.enum(ROLES, { error: "Choose a role." }),
  managerId: z.uuid().nullable(),
});

export const UpdateUserSchema = z
  .object({
    role: z.enum(ROLES, { error: "Choose a role." }).optional(),
    managerId: z.uuid().nullable().optional(),
  })
  .refine((v) => v.role !== undefined || v.managerId !== undefined, {
    error: "Nothing to change.",
  });

export const DeactivateUserSchema = z.object({
  /** Who the person's active reports move to (required when they have any) — D3. */
  reassignTo: z.uuid().nullable().optional(),
});
