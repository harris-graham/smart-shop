# Smart Shop

Back-office and point of sale for a smartphone shop. Staff sign in, manage smartphones (stock, images), customers and employees, fill a cart, sell to a customer and print an invoice. Administrators also see employees and the sales history. The UI is in French and prices are in Ariary.

The previous Java Servlet/JSP implementation is preserved at the git tag `legacy-java`.

## Stack

Next.js (App Router, Server Components, Server Actions) · TypeScript (strict) · PostgreSQL 17 · Drizzle ORM · Better Auth · Zod · Zustand · Tailwind CSS v4 · Biome · dependency-cruiser · Vitest · Playwright · pnpm.

## Getting started

```bash
pnpm install
cp .env.example .env          # then set BETTER_AUTH_SECRET (32+ chars) and SEED_ADMIN_PASSWORD
docker compose up -d --wait db
pnpm db:migrate
pnpm db:seed                  # creates the first administrator
pnpm dev                      # http://localhost:3000
```

## Commands

| Command                            | What it does                                                           |
| ---------------------------------- | ---------------------------------------------------------------------- |
| `pnpm check`                       | typecheck + lint + module-boundary check + unit tests                  |
| `pnpm test:integration`            | service tests against a real PostgreSQL (needs `docker compose up db`) |
| `pnpm test:e2e`                    | Playwright flows (build, start, login, sell, access control)           |
| `pnpm db:generate`                 | generate a migration after editing `src/shared/db/tables/*`            |
| `pnpm db:migrate` / `pnpm db:seed` | apply migrations / create the first admin                              |

## Architecture

```
src/
  app/            routes only: thin pages that call modules, no business logic
  modules/
    auth/ products/ customers/ employees/ sales/ shop/
      validation.ts   Zod schemas
      repository.ts   database access only
      service.ts      business rules
      actions.ts      Server Actions: access check -> validation -> service
      components/     module UI
      index.ts        public server API       client.ts  public client-safe API
  shared/         db, config (validated env), lib, ui primitives, i18n/fr, storage
drizzle/          SQL migrations
tests/            e2e tests and integration-test setup
```

These rules are enforced by `pnpm depcruise` (and in CI), not by convention:

- No circular dependencies.
- A module is imported only through its `index.ts` or `client.ts`, never its internals.
- `shared/` imports nothing from `modules/` or `app/`; modules never import `app/`.
- Only `service.ts` talks to `repository.ts`.

Other conventions:

- Every Server Action is built with `createAction({ access, schema, handler })`: it checks the role, validates input with Zod, and returns a typed `ActionResult`.
- Roles are `admin` and `employee`; admin includes everything employees can do.
- Checkout is a single transaction: products are row-locked, prices re-read from the database, stock checked and decremented, then the sale and its lines are written. The cart on the client is untrusted input.
- Money is an integer number of Ariary, formatted by `shared/lib/money.ts`.
- All French strings live in `shared/i18n/fr.ts`.
- Uploaded images are stored in `UPLOAD_DIR` (type and size checked) and served only to signed-in users.
