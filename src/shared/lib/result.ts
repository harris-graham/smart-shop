import { messages } from "../i18n/fr";
import { AppError, type ErrorCode, type FieldErrors } from "./errors";

export type ActionResult<T = null> =
  | { ok: true; data: T }
  | { ok: false; code: ErrorCode; message: string; fieldErrors?: FieldErrors };

export function ok<T>(data: T): ActionResult<T> {
  return { ok: true, data };
}

export function fail(
  code: ErrorCode,
  message: string,
  fieldErrors?: FieldErrors,
): ActionResult<never> {
  return { ok: false, code, message, fieldErrors };
}

/** Converts any thrown value to a failure. Unexpected errors are logged once, here. */
export function toFailure(error: unknown): ActionResult<never> {
  if (error instanceof AppError) {
    return fail(error.code, error.message, error.fieldErrors);
  }
  console.error("[unexpected error]", error);
  return fail("unexpected", messages.errors.unexpected);
}
