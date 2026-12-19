import { z } from "zod";
import { messages } from "@/shared/i18n/fr";

const id = z.coerce.number().int().positive();

export const productInputSchema = z.object({
  name: z.string().trim().min(1, messages.errors.required).max(80),
  price: z.coerce.number().int().min(0).max(1_000_000_000),
  stock: z.coerce.number().int().min(0).max(100_000),
  ramGb: z.coerce.number().int().min(0).max(1024),
  storageGb: z.coerce.number().int().min(0).max(16_384),
  image: z.instanceof(File).optional(),
});

export const updateProductSchema = productInputSchema.extend({ id });

export const restockSchema = z.object({
  id,
  quantity: z.coerce.number().int().min(1).max(100_000),
});

export const productIdSchema = z.object({ id });

export type ProductInput = z.output<typeof productInputSchema>;
export type UpdateProductInput = z.output<typeof updateProductSchema>;
