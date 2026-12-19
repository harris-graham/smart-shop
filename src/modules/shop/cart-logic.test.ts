import { describe, expect, it } from "vitest";
import { addLine, cartTotal, priceLines, removeLine } from "./cart-logic";

const products = [
  { id: 1, name: "Phone A", price: 1000, stock: 5 },
  { id: 2, name: "Phone B", price: 250, stock: 0 },
];

describe("addLine", () => {
  it("adds a new line", () => {
    expect(addLine([], 1, 2, 5)).toEqual([{ productId: 1, quantity: 2 }]);
  });

  it("merges with an existing line", () => {
    expect(addLine([{ productId: 1, quantity: 2 }], 1, 1, 5)).toEqual([
      { productId: 1, quantity: 3 },
    ]);
  });

  it("never exceeds the stock", () => {
    expect(addLine([{ productId: 1, quantity: 4 }], 1, 10, 5)).toEqual([
      { productId: 1, quantity: 5 },
    ]);
  });

  it("ignores products without stock", () => {
    expect(addLine([], 2, 1, 0)).toEqual([]);
  });
});

describe("removeLine", () => {
  it("removes only the requested product", () => {
    const lines = [
      { productId: 1, quantity: 1 },
      { productId: 3, quantity: 2 },
    ];
    expect(removeLine(lines, 1)).toEqual([{ productId: 3, quantity: 2 }]);
  });

  it("is a no-op for an unknown product", () => {
    expect(removeLine([{ productId: 1, quantity: 1 }], 9)).toEqual([{ productId: 1, quantity: 1 }]);
  });
});

describe("priceLines / cartTotal", () => {
  it("uses live prices and sums subtotals", () => {
    const priced = priceLines([{ productId: 1, quantity: 3 }], products);
    expect(priced[0]).toMatchObject({ unitPrice: 1000, subtotal: 3000 });
    expect(cartTotal(priced)).toBe(3000);
  });

  it("drops unknown or out-of-stock products and clamps quantities", () => {
    const priced = priceLines(
      [
        { productId: 1, quantity: 99 },
        { productId: 2, quantity: 1 },
        { productId: 42, quantity: 1 },
      ],
      products,
    );
    expect(priced).toHaveLength(1);
    expect(priced[0]?.quantity).toBe(5);
  });
});
