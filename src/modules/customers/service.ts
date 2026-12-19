import "server-only";
import { getDb } from "@/shared/db/client";
import { isForeignKeyViolation } from "@/shared/db/errors";
import { messages } from "@/shared/i18n/fr";
import { AppError } from "@/shared/lib/errors";
import * as repository from "./repository";
import type { Customer } from "./types";
import type { CustomerInput, UpdateCustomerInput } from "./validation";

export function listCustomers(): Promise<Customer[]> {
  return repository.findAllWithPurchases(getDb());
}

export async function customerExists(id: number): Promise<boolean> {
  return (await repository.findById(getDb(), id)) !== null;
}

export function createCustomer(input: CustomerInput): Promise<{ id: number }> {
  return repository.insert(getDb(), input);
}

export async function updateCustomer({ id, ...fields }: UpdateCustomerInput): Promise<void> {
  const updated = await repository.update(getDb(), id, fields);
  if (!updated) throw new AppError("not_found", messages.errors.notFound);
}

export async function deleteCustomer(id: number): Promise<void> {
  try {
    const removed = await repository.remove(getDb(), id);
    if (!removed) throw new AppError("not_found", messages.errors.notFound);
  } catch (error) {
    if (isForeignKeyViolation(error)) throw new AppError("conflict", messages.customers.inUse);
    throw error;
  }
}
