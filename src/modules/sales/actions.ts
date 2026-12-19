"use server";

import { revalidatePath } from "next/cache";
import { createAction } from "@/modules/auth";
import * as service from "./service";
import { checkoutSchema } from "./validation";

export const checkoutAction = createAction({
  access: "employee",
  schema: checkoutSchema,
  handler: async (input, user) => {
    const result = await service.checkout(input, user.id);
    revalidatePath("/shop");
    revalidatePath("/products");
    revalidatePath("/sales");
    revalidatePath("/customers");
    return result;
  },
});
