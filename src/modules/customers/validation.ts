import { z } from "zod";
import { messages } from "@/shared/i18n/fr";

const id = z.coerce.number().int().positive();

export const customerInputSchema = z.object({
  name: z.string().trim().min(1, messages.errors.required).max(60),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9]{6,15}$/, "6 à 15 chiffres."),
  address: z.string().trim().max(100).default(""),
});

export const updateCustomerSchema = customerInputSchema.extend({ id });
export const customerIdSchema = z.object({ id });

export type CustomerInput = z.output<typeof customerInputSchema>;
export type UpdateCustomerInput = z.output<typeof updateCustomerSchema>;
