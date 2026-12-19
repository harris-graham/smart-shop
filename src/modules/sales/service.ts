import "server-only";
import type { SessionUser } from "@/modules/auth";
import { customerExists } from "@/modules/customers";
import { takeStock } from "@/modules/products";
import { getDb } from "@/shared/db/client";
import { isForeignKeyViolation } from "@/shared/db/errors";
import { messages } from "@/shared/i18n/fr";
import { AppError } from "@/shared/lib/errors";
import * as repository from "./repository";
import type { Invoice, SaleSummary } from "./types";
import type { CheckoutInput } from "./validation";

/** Postgres `integer` upper bound; a sale total must stay below it. */
const MAX_TOTAL = 2_000_000_000;

/**
 * Sells the given items to a customer in ONE transaction:
 * lock products → check and decrement stock → write the sale and its lines.
 * Any failure rolls everything back, so stock and sales can never disagree.
 */
export async function checkout(
  { customerId, items }: CheckoutInput,
  employeeId: string,
): Promise<{ saleId: number; total: number }> {
  if (!(await customerExists(customerId))) {
    throw new AppError("not_found", messages.errors.notFound);
  }
  try {
    return await getDb().transaction(async (tx) => {
      const lines = await takeStock(tx, items);
      const total = lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);
      if (total > MAX_TOTAL) {
        throw new AppError("validation", messages.errors.invalidInput);
      }
      const saleId = await repository.insertSale(tx, { customerId, employeeId, total });
      await repository.insertItems(tx, saleId, lines);
      return { saleId, total };
    });
  } catch (error) {
    if (isForeignKeyViolation(error)) throw new AppError("not_found", messages.errors.notFound);
    throw error;
  }
}

export function listSales(): Promise<SaleSummary[]> {
  return repository.findSummaries(getDb());
}

/** Admins can see any invoice; employees only the ones for their own sales. */
export async function getInvoice(id: number, user: SessionUser): Promise<Invoice> {
  const invoice = await repository.findInvoice(getDb(), id);
  if (!invoice) throw new AppError("not_found", messages.errors.notFound);
  if (user.role !== "admin" && invoice.employeeId !== user.id) {
    throw new AppError("forbidden", messages.errors.forbidden);
  }
  return invoice;
}
