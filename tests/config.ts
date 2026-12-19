/** Connection settings for the throw-away database used by integration tests. */
export const TEST_ADMIN_URL =
  process.env.TEST_ADMIN_DATABASE_URL ?? "postgres://smartshop:smartshop@localhost:5432/postgres";

export const TEST_DATABASE_NAME = "smartshop_test";

export const TEST_DATABASE_URL =
  process.env.TEST_DATABASE_URL ??
  `postgres://smartshop:smartshop@localhost:5432/${TEST_DATABASE_NAME}`;
