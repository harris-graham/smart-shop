/**
 * Creates the first administrator. Safe to re-run: it does nothing if the username exists.
 * Run with: pnpm db:seed
 */
import { eq } from "drizzle-orm";
import { createEmployee } from "@/modules/employees/service";
import { getDb, schema } from "@/shared/db/client";

const username = process.env.SEED_ADMIN_USERNAME ?? "admin";
const password = process.env.SEED_ADMIN_PASSWORD;

if (!password || password.length < 8) {
  throw new Error("Set SEED_ADMIN_PASSWORD (at least 8 characters) before seeding.");
}

const existing = await getDb()
  .select({ id: schema.user.id })
  .from(schema.user)
  .where(eq(schema.user.username, username.toLowerCase()));

if (existing.length > 0) {
  console.log(`Administrator "${username}" already exists, nothing to do.`);
} else {
  await createEmployee({
    name: "Administrateur",
    phone: "",
    address: "",
    username,
    password,
    role: "admin",
  });
  console.log(`Administrator "${username}" created.`);
}
process.exit(0);
