/** Enforces the module boundaries described in README.md. */
module.exports = {
  forbidden: [
    {
      name: "no-circular",
      severity: "error",
      comment: "Circular dependencies make modules impossible to reason about.",
      from: {},
      to: { circular: true },
    },
    {
      name: "modules-only-via-index",
      severity: "error",
      comment:
        "A module may only be imported through its public entry points: index.ts (server) or client.ts (client components).",
      from: { pathNot: "^src/modules/([^/]+)/" },
      to: { path: "^src/modules/[^/]+/", pathNot: "^src/modules/[^/]+/(index|client)\\.ts$" },
    },
    {
      name: "modules-no-cross-internals",
      severity: "error",
      comment: "A module must not reach into the internals of another module.",
      from: { path: "^src/modules/([^/]+)/" },
      to: {
        path: "^src/modules/([^/]+)/",
        pathNot: ["^src/modules/$1/", "^src/modules/[^/]+/(index|client)\\.ts$"],
      },
    },
    {
      name: "shared-is-leaf",
      severity: "error",
      comment: "shared/ must not depend on modules/ or app/.",
      from: { path: "^src/shared/" },
      to: { path: "^src/(modules|app)/" },
    },
    {
      name: "modules-not-from-app",
      severity: "error",
      comment: "modules/ must not depend on app/.",
      from: { path: "^src/modules/" },
      to: { path: "^src/app/" },
    },
    {
      name: "repository-private-to-module",
      severity: "error",
      comment: "Only service.ts may call repository.ts; everything else goes through the service.",
      from: { path: "^src/modules/", pathNot: "(service|repository)(\\.test)?\\.ts$" },
      to: { path: "repository\\.ts$" },
    },
  ],
  options: {
    doNotFollow: { path: "node_modules" },
    tsConfig: { fileName: "tsconfig.json" },
    tsPreCompilationDeps: true,
    exclude: { path: "\\.test\\.ts$" },
  },
};
