import { sql } from "drizzle-orm";
import { check, index, integer, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { user } from "./auth";
import { customer } from "./customers";
import { product } from "./products";

export const sale = pgTable(
  "sale",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    customerId: integer("customer_id")
      .notNull()
      .references(() => customer.id, { onDelete: "restrict" }),
    employeeId: text("employee_id")
      .notNull()
      .references(() => user.id, { onDelete: "restrict" }),
    /** Total in Ariary; always equals the sum of its lines. */
    total: integer("total").notNull(),
  },
  (t) => [
    index("sale_customer_idx").on(t.customerId),
    index("sale_employee_idx").on(t.employeeId),
    check("sale_total_non_negative", sql`${t.total} >= 0`),
  ],
);

export const saleItem = pgTable(
  "sale_item",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    saleId: integer("sale_id")
      .notNull()
      .references(() => sale.id, { onDelete: "cascade" }),
    productId: integer("product_id")
      .notNull()
      .references(() => product.id, { onDelete: "restrict" }),
    /** Snapshot of the product name and price at the time of the sale. */
    productName: text("product_name").notNull(),
    unitPrice: integer("unit_price").notNull(),
    quantity: integer("quantity").notNull(),
  },
  (t) => [
    index("sale_item_sale_idx").on(t.saleId),
    index("sale_item_product_idx").on(t.productId),
    check("sale_item_quantity_positive", sql`${t.quantity} > 0`),
  ],
);
