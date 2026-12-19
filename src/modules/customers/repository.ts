import { asc, desc, eq, sql } from "drizzle-orm";
import type { Executor } from "@/shared/db/client";
import { schema } from "@/shared/db/client";
import type { Customer } from "./types";

const { customer, sale, saleItem } = schema;

type CustomerFields = Pick<Customer, "name" | "phone" | "address">;

const base = {
  id: customer.id,
  name: customer.name,
  phone: customer.phone,
  address: customer.address,
};

export async function findAllWithPurchases(db: Executor): Promise<Customer[]> {
  const purchased = sql<number>`coalesce(sum(${saleItem.quantity}), 0)::int`;
  return db
    .select({ ...base, purchased })
    .from(customer)
    .leftJoin(sale, eq(sale.customerId, customer.id))
    .leftJoin(saleItem, eq(saleItem.saleId, sale.id))
    .groupBy(customer.id)
    .orderBy(desc(purchased), asc(customer.name));
}

export async function findById(
  db: Executor,
  id: number,
): Promise<(CustomerFields & { id: number }) | null> {
  const [row] = await db.select(base).from(customer).where(eq(customer.id, id));
  return row ?? null;
}

export async function insert(db: Executor, data: CustomerFields): Promise<{ id: number }> {
  const [row] = await db.insert(customer).values(data).returning({ id: customer.id });
  if (!row) throw new Error("insert returned no row");
  return row;
}

export async function update(db: Executor, id: number, data: CustomerFields): Promise<boolean> {
  const rows = await db
    .update(customer)
    .set(data)
    .where(eq(customer.id, id))
    .returning({ id: customer.id });
  return rows.length > 0;
}

export async function remove(db: Executor, id: number): Promise<boolean> {
  const rows = await db.delete(customer).where(eq(customer.id, id)).returning({ id: customer.id });
  return rows.length > 0;
}
