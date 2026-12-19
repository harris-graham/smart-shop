import { asc, eq, inArray, sql } from "drizzle-orm";
import type { Executor } from "@/shared/db/client";
import { schema } from "@/shared/db/client";
import type { Product } from "./types";

const { product } = schema;

const columns = {
  id: product.id,
  name: product.name,
  price: product.price,
  stock: product.stock,
  ramGb: product.ramGb,
  storageGb: product.storageGb,
  imageFile: product.imageFile,
};

type NewProduct = Omit<Product, "id">;

export async function findAll(db: Executor): Promise<Product[]> {
  return db.select(columns).from(product).orderBy(asc(product.name));
}

export async function findById(db: Executor, id: number): Promise<Product | null> {
  const [row] = await db.select(columns).from(product).where(eq(product.id, id));
  return row ?? null;
}

/** Row-locks the given products until the surrounding transaction ends. */
export async function findByIdsForUpdate(db: Executor, ids: number[]): Promise<Product[]> {
  return db
    .select(columns)
    .from(product)
    .where(inArray(product.id, ids))
    .orderBy(asc(product.id))
    .for("update");
}

export async function insert(db: Executor, data: NewProduct): Promise<Product> {
  const [row] = await db.insert(product).values(data).returning(columns);
  if (!row) throw new Error("insert returned no row");
  return row;
}

export async function update(
  db: Executor,
  id: number,
  data: Partial<NewProduct>,
): Promise<Product | null> {
  const [row] = await db
    .update(product)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(product.id, id))
    .returning(columns);
  return row ?? null;
}

export async function adjustStock(
  db: Executor,
  id: number,
  delta: number,
): Promise<Product | null> {
  const [row] = await db
    .update(product)
    .set({ stock: sql`${product.stock} + ${delta}`, updatedAt: new Date() })
    .where(eq(product.id, id))
    .returning(columns);
  return row ?? null;
}

export async function remove(db: Executor, id: number): Promise<boolean> {
  const rows = await db.delete(product).where(eq(product.id, id)).returning({ id: product.id });
  return rows.length > 0;
}
