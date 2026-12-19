"use server";

import { revalidatePath } from "next/cache";
import { createAction } from "@/modules/auth";
import * as service from "./service";
import {
  createEmployeeSchema,
  employeeIdSchema,
  updateAccountSchema,
  updateEmployeeSchema,
} from "./validation";

export const createEmployeeAction = createAction({
  access: "admin",
  schema: createEmployeeSchema,
  handler: async (input) => {
    const id = await service.createEmployee(input);
    revalidatePath("/employees");
    return { id };
  },
});

export const updateEmployeeAction = createAction({
  access: "admin",
  schema: updateEmployeeSchema,
  handler: async (input, user) => {
    await service.updateEmployee(input, user.id);
    revalidatePath("/employees");
    return null;
  },
});

export const deleteEmployeeAction = createAction({
  access: "admin",
  schema: employeeIdSchema,
  handler: async ({ id }, user) => {
    await service.deleteEmployee(id, user.id);
    revalidatePath("/employees");
    return null;
  },
});

/** The target account is always the signed-in user's own: no id is read from the request. */
export const updateOwnAccountAction = createAction({
  access: "employee",
  schema: updateAccountSchema,
  handler: async (input, user) => {
    await service.updateOwnAccount(user.id, input);
    revalidatePath("/", "layout");
    return null;
  },
});
