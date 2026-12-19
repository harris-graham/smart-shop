import { z } from "zod";
import { messages } from "@/shared/i18n/fr";

const username = z
  .string()
  .trim()
  .min(3, "Au moins 3 caractères.")
  .max(30)
  .regex(/^[a-zA-Z0-9_.-]+$/, "Lettres, chiffres, « . », « _ » et « - » uniquement.");

const newPassword = z.string().min(8, messages.errors.passwordTooShort).max(128);

/** Optional password on update: an empty field keeps the current password. */
const optionalPassword = z
  .union([z.literal(""), newPassword])
  .optional()
  .transform((value) => (value ? value : undefined));

const profile = {
  name: z.string().trim().min(1, messages.errors.required).max(60),
  phone: z.string().trim().max(20).default(""),
  address: z.string().trim().max(100).default(""),
  username,
  role: z.enum(["admin", "employee"]).default("employee"),
};

export const createEmployeeSchema = z.object({ ...profile, password: newPassword });

export const updateEmployeeSchema = z.object({
  id: z.string().min(1),
  ...profile,
  password: optionalPassword,
});

export const employeeIdSchema = z.object({ id: z.string().min(1) });

export const updateAccountSchema = z.object({ username, password: optionalPassword });

export type CreateEmployeeInput = z.output<typeof createEmployeeSchema>;
export type UpdateEmployeeInput = z.output<typeof updateEmployeeSchema>;
export type UpdateAccountInput = z.output<typeof updateAccountSchema>;
