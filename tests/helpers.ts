import { sql } from "drizzle-orm";
import { createCustomer } from "@/modules/customers/service";
import { createEmployee } from "@/modules/employees";
import { createProduct } from "@/modules/products/service";
import { getDb } from "@/shared/db/client";

/** Empties every table so each test starts from a known state. */
export async function resetDatabase() {
  await getDb().execute(
    sql`TRUNCATE TABLE sale_item, sale, product, customer, session, account, verification, "user" RESTART IDENTITY CASCADE`,
  );
}

let counter = 0;

export async function makeEmployee(role: "admin" | "employee" = "employee") {
  counter += 1;
  const username = `user${counter}`;
  const id = await createEmployee({
    name: `Employee ${counter}`,
    phone: "",
    address: "",
    username,
    password: "password123",
    role,
  });
  return { id, username };
}

export async function makeCustomer() {
  counter += 1;
  return createCustomer({ name: `Customer ${counter}`, phone: "0340000000", address: "" });
}

export function makeProduct(overrides: { name?: string; price?: number; stock?: number } = {}) {
  counter += 1;
  return createProduct({
    name: overrides.name ?? `Phone ${counter}`,
    price: overrides.price ?? 1000,
    stock: overrides.stock ?? 10,
    ramGb: 8,
    storageGb: 128,
  });
}
