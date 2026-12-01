import { z } from "zod";

/**
 * Account form input (TASK-024). Shared by the client forms and the server actions,
 * which always re-validate. 12–72 bytes: 72 bytes is bcrypt's input limit (the
 * provider would silently ignore the rest).
 */
export const PASSWORD_MIN = 12;
export const PASSWORD_MAX = 72;

export const SetPasswordSchema = z
  .object({
    password: z
      .string({ error: "Enter a new password." })
      .min(PASSWORD_MIN, { error: `Use at least ${PASSWORD_MIN} characters.` })
      .refine((p) => new TextEncoder().encode(p).length <= PASSWORD_MAX, {
        error: `Use at most ${PASSWORD_MAX} characters.`,
      }),
    confirm: z.string({ error: "Repeat the new password." }),
  })
  .refine((v) => v.password === v.confirm, {
    path: ["confirm"],
    error: "The passwords don't match.",
  });

export const ForgotPasswordSchema = z.object({
  email: z.email({ error: "Enter your work email." }).max(320),
});

/** TASK-044 — change your password: the current one (re-authentication), then a new one. */
export const ChangePasswordSchema = z
  .object({
    currentPassword: z
      .string({ error: "Enter your current password." })
      .min(1, { error: "Enter your current password." })
      .max(1024),
    password: z
      .string({ error: "Enter a new password." })
      .min(PASSWORD_MIN, { error: `Use at least ${PASSWORD_MIN} characters.` })
      .refine((p) => new TextEncoder().encode(p).length <= PASSWORD_MAX, {
        error: `Use at most ${PASSWORD_MAX} characters.`,
      }),
    confirm: z.string({ error: "Repeat the new password." }),
  })
  .refine((v) => v.password === v.confirm, {
    path: ["confirm"],
    error: "The passwords don't match.",
  })
  .refine((v) => v.password !== v.currentPassword, {
    path: ["password"],
    error: "Choose a new password that's different from your current one.",
  });
