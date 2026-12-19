import "server-only";
import { hashPassword } from "@/modules/auth";
import { getDb } from "@/shared/db/client";
import { isForeignKeyViolation, isUniqueViolation } from "@/shared/db/errors";
import { messages } from "@/shared/i18n/fr";
import { AppError } from "@/shared/lib/errors";
import * as repository from "./repository";
import type { Employee } from "./types";
import type { CreateEmployeeInput, UpdateAccountInput, UpdateEmployeeInput } from "./validation";

const usernameTaken = () =>
  new AppError("conflict", messages.employees.usernameTaken, {
    username: [messages.employees.usernameTaken],
  });

export function listEmployees(): Promise<Employee[]> {
  return repository.findAllWithSales(getDb());
}

export async function createEmployee({
  password,
  ...profile
}: CreateEmployeeInput): Promise<string> {
  const passwordHash = await hashPassword(password);
  try {
    return await getDb().transaction((tx) =>
      repository.insertWithPassword(tx, profile, passwordHash),
    );
  } catch (error) {
    if (isUniqueViolation(error)) throw usernameTaken();
    throw error;
  }
}

export async function updateEmployee(
  { id, password, ...profile }: UpdateEmployeeInput,
  actingUserId: string,
): Promise<void> {
  // An administrator cannot demote themselves, so the shop always keeps one admin.
  if (id === actingUserId && profile.role !== "admin") {
    throw new AppError("conflict", messages.employees.cannotDemoteSelf);
  }
  const passwordHash = password ? await hashPassword(password) : null;
  try {
    await getDb().transaction(async (tx) => {
      const updated = await repository.updateProfile(tx, id, profile);
      if (!updated) throw new AppError("not_found", messages.errors.notFound);
      if (passwordHash) await repository.setPassword(tx, id, passwordHash);
    });
  } catch (error) {
    if (isUniqueViolation(error)) throw usernameTaken();
    throw error;
  }
}

/** Lets a signed-in user change their own username and password (and nothing else). */
export async function updateOwnAccount(
  userId: string,
  { username, password }: UpdateAccountInput,
): Promise<void> {
  const passwordHash = password ? await hashPassword(password) : null;
  try {
    await getDb().transaction(async (tx) => {
      const updated = await repository.updateProfile(tx, userId, { username });
      if (!updated) throw new AppError("not_found", messages.errors.notFound);
      if (passwordHash) await repository.setPassword(tx, userId, passwordHash);
    });
  } catch (error) {
    if (isUniqueViolation(error)) throw usernameTaken();
    throw error;
  }
}

export async function deleteEmployee(id: string, actingUserId: string): Promise<void> {
  if (id === actingUserId) throw new AppError("conflict", messages.employees.cannotDeleteSelf);
  try {
    const removed = await repository.remove(getDb(), id);
    if (!removed) throw new AppError("not_found", messages.errors.notFound);
  } catch (error) {
    if (isForeignKeyViolation(error)) throw new AppError("conflict", messages.employees.inUse);
    throw error;
  }
}
