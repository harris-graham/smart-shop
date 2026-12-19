import "server-only";
import { z } from "zod";
import { messages } from "@/shared/i18n/fr";
import { type ActionResult, fail, ok, toFailure } from "@/shared/lib/result";
import type { Access, SessionUser } from "./roles";
import { assertAccess } from "./session";

/** Turns FormData into a plain object; empty file inputs are treated as absent. */
function formDataToObject(formData: FormData): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of formData.entries()) {
    if (value instanceof File && value.size === 0) continue;
    out[key] = value;
  }
  return out;
}

type ActionConfig<A extends Access, S extends z.ZodType, T> = {
  /** Minimum access level; "public" skips the session check. */
  access: A;
  /** Input validation; runs before the handler. */
  schema: S;
  /** Business logic. `user` is only nullable for public actions. */
  handler: (
    input: z.output<S>,
    user: A extends "public" ? SessionUser | null : SessionUser,
  ) => Promise<T>;
};

/**
 * Every Server Action is built with this factory so that the order is always:
 * authenticate/authorise → validate → handler → typed result.
 *
 * The returned function works with `useActionState` (FormData) and can also be
 * called directly with a plain object.
 */
export function createAction<A extends Access, S extends z.ZodType, T>(
  config: ActionConfig<A, S, T>,
) {
  return async (_previous: ActionResult<T> | null, raw: unknown): Promise<ActionResult<T>> => {
    try {
      const user = await assertAccess(config.access);
      const parsed = config.schema.safeParse(raw instanceof FormData ? formDataToObject(raw) : raw);
      if (!parsed.success) {
        const fieldErrors = z.flattenError(parsed.error).fieldErrors as Record<string, string[]>;
        return fail("validation", messages.errors.invalidInput, fieldErrors);
      }
      // assertAccess guarantees a user for every non-public access level.
      return ok(await config.handler(parsed.data, user as never));
    } catch (error) {
      return toFailure(error);
    }
  };
}
