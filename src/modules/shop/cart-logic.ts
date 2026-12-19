export type CartLine = { productId: number; quantity: number };

export type PricedProduct = { id: number; name: string; price: number; stock: number };

export type PricedLine = CartLine & {
  name: string;
  unitPrice: number;
  subtotal: number;
  stock: number;
};

/** Adds `quantity` of a product, never exceeding the available stock. */
export function addLine(
  lines: CartLine[],
  productId: number,
  quantity: number,
  stock: number,
): CartLine[] {
  const existing = lines.find((line) => line.productId === productId);
  const next = Math.min((existing?.quantity ?? 0) + quantity, stock);
  if (next <= 0) return lines;
  if (!existing) return [...lines, { productId, quantity: next }];
  return lines.map((line) => (line.productId === productId ? { ...line, quantity: next } : line));
}

export function removeLine(lines: CartLine[], productId: number): CartLine[] {
  return lines.filter((line) => line.productId !== productId);
}

/**
 * Joins cart lines with the live product list. Lines whose product disappeared or ran
 * out of stock are dropped; quantities are clamped to the current stock.
 */
export function priceLines(lines: CartLine[], products: PricedProduct[]): PricedLine[] {
  const byId = new Map(products.map((p) => [p.id, p]));
  const priced: PricedLine[] = [];
  for (const line of lines) {
    const product = byId.get(line.productId);
    if (!product || product.stock <= 0) continue;
    const quantity = Math.min(line.quantity, product.stock);
    priced.push({
      productId: product.id,
      quantity,
      name: product.name,
      unitPrice: product.price,
      subtotal: product.price * quantity,
      stock: product.stock,
    });
  }
  return priced;
}

export function cartTotal(lines: PricedLine[]): number {
  return lines.reduce((sum, line) => sum + line.subtotal, 0);
}
