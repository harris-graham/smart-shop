"use client";

import { useEffect } from "react";
import { useCartStore } from "../store";
import type { ShopCustomer, ShopProduct } from "../types";
import { CartPanel } from "./cart-panel";
import { ProductCard } from "./product-card";

export function ShopView({
  products,
  customers,
}: {
  products: ShopProduct[];
  customers: ShopCustomer[];
}) {
  const add = useCartStore((state) => state.add);

  useEffect(() => {
    void useCartStore.persist.rehydrate();
  }, []);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onAdd={(quantity) => add(product.id, quantity, product.stock)}
          />
        ))}
      </section>
      <CartPanel products={products} customers={customers} />
    </div>
  );
}
