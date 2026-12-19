"use client";

import { messages } from "@/shared/i18n/fr";
import { Field, inputClass, TextField } from "@/shared/ui/form";
import { ProductImage } from "@/shared/ui/product-image";
import type { Product } from "../types";

/** Fields shared by the "add" and "edit" dialogs. */
export function ProductFields({ product }: { product?: Product }) {
  const m = messages.products;
  return (
    <>
      {product ? <input type="hidden" name="id" value={product.id} /> : null}
      <TextField label={m.name} name="name" defaultValue={product?.name} maxLength={80} required />
      <TextField
        label={m.price}
        name="price"
        type="number"
        min={0}
        defaultValue={product?.price}
        required
        hint="Ar"
      />
      <TextField
        label={m.stock}
        name="stock"
        type="number"
        min={0}
        defaultValue={product?.stock}
        required
      />
      <TextField
        label={messages.common.ram}
        name="ramGb"
        type="number"
        min={0}
        defaultValue={product?.ramGb}
        required
        hint={messages.common.gb}
      />
      <TextField
        label={messages.common.storage}
        name="storageGb"
        type="number"
        min={0}
        defaultValue={product?.storageGb}
        required
        hint={messages.common.gb}
      />
      <Field label={m.image} name="image">
        <input
          id="image"
          name="image"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className={inputClass}
        />
      </Field>
      {product?.imageFile ? (
        <div className="flex justify-center">
          <ProductImage file={product.imageFile} alt={product.name} className="h-32 w-32" />
        </div>
      ) : null}
    </>
  );
}
