import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
import { TEST_DATABASE_URL } from "./tests/config.ts";

const fromRoot = (path: string) => fileURLToPath(new URL(path, import.meta.url));

/** Integration tests run against a real PostgreSQL (see docker-compose.yml). */
export default defineConfig({
  resolve: { alias: { "@": fromRoot("./src") } },
  test: {
    include: ["src/**/*.int.test.ts"],
    environment: "node",
    globalSetup: ["./tests/global-setup.ts"],
    // Tests share one database, so files must not run in parallel.
    fileParallelism: false,
    env: {
      DATABASE_URL: TEST_DATABASE_URL,
      BETTER_AUTH_SECRET: "test-secret-test-secret-test-secret-123",
      UPLOAD_DIR: fromRoot("./.test-uploads"),
    },
    alias: { "server-only": fromRoot("./src/shared/lib/server-only-stub.ts") },
  },
});
