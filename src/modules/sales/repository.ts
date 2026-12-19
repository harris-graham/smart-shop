import { desc, eq, sql } from "drizzle-orm";
import type { TakenLine } from "@/modules/products";
import type { Executor } from "@/shared/db/client";
import { schema } from "@/shared/db/client";
import type { Invoice, SaleSummary } from "./types";

const { sale, saleItem, customer, user } = schema;

export async function insertSale(
  db: Executor,
  data: { customerId: number; employeeId: string; total: number },
): Promise<number> {
  const [row] = await db.insert(sale).values(data).returning({ id: sale.id });
  if (!row) throw new Error("insert returned no row");
  return row.id;
}

export async function insertItems(db: Executor, saleId: number, lines: TakenLine[]): Promise<void> {
  await db.insert(saleItem).values(
    lines.map((line) => ({
      saleId,
      productId: line.productId,
      productName: line.productName,
      unitPrice: line.unitPrice,
      quantity: line.quantity,
    })),
  );
}

export async function findSummaries(db: Executor): Promise<SaleSummary[]> {
  return db
    .select({
      id: sale.id,
      createdAt: sale.createdAt,
      customerName: customer.name,
      employeeName: user.name,
      itemCount: sql<number>`coalesce(sum(${saleItem.quantity}), 0)::int`,
      total: sale.total,
    })
    .from(sale)
    .innerJoin(customer, eq(customer.id, sale.customerId))
    .innerJoin(user, eq(user.id, sale.employeeId))
    .leftJoin(saleItem, eq(saleItem.saleId, sale.id))
    .groupBy(sale.id, customer.name, user.name)
    .orderBy(desc(sale.createdAt));
}

export async function findInvoice(db: Executor, id: number): Promise<Invoice | null> {
  const [header] = await db
    .select({
      id: sale.id,
      createdAt: sale.createdAt,
      customerName: customer.name,
      customerPhone: customer.phone,
      employeeId: sale.employeeId,
      employeeName: user.name,
      total: sale.total,
    })
    .from(sale)
    .innerJoin(customer, eq(customer.id, sale.customerId))
    .innerJoin(user, eq(user.id, sale.employeeId))
    .where(eq(sale.id, id));
  if (!header) return null;

  const items = await db
    .select({
      productName: saleItem.productName,
      unitPrice: saleItem.unitPrice,
      quantity: saleItem.quantity,
    })
    .from(saleItem)
    .where(eq(saleItem.saleId, id))
    .orderBy(saleItem.id);
  return { ...header, items };
}
