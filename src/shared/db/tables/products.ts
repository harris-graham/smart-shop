import { sql } from "drizzle-orm";
import { check, integer, pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const product = pgTable(
  "product",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    name: text("name").notNull(),
    /** Price in Ariary (integer, no decimals). */
    price: integer("price").notNull(),
    stock: integer("stock").notNull().default(0),
    ramGb: integer("ram_gb").notNull().default(0),
    storageGb: integer("storage_gb").notNull().default(0),
    /** File name inside UPLOAD_DIR, or null when the product has no picture. */
    imageFile: text("image_file"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [
    check("product_price_non_negative", sql`${t.price} >= 0`),
    check("product_stock_non_negative", sql`${t.stock} >= 0`),
  ],
);
