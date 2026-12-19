"use server";

import { revalidatePath } from "next/cache";
import { createAction } from "@/modules/auth";
import * as service from "./service";
import {
  productIdSchema,
  productInputSchema,
  restockSchema,
  updateProductSchema,
} from "./validation";

function refresh() {
  revalidatePath("/products");
  revalidatePath("/shop");
}

export const createProductAction = createAction({
  access: "employee",
  schema: productInputSchema,
  handler: async (input) => {
    const created = await service.createProduct(input);
    refresh();
    return { id: created.id };
  },
});

export const updateProductAction = createAction({
  access: "employee",
  schema: updateProductSchema,
  handler: async (input) => {
    const updated = await service.updateProduct(input);
    refresh();
    return { id: updated.id };
  },
});

export const restockProductAction = createAction({
  access: "employee",
  schema: restockSchema,
  handler: async ({ id, quantity }) => {
    const updated = await service.restock(id, quantity);
    refresh();
    return { stock: updated.stock };
  },
});

export const deleteProductAction = createAction({
  access: "employee",
  schema: productIdSchema,
  handler: async ({ id }) => {
    await service.deleteProduct(id);
    refresh();
    return null;
  },
});
