type PgLike = { code?: string; cause?: unknown };

function pgCode(error: unknown): string | undefined {
  const err = error as PgLike | null;
  return err?.code ?? (err?.cause as PgLike | undefined)?.code;
}

/** Postgres error 23503: the row is still referenced (or references a missing row). */
export function isForeignKeyViolation(error: unknown): boolean {
  return pgCode(error) === "23503";
}

/** Postgres error 23505. */
export function isUniqueViolation(error: unknown): boolean {
  return pgCode(error) === "23505";
}

/** Postgres error 23514 (CHECK constraint, e.g. stock >= 0). */
export function isCheckViolation(error: unknown): boolean {
  return pgCode(error) === "23514";
}
