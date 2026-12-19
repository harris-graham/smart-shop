"use client";

import { messages } from "@/shared/i18n/fr";
import { cn } from "@/shared/lib/cn";
import { formatAriary } from "@/shared/lib/money";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { type Column, DataTable } from "@/shared/ui/data-table";
import { TextField } from "@/shared/ui/form";
import { FormDialog } from "@/shared/ui/form-dialog";
import { ProductImage } from "@/shared/ui/product-image";
import { deleteProductAction, restockProductAction, updateProductAction } from "../actions";
import type { Product } from "../types";
import { ProductFields } from "./product-fields";

const LOW_STOCK = 3;

function RowActions({ product }: { product: Product }) {
  const m = messages.products;
  return (
    <div className="flex justify-center gap-1.5">
      <FormDialog
        title={`${m.restockTitle} : ${product.name}`}
        triggerLabel={m.restock}
        triggerVariant="success"
        tone="success"
        submitLabel={messages.common.add}
        action={restockProductAction}
      >
        <input type="hidden" name="id" value={product.id} />
        <p className={cn("mb-3 text-sm", product.stock <= LOW_STOCK && "text-red-600")}>
          {messages.shop.inStock} : {product.stock}
        </p>
        <TextField label={m.stock} name="quantity" type="number" min={1} required />
      </FormDialog>
      <FormDialog
        title={m.editTitle}
        triggerLabel={messages.common.edit}
        triggerVariant="warning"
        tone="warning"
        action={updateProductAction}
      >
        <ProductFields product={product} />
      </FormDialog>
      <ConfirmDialog
        title={m.deleteTitle}
        question={m.deleteQuestion(product.name)}
        onConfirm={() => deleteProductAction(null, { id: product.id })}
      />
    </div>
  );
}

const columns: Array<Column<Product>> = [
  {
    id: "image",
    header: messages.products.image,
    cell: (p) => <ProductImage file={p.imageFile} alt={p.name} className="mx-auto h-12 w-12" />,
  },
  {
    id: "name",
    header: messages.products.name,
    cell: (p) => p.name,
    sortValue: (p) => p.name.toLowerCase(),
  },
  {
    id: "price",
    header: messages.products.price,
    align: "right",
    cell: (p) => formatAriary(p.price),
    sortValue: (p) => p.price,
  },
  {
    id: "stock",
    header: messages.products.stock,
    align: "right",
    cell: (p) => (
      <span className={cn(p.stock <= LOW_STOCK && "font-semibold text-red-600")}>{p.stock}</span>
    ),
    sortValue: (p) => p.stock,
  },
  {
    id: "ram",
    header: messages.common.ram,
    align: "right",
    cell: (p) => (p.ramGb ? `${p.ramGb} ${messages.common.gb}` : ""),
    sortValue: (p) => p.ramGb,
  },
  {
    id: "storage",
    header: messages.common.storage,
    align: "right",
    cell: (p) => (p.storageGb ? `${p.storageGb} ${messages.common.gb}` : ""),
    sortValue: (p) => p.storageGb,
  },
  {
    id: "actions",
    header: messages.common.actions,
    align: "center",
    cell: (p) => <RowActions product={p} />,
  },
];

export function ProductsTable({ products }: { products: Product[] }) {
  return (
    <DataTable
      columns={columns}
      rows={products}
      getRowId={(p) => p.id}
      searchText={(p) => p.name}
    />
  );
}
