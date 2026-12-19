"use client";

import { useState } from "react";
import { messages } from "@/shared/i18n/fr";
import { cn } from "@/shared/lib/cn";
import { formatAriary } from "@/shared/lib/money";
import { Button } from "@/shared/ui/button";
import { inputClass } from "@/shared/ui/form";
import { ProductImage } from "@/shared/ui/product-image";
import type { ShopProduct } from "../types";

const LOW_STOCK = 3;

export function ProductCard({
  product,
  onAdd,
}: {
  product: ShopProduct;
  onAdd: (quantity: number) => void;
}) {
  const [quantity, setQuantity] = useState(1);
  const soldOut = product.stock <= 0;
  return (
    <div className="flex flex-col rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
      <h3 className="mb-2 truncate text-center font-medium" title={product.name}>
        {product.name}
      </h3>
      <ProductImage file={product.imageFile} alt={product.name} className="mb-2 h-32 w-full" />
      <p className="text-center font-semibold">{formatAriary(product.price)}</p>
      <p className="text-center text-xs text-slate-500">
        {product.ramGb ? `${messages.common.ram} ${product.ramGb} ${messages.common.gb}` : null}
        {product.ramGb && product.storageGb ? " · " : null}
        {product.storageGb ? `${product.storageGb} ${messages.common.gb}` : null}
      </p>
      <p
        className={cn(
          "my-2 text-center text-sm",
          product.stock <= LOW_STOCK ? "font-semibold text-red-600" : "text-slate-600",
        )}
      >
        {soldOut ? messages.shop.outOfStock : `${messages.shop.inStock} : ${product.stock}`}
      </p>
      <div className="mt-auto flex gap-2">
        <input
          type="number"
          aria-label={messages.shop.quantity}
          min={1}
          max={Math.max(product.stock, 1)}
          value={quantity}
          disabled={soldOut}
          onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
          className={cn(inputClass, "w-16")}
        />
        <Button className="flex-1" disabled={soldOut} onClick={() => onAdd(quantity)}>
          {messages.shop.addToCart}
        </Button>
      </div>
    </div>
  );
}
