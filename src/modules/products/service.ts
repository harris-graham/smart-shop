import "server-only";
import { type Executor, getDb } from "@/shared/db/client";
import { isForeignKeyViolation } from "@/shared/db/errors";
import { messages } from "@/shared/i18n/fr";
import { AppError } from "@/shared/lib/errors";
import { deleteImage, saveImage } from "@/shared/storage/images";
import * as repository from "./repository";
import type { Product, SaleLine, TakenLine } from "./types";
import type { ProductInput, UpdateProductInput } from "./validation";

export function listProducts(): Promise<Product[]> {
  return repository.findAll(getDb());
}

export async function getProduct(id: number): Promise<Product> {
  const found = await repository.findById(getDb(), id);
  if (!found) throw new AppError("not_found", messages.errors.notFound);
  return found;
}

export async function createProduct(input: ProductInput): Promise<Product> {
  const { image, ...fields } = input;
  const imageFile = image ? await saveImage(image) : null;
  try {
    return await repository.insert(getDb(), { ...fields, imageFile });
  } catch (error) {
    await deleteImage(imageFile);
    throw error;
  }
}

export async function updateProduct(input: UpdateProductInput): Promise<Product> {
  const { id, image, ...fields } = input;
  const previous = await getProduct(id);
  const newImageFile = image ? await saveImage(image) : null;
  try {
    const updated = await repository.update(getDb(), id, {
      ...fields,
      ...(newImageFile ? { imageFile: newImageFile } : {}),
    });
    if (!updated) throw new AppError("not_found", messages.errors.notFound);
    if (newImageFile) await deleteImage(previous.imageFile);
    return updated;
  } catch (error) {
    await deleteImage(newImageFile);
    throw error;
  }
}

export async function restock(id: number, quantity: number): Promise<Product> {
  const updated = await repository.adjustStock(getDb(), id, quantity);
  if (!updated) throw new AppError("not_found", messages.errors.notFound);
  return updated;
}

export async function deleteProduct(id: number): Promise<void> {
  const previous = await getProduct(id);
  try {
    await repository.remove(getDb(), id);
  } catch (error) {
    if (isForeignKeyViolation(error)) throw new AppError("conflict", messages.products.inUse);
    throw error;
  }
  await deleteImage(previous.imageFile);
}

/**
 * Removes stock for a sale. Must run inside the caller's transaction: the rows are
 * locked (`FOR UPDATE`) so concurrent sales cannot oversell, and prices are read here
 * so the client can never dictate them.
 */
export async function takeStock(tx: Executor, lines: SaleLine[]): Promise<TakenLine[]> {
  const wanted = new Map<number, number>();
  for (const line of lines) {
    wanted.set(line.productId, (wanted.get(line.productId) ?? 0) + line.quantity);
  }

  const locked = await repository.findByIdsForUpdate(tx, [...wanted.keys()]);
  const byId = new Map(locked.map((p) => [p.id, p]));

  const taken: TakenLine[] = [];
  for (const [productId, quantity] of wanted) {
    const found = byId.get(productId);
    if (!found) throw new AppError("not_found", messages.errors.notFound);
    if (found.stock < quantity) {
      throw new AppError(
        "insufficient_stock",
        messages.errors.insufficientStock(found.name, found.stock),
      );
    }
    await repository.adjustStock(tx, productId, -quantity);
    taken.push({ productId, productName: found.name, unitPrice: found.price, quantity });
  }
  return taken;
}
