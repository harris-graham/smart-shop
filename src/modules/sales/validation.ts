import { z } from "zod";

export const checkoutSchema = z.object({
  customerId: z.coerce.number().int().positive(),
  items: z
    .array(
      z.object({
        productId: z.coerce.number().int().positive(),
        quantity: z.coerce.number().int().min(1).max(10_000),
      }),
    )
    .min(1)
    .max(100),
});

export type CheckoutInput = z.output<typeof checkoutSchema>;
