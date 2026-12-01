import { z } from "zod";
import { ROLES } from "@/lib/data/types";

/** TASK-043 — shared by the dialogs and the server (which re-validates). */
export const CreateUserSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { error: "Enter the person's name." })
    .max(100, { error: "Keep the name under 100 characters." }),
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
