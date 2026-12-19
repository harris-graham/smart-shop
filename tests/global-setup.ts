import postgres from "postgres";
import { runMigrations } from "../src/shared/db/migrate";
import { TEST_ADMIN_URL, TEST_DATABASE_NAME, TEST_DATABASE_URL } from "./config";

/** Recreates an empty test database and applies every migration to it. */
export default async function setup() {
  const admin = postgres(TEST_ADMIN_URL, { max: 1 });
  try {
    await admin.unsafe(`DROP DATABASE IF EXISTS ${TEST_DATABASE_NAME} WITH (FORCE)`);
    await admin.unsafe(`CREATE DATABASE ${TEST_DATABASE_NAME}`);
  } finally {
    await admin.end();
  }
  await runMigrations(TEST_DATABASE_URL);
}
