import { randomUUID } from "node:crypto";
import { and, asc, desc, eq, sql } from "drizzle-orm";
import type { Executor } from "@/shared/db/client";
import { schema } from "@/shared/db/client";
import type { Employee } from "./types";

const { user, account, sale, saleItem } = schema;

type Profile = {
  name: string;
  phone: string;
  address: string;
  role: "admin" | "employee";
};

/** Better Auth requires an e-mail; employees log in by username, so we derive a private one. */
function syntheticEmail(username: string): string {
  return `${username.toLowerCase()}@employees.smartshop.local`;
}

export async function findAllWithSales(db: Executor): Promise<Employee[]> {
  const sold = sql<number>`coalesce(sum(${saleItem.quantity}), 0)::int`;
  return db
    .select({
      id: user.id,
      name: user.name,
      username: user.username,
      phone: user.phone,
      address: user.address,
      role: user.role,
      sold,
    })
    .from(user)
    .leftJoin(sale, eq(sale.employeeId, user.id))
    .leftJoin(saleItem, eq(saleItem.saleId, sale.id))
    .groupBy(user.id)
    .orderBy(desc(sold), asc(user.name));
}

export async function exists(db: Executor, id: string): Promise<boolean> {
  const rows = await db.select({ id: user.id }).from(user).where(eq(user.id, id));
  return rows.length > 0;
}

export async function insertWithPassword(
  db: Executor,
  data: Profile & { username: string },
  passwordHash: string,
): Promise<string> {
  const id = randomUUID();
  await db.insert(user).values({
    id,
    ...data,
    username: data.username.toLowerCase(),
    displayUsername: data.username,
    email: syntheticEmail(data.username),
    emailVerified: true,
  });
  await db.insert(account).values({
    id: randomUUID(),
    accountId: id,
    providerId: "credential",
    userId: id,
    password: passwordHash,
  });
  return id;
}

export async function updateProfile(
  db: Executor,
  id: string,
  data: Partial<Profile> & { username: string },
): Promise<boolean> {
  const rows = await db
    .update(user)
    .set({
      ...data,
      username: data.username.toLowerCase(),
      displayUsername: data.username,
      email: syntheticEmail(data.username),
      updatedAt: new Date(),
    })
    .where(eq(user.id, id))
    .returning({ id: user.id });
  return rows.length > 0;
}

export async function setPassword(
  db: Executor,
  userId: string,
  passwordHash: string,
): Promise<void> {
  await db
    .update(account)
    .set({ password: passwordHash, updatedAt: new Date() })
    .where(and(eq(account.userId, userId), eq(account.providerId, "credential")));
}

export async function remove(db: Executor, id: string): Promise<boolean> {
  const rows = await db.delete(user).where(eq(user.id, id)).returning({ id: user.id });
  return rows.length > 0;
}
