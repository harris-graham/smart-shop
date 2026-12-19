import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const fromRoot = (path: string) => fileURLToPath(new URL(path, import.meta.url));

/** Unit tests: pure logic only, no database needed. */
export default defineConfig({
  resolve: { alias: { "@": fromRoot("./src") } },
  test: {
    include: ["src/**/*.test.ts"],
    exclude: ["src/**/*.int.test.ts"],
    environment: "node",
    alias: { "server-only": fromRoot("./src/shared/lib/server-only-stub.ts") },
  },
});
