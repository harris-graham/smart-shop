"use server";

import { revalidatePath } from "next/cache";
import { createAction } from "@/modules/auth";
import * as service from "./service";
import { customerIdSchema, customerInputSchema, updateCustomerSchema } from "./validation";

function refresh() {
  revalidatePath("/customers");
  revalidatePath("/shop");
}

export const createCustomerAction = createAction({
  access: "employee",
  schema: customerInputSchema,
  handler: async (input) => {
    const created = await service.createCustomer(input);
    refresh();
    return { id: created.id };
  },
});

export const updateCustomerAction = createAction({
  access: "employee",
  schema: updateCustomerSchema,
  handler: async (input) => {
    await service.updateCustomer(input);
    refresh();
    return null;
  },
});

export const deleteCustomerAction = createAction({
  access: "employee",
  schema: customerIdSchema,
  handler: async ({ id }) => {
    await service.deleteCustomer(id);
    refresh();
    return null;
  },
});
