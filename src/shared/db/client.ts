import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { getEnv } from "../config/env";
import * as schema from "./schema";

export type Database = PostgresJsDatabase<typeof schema>;
/** Either the root database or a transaction: repositories accept both. */
export type Executor = Pick<Database, "select" | "insert" | "update" | "delete" | "execute">;

const globalForDb = globalThis as unknown as { __smartShopDb?: Database };

function createDb(): Database {
  const client = postgres(getEnv().DATABASE_URL, { max: 10 });
  return drizzle(client, { schema });
}

/** Lazily created singleton (survives hot reloads in development). */
export function getDb(): Database {
  if (!globalForDb.__smartShopDb) {
    globalForDb.__smartShopDb = createDb();
  }
  return globalForDb.__smartShopDb;
}

export { schema };
