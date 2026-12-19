import { integer, pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const customer = pgTable("customer", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  address: text("address").notNull().default(""),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
