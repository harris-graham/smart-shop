import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import { verifyPassword } from "@/modules/auth/password";
import { getDb, schema } from "@/shared/db/client";
import { makeCustomer, makeEmployee, makeProduct, resetDatabase } from "../../../tests/helpers";
import { checkout } from "../sales/service";
import {
  createEmployee,
  deleteEmployee,
  listEmployees,
  updateEmployee,
  updateOwnAccount,
} from "./service";

async function storedHash(userId: string) {
  const [row] = await getDb()
    .select({ password: schema.account.password })
    .from(schema.account)
    .where(eq(schema.account.userId, userId));
  return row?.password ?? "";
}

beforeEach(resetDatabase);

describe("employees service", () => {
  it("stores an argon2 hash, never the plain password", async () => {
    const { id } = await makeEmployee();
    const hash = await storedHash(id);
    expect(hash).not.toContain("password123");
    expect(await verifyPassword(hash, "password123")).toBe(true);
    expect(await verifyPassword(hash, "wrong-password")).toBe(false);
  });

  it("rejects duplicate usernames, case-insensitively", async () => {
    const first = await makeEmployee();
    const duplicate = createEmployee({
      name: "Other",
      phone: "",
      address: "",
      username: first.username.toUpperCase(),
      password: "password123",
      role: "employee",
    });
    await expect(duplicate).rejects.toMatchObject({ code: "conflict" });
  });

  it("keeps the password when none is given on update, and changes it when given", async () => {
    const { id, username } = await makeEmployee();
    const base = {
      id,
      name: "Renamed",
      phone: "",
      address: "",
      username,
      role: "employee" as const,
    };

    const admin = await makeEmployee("admin");
    const before = await storedHash(id);
    await updateEmployee({ ...base, password: undefined }, admin.id);
    expect(await storedHash(id)).toBe(before);

    await updateEmployee({ ...base, password: "new-password-1" }, admin.id);
    expect(await verifyPassword(await storedHash(id), "new-password-1")).toBe(true);
  });

  it("does not let an administrator demote themselves", async () => {
    const admin = await makeEmployee("admin");
    await expect(
      updateEmployee(
        {
          id: admin.id,
          name: "Admin",
          phone: "",
          address: "",
          username: admin.username,
          role: "employee",
          password: undefined,
        },
        admin.id,
      ),
    ).rejects.toMatchObject({ code: "conflict" });
  });

  it("lets a user update only their own account", async () => {
    const me = await makeEmployee();
    const other = await makeEmployee();
    await updateOwnAccount(me.id, { username: "renamed-me", password: undefined });

    const names = Object.fromEntries((await listEmployees()).map((e) => [e.id, e.username]));
    expect(names[me.id]).toBe("renamed-me");
    expect(names[other.id]).toBe(other.username);
  });

  it("refuses to delete yourself or someone who made sales", async () => {
    const admin = await makeEmployee("admin");
    const seller = await makeEmployee();
    const customer = await makeCustomer();
    const product = await makeProduct();
    await checkout(
      { customerId: customer.id, items: [{ productId: product.id, quantity: 1 }] },
      seller.id,
    );

    await expect(deleteEmployee(admin.id, admin.id)).rejects.toMatchObject({ code: "conflict" });
    await expect(deleteEmployee(seller.id, admin.id)).rejects.toMatchObject({ code: "conflict" });
  });

  it("reports how many items each employee sold", async () => {
    const seller = await makeEmployee();
    const customer = await makeCustomer();
    const product = await makeProduct({ stock: 10 });
    await checkout(
      { customerId: customer.id, items: [{ productId: product.id, quantity: 4 }] },
      seller.id,
    );

    const row = (await listEmployees()).find((e) => e.id === seller.id);
    expect(row?.sold).toBe(4);
  });
});
