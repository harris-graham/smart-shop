import { beforeEach, describe, expect, it } from "vitest";
import { deleteCustomer } from "@/modules/customers/service";
import { deleteEmployee } from "@/modules/employees/service";
import { deleteProduct, getProduct, restock } from "@/modules/products/service";
import { AppError } from "@/shared/lib/errors";
import { makeCustomer, makeEmployee, makeProduct, resetDatabase } from "../../../tests/helpers";
import { checkout, getInvoice, listSales } from "./service";

async function codeOf(promise: Promise<unknown>): Promise<string | undefined> {
  try {
    await promise;
  } catch (error) {
    return error instanceof AppError ? error.code : "unexpected";
  }
  return undefined;
}

describe("checkout", () => {
  beforeEach(resetDatabase);

  it("records the sale, its lines and decrements stock", async () => {
    const seller = await makeEmployee();
    const customer = await makeCustomer();
    const a = await makeProduct({ price: 1500, stock: 5 });
    const b = await makeProduct({ price: 700, stock: 3 });

    const { saleId, total } = await checkout(
      {
        customerId: customer.id,
        items: [
          { productId: a.id, quantity: 2 },
          { productId: b.id, quantity: 1 },
        ],
      },
      seller.id,
    );

    expect(total).toBe(3700);
    expect((await getProduct(a.id)).stock).toBe(3);
    expect((await getProduct(b.id)).stock).toBe(2);
    expect(await listSales()).toHaveLength(1);
    const invoice = await getInvoice(saleId, {
      id: seller.id,
      name: "x",
      username: seller.username,
      role: "employee",
    });
    expect(invoice.items).toHaveLength(2);
  });

  it("rejects overselling and rolls the whole sale back", async () => {
    const seller = await makeEmployee();
    const customer = await makeCustomer();
    const plenty = await makeProduct({ stock: 10 });
    const scarce = await makeProduct({ stock: 1 });

    const code = await codeOf(
      checkout(
        {
          customerId: customer.id,
          items: [
            { productId: plenty.id, quantity: 4 },
            { productId: scarce.id, quantity: 2 },
          ],
        },
        seller.id,
      ),
    );

    expect(code).toBeDefined();
    // Nothing leaked: the first line's stock was restored by the rollback.
    expect((await getProduct(plenty.id)).stock).toBe(10);
    expect((await getProduct(scarce.id)).stock).toBe(1);
    expect(await listSales()).toHaveLength(0);
  });

  it("never lets concurrent sales oversell the last unit", async () => {
    const seller = await makeEmployee();
    const customer = await makeCustomer();
    const product = await makeProduct({ stock: 1 });

    const attempts = await Promise.allSettled(
      Array.from({ length: 5 }, () =>
        checkout(
          { customerId: customer.id, items: [{ productId: product.id, quantity: 1 }] },
          seller.id,
        ),
      ),
    );

    expect(attempts.filter((a) => a.status === "fulfilled")).toHaveLength(1);
    expect((await getProduct(product.id)).stock).toBe(0);
    expect(await listSales()).toHaveLength(1);
  });

  it("uses the database price, not anything the client claims", async () => {
    const seller = await makeEmployee();
    const customer = await makeCustomer();
    const product = await makeProduct({ price: 999, stock: 2 });
    const { total } = await checkout(
      { customerId: customer.id, items: [{ productId: product.id, quantity: 2 }] },
      seller.id,
    );
    expect(total).toBe(1998);
  });

  it("rejects an unknown customer or product", async () => {
    const seller = await makeEmployee();
    const customer = await makeCustomer();
    const product = await makeProduct();
    expect(
      await codeOf(
        checkout(
          { customerId: 999_999, items: [{ productId: product.id, quantity: 1 }] },
          seller.id,
        ),
      ),
    ).toBe("not_found");
    expect(
      await codeOf(
        checkout(
          { customerId: customer.id, items: [{ productId: 999_999, quantity: 1 }] },
          seller.id,
        ),
      ),
    ).toBeDefined();
  });
});

describe("invoice access", () => {
  beforeEach(resetDatabase);

  it("is visible to the seller and admins, but not to other employees", async () => {
    const seller = await makeEmployee();
    const other = await makeEmployee();
    const admin = await makeEmployee("admin");
    const customer = await makeCustomer();
    const product = await makeProduct();
    const { saleId } = await checkout(
      { customerId: customer.id, items: [{ productId: product.id, quantity: 1 }] },
      seller.id,
    );
    const as = (u: { id: string; username: string }, role: "admin" | "employee") => ({
      id: u.id,
      name: "x",
      username: u.username,
      role,
    });

    expect((await getInvoice(saleId, as(seller, "employee"))).id).toBe(saleId);
    expect((await getInvoice(saleId, as(admin, "admin"))).id).toBe(saleId);
    expect(await codeOf(getInvoice(saleId, as(other, "employee")))).toBe("forbidden");
    expect(await codeOf(getInvoice(424242, as(admin, "admin")))).toBe("not_found");
  });
});

describe("delete guards", () => {
  beforeEach(resetDatabase);

  async function sellOne() {
    const seller = await makeEmployee();
    const customer = await makeCustomer();
    const product = await makeProduct();
    await checkout(
      { customerId: customer.id, items: [{ productId: product.id, quantity: 1 }] },
      seller.id,
    );
    return { seller, customer, product };
  }

  it("refuses to delete a customer, product or employee that has sales", async () => {
    const { seller, customer, product } = await sellOne();
    const admin = await makeEmployee("admin");
    expect(await codeOf(deleteCustomer(customer.id))).toBe("conflict");
    expect(await codeOf(deleteProduct(product.id))).toBe("conflict");
    expect(await codeOf(deleteEmployee(seller.id, admin.id))).toBe("conflict");
  });

  it("refuses self-deletion", async () => {
    const admin = await makeEmployee("admin");
    expect(await codeOf(deleteEmployee(admin.id, admin.id))).toBeDefined();
  });

  it("deletes unused records", async () => {
    const customer = await makeCustomer();
    const product = await makeProduct();
    await deleteCustomer(customer.id);
    await deleteProduct(product.id);
    expect(await codeOf(getProduct(product.id))).toBe("not_found");
  });
});

describe("stock constraint", () => {
  beforeEach(resetDatabase);

  it("restock adds to stock and the database refuses negative stock", async () => {
    const product = await makeProduct({ stock: 2 });
    expect((await restock(product.id, 5)).stock).toBe(7);
    await expect(restock(product.id, -100)).rejects.toBeDefined();
    expect((await getProduct(product.id)).stock).toBe(7);
  });
});
